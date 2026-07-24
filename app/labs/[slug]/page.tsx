import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getAllLabs, getLabBySlug } from "@/labs/registry";
import { getLabSource } from "@/lib/source/readLabSource";
import { LabLayout } from "@/components/lab/LabLayout";

type LabPageProps = {
  params: Promise<{ slug: string }>;
};

/**
 * Labs are a finite, known-at-build-time set. Reject any slug that isn't one of
 * them with a real 404 instead of dynamically rendering (which would serve the
 * not-found UI with a 200 status).
 */
export const dynamicParams = false;

/** Statically generate a page for every registered lab. */
export function generateStaticParams() {
  return getAllLabs().map((lab) => ({ slug: lab.slug }));
}

export async function generateMetadata({
  params,
}: LabPageProps): Promise<Metadata> {
  const { slug } = await params;
  const lab = getLabBySlug(slug);
  if (!lab) return {};
  return { title: lab.title, description: lab.tagline };
}

export default async function LabPage({ params }: LabPageProps) {
  const { slug } = await params;
  const lab = getLabBySlug(slug);
  if (!lab) notFound();
  const source = lab.sourceRef
    ? await getLabSource(lab.sourceRef)
    : { files: [], split: null };
  return <LabLayout lab={lab} source={source} />;
}
