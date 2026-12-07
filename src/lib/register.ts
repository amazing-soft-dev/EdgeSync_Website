import { getCollection } from 'astro:content';
import { requireClaims, type Claim } from './claims';

/**
 * Loads the register rows a section shows, in order. The build fails when an id has no row,
 * so a capability can't reach a page without a status.
 */
export async function loadClaims(ids: readonly string[]): Promise<Claim[]> {
  const rows = (await getCollection('claims')).map((entry) => entry.data);
  return requireClaims(rows, ids);
}

/** Same as loadClaims, keyed by id, for sections that place claims one at a time. */
export async function claimMap(ids: readonly string[]): Promise<Record<string, Claim>> {
  return Object.fromEntries((await loadClaims(ids)).map((row) => [row.id, row]));
}
