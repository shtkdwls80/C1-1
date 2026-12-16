// ▼ 본인의 GitHub 아이디로 바꾸세요
const GITHUB_USERNAME = "YOUR_GITHUB_ID";
const TOP_BUTTON_AT = 300;
const HEADER_CHANGE_AT = 60;

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

// 화면을 바꾸는 값은 state 한곳에서 관리
const state = { theme: "dark", menuOpen: false, filter: "all", status: "loading", repos: [] };
try { state.theme = localStorage.getItem("theme") || "dark"; } catch {}

/* ---------- 렌더 함수: state를 화면에 반영 (여기서는 리스너를 등록하지 않음) ---------- */
const renderTheme = () => {
  const isDark = state.theme === "dark";
  document.documentElement.dataset.theme = state.theme;
  document.body.classList.toggle("dark", isDark);
  $("#theme-btn").textContent = isDark ? "라이트" : "다크";
};

const renderMenu = () => {
  $("#menu").classList.toggle("active", state.menuOpen);
  $(".header").classList.toggle("active", state.menuOpen);
  $("#menu-btn").setAttribute("aria-expanded", state.menuOpen);
};

const renderScroll = () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  $(".header").classList.toggle("scrolled", window.scrollY >= HEADER_CHANGE_AT);
  $("#top-btn").classList.toggle("show", window.scrollY >= TOP_BUTTON_AT);
  $("#progress").value = max > 0 ? (window.scrollY / max) * 100 : 0;
};

const renderFilter = () => {
  $$(".filter").forEach((button) => {
    button.classList.toggle("selected", button.dataset.filter === state.filter);
  });
  $$(".case").forEach((card) => {
    card.classList.toggle("hidden", state.filter !== "all" && card.dataset.category !== state.filter);
  });
};

// 외부에서 온 글자가 HTML로 실행되지 않게 바꿔 줌
const escapeHTML = (text) => {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
};

const renderProjects = () => {
  const { status, repos } = state;
  let message = "";
  if (status === "loading") message = "로딩 중...";
  if (status === "error") message = "프로젝트를 불러올 수 없습니다";
  if (status === "success" && repos.length === 0) message = "표시할 프로젝트가 없습니다";

  $("#status").textContent = message;
  $("#retry-btn").hidden = status !== "error";
  $("#project-list").innerHTML = repos.map(({ name, description, language, stargazers_count: stars, html_url: url }) => `
    <article class="card">
      <h3><a href="${url}" target="_blank" rel="noopener">${escapeHTML(name)}</a></h3>
      <p>${escapeHTML(description || "설명이 없습니다.")}</p>
      <p>${escapeHTML(language || "기타")}, ★ ${stars}</p>
    </article>`).join("");
};

/* ---------- GitHub API ---------- */
const loadProjects = async () => {
  Object.assign(state, { status: "loading", repos: [] });
  renderProjects();
  try {
    const response = await fetch(`https://api.github.com/users/${GITHUB_USERNAME}/repos?sort=updated&per_page=9`);
    if (!response.ok) throw new Error(`HTTP ${response.status}`); // 403, 404 포함
    const data = await response.json();
    Object.assign(state, { status: "success", repos: data.filter(({ fork }) => !fork) });
  } catch (error) {
    console.error(error);
    state.status = "error";
  }
  renderProjects();
};

/* ---------- 이벤트: 처음에 한 번만 등록 ---------- */
$("#theme-btn").addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", state.theme); } catch {}
  renderTheme();
});

$("#menu-btn").addEventListener("click", () => {
  state.menuOpen = !state.menuOpen;
  renderMenu();
});

// 이벤트 위임: 부모에 한 번만 연결
$("#menu").addEventListener("click", (event) => {
  if (!event.target.closest("a")) return;
  state.menuOpen = false;
  renderMenu();
});

$(".filters").addEventListener("click", (event) => {
  const button = event.target.closest(".filter");
  if (!button) return;
  state.filter = button.dataset.filter;
  renderFilter();
});

const modal = $("#modal");
$("#projects").addEventListener("click", (event) => {
  const card = event.target.closest(".case");
  if (!card) return;
  $("#modal-title").textContent = card.textContent;
  $("#modal-body").textContent = card.dataset.body;
  modal.showModal();
});
$("#modal-close").addEventListener("click", () => modal.close());

// 마우스 위치에 따른 카드 회전 (터치 제외)
const resetTilt = () => $$(".card").forEach((card) => card.classList.remove("tilt-left", "tilt-right"));
$("#projects").addEventListener("pointermove", (event) => {
  resetTilt();
  const card = event.target.closest(".card");
  if (!card || event.pointerType !== "mouse") return;
  const { left, width } = card.getBoundingClientRect();
  card.classList.add(event.clientX < left + width / 2 ? "tilt-left" : "tilt-right");
});
$("#projects").addEventListener("pointerleave", resetTilt);

window.addEventListener("scroll", renderScroll);
$("#top-btn").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
$("#retry-btn").addEventListener("click", loadProjects);

/* ---------- 폼 검증 ---------- */
const fields = $$("#contact-form input, #contact-form textarea");
const validate = (field) => {
  const value = field.value.trim();
  let error = "";
  if (!value) error = "필수 입력 항목입니다.";
  else if (field.id === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
    error = "이메일 형식이 올바르지 않습니다. 예: name@example.com";
  }
  $(`#${field.id}-error`).textContent = error;
  field.classList.toggle("invalid", Boolean(error));
  return !error;
};
fields.forEach((field) => {
  field.addEventListener("input", () => {
    validate(field);
    $("#form-result").textContent = "";
  });
});
$("#contact-form").addEventListener("submit", (event) => {
  event.preventDefault();
  if ([...fields].map(validate).includes(false)) return;
  event.target.reset();
  $("#form-result").textContent = "입력이 확인되었습니다. 감사합니다! (연습용 폼이라 실제 전송은 되지 않습니다.)";
});

/* ---------- 스크롤 등장 애니메이션, 숫자 카운터 ---------- */
// 스크롤 방향 기억: 올라갈 때는 효과를 반대로 보여 줌
let lastY = window.scrollY;
let goingUp = false;
window.addEventListener("scroll", () => {
  goingUp = window.scrollY < lastY;
  lastY = window.scrollY;
});

// 화면에 들어오면 visible 추가, 벗어나면 제거 → 오갈 때마다 다시 재생
const observer = new IntersectionObserver((entries) => {
  entries.forEach(({ intersectionRatio, intersectionRect, target }) => {
    const isShown = intersectionRatio >= 0.2 || intersectionRect.height >= window.innerHeight * 0.9;
    if (isShown === target.classList.contains("visible")) return;
    if (isShown) {
      target.classList.add("reset");           // 시작 위치를 즉시 맞춤
      target.classList.toggle("up", goingUp);  // 올라가는 중이면 반대쪽에서 등장
      void target.offsetWidth;
      target.classList.remove("reset");
    }
    target.classList.toggle("visible", isShown);
  });
}, { threshold: [0, 0.2, 0.5] });
$$(".reveal").forEach((el) => observer.observe(el));

$$("[data-count]").forEach((el) => {
  const goal = Number(el.dataset.count);
  let current = 0;
  el.textContent = current;
  const timer = setInterval(() => {
    current += 1;
    el.textContent = current;
    if (current >= goal) clearInterval(timer);
  }, 1200 / goal);
});

/* ---------- 시작 ---------- */
$("#github-link").href = `https://github.com/${GITHUB_USERNAME}`;
renderTheme();
renderScroll();
loadProjects();
