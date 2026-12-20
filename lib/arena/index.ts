import { buildQuestion, type Question, type Template, type Topic } from "./core";
import { makeRng, shuffle, type Rng } from "./rng";
import { percentages } from "./topics/percentages";
import { ratioTopic } from "./topics/ratio";
import { work } from "./topics/work";
import { speed } from "./topics/speed";
import { profit } from "./topics/profit";
import { series } from "./topics/series";
import { averages } from "./topics/averages";
import { interest } from "./topics/interest";
import { numbers } from "./topics/numbers";
import { placement } from "./topics/placement";
import { probability } from "./topics/probability";

import { ADVANCED_SLUG, makeAdvancedDrill } from "./advanced";
export { ADVANCED_INFO, ADVANCED_SLUG, usableAdvanced } from "./advanced";
export type { Question, Topic } from "./core";

export const TOPICS: Topic[] = [percentages, ratioTopic, work, speed, profit, series, averages, interest, numbers, probability, placement];

export const MIXED = {
  slug: "mixed",
  name: "Mixed aptitude",
  blurb: "A bit of everything, like a real test.",
};

export function getTopic(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug);
}

type Pool = { topic: string; template: Template }[];

function poolFor(slug: string): Pool {
  if (slug === MIXED.slug) {
    return TOPICS.flatMap((t) => t.templates.map((template) => ({ topic: t.slug, template })));
  }
  const topic = getTopic(slug);
  return topic ? topic.templates.map((template) => ({ topic: topic.slug, template })) : [];
}

// Makes `count` questions. Question types are used in rotation so you don't get
// the same kind of question five times in a row, and no prompt repeats.
export function makeDrill(slug: string, count: number, seed: number): Question[] {
  if (slug === ADVANCED_SLUG) return makeAdvancedDrill(count, seed);
  const pool = poolFor(slug);
  if (pool.length === 0) return [];
  const r: Rng = makeRng(seed);
  const out: Question[] = [];
  const seen = new Set<string>();
  let order: Pool = [];
  while (out.length < count) {
    if (order.length === 0) order = shuffle(r, pool);
    const { topic, template } = order.pop()!;
    let q: Question | null = null;
    for (let attempt = 0; attempt < 20; attempt++) {
      const candidate = buildQuestion(r, topic, template, `${seed}-${out.length}-${attempt}`);
      if (!seen.has(candidate.prompt)) {
        q = candidate;
        break;
      }
    }
    if (q) {
      seen.add(q.prompt);
      out.push(q);
    }
  }
  return out;
}

// For the self-check script: one question from a specific template.
export function makeOne(topicSlug: string, templateId: string, seed: number): Question {
  const topic = getTopic(topicSlug);
  const template = topic?.templates.find((t) => t.id === templateId);
  if (!topic || !template) throw new Error(`unknown template ${topicSlug}/${templateId}`);
  return buildQuestion(makeRng(seed), topic.slug, template, String(seed));
}
