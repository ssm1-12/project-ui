import { useId, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, LockKeyhole, Search } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";

export interface TransferOption {
  id: string;
  label: string;
  disabled?: boolean;
}

export interface TransferProps {
  options: readonly TransferOption[];
  /** Selected IDs, in display order. IDs absent from options are preserved. */
  value: readonly string[];
  onChange: (ids: string[]) => void;
  label?: string;
  titles?: readonly [string, string];
  disabled?: boolean;
  locale?: "zh" | "en";
}

const copy = {
  zh: {
    label: "穿梭框", titles: ["可选项", "已选项"], search: "搜索", all: "全选",
    add: "移入", remove: "移回", empty: "暂无数据", noMatch: "未找到匹配项",
  },
  en: {
    label: "Transfer", titles: ["Available", "Selected"], search: "Search ", all: "Select all in ",
    add: "Add", remove: "Remove", empty: "No items", noMatch: "No matching items",
  },
} as const;

function normalize(text: string) {
  return text.normalize("NFKC").trim().toLowerCase();
}

function usePane(items: TransferOption[]) {
  const searchRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [checked, setChecked] = useState(new Set<string>());
  const term = normalize(query);
  const visible = term ? items.filter(item =>
    normalize(item.label).includes(term) || normalize(item.id).includes(term)) : items;
  const selectable = visible.filter(item => !item.disabled).map(item => item.id);
  const marked = selectable.filter(id => checked.has(id));

  // A host refresh can remove, move or disable a checked item independently of the filter.
  if (checked.size) {
    const valid = items.filter(item => !item.disabled && checked.has(item.id));
    if (valid.length !== checked.size) setChecked(new Set(valid.map(item => item.id)));
  }

  function check(ids: string[], next: boolean) {
    setChecked(previous => {
      const updated = new Set(previous);
      for (const id of ids) {
        if (next) updated.add(id);
        else updated.delete(id);
      }
      return updated;
    });
  }

  return {
    searchRef, query, setQuery, visible, selectable, marked, checked, check,
    filtered: !!term, clear: () => setChecked(new Set()),
  };
}

type PaneState = ReturnType<typeof usePane>;

function Pane({ title, state, disabled, text }: {
  title: string;
  state: PaneState;
  disabled?: boolean;
  text: typeof copy.zh | typeof copy.en;
}) {
  const listId = useId();
  const { query, setQuery, visible, selectable, marked, checked, check } = state;
  const all = marked.length > 0 && marked.length === selectable.length;
  const mixed = marked.length > 0 && !all;

  return <div className="pf-transfer-pane" role="group" aria-label={title}>
    <label className="pf-transfer-header">
      <input type="checkbox" aria-label={text.all + title} aria-controls={listId}
        disabled={disabled || !selectable.length} checked={all}
        ref={node => { if (node) node.indeterminate = mixed; }}
        onChange={event => check(selectable, event.target.checked)} />
      <span>{title}</span>
      <small aria-live="polite" aria-atomic="true">
        {marked.length > 0 && marked.length + " / "}{visible.length}
      </small>
    </label>
    <div className="pf-transfer-search">
      <Search size={15} aria-hidden />
      <Input type="search" ref={state.searchRef} autoComplete="off" disabled={disabled}
        aria-label={text.search + title} aria-controls={listId} placeholder={text.search + title}
        value={query} onChange={event => setQuery(event.target.value)}
        onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === "Enter") event.preventDefault();
          if (event.key === "Escape" && query) {
            event.preventDefault();
            event.stopPropagation();
            setQuery("");
          }
        }} />
    </div>
    <div className="pf-transfer-list" id={listId}>
      {visible.map(item => <label key={item.id}>
        <input type="checkbox" disabled={disabled || item.disabled}
          checked={!item.disabled && checked.has(item.id)}
          onChange={event => check([item.id], event.target.checked)} />
        <span>{item.label}</span>
        {item.disabled && <LockKeyhole size={14} aria-hidden />}
      </label>)}
      {!visible.length && <p role="status">{state.filtered ? text.noMatch : text.empty}</p>}
    </div>
  </div>;
}

export function Transfer({ options, value, onChange, label, titles, disabled, locale = "zh" }: TransferProps) {
  const text = copy[locale];
  const [source, target] = titles ?? text.titles;
  const selected = new Set(value);
  const roster = new Map<string, TransferOption>();
  for (const item of options) {
    if (item.id && !roster.has(item.id)) roster.set(item.id, item);
  }
  const left = usePane([...roster.values()].filter(item => !selected.has(item.id)));
  const right = usePane([...selected].flatMap(id => roster.get(id) ?? []));

  function move(from: PaneState, keyboard: boolean) {
    if (disabled || !from.marked.length) return;
    const next = new Set(selected);
    for (const id of from.marked) {
      if (from === left) next.add(id);
      else next.delete(id);
    }
    onChange([...next]);
    from.clear();
    if (keyboard) from.searchRef.current?.focus();
  }

  return <div className="pf-transfer" role="group" aria-label={label ?? text.label} lang={locale}>
    <div className="pf-transfer-layout">
      <Pane title={source} state={left} disabled={disabled} text={text} />
      <div className="pf-transfer-actions">
        <Button type="button" disabled={disabled || !left.marked.length}
          aria-label={locale === "zh" ? text.add + target : "Add to " + target}
          onClick={event => move(left, event.detail === 0)}>
          {text.add}<ArrowRight aria-hidden />
        </Button>
        <Button type="button" variant="outline" disabled={disabled || !right.marked.length}
          aria-label={locale === "zh" ? text.remove + source : "Remove from " + target}
          onClick={event => move(right, event.detail === 0)}>
          <ArrowLeft aria-hidden />{text.remove}
        </Button>
      </div>
      <Pane title={target} state={right} disabled={disabled} text={text} />
    </div>
  </div>;
}
