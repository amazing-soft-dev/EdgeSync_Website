import { describe, expect, it } from 'vitest';
import { STATUSES, statusErrors } from '../../src/lib/status';

describe('status validator (test list R6)', () => {
  it('allows exactly the four spec statuses, in order', () => {
    expect(STATUSES).toEqual(['Planned', 'In development', 'Tested', 'Released']);
  });

  // T28
  it('accepts rows that use only allowed statuses', () => {
    expect(statusErrors(STATUSES.map((status, i) => ({ id: `row-${i}`, status })))).toEqual([]);
  });

  // T29
  it('rejects "Done", naming the row and the value', () => {
    expect(statusErrors([{ id: 'two-node-prototype', status: 'Done' }])).toEqual([
      'Row "two-node-prototype": invalid status "Done" (allowed: Planned, In development, Tested, Released)',
    ]);
  });

  // T30
  it('rejects an empty status, naming the row', () => {
    const errors = statusErrors([{ id: 'protocol-spec', status: '' }]);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain('Row "protocol-spec": status is empty');
  });

  it('is case-sensitive ("planned" is not a status)', () => {
    expect(statusErrors([{ id: 'x', status: 'planned' }])).toHaveLength(1);
  });

  it('reports every bad row, not just the first', () => {
    expect(
      statusErrors([
        { id: 'a', status: 'Done' },
        { id: 'b', status: 'Planned' },
        { id: 'c', status: undefined },
      ]),
    ).toHaveLength(2);
  });
});
