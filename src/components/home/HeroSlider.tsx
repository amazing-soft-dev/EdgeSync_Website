import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import PartitionDiagram, { type Stage } from './PartitionDiagram';

/** Time each slide shows before the next one (audit: hero autoplay). */
export const SLIDE_MS = 5000;

export interface Slide {
  title: string;
  caption: string;
}

interface Props {
  slides: Slide[];
  /** The hero copy, rendered on the server and passed through. */
  children?: ReactNode;
}

/**
 * Hero with the three-stage partition loop. Autoplays at 5 s per slide with a progress bar per
 * tab, pauses on the Pause control or while keyboard focus is inside, and never autoplays under
 * prefers-reduced-motion. Without JavaScript, slide 1 shows and the copy is unaffected.
 */
export default function HeroSlider({ slides, children }: Props) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [focusInside, setFocusInside] = useState(false);
  const [ready, setReady] = useState(false);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const elapsed = useRef(0);
  const count = slides.length;

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setPlaying(false);
    setReady(true);
  }, []);

  const go = useCallback((next: number) => {
    elapsed.current = 0;
    for (const bar of bars.current) if (bar) bar.style.transform = 'scaleX(0)';
    setIndex(next);
  }, []);

  const running = ready && playing && !focusInside;

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    let frame = requestAnimationFrame(function tick(now) {
      elapsed.current += Math.max(0, now - last);
      last = now;
      const bar = bars.current[index];
      if (bar) bar.style.transform = `scaleX(${Math.min(elapsed.current / SLIDE_MS, 1)})`;
      if (elapsed.current >= SLIDE_MS) {
        go((index + 1) % count);
        return;
      }
      frame = requestAnimationFrame(tick);
    });
    return () => cancelAnimationFrame(frame);
  }, [running, index, count, go]);

  const onTabKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const step = event.key === 'ArrowRight' ? 1 : event.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    event.preventDefault();
    const next = (index + step + count) % count;
    go(next);
    tabs.current[next]?.focus();
  };

  return (
    <div
      data-hero-ready={ready ? 'true' : undefined}
      data-slide={index + 1}
      onFocus={(e) => {
        if ((e.target as HTMLElement).matches(':focus-visible')) setFocusInside(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusInside(false);
      }}
      className="container-page flex min-h-svh flex-col pt-28 pb-8 md:pt-32"
    >
      <div className="grid flex-1 items-center gap-12 lg:grid-cols-[1.05fr_1fr] lg:gap-16">
        <div>{children}</div>

        <div
          role="group"
          aria-roledescription="carousel"
          aria-label="How EdgeSync handles a partition"
          className="relative"
        >
          <div className="grid max-w-[40rem] lg:max-w-none">
            {slides.map((slide, i) => (
              <div
                key={slide.title}
                id={`hero-slide-${i + 1}`}
                role="tabpanel"
                aria-labelledby={`hero-tab-${i + 1}`}
                aria-hidden={i !== index}
                inert={i !== index}
                className={`col-start-1 row-start-1 transition-[opacity,visibility] duration-500 ${
                  i === index ? 'visible opacity-100' : 'invisible opacity-0'
                }`}
              >
                <PartitionDiagram stage={i as Stage} />
                <p className="text-body muted mt-4">{slide.caption}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-20 flex items-stretch gap-4 md:mt-16">
        <div
          role="tablist"
          aria-label="Partition stages"
          className="grid flex-1 grid-cols-3 gap-4 md:gap-6"
        >
          {slides.map((slide, i) => (
            <button
              key={slide.title}
              ref={(el) => {
                tabs.current[i] = el;
              }}
              id={`hero-tab-${i + 1}`}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-controls={`hero-slide-${i + 1}`}
              tabIndex={i === index ? 0 : -1}
              onClick={() => go(i)}
              onKeyDown={onTabKey}
              className="group flex min-h-11 flex-col gap-3 pt-1 text-left"
            >
              <span
                aria-hidden="true"
                className="bg-paper-50/20 relative block h-0.5 w-full overflow-hidden"
              >
                <span
                  ref={(el) => {
                    bars.current[i] = el;
                  }}
                  data-progress
                  className="bg-paper-50 absolute inset-0 origin-left"
                  style={{ transform: 'scaleX(0)' }}
                />
              </span>
              <span
                className={`text-ui font-medium transition-opacity max-md:sr-only ${
                  i === index ? 'opacity-100' : 'opacity-55 group-hover:opacity-80'
                }`}
              >
                {slide.title}
              </span>
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          className="text-ui flex min-h-11 min-w-16 items-start justify-end gap-2 pt-1 font-medium opacity-80 hover:opacity-100"
        >
          {playing ? 'Pause' : 'Play'}
        </button>
      </div>
    </div>
  );
}
