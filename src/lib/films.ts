/** Keep decorative background films playing, including while the page scrolls. */
export function startFilms(): void {
  const win = window as Window & { __edgeSyncFilms?: boolean };
  if (win.__edgeSyncFilms) return;
  win.__edgeSyncFilms = true;

  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const saving =
    (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData ===
    true;

  const resume = (film: HTMLVideoElement) => {
    if (film.dataset.userPaused === 'true' || motion.matches || saving) return;
    void film.play().catch(() => {
      /* Autoplay can fail; the poster stays in place. */
    });
  };

  for (const film of document.querySelectorAll<HTMLVideoElement>('video.bg-film')) {
    if (saving || motion.matches) {
      const stop = () => film.pause();
      film.addEventListener('play', stop);
      film.pause();
      continue;
    }
    film.addEventListener('pause', () => resume(film));
    resume(film);
  }

  for (const button of document.querySelectorAll<HTMLButtonElement>('[data-film-toggle]')) {
    button.addEventListener('click', () => {
      const section = button.closest('section');
      const film = section?.querySelector<HTMLVideoElement>('video.bg-film');
      if (!section || !film) return;
      const pausing = film.dataset.userPaused !== 'true';
      film.dataset.userPaused = pausing ? 'true' : 'false';
      if (pausing) film.pause();
      else resume(film);
      const label = pausing ? 'Play background video' : 'Pause background video';
      button.textContent = label;
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-pressed', pausing ? 'true' : 'false');
    });
  }
}
