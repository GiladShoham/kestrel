// @vitest-environment jsdom
import { useState } from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';
import { Tabs } from './index';

function Example() {
  const [activeId, setActiveId] = useState('a');
  const items = [
    { id: 'a', label: 'First' },
    { id: 'b', label: 'Second' },
  ];
  return (
    <Tabs label="Example" items={items} activeId={activeId} onChange={setActiveId}>
      Showing {activeId}
    </Tabs>
  );
}

it('switches with the mouse and the arrow keys, and names the panel after the tab', async () => {
  render(<Example />);
  await userEvent.click(screen.getByRole('tab', { name: 'Second' }));
  expect(screen.getByRole('tabpanel', { name: 'Second' }).textContent).toBe('Showing b');
  await userEvent.keyboard('{ArrowRight}');
  expect(screen.getByRole('tabpanel', { name: 'First' }).textContent).toBe('Showing a');
  expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'First' }));
});
