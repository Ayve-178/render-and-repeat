import type { Metadata } from "next";
import { getAllLabs } from "@/labs/registry";
import type { LabSummary } from "@/labs/types";
import { LabsBrowser } from "@/components/lab/LabsBrowser";

export const metadata: Metadata = {
  title: "Labs",
  description: "Interactive React performance labs.",
};

export default function LabsIndexPage() {
  // Pass only the serializable summary (no component variants) to the client filter.
  const labs: LabSummary[] = getAllLabs().map(
    ({ slug, title, tagline, category, topic, difficulty }) => ({
      slug,
      title,
      tagline,
      category,
      topic,
      difficulty,
    }),
  );

  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <header className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight text-foreground">
          Labs
        </h1>
        <p className="mt-2 text-muted">
          Toggle an optimization. Watch the render count change.
        </p>
      </header>

      <LabsBrowser labs={labs} />
    </section>
  );
}
