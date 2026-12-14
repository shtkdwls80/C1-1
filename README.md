# 노상진 반응형 포트폴리오

순수 HTML, CSS, JavaScript로 제작한 반응형 개인 포트폴리오입니다. 공개 GitHub 저장소를 GitHub API로 불러오며, 테마 전환·모바일 메뉴·스크롤 인터랙션·문의 폼 유효성 검사를 포함합니다.

## 1. 실행 방법

1. ZIP 압축을 해제하고 폴더를 VS Code로 엽니다.
2. `js/script.js` 상단의 `GITHUB_USERNAME`은 `shtkdwls80`으로 설정되어 있습니다.
3. `index.html`을 Live Server로 실행합니다.
4. About의 프로필 이미지(About 섹션의 빈 프로필 사진 영역), 연락처 이메일(`hello@example.com`)을 실제 정보로 교체합니다.

## 2. 폴더 구조

```text
no-sangjin-portfolio/
├── index.html
├── css/
│   └── style.css
├── js/
│   └── script.js
├── images/
│   └── profile.svg
└── README.md
```

## 3. 사용 기술

- HTML5 시맨틱 태그: `header`, `nav`, `main`, `section`, `article`, `footer`
- CSS3: CSS 변수, Flexbox, Grid, 모바일 퍼스트 미디어 쿼리
- JavaScript ES6+: `const`, `let`, 화살표 함수, 구조분해 할당, 템플릿 리터럴, `map`, `filter`, `forEach`
- DOM: `querySelector`, `querySelectorAll`, `addEventListener`, `classList`, `textContent`, `innerHTML`
- 비동기 처리: `fetch`, `async/await`, `try/catch`
- 외부 API: GitHub REST API

## 4. 주요 동작 기준

| 기능 | 기준 및 구현 |
|---|---|
| 네비게이션 배경 변경 | 스크롤 Y값 60px 이상 |
| 맨 위로 버튼 | 스크롤 Y값 300px 이상에서 표시 |
| 스크롤 등장 애니메이션 | Intersection Observer `threshold: 0.2` |
| Projects 로딩 | GitHub API 요청 중 로딩 UI |
| Projects 에러 | HTTP 오류, 네트워크 오류, 미설정 아이디에서 재시도 UI |
| Projects 빈 상태 | 표시 가능한 공개 저장소가 없을 때 빈 상태 UI |
| 다크 모드 | `localStorage`의 `portfolio-theme` 키에 저장 |
| 폼 유효성 | 이름·이메일·메시지 필수, 이메일 정규식 검사 |

## 5. 상태 → 렌더링 흐름

1. **테마:** 토글 클릭 → `state.theme` 변경 → `renderTheme()` → `data-theme` 변경 및 localStorage 저장
2. **GitHub API:** API 호출 → `projectStatus`가 loading/success/error로 변경 → `renderProjects()`가 상태별 UI 출력
3. **문의 폼:** 입력 이벤트 → `validateField()` → 에러 메시지와 `invalid` 클래스 갱신
4. **모바일 메뉴:** 햄버거 클릭 → 메뉴 열림 여부 변경 → `classList.toggle('active')`로 화면 갱신

## 6. GitHub Pages 배포

1. GitHub에서 새 공개 저장소를 만듭니다. 예: `my-portfolio`
2. 이 폴더 안의 파일을 저장소 최상위(root)에 업로드하거나 Git으로 push합니다.
3. GitHub 저장소의 **Settings → Pages**로 이동합니다.
4. **Build and deployment → Deploy from a branch**를 선택합니다.
5. Branch는 `main`, Folder는 `/ (root)`를 선택하고 Save를 누릅니다.
6. 배포가 완료되면 `https://본인아이디.github.io/my-portfolio/` 형식의 주소로 접속합니다.
7. 배포 URL에서 모바일 메뉴, 다크 모드, GitHub 저장소 표시, 폼 검증을 확인합니다.

> 이 과제 프로젝트는 사용자의 GitHub 계정에 직접 접근하거나 저장소를 생성·배포하지 않습니다. 실제 GitHub 저장소 URL과 Pages URL은 위 절차로 배포한 뒤 이 README에 추가하세요.

## 7. 제출 전 체크리스트

- [ ] `GITHUB_USERNAME`을 실제 GitHub 아이디로 변경
- [ ] 빈 프로필 사진 영역에 본인 사진 추가 및 대체 텍스트 수정
- [ ] 이메일 주소 및 소셜 링크 수정
- [ ] GitHub Pages 배포 URL 기재
- [ ] 데스크톱 / 모바일 / 다크 모드 스크린샷 추가
- [ ] 배포된 주소에서 기능 테스트

## 8. 스크린샷

배포 후 아래 파일을 캡처해 `screenshots/` 폴더에 넣고 이 문서에 연결하세요.

- `screenshots/desktop.png`
- `screenshots/mobile.png`
- `screenshots/dark-mode.png`

## 9. 학습 포인트

- **시맨틱 태그:** 콘텐츠의 역할을 명확히 해 접근성과 검색엔진 이해도를 높입니다.
- **Flexbox vs Grid:** 한 방향 정렬과 간격 조정에는 Flexbox, 행과 열을 함께 다루는 카드 레이아웃에는 Grid를 사용했습니다.
- **이벤트 흐름:** `querySelector`로 요소를 찾고 `addEventListener`로 이벤트를 연결한 뒤, 상태를 변경하고 렌더 함수로 DOM을 갱신합니다.
- **비동기 처리:** `fetch` 요청을 `await`로 기다리고 `try/catch`로 오류를 처리합니다. 요청 중·성공·실패·빈 결과를 각각 별도 UI로 표현합니다.

## 10. 유의사항

- GitHub API 비인증 요청은 시간당 요청 횟수 제한이 있습니다. 짧은 시간 내 반복 새로고침을 피하세요.
- 문의 폼은 현재 프런트엔드 유효성 검사와 성공 UI만 구현되어 있습니다. 실제 이메일 전송을 위해서는 Formspree 또는 EmailJS 연동이 필요합니다.
- 실제 이력·프로젝트·기술 숙련도는 본인의 사실에 맞게 수정하세요.
