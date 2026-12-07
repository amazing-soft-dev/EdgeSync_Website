/**
 * Form definitions and validation shared by the browser forms and the Worker endpoints, so both
 * sides enforce the same rules (spec C2, C3 §7, C7). Validation returns error codes; the browser
 * turns them into messages with `errorMessage`, and the API returns the codes as they are.
 */

export const ROLES = [
  'Engineer',
  'Tech lead/architect',
  'Program/product',
  'Security',
  'Other',
] as const;

export const ENVIRONMENTS = [
  'Defense/DDIL',
  'Industrial/energy',
  'Maritime/transport',
  'Other',
] as const;

/** Hidden field that people never see or fill. Anything in it marks the submission as a bot. */
export const HONEYPOT = 'company_website';

/** The notice placed above every submit button (spec C2). Counsel to review the wording. */
export const CUI_NOTICE =
  'Do not submit classified information, Controlled Unclassified Information (CUI), export-controlled (ITAR/EAR) technical data, credentials, or proprietary operational details through this form.';

export type FieldType = 'text' | 'email' | 'select' | 'textarea' | 'checkbox';

export interface Field {
  name: string;
  label: string;
  type: FieldType;
  required: boolean;
  /** Maximum length in characters, after trimming. */
  max?: number;
  options?: readonly string[];
  autocomplete?: string;
}

const consent: Field = { name: 'consent', label: 'Consent', type: 'checkbox', required: true };

export const FORMS = {
  /** Design partner application (spec C2). */
  apply: [
    { name: 'name', label: 'Name', type: 'text', required: true, max: 200, autocomplete: 'name' },
    {
      name: 'email',
      label: 'Work email',
      type: 'email',
      required: true,
      max: 254,
      autocomplete: 'email',
    },
    {
      name: 'organization',
      label: 'Organization',
      type: 'text',
      required: true,
      max: 200,
      autocomplete: 'organization',
    },
    { name: 'role', label: 'Role', type: 'select', required: false, options: ROLES },
    {
      name: 'environment',
      label: 'Environment',
      type: 'select',
      required: false,
      options: ENVIRONMENTS,
    },
    {
      name: 'description',
      label: 'Short description',
      type: 'textarea',
      required: false,
      max: 500,
    },
    consent,
  ],
  /** General contact (spec C7). */
  contact: [
    { name: 'name', label: 'Name', type: 'text', required: true, max: 200, autocomplete: 'name' },
    {
      name: 'email',
      label: 'Email',
      type: 'email',
      required: true,
      max: 254,
      autocomplete: 'email',
    },
    { name: 'message', label: 'Message', type: 'textarea', required: true, max: 2000 },
    consent,
  ],
  /** Public-sector contact on /defense (spec C3 §7). */
  'public-sector': [
    { name: 'name', label: 'Name', type: 'text', required: true, max: 200, autocomplete: 'name' },
    {
      name: 'email',
      label: 'Work email',
      type: 'email',
      required: true,
      max: 254,
      autocomplete: 'email',
    },
    {
      name: 'organization',
      label: 'Organization or program office',
      type: 'text',
      required: true,
      max: 200,
      autocomplete: 'organization',
    },
    { name: 'message', label: 'Message', type: 'textarea', required: true, max: 2000 },
    consent,
  ],
} as const satisfies Record<string, readonly Field[]>;

export type FormKind = keyof typeof FORMS;
export type ErrorCode = 'required' | 'invalid' | 'too_long' | 'not_allowed';

export interface Validation {
  /** Trimmed values for every known field. Unknown fields are dropped. */
  values: Record<string, string>;
  errors: Record<string, ErrorCode>;
}

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

export function isFormKind(value: unknown): value is FormKind {
  return typeof value === 'string' && Object.hasOwn(FORMS, value);
}

/** Validates one submission. Values may come from JSON or form data, so anything is accepted. */
export function validate(kind: FormKind, data: Record<string, unknown>): Validation {
  const values: Record<string, string> = {};
  const errors: Record<string, ErrorCode> = {};
  for (const field of FORMS[kind] as readonly Field[]) {
    const raw = data[field.name];
    const value =
      field.type === 'checkbox'
        ? raw === true || raw === 'on' || raw === 'yes' || raw === 'true'
          ? 'yes'
          : ''
        : typeof raw === 'string'
          ? raw.trim()
          : '';
    values[field.name] = value;
    if (value === '') {
      if (field.required) errors[field.name] = 'required';
      continue;
    }
    if (field.max !== undefined && value.length > field.max) errors[field.name] = 'too_long';
    else if (field.type === 'email' && !EMAIL.test(value)) errors[field.name] = 'invalid';
    else if (field.options && !field.options.includes(value)) errors[field.name] = 'not_allowed';
  }
  return { values, errors };
}

/** True when the hidden honeypot field holds anything. */
export function isBot(data: Record<string, unknown>): boolean {
  const value = data[HONEYPOT];
  return typeof value === 'string' && value.trim() !== '';
}

/** The message shown next to a field for an error code. */
export function errorMessage(field: Field, code: ErrorCode): string {
  switch (code) {
    case 'required':
      return field.type === 'checkbox'
        ? 'Please confirm you have read the notice'
        : `Enter your ${field.label.toLowerCase()}`;
    case 'invalid':
      return field.label === 'Work email' ? 'Enter a valid work email' : 'Enter a valid email';
    case 'too_long':
      return `${field.max} characters maximum`;
    case 'not_allowed':
      return 'Choose one of the options';
  }
}
