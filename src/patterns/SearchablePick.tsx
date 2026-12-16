import { useId, useState, type AriaAttributes } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Popover } from "radix-ui";
import type { Option } from "../domain/types";
import { Button } from "../ui/button";
import { usePortalTheme } from "../ui/portal-theme";
import { Input } from "../ui/input";

type Selection =
  | { multiple?: false; value: string; onChange: (id: string) => void; clearLabel?: string }
  | { multiple: true; value: readonly string[]; onChange: (ids: string[]) => void; clearLabel: string };

export type PickProps = Selection & Pick<AriaAttributes, "aria-invalid" | "aria-describedby"> & {
  label: string;
  id?: string;
  name?: string;
  disabled?: boolean;
  required?: boolean;
  placeholder?: string;
};

export type SearchablePickProps = PickProps & {
  items: readonly Option[];
  searchPlaceholder?: string;
  noMatchMessage?: string;
};

function normalize(value: string) {
  return value.normalize("NFKC").trim().toLowerCase();
}

export function SearchablePick(props: SearchablePickProps) {
  const { label, items, placeholder = "请选择", disabled, required } = props;
  const { triggerRef, portalRef } = usePortalTheme();
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeId, setActiveId] = useState<string>();
  // Re-enabling a field must not reopen the previous search and steal focus.
  if (disabled && open) setOpen(false);
  const roster = new Map<string, Option>();
  for (const item of items) {
    if (item.id && !roster.has(item.id)) roster.set(item.id, item);
  }
  const selected = props.multiple ? props.value : props.value ? [props.value] : [];
  const choice = selected.map(id => roster.get(id)?.label).filter(Boolean).join("、");
  const term = normalize(query);
  const options = open ? [...roster.values()].filter(item => !term ||
    [item.label, item.id, item.email].some(text => text && normalize(text).includes(term))) : [];
  if (open && !term && props.clearLabel && (selected.length || (props.multiple && options.length))) {
    options.unshift({ id: "", label: props.clearLabel });
  }
  // The host may refresh or reorder choices while the search is open.
  const activeIndex = activeId === undefined ? -1 : options.findIndex(item => item.id === activeId);
  const optionId = (index: number) => listId + "-" + index;

  function toggle(next: boolean) {
    setOpen(next);
    setQuery("");
    setActiveId(undefined);
  }

  function select(id: string) {
    if (props.multiple) {
      if (!id) {
        if (selected.length) props.onChange([]);
      } else {
        props.onChange(selected.includes(id) ? selected.filter(value => value !== id) : [...selected, id]);
      }
      return;
    }
    toggle(false);
    if (props.value !== id) props.onChange(id);
  }

  return <Popover.Root open={open && !disabled} onOpenChange={toggle}>
    <Popover.Trigger asChild>
      <Button ref={triggerRef} type="button" role="combobox" variant="outline" className="pf-pick-trigger"
        id={props.id} name={props.name} disabled={disabled} aria-label={label} data-placeholder={!choice || undefined}
        aria-description={choice || placeholder} aria-required={required} aria-invalid={props["aria-invalid"]}
        aria-describedby={props["aria-describedby"]} title={choice || undefined}
        onKeyDown={event => {
          if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
            event.preventDefault();
            toggle(true);
          }
        }}>
        <span>{choice || placeholder}</span><ChevronDown size={16} aria-hidden />
      </Button>
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Content ref={portalRef} className="ui-kit pf-pick-menu" align="start" sideOffset={4} collisionPadding={12}
        aria-label={"搜索" + label}>
        <Input role="combobox" type="search" aria-label={"搜索" + label}
          placeholder={props.searchPlaceholder || "搜索" + label} autoComplete="off"
          aria-expanded={open} aria-controls={listId} aria-autocomplete="list"
          aria-activedescendant={options[activeIndex] ? optionId(activeIndex) : undefined}
          value={query} onChange={event => { setQuery(event.target.value); setActiveId(undefined); }}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter") {
              event.preventDefault();
              const option = activeId !== undefined ? options[activeIndex] : term ? options[0] : undefined;
              if (option) select(option.id);
            } else if (options.length && (event.key === "ArrowDown" || event.key === "ArrowUp")) {
              event.preventDefault();
              const step = event.key === "ArrowDown" ? 1 : -1;
              const start = activeIndex < 0 && step < 0 ? 0 : activeIndex;
              const index = (start + step + options.length) % options.length;
              setActiveId(options[index].id);
              document.getElementById(optionId(index))?.scrollIntoView({ block: "nearest" });
            }
          }} />
        <div id={listId} role="listbox" aria-label={label} aria-multiselectable={props.multiple || undefined}>
          {options.map(({ id, label: text }, index) => {
            const checked = id ? selected.includes(id) : !selected.length;
            return <Button key={id} id={optionId(index)} type="button" role="option" tabIndex={-1}
              variant="ghost" aria-selected={checked} data-active={activeIndex === index}
              onMouseDown={event => event.preventDefault()} onClick={() => select(id)}>
              <span>{text}</span>{checked && <Check size={15} aria-hidden />}
            </Button>;
          })}
        </div>
        {!options.length && <p role="status">{props.noMatchMessage || "未找到匹配选项"}</p>}
      </Popover.Content>
    </Popover.Portal>
  </Popover.Root>;
}
