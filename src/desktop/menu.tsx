'use client';

import { AnimatePresence, motion } from 'motion/react';
import { useEffect, useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import { cn } from '@/lib/cn';

const ENABLED_ITEMS = '[role^="menuitem"]:not([aria-disabled="true"])';

export type MenuEntry =
  | 'separator'
  | {
      label: string;
      onSelect?: () => void;
      href?: string;
      disabled?: boolean;
      hint?: string;
      /** Marks the current choice in a group. */
      checked?: boolean;
    };

interface MenuProps {
  label: ReactNode;
  name: string;
  entries: MenuEntry[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** Opens the neighbouring menu when Left or Right is pressed. */
  onStep?: (direction: 1 | -1) => void;
  /** Lets hovering switch menus once one is already open. */
  hoverOpens?: boolean;
  align?: 'left' | 'right';
  className?: string;
}

/** The rows of a menu. `onChoose` runs before the chosen entry's own action. */
export function MenuItems({ entries, onChoose }: { entries: MenuEntry[]; onChoose: () => void }) {
  return entries.map((entry, index) => {
    if (entry === 'separator')
      return <div key={index} role="separator" className="mx-2.5 my-[5px] h-px bg-line" />;
    const content = (
      <>
        <span className="w-4 text-center" aria-hidden="true">
          {entry.checked ? '✓' : ''}
        </span>
        <span className="flex-1">{entry.label}</span>
        {entry.hint ? <span className="pl-6 opacity-70">{entry.hint}</span> : null}
      </>
    );
    const shared = {
      tabIndex: -1,
      role: entry.checked === undefined ? 'menuitem' : 'menuitemradio',
      'aria-checked': entry.checked,
      'aria-disabled': entry.disabled || undefined,
      className:
        'flex w-full items-center min-h-6 rounded-[5px] pr-2.5 pl-1 text-left outline-none focus:bg-accent focus:text-on-accent aria-disabled:opacity-45',
      onPointerMove: (event: React.PointerEvent<HTMLElement>) => {
        if (!entry.disabled && document.activeElement !== event.currentTarget) event.currentTarget.focus();
      },
      onClick: () => {
        if (entry.disabled) return;
        onChoose();
        entry.onSelect?.();
      },
    };
    return entry.href ? (
      <a
        key={entry.label}
        {...shared}
        href={entry.href}
        {...(entry.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      >
        {content}
      </a>
    ) : (
      <button key={entry.label} type="button" {...shared}>
        {content}
      </button>
    );
  });
}

/** Arrow keys, Home, End and typing a letter, shared by every menu. Returns whether the key was used. */
export function moveInMenu(event: KeyboardEvent, menu: HTMLElement | null): boolean {
  const items = [...(menu?.querySelectorAll<HTMLElement>(ENABLED_ITEMS) ?? [])];
  const index = items.indexOf(document.activeElement as HTMLElement);
  const move = (next: number) => items.at(next % items.length)?.focus();
  if (event.key === 'ArrowDown') move(index + 1);
  else if (event.key === 'ArrowUp') move(index <= 0 ? -1 : index - 1);
  else if (event.key === 'Home') move(0);
  else if (event.key === 'End') move(-1);
  else if (/^[a-z]$/i.test(event.key) && !event.ctrlKey && !event.metaKey) {
    const key = event.key.toLowerCase();
    [...items.slice(index + 1), ...items]
      .find((item) => item.textContent?.trim().toLowerCase().startsWith(key))
      ?.focus();
  } else return false;
  return true;
}

/** A menu button that follows the ARIA menu pattern: arrow keys, Home, End, Escape and typing a letter. */
export function Menu({
  label,
  name,
  entries,
  open,
  onOpenChange,
  onStep,
  hoverOpens,
  align = 'left',
  className,
}: MenuProps) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const list = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    list.current?.querySelector<HTMLElement>(ENABLED_ITEMS)?.focus();
    const onPointerDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) onOpenChange(false);
    };
    document.addEventListener('pointerdown', onPointerDown, true);
    return () => document.removeEventListener('pointerdown', onPointerDown, true);
  }, [open, onOpenChange]);

  function onKeyDown(event: KeyboardEvent) {
    if (moveInMenu(event, list.current)) {
      // Handled.
    } else if (event.key === 'ArrowRight' && onStep) onStep(1);
    else if (event.key === 'ArrowLeft' && onStep) onStep(-1);
    else if (event.key === 'Escape') {
      onOpenChange(false);
      button.current?.focus();
    } else if (event.key === 'Tab') {
      onOpenChange(false);
      return;
    } else return;
    event.preventDefault();
  }

  return (
    <div ref={root} className="relative h-full">
      <button
        ref={button}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={typeof label === 'string' ? undefined : name}
        className={cn(
          'flex h-full items-center rounded-md px-2.5 transition-colors aria-expanded:bg-white/22 hover:bg-white/12',
          className,
        )}
        onClick={() => onOpenChange(!open)}
        onPointerEnter={() => hoverOpens && !open && onOpenChange(true)}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' && !open) {
            event.preventDefault();
            onOpenChange(true);
          }
        }}
      >
        {label}
      </button>
      <AnimatePresence>
        {open ? (
          <motion.div
            ref={list}
            id={id}
            role="menu"
            aria-label={name}
            className={cn(
              'menu glass glass-strong absolute top-[calc(100%+1px)]',
              align === 'right' ? 'right-0' : 'left-0',
            )}
            onKeyDown={onKeyDown}
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
          >
            <MenuItems
              entries={entries}
              onChoose={() => {
                onOpenChange(false);
                // Return focus first, so an action that opens a window can take it from here.
                button.current?.focus();
              }}
            />
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
