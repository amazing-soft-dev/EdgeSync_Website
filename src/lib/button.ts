/**
 * Black pill. Every tone is the same control: a near-black gradient, white type,
 * and a 44px minimum height. Hover and keyboard focus lighten it.
 */
export type ButtonTone = 'light' | 'dark' | 'signal';

const pill =
  'group/button text-ui inline-flex min-h-11 items-center gap-3 rounded-[999px] bg-[linear-gradient(#26262a,#08080a)] px-5 font-medium text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),inset_0_-1px_1px_rgba(0,0,0,0.5),0_7px_16px_-6px_rgba(0,0,0,0.38)] transition-[filter] duration-300 ease-(--ease-out-soft) hover:brightness-125 focus-visible:brightness-125 disabled:cursor-not-allowed disabled:opacity-60';

const tones: Record<ButtonTone, string> = { light: pill, dark: pill, signal: pill };

export function buttonClass(tone: ButtonTone): string {
  return tones[tone];
}
