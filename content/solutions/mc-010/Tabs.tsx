import { useId, useRef, type KeyboardEvent, type ReactNode } from "react";

export type Tab = { id: string; label: string; content: ReactNode };
type Props = { label: string; tabs: Tab[]; value: string; onValueChange: (id: string) => void };

export function Tabs({ label, tabs, value, onValueChange }: Props) {
  const base = useId();
  const list = useRef<HTMLDivElement>(null);
  const active = tabs.findIndex((t) => t.id === value);

  function onKeyDown(e: KeyboardEvent) {
    const target = {
      ArrowRight: (active + 1) % tabs.length,
      ArrowLeft: (active - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    }[e.key];
    if (target === undefined) return;
    e.preventDefault();
    onValueChange(tabs[target].id);
    (list.current!.children[target] as HTMLElement).focus();
  }

  return (
    <div>
      <div ref={list} role="tablist" aria-label={label} onKeyDown={onKeyDown}>
        {tabs.map((t) => (
          <button
            key={t.id}
            role="tab"
            id={`${base}-tab-${t.id}`}
            aria-selected={t.id === value}
            aria-controls={`${base}-panel-${t.id}`}
            // Roving tabindex: Tab enters the group once, then the arrow keys move inside it.
            tabIndex={t.id === value ? 0 : -1}
            onClick={() => onValueChange(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {tabs.map((t) => (
        <div key={t.id} role="tabpanel" id={`${base}-panel-${t.id}`} aria-labelledby={`${base}-tab-${t.id}`} hidden={t.id !== value} tabIndex={0}>
          {t.content}
        </div>
      ))}
    </div>
  );
}
