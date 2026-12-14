import { resolve } from 'node:path';
import { config } from 'dotenv';

export const e2eRoot = resolve(import.meta.dirname, '..');

config({ path: resolve(e2eRoot, '.env'), quiet: true });

export function requireEnvironment(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new Error(
      `Missing ${name}. Copy e2e/.env.example to e2e/.env and configure the test environment.`,
    );
  }

  return value;
}

export function requireBaseUrl(name: string): string {
  const value = requireEnvironment(name);
  const url = new URL(value);

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error(`${name} must be an HTTP or HTTPS URL.`);
  }

  return url.href;
}
