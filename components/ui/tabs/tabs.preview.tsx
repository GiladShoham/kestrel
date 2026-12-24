import '@kestrel/ui/theme';
import { useState } from 'react';
import { Tabs } from './index';

const items = [
  { id: 'overview', label: 'Overview' },
  { id: 'history', label: 'History' },
  { id: 'notes', label: 'Notes' },
];

export function ThreeViews() {
  const [activeId, setActiveId] = useState('overview');
  return (
    <div style={{ padding: 16 }}>
      <Tabs label="Report" items={items} activeId={activeId} onChange={setActiveId}>
        This is the {activeId}.
      </Tabs>
    </div>
  );
}
