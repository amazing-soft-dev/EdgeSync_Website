import { useEffect } from 'react';

/** Distance in px after which scrolling down hides the header. */
export const HIDE_AFTER = 120;

export interface HeaderState {
  hidden: boolean;
  solid: boolean;
}

/**
 * Pure scroll rule (audit: header-hide-show). At the top a header over a dark hero is
 * transparent; scrolling down past HIDE_AFTER hides it; scrolling up brings it back solid.
 */
export function nextHeaderState(
  y: number,
  lastY: number,
  overHero: boolean,
  current: HeaderState,
): HeaderState {
  if (y <= 8) return { hidden: false, solid: !overHero };
  if (y > lastY && y > HIDE_AFTER) return { hidden: true, solid: true };
  if (y < lastY) return { hidden: false, solid: true };
  return current;
}

/** Renders nothing; keeps #site-header's data-hidden and data-solid in step with scrolling. */
export default function HeaderScroll() {
  useEffect(() => {
    const header = document.getElementById('site-header');
    if (!header) return;
    const overHero = header.dataset.overHero === 'true';
    let lastY = window.scrollY;
    let state: HeaderState = { hidden: false, solid: header.dataset.solid === 'true' };
    let frame = 0;

    const apply = () => {
      frame = 0;
      const y = window.scrollY;
      const menuOpen = header.dataset.menuOpen === 'true';
      state = menuOpen
        ? { hidden: false, solid: true }
        : nextHeaderState(y, lastY, overHero, state);
      lastY = y;
      header.dataset.hidden = String(state.hidden);
      header.dataset.solid = String(state.solid);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    apply();
    window.addEventListener('scroll', onScroll, { passive: true });
    // Lets tests (and CSS, if needed) know the scroll behavior is live.
    header.dataset.scrollReady = 'true';
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);
  return null;
}
