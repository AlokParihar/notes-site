// Checks the Advanced question file for mistakes.  Run:  npx tsx scripts/bank-check.ts
import { ADVANCED } from "../lib/arena/advanced";

let problems = 0;
const bad = (id: string, msg: string) => {
  problems++;
  console.log(`  ${id}: ${msg}`);
};
const ids = new Set<string>();
for (const q of ADVANCED) {
  if (ids.has(q.id)) bad(q.id, "duplicate id");
  ids.add(q.id);
  if (!q.prompt?.trim()) bad(q.id, "empty prompt");
  if (!Array.isArray(q.options) || q.options.length !== 4) bad(q.id, "needs exactly 4 options");
  else if (new Set(q.options).size !== 4) bad(q.id, "options are not all different");
  if (q.answer !== null && !(Number.isInteger(q.answer) && q.answer >= 0 && q.answer <= 3)) bad(q.id, "answer must be 0-3 or null");
  if (q.answer !== null && !q.solution?.trim()) bad(q.id, "has an answer but no solution text");
  if (!["key", "claude", "unresolved"].includes(q.verified)) bad(q.id, 'verified must be "key", "claude" or "unresolved"');
  if (q.answer === null && q.verified !== "unresolved") bad(q.id, 'answer is null so verified should be "unresolved"');
}
const usable = ADVANCED.filter((q) => q.answer !== null).length;
console.log(`${ADVANCED.length} questions, ${usable} usable in drills, ${ADVANCED.length - usable} on hold. Problems: ${problems}`);
process.exit(problems ? 1 : 0);
