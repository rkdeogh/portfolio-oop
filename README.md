# 포트폴리오 객체지향 개선 — 프로젝트 목록 관리 + 검색·태그 필터
실행 페이지: https://rkdeogh.github.io/portfolio-oop/
기존 포트폴리오: https://github.com/rkdeogh/rkdeogh.github.io (개선 전 원본 커밋 `1d3956f`)
구현 방식: **방식 1 (페이지 동작 개선, JavaScript)**

## 1. 무엇을, 왜 개선했나

| | 개선 전 | 개선 후 |
|---|---|---|
| 프로젝트 정보 | `index.html` 안에 카드 HTML을 3번 복사해서 직접 작성 | `js/data/projects.js`에 데이터로만 작성 |
| 새 프로젝트 추가 | 카드 HTML 블록 전체를 복사하고 제목·설명·태그 마크업을 손으로 수정 | 데이터 배열에 객체 하나 추가 (다른 코드 수정 없음) |
| 잘못된 정보 | 제목이 빠지거나 태그가 비어도 그대로 화면에 나감 | 생성 시점에 검사해서 거부, 나머지 항목은 정상 표시 |
| 탐색 | 없음 | 검색어 + 태그 필터(여러 개 선택 시 AND) + 초기화 |

개선 전/후 비교는 이 저장소의 커밋 2개로 볼 수 있다: 첫 커밋 = 원본 그대로, 두 번째 커밋 = 개선 결과.

## 2. 주요 객체와 책임

| 객체 | 맡은 정보 | 맡은 동작 | 지키는 규칙 |
|---|---|---|---|
| `Project` | id, 제목, 설명, 태그, 링크 | `matches(조건)`: 이 조건에 내가 해당하는지 스스로 판단 | id·제목·설명 필수, 태그 1개 이상(공백 제거·중복 제거), 링크는 http(s)만, 생성 후 변경 불가 |
| `ProjectCatalog` | 프로젝트 전체 목록 | 등록, 검색 결과 모으기, 전체 태그 목록 | 같은 id는 등록 거부, 검색해도 원본 목록은 그대로 |
| `FilterState` | 현재 검색어, 선택한 태그 | 검색어 변경, 태그 선택/해제, 초기화, 검색 조건 만들기 | 없는 태그 선택은 거부하고 이전 상태 유지, 공백만 입력한 검색어는 "없음" |
| `PortfolioController` | (위 객체들의 참조) | 사용자 요청을 받아 객체들에게 일을 나눠 맡김 | DOM을 직접 다루지 않음 |
| `ProjectListView` | 카드 영역, 상태 문구 | 결과 카드 그리기, "N개 표시"/"결과 없음" 안내 | 데이터를 읽기만 함, `textContent` 사용 |
| `FilterBarView` | 검색창, 태그 버튼, 초기화 버튼 | 입력을 컨트롤러에 전달, 선택 표시 갱신 | 조건을 스스로 판단하지 않음 |

## 3. 협력 흐름 — 사용자가 태그 `OOP`를 누를 때

```
FilterBarView ──onToggleTag('OOP')──▶ PortfolioController
PortfolioController ──toggleTag('OOP')──▶ FilterState   (없는 태그면 거부 → 여기서 종료, 화면 그대로)
PortfolioController ──search(filter.toCriteria())──▶ ProjectCatalog
ProjectCatalog ──p.matches(조건)──▶ 각 Project           (판단은 Project가, 모으기는 Catalog가)
PortfolioController ──render(결과, 전체 개수)──▶ ProjectListView
PortfolioController ──render(태그 선택 상태)──▶ FilterBarView
```

## 4. 적용한 객체지향 개념

- **캡슐화**: 모든 상태를 `#private` 필드로 숨기고 getter만 열었다. `tags`, `all()`, `toCriteria()`는 복사본을 돌려줘서 밖에서 배열을 바꿔도 내부가 바뀌지 않는다.
- **단일 책임**: "규칙 판단(Model) / 요청 전달(Controller) / 화면 그리기(View)"를 나눴다. 그래서 디자인을 바꿔도 View만, 검색 규칙을 바꿔도 `Project.matches`만 고치면 된다.
- **의존성 주입**: Controller는 View를 생성자에서 받는다. 테스트에서는 DOM 대신 가짜 View를 넣어 "무엇을 그리라고 요청했는지"를 확인했다. `FilterState`도 "태그가 있는지"를 함수로 받아서 Catalog에 직접 묶이지 않는다.
- **상속을 쓰지 않은 이유**: 프로젝트 종류별로 동작이 다르지 않아서 상속할 이유가 없었다. 거부용 `ValidationError`만 `Error`를 상속해서, 규칙 위반(거부)과 진짜 버그를 `instanceof`로 구분했다.

## 5. 확인 사례 (`npm test`, 17개 모두 통과)

| 구분 | 입력·요청 조건 | 예상 결과 | 실제 확인 결과 |
|---|---|---|---|
| 정상 | 페이지 시작 | 4개 모두 표시 | 4개 표시 ✅ |
| 정상 | 태그 `OOP` 선택 | OOP 과제, 포트폴리오 개선 2개 | 2개 표시, OOP 버튼 선택 표시 ✅ |
| 정상 | `OOP` + `GitHub Pages` 선택 | 둘 다 가진 1개 | 포트폴리오 개선 1개 ✅ |
| 정상 | 검색어 `PYTHON` / `파이프라인` | 대소문자 무시, 설명까지 검색 → 기계학습 실습 | 1개 ✅ |
| 경계 | 검색어 `없는단어xyz` | 빈 목록 + "조건에 맞는 프로젝트가 없습니다" | 빈 목록, 전체 개수 4 유지 ✅ |
| 경계 | 검색어로 공백만 입력 | 검색어 없음으로 처리 → 4개 | 4개 ✅ |
| 잘못된 요청 | 제목 `"  "`인 프로젝트 생성 | 거부(ValidationError) | 거부 ✅ |
| 잘못된 요청 | 링크 `javascript:alert(1)` | 거부 | 거부 ✅ |
| 잘못된 요청 | 이미 있는 id `ml-practice` 추가 | 거부, 기존 항목 유지 | 거부, 4개·원래 제목 유지 ✅ |
| 잘못된 요청 | 데이터에 제목 없는 항목 섞기 | 그 항목만 빠지고 나머지 표시 | 4개 등록, 거부 사유 1건 기록 ✅ |
| 잘못된 요청 + 상태 유지 | `OOP` 선택 후 없는 태그 `Rust` 선택 | 거부, 필터는 `OOP` 그대로, 다시 그리지 않음 | `false` 반환, 상태·화면 그대로 ✅ |
| 상태 유지 | 검색+태그 적용 후 초기화 | 원래 4개로 복원 | 4개 복원, 초기화 버튼 비활성화 ✅ |
| 상태 유지 | `project.tags.push(...)`, `catalog.all().pop()` | 내부 변화 없음 | 변화 없음 ✅ |
| 확장 | 데이터에 `학생회` 태그 프로젝트 추가 | 코드 수정 없이 목록·태그·검색에 반영 | 5개 표시, `학생회` 태그 버튼 생성, 필터 동작 ✅ |

**브라우저 수동 확인**: 로컬 서버로 열어 위 정상/경계/초기화 사례를 직접 클릭해 확인했다. 없는 태그는 개발자 도구 콘솔에서 `portfolio.controller.toggleTag('Rust')`를 실행해 `false`와 경고 메시지가 나오고 화면이 그대로인 것을 확인했다.

## 6. 다른 방법과 비교

- **이점**: 새 프로젝트는 데이터 한 줄만 추가하면 된다. 잘못된 데이터가 화면에 나가기 전에 걸러진다. 화면과 로직이 분리돼 있어서 DOM 없이 테스트할 수 있다.
- **비용**: 파일이 HTML 1개에서 HTML 1개 + JS 9개로 늘었다. JavaScript가 꺼져 있으면 프로젝트 목록이 보이지 않는다(`<noscript>` 안내로 대응).
- **한계**: 카드를 브라우저에서 그리므로 검색엔진이 프로젝트 내용을 읽기에는 정적 HTML보다 불리하다. 이 점이 중요하다면 방식 2(Python 등으로 HTML을 미리 생성)가 더 맞다. 프로젝트가 수십 개 이하라서 검색은 단순 순회(`filter`)로 충분하다고 판단했다.

## 7. 실행 방법

ES 모듈을 쓰기 때문에 `index.html`을 더블클릭(`file://`)하면 동작하지 않는다. 로컬 서버로 열어야 한다.

```bash
python -m http.server 8000      # 접속: http://localhost:8000
npm test                        # 테스트 (Node 18 이상, 설치할 패키지 없음)
```

GitHub Pages에 올리면 별도 설정 없이 동작한다. 새 프로젝트는 `js/data/projects.js`에 추가한다.

## 8. 파일 구조

```
index.html                    기존 페이지 + 검색창·태그 영역·카드 영역(빈 컨테이너)
js/main.js                    객체 생성·연결 (시작점)
js/data/projects.js           프로젝트 데이터
js/models/                    Project, ProjectCatalog, FilterState, ValidationError
js/views/                     ProjectListView, FilterBarView
js/PortfolioController.js
test/portfolio.test.js        확인 사례 17개
```

참고: 외부 코드나 템플릿은 사용하지 않았다. 설계와 구현에 AI(Claude)의 도움을 받았다.
