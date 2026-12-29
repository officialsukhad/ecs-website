import 'server-only';
import { env } from '@/config/env';
import type { ContactMessage } from './contact-schema';

/** Delivers a contact message through Resend. Throws when it was not accepted. */
export async function sendContactEmail({ name, email, message }: ContactMessage): Promise<void> {
  const config = env.contact;
  if (!config) throw new Error('Contact delivery is not configured');
  const response = await fetch(`${config.apiUrl}/emails`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      from: config.from,
      to: [config.to],
      reply_to: email,
      subject: `Website message from ${name.replace(/\s+/g, ' ')}`,
      text: `From: ${name} <${email}>\n\n${message}`,
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(9000),
  });
  if (!response.ok) throw new Error(`Resend responded with ${response.status}`);
}
