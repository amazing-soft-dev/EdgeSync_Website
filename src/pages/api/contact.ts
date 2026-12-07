import { formEndpoint } from '../../lib/form-endpoint';

/** General contact (spec C7) and the public-sector form on /defense (spec C3 §7). */
export const prerender = false;
export const ALL = formEndpoint(['contact', 'public-sector']);
