/**
 * The only statuses public copy may use, in order (spec B7 and G1).
 * A status moves forward one stage at a time, driven by release notes.
 */
export const STATUSES = ['Planned', 'In development', 'Tested', 'Released'] as const;
export type Status = (typeof STATUSES)[number];

export function isStatus(value: unknown): value is Status {
  return typeof value === 'string' && (STATUSES as readonly string[]).includes(value);
}

/** Returns one message per bad row, naming the row and the bad value. Empty means valid. */
export function statusErrors(rows: readonly { id: string; status: unknown }[]): string[] {
  return rows.flatMap(({ id, status }) => {
    if (status === undefined || status === null || status === '') {
      return [`Row "${id}": status is empty (allowed: ${STATUSES.join(', ')})`];
    }
    if (!isStatus(status)) {
      return [`Row "${id}": invalid status "${String(status)}" (allowed: ${STATUSES.join(', ')})`];
    }
    return [];
  });
}
