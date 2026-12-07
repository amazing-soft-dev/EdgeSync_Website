export interface Founder {
  name: string;
  role: string;
  /** One or two lines of relevant, verifiable background. */
  bio: string;
  /** A public profile (LinkedIn, GitHub) that backs the bio up. */
  link: string;
}

/** Template text from the spec, such as "[true, specific experience]", must never ship. */
const PLACEHOLDER = /\[[^\]]*\]/;
const MAX_BIO = 280;

/**
 * The founders that may appear (spec B9: only verifiable facts). An entry with a missing field,
 * leftover template brackets, an over-long bio or a non-https profile link is dropped.
 */
export function visibleFounders(list: readonly Founder[]): Founder[] {
  return list.filter((f) => {
    const fields = [f.name, f.role, f.bio, f.link].map((v) => (v ?? '').trim());
    if (fields.some((v) => v === '' || PLACEHOLDER.test(v))) return false;
    if (f.bio.length > MAX_BIO) return false;
    try {
      return new URL(f.link).protocol === 'https:';
    } catch {
      return false;
    }
  });
}
