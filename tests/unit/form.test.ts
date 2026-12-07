import { describe, expect, it } from 'vitest';
import {
  ENVIRONMENTS,
  FORMS,
  HONEYPOT,
  ROLES,
  errorMessage,
  isBot,
  isFormKind,
  validate,
  type Field,
} from '../../src/lib/form';

const valid = {
  name: 'Ana Ruiz',
  email: 'ana@example.com',
  organization: 'Example Integrators',
  role: 'Engineer',
  environment: 'Defense/DDIL',
  description: '',
  consent: 'on',
};
const field = (kind: keyof typeof FORMS, name: string) =>
  (FORMS[kind] as readonly Field[]).find((f) => f.name === name)!;

describe('design partner form rules (test list R8)', () => {
  it('accepts a complete application', () => {
    expect(validate('apply', valid).errors).toEqual({});
  });

  // T38, T39 (data side): the C2 option lists, in order.
  it('offers the C2 role and environment options', () => {
    expect(ROLES).toEqual([
      'Engineer',
      'Tech lead/architect',
      'Program/product',
      'Security',
      'Other',
    ]);
    expect(ENVIRONMENTS).toEqual([
      'Defense/DDIL',
      'Industrial/energy',
      'Maritime/transport',
      'Other',
    ]);
  });

  // T40 (rules side)
  it('flags every required field on an empty form', () => {
    expect(validate('apply', {}).errors).toEqual({
      name: 'required',
      email: 'required',
      organization: 'required',
      consent: 'required',
    });
  });

  // T41
  it('rejects an email without a domain, with the work email message', () => {
    const { errors } = validate('apply', { ...valid, email: 'ana@' });
    expect(errors).toEqual({ email: 'invalid' });
    expect(errorMessage(field('apply', 'email'), 'invalid')).toBe('Enter a valid work email');
  });

  // T42
  it('accepts a normal email address', () => {
    expect(validate('apply', { ...valid, email: 'ana@example.com' }).errors).toEqual({});
  });

  it.each([
    'ana',
    'ana@example',
    '@example.com',
    'ana @example.com',
    'ana@exa mple.com',
    'ana@.com',
  ])('rejects the malformed email %j', (email) => {
    expect(validate('apply', { ...valid, email }).errors.email).toBe('invalid');
  });

  // T43, T44, T45: the description boundary.
  it.each([
    [0, undefined],
    [500, undefined],
    [501, 'too_long'],
  ])('a %i-character description gives %s', (length, error) => {
    expect(
      validate('apply', { ...valid, description: 'x'.repeat(length) }).errors.description,
    ).toBe(error);
  });

  it('says the description limit in its message', () => {
    expect(errorMessage(field('apply', 'description'), 'too_long')).toBe('500 characters maximum');
  });

  // T46
  it('treats a name of only spaces as empty', () => {
    const { values, errors } = validate('apply', { ...valid, name: '   ' });
    expect(values.name).toBe('');
    expect(errors.name).toBe('required');
  });

  // T48 (rules side)
  it('requires consent', () => {
    expect(validate('apply', { ...valid, consent: '' }).errors).toEqual({ consent: 'required' });
    expect(validate('apply', { ...valid, consent: true }).errors).toEqual({});
  });

  it('rejects a role or environment outside the lists', () => {
    expect(validate('apply', { ...valid, role: 'CEO', environment: 'Space' }).errors).toEqual({
      role: 'not_allowed',
      environment: 'not_allowed',
    });
  });

  it('ignores non-string values and unknown fields', () => {
    const { values, errors } = validate('apply', { ...valid, name: 42, extra: 'x' });
    expect(errors.name).toBe('required');
    expect(values).not.toHaveProperty('extra');
  });
});

describe('contact and public-sector forms', () => {
  it('require a message', () => {
    expect(validate('contact', { name: 'A', email: 'a@b.co', consent: 'on' }).errors).toEqual({
      message: 'required',
    });
    expect(validate('public-sector', {}).errors).toEqual({
      name: 'required',
      email: 'required',
      organization: 'required',
      message: 'required',
      consent: 'required',
    });
  });

  it('cap the message at 2000 characters', () => {
    const base = { name: 'A', email: 'a@b.co', consent: 'on' };
    expect(validate('contact', { ...base, message: 'x'.repeat(2000) }).errors).toEqual({});
    expect(validate('contact', { ...base, message: 'x'.repeat(2001) }).errors).toEqual({
      message: 'too_long',
    });
  });
});

describe('honeypot and kinds', () => {
  it('spots a filled honeypot', () => {
    expect(isBot({ [HONEYPOT]: 'http://spam.example' })).toBe(true);
    expect(isBot({ [HONEYPOT]: '  ' })).toBe(false);
    expect(isBot({})).toBe(false);
  });

  it('knows the three form kinds', () => {
    expect(['apply', 'contact', 'public-sector'].every(isFormKind)).toBe(true);
    expect(isFormKind('toString')).toBe(false);
  });
});
