/**
 * 검색창 + 태그 버튼 + 초기화 버튼.
 * 책임: 사용자의 입력을 받아 handlers(컨트롤러 메서드)로 전달하고,
 *       컨트롤러가 준 상태대로 버튼의 선택 표시를 갱신한다. 스스로 조건을 판단하지 않는다.
 */
export class FilterBarView {
  #input;
  #tagBar;
  #resetButton;

  constructor({ input, tagBar, resetButton }, { onSearch, onToggleTag, onReset }) {
    this.#input = input;
    this.#tagBar = tagBar;
    this.#resetButton = resetButton;

    input.addEventListener('input', () => onSearch(input.value));
    // 태그 버튼은 다시 그려지므로, 부모 하나에 이벤트를 걸어 둔다(이벤트 위임).
    tagBar.addEventListener('click', (event) => {
      const button = event.target.closest('button[data-tag]');
      if (button) onToggleTag(button.dataset.tag);
    });
    resetButton.addEventListener('click', () => onReset());
  }

  render({ keyword, tags, canReset }) {
    if (this.#input.value.trim() !== keyword) this.#input.value = keyword;
    const doc = this.#tagBar.ownerDocument;
    this.#tagBar.replaceChildren(...tags.map(({ name, selected }) => {
      const button = doc.createElement('button');
      button.type = 'button';
      button.className = selected ? 'chip selected' : 'chip';
      button.dataset.tag = name;
      button.setAttribute('aria-pressed', String(selected));
      button.textContent = name;
      return button;
    }));
    this.#resetButton.disabled = !canReset;
  }
}
