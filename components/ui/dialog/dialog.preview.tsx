import '@kestrel/ui/theme';
import { useState } from 'react';
import { Dialog } from './index';

export function Open() {
  const [isOpen, setIsOpen] = useState(true);
  return (
    <div style={{ minHeight: 240, padding: 16 }}>
      <button onClick={() => setIsOpen(true)}>Open dialog</button>
      <Dialog title="Delete this report?" isOpen={isOpen} onClose={() => setIsOpen(false)}>
        <p>You can create it again at any time.</p>
        <button onClick={() => setIsOpen(false)}>Delete report</button>
      </Dialog>
    </div>
  );
}
