'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useDesktop } from '@/desktop/desktop-context';
import type { Health } from '@/hooks/use-api';
import { usePreferences } from '@/hooks/use-preferences';
import type { GitHubOverview } from '@/integrations/github-types';
import { cn } from '@/lib/cn';
import { complete, runCommand, type Line, type Tone } from './commands';

interface Entry {
  id: number;
  input?: string;
  lines: Line[];
}

const tones: Record<Tone, string> = {
  dim: 'text-[var(--term-dim)]',
  accent: 'text-[var(--term-accent)]',
  ok: 'text-[var(--term-ok)]',
  error: 'text-[#ff9a8c]',
};

const greeting: Entry = {
  id: 0,
  lines: [
    [{ text: 'Welcome. ' }, { text: 'Type a command, or pick one below to start.', tone: 'dim' }],
    [{ text: 'Run ' }, { text: 'help', tone: 'accent' }, { text: ' to see everything.' }],
  ],
};

const quickCommands = ['help', 'about', 'projects', 'skills', 'github', 'status', 'contact', 'clear'];

async function getJson<T>(path: string): Promise<T> {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path} responded with ${response.status}`);
  return response.json() as Promise<T>;
}

function Output({ line }: { line: Line }) {
  if (line === '') return <div className="h-[1.6em]" />;
  const spans = typeof line === 'string' ? [{ text: line }] : line;
  return (
    <div className="break-words whitespace-pre-wrap">
      {spans.map((span, index) =>
        'href' in span && span.href ? (
          <a
            key={index}
            href={span.href}
            className="text-[var(--term-link)] underline decoration-1 underline-offset-3"
            {...(span.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
          >
            {span.text}
          </a>
        ) : (
          <span key={index} className={'tone' in span && span.tone ? tones[span.tone] : undefined}>
            {span.text}
          </span>
        ),
      )}
    </div>
  );
}

function Prompt() {
  return (
    <span className="flex-none text-[var(--term-ok)]">
      visitor<span className="text-[var(--term-dim)]">@sukhad</span>{' '}
      <span className="text-[var(--term-accent)]">❯</span>
    </span>
  );
}

export function Terminal() {
  const { openApp, closeApp, activeId } = useDesktop();
  const { setTheme } = usePreferences();
  const [entries, setEntries] = useState<Entry[]>([greeting]);
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const history = useRef<string[]>([]);
  const cursor = useRef(0);
  const nextId = useRef(1);
  const input = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [entries]);

  // Type straight away on a desktop. On touch screens this would throw the keyboard up uninvited.
  useEffect(() => {
    if (activeId === 'terminal' && window.matchMedia('(pointer: fine)').matches) {
      input.current?.focus({ preventScroll: true });
    }
  }, [activeId]);

  const print = (entry: Omit<Entry, 'id'>) =>
    setEntries((all) => [...all, { ...entry, id: nextId.current++ }].slice(-200));

  async function submit(command: string) {
    if (busy) return;
    const trimmed = command.trim();
    if (trimmed) history.current.push(trimmed);
    cursor.current = history.current.length;
    setValue('');
    setBusy(true);
    const result = await runCommand(command, {
      now: new Date(),
      history: history.current,
      openApp,
      setTheme,
      fetchGitHub: () => getJson<GitHubOverview>('/api/github'),
      fetchHealth: () => getJson<Health>('/api/health'),
    });
    setBusy(false);
    if (result.exit) return closeApp('terminal');
    if (result.clear) setEntries([]);
    else print({ input: command, lines: result.lines });
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Tab' && !event.shiftKey && value.trim()) {
      const { value: completed, options } = complete(value);
      // With nothing to add, let Tab leave the terminal so the keyboard is never trapped.
      if (options.length === 0 || (options.length === 1 && completed.trim() === value.trim())) return;
      event.preventDefault();
      if (options.length > 1 && completed === value) print({ input: value, lines: [options.join('  ')] });
      setValue(completed);
    } else if (event.key === 'ArrowUp' || event.key === 'ArrowDown') {
      event.preventDefault();
      const next = cursor.current + (event.key === 'ArrowUp' ? -1 : 1);
      cursor.current = Math.max(0, Math.min(next, history.current.length));
      setValue(history.current[cursor.current] ?? '');
    } else if (event.ctrlKey && event.key.toLowerCase() === 'l') {
      event.preventDefault();
      setEntries([]);
    } else if (event.ctrlKey && event.key.toLowerCase() === 'c' && !window.getSelection()?.toString()) {
      event.preventDefault();
      print({ input: `${value}^C`, lines: [] });
      setValue('');
    }
  }

  return (
    <div className="flex h-full flex-col bg-[var(--term-bg)] font-mono text-sm leading-[1.6] text-[var(--term-ink)]">
      <div
        ref={screen}
        className="scroll-area flex-1 p-4 [scrollbar-color:#4b6065_transparent]"
        onClick={() => {
          // Clicking anywhere focuses the prompt, unless text is being selected.
          if (!window.getSelection()?.toString()) input.current?.focus({ preventScroll: true });
        }}
      >
        <div role="log" aria-label="Terminal output" className="space-y-3">
          {entries.map((entry) => (
            <div key={entry.id}>
              {entry.input === undefined ? null : (
                <div className="flex gap-2.5">
                  <Prompt />
                  <span className="min-w-0 break-all">{entry.input}</span>
                </div>
              )}
              {entry.lines.map((line, index) => (
                <Output key={index} line={line} />
              ))}
            </div>
          ))}
        </div>
        <form
          className="mt-3 flex items-center gap-2.5"
          onSubmit={(event) => {
            event.preventDefault();
            void submit(value);
          }}
        >
          <Prompt />
          <input
            ref={input}
            value={value}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
            aria-label="Terminal command"
            aria-busy={busy}
            autoCapitalize="none"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            enterKeyHint="go"
            className="min-w-0 flex-1 bg-transparent text-base caret-[var(--term-accent)] outline-none desk:text-sm"
          />
        </form>
      </div>
      <div
        role="group"
        aria-label="Quick commands"
        className="flex flex-none gap-2 overflow-x-auto border-t border-white/10 p-2.5 [scrollbar-width:none]"
      >
        {quickCommands.map((command) => (
          <button
            key={command}
            type="button"
            disabled={busy}
            className={cn(
              'h-8 flex-none rounded-lg bg-white/8 px-3 transition-colors hover:bg-white/16 compact:h-11 compact:px-4',
              'outline-[var(--term-accent)]',
            )}
            onClick={() => void submit(command)}
          >
            {command}
          </button>
        ))}
      </div>
    </div>
  );
}
