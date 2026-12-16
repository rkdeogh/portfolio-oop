// 실행: npm test  (Node 18 이상, 설치할 패키지 없음)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Project } from '../js/models/Project.js';
import { ProjectCatalog } from '../js/models/ProjectCatalog.js';
import { FilterState } from '../js/models/FilterState.js';
import { ValidationError } from '../js/models/ValidationError.js';
import { PortfolioController } from '../js/PortfolioController.js';
import projectData from '../js/data/projects.js';

// 화면 대신 "무엇을 그리라고 요청받았는지"만 기록하는 가짜 View
class FakeListView {
  calls = [];
  render(projects, total) { this.calls.push({ ids: projects.map((p) => p.id), total }); }
  get last() { return this.calls.at(-1); }
}
class FakeFilterView {
  calls = [];
  render(state) { this.calls.push(state); }
  get last() { return this.calls.at(-1); }
}

function setup(data = projectData) {
  const { catalog, rejected } = ProjectCatalog.fromData(data);
  const filter = new FilterState((tag) => catalog.hasTag(tag));
  const listView = new FakeListView();
  const filterView = new FakeFilterView();
  const controller = new PortfolioController({ catalog, filter, listView, filterView });
  controller.start();
  return { catalog, rejected, filter, listView, filterView, controller };
}

const ALL_IDS = ['portfolio-site', 'oop-assignment', 'ml-practice', 'portfolio-oop'];

// ── 정상 동작 ──────────────────────────────────────────
test('정상1: 시작하면 프로젝트 4개가 모두 표시된다', () => {
  const { listView } = setup();
  assert.deepEqual(listView.last, { ids: ALL_IDS, total: 4 });
});

test('정상2: 태그 OOP를 누르면 OOP 태그가 있는 2개만 표시된다', () => {
  const { controller, listView, filterView } = setup();
  assert.equal(controller.toggleTag('OOP'), true);
  assert.deepEqual(listView.last.ids, ['oop-assignment', 'portfolio-oop']);
  assert.equal(filterView.last.tags.find((t) => t.name === 'OOP').selected, true);
});

test('정상3: 태그 두 개를 고르면 둘 다 가진 프로젝트만 남는다(AND)', () => {
  const { controller, listView } = setup();
  controller.toggleTag('OOP');
  controller.toggleTag('GitHub Pages');
  assert.deepEqual(listView.last.ids, ['portfolio-oop']);
});

test('정상4: 검색어는 대소문자 무시, 제목·설명·태그 모두에서 찾는다', () => {
  const { controller, listView } = setup();
  controller.search('PYTHON');
  assert.deepEqual(listView.last.ids, ['ml-practice']);
  controller.search('파이프라인'); // 설명에만 있는 단어
  assert.deepEqual(listView.last.ids, ['ml-practice']);
});

// ── 경계·예외 상황 ─────────────────────────────────────
test('경계1: 결과가 없으면 빈 목록을 그리라고 요청한다(전체 개수는 유지)', () => {
  const { controller, listView } = setup();
  controller.search('없는단어xyz');
  assert.deepEqual(listView.last, { ids: [], total: 4 });
});

test('경계2: 공백만 입력한 검색어는 검색어 없음으로 처리된다', () => {
  const { controller, listView, filter } = setup();
  controller.search('    ');
  assert.equal(filter.keyword, '');
  assert.deepEqual(listView.last.ids, ALL_IDS);
});

test('경계3: 같은 태그를 두 번 누르면 선택이 해제된다', () => {
  const { controller, listView } = setup();
  controller.toggleTag('Java');
  controller.toggleTag('Java');
  assert.deepEqual(listView.last.ids, ALL_IDS);
});

// ── 잘못된 요청 ────────────────────────────────────────
test('거부1: 제목이 비어 있는 프로젝트는 만들 수 없다', () => {
  assert.throws(() => new Project({ id: 'x', title: '  ', summary: '설명', tags: ['A'] }), ValidationError);
});

test('거부2: 태그가 없거나 공백뿐이면 만들 수 없다', () => {
  assert.throws(() => new Project({ id: 'x', title: '제목', summary: '설명', tags: [] }), ValidationError);
  assert.throws(() => new Project({ id: 'x', title: '제목', summary: '설명', tags: [' ', ''] }), ValidationError);
});

test('거부3: http(s)가 아닌 링크는 거부된다', () => {
  assert.throws(
    () => new Project({ id: 'x', title: '제목', summary: '설명', tags: ['A'], link: 'javascript:alert(1)' }),
    ValidationError,
  );
});

test('거부4: 같은 id를 두 번 등록하면 거부되고, 기존 목록은 그대로다', () => {
  const { catalog } = setup();
  const dup = new Project({ id: 'ml-practice', title: '다른 제목', summary: '설명', tags: ['A'] });
  assert.throws(() => catalog.add(dup), ValidationError);
  assert.equal(catalog.size, 4);
  assert.equal(catalog.all().find((p) => p.id === 'ml-practice').title, '기계학습 실습');
});

test('거부5: 데이터에 잘못된 항목이 섞여 있어도 나머지는 정상 등록된다', () => {
  const { catalog, rejected } = setup([
    ...projectData,
    { id: 'broken', title: '', summary: '제목 없음', tags: ['A'] },
  ]);
  assert.equal(catalog.size, 4);
  assert.equal(rejected.length, 1);
  assert.match(rejected[0].reason, /broken.*제목/);
});

test('거부6: 없는 태그 선택 요청은 거부되고, 기존 필터 상태와 화면이 유지된다', () => {
  const { controller, listView, filter } = setup();
  controller.toggleTag('OOP');
  const renderCount = listView.calls.length;
  const warn = console.warn;
  console.warn = () => {}; // 테스트 출력 정리용
  try {
    assert.equal(controller.toggleTag('Rust'), false);
  } finally {
    console.warn = warn;
  }
  assert.deepEqual(filter.toCriteria(), { keyword: '', tags: ['OOP'] });
  assert.equal(listView.calls.length, renderCount); // 다시 그리지 않음
  assert.deepEqual(listView.last.ids, ['oop-assignment', 'portfolio-oop']);
});

// ── 상태 유지 ──────────────────────────────────────────
test('유지1: 필터를 걸었다 초기화하면 원래 목록이 다시 표시된다', () => {
  const { controller, listView, catalog, filterView } = setup();
  controller.search('포트폴리오');
  controller.toggleTag('JavaScript');
  assert.deepEqual(listView.last.ids, ['portfolio-oop']);
  controller.reset();
  assert.deepEqual(listView.last.ids, ALL_IDS);
  assert.equal(catalog.size, 4);
  assert.equal(filterView.last.canReset, false);
});

test('유지2: 밖에서 받은 배열을 바꿔도 프로젝트/카탈로그 내부는 바뀌지 않는다', () => {
  const { catalog } = setup();
  const project = catalog.all()[0];
  project.tags.push('해킹');
  catalog.all().pop();
  catalog.search({ keyword: '', tags: [] }).length = 0;
  assert.equal(project.hasTag('해킹'), false);
  assert.equal(catalog.size, 4);
});

test('유지3: Project의 정보는 만든 뒤 바꿀 수 없다', () => {
  const { catalog } = setup();
  const project = catalog.all()[0];
  assert.throws(() => { project.title = '바꾼 제목'; }, TypeError); // getter만 있으므로
  assert.equal(project.title, '포트폴리오 웹사이트');
});

// ── 확장·변경 ──────────────────────────────────────────
test('확장1: 데이터에 항목을 하나 추가하면 코드 수정 없이 목록·태그·검색에 반영된다', () => {
  const { listView, filterView, controller } = setup([
    ...projectData,
    { id: 'student-council', title: '학생회 행사 신청 페이지', summary: '행사 신청을 받는 웹 페이지', tags: ['HTML', '학생회'] },
  ]);
  assert.equal(listView.last.total, 5);
  assert.ok(filterView.last.tags.some((t) => t.name === '학생회'));
  controller.toggleTag('학생회');
  assert.deepEqual(listView.last.ids, ['student-council']);
});
