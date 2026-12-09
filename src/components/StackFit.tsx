import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

export interface StackLayer {
  label: string;
  note: string;
  ours?: boolean;
}

interface Props {
  layers: StackLayer[];
  isNot: string[];
  caption: string;
}

/**
 * The defense stack. Layers are selectable. When the section enters the view, an accent walks
 * down the stack once and then rests on the selected layer. The panel on the right follows the
 * selection. Reduced motion skips the walk; the words stay the ones already on the page.
 */
export default function StackFit({ layers, isNot, caption }: Props) {
  const initial = Math.max(
    0,
    layers.findIndex((layer) => layer.ours),
  );
  const [index, setIndex] = useState(initial);
  const [pass, setPass] = useState<number | null>(null);
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);
  const cancelSweep = useRef(false);

  useEffect(() => {
    const section = document.getElementById('fit');
    if (!section) return;
    section.dataset.fitReady = 'true';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let timer = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry?.isIntersecting) return;
        io.disconnect();
        let step = 0;
        setPass(0);
        timer = window.setInterval(() => {
          if (cancelSweep.current) {
            window.clearInterval(timer);
            setPass(null);
            return;
          }
          step += 1;
          if (step >= layers.length) {
            window.clearInterval(timer);
            setPass(null);
            return;
          }
          setPass(step);
        }, 280);
      },
      { threshold: 0.4 },
    );
    io.observe(section);
    return () => {
      io.disconnect();
      window.clearInterval(timer);
    };
  }, [layers.length]);

  const pick = (next: number) => {
    cancelSweep.current = true;
    setPass(null);
    setIndex(next);
  };

  const onKey = (event: KeyboardEvent<HTMLButtonElement>) => {
    const dir = event.key === 'ArrowDown' ? 1 : event.key === 'ArrowUp' ? -1 : 0;
    if (!dir) return;
    event.preventDefault();
    const next = (index + dir + layers.length) % layers.length;
    pick(next);
    buttons.current[next]?.focus();
  };

  return (
    <div className="mt-14 grid gap-14 md:mt-20 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
      <figure aria-labelledby="stack-caption" className="min-w-0">
        <div role="radiogroup" aria-label="Where EdgeSync sits in the stack" className="grid gap-2">
          {layers.map((layer, i) => {
            const selected = i === index;
            const lit = pass === null ? selected : i === pass;
            return (
              <button
                key={layer.label}
                ref={(el) => {
                  buttons.current[i] = el;
                }}
                type="button"
                role="radio"
                aria-checked={selected}
                tabIndex={selected ? 0 : -1}
                onClick={() => pick(i)}
                onMouseEnter={() => pick(i)}
                onFocus={() => pick(i)}
                onKeyDown={onKey}
                className={`grid gap-1 border border-l-2 p-5 text-left transition-[border-color,background-color] duration-300 ${
                  layer.ours
                    ? 'bg-(--surface) text-(--on-surface)'
                    : lit
                      ? 'bg-black/5'
                      : 'bg-transparent'
                } ${lit ? 'border-(--mark)' : 'border-(--on-surface)'}`}
              >
                <span className="text-h6 font-medium">{layer.label}</span>
                <span className={`text-ui ${layer.ours ? 'text-(--on-surface-muted)' : 'muted'}`}>
                  {layer.note}
                </span>
              </button>
            );
          })}
        </div>
        <figcaption id="stack-caption" className="text-ui muted mt-4">
          {caption}
        </figcaption>
      </figure>

      <div className="grid min-w-0 items-center">
        {layers.map((layer, i) => {
          const selected = i === index;
          return (
            <div
              key={layer.label}
              aria-hidden={!selected}
              className={`col-start-1 row-start-1 transition-[opacity,visibility] duration-300 ${
                selected ? 'visible opacity-100' : 'invisible opacity-0'
              }`}
            >
              {layer.ours ? (
                <div data-testid="fit-not">
                  <h3 className="text-h5 font-sans font-medium">EdgeSync is not</h3>
                  <ul className="dash-list mt-5 grid gap-4">
                    {isNot.map((text) => (
                      <li key={text} className="text-body-lg flex gap-3">
                        {text}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <p data-testid="fit-note" className="text-h4 max-w-[28rem] font-sans font-medium">
                  {layer.note}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
