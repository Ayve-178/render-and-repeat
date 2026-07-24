"use client";

import { List, type RowComponentProps } from "react-window";
import { Tracked } from "@/instrumentation/RenderTracker";
import type { LabVariantProps } from "@/labs/types";
import { Row } from "./Row";

// react-window passes { index, style } to the row component; Row applies the
// style (absolute position + height) that keeps windowed rows in place.
function WindowRow({ index, style }: RowComponentProps) {
  return <Row index={index} style={style} />;
}

export default function Optimized({ controls }: LabVariantProps) {
  const rows = Number(controls.rows ?? 2000);

  return (
    <div className="flex flex-col gap-2">
      <p className="text-xs text-muted">
        Only the handful of visible rows are in the DOM.
      </p>
      <Tracked label="List" flash={false}>
        <div className="overflow-hidden rounded-lg border border-border bg-background">
          <List
            rowComponent={WindowRow}
            rowCount={rows}
            rowHeight={36}
            rowProps={{}}
            defaultHeight={320}
            style={{ height: 320 }}
          />
        </div>
      </Tracked>
    </div>
  );
}
