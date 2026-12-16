import { Check } from "lucide-react";

export interface Step {
  id: string;
  title: string;
  description?: string;
  disabled?: boolean;
}

export interface StepsProps {
  label: string;
  items: readonly Step[];
  value: string;
  /** Omit the handler for a read-only progress indicator. */
  onChange?: (id: string) => void;
}

export function Steps({ items, label, value, onChange }: StepsProps) {
  const current = items.findIndex(item => item.id === value);
  if (!items.length) return null;
  return <ol className="ui-steps" aria-label={label}>
    {items.map(({ id, title, description, disabled }, index) => {
      const done = index < current;
      const content = <>
        <span className="ui-step-marker" aria-hidden>{done ? <Check size={16} strokeWidth={2.5} /> : index + 1}</span>
        <span>{title}{description && <small>{description}</small>}</span>
      </>;
      return <li key={id} data-done={done} aria-current={index === current ? "step" : undefined}>
        {onChange ? <button type="button" disabled={disabled} onClick={() => onChange(id)}>{content}</button> : <div>{content}</div>}
      </li>;
    })}
  </ol>;
}
