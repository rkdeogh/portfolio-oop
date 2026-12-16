import { ValidationError } from './models/ValidationError.js';

/**
 * 사용자 요청을 받아 객체들을 연결하는 역할.
 * 책임: 요청(검색어 입력, 태그 클릭, 초기화)을 FilterState에 전달하고,
 *       Catalog에 검색을 맡긴 뒤, 결과를 View들에게 그리라고 요청한다.
 * 컨트롤러는 DOM을 직접 만지지 않는다. 그래서 테스트에서는 가짜 View를 넣어 확인할 수 있다.
 */
export class PortfolioController {
  #catalog;
  #filter;
  #listView;
  #filterView;

  constructor({ catalog, filter, listView, filterView }) {
    this.#catalog = catalog;
    this.#filter = filter;
    this.#listView = listView;
    this.#filterView = filterView;
  }

  start() {
    this.#refresh();
  }

  search(text) {
    this.#filter.setKeyword(text);
    this.#refresh();
  }

  /** @returns {boolean} 요청이 받아들여졌으면 true, 거부되었으면 false(상태·화면 변화 없음) */
  toggleTag(tag) {
    try {
      this.#filter.toggleTag(tag);
    } catch (error) {
      if (!(error instanceof ValidationError)) throw error;
      console.warn(error.message);
      return false;
    }
    this.#refresh();
    return true;
  }

  reset() {
    this.#filter.clear();
    this.#refresh();
  }

  #refresh() {
    const results = this.#catalog.search(this.#filter.toCriteria());
    this.#filterView.render({
      keyword: this.#filter.keyword,
      tags: this.#catalog.tags().map((name) => ({ name, selected: this.#filter.isSelected(name) })),
      canReset: !this.#filter.isEmpty,
    });
    this.#listView.render(results, this.#catalog.size);
  }
}
