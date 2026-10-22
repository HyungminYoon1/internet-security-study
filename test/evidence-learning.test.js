import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { WEEK_NUMBERS, buildCatalog } from '../dist/src/domain/content.js';

const weeks = await Promise.all(WEEK_NUMBERS.map(n => readFile(new URL(`../dist/content/week-${String(n).padStart(2, '0')}.json`, import.meta.url), 'utf8').then(JSON.parse)));
const catalog = buildCatalog(weeks);
test('current teaching explains concepts without handout disputes or instructor appeals', () => {
  const failures = [];
  for (const week of weeks) {
    for (const item of [{ id: week.id, overview: week.overview }, ...week.objectives, ...week.questions]) {
      if (/교안|교재|교수님|정정|슬라이드/.test(JSON.stringify(item))) failures.push(item.id);
    }
  }
  assert.deepEqual(failures, []);
});
test('evidence editing preserves the curriculum and the historical question generation', () => {
  assert.equal(catalog.objectives.length, 144);
  assert.equal(catalog.questions.length, 631);
  assert.equal(weeks.flatMap(w => w.retiredQuestions).length, 58);
  assert.equal(catalog.corrections.length, 149);
});
test('current OWASP teaching identifies the published 2025 edition and its official source', () => {
  const objective = catalog.objectiveMap.get('w11-owasp-context');
  assert.match(objective.explanation.join(' '), /2025/);
  assert(weeks.find(w => w.number === 11).references.some(r => r.url === 'https://top10.owasp.org/2025/'));
});
