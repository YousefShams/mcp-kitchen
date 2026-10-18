import { en } from './en.ts';

export type TextKey = keyof typeof en;

/** Formats a keyed message; player-facing text that uses keys goes through this boundary. */
export function text(key: TextKey, values: Readonly<Record<string, string | number>> = {}): string {
  return en[key].replace(/\{(\w+)\}/g, (placeholder, name: string) => String(values[name] ?? placeholder));
}
