import { readFileSync } from 'node:fs';

// Exact editorial revisions, applied after retired question definitions are frozen.
// Never rewrite correction evidence, coverage, grading identities or saved records.
const edits = JSON.parse(readFileSync(new URL('./evidence-learning.json', import.meta.url), 'utf8'));
export function applyEvidenceLearning(week) {
  for (const edit of edits.filter(edit => edit.path.startsWith(`${week.id}.`))) {
    const [, section, identity, ...fields] = edit.path.split('.');
    let target = week, keys = ['overview'];
    if (section !== 'overview') {
      if (!['objectives', 'questions'].includes(section)) throw new Error(`Invalid editorial section: ${edit.path}`);
      target = week[section].find(item => item.id === identity);
      keys = fields;
    }
    for (const key of keys.slice(0, -1)) target = target?.[key];
    const key = keys.at(-1);
    if (!target || !Object.hasOwn(target, key) || ![edit.before, edit.after].includes(target[key])) throw new Error(`Editorial source changed: ${edit.path}`);
    target[key] = edit.after;
  }
  if (week.number === 11 && !week.references.some(ref => ref.url === 'https://top10.owasp.org/2025/')) {
    week.references.push({ title: 'OWASP Top 10:2025 — 현재 공개판의 위험 분류', url: 'https://top10.owasp.org/2025/' });
  }
}
