"use client";

import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/Tabs";
import type { SourceFile, SourceSplit } from "@/lib/source/types";

const SPLIT_TAB = "__split__";

/**
 * Renders pre-highlighted lab source in tabs. All HTML — the per-file listings
 * and the side-by-side before/after — is generated at build time. The files
 * lead; the "Before / After" comparison is the last tab and pairs the two
 * variants line-for-line, with the `whatChanged` note explaining the change.
 */
export function CodeViewer({
  files,
  split = null,
  whatChanged,
}: {
  files: SourceFile[];
  split?: SourceSplit | null;
  whatChanged?: string;
}) {
  if (files.length === 0 && !split) return null;

  const defaultValue = files[0]?.name ?? SPLIT_TAB;

  return (
    <section className="mt-10">
      <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted">
        Source
      </h2>
      <Tabs defaultValue={defaultValue}>
        <TabsList className="flex-wrap">
          {files.map((file) => (
            <TabsTrigger key={file.name} value={file.name}>
              {file.name}
            </TabsTrigger>
          ))}
          {split && (
            <TabsTrigger value={SPLIT_TAB}>Before / After</TabsTrigger>
          )}
        </TabsList>

        {files.map((file) => (
          <TabsContent key={file.name} value={file.name} className="mt-3">
            <div
              className="overflow-hidden rounded-lg border border-border"
              dangerouslySetInnerHTML={{ __html: file.html }}
            />
          </TabsContent>
        ))}

        {split && (
          <TabsContent value={SPLIT_TAB} className="mt-3">
            {whatChanged && (
              <p className="mb-3 rounded-lg border border-accent/30 bg-accent/8 px-4 py-3 text-sm leading-relaxed text-foreground">
                <span className="font-semibold text-accent">
                  What changed &amp; why:{" "}
                </span>
                {whatChanged}
              </p>
            )}
            <div
              className="overflow-hidden rounded-lg border border-border"
              dangerouslySetInnerHTML={{ __html: split.html }}
            />
          </TabsContent>
        )}
      </Tabs>
    </section>
  );
}
