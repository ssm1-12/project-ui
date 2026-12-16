import { useRef, useState, type ReactNode } from "react";
import { Tabs as Primitive } from "radix-ui";

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
  disabled?: boolean;
}
export interface TabsProps {
  label: string;
  items: readonly TabItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  activationMode?: "manual" | "automatic";
}

export function Tabs({ label, items, value, defaultValue, onChange, activationMode }: TabsProps) {
  const [local, setLocal] = useState(defaultValue);
  const selected = items.find(item => !item.disabled && item.id === local) ?? items.find(item => !item.disabled);
  const notified = useRef<string | null>(null);
  function select(id: string) {
    // An automatic trigger can notify both on focus and on the same mouse down.
    if (notified.current === id) return;
    notified.current = id;
    queueMicrotask(() => { notified.current = null; });
    if (value === undefined) setLocal(id);
    onChange?.(id);
  }
  return <Primitive.Root className="ui-tabs" value={value ?? selected?.id ?? ""} onValueChange={select} activationMode={activationMode}>
    <Primitive.List aria-label={label}>
      {items.map(item => <Primitive.Trigger key={item.id} value={item.id} disabled={item.disabled}>
        {item.label}
      </Primitive.Trigger>)}
    </Primitive.List>
    {items.map(item => <Primitive.Content key={item.id} value={item.id}>{item.content}</Primitive.Content>)}
  </Primitive.Root>;
}
