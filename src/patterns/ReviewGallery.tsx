import { useRef, useState, type ReactNode } from "react";
import { Dialog } from "radix-ui";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { ReviewItemCard, ReviewMark } from "../domain/ReviewItemCard";
import { itemKey } from "../domain/reviews";
import type { ReviewItem } from "../domain/types";
import { Button } from "../ui/button";
import { usePortalTheme } from "../ui/portal-theme";
import { Input } from "../ui/input";

export function ReviewCounts({ rows }: { rows: readonly { viewed?: boolean }[] }) {
  const read = rows.filter(row => row.viewed).length;
  return <span className="pf-review-counts" aria-live="polite" aria-atomic>
    <ReviewMark viewed={false} count={rows.length - read} /><ReviewMark viewed count={read} />
  </span>;
}

const pageSize = 6;

export function Gallery<T>({ title, rows, render, text, onClose }: {
  title: string;
  rows: readonly T[];
  render: (row: T) => ReactNode;
  text: (row: T) => string;
  /** Supply onClose when a host control has already opened the gallery. */
  onClose?: () => void;
}) {
  const { triggerRef, portalRef, content } = usePortalTheme();
  const body = useRef<HTMLDivElement>(null);
  const origin = useRef(typeof document !== "undefined" ? document.activeElement : null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const term = query.trim().toLowerCase();
  const matches = term ? rows.filter(row => text(row).toLowerCase().includes(term)) : rows;
  const pages = Math.ceil(matches.length / pageSize);
  const current = Math.min(page, Math.max(0, pages - 1));
  function goToPage(next: number) {
    setPage(next);
    if (body.current) body.current.scrollTop = 0;
  }
  function toggle(next: boolean) {
    setOpen(next);
    if (!next) {
      setQuery("");
      setPage(0);
      onClose?.();
    }
  }
  return <Dialog.Root open={onClose ? true : open} onOpenChange={toggle}>
    {onClose ? <span hidden ref={triggerRef} /> : <Dialog.Trigger asChild>
      <Button ref={triggerRef} type="button" size="sm" variant="outline" disabled={!rows.length}
        aria-label={"查看全部 " + title + " " + rows.length}>查看全部</Button>
    </Dialog.Trigger>}
    <Dialog.Portal>
      <Dialog.Overlay className="ui-kit pf-gallery-overlay" />
      <Dialog.Content ref={portalRef} className="ui-kit pf-gallery" aria-describedby={undefined}
        onEscapeKeyDown={event => {
          // A host detail dialog can already own focus before Radix updates its layer stack.
          if (content.current?.getAttribute("aria-hidden") === "true") event.preventDefault();
        }}
        onCloseAutoFocus={event => {
          const button = origin.current;
          if (onClose && button instanceof HTMLElement && button.isConnected) {
            event.preventDefault();
            button.focus({ preventScroll: true });
          }
        }}>
        <header><Dialog.Title>{title}</Dialog.Title>
          <Dialog.Close asChild><Button variant="outline" size="icon-sm" type="button" aria-label="关闭"><X /></Button></Dialog.Close>
        </header>
        <div ref={body} className="pf-gallery-body">
          <Input type="search" aria-label={"搜索 " + title} placeholder="搜索" value={query}
            onChange={e => { setQuery(e.target.value); goToPage(0); }} />
          <div className="pf-gallery-grid">
            {matches.slice(current * pageSize, (current + 1) * pageSize).map(render)}
            {!matches.length && <p className="pf-empty" role="status">没有符合条件的记录。</p>}
          </div>
        </div>
        {pages > 1 && <footer>
          <Button type="button" variant="outline" size="icon-sm" aria-label="上一页" disabled={!current}
            onClick={() => goToPage(current - 1)}><ChevronLeft /></Button>
          <span aria-live="polite">{current + 1} / {pages}</span>
          <Button type="button" variant="outline" size="icon-sm" aria-label="下一页" disabled={current + 1 >= pages}
            onClick={() => goToPage(current + 1)}><ChevronRight /></Button>
        </footer>}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>;
}

export interface ReviewGalleryProps {
  title: string;
  items: readonly ReviewItem[];
  today?: string;
  onOpenItem?: (item: ReviewItem) => void;
  onClose?: () => void;
}

export function ReviewGallery({ title, items, today, onOpenItem, onClose }: ReviewGalleryProps) {
  return <Gallery title={title} rows={items} onClose={onClose}
    text={item => [item.title, item.project, item.gate, item.kind === "Risk" ? "" : item.owner, item.note].join(" ")}
    render={item => <ReviewItemCard key={itemKey(item)} item={item} today={today} onOpen={onOpenItem} />} />;
}

export function ItemPanel({ title, items, today, onOpenItem, children, id, kind }: ReviewGalleryProps & {
  id?: string; kind: ReviewItem["kind"]; children?: ReactNode;
}) {
  return <section id={id} className="pf-review-group" aria-label={title} data-kind={kind} tabIndex={-1}>
    <div className="pf-section-title"><h3>{title}</h3><ReviewCounts rows={items} />
      <ReviewGallery title={title} items={items} today={today} onOpenItem={onOpenItem} />
    </div>
    {children ?? <div className="pf-item-scroller">
      {items.map(item => <ReviewItemCard item={item} today={today} onOpen={onOpenItem} key={itemKey(item)} />)}
      {!items.length && <p className="pf-empty">暂无事项</p>}
    </div>}
  </section>;
}
