const projects = [...document.querySelectorAll(".project")];

function showLinkedProject() {
  const project = projects.find((item) => "#" + item.id === window.location.hash);
  if (project) project.open = true;
}

window.addEventListener("hashchange", showLinkedProject);
showLinkedProject();

const videoDialog = document.querySelector(".video-dialog");
const videoPlayer = document.querySelector("#portfolio-player");
const videoError = document.querySelector(".video-error");
let lastVideoButton;

document.querySelectorAll(".video-open").forEach((button) => {
  button.addEventListener("click", () => {
    lastVideoButton = button;
    document.querySelector("#player-title").textContent = button.dataset.title;
    document.querySelector(".video-file-link").href = button.dataset.video;
    videoError.hidden = true;
    videoPlayer.src = button.dataset.video;
    videoDialog.showModal();
    videoPlayer.play().catch(() => {
      // Native playback controls allow retrying when the browser defers playback.
    });
  });
});

document.querySelector(".video-close").addEventListener("click", () => {
  videoDialog.close();
});

videoDialog.addEventListener("close", () => {
  videoPlayer.pause();
  videoPlayer.removeAttribute("src");
  videoPlayer.load();
  videoError.hidden = true;
  lastVideoButton?.focus();
});

videoPlayer.addEventListener("error", () => {
  if (videoPlayer.hasAttribute("src")) videoError.hidden = false;
});

const topbar = document.querySelector(".topbar");
const menuToggle = document.querySelector(".menu-toggle");
const directory = document.querySelector(".directory");
menuToggle.hidden = false;

function setMenu(open) {
  directory.hidden = !open;
  menuToggle.setAttribute("aria-expanded", String(open));
  menuToggle.setAttribute("aria-label", open ? "关闭菜单" : "打开菜单");
}

menuToggle.addEventListener("click", () => setMenu(directory.hidden));
document.addEventListener("click", (event) => {
  if (!directory.hidden && !menuToggle.contains(event.target) &&
      (!directory.contains(event.target) || event.target.closest("a"))) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !directory.hidden) {
    setMenu(false);
    menuToggle.focus();
  }
});
topbar.addEventListener("focusout", (event) => {
  if (!directory.hidden && event.relatedTarget && !topbar.contains(event.relatedTarget)) setMenu(false);
});

const navLinks = [...document.querySelectorAll(".main-nav a, .nav-contact")];
const sections = navLinks.map((a) => document.querySelector(a.hash));
let activeSection;
function updateNavigation() {
  topbar.classList.toggle("scrolled", window.scrollY > 18);
  const atEnd = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
  let current = 0;
  sections.forEach((section, i) => {
    if (atEnd || section.getBoundingClientRect().top < window.innerHeight * 0.36) current = i;
  });
  if (activeSection === current) return;
  navLinks.forEach((a) => a.removeAttribute("aria-current"));
  navLinks[current].setAttribute("aria-current", "location");
  activeSection = current;
}
window.addEventListener("scroll", updateNavigation, { passive: true });
window.addEventListener("resize", updateNavigation);
updateNavigation();

const controls = document.querySelector(".slide-controls");
const projectLink = document.querySelector(".slide-link");
const counter = document.querySelector(".counter");
let slide = 0;

function renderSlide() {
  const item = projects[slide];
  projectLink.href = "#" + item.id;
  projectLink.querySelector("span").textContent = item.dataset.shortTitle;
  counter.querySelector("b").textContent = String(slide + 1).padStart(2, "0");
  counter.lastChild.textContent = String(projects.length).padStart(2, "0");
  counter.style.setProperty("--progress", ((slide + 1) / projects.length) * 100 + "%");
}
controls.hidden = projects.length <= 1;
controls.querySelectorAll("button").forEach((button, i) => {
  button.addEventListener("click", () => {
    slide = (slide + (i ? 1 : -1) + projects.length) % projects.length;
    renderSlide();
  });
});
projectLink.addEventListener("click", () => { projects[slide].open = true; });
renderSlide();

async function copyContact(value) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(value.textContent);
      return true;
    } catch {
      // Embedded browsers may only allow copying a real selection.
    }
  }
  const selection = window.getSelection();
  if (!selection) return false;
  selection.selectAllChildren(value);
  try {
    if (!document.execCommand("copy")) return false;
    selection.removeAllRanges();
    return true;
  } catch {
    return false;
  }
}

let copyTimer;
let activeStatus;
document.querySelectorAll(".contact-chip").forEach(button => {
  const value = button.querySelector(".contact-value");
  const status = button.nextElementSibling;
  const label = button.dataset.contact;
  button.title = "复制" + label;
  button.setAttribute("aria-label", button.title + " " + value.textContent);
  button.addEventListener("click", async () => {
    clearTimeout(copyTimer);
    if (activeStatus) activeStatus.textContent = "";
    activeStatus = status;
    const copied = await copyContact(value);
    if (activeStatus !== status) return;
    status.textContent = copied ? label + "已复制" : "请手动复制" + label;
    copyTimer = setTimeout(() => { status.textContent = ""; }, copied ? 1800 : 4500);
  });
});
