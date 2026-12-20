import type { MetadataRoute } from "next";
import { getAllEntryMeta } from "@/lib/content";
import { getAllArchiveMeta } from "@/lib/archive";
import { subjects } from "@/lib/subjects";
import { TOPICS } from "@/lib/arena";

// Google reads /sitemap.xml to find every page. This builds the list from your content,
// so new notes and subjects appear automatically after the next publish.
const SITE_URL = "https://notes-site-theta.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const page = (path: string, priority: number) => ({ url: `${SITE_URL}${path}`, lastModified: now, priority });

  return [
    page("/", 1),
    page("/archive", 0.6),
    page("/arena", 0.7),
    page("/comm", 0.5),
    ...TOPICS.map((t) => page(`/arena/${t.slug}`, 0.4)),
    page("/arena/advanced", 0.4),
    ...subjects.map((s) => page(`/${s.slug}`, 0.9)),
    ...getAllEntryMeta().map((e) => ({
      url: `${SITE_URL}/${e.subjectSlug}/${e.kind}/${e.slug}`,
      lastModified: e.date ? new Date(e.date) : now,
      priority: 0.8,
    })),
    ...getAllArchiveMeta().map((e) => page(`/archive/${e.category}/${e.slug}`, 0.5)),
  ];
}
