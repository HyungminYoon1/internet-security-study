import { el, btn, link, fragment, pageHead, pill, empty } from './ui.js';

function reviewCard(item, data, responses) {
  const objective = data.objectiveMap.get(item.objectiveId);
  const lesson = link('개념 다시 보기', `#lesson/${objective.id}`, 'link');
  const isJudgment = typeof item.verdict === 'boolean';
  const card = el('article', { class: 'panel recall-card' },
    pill(isJudgment ? 'O/X' : '주관식'),
    el('h3', {}, item.prompt));
  const source = el('small', { class: 'muted' }, `${objective.week}주차 · ${item.pages.join(', ')}쪽`);
  if (!isJudgment) {
    const details = el('details', { class: 'recall-answer' },
      el('summary', {}, '예시 답안 보기'), el('p', {}, item.answer), lesson, source);
    details.open = responses.get(item) === true;
    details.addEventListener('toggle', () => {
      if (details.isConnected) responses.set(item, details.open);
    });
    card.append(details);
    return card;
  }

  const further = el('div', { class: 'recall-further', hidden: true }, lesson, source);
  const feedback = el('div', { class: 'recall-feedback', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
  const controls = el('div', { class: 'button-row', role: 'group', 'aria-label': item.prompt });
  const choices = new Map();
  function showAnswer(choice) {
    for (const [value, button] of choices) button.setAttribute('aria-pressed', String(choice === value));
    const answer = item.verdict ? 'O' : 'X';
    const message = choice === item.verdict ? '정답입니다.' : `정답은 ${answer}입니다.`;
    feedback.replaceChildren(el('strong', {}, message), el('p', {}, item.answer));
    further.hidden = false;
  }
  for (const [label, choice] of [['O · 맞다', true], ['X · 틀리다', false]]) {
    const button = btn(label, () => {
      responses.set(item, choice);
      showAnswer(choice);
    }, 'secondary small', { 'aria-pressed': 'false' });
    choices.set(choice, button);
    controls.append(button);
  }
  if (responses.has(item)) showAnswer(responses.get(item));
  card.append(controls, feedback, further);
  return card;
}

export function finalReviewView(api, weekId, responses = new Map()) {
  const weeks = api.data.weeks.filter(week => week.exam === 'final');
  const week = weekId ? weeks.find(w => w.id === weekId) : weeks[0];
  if (!week) return empty('복습할 주차를 찾을 수 없습니다.', '9~14주차 중에서 선택해 주세요.', link('기말 핵심 복습', '#final-review', 'button'));
  const nav = el('nav', { class: 'recall-weeks', 'aria-label': '기말 복습 주차' },
    weeks.map(w => el('a', { class: 'button secondary small', href: `#final-review/${w.id}`,
      'aria-current': w.id === week.id ? 'page' : null }, `${w.number}주 · ${w.finalReview.title}`)));
  return fragment(
    pageHead('기말 핵심 복습', '8주차는 중간시험, 15주차는 기말시험입니다. 두 시험 사이에 배운 9~14주차를 복습하세요.'),
    nav,
    el('section', { 'aria-labelledby': 'recall-week' },
      el('h2', { id: 'recall-week' }, `${week.number}주차 · ${week.finalReview.title}`),
      el('details', { class: 'recall-outline' },
        el('summary', {}, '이번 주 핵심 정리'),
        el('ul', {}, week.finalReview.topics.map(topic => el('li', {},
          link(api.data.objectiveMap.get(topic.objectiveId).title, `#lesson/${topic.objectiveId}`, 'link'),
          el('p', {}, topic.summary))))),
      el('p', { class: 'recall-intro' }, 'O/X는 답을 고르고 이유를 확인하세요. 주관식은 먼저 자기 말로 답한 뒤 예시와 비교하세요.'),
      el('div', { class: 'stack' }, week.finalReview.items.map(item => reviewCard(item, api.data, responses)))),
    el('div', { class: 'button-row' },
      btn('이 주차 객관식 10문제 풀기', () => api.startPractice({ exam: 'final', week: week.number, count: 10 })),
      link('이 주차 개념 전체 보기', `#learn/${week.id}`, 'button secondary')),
    el('p', { class: 'muted recall-footnote' }, '자가점검은 점수를 매기지 않습니다. 객관식에서 틀리거나 확신하지 못한 개념은 복습 노트에서 다시 풀 수 있습니다.')
  );
}
