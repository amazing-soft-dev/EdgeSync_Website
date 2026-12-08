import { describe, expect, it } from 'vitest';
import {
  FORMS,
  HONEYPOT,
  errorMessage,
  isBot,
  isFormKind,
  validate,
  type Field,
} from '../../src/lib/form';

const valid = {
  name: 'Ana Ruiz',
  email: 'ana@example.com',
  message: 'Hello',
  consent: 'on',
};
const field = (kind: keyof typeof FORMS, name: string) =>
  (FORMS[kind] as readonly Field[]).find((f) => f.name === name)!;

describe('contact form rules', () => {
  it('accepts a complete message', () => {
    expect(validate('contact', valid).errors).toEqual({});
  });

  it('flags every required field on an empty form', () => {
    expect(validate('contact', {}).errors).toEqual({
      name: 'required',
      email: 'required',
      message: 'required',
      consent: 'required',
    });
  });

  it('rejects an email without a domain', () => {
    const { errors } = validate('contact', { ...valid, email: 'ana@' });
    expect(errors).toEqual({ email: 'invalid' });
    expect(errorMessage(field('contact', 'email'), 'invalid')).toBe('Enter a valid email');
  });

  it('accepts a normal email address', () => {
    expect(validate('contact', { ...valid, email: 'ana@example.com' }).errors).toEqual({});
  });

  it.each([
    'ana',
    'ana@example',
    '@example.com',
    'ana @example.com',
    'ana@exa mple.com',
    'ana@.com',
  ])('rejects the malformed email %j', (email) => {
    expect(validate('contact', { ...valid, email }).errors.email).toBe('invalid');
  });

  it('treats a name of only spaces as empty', () => {
    const { values, errors } = validate('contact', { ...valid, name: '   ' });
    expect(values.name).toBe('');
    expect(errors.name).toBe('required');
  });

  it('requires consent', () => {
    expect(validate('contact', { ...valid, consent: '' }).errors).toEqual({ consent: 'required' });
    expect(validate('contact', { ...valid, consent: true }).errors).toEqual({});
  });

  it('ignores non-string values and unknown fields', () => {
    const { values, errors } = validate('contact', { ...valid, name: 42, extra: 'x' });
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
    expect(['contact', 'public-sector'].every(isFormKind)).toBe(true);
    expect(isFormKind('apply')).toBe(false);
    expect(isFormKind('toString')).toBe(false);
  });
});
