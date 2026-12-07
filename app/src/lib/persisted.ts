import { useState } from 'react';

// What was saved during this visit, for when the browser blocks storage (Safari with "Block All Cookies").
const unsaved = new Map<string, unknown>();

/** The saved value for `key`, or null if there is none or storage holds something unreadable. */
export function readSaved(key: string): unknown {
  let raw: string | null;
  try {
    raw = localStorage.getItem(key);
  } catch {
    return unsaved.get(key) ?? null;
  }
  try {
    return raw === null ? null : JSON.parse(raw);
  } catch {
    return null;
  }
}

export function writeSaved(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Storage is blocked: the value still holds on every page until this one closes.
    unsaved.set(key, value);
  }
}

/** useState that survives a reload, kept in this browser only. `revive` adapts what was saved to today's shape. */
export function usePersisted<T>(key: string, initial: T, revive: (saved: unknown) => T = (saved) => saved as T) {
  const [value, setValue] = useState<T>(() => {
    const saved = readSaved(key);
    return saved === null ? initial : revive(saved);
  });
  const set = (next: T) => {
    writeSaved(key, next);
    setValue(next);
  };
  return [value, set] as const;
}
