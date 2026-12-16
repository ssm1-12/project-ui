import { useState, type ReactNode } from "react";
import { Accordion } from "radix-ui";
import { ChevronDown } from "lucide-react";

export interface CollapseItem {
  id: string;
  title: ReactNode;
  content: ReactNode;
  disabled?: boolean;
}

export interface CollapseProps {
  label: string;
  items: readonly CollapseItem[];
  accordion?: boolean;
  value?: readonly string[];
  defaultValue?: readonly string[];
  onChange?: (ids: string[]) => void;
}

export function Collapse({ label, items, accordion = false, value, defaultValue = [], onChange }: CollapseProps) {
  const [local, setLocal] = useState<readonly string[]>(defaultValue);
  const validIds = new Set(items.map(item => item.id));
  const expanded = [...new Set(value ?? local)].filter(id => validIds.has(id));
  function change(next: string[]) {
    if (value === undefined) setLocal(next);
    onChange?.(next);
  }
  const mode = accordion
    ? { type: "single" as const, value: expanded[0] ?? "", collapsible: true,
        onValueChange: (id: string) => change(id ? [id] : []) }
    : { type: "multiple" as const, value: expanded, onValueChange: change };
  return <Accordion.Root {...mode} className="ui-collapse" aria-label={label} role="group">
    {items.map(item => <Accordion.Item key={item.id} value={item.id} disabled={item.disabled}>
      <Accordion.Header>
        <Accordion.Trigger>
          <span>{item.title}</span>
          <ChevronDown size={17} aria-hidden />
        </Accordion.Trigger>
      </Accordion.Header>
      <Accordion.Content className="ui-collapse-content">
        <div>{item.content}</div>
      </Accordion.Content>
    </Accordion.Item>)}
  </Accordion.Root>;
}
