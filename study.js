const storageKey = 'mySite.comhwal-study.v1';
const byId = (id) => document.getElementById(id);
const goalStart = byId('goal-start');
const form = byId('record-form');
const studyDate = byId('study-date');
const round = byId('round');
const problems = byId('problems');
const reviewDate = byId('review-date');
const recordStatus = byId('record-status');
const cancel = byId('cancel');
let editingId = null;
let state = { start: '', records: [] };

function localDate(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return [year, month, day].join('-');
}

function goalEnd(start) {
  const date = new Date(start + 'T12:00:00');
  date.setDate(date.getDate() + 27);
  return localDate(date);
}

try {
  const saved = localStorage.getItem(storageKey);
  if (saved) state = JSON.parse(saved);
} catch {
  byId('goal-status').textContent = '저장된 데이터를 불러오지 못했습니다.';
}

function save(next, status) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(next));
  } catch {
    status.textContent = '저장하지 못했습니다. 브라우저의 저장 공간 설정을 확인해 주세요.';
    return false;
  }
  state = next;
  render();
  return true;
}

function row(list, description, action, handler) {
  const item = document.createElement('li');
  const text = document.createElement('span');
  text.textContent = description;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'secondary';
  button.textContent = action;
  button.setAttribute('aria-label', description + ' ' + action);
  button.addEventListener('click', handler);
  item.append(text, button);
  list.append(item);
}

function render() {
  const end = state.start ? goalEnd(state.start) : '';
  const completedRounds = new Set(
    state.records
      .filter((record) => !state.start || (record.date >= state.start && record.date <= end))
      .map((record) => record.round)
  );
  byId('progress').textContent = completedRounds.size + ' / 3회 완료';
  byId('goal-period').textContent = state.start
    ? state.start + ' ~ ' + end
    : '시작일을 저장하면 4주간의 진행률을 확인할 수 있어요.';

  const reviews = byId('reviews');
  const records = byId('records');
  const today = localDate();
  reviews.replaceChildren();
  records.replaceChildren();
  for (const record of state.records) {
    if (record.reviewDate && record.reviewDate <= today) {
      for (const problem of record.problems) {
        if (!record.reviewed.includes(problem)) {
          row(reviews, record.round + ' · ' + problem + '번 · ' + record.reviewDate,
            '복습 완료', () => completeReview(record.id, problem));
        }
      }
    }
    const problemSummary = record.problems.length
      ? '오답 ' + record.problems.join(', ') + ' · 복습 ' + record.reviewDate
        + ' (' + record.reviewed.length + '/' + record.problems.length + ' 완료)'
      : '오답 없음';
    row(records, record.date + ' · ' + record.round + ' · ' + problemSummary,
      '수정', () => editRecord(record));
  }
  byId('review-empty').hidden = reviews.childElementCount > 0;
  byId('record-empty').hidden = records.childElementCount > 0;
}

function completeReview(id, problem) {
  const records = state.records.map((record) => record.id === id
    ? { ...record, reviewed: [...record.reviewed, problem] }
    : record);
  if (save({ ...state, records }, recordStatus)) {
    recordStatus.textContent = problem + '번 문제의 복습을 완료했습니다.';
    const nextButton = byId('reviews').querySelector('button');
    (nextButton || byId('review-empty')).focus();
  }
}

function editRecord(record) {
  editingId = record.id;
  studyDate.value = record.date;
  round.value = record.round;
  round.setCustomValidity('');
  problems.value = record.problems.join(', ');
  reviewDate.value = record.reviewDate;
  reviewDate.required = record.problems.length > 0;
  byId('record-title').textContent = '학습 기록 수정';
  recordStatus.textContent = '';
  cancel.hidden = false;
  studyDate.focus();
}

function resetForm() {
  editingId = null;
  form.reset();
  studyDate.value = localDate();
  round.setCustomValidity('');
  reviewDate.required = false;
  byId('record-title').textContent = '학습 기록 추가';
  cancel.hidden = true;
}

byId('goal-form').addEventListener('submit', (event) => {
  event.preventDefault();
  const status = byId('goal-status');
  if (save({ ...state, start: goalStart.value }, status)) {
    status.textContent = '학습 목표를 저장했습니다.';
  }
});

function problemNumbers() {
  return [...new Set(problems.value.split(/[,\s]+/).filter(Boolean))];
}

problems.addEventListener('input', () => {
  reviewDate.required = problemNumbers().length > 0;
});

round.addEventListener('input', () => {
  round.setCustomValidity(round.value.trim() ? '' : '기출 회차를 입력해 주세요.');
});

form.addEventListener('submit', (event) => {
  event.preventDefault();
  const numbers = problemNumbers();
  reviewDate.required = numbers.length > 0;
  if (!form.reportValidity()) return;

  const previous = state.records.find((record) => record.id === editingId);
  const record = {
    id: previous?.id ?? crypto.randomUUID(),
    date: studyDate.value,
    round: round.value.trim().replace(/\s+/g, ' '),
    problems: numbers,
    reviewDate: numbers.length ? reviewDate.value : '',
    reviewed: (previous?.reviewed ?? []).filter((problem) => numbers.includes(problem))
  };
  const records = previous
    ? state.records.map((entry) => entry.id === editingId ? record : entry)
    : [...state.records, record];
  if (save({ ...state, records }, recordStatus)) {
    resetForm();
    recordStatus.textContent = '학습 기록을 저장했습니다.';
  }
});

cancel.addEventListener('click', () => {
  resetForm();
  recordStatus.textContent = '';
  studyDate.focus();
});
window.addEventListener('focus', render);
goalStart.value = state.start || localDate();
resetForm();
render();
