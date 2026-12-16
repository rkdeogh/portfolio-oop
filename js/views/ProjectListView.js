/**
 * 프로젝트 목록을 화면에 그리는 역할.
 * 책임: 받은 Project 배열을 카드로 만들어 보여 주고, 결과 개수/빈 결과 안내를 표시한다.
 * 데이터를 바꾸지 않고 읽기만 한다. 텍스트는 textContent로 넣어 데이터 안의 HTML이 실행되지 않게 한다.
 */
export class ProjectListView {
  #grid;
  #status;

  constructor({ grid, status }) {
    this.#grid = grid;
    this.#status = status;
  }

  render(projects, total) {
    this.#grid.replaceChildren(...projects.map((p) => this.#createCard(p)));
    this.#status.textContent = projects.length === 0
      ? '조건에 맞는 프로젝트가 없습니다. 검색어나 태그를 해제해 보세요.'
      : `전체 ${total}개 중 ${projects.length}개 표시`;
  }

  #createCard(project) {
    const doc = this.#grid.ownerDocument;
    const card = doc.createElement(project.link ? 'a' : 'div');
    card.className = 'card';
    if (project.link) card.href = project.link;

    const title = doc.createElement('h3');
    title.textContent = project.title;
    const summary = doc.createElement('p');
    summary.textContent = project.summary;
    const tags = doc.createElement('div');
    tags.className = 'tags';
    for (const name of project.tags) {
      const tag = doc.createElement('span');
      tag.className = 'tag';
      tag.textContent = name;
      tags.append(tag);
    }
    card.append(title, summary, tags);
    return card;
  }
}
