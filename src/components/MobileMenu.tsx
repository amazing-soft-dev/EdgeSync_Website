import { useCallback, useEffect, useRef, useState } from 'react';

interface Link {
  label: string;
  href: string;
  external?: boolean;
}

interface Props {
  links: Link[];
  cta: Link;
}

const FOCUSABLE = 'a[href], button:not([disabled])';

/**
 * Phone-width navigation (< 810px): a "Menu" button that opens a full-height dark panel.
 * Escape or a link closes it, focus returns to the button, and Tab stays inside while open.
 */
export default function MobileMenu({ links, cta }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback((returnFocus: boolean) => {
    setOpen(false);
    if (returnFocus) buttonRef.current?.focus();
  }, []);

  useEffect(() => {
    const header = document.getElementById('site-header');
    header?.setAttribute('data-menu-open', String(open));
    document.documentElement.style.overflow = open ? 'hidden' : '';
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        close(true);
        return;
      }
      if (event.key !== 'Tab' || !rootRef.current) return;
      const items = [...rootRef.current.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (event.shiftKey && (active === first || !rootRef.current.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !rootRef.current.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, close]);

  return (
    <div ref={rootRef} className="md:hidden">
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu-panel"
        aria-label="Menu"
        onClick={() => setOpen((v) => !v)}
        className="relative -mr-2 flex size-11 items-center justify-center"
      >
        <span aria-hidden="true" className="relative block h-3 w-7">
          <span
            className={`absolute left-0 h-px w-7 bg-current transition-transform duration-300 ${open ? 'top-1.5 rotate-45' : 'top-0'}`}
          />
          <span
            className={`absolute left-0 h-px w-7 bg-current transition-transform duration-300 ${open ? 'top-1.5 -rotate-45' : 'top-3'}`}
          />
        </span>
      </button>
      <nav
        id="mobile-menu-panel"
        aria-label="Main menu"
        hidden={!open}
        className="bg-ink-900 text-paper-50 fixed inset-x-0 top-20 bottom-0 overflow-y-auto px-4 pt-6 pb-10"
      >
        <ul className="flex flex-col gap-1">
          {links.map((link) => (
            <li key={link.href}>
              <a
                href={link.href}
                onClick={() => close(false)}
                {...(link.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="block py-2 text-[1.75rem] leading-tight font-medium"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
        <a
          href={cta.href}
          onClick={() => close(false)}
          className="text-ui bg-paper-50 text-ink-850 mt-10 inline-flex h-12 items-center px-5 font-medium"
        >
          {cta.label}
        </a>
      </nav>
    </div>
  );
}
