import { useState, type KeyboardEvent, type MouseEvent } from "react";
import { Star } from "lucide-react";

export interface RateProps {
  label: string;
  value: number;
  onChange?: (value: number) => void;
  max?: number;
  allowHalf?: boolean;
  clearable?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  texts?: readonly string[];
  showScore?: boolean;
}

export function Rate({
  label, value, onChange, max = 5, allowHalf = false, clearable = true,
  disabled = false, readOnly = false, texts = [], showScore = false,
}: RateProps) {
  const [preview, setPreview] = useState<number | null>(null);
  const limit = Number.isFinite(max) ? Math.max(1, Math.min(10, Math.floor(max))) : 5;
  const step = allowHalf ? 0.5 : 1;
  const min = clearable ? 0 : step;
  const clamp = (score: number) => Math.min(limit, Math.max(0, score));
  const selected = Number.isFinite(value) ? clamp(Math.round(value / step) * step) : 0;
  const locked = disabled || readOnly || !onChange;
  const display = preview !== null && !locked ? clamp(preview) : selected;
  const textAt = (score: number) => texts[Math.ceil(score) - 1] ?? "";
  function setScore(score: number) {
    const next = clamp(Math.max(min, score));
    if (!locked && next !== selected) onChange?.(next);
    setPreview(null);
  }
  function onKeyDown(event: KeyboardEvent) {
    if (locked) return;
    const keys: Record<string, number> = {
      ArrowRight: selected + step, ArrowUp: selected + step, ArrowLeft: selected - step,
      ArrowDown: selected - step, Home: min, End: limit, Delete: min, Backspace: min,
    };
    if (!Object.hasOwn(keys, event.key)) return;
    event.preventDefault();
    setScore(keys[event.key]);
  }
  function scoreAt(event: MouseEvent<HTMLSpanElement>, index: number) {
    const rect = event.currentTarget.getBoundingClientRect();
    const half = allowHalf && event.clientX < rect.left + rect.width / 2;
    return index + (half ? 0.5 : 1);
  }
  return <div className="ui-rate" data-disabled={disabled}>
    <div className="ui-rate-stars" role="slider" tabIndex={disabled ? -1 : 0}
      aria-label={label} aria-valuemin={clearable || !selected ? 0 : min} aria-valuemax={limit}
      aria-valuenow={selected} aria-valuetext={selected ? (selected + " 分 " + textAt(selected)).trim() : "未评分"}
      aria-disabled={disabled} aria-readonly={readOnly || !onChange}
      onKeyDown={onKeyDown} onPointerLeave={() => setPreview(null)} onBlur={() => setPreview(null)}>
      {Array.from({ length: limit }, (_, index) =>
        <span className="ui-rate-star" aria-hidden key={index}
          onPointerMove={event => {
            if (!locked && event.pointerType !== "touch") setPreview(scoreAt(event, index));
          }}
          onClick={event => {
            if (locked) return;
            const score = scoreAt(event, index);
            setScore(clearable && score === selected ? 0 : score);
          }}>
          <Star strokeWidth={1.6} />
          <Star strokeWidth={1.6} fill="currentColor"
            style={{ clipPath: "inset(0 " + Math.min(100, Math.max(0, 100 * (index + 1 - display))) + "% 0 0)" }} />
        </span>)}
    </div>
    {showScore && <strong>{display.toFixed(allowHalf ? 1 : 0)}</strong>}
    {!!texts.length && <span className="ui-rate-text">{display ? textAt(display) || (!showScore && display + " 分") : "未评分"}</span>}
  </div>;
}
