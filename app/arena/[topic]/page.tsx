import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BackPill } from "../../ui";
import { TOPICS, MIXED, ADVANCED_INFO, getTopic } from "@/lib/arena";
import DrillClient from "./drill-client";

export function generateStaticParams() {
  return [...TOPICS.map((t) => ({ topic: t.slug })), { topic: MIXED.slug }, { topic: ADVANCED_INFO.slug }];
}

function info(slug: string) {
  return slug === MIXED.slug ? MIXED : slug === ADVANCED_INFO.slug ? ADVANCED_INFO : getTopic(slug);
}

export async function generateMetadata({ params }: { params: Promise<{ topic: string }> }): Promise<Metadata> {
  const { topic } = await params;
  const t = info(topic);
  return { title: t ? `${t.name}: Practice Arena` : "Practice Arena" };
}

export default async function DrillPage({ params }: { params: Promise<{ topic: string }> }) {
  const { topic } = await params;
  const t = info(topic);
  if (!t) notFound();
  return (
    <main className="flex-1 max-w-3xl w-full mx-auto px-6 pt-10 pb-20">
      <BackPill href="/arena">← Arena</BackPill>
      <h1 className="mt-6 text-3xl md:text-4xl font-bold tracking-tight text-[var(--ink)]">{t.name}</h1>
      <p className="mt-2 text-[var(--ink-dim)]">{t.blurb}</p>
      <DrillClient slug={t.slug} names={Object.fromEntries([...TOPICS.map((x) => [x.slug, x.name]), [ADVANCED_INFO.slug, ADVANCED_INFO.name]])} />
    </main>
  );
}
