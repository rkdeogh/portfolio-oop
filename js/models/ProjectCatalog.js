import { Project } from './Project.js';
import { ValidationError } from './ValidationError.js';

/**
 * 프로젝트 목록 전체.
 * 책임: 프로젝트들을 한곳에 보관하고, 조건에 맞는 프로젝트와 전체 태그 목록을 알려 준다.
 * 규칙: 같은 id는 두 번 등록할 수 없다. 검색은 원본 목록을 바꾸지 않고 항상 새 배열을 돌려준다.
 *       (그래서 필터를 해제하면 언제든 원래 목록을 다시 보여 줄 수 있다.)
 */
export class ProjectCatalog {
  #projects = [];

  /**
   * 원시 데이터 배열로 카탈로그를 만든다.
   * 규칙에 어긋난 항목은 빼고, 왜 빠졌는지를 rejected에 담아 돌려준다.
   * (잘못된 항목 하나 때문에 페이지 전체가 깨지지 않게 하기 위함)
   */
  static fromData(rawList) {
    const catalog = new ProjectCatalog();
    const rejected = [];
    for (const raw of rawList) {
      try {
        catalog.add(new Project(raw));
      } catch (error) {
        if (!(error instanceof ValidationError)) throw error;
        rejected.push({ raw, reason: error.message });
      }
    }
    return { catalog, rejected };
  }

  add(project) {
    if (!(project instanceof Project)) {
      throw new ValidationError('Project 객체만 등록할 수 있습니다.');
    }
    if (this.#projects.some((p) => p.id === project.id)) {
      throw new ValidationError(`[${project.id}] 이미 등록된 id라서 추가할 수 없습니다.`);
    }
    this.#projects.push(project);
  }

  get size() {
    return this.#projects.length;
  }

  all() {
    return [...this.#projects];
  }

  /** 등록된 모든 프로젝트의 태그를 중복 없이, 가나다/알파벳 순으로. */
  tags() {
    const set = new Set(this.#projects.flatMap((p) => p.tags));
    return [...set].sort((a, b) => a.localeCompare(b, 'ko'));
  }

  hasTag(tag) {
    return this.#projects.some((p) => p.hasTag(tag));
  }

  /** 조건 판단은 각 Project에게 맡기고(matches), 카탈로그는 결과만 모은다. */
  search(criteria) {
    return this.#projects.filter((p) => p.matches(criteria));
  }
}
