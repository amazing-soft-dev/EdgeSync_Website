/**
 * Open roles (issue #33). Three openings. Apply by email; there is no application form.
 */

export interface Opening {
  id: string;
  title: string;
  summary: string;
}

export const openings: readonly Opening[] = [
  {
    id: 'devops-engineer',
    title: 'DevOps engineer',
    summary: 'Install, packaging, and running EdgeSync on-prem, at the edge, and air-gapped.',
  },
  {
    id: 'backend-engineer',
    title: 'Backend engineer',
    summary: 'The sync engine: local store, durable outbox, and conflict handling.',
  },
  {
    id: 'data-ai-engineer',
    title: 'Data and AI engineer',
    summary:
      'How edge records are shaped and validated. No claim that an AI product already exists.',
  },
];

export function openingById(id: string): Opening | undefined {
  return openings.find((role) => role.id === id);
}
