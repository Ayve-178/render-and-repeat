/** A single source file, pre-highlighted to HTML at build time. */
export interface SourceFile {
  name: string;
  html: string;
}

/**
 * The unoptimized and optimized variants laid out as an aligned side-by-side
 * before/after, pre-highlighted to HTML at build time.
 */
export interface SourceSplit {
  html: string;
}

/** Everything the code viewer needs for one lab, computed at build time. */
export interface LabSource {
  files: SourceFile[];
  /** Null when the lab has no Unoptimized/Optimized pair to compare. */
  split: SourceSplit | null;
}
