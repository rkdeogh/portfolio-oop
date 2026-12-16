// 규칙 위반으로 요청을 "거부"할 때 쓰는 오류.
// 일반 버그(TypeError 등)와 구분해서, 거부된 요청만 골라 처리하기 위해 따로 만든다.
export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
  }
}
