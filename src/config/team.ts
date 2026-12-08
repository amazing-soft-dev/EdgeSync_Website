/**
 * Team portfolio on /about. Names and photos are stand-ins until the real roster arrives.
 * `placeholder` is not shown on the page.
 */

export interface TeamSeat {
  name: string;
  role: string;
  sentence: string;
  photo: string;
  placeholder: boolean;
}

export const team: readonly TeamSeat[] = [
  {
    name: 'Jonathan Ellis',
    role: 'CEO',
    sentence: 'Sets the product direction and talks with the teams who will use EdgeSync.',
    photo: '/images/photos/team-jonathan-ellis-960.webp',
    placeholder: true,
  },
  {
    name: 'Mei Laurent',
    role: 'CTO',
    sentence: 'Owns the engineering plan for an offline-first sync engine.',
    photo: '/images/photos/team-mei-laurent-960.webp',
    placeholder: true,
  },
  {
    name: 'Andre Walsh',
    role: 'DevOps engineer',
    sentence: 'Packaging, install, and running the software on disconnected sites.',
    photo: '/images/photos/team-andre-walsh-960.webp',
    placeholder: true,
  },
  {
    name: 'Camille Duarte',
    role: 'DevOps engineer',
    sentence: 'Release, supply chain, and the path from a build to a site.',
    photo: '/images/photos/team-camille-duarte-960.webp',
    placeholder: true,
  },
  {
    name: 'Omar Farid',
    role: 'Backend engineer',
    sentence: 'The sync engine: local writes, a durable outbox, and conflict handling.',
    photo: '/images/photos/team-omar-farid-960.webp',
    placeholder: true,
  },
  {
    name: 'Lena Voss',
    role: 'Data and AI engineer',
    sentence: 'How edge records are shaped and checked before they sync.',
    photo: '/images/photos/team-lena-voss-960.webp',
    placeholder: true,
  },
  {
    name: 'Patrick Nguyen',
    role: 'QA engineer',
    sentence: 'Checks that what we publish matches what the product can actually do.',
    photo: '/images/photos/team-patrick-nguyen-960.webp',
    placeholder: true,
  },
  {
    name: 'Amina Diallo',
    role: 'HR manager',
    sentence: 'Hiring and the day-to-day of a small engineering team.',
    photo: '/images/photos/team-amina-diallo-960.webp',
    placeholder: true,
  },
];

/** Every seat is shown, including placeholders. A changed name appears only on that seat. */
export function presentTeam(seats: readonly TeamSeat[]): TeamSeat[] {
  return seats.map((seat) => ({ ...seat }));
}
