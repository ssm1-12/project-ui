import { Button } from "../ui/button";

export function ChoiceButtons<T extends string>({ label, options, value, onChange, variant = "pills" }: {
  label: string;
  options: readonly { value: T; label: string }[];
  value: T;
  variant?: "pills" | "segmented";
  onChange: (value: T) => void;
}) {
  return <div className="pf-choices" data-variant={variant} role="group" aria-label={label}>
    {options.map((option) => <Button key={option.value} type="button" size="sm"
      aria-pressed={value === option.value} variant={value === option.value ? "default" : "outline"}
      onClick={() => onChange(option.value)}>{option.label}</Button>)}
  </div>;
}
