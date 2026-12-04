import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { validateWeek } from '../dist/src/domain/content.js';

const weeks = await Promise.all([9, 10, 11, 12, 13, 14].map(async n =>
  JSON.parse(await readFile(new URL(`../dist/content/week-${String(n).padStart(2, '0')}.json`, import.meta.url), 'utf8'))));

test('six teaching weeks offer source-linked judgment and written recall', () => {
  for (const week of weeks) {
    const items = week.finalReview.items;
    assert.equal(items.filter(item => item.verdict === true).length, 1, week.id);
    assert.equal(items.filter(item => item.verdict === false).length, 1, week.id);
    assert.equal(items.filter(item => item.verdict === undefined).length, 3, week.id);
    assert.equal(new Set(items.map(item => item.prompt)).size, items.length);
    for (const item of items) {
      const objective = week.objectives.find(o => o.id === item.objectiveId);
      assert(item.pages.every(page => objective.pages.includes(page)), item.prompt);
      assert.doesNotMatch(item.prompt + item.answer, /교안|기출|교수님|정정/);
    }
  }
  assert.equal(weeks.reduce((sum, week) => sum + week.questions.length, 0), 290);
});

test('wireless discovery distinguishes each sender and keeps its original answer', () => {
  const question = weeks[1].questions.find(q => q.id === 'w10-q011');
  assert.match(question.prompt, /단말이 Probe Request를 보내자 AP가 Probe Response로 응답/);
  assert.equal(question.answerId, 'a');
  assert.equal(question.options.find(o => o.id === question.answerId).text, '능동 탐색');
});

test('final review rejects invalid answers, unrelated concepts and source pages', () => {
  for (const tamper of [
    item => { item.verdict = 'X'; },
    item => { item.objectiveId = 'w10-radio'; },
    item => { item.pages = [0]; },
    item => { item.pages = [27]; },
    item => { item.answer = ''; }
  ]) {
    const copy = structuredClone(weeks[0]);
    tamper(copy.finalReview.items[0]);
    assert.throws(() => validateWeek(copy));
  }
});
