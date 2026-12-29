import { env } from '@/config/env';
import { contactErrors, contactSchema } from '@/integrations/contact-schema';
import { sendContactEmail } from '@/integrations/email';
import { clientAddress, createRateLimiter } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const MAX_BODY_BYTES = 16_000;
const limiter = createRateLimiter({ limit: 5, windowMs: 10 * 60 * 1000 });

function reply(body: Record<string, unknown>, status = 200, headers: HeadersInit = {}) {
  return Response.json(body, { status, headers: { 'Cache-Control': 'no-store', ...headers } });
}

/** Tells the contact app whether to offer the form or link to the visitor's mail app instead. */
export function GET() {
  return reply({ enabled: Boolean(env.contact) });
}

export async function POST(request: Request) {
  if (!env.contact) return reply({ error: 'The form is not available right now.' }, 503);

  // A browser always sends this header, so a cross-site page cannot submit on a visitor's behalf.
  const fetchSite = request.headers.get('sec-fetch-site');
  if (fetchSite && fetchSite !== 'same-origin') return reply({ error: 'Request not allowed.' }, 403);

  const address = clientAddress(request.headers.get('x-forwarded-for'), env.trustedProxies);
  const { allowed, retryAfter } = limiter(address);
  if (!allowed) {
    return reply({ error: 'Too many messages. Please try again in a few minutes.' }, 429, {
      'Retry-After': String(retryAfter),
    });
  }

  if (Number(request.headers.get('content-length') ?? 0) > MAX_BODY_BYTES) {
    return reply({ error: 'Your message is too long.' }, 413);
  }
  let body: unknown;
  try {
    const text = await request.text();
    if (text.length > MAX_BODY_BYTES) return reply({ error: 'Your message is too long.' }, 413);
    body = JSON.parse(text);
  } catch {
    return reply({ error: 'Your message could not be read.' }, 400);
  }

  // Honeypot: people never see this field, so a filled one is a bot. Answer as if it worked.
  if (typeof body === 'object' && body && 'website' in body && body.website) return reply({ ok: true });

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return reply({ error: 'Check the highlighted fields.', fields: contactErrors(parsed.error) }, 400);
  }

  try {
    await sendContactEmail(parsed.data);
  } catch (error) {
    console.error('Contact delivery failed:', error instanceof Error ? error.message : error);
    return reply({ error: 'Your message could not be delivered. Please email me instead.' }, 502);
  }
  return reply({ ok: true });
}
