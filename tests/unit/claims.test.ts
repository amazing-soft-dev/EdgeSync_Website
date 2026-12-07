import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { describe, expect, it } from 'vitest';
import { CAPABILITY_IDS, STATUS_TABLE_IDS, claimSchema, requireClaims } from '../../src/lib/claims';
import { statusErrors } from '../../src/lib/status';

const rows = parse(readFileSync('src/content/claims.yml', 'utf8')) as Record<string, unknown>[];
const valid = {
  id: 'x',
  claim: 'X',
  pages: ['/'],
  status: 'Planned',
  evidence: null,
  owner: 'Engineering',
  review: '2027-01-06',
};

describe('claims register (test list R6)', () => {
  // T31: every row is complete and uses an allowed status.
  it('has a status, owner and review date on every row', () => {
    for (const row of rows) {
      const result = claimSchema.safeParse(row);
      expect(result.success, `${String(row.id)}: ${result.error?.message}`).toBe(true);
    }
    expect(statusErrors(rows as { id: string; status: unknown }[])).toEqual([]);
  });

  it('has unique ids', () => {
    const ids = rows.map((r) => r.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  // T31: every capability the home page shows has a row.
  it('covers every B4 capability and B7 status row', () => {
    const typed = rows as { id: string }[];
    expect(() => requireClaims(typed, STATUS_TABLE_IDS)).not.toThrow();
    expect(() => requireClaims(typed, CAPABILITY_IDS)).not.toThrow();
  });

  // T33 (data side): the B7 rows and statuses, in order.
  it('carries the B7 statuses for the status table', () => {
    const table = requireClaims(
      rows as { id: string; claim: string; status: string }[],
      STATUS_TABLE_IDS,
    );
    expect(table.map((r) => [r.claim, r.status])).toEqual([
      ['Protocol & consistency-model spec', 'In development'],
      ['Store-and-forward transport and relays', 'In development'],
      ['Two-node prototype (outbox, checkpoints, dedupe)', 'In development'],
      ['Deterministic simulation & DDIL fault harness', 'In development'],
      ['Conflict policies + review queue', 'Planned'],
      ['mTLS identity, authorization, signed envelopes', 'Planned'],
      ['Air-gapped control plane', 'Planned'],
      ['FIPS build, SBOM, signed releases', 'Planned'],
    ]);
  });

  it('fails the lookup, naming the ids, when a shown claim has no row', () => {
    expect(() => requireClaims([{ id: 'a' }], ['a', 'missing-one', 'missing-two'])).toThrow(
      'no row for: missing-one, missing-two',
    );
  });

  it('rejects a Tested claim without evidence', () => {
    expect(claimSchema.safeParse({ ...valid, status: 'Tested' }).success).toBe(false);
    expect(
      claimSchema.safeParse({ ...valid, status: 'Tested', evidence: 'https://example.com/r' })
        .success,
    ).toBe(true);
  });

  it('rejects a row without an owner or with a malformed review date', () => {
    expect(claimSchema.safeParse({ ...valid, owner: '' }).success).toBe(false);
    expect(claimSchema.safeParse({ ...valid, review: 'next month' }).success).toBe(false);
  });

  it('rejects a status outside the allowed four', () => {
    expect(claimSchema.safeParse({ ...valid, status: 'Done' }).success).toBe(false);
  });

  // Spec C3 shows Iron Bank as "Roadmap": a Planned claim that isn't scheduled yet.
  it('allows the roadmap flag only on Planned claims', () => {
    expect(claimSchema.safeParse({ ...valid, roadmap: true }).success).toBe(true);
    expect(
      claimSchema.safeParse({ ...valid, status: 'In development', roadmap: true }).success,
    ).toBe(false);
    expect(
      claimSchema.safeParse({ ...valid, status: 'In development', roadmap: false }).success,
    ).toBe(true);
  });
});
