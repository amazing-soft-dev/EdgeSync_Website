import type { Founder } from '../lib/founders';

/**
 * Founders shown on the home page (spec B9). Add someone only with verifiable facts: a name, a
 * role, one or two lines of relevant background and a public profile link. While this list is
 * empty, the section is left out entirely.
 */
export const founders: Founder[] = [];

/**
 * The section heading, once there is true, specific experience to name, e.g.
 * "Built by engineers who've shipped sync for disconnected fleets." Falls back to "Founders".
 */
export const foundersHeading: string | null = null;
