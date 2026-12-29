// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { contactSchema } from '@/integrations/contact-schema';
import { clientAddress, createRateLimiter } from '@/lib/rate-limit';

const valid = { name: 'Asha Rao', email: 'asha@example.com', message: 'Hello, I have a project in mind.' };

describe('contact schema', () => {
  it('accepts and trims a valid message', () => {
    expect(contactSchema.parse({ ...valid, name: '  Asha Rao ' }).name).toBe('Asha Rao');
  });
  it.each([
    ['a missing name', { name: ' ' }],
    ['a bad email', { email: 'asha@' }],
    ['a short message', { message: 'Hi' }],
    ['a very long message', { message: 'x'.repeat(5001) }],
    ['a value that is not text', { name: ['a', 'b'] }],
  ])('rejects %s', (_label, change) => {
    expect(contactSchema.safeParse({ ...valid, ...change }).success).toBe(false);
  });
});

describe('rate limiting', () => {
  it('blocks after the limit and recovers after the window', () => {
    const check = createRateLimiter({ limit: 2, windowMs: 1000 });
    expect([check('a', 0), check('a', 1), check('a', 2)].map(({ allowed }) => allowed)).toEqual([
      true,
      true,
      false,
    ]);
    expect(check('b', 3).allowed).toBe(true);
    expect(check('a', 1001).allowed).toBe(true);
  });
  it('does not grow past its cap', () => {
    const check = createRateLimiter({ limit: 1, windowMs: 1000, maxKeys: 2 });
    for (const key of ['a', 'b', 'c']) check(key, 0);
    expect(check('c', 1).allowed).toBe(false);
    expect(check('a', 1).allowed).toBe(true);
  });
  it('ignores addresses the client could have made up', () => {
    expect(clientAddress('1.1.1.1, 9.9.9.9', 1)).toBe('9.9.9.9');
    expect(clientAddress('1.1.1.1', 0)).toBe('shared');
    expect(clientAddress(null, 1)).toBe('shared');
  });
});

describe('contact API', () => {
  let route: typeof import('@/app/api/contact/route');
  const post = (body: unknown, headers: HeadersInit = {}) =>
    route.POST(
      new Request('http://localhost/api/contact', {
        method: 'POST',
        headers,
        body: typeof body === 'string' ? body : JSON.stringify(body),
      }),
    );

  beforeEach(async () => {
    vi.resetModules();
    route = await import('@/app/api/contact/route');
    vi.stubEnv('RESEND_API_KEY', 'key');
    vi.stubEnv('RESEND_FROM_EMAIL', 'site@example.com');
    vi.stubEnv('CONTACT_TO_EMAIL', 'me@example.com');
  });
  const deliver = (status = 200) => {
    const send = vi.fn(async (_url: string, _init?: RequestInit) => Response.json({}, { status }));
    vi.stubGlobal('fetch', send);
    return send;
  };

  it('says it is unavailable when delivery is not configured', async () => {
    vi.stubEnv('RESEND_API_KEY', '');
    expect(await route.GET().json()).toEqual({ enabled: false });
    expect((await post(valid)).status).toBe(503);
  });

  it('delivers a valid message', async () => {
    const send = deliver();
    expect((await post(valid)).status).toBe(200);
    const body = JSON.parse(send.mock.calls[0]![1]!.body as string);
    expect(body).toMatchObject({ to: ['me@example.com'], reply_to: valid.email });
  });

  it('keeps line breaks out of the subject', async () => {
    const send = deliver();
    await post({ ...valid, name: 'Asha\r\nBcc: x@example.com' });
    expect(JSON.parse(send.mock.calls[0]![1]!.body as string).subject).not.toMatch(/[\r\n]/);
  });

  it('returns a message for each invalid field', async () => {
    const send = deliver();
    const response = await post({ ...valid, email: 'nope' });
    expect(response.status).toBe(400);
    expect((await response.json()).fields.email).toBe('Enter a valid email address.');
    expect(send).not.toHaveBeenCalled();
  });

  it('quietly drops messages that fill the honeypot', async () => {
    const send = deliver();
    expect((await post({ ...valid, website: 'https://spam.example' })).status).toBe(200);
    expect(send).not.toHaveBeenCalled();
  });

  it('refuses malformed, oversized and cross-site requests', async () => {
    deliver();
    expect((await post('{')).status).toBe(400);
    expect((await post({ ...valid, message: 'x'.repeat(20_000) })).status).toBe(413);
    expect((await post(valid, { 'sec-fetch-site': 'cross-site' })).status).toBe(403);
  });

  it('is honest when delivery fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    deliver(500);
    expect((await post(valid)).status).toBe(502);
  });

  it('limits repeated messages', async () => {
    deliver();
    for (let i = 0; i < 5; i++) expect((await post(valid)).status).toBe(200);
    const blocked = await post(valid);
    expect(blocked.status).toBe(429);
    expect(Number(blocked.headers.get('retry-after'))).toBeGreaterThan(0);
  });
});
