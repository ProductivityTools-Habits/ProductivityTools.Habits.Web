import { environment } from '../../environments/environment';

/**
 * Selectable API environments (mirrors Journal.Web src/config/apiEnvironments.js).
 * The choice is stored in localStorage and survives reloads; the build-time
 * `environment.ts` only decides the default.
 */
export interface ApiEnvironment {
  id: string;
  name: string;
  /** Base URL of the API without trailing slash, e.g. https://habit.productivitytools.top */
  apiBaseUrl: string;
}

export const API_ENVIRONMENT_STORAGE_KEY = 'habits.apiEnvironment';

export const API_ENVIRONMENTS: readonly ApiEnvironment[] = Object.freeze([
  { id: 'prod', name: 'Prod (habit)', apiBaseUrl: 'https://habit.productivitytools.top' },
  { id: 't460', name: 'T460 (habit-api)', apiBaseUrl: 'https://habit-api.productivitytools.top' },
  { id: 'm910', name: 'm910 (habit-api-m910-u)', apiBaseUrl: 'https://habit-api-m910-u.productivitytools.top' },
  { id: 'local', name: 'Local (:8080)', apiBaseUrl: 'http://localhost:8080' },
]);

/** Environment matching the build-time default (`environment.apiBaseUrl`); falls back to the first entry. */
export const DEFAULT_API_ENVIRONMENT: ApiEnvironment =
  API_ENVIRONMENTS.find(e => e.apiBaseUrl === environment.apiBaseUrl.replace(/\/$/, '')) ?? API_ENVIRONMENTS[0];

export function graphqlUriOf(env: ApiEnvironment): string {
  return `${env.apiBaseUrl}/graphql`;
}

function readStoredId(): string | null {
  try {
    if (typeof localStorage !== 'undefined') {
      return localStorage.getItem(API_ENVIRONMENT_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors (private mode, SSR, restricted contexts)
  }
  return null;
}

/** Currently selected environment: stored choice if valid, otherwise the build default. */
export function getCurrentApiEnvironment(): ApiEnvironment {
  const storedId = readStoredId();
  return API_ENVIRONMENTS.find(e => e.id === storedId) ?? DEFAULT_API_ENVIRONMENT;
}

/** Persists the selection. Returns the environment, or null when the id is unknown. */
export function storeApiEnvironment(id: string): ApiEnvironment | null {
  const target = API_ENVIRONMENTS.find(e => e.id === id);
  if (!target) {
    return null;
  }
  try {
    if (typeof localStorage !== 'undefined') {
      if (target.id === DEFAULT_API_ENVIRONMENT.id) {
        localStorage.removeItem(API_ENVIRONMENT_STORAGE_KEY);
      } else {
        localStorage.setItem(API_ENVIRONMENT_STORAGE_KEY, target.id);
      }
    }
  } catch {
    // Ignore storage errors
  }
  return target;
}
