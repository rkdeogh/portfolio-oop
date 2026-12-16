// 포트폴리오에 보여 줄 프로젝트 데이터.
// 새 프로젝트를 추가할 때는 이 배열에 객체 하나만 추가하면 된다. (HTML·다른 JS 수정 불필요)
// 필수: id(중복 불가), title, summary, tags(1개 이상) / 선택: link(http(s) 주소)
export default [
  {
    id: 'portfolio-site',
    title: '포트폴리오 웹사이트',
    summary: '지금 보고 계신 페이지입니다. HTML/CSS만으로 반응형 레이아웃을 구성하고 GitHub Pages로 배포했습니다.',
    tags: ['HTML', 'CSS', 'GitHub Pages'],
    link: 'https://rkdeogh.github.io',
  },
  {
    id: 'oop-assignment',
    title: '객체지향 프로그래밍 과제',
    summary: '클래스 설계, 상속과 다형성을 활용해 확장하기 쉬운 구조로 프로그램을 구현했습니다.',
    tags: ['Java', 'OOP'],
  },
  {
    id: 'ml-practice',
    title: '기계학습 실습',
    summary: '데이터 전처리부터 모델 학습·평가까지 기본적인 머신러닝 파이프라인을 직접 구현했습니다.',
    tags: ['Python', 'scikit-learn'],
  },
  {
    id: 'portfolio-oop',
    title: '포트폴리오 객체지향 개선',
    summary: '하드코딩된 프로젝트 카드를 데이터와 객체로 분리하고, 검색과 태그 필터를 추가했습니다.',
    tags: ['JavaScript', 'OOP', 'GitHub Pages'],
  },
];
