/**
 * Scroll reveal (design review, issue #31). Blocks below the first screen fade up as they come
 * into view. Content is never hidden without JavaScript: only this script marks a block
 * `pending`, and it does nothing when the reader prefers reduced motion or the browser lacks
 * IntersectionObserver.
 */

/** What reveals: each section's direct content, and the items of its lists and grids. */
export const REVEAL_SELECTOR = [
  'main > section:not(:first-child) .container-page > *',
  'main > section:not(:first-child) [data-reveal-stagger] > *',
].join(', ');

/** Delay between siblings in a staggered list, and the most any item waits. */
const STAGGER_MS = 70;
const MAX_DELAY_MS = 350;

export function initReveal(
  doc: Document = document,
  win: Window & typeof globalThis = window,
): void {
  if (!('IntersectionObserver' in win)) return;
  if (win.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const viewportBottom = win.innerHeight;
  const blocks = [...doc.querySelectorAll<HTMLElement>(REVEAL_SELECTOR)].filter(
    // Anything already on screen stays as it is, so nothing flashes at load.
    (el) => el.getBoundingClientRect().top > viewportBottom,
  );

  const observer = new win.IntersectionObserver(
    (entries: IntersectionObserverEntry[]) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target as HTMLElement;
        el.dataset.revealState = 'shown';
        observer.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.05 },
  );

  for (const el of blocks) {
    const parent = el.parentElement;
    if (parent?.hasAttribute('data-reveal-stagger')) {
      const index = [...parent.children].indexOf(el);
      el.style.setProperty('--reveal-delay', `${Math.min(index * STAGGER_MS, MAX_DELAY_MS)}ms`);
    }
    el.dataset.revealState = 'pending';
    observer.observe(el);
  }

  doc.documentElement.dataset.revealReady = 'true';
}
