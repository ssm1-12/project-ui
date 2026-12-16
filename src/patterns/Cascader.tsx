import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { Check, ChevronDown, ChevronRight, LockKeyhole, Search, X } from "lucide-react";
import { Popover } from "radix-ui";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { usePortalTheme } from "../ui/portal-theme";
import {
  moveOption, resolveSelection, samePath, searchPaths, visibleColumns,
  type CascaderOption, type CascaderRow,
} from "./cascaderModel";

export type { CascaderOption };
export type CascaderProps = {
  options: readonly CascaderOption[];
  value: readonly string[];
  onChange: (path: string[]) => void;
  label: string;
  placeholder?: string;
  expandTrigger?: "click" | "hover";
  disabled?: boolean;
  clearable?: boolean;
  searchable?: boolean;
};

export function Cascader({
  options, value, onChange, label, placeholder = "请选择", expandTrigger = "click",
  disabled, clearable, searchable,
}: CascaderProps) {
  const { triggerRef, portalRef, content } = usePortalTheme();
  const trigger = useRef<HTMLButtonElement>(null);
  const hoverTimer = useRef<number | undefined>(undefined);
  const treeId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [expanded, setExpanded] = useState<string[]>([]);
  const [active, setActive] = useState<string[]>([]);
  if (disabled && open) setOpen(false);

  const selected = resolveSelection(options, value);
  const choice = selected.map(option => option.label).join(" / ");
  const canClear = clearable && !disabled && value.length > 0;
  const term = searchable ? query.trim() : "";
  const columns = useMemo(() => {
    if (!open) return [];
    return term ? [searchPaths(options, term)] : visibleColumns(options, expanded);
  }, [open, options, term, expanded]);
  const depth = term ? 0 : Math.min(active.length || columns.length, columns.length) - 1;
  const rows = columns[depth] ?? [];
  const cursor = rows.findIndex(row => !row.disabled && samePath(row.path, active));
  const rowId = (level: number, index: number) => treeId + "-" + level + "-" + index;
  const activeId = cursor < 0 ? undefined : rowId(depth, cursor);

  function cancelHover() {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = undefined;
  }

  useEffect(() => cancelHover, [open, expandTrigger, term]);

  // Keep the new column in view even when only two levels fit on screen.
  useEffect(() => {
    if (!open) return;
    const frame = requestAnimationFrame(() => {
      const panel = content.current?.querySelector(".pf-cascader-columns");
      if (!panel) return;
      panel.scrollLeft = panel.scrollWidth;
      panel.querySelector("[data-active=true]")?.scrollIntoView({ block: "nearest", inline: "nearest" });
    });
    return () => cancelAnimationFrame(frame);
  }, [open, activeId, columns.length, expanded, content]);

  function toggle(next: boolean, direction?: 1 | -1) {
    cancelHover();
    setOpen(next);
    setQuery("");
    const path = next && selected.length && !selected.some(option => option.disabled) ? [...value] : [];
    setExpanded(path.slice(0, -1));
    setActive(direction && !path.length ? moveOption(visibleColumns(options, [])[0] ?? [], -1, direction) : path);
  }

  function choose(row: CascaderRow, keyboard = false) {
    cancelHover();
    if (disabled || row.disabled) return;
    if (row.children?.length) {
      setExpanded(row.path);
      const child = keyboard && row.children.find(item => !item.disabled);
      setActive(child ? [...row.path, child.value] : []);
    } else {
      toggle(false);
      if (!samePath(row.path, value)) onChange(row.path);
    }
  }

  function navigate(event: KeyboardEvent) {
    if (event.nativeEvent.isComposing) return;
    cancelHover();
    const key = event.key;
    if (key === "ArrowDown" || key === "ArrowUp" || (!term && (key === "Home" || key === "End"))) {
      event.preventDefault();
      const next = moveOption(rows, key === "Home" || key === "End" ? -1 : cursor,
        key === "ArrowUp" || key === "End" ? -1 : 1);
      setActive(next);
      if (!term && next.length) setExpanded(next.slice(0, -1));
    } else if (!term && key === "ArrowLeft" && depth > 0) {
      event.preventDefault();
      setActive(expanded.slice(0, depth));
      setExpanded(expanded.slice(0, depth - 1));
    } else if (!term && key === "ArrowRight" && rows[cursor]?.children?.length) {
      event.preventDefault();
      choose(rows[cursor], true);
    } else if (key === "Enter" || (!searchable && key === " ")) {
      event.preventDefault();
      // A refresh may have removed the focused search result. Never commit its replacement.
      const row = rows[cursor] ?? (term && !active.length ? rows[0] : undefined);
      if (row) choose(row, true);
    }
  }

  return <Popover.Root open={open && !disabled} onOpenChange={toggle}>
    <div className="pf-cascader" ref={triggerRef}>
      <Popover.Trigger asChild>
        <Button ref={trigger} type="button" variant="outline" className="pf-pick-trigger" role="combobox"
          disabled={disabled} aria-label={label} aria-description={choice || placeholder}
          title={choice || undefined} data-placeholder={!choice || undefined}
          onKeyDown={event => {
            if (event.key === "ArrowDown" || event.key === "ArrowUp") {
              event.preventDefault();
              toggle(true, event.key === "ArrowDown" ? 1 : -1);
            }
          }}>
          <span>{choice || placeholder}</span><ChevronDown size={16} aria-hidden />
        </Button>
      </Popover.Trigger>
      {canClear && <Button type="button" size="icon-xs" variant="ghost" className="pf-cascader-clear"
        aria-label={"清空" + label} onClick={() => {
          toggle(false);
          trigger.current?.focus();
          onChange([]);
        }}>
        <X size={14} aria-hidden />
      </Button>}
    </div>
    <Popover.Portal>
      <Popover.Content ref={portalRef} className="ui-kit pf-cascader-menu" align="start" sideOffset={5}
        collisionPadding={12} aria-label={label} onKeyDown={navigate}
        onEscapeKeyDown={event => { if (event.isComposing) event.preventDefault(); }}>
        {searchable && <div className="pf-cascader-search">
          <Search size={15} aria-hidden />
          <Input type="search" role="combobox" autoComplete="off" aria-label={"搜索" + label}
            placeholder="搜索名称或路径" aria-haspopup={term ? "listbox" : "tree"} aria-controls={treeId}
            aria-expanded={open} aria-autocomplete="list" aria-activedescendant={activeId}
            value={query} onChange={event => { setQuery(event.target.value); setActive([]); }} />
        </div>}
        <div className="pf-cascader-columns" id={treeId} role={term ? "listbox" : "tree"} aria-label={label}
          tabIndex={searchable ? undefined : 0} aria-activedescendant={searchable ? undefined : activeId}>
          {columns.map((column, level) => (
            <div role="presentation" className="pf-cascader-column" key={term || JSON.stringify(expanded.slice(0, level))}>
              {column.map((row, index) => {
                const branch = !!row.children?.length;
                const showing = branch && expanded[level] === row.value && level + 1 < columns.length;
                const checked = !branch && samePath(row.path, value);
                return <div key={JSON.stringify(row.path)} id={rowId(level, index)}
                  role={term ? "option" : "treeitem"} aria-level={term ? undefined : level + 1}
                  aria-setsize={column.length} aria-posinset={index + 1}
                  aria-disabled={row.disabled} aria-expanded={branch ? showing : undefined}
                  aria-selected={branch ? undefined : checked} data-active={level === depth && cursor === index}
                  onMouseDown={event => event.preventDefault()}
                  onPointerMove={event => {
                    if (expandTrigger !== "hover" || event.pointerType !== "mouse" || term || showing
                      || row.disabled || hoverTimer.current !== undefined) return;
                    hoverTimer.current = window.setTimeout(() => {
                      setExpanded(branch ? row.path : row.path.slice(0, -1));
                      setActive([]);
                    }, 120);
                  }}
                  onPointerLeave={cancelHover} onClick={() => choose(row)}>
                  <span>{row.label}</span>
                  {row.disabled ? <LockKeyhole size={13} aria-hidden /> : branch ? <ChevronRight size={15} aria-hidden />
                    : checked && <Check size={15} aria-hidden />}
                </div>;
              })}
            </div>
          ))}
        </div>
        {!rows.length && <p role="status">{term ? "未找到匹配选项" : "暂无可选项"}</p>}
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>;
}
