import { ValidationError } from './ValidationError.js';

/**
 * 사용자가 지금 고른 검색 조건(검색어 + 선택한 태그).
 * 책임: 조건을 바꾸는 요청을 받아 규칙에 맞을 때만 상태를 바꾸고, 검색 조건 객체로 내보낸다.
 * 규칙: 존재하지 않는 태그를 선택하려 하면 거부하고, 이전 상태를 그대로 유지한다.
 *       검색어는 앞뒤 공백을 제거해 저장한다(공백만 있으면 "검색어 없음").
 */
export class FilterState {
  #keyword = '';
  #selectedTags = new Set();
  #isKnownTag;

  /** @param {(tag: string) => boolean} isKnownTag 이 태그가 실제로 있는지 묻는 함수 */
  constructor(isKnownTag) {
    this.#isKnownTag = isKnownTag;
  }

  get keyword() {
    return this.#keyword;
  }

  setKeyword(text) {
    this.#keyword = String(text ?? '').trim();
  }

  toggleTag(tag) {
    if (!this.#isKnownTag(tag)) {
      // 상태를 바꾸기 "전에" 검사하므로, 거부되면 기존 상태가 그대로 남는다.
      throw new ValidationError(`존재하지 않는 태그입니다: ${tag}`);
    }
    if (this.#selectedTags.has(tag)) this.#selectedTags.delete(tag);
    else this.#selectedTags.add(tag);
  }

  isSelected(tag) {
    return this.#selectedTags.has(tag);
  }

  get isEmpty() {
    return this.#keyword === '' && this.#selectedTags.size === 0;
  }

  clear() {
    this.#keyword = '';
    this.#selectedTags.clear();
  }

  /** ProjectCatalog.search()에 넘길 조건. 내부 Set을 노출하지 않도록 배열로 복사한다. */
  toCriteria() {
    return { keyword: this.#keyword, tags: [...this.#selectedTags] };
  }
}
