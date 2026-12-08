/**
 * Square 48px button from the Northridge audit. `light` rests as a paper button for dark
 * bands; `dark` rests as an ink button for light bands (it follows the light band's colors,
 * so it flips with dark mode). On hover or keyboard focus each one inverts to an outline.
 */
export type ButtonTone = 'light' | 'dark' | 'signal';

const base =
  'group/button text-ui inline-flex h-12 items-center gap-3 border px-5 font-medium transition-colors duration-300 ease-(--ease-out-soft) disabled:cursor-not-allowed disabled:opacity-60';

const tones: Record<ButtonTone, string> = {
  light:
    'border-paper-50 bg-paper-50 text-ink-850 hover:bg-transparent hover:text-paper-50 focus-visible:bg-transparent focus-visible:text-paper-50',
  dark: 'border-(--on-surface) bg-(--on-surface) text-(--surface) hover:bg-transparent hover:text-(--on-surface) focus-visible:bg-transparent focus-visible:text-(--on-surface)',
  signal:
    'border-accent bg-accent text-[#080808] hover:bg-transparent hover:text-accent focus-visible:bg-transparent focus-visible:text-accent',
};

export function buttonClass(tone: ButtonTone): string {
  return `${base} ${tones[tone]}`;
}
