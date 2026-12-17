import { httpApi } from './httpApi';
import { mockApi } from './mockApi';

/** Real backend when VITE_API_URL is set, otherwise the in-browser mock. */
export const api = import.meta.env.VITE_API_URL ? httpApi : mockApi;
