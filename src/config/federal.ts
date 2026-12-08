/**
 * Federal reference library. Each link was checked against a public .gov or .mil page.
 * These are reading references. None of them is a certification of EdgeSync.
 */

export interface FederalReference {
  title: string;
  issuer: string;
  date: string;
  href: string;
  why: string;
}

export const federalReferences: readonly FederalReference[] = [
  {
    title: 'NIST SP 800-171 Rev. 3',
    issuer: 'NIST',
    date: '2024-05-14',
    href: 'https://csrc.nist.gov/pubs/sp/800/171/r3/final',
    why: 'The control set customers use when a contractor handles defense information on a disconnected site.',
  },
  {
    title: 'NIST SP 800-53 Rev. 5',
    issuer: 'NIST',
    date: '2020-12-10',
    href: 'https://csrc.nist.gov/pubs/sp/800/53/r5/upd1/final',
    why: 'The broader control catalog those customers map audit, access, and integrity requirements to.',
  },
  {
    title: 'NIST SP 800-207',
    issuer: 'NIST',
    date: '2020-08-11',
    href: 'https://csrc.nist.gov/pubs/sp/800/207/final',
    why: 'Defines zero trust, which still has to hold when a node cannot reach the identity service.',
  },
  {
    title: 'FIPS 140-3',
    issuer: 'NIST',
    date: '2019-03-22',
    href: 'https://csrc.nist.gov/pubs/fips/140-3/final',
    why: 'The cryptographic-module standard a planned crypto build would be measured against. Not a claim that one is validated.',
  },
  {
    title: 'NIST SP 800-218',
    issuer: 'NIST',
    date: '2022-02-03',
    href: 'https://csrc.nist.gov/pubs/sp/800/218/final',
    why: 'The secure-software development practices behind signed releases and a published SBOM. Both are planned.',
  },
  {
    title: 'DoD Zero Trust Strategy',
    issuer: 'Department of Defense',
    date: '2022-10-21',
    href: 'https://dodcio.defense.gov/Portals/0/Documents/Library/DoD-ZTStrategy.pdf',
    why: 'The department strategy for identity and access. A sync engine still has to record who changed what while offline.',
  },
  {
    title: 'DoD Data Strategy',
    issuer: 'Department of Defense',
    date: '2020-10-08',
    href: 'https://media.defense.gov/2020/Oct/08/2002514180/-1/-1/0/DOD-DATA-STRATEGY.PDF',
    why: 'Treats data as a resource that has to stay usable away from the hub, which is the sync problem.',
  },
  {
    title: 'DoD Cloud Computing Security',
    issuer: 'Defense Information Systems Agency',
    date: 'current',
    href: 'https://public.cyber.mil/dccs/',
    why: 'The home of the Cloud Computing SRG. EdgeSync is designed to run on-prem and air-gapped, not only in a cloud region.',
  },
  {
    title: 'CMMC program (32 CFR Part 170)',
    issuer: 'Department of Defense',
    date: '2024-10-15',
    href: 'https://www.ecfr.gov/current/title-32/subtitle-A/chapter-I/subchapter-G/part-170',
    why: 'The rule for the assessment program. EdgeSync has not completed it, and this site does not say it has.',
  },
  {
    title: 'Commercial Solutions Opening HQ0845-20-S-C001',
    issuer: 'Defense Innovation Unit',
    date: '2020',
    href: 'https://www.diu.mil/work-with-us',
    why: 'The standing way DIU buys commercial prototypes. It is a path a customer might use, not an award EdgeSync has.',
  },
  {
    title: 'DoD Other Transactions Guide, July 2023',
    issuer: 'Office of the Under Secretary of Defense for Acquisition and Sustainment',
    date: '2023-07-01',
    href: 'https://arpa-h.gov/sites/default/files/2024-06/DoD%20OT%20Guide%20-%20Jul%202023.pdf',
    why: 'How other-transaction agreements are planned and awarded. Relevant to how a prototype effort can be funded.',
  },
  {
    title: 'FY2019 NDAA §889',
    issuer: 'United States Congress',
    date: '2018-08-13',
    href: 'https://www.congress.gov/115/plaws/publ232/PLAW-115publ232.pdf',
    why: 'Restricts certain telecommunications equipment in federal systems. A supply-chain constraint on what a site may install.',
  },
];
