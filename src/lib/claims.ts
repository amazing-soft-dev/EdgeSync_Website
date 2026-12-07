import { z } from 'astro/zod';
import { STATUSES } from './status';

/**
 * One row of the claims register (spec G1): every capability the site shows has a row with
 * a status, an owner and a review date. Tested and Released rows must link their evidence.
 */
export const claimSchema = z
  .object({
    id: z.string().regex(/^[a-z0-9-]+$/),
    /** The wording shown on the site. */
    claim: z.string().min(1),
    /** Routes that show this claim. */
    pages: z.array(z.string().startsWith('/')).min(1),
    status: z.enum(STATUSES),
    evidence: z.url().nullable(),
    owner: z.string().min(1),
    /** Next review date. YAML loaders read 2027-01-06 as a date, so both forms are accepted. */
    review: z.coerce.date(),
    /** Shows "Roadmap" instead of Planned: intended, but not yet scheduled (spec C3, Iron Bank). */
    roadmap: z.boolean().optional(),
  })
  .refine((row) => !row.roadmap || row.status === 'Planned', {
    message: 'Only Planned claims can be marked roadmap',
    path: ['roadmap'],
  })
  .refine(
    (row) => row.evidence !== null || row.status === 'Planned' || row.status === 'In development',
    {
      message: 'Tested and Released claims need an evidence link',
      path: ['evidence'],
    },
  );

export type Claim = z.infer<typeof claimSchema>;

/**
 * Looks up the claims a section shows, in the given order. Throws (failing the build) when
 * any id has no register row, so nothing reaches the page without one.
 */
export function requireClaims<T extends { id: string }>(
  rows: readonly T[],
  ids: readonly string[],
): T[] {
  const byId = new Map(rows.map((row) => [row.id, row]));
  const missing = ids.filter((id) => !byId.has(id));
  if (missing.length > 0) {
    throw new Error(
      `Claims register (src/content/claims.yml) has no row for: ${missing.join(', ')}`,
    );
  }
  return ids.map((id) => byId.get(id)!);
}

/** Register rows the home page status table shows (spec B7), in order. */
export const STATUS_TABLE_IDS = [
  'protocol-spec',
  'transport-relays',
  'two-node-prototype',
  'simulation-harness',
  'conflict-policies',
  'identity-authorization',
  'airgapped-control-plane',
  'supply-chain',
] as const;

/** Register rows behind the home page capability cards (spec B4), in order. */
export const CAPABILITY_IDS = [
  'cap-local-first',
  'cap-outbox-inbox',
  'cap-conflict-policies',
  'cap-priority-transfer',
  'cap-relays',
  'cap-security',
  'cap-operable-offline',
] as const;
