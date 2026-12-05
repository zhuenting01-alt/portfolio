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
