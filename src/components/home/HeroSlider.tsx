import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';

/** Time each slide shows before the next one (audit: hero autoplay). */
export const SLIDE_MS = 5000;

/**
 * Start of each beat in public/videos/hero.mp4, in seconds. One chapter per caption.
 * Tuned to the generated film. At 0s the ship is leaving a lit coast, at 5s it is
 * small on dark water, and at 10s the camera returns to the ship beside a shore dish.
 */
export const FILM_CHAPTERS = [0, 5, 10];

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
 * Hero stage captions. Autoplays at 5 s per slide with a progress bar per tab, pauses while the
 * pointer is over the hero or keyboard focus is inside, and never autoplays under
 * prefers-reduced-motion. Without JavaScript, slide 1 shows and the copy is unaffected.
 * The active index is mirrored onto #hero so the photograph can crossfade.
 * When motion is allowed and the connection is not saving data, the background film
 * plays the chapter for the active caption and pauses with the carousel.
 */
export default function HeroSlider({ slides, children }: Props) {
  const [index, setIndex] = useState(0);
  const [motionOk, setMotionOk] = useState(true);
  const [hovering, setHovering] = useState(false);
  const [focusInside, setFocusInside] = useState(false);
  const [ready, setReady] = useState(false);
  const bars = useRef<(HTMLSpanElement | null)[]>([]);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const elapsed = useRef(0);
  const count = slides.length;
  const running = ready && motionOk && !hovering && !focusInside;

  useEffect(() => {
    const hero = document.getElementById('hero');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) setMotionOk(false);
    setReady(true);
    if (!hero) return;
    const enter = () => setHovering(true);
    const leave = () => setHovering(false);
    hero.addEventListener('pointerenter', enter);
    hero.addEventListener('pointerleave', leave);
    return () => {
      hero.removeEventListener('pointerenter', enter);
      hero.removeEventListener('pointerleave', leave);
    };
  }, []);

  useEffect(() => {
    const hero = document.getElementById('hero');
    if (!hero) return;
    hero.dataset.slide = String(index + 1);
    if (ready) hero.dataset.heroReady = 'true';
  }, [index, ready]);

  useEffect(() => {
    const hero = document.getElementById('hero');
    const film = hero?.querySelector<HTMLVideoElement>('video.hero-film');
    if (!hero || !film || !motionOk) return;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection;
    if (connection?.saveData === true) return;

    const show = () => {
      hero.dataset.film = 'playing';
    };
    film.addEventListener('playing', show);

    if (!running) {
      film.pause();
      return () => film.removeEventListener('playing', show);
    }

    const start = FILM_CHAPTERS[index] ?? 0;
    let frame = 0;
    let cancelled = false;

    const playChapter = () => {
      if (cancelled) return;
      const duration = Number.isFinite(film.duration) ? film.duration : 15;
      const end = Math.min(FILM_CHAPTERS[index + 1] ?? duration, duration);
      const outside = film.currentTime < start - 0.08 || film.currentTime > end - 0.08;
      if (outside) film.currentTime = start;

      const holdAtEnd = () => {
        if (cancelled) return;
        if (film.currentTime >= end - 0.04) {
          film.pause();
          if (film.currentTime > end - 0.04) film.currentTime = Math.max(start, end - 0.04);
          return;
        }
        frame = requestAnimationFrame(holdAtEnd);
      };

      void film
        .play()
        .then(() => {
          if (cancelled) {
            film.pause();
            return;
          }
          frame = requestAnimationFrame(holdAtEnd);
        })
        .catch(() => {
          /* Autoplay can fail; the stills stay in place. */
        });
    };

    if (film.readyState >= HTMLMediaElement.HAVE_METADATA) playChapter();
    else film.addEventListener('loadedmetadata', playChapter, { once: true });

    return () => {
      cancelled = true;
      cancelAnimationFrame(frame);
      film.removeEventListener('playing', show);
      film.removeEventListener('loadedmetadata', playChapter);
      film.pause();
    };
  }, [running, index, motionOk]);

  const go = useCallback((next: number) => {
    elapsed.current = 0;
    for (const bar of bars.current) if (bar) bar.style.transform = 'scaleX(0)';
    setIndex(next);
  }, []);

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
      onFocus={(e) => {
        if ((e.target as HTMLElement).matches(':focus-visible')) setFocusInside(true);
      }}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocusInside(false);
      }}
      className="container-page flex min-h-svh flex-col pt-28 pb-8 md:pt-32"
    >
      <div className="flex flex-1 items-end pb-4">
        <div>{children}</div>
      </div>

      <div
        role="group"
        aria-roledescription="carousel"
        aria-label="How EdgeSync handles a partition"
        className="mt-10"
      >
        <div className="grid max-w-[40rem]">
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
              <p className="text-body muted">{slide.caption}</p>
            </div>
          ))}
        </div>
      </div>

      <div
        role="tablist"
        aria-label="Partition stages"
        className="mt-6 grid grid-cols-3 gap-4 md:gap-6"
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
    </div>
  );
}
