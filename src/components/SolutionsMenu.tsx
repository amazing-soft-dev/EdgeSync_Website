import { useEffect, useId, useRef, useState } from 'react';

interface Item {
  label: string;
  href: string;
}

interface Props {
  items: Item[];
  currentPath: string;
}

/** Desktop Solutions menu: click, hover, and keyboard open it; Escape and an outside click close it. */
export default function SolutionsMenu({ items, currentPath }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const here = items.some((item) => currentPath.startsWith(item.href));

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
      className="relative"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        aria-controls={menuId}
        aria-current={here ? 'page' : undefined}
        onClick={() => setOpen((value) => !value)}
        className="group flex min-h-11 items-center opacity-90 transition-opacity hover:opacity-100 aria-[current=page]:opacity-100"
      >
        <span className="link-sweep">Solutions</span>
      </button>
      <ul
        id={menuId}
        hidden={!open}
        className="bg-ink-900 text-paper-50 absolute top-full left-0 z-50 mt-2 min-w-52 border border-white/15 p-2"
      >
        {items.map((item) => (
          <li key={item.href}>
            <a
              href={item.href}
              aria-current={currentPath.startsWith(item.href) ? 'page' : undefined}
              onClick={() => setOpen(false)}
              className="block px-3 py-2 text-[0.95rem] hover:bg-white/10 aria-[current=page]:bg-white/10"
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
