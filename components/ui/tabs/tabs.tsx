import { useId, useRef, type KeyboardEvent, type ReactNode } from 'react';
import styles from './tabs.module.css';

export interface TabItem {
  id: string;
  label: string;
}

export interface TabsProps {
  /** Names the tabs for screen readers. */
  label: string;
  items: TabItem[];
  activeId: string;
  onChange: (id: string) => void;
  /** Content of the active tab. */
  children: ReactNode;
}

/** Switches between views of the same thing. */
export function Tabs({ label, items, activeId, onChange, children }: TabsProps) {
  const id = useId();
  const list = useRef<HTMLDivElement>(null);

  function move(event: KeyboardEvent) {
    const change = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (!change) return;
    const index = items.findIndex((item) => item.id === activeId);
    const nextIndex = (index + change + items.length) % items.length;
    const next = items[nextIndex];
    if (!next) return;
    onChange(next.id);
    list.current?.querySelectorAll('button')[nextIndex]?.focus();
  }

  return (
    <div>
      <div ref={list} className={styles.list} role="tablist" aria-label={label} onKeyDown={move}>
        {items.map((item) => (
          <button
            key={item.id}
            id={`${id}-${item.id}`}
            type="button"
            role="tab"
            className={styles.tab}
            aria-selected={item.id === activeId}
            aria-controls={`${id}-panel`}
            tabIndex={item.id === activeId ? 0 : -1}
            onClick={() => onChange(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${activeId}`}>
        {children}
      </div>
    </div>
  );
}
