/**
 * Team portfolio on /about. Photos are the portraits supplied for the site.
 * A social URL is omitted when the person has no public profile.
 */

export interface TeamSeat {
  name: string;
  role: string;
  sentence: string;
  photo: string;
  placeholder: boolean;
  linkedin?: string;
  x?: string;
}

export const team: readonly TeamSeat[] = [
  {
    name: 'Prescott Paulin',
    role: 'CEO',
    sentence: 'Sets the product direction and talks with the teams who will use EdgeSync.',
    photo: '/images/photos/team-prescott-paulin.webp',
    placeholder: false,
    linkedin: 'https://www.linkedin.com/in/prescott/',
    x: 'https://x.com/prescott',
  },
  {
    name: 'Maria "Masha" Danilova',
    role: 'CTO',
    sentence: 'Owns the engineering plan for an offline-first sync engine.',
    photo: '/images/photos/team-maria-masha-danilova.png',
    placeholder: false,
  },
  {
    name: 'Majid Ali Khan',
    role: 'DevOps engineer',
    sentence: 'Packaging, install, and running the software on disconnected sites.',
    photo: '/images/photos/team-majid-ali-khan.png',
    placeholder: false,
    linkedin: 'https://www.linkedin.com/in/majid-ali-khan-996252298',
  },
  {
    name: 'Rohit Khose',
    role: 'DevOps engineer',
    sentence: 'Release, supply chain, and the path from a build to a site.',
    photo: '/images/photos/team-rohit-khose.png',
    placeholder: false,
    linkedin: 'https://in.linkedin.com/in/rohit-khose-205636118',
  },
  {
    name: 'Omar Amin',
    role: 'Backend engineer',
    sentence: 'The sync engine: local writes, a durable outbox, and conflict handling.',
    photo: '/images/photos/team-omar-amin.png',
    placeholder: false,
    linkedin: 'https://www.linkedin.com/in/omarami',
  },
  {
    name: 'Daniel Hall',
    role: 'Data and AI engineer',
    sentence: 'How edge records are shaped and checked before they sync.',
    photo: '/images/photos/team-daniel-hall.png',
    placeholder: false,
    linkedin: 'https://www.linkedin.com/in/daniel-huang-triton',
  },
  {
    name: 'Tony Nguyen',
    role: 'QA engineer',
    sentence: 'Checks that what we publish matches what the product can actually do.',
    photo: '/images/photos/team-tony-nguyen.png',
    placeholder: false,
    linkedin: 'https://www.linkedin.com/in/htonynguyen',
  },
  {
    name: 'Bill Cohen',
    role: 'HR manager',
    sentence: 'Hiring and the day-to-day of a small engineering team.',
    photo: '/images/photos/team-bill-cohen.png',
    placeholder: false,
    linkedin: 'https://www.linkedin.com/in/bill-cohen-hr',
  },
];

/** Every seat is shown. A changed name appears only on that seat. */
export function presentTeam(seats: readonly TeamSeat[]): TeamSeat[] {
  return seats.map((seat) => ({ ...seat }));
}
