// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeAll, expect, it, vi } from 'vitest';
import { KillSwitch } from './index';

beforeAll(() => {
  // jsdom has no modal dialogs, so open and close them by attribute.
  HTMLDialogElement.prototype.showModal = function show() {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function close() {
    this.open = false;
  };
});

it('asks for a reason before it stops trading', async () => {
  const onTrip = vi.fn();
  render(<KillSwitch state={{ engaged: false }} onTrip={onTrip} onReset={vi.fn()} />);
  await userEvent.click(screen.getByRole('button', { name: 'Stop trading' }));
  const confirm = screen.getAllByRole('button', { name: 'Stop trading' }).at(-1)!;
  await userEvent.click(confirm);
  expect(onTrip).not.toHaveBeenCalled();
  await userEvent.type(screen.getByLabelText('Reason'), 'Feed is stale');
  await userEvent.click(confirm);
  expect(onTrip).toHaveBeenCalledExactlyOnceWith('Feed is stale');
});

it('resets when engaged, unless blocked', async () => {
  const onReset = vi.fn();
  const props = { state: { engaged: true }, onTrip: vi.fn(), onReset };
  const { rerender } = render(<KillSwitch {...props} blockedReason="Not available to a trader" />);
  expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Allow trading' }).disabled).toBe(true);
  rerender(<KillSwitch {...props} />);
  await userEvent.click(screen.getByRole('button', { name: 'Allow trading' }));
  await userEvent.type(screen.getByLabelText('Reason'), 'Feed is back{Enter}');
  expect(onReset).toHaveBeenCalledWith('Feed is back');
});
