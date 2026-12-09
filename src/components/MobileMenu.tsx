import { useCallback, useEffect, useRef, useState } from 'react';
import { buttonClass } from '../lib/button';

interface Link {
  label: string;
  href?: string;
  external?: boolean;
  children?: { label: string; href: string }[];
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
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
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
    <div ref={rootRef} data-menu-ready={ready ? 'true' : undefined} className="md:hidden">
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
        className="glass-card top-header fixed inset-x-4 bottom-4 overflow-y-auto px-4 pt-6 pb-10 text-(--on-surface)"
      >
        <ul className="flex flex-col gap-1">
          {links.map((link) =>
            link.children ? (
              <li key={link.label}>
                <p className="text-ui pt-4 pb-1 tracking-wide uppercase opacity-70">{link.label}</p>
                <ul>
                  {link.children.map((child) => (
                    <li key={child.href}>
                      <a
                        href={child.href}
                        onClick={() => close(false)}
                        className="block py-2 text-[1.75rem] leading-tight font-medium"
                      >
                        {child.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </li>
            ) : (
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
            ),
          )}
        </ul>
        <a href={cta.href} onClick={() => close(false)} className={`${buttonClass('light')} mt-10`}>
          {cta.label}
        </a>
      </nav>
    </div>
  );
}
