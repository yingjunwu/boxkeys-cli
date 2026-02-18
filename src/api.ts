import { loadConfig, getApiBase } from './config.js';

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export async function api<T = unknown>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const config = loadConfig();
  const base = getApiBase(config);

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (config.token) {
    headers['Authorization'] = `Bearer ${config.token}`;
  }

  const res = await fetch(`${base}${path}`, {
    ...options,
    headers,
  });

  const body = await res.json() as Record<string, unknown>;

  if (!res.ok) {
    throw new ApiError(res.status, (body.error as string) || `HTTP ${res.status}`);
  }

  return body as T;
}

export function requireAuth(): string {
  const config = loadConfig();
  if (!config.token) {
    console.error('Not logged in. Run `boxkeys login` first.');
    process.exit(1);
  }
  return config.token;
}
