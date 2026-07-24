import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind class names, resolving conflicts so the last one wins.
 * `clsx` handles conditional/array/object inputs; `twMerge` dedupes
 * conflicting Tailwind utilities (e.g. `px-4` + `px-6` -> `px-6`).
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
