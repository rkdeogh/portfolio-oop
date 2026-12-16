// 시작점: 객체들을 만들고 서로 연결만 한다. (조립 담당)
import projectData from './data/projects.js';
import { ProjectCatalog } from './models/ProjectCatalog.js';
import { FilterState } from './models/FilterState.js';
import { PortfolioController } from './PortfolioController.js';
import { ProjectListView } from './views/ProjectListView.js';
import { FilterBarView } from './views/FilterBarView.js';

const { catalog, rejected } = ProjectCatalog.fromData(projectData);
for (const { reason } of rejected) console.warn('등록되지 않은 프로젝트:', reason);

const filter = new FilterState((tag) => catalog.hasTag(tag));

const listView = new ProjectListView({
  grid: document.querySelector('#project-grid'),
  status: document.querySelector('#project-status'),
});

// FilterBarView는 사용자 입력을 컨트롤러에 넘겨야 하므로, 컨트롤러를 먼저 선언해 두고 화살표 함수로 연결한다.
let controller;
const filterView = new FilterBarView(
  {
    input: document.querySelector('#project-search'),
    tagBar: document.querySelector('#tag-bar'),
    resetButton: document.querySelector('#filter-reset'),
  },
  {
    onSearch: (text) => controller.search(text),
    onToggleTag: (tag) => controller.toggleTag(tag),
    onReset: () => controller.reset(),
  },
);

controller = new PortfolioController({ catalog, filter, listView, filterView });
controller.start();

// 브라우저 콘솔에서 직접 확인해 볼 수 있도록 노출 (예: portfolio.controller.toggleTag('없는태그'))
window.portfolio = { catalog, filter, controller };
