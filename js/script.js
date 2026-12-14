// 개인 GitHub 아이디를 입력하세요. 예: const GITHUB_USERNAME = "octocat";
const GITHUB_USERNAME = "shtkdwls80";

const state = {
  theme: localStorage.getItem("portfolio-theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
  projects: [],
  projectStatus: "loading"
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => document.querySelectorAll(selector);

const themeToggle = $("#themeToggle");
const menuToggle = $("#menuToggle");
const navLinks = $("#navLinks");
const projectsGrid = $("#projectsGrid");
const projectCount = $("#projectCount");
const backToTop = $("#backToTop");
const siteHeader = $(".site-header");

const renderTheme = () => {
  document.documentElement.dataset.theme = state.theme;
  themeToggle.setAttribute("aria-label", state.theme === "dark" ? "라이트 모드로 전환" : "다크 모드로 전환");
  localStorage.setItem("portfolio-theme", state.theme);
};

const renderMenu = (isOpen) => {
  navLinks.classList.toggle("active", isOpen);
  menuToggle.classList.toggle("active", isOpen);
  menuToggle.setAttribute("aria-expanded", String(isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "메뉴 닫기" : "메뉴 열기");
};

themeToggle.addEventListener("click", () => {
  state.theme = state.theme === "dark" ? "light" : "dark";
  renderTheme();
});

menuToggle.addEventListener("click", () => {
  renderMenu(!navLinks.classList.contains("active"));
});

$$(".nav-links a").forEach((link) => {
  link.addEventListener("click", () => renderMenu(false));
});

document.addEventListener("click", (event) => {
  if (!navLinks.contains(event.target) && !menuToggle.contains(event.target)) renderMenu(false);
});

const renderScrollState = () => {
  const scrollY = window.scrollY;
  siteHeader.classList.toggle("scrolled", scrollY >= 60);
  backToTop.classList.toggle("visible", scrollY >= 300);
};
window.addEventListener("scroll", renderScrollState, { passive: true });
renderScrollState();

backToTop.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

const observer = new IntersectionObserver((entries, currentObserver) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("is-visible");
      currentObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.2 });
$$(".reveal").forEach((element) => observer.observe(element));

const renderProjects = () => {
  projectsGrid.setAttribute("aria-busy", state.projectStatus === "loading" ? "true" : "false");

  if (state.projectStatus === "loading") {
    projectsGrid.innerHTML = '<div class="loading-state"><span class="spinner"></span><p>프로젝트를 불러오는 중입니다...</p></div>';
    projectCount.textContent = "불러오는 중";
    return;
  }

  if (state.projectStatus === "error") {
    projectsGrid.innerHTML = '<div class="error-state"><strong>프로젝트를 불러올 수 없습니다.</strong><p>GitHub 아이디와 네트워크 상태를 확인한 뒤 다시 시도해 주세요.</p><button class="retry-button" id="retryProjects" type="button">다시 시도</button></div>';
    projectCount.textContent = "불러오기 실패";
    $("#retryProjects").addEventListener("click", loadProjects);
    return;
  }

  if (state.projects.length === 0) {
    projectsGrid.innerHTML = '<div class="empty-state"><strong>표시할 프로젝트가 없습니다.</strong><p>GitHub에 공개 저장소를 추가하면 이곳에 표시됩니다.</p></div>';
    projectCount.textContent = "저장소 0개";
    return;
  }

  const projectCards = state.projects
    .filter(({ fork }) => !fork)
    .map(({ name, description, html_url, stargazers_count, language, visibility }) => `
      <article class="project-card">
        <div class="project-top"><span class="repo-icon" aria-hidden="true">⌘</span><span class="repo-visibility">${visibility === "public" ? "PUBLIC" : "REPOSITORY"}</span></div>
        <h3>${escapeHTML(name)}</h3>
        <p>${escapeHTML(description || "저장소 설명이 등록되지 않았습니다.")}</p>
        <div class="project-meta">
          <span>${language ? `<i class="language-dot"></i>${escapeHTML(language)}` : "언어 미지정"}</span>
          <span>★ ${stargazers_count}</span>
          <a class="repo-link" href="${html_url}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHTML(name)} 저장소 열기">보기 ↗</a>
        </div>
      </article>`).join("");

  projectsGrid.innerHTML = projectCards || '<div class="empty-state"><strong>표시할 프로젝트가 없습니다.</strong><p>포크한 저장소 외에 공개 저장소를 추가해 주세요.</p></div>';
  projectCount.textContent = `공개 저장소 ${state.projects.length}개`;
};

const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
}[character]));

const loadProjects = async () => {
  if (!GITHUB_USERNAME || GITHUB_USERNAME === "YOUR_GITHUB_USERNAME") {
    state.projectStatus = "error";
    renderProjects();
    return;
  }

  state.projectStatus = "loading";
  renderProjects();

  try {
    const response = await fetch(`https://api.github.com/users/${encodeURIComponent(GITHUB_USERNAME)}/repos?sort=updated&per_page=100`);
    if (!response.ok) throw new Error(`GitHub API error: ${response.status}`);
    const repositories = await response.json();
    state.projects = repositories
      .filter((repo) => !repo.archived)
      .sort((a, b) => new Date(b.updated_at) - new Date(a.updated_at));
    state.projectStatus = "success";
    renderProjects();
  } catch (error) {
    console.error(error);
    state.projectStatus = "error";
    renderProjects();
  }
};

const form = $("#contactForm");
const formFields = {
  name: { input: $("#name"), error: $("#nameError"), message: "이름을 입력해 주세요." },
  email: { input: $("#email"), error: $("#emailError"), message: "올바른 이메일 주소를 입력해 주세요." },
  message: { input: $("#message"), error: $("#messageError"), message: "메시지를 입력해 주세요." }
};
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateField = (fieldName) => {
  const field = formFields[fieldName];
  const value = field.input.value.trim();
  let errorMessage = "";

  if (!value) errorMessage = fieldName === "email" ? "이메일을 입력해 주세요." : field.message;
  else if (fieldName === "email" && !emailPattern.test(value)) errorMessage = field.message;

  field.error.textContent = errorMessage;
  field.input.classList.toggle("invalid", Boolean(errorMessage));
  field.input.setAttribute("aria-invalid", String(Boolean(errorMessage)));
  return !errorMessage;
};

Object.entries(formFields).forEach(([fieldName, field]) => {
  field.input.addEventListener("input", () => {
    validateField(fieldName);
    $("#formFeedback").textContent = "";
  });
});

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const validity = Object.keys(formFields).map(validateField);
  if (validity.every(Boolean)) {
    $("#formFeedback").textContent = "입력이 확인되었습니다. 실제 이메일 전송 기능은 아직 연결되지 않았습니다.";
    form.reset();
    Object.values(formFields).forEach(({ input, error }) => {
      error.textContent = "";
      input.classList.remove("invalid");
      input.setAttribute("aria-invalid", "false");
    });
  } else {
    $("#formFeedback").textContent = "입력 내용을 확인해 주세요.";
  }
});

const currentYear = new Date().getFullYear();
$("#year").textContent = currentYear;

if (GITHUB_USERNAME !== "YOUR_GITHUB_USERNAME") {
  $("#githubProfileLink").href = `https://github.com/${GITHUB_USERNAME}`;
  $("#footerGithub").href = `https://github.com/${GITHUB_USERNAME}`;
}

renderTheme();
loadProjects();
