import type { CSSProperties } from "react";

/**
 * Shared row. `style` is supplied by react-window (absolute positioning) in the
 * optimized variant and omitted in the unoptimized one. `data-row` lets us count
 * how many rows actually made it into the DOM.
 */
export function Row({ index, style }: { index: number; style?: CSSProperties }) {
  return (
    <div
      data-row
      style={style}
      className="flex h-9 items-center border-b border-border px-3 text-sm"
    >
      <span className="mr-3 w-14 shrink-0 tabular-nums text-muted">
        #{index}
      </span>
      <span className="text-foreground">Row item {index}</span>
    </div>
  );
}
