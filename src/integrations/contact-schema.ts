import { z } from 'zod';

/** Shared by the form and the API route, so both sides agree on what is valid. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name.').max(100, 'Keep your name under 100 characters.'),
  email: z
    .string()
    .trim()
    .max(254, 'That email address is too long.')
    .pipe(z.email('Enter a valid email address.')),
  message: z
    .string()
    .trim()
    .min(10, 'Write at least 10 characters.')
    .max(5000, 'Keep your message under 5,000 characters.'),
});

export type ContactMessage = z.infer<typeof contactSchema>;
export type ContactErrors = Partial<Record<keyof ContactMessage, string>>;

export function contactErrors(error: z.ZodError<ContactMessage>): ContactErrors {
  const { fieldErrors } = z.flattenError(error);
  return {
    name: fieldErrors.name?.[0],
    email: fieldErrors.email?.[0],
    message: fieldErrors.message?.[0],
  };
}
