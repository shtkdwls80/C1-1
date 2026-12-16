# 반응형 포트폴리오 웹사이트
감정평가 경험과 AI 활용을 소개하는 개인 포트폴리오입니다.

- 사용 기술: HTML, CSS, JavaScript, GitHub REST API, Google Fonts
- 배포 URL: https://YOUR_GITHUB_ID.github.io/저장소이름/

## 주요 기능
다크 모드, 햄버거 메뉴, 스크롤 진행 바, 등장 애니메이션, 숫자 카운터, 업무 사례 필터와 팝업, GitHub 저장소 목록, 문의 폼 검증

## 스크롤 효과
- 첫 화면의 도시 배경은 3겹이며, 스크롤하면 층마다 다른 속도로 움직여 원근감을 줍니다 (CSS scroll-timeline).
- 섹션은 좌우에서 번갈아 들어오고, 안의 카드와 항목은 하나씩 나타납니다.
- 섹션이 화면을 벗어났다가 다시 들어오면 효과가 다시 재생되고, 위로 스크롤하면 반대쪽에서 들어옵니다.

## 기준값
| 항목 | 값 | 이유 |
|---|---|---|
| 브레이크포인트 | 768px / 1024px | 메뉴를 가로로 펼치고 여백을 넓히는 지점 |
| 맨 위로 버튼 | 300px | 첫 화면을 어느 정도 벗어난 뒤 표시 |
| 헤더 배경 변경 | 60px | 본문과 겹치기 전에 구분 |
| 애니메이션 threshold | 0.2 | 섹션이 20% 보이면 등장 |

## 상태 → 렌더링 흐름
| 이벤트 | 상태 | 화면 갱신 |
|---|---|---|
| 테마 버튼 클릭 | state.theme | renderTheme(): data-theme, classList, localStorage 저장 |
| 햄버거 클릭 | state.menuOpen | renderMenu(): classList.toggle('active') |
| 필터 클릭 | state.filter | renderFilter() |
| API 호출 | state.status, state.repos | renderProjects() |
| 폼 입력 | 입력값 | validate(): 에러 메시지 표시/숨김 |

## GitHub API 상태
- 로딩: "로딩 중..." 표시
- 성공: fork를 filter로 제외하고 map으로 카드 생성
- 빈 상태: "표시할 프로젝트가 없습니다"
- 에러(403 등): 안내 문구와 다시 시도 버튼

fetch 응답은 await로 기다리고 try/catch로 오류를 처리합니다.

## 설계 이유
- addEventListener: HTML과 JavaScript를 분리하고 한 요소에 여러 동작을 연결할 수 있습니다.
- 이벤트 위임: 메뉴, 필터, 업무 사례는 부모 요소에 한 번만 연결했습니다.
- 중복 등록 방지: 리스너는 처음 한 번만 등록하고 렌더 함수 안에서는 등록하지 않습니다.
- state 객체: 화면을 바꾸는 값을 한곳에서 확인할 수 있습니다.
- 시맨틱 태그: header, nav, main, section, article, footer로 역할을 구분하고 aria 속성을 보탰습니다.
- Flexbox와 Grid: 메뉴처럼 한 방향 정렬은 Flexbox, 카드처럼 행과 열을 다루면 Grid를 사용합니다.
- CSS 변수: --bg(배경), --text(글자), --accent(강조)를 테마별로 바꿉니다.
- 모바일 우선: 좁은 화면을 기본으로 하고 넓은 화면의 배치를 덧붙였습니다.

## 스크린샷
![데스크톱](images/desktop.png)
![모바일](images/mobile.png)
![다크 모드](images/dark.png)
