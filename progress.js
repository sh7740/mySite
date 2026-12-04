const growth = [
  ['jan', 1, '자격증 마무리 및 지원 요건 점검', '컴활·실용글쓰기 응시 및 결과, 자격 인정 기준과 전공·NCS 취약점표를 확인합니다.'],
  ['feb', 2, '전공·NCS 취약점 보완', '유형별 오답노트, 재시험 결과와 STAR 기본 답변을 정리합니다.'],
  ['mar', 3, '모의고사 및 희망 기업 분석', '모의고사 정답률·반복 오답률과 목표 기업 분석서를 기록합니다.'],
  ['apr', 4, '시간제한 연습 및 필기 준비', '시간제한 실전 전략과 필기 응시 기록을 남깁니다. 실제 일정은 공고를 기준으로 확인합니다.'],
  ['may', 5, '필기 결과에 따른 후속 준비', '합격 시 면접 답변과 연습 결과, 미달 시 전형별 원인과 개선책을 기록합니다.'],
  ['jun', 6, '상반기 전형 결과 점검', '지원 및 전형 결과를 기록하고 하반기 실행 경로를 선택합니다.'],
  ['ai', 6, '안전법령 검토 AI 프로젝트 검증', '프로젝트 1개와 프롬프트 3개 검증을 목표로 결과와 오류를 기록합니다.'],
  ['law', 6, '법령 검토 체크리스트와 시간 비교', '가상 사례, 공식 원문·시행일 대조, 수정 포함 검토 시간을 기록합니다. 30% 단축은 잠정 목표입니다.'],
  ['a-jul', 7, '조직과 업무분장 파악', '직무 학습노트를 작성합니다.', 'a'],
  ['a-aug', 8, '담당자 소통과 협업', '업무 흐름도와 피드백을 정리합니다.', 'a'],
  ['a-sep', 9, '직무 관련 법령과 지침 학습', '검토 항목표를 작성합니다.', 'a'],
  ['a-oct', 10, '기술서류·도면 검토', '검토 체크리스트와 확인 결과를 기록합니다.', 'a'],
  ['a-nov', 11, 'AI 검토 보조 실습', '허용된 범위에서 검증 결과와 오류를 기록합니다.', 'a'],
  ['a-dec', 12, '업무 개선 성과 정리', '정확도·시간 비교와 성장보고서를 정리합니다.', 'a'],
  ['b-jul', 7, '상반기 전형 결과 분석', '전형별 패인과 재도전 계획서를 작성합니다.', 'b'],
  ['b-aug', 8, '전공·NCS 취약점 개선', '재시험 기록과 반복 오답률을 비교합니다.', 'b'],
  ['b-sep', 9, '고난도·실전 대비', '시간제한 모의고사 성적을 기록합니다.', 'b'],
  ['b-oct', 10, '하반기 필기 준비 및 응시', '오답노트와 응시 결과를 정리합니다.', 'b'],
  ['b-nov', 11, '하반기 면접 준비', '필기 합격 시 면접에 대비하고 답변집을 정리합니다.', 'b'],
  ['b-dec', 12, '최종 결과와 연간 평가', '최종 전형 결과 및 후속 계획을 기록합니다.', 'b']
];
const career = [
  ['star', 1, '공정안전 심사 경험을 STAR 사례로 정리', '도면 검증·수정 및 담당자 협업 사례에서 개인 기여와 조직 성과를 구분합니다.'],
  ['cad', 1, '전기설계·CAD 실습', '단선결선도와 가상 설비 기술문서 검토보고서 초안을 작성합니다.'],
  ['psm', 1, 'PSM·기계·화공 기초 보완', '위험성평가와 변경관리, 배관·밸브·펌프 기초를 점검하고 검토 체크리스트를 작성합니다.'],
  ['prototype', 2, 'AI 검토 보조 시제품 시험', '가상 안전서류의 누락·불일치 검토 결과를 기록하고 오류를 점검합니다.'],
  ['portfolio', 2, '희망 직무 분석 및 포트폴리오 정리', '안전기획·전기설계 직무를 비교하고 포트폴리오와 맞춤 자기소개서를 정리합니다.']
];
const levels = [[0, '미착수'], [25, '준비'], [50, '진행 중'], [75, '검토 중'], [100, '완료']];
const key = 'mySite.growth-2027.v1';
const route = document.getElementById('route');
const status = document.getElementById('save-status');
const taskList = document.getElementById('task-list');
let state = { route: 'pending', entries: {} };
try {
  const saved = localStorage.getItem(key);
  if (saved) state = JSON.parse(saved);
} catch {
  status.textContent = '저장된 평가를 불러오지 못했습니다.';
}
route.value = state.route;

function save(next) {
  try {
    localStorage.setItem(key, JSON.stringify(next));
    state = next;
    return true;
  } catch {
    status.textContent = '저장하지 못했습니다. 브라우저 저장 공간을 확인해 주세요.';
    return false;
  }
}

function element(tag, text) {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  return node;
}

function activeGrowth() {
  return growth.filter((task) => !task[4] || task[4] === state.route);
}

function metrics(tasks) {
  const scores = tasks.map(([id]) => state.entries[id]?.score ?? 0);
  return {
    percent: scores.length ? Math.round(scores.reduce((sum, score) => sum + score, 0) / scores.length) : 0,
    complete: scores.filter((score) => score === 100).length
  };
}

function renderOverview() {
  const current = activeGrowth();
  const all = [...current, ...career];
  const { percent, complete } = metrics(all);
  document.getElementById('overall').textContent = percent + '% · ' + complete + '/' + all.length + '개 완료';
  document.getElementById('overall-bar').value = percent;
  const breakdown = document.getElementById('breakdown');
  breakdown.replaceChildren();
  for (let quarter = 1; quarter <= 4; quarter += 1) {
    const label = quarter + '분기';
    const tasks = all.filter(([, month]) => Math.ceil(month / 3) === quarter);
    const item = element('div');
    if (!tasks.length) {
      item.append(element('strong', label), element('p', '하반기 경로 선택 대기'));
    } else {
      const result = metrics(tasks);
      const bar = element('progress');
      bar.max = 100;
      bar.value = result.percent;
      bar.setAttribute('aria-label', label + ' 진행률');
      item.append(element('strong', label + ' · ' + result.percent + '%'), bar,
        element('p', result.complete + '/' + tasks.length + '개 완료'));
    }
    breakdown.append(item);
  }
}

function taskRow([id, month, title, evidence]) {
  const entry = state.entries[id] ?? {};
  const row = element('details');
  row.className = 'evaluation-task';
  const summary = element('summary');
  const scoreText = element('span', (entry.score ?? 0) + '%');
  summary.append(element('span', month + '월 · ' + title), scoreText);
  const form = element('form');
  const stageLabel = element('label', '진행 단계');
  const select = element('select');
  for (const [value, label] of levels) {
    const option = element('option', value + '% · ' + label);
    option.value = value;
    select.append(option);
  }
  select.value = entry.score ?? 0;
  stageLabel.append(select);
  const noteLabel = element('label', '실행 결과 및 평가 메모');
  const note = element('textarea');
  note.rows = 3;
  note.value = entry.note ?? '';
  noteLabel.append(note);
  const button = element('button', '평가 저장');
  button.type = 'submit';
  form.append(element('p', evidence), stageLabel, noteLabel, button);
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const score = Number(select.value);
    const entries = { ...state.entries, [id]: { score, note: note.value.trim() } };
    if (save({ ...state, entries })) {
      scoreText.textContent = score + '%';
      status.textContent = title + ' 평가를 저장했습니다.';
      renderOverview();
    }
  });
  row.append(summary, form);
  return row;
}

function taskGroup(title, tasks) {
  const section = element('section');
  section.className = 'evaluation-group';
  section.append(element('h3', title), ...tasks.map(taskRow));
  return section;
}

function renderTasks() {
  taskList.replaceChildren(
    taskGroup('성장 실행계획', activeGrowth()),
    taskGroup('커리어 자산 개발', career)
  );
}

route.addEventListener('change', () => {
  if (save({ ...state, route: route.value })) {
    status.textContent = '하반기 경로를 저장했습니다.';
    renderOverview();
    renderTasks();
  } else {
    route.value = state.route;
  }
});
renderOverview();
renderTasks();
