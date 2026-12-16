import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";

export interface CarouselItem {
  id: string;
  label: string;
  content: ReactNode;
}
export interface CarouselProps {
  label: string;
  items: readonly CarouselItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (id: string) => void;
  indicatorTrigger?: "click" | "hover";
  loop?: boolean;
  autoPlay?: boolean;
  interval?: number;
}

export function Carousel({ label, items, value, defaultValue, onChange, indicatorTrigger = "click",
  loop = true, autoPlay = false, interval = 5000 }: CarouselProps) {
  const [local, setLocal] = useState(defaultValue);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [visible, setVisible] = useState(false);
  const element = useRef<HTMLElement>(null);
  const touch = useRef<{ x: number; y: number } | null>(null);
  const id = useId();
  const index = Math.max(0, items.findIndex(item => item.id === (value ?? local)));
  const current = items[index];
  const multiple = items.length > 1;
  const canNext = loop || index < items.length - 1;
  const auto = multiple && autoPlay;
  const running = auto && playing && !hovered && visible && canNext;

  function choose(target: number) {
    if (!multiple || (!loop && (target < 0 || target >= items.length))) return;
    const next = items[(target + items.length) % items.length];
    if (next.id === current.id) return;
    if (value === undefined) setLocal(next.id);
    onChange?.(next.id);
  }

  useEffect(() => {
    if (!auto || !element.current) return;
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const reduce = () => { if (media.matches) setPlaying(false); };
    reduce();
    media.addEventListener("change", reduce);
    let inView = typeof IntersectionObserver === "undefined";
    const update = () => setVisible(!document.hidden && inView);
    const observer = inView ? undefined : new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      update();
    });
    observer?.observe(element.current);
    document.addEventListener("visibilitychange", update);
    update();
    return () => {
      observer?.disconnect();
      media.removeEventListener("change", reduce);
      document.removeEventListener("visibilitychange", update);
    };
  }, [auto]);
  // Parent renders can recreate the item array and callback between ticks.
  const advance = useRef(() => {});
  useEffect(() => { advance.current = () => choose(index + 1); });
  useEffect(() => {
    if (!running) return;
    const delay = Number.isFinite(interval) ? Math.max(1500, interval) : 5000;
    const timer = window.setTimeout(() => advance.current(), delay);
    return () => window.clearTimeout(timer);
  }, [running, interval, current?.id]);

  if (!current) return null;
  return <section className="ui-carousel" ref={element} aria-label={label} aria-roledescription="走马灯"
    tabIndex={multiple ? 0 : undefined}
    onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
    onFocus={event => {
      if (auto && !event.currentTarget.contains(event.relatedTarget) && !(event.target as Element).closest(".ui-carousel-play")) {
        setPlaying(false);
      }
    }}
    onKeyDown={event => {
      if (!multiple || (event.target as Element).closest(".ui-carousel-slide")) return;
      const steps: Record<string, number> = { ArrowLeft: index - 1, ArrowRight: index + 1, Home: 0, End: items.length - 1 };
      if (Object.hasOwn(steps, event.key)) {
        event.preventDefault();
        setPlaying(false);
        choose(steps[event.key]);
      }
    }}>
    <div id={id} className="ui-carousel-frame" aria-live={running ? "off" : "polite"} aria-atomic>
      <div className="ui-carousel-slide" key={current.id} role="group" aria-roledescription="幻灯片"
        aria-label={current.label + "，第 " + (index + 1) + " 张，共 " + items.length + " 张"}
        onTouchStart={event => {
          const point = event.touches[0];
          touch.current = event.touches.length === 1 ? { x: point.clientX, y: point.clientY } : null;
        }}
        onTouchCancel={() => { touch.current = null; }}
        onTouchEnd={event => {
          const start = touch.current;
          touch.current = null;
          if (!start) return;
          const dx = event.changedTouches[0].clientX - start.x;
          const dy = event.changedTouches[0].clientY - start.y;
          if (Math.abs(dx) > Math.max(36, Math.abs(dy) * 1.5)) {
            setPlaying(false);
            choose(index + (dx > 0 ? -1 : 1));
          }
        }}>
        {current.content}
      </div>
    </div>
    {multiple && <div className="ui-carousel-controls">
      <button type="button" aria-controls={id} aria-label="上一张" disabled={!loop && !index}
        onClick={() => choose(index - 1)}><ChevronLeft size={17} /></button>
      <div className="ui-carousel-steps">
        {items.map((item, i) => <button key={item.id} type="button" aria-controls={id}
          aria-current={index === i ? "true" : undefined} aria-label={"第 " + (i + 1) + " 张 " + item.label}
          onMouseEnter={indicatorTrigger === "hover" ? () => choose(i) : undefined}
          onClick={() => choose(i)} />)}
      </div>
      <button type="button" aria-controls={id} aria-label="下一张" disabled={!canNext}
        onClick={() => choose(index + 1)}><ChevronRight size={17} /></button>
      {auto && <button type="button" className="ui-carousel-play" aria-controls={id}
        aria-label={playing && canNext ? "暂停轮播" : "开始轮播"}
        onClick={() => {
          if (!canNext) choose(0);
          setPlaying(!canNext || !playing);
        }}>{playing && canNext ? <Pause size={14}/> : <Play size={14}/>}</button>}
    </div>}
  </section>;
}
