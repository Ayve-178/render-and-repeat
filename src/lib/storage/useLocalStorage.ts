"use client";

import { useCallback, useState, useSyncExternalStore } from "react";

/**
 * localStorage exposed as an external store so React reads it via
 * useSyncExternalStore — the same idiom the metrics store uses. This avoids
 * setState-in-effect, keeps snapshots reference-stable, and lets React use the
 * server snapshot during hydration (no mismatch). Same-tab writes notify
 * synchronously; cross-tab writes arrive via the `storage` event. All access is
 * wrapped in try/catch so private mode / quota errors never break the page.
 */

type Listener = () => void;

const listeners = new Map<string, Set<Listener>>();
// Cache parsed values keyed by storage key so getSnapshot returns a stable
// reference until the underlying raw string actually changes.
const cache = new Map<string, { raw: string | null; value: unknown }>();
let storageBound = false;

function readValue<T>(key: string, initial: T): T {
  if (typeof window === "undefined") return initial;
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(key);
  } catch {
    raw = null;
  }

  const cached = cache.get(key);
  if (cached && cached.raw === raw) return cached.value as T;

  let value = initial;
  if (raw !== null) {
    try {
      value = JSON.parse(raw) as T;
    } catch {
      value = initial;
    }
  }
  cache.set(key, { raw, value });
  return value;
}

function emit(key: string) {
  listeners.get(key)?.forEach((listener) => listener());
}

function subscribe(key: string, listener: Listener): () => void {
  if (typeof window === "undefined") return () => {};

  if (!storageBound) {
    storageBound = true;
    window.addEventListener("storage", (event) => {
      if (event.key === null) {
        // Whole store cleared.
        cache.clear();
        listeners.forEach((set) => set.forEach((l) => l()));
        return;
      }
      cache.delete(event.key);
      emit(event.key);
    });
  }

  let set = listeners.get(key);
  if (!set) {
    set = new Set();
    listeners.set(key, set);
  }
  set.add(listener);
  return () => set.delete(listener);
}

function writeValue<T>(key: string, value: T) {
  let raw: string | null = null;
  try {
    raw = JSON.stringify(value);
    window.localStorage.setItem(key, raw);
  } catch {
    // Ignore write failures (quota, private mode); still update in-memory cache
    // so this tab reflects the change.
  }
  cache.set(key, { raw, value });
  emit(key);
}

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
): readonly [T, (value: T | ((prev: T) => T)) => void] {
  // Capture the initial value once so snapshots stay reference-stable even if
  // the caller passes a fresh literal each render.
  const [initial] = useState(initialValue);

  const value = useSyncExternalStore(
    (listener) => subscribe(key, listener),
    () => readValue(key, initial),
    () => initial,
  );

  const set = useCallback(
    (next: T | ((prev: T) => T)) => {
      const resolved =
        typeof next === "function"
          ? (next as (prev: T) => T)(readValue(key, initial))
          : next;
      writeValue(key, resolved);
    },
    [key, initial],
  );

  return [value, set] as const;
}
