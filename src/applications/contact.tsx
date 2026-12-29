'use client';

import { Check, CircleAlert, Copy, Mail, Send } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { GitHubMark, LinkedInMark } from '@/components/icons/brand-icons';
import { Skeleton } from '@/components/skeleton';
import { site } from '@/config/site';
import { useContactStatus } from '@/hooks/use-api';
import {
  contactErrors,
  contactSchema,
  type ContactErrors,
  type ContactMessage,
} from '@/integrations/contact-schema';

function CopyEmail() {
  const [state, setState] = useState<'idle' | 'copied' | 'failed'>('idle');
  async function copy() {
    try {
      await navigator.clipboard.writeText(site.email);
      setState('copied');
    } catch {
      setState('failed');
    }
    setTimeout(() => setState('idle'), 2200);
  }
  return (
    <>
      <button
        type="button"
        className="icon-button !size-7 compact:!size-11"
        aria-label="Copy email address"
        onClick={copy}
      >
        {state === 'copied' ? <Check size={18} className="text-green" /> : <Copy size={17} />}
      </button>
      <span role="status" className="sr-only">
        {state === 'copied'
          ? 'Email address copied'
          : state === 'failed'
            ? 'Copying was blocked by the browser'
            : ''}
      </span>
    </>
  );
}

const fields = [
  { name: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Your email', type: 'email', autoComplete: 'email' },
] as const;

type Status = { kind: 'idle' | 'sending' | 'sent' } | { kind: 'failed'; message: string };

function ContactForm() {
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const [errors, setErrors] = useState<ContactErrors>({});
  const form = useRef<HTMLFormElement>(null);

  function showErrors(next: ContactErrors) {
    setErrors(next);
    const first = (['name', 'email', 'message'] as const).find((key) => next[key]);
    if (first) form.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status.kind === 'sending') return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = contactSchema.safeParse(values);
    if (!parsed.success) {
      setStatus({ kind: 'idle' });
      showErrors(contactErrors(parsed.error));
      return;
    }
    setErrors({});
    setStatus({ kind: 'sending' });
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...parsed.data, website: values.website }),
      });
      if (response.ok) {
        setStatus({ kind: 'sent' });
        return;
      }
      const body = (await response.json().catch(() => ({}))) as { error?: string; fields?: ContactErrors };
      if (body.fields) showErrors(body.fields);
      setStatus({
        kind: 'failed',
        message: body.error ?? 'Your message could not be sent. Please try again.',
      });
    } catch {
      setStatus({
        kind: 'failed',
        message: 'You seem to be offline. Your message is still here, so try again in a moment.',
      });
    }
  }

  if (status.kind === 'sent') {
    return (
      <div role="status" className="grid h-full min-h-64 place-items-center text-center">
        <div>
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-green-soft text-green">
            <Check size={28} aria-hidden="true" />
          </span>
          <h3 className="mt-4 text-xl font-bold">Message sent</h3>
          <p className="mt-1 text-ink-2">Thanks for writing. I’ll reply to the address you gave.</p>
          <button type="button" className="button mt-5" onClick={() => setStatus({ kind: 'idle' })}>
            Send another
          </button>
        </div>
      </div>
    );
  }

  const describe = (key: keyof ContactMessage) => ({
    'aria-invalid': Boolean(errors[key]),
    'aria-describedby': errors[key] ? `contact-${key}-error` : undefined,
  });
  const problem = (key: keyof ContactMessage) =>
    errors[key] ? (
      <p id={`contact-${key}-error`} className="mt-1.5 text-sm font-medium text-danger">
        {errors[key]}
      </p>
    ) : null;

  return (
    <form ref={form} onSubmit={submit} noValidate aria-label="Send a message">
      <h3 className="text-xl font-bold">Send a message</h3>
      <div className="mt-5 grid gap-4 @xl/window:grid-cols-2">
        {fields.map(({ name, label, type, autoComplete }) => (
          <div key={name}>
            <label htmlFor={`contact-${name}`} className="mb-1.5 block font-semibold">
              {label}
            </label>
            <input
              id={`contact-${name}`}
              name={name}
              type={type}
              autoComplete={autoComplete}
              className="field"
              {...describe(name)}
            />
            {problem(name)}
          </div>
        ))}
        <div className="@xl/window:col-span-2">
          <label htmlFor="contact-message" className="mb-1.5 block font-semibold">
            Message
          </label>
          <textarea
            id="contact-message"
            name="message"
            rows={6}
            className="field min-h-32 resize-y"
            {...describe('message')}
          />
          {problem('message')}
        </div>
      </div>
      {/* Honeypot for bots. Hidden from everyone else. */}
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      {status.kind === 'failed' ? (
        <p role="alert" className="mt-4 flex gap-2.5 font-medium text-danger">
          <CircleAlert size={19} className="mt-0.5 flex-none" aria-hidden="true" />
          {status.message}
        </p>
      ) : null}
      <button type="submit" className="button button-primary mt-5" disabled={status.kind === 'sending'}>
        <Send size={16} aria-hidden="true" />
        {status.kind === 'sending' ? 'Sending…' : 'Send message'}
      </button>
    </form>
  );
}

function MailInstead() {
  return (
    <div className="grid justify-items-start gap-4 @min-[44rem]/window:h-full @min-[44rem]/window:content-center">
      <h3 className="text-2xl font-bold">Email is the best way to reach me</h3>
      <p className="max-w-[46ch] text-base text-ink-2">
        Tell me about a project, a question or an idea. This opens a new message in your own email app.
      </p>
      <a href={`mailto:${site.email}`} className="button button-primary">
        <Mail size={17} aria-hidden="true" />
        Write an email
      </a>
    </div>
  );
}

export function Contact() {
  const { data, loading } = useContactStatus();
  return (
    <div className="split">
      <aside className="sidebar">
        <div className="px-4 pt-1 pb-4 compact:pt-4">
          <h3 className="text-xl font-bold">Let’s talk</h3>
          <p className="mt-2 text-ink-2">
            I’m happy to hear about software projects, open source, and anything involving servers.
          </p>
          <ul className="mt-4 space-y-1">
            <li className="flex items-center gap-1">
              <a
                href={`mailto:${site.email}`}
                className="flex min-h-8 flex-1 items-center gap-2.5 font-medium compact:min-h-11 hover:text-link"
              >
                <Mail size={16} aria-hidden="true" />
                {site.email}
              </a>
              <CopyEmail />
            </li>
            <li>
              <a
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-8 items-center gap-2.5 font-medium compact:min-h-11 hover:text-link"
              >
                <GitHubMark className="size-4" />
                {site.handle}
                <span className="sr-only">on GitHub</span>
              </a>
            </li>
            <li>
              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-8 items-center gap-2.5 font-medium compact:min-h-11 hover:text-link"
              >
                <LinkedInMark className="size-[15px]" />
                sukhadsahay
                <span className="sr-only">on LinkedIn</span>
              </a>
            </li>
          </ul>
        </div>
      </aside>
      <div className="pane">
        <div className="scroll-area relative h-full overflow-x-hidden px-5 pt-1 pb-6 compact:pt-5">
          {data?.enabled ? (
            <ContactForm />
          ) : loading && !data ? (
            <div className="grid gap-4" role="status" aria-label="Loading">
              <Skeleton className="h-7 w-44" />
              <Skeleton className="h-10" />
              <Skeleton className="h-10" />
              <Skeleton className="h-32" />
            </div>
          ) : (
            <MailInstead />
          )}
        </div>
      </div>
    </div>
  );
}
