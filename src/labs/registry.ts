import type { LabDefinition } from "./types";
import { memoLab } from "./react/memo";
import { useMemoLab } from "./react/use-memo";
import { virtualizationLab } from "./react/virtualization";
import { contextLab } from "./react/context";
import { useCallbackLab } from "./react/use-callback";
import { reactCompilerLab } from "./react/react-compiler";
import { useDeferredValueLab } from "./react/use-transition";
import { listKeysLab } from "./react/list-keys";
import { debounceLab } from "./react/debounce";
import { pushStateDownLab } from "./react/push-state-down";
import { childrenAsPropsLab } from "./react/children-as-props";
import { derivedStateLab } from "./react/derived-state";
import { lazyInitialStateLab } from "./react/lazy-initial-state";
import { useTransitionLab } from "./react/start-transition";
import { controlledInputsLab } from "./react/controlled-inputs";

/**
 * The lab registry — the single place to register a lab. Everything else
 * (routing, navigation, the landing grid) reads from here, so adding a lab
 * never requires touching those files.
 *
 * Register new labs by importing their definition and adding it to this array.
 */
const labs: LabDefinition[] = [
  memoLab,
  useMemoLab,
  virtualizationLab,
  contextLab,
  useCallbackLab,
  reactCompilerLab,
  useDeferredValueLab,
  listKeysLab,
  debounceLab,
  pushStateDownLab,
  childrenAsPropsLab,
  derivedStateLab,
  lazyInitialStateLab,
  useTransitionLab,
  controlledInputsLab,
];

if (process.env.NODE_ENV !== "production") {
  const seen = new Set<string>();
  for (const lab of labs) {
    if (seen.has(lab.slug)) {
      console.warn(`[registry] Duplicate lab slug: "${lab.slug}"`);
    }
    seen.add(lab.slug);
  }
}

export function getAllLabs(): LabDefinition[] {
  return labs;
}

export function getLabBySlug(slug: string): LabDefinition | undefined {
  return labs.find((lab) => lab.slug === slug);
}

export function getLabSlugs(): string[] {
  return labs.map((lab) => lab.slug);
}
