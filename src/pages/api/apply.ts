import { formEndpoint } from '../../lib/form-endpoint';

/** Design partner applications (spec C2). Runs on the Worker, not prerendered. */
export const prerender = false;
export const ALL = formEndpoint(['apply']);
