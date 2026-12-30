// @vitest-environment jsdom
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it, vi } from 'vitest';
import { ChoiceChips } from './index';

it('shows the chosen value and reports a new one', async () => {
  const onChange = vi.fn();
  const choices = [
    { value: 1, label: 'One' },
    { value: 2, label: 'Two' },
  ];
  render(<ChoiceChips label="Count" choices={choices} value={1} onChange={onChange} />);
  expect(screen.getByRole('button', { name: 'One', pressed: true })).toBeDefined();
  await userEvent.click(screen.getByRole('button', { name: 'Two', pressed: false }));
  expect(onChange).toHaveBeenCalledExactlyOnceWith(2);
});
