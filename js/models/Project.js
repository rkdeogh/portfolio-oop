import { ValidationError } from './ValidationError.js';

/**
 * 프로젝트 하나.
 * 책임: 자기 정보(id, 제목, 설명, 태그, 링크)가 규칙에 맞는지 생성 시점에 검사하고,
 *       "이 검색 조건에 내가 해당하는가?"를 스스로 판단한다.
 * 규칙: id·제목·설명은 비어 있으면 안 되고, 태그는 1개 이상(앞뒤 공백 제거, 중복 제거),
 *       링크는 http(s) 주소만 허용한다. 만들어진 뒤에는 바꿀 수 없다.
 */
export class Project {
  #id;
  #title;
  #summary;
  #tags;
  #link;

  constructor({ id, title, summary, tags, link = null } = {}) {
    this.#id = Project.#requireText(id, 'id', '(id 없음)');
    this.#title = Project.#requireText(title, '제목', this.#id);
    this.#summary = Project.#requireText(summary, '설명', this.#id);
    this.#tags = Project.#normalizeTags(tags, this.#id);
    this.#link = Project.#checkLink(link, this.#id);
  }

  get id() { return this.#id; }
  get title() { return this.#title; }
  get summary() { return this.#summary; }
  get link() { return this.#link; }
  // 내부 배열을 그대로 주면 밖에서 push로 바꿀 수 있으므로 복사본을 준다.
  get tags() { return [...this.#tags]; }

  hasTag(tag) {
    return this.#tags.includes(tag);
  }

  /** 키워드가 제목·설명·태그 중 하나에 포함되면 true (대소문자 무시). 빈 키워드는 항상 true. */
  matchesKeyword(keyword) {
    if (!keyword) return true;
    const k = keyword.toLowerCase();
    return [this.#title, this.#summary, ...this.#tags].some((text) => text.toLowerCase().includes(k));
  }

  /** 검색 조건 { keyword, tags } 전체에 해당하는지. 선택한 태그는 모두 가지고 있어야 한다(AND). */
  matches({ keyword = '', tags = [] } = {}) {
    return this.matchesKeyword(keyword) && tags.every((tag) => this.hasTag(tag));
  }

  static #requireText(value, label, owner) {
    const text = typeof value === 'string' ? value.trim() : '';
    if (text === '') throw new ValidationError(`[${owner}] ${label}이(가) 비어 있어 등록할 수 없습니다.`);
    return text;
  }

  static #normalizeTags(tags, owner) {
    const list = Array.isArray(tags) ? tags : [];
    const cleaned = [...new Set(list.map((t) => String(t).trim()).filter((t) => t !== ''))];
    if (cleaned.length === 0) throw new ValidationError(`[${owner}] 태그가 최소 1개 필요합니다.`);
    return cleaned;
  }

  static #checkLink(link, owner) {
    if (link === null || link === undefined || link === '') return null;
    if (!/^https?:\/\//.test(link)) throw new ValidationError(`[${owner}] 링크는 http(s) 주소여야 합니다: ${link}`);
    return link;
  }
}
