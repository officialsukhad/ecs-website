import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { expect, it, vi } from 'vitest';
import { Menu } from '@/desktop/menu';

function Harness({ onSelect }: { onSelect: (label: string) => void }) {
  const [open, setOpen] = useState(false);
  const entry = (label: string, disabled = false) => ({ label, disabled, onSelect: () => onSelect(label) });
  return (
    <Menu
      name="Window"
      label="Window"
      open={open}
      onOpenChange={setOpen}
      entries={[entry('Minimize'), entry('Restore', true), 'separator', entry('Close')]}
    />
  );
}

it('can be used with the keyboard alone', async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(<Harness onSelect={onSelect} />);
  await user.tab();
  await user.keyboard('{ArrowDown}');
  expect(document.activeElement?.textContent).toContain('Minimize');
  await user.keyboard('{ArrowDown}'); // skips the disabled item
  expect(document.activeElement?.textContent).toContain('Close');
  await user.keyboard('{Enter}');
  expect(onSelect).toHaveBeenCalledWith('Close');
  expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Window' }));
});

it('closes on Escape and returns focus to its button', async () => {
  const user = userEvent.setup();
  render(<Harness onSelect={() => {}} />);
  const button = screen.getByRole('button', { name: 'Window' });
  await user.click(button);
  expect(button.getAttribute('aria-expanded')).toBe('true');
  await user.keyboard('{Escape}');
  expect(button.getAttribute('aria-expanded')).toBe('false');
  expect(document.activeElement).toBe(button);
});

it('does nothing for a disabled item', async () => {
  const user = userEvent.setup();
  const onSelect = vi.fn();
  render(<Harness onSelect={onSelect} />);
  await user.click(screen.getByRole('button', { name: 'Window' }));
  await user.click(screen.getByRole('menuitem', { name: 'Restore' }));
  expect(onSelect).not.toHaveBeenCalled();
});
