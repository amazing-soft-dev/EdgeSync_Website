import { useEffect, useId, useRef, useState } from 'react';

interface Item {
  label: string;
  href: string;
}

interface Props {
  items: Item[];
  currentPath: string;
}

/** Desktop Solutions menu. The open panel's top padding is the hit bridge. */
export default function SolutionsMenu({ items, currentPath }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const menuId = useId();
  const here = items.some((item) => currentPath.startsWith(item.href));

  const clearClose = () => {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
  };
  const openMenu = () => {
    clearClose();
    setOpen(true);
  };
  const scheduleClose = () => {
    clearClose();
    closeTimer.current = setTimeout(() => setOpen(false), 200);
  };

  useEffect(() => clearClose, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    const onPointer = (event: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onPointer);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onPointer);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className="relative flex h-full items-center"
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-current={here ? 'page' : undefined}
        onClick={(event) => {
          if (event.detail === 0) {
            setOpen((value) => !value);
            return;
          }
          openMenu();
        }}
        className="group flex h-full min-h-11 items-center opacity-90 transition-opacity hover:opacity-100 aria-[current=page]:opacity-100"
      >
        <span className="link-sweep">Solutions</span>
      </button>
      <div hidden={!open} className="absolute top-full left-0 z-50 min-w-52 pt-3">
        <ul
          id={menuId}
          data-testid="solutions-panel"
          className="glass-card px-2 py-2 text-(--on-surface)"
        >
          {items.map((item) => (
            <li key={item.href}>
              <a
                href={item.href}
                aria-current={currentPath.startsWith(item.href) ? 'page' : undefined}
                onClick={() => setOpen(false)}
                className="block rounded-2xl px-3 py-2 text-[0.95rem] hover:bg-black/5 aria-[current=page]:bg-black/5"
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
