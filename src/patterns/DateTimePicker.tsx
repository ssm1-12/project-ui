import { useLayoutEffect, useRef, useState, type AriaAttributes, type KeyboardEvent } from "react";
import { CalendarDays, ChevronDown, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Clock3 } from "lucide-react";
import { Popover } from "radix-ui";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { usePortalTheme } from "../ui/portal-theme";
import {
  addDays, addMonths, calendarRows, clamp, dateTimeRange, isLocalDateTime, localMinute, timeOptions,
  weekDay, type DateTimeRange,
} from "./dateTime";

export type DateTimePickerProps = Pick<AriaAttributes, "aria-invalid" | "aria-describedby"> & {
  label: string;
  /** Local YYYY-MM-DDTHH:mm, or an empty string for no selection. */
  value: string;
  onChange: (value: string) => void;
  /** Inclusive local minute boundaries. Empty strings remove the corresponding limit. */
  min?: string;
  max?: string;
  id?: string;
  disabled?: boolean;
  clearable?: boolean;
  placeholder?: string;
};

export function DateTimePicker(props: DateTimePickerProps) {
  const { label, value, min, max, disabled, placeholder = "选择日期和时间" } = props;
  const { triggerRef, portalRef, content } = usePortalTheme();
  const [open, setOpen] = useState(false);
  if (disabled && open) setOpen(false);

  const range = dateTimeRange(min, max);
  const invalid = !range || (value !== "" && (!isLocalDateTime(value) || clamp(value, range) !== value));

  function commit(next: string) {
    if (disabled) return;
    if (next && (!range || !isLocalDateTime(next) || clamp(next, range) !== next)) return;
    setOpen(false);
    if (next !== value) props.onChange(next);
  }

  return <Popover.Root open={open && !disabled} onOpenChange={setOpen}>
    <span className="pf-datetime">
      <Popover.Trigger asChild>
        <Input ref={triggerRef} type="text" role="combobox" readOnly id={props.id} aria-label={label}
          value={value.replace("T", " ")} placeholder={placeholder} disabled={disabled}
          aria-invalid={invalid || props["aria-invalid"]} aria-describedby={props["aria-describedby"]}
          onKeyDown={event => {
            if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
              event.preventDefault();
              setOpen(true);
            }
          }} />
      </Popover.Trigger>
      <CalendarDays size={16} aria-hidden />
      <ChevronDown size={15} aria-hidden />
    </span>
    <Popover.Portal>
      <Popover.Content ref={portalRef} className="ui-kit pf-datetime-popup" aria-label={label}
        align="start" sideOffset={6} collisionPadding={10}
        onOpenAutoFocus={event => {
          const cell = content.current?.querySelector<HTMLButtonElement>('[role=grid] button[tabindex="0"]');
          if (cell) {
            event.preventDefault();
            cell.focus({ preventScroll: true });
          }
        }}>
        <DateTimePanel key={JSON.stringify([value, min, max])} range={range} value={value}
          clearable={props.clearable !== false} commit={commit} cancel={() => setOpen(false)} />
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>;
}

type PanelProps = {
  value: string;
  range: DateTimeRange | null;
  clearable: boolean;
  commit: (next: string) => void;
  cancel: () => void;
};

function DateTimePanel({ value, range, clearable, commit, cancel }: PanelProps) {
  const now = localMinute();
  const today = now.slice(0, 10);
  const [draft, setDraft] = useState(() => range ? clamp(isLocalDateTime(value) ? value : now, range) : "");
  const selected = draft.slice(0, 10);
  const days = range && { min: range.min.slice(0, 10), max: range.max.slice(0, 10) };
  const [cursor, setCursor] = useState(selected);
  const month = cursor.slice(0, 7);
  const title = month.slice(0, 4) + "年" + Number(month.slice(5)) + "月";
  const activeCell = useRef<HTMLButtonElement>(null);
  const moveFocus = useRef(false);

  useLayoutEffect(() => {
    if (moveFocus.current) activeCell.current?.focus();
    moveFocus.current = false;
  }, [cursor]);

  function moveTo(day: string) {
    moveFocus.current = day !== cursor;
    setCursor(day);
  }

  function select(day: string) {
    if (!range || !days || !day || day !== clamp(day, days)) return;
    moveTo(day);
    setDraft(clamp(day + draft.slice(10), range));
  }

  function navigate(event: KeyboardEvent<HTMLTableElement>) {
    if (!days || event.altKey || event.metaKey || event.ctrlKey) return;
    const jump = event.shiftKey ? 12 : 1;
    let next: string;
    switch (event.key) {
      case "ArrowLeft": next = addDays(cursor, -1); break;
      case "ArrowRight": next = addDays(cursor, 1); break;
      case "ArrowUp": next = addDays(cursor, -7); break;
      case "ArrowDown": next = addDays(cursor, 7); break;
      case "Home": next = addDays(cursor, -weekDay(cursor)); break;
      case "End": next = addDays(cursor, 6 - weekDay(cursor)); break;
      case "PageUp": next = addMonths(cursor, -jump); break;
      case "PageDown": next = addMonths(cursor, jump); break;
      default: return;
    }
    event.preventDefault();
    if (next) moveTo(clamp(next, days));
  }

  function step(offset: number, label: string, Icon: typeof ChevronLeft) {
    function destination(from: string) {
      const target = addMonths(from, offset);
      const next = days && target ? clamp(target, days) : "";
      return next.slice(0, 7) === target.slice(0, 7) ? next : "";
    }
    const next = destination(cursor);
    return <Button type="button" variant="ghost" size="icon" aria-label={label}
      disabled={!next} onClick={() => {
        // Retain focus for repeated paging unless this button is about to become disabled.
        if (destination(next)) setCursor(next);
        else moveTo(next);
      }}>
      <Icon aria-hidden />
    </Button>;
  }

  function clock(part: "hour" | "minute") {
    if (!range) return null;
    const hour = part === "hour";
    return <span className="pf-datetime-part">
      <select aria-label={hour ? "小时" : "分钟"} value={hour ? draft.slice(11, 13) : draft.slice(14)}
        onChange={event => {
          const text = event.target.value;
          const next = hour ? draft.slice(0, 11) + text + draft.slice(13) : draft.slice(0, 14) + text;
          setDraft(clamp(next, range));
        }}>
        {timeOptions(draft, part, range).map(({ text, disabled }) =>
          <option key={text} value={text} disabled={disabled}>{text}</option>)}
      </select>
      <ChevronDown size={13} aria-hidden />
    </span>;
  }

  return <>
    {days ? <>
      <div className="pf-datetime-head">
        {step(-12, "上一年", ChevronsLeft)}
        {step(-1, "上个月", ChevronLeft)}
        <strong aria-live="polite">{title}</strong>
        {step(1, "下个月", ChevronRight)}
        {step(12, "下一年", ChevronsRight)}
      </div>
      <table role="grid" aria-label={title} onKeyDown={navigate}>
        <thead><tr>{["一", "二", "三", "四", "五", "六", "日"].map(day =>
          <th key={day} scope="col" aria-label={"星期" + day}>{day}</th>)}</tr></thead>
        <tbody>{calendarRows(cursor).map((week, row) =>
          <tr key={row}>{week.map((day, col) => {
            if (!day) return <td key={col} />;
            const date = Number(day.slice(8));
            return <td key={col} aria-selected={day === selected}>
              <Button type="button" variant="ghost" size="icon" disabled={day < days.min || day > days.max}
                ref={day === cursor ? activeCell : undefined} tabIndex={day === cursor ? 0 : -1}
                data-outside={!day.startsWith(month) || undefined} aria-current={today === day ? "date" : undefined}
                aria-label={day.slice(0, 4) + "年" + Number(day.slice(5, 7)) + "月" + date + "日"}
                onClick={() => select(day)}>{date}</Button>
            </td>;
          })}</tr>)}</tbody>
      </table>
      <div className="pf-datetime-clock">
        <span aria-live="polite"><Clock3 size={15} aria-hidden />{selected}</span>
        {clock("hour")}<b aria-hidden>:</b>{clock("minute")}
      </div>
    </> : <p role="alert">可选时间范围无效</p>}
    <div className="pf-datetime-actions">
      {days && <Button type="button" variant="ghost" disabled={today < days.min || today > days.max}
        onClick={() => select(today)}>今天</Button>}
      {clearable && <Button type="button" variant="ghost" disabled={!value} onClick={() => commit("")}>清空</Button>}
      <Button type="button" variant="outline" onClick={cancel}>取消</Button>
      <Button type="button" disabled={!range} onClick={() => commit(draft)}>确定</Button>
    </div>
  </>;
}
