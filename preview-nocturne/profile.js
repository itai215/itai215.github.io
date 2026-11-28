const video = document.querySelector("video");
const motion = document.querySelector(".motion");
const preference = matchMedia("(prefers-reduced-motion: reduce)");
let enabled = !preference.matches && !navigator.connection?.saveData;

function showMotionState(playing) {
  motion.setAttribute("aria-pressed", String(playing));
  motion.querySelector("span").textContent = playing ? "вкл" : "выкл";
}

function updateVideo() {
  if (!enabled || document.hidden) {
    video.pause();
    showMotionState(false);
    return;
  }
  if (!video.hasAttribute("src")) video.src = video.dataset.src;
  video.play().catch(() => showMotionState(false));
}
video.addEventListener("playing", () => {
  video.classList.add("ready");
  showMotionState(true);
});
video.addEventListener("error", () => {
  video.classList.remove("ready");
  enabled = false;
  showMotionState(false);
});
motion.addEventListener("click", () => {
  enabled = video.paused;
  updateVideo();
});
preference.addEventListener("change", () => {
  enabled = !preference.matches;
  updateVideo();
});
document.addEventListener("visibilitychange", updateVideo);
updateVideo();

document.querySelector("audio").volume = 0.35;
document.querySelector("#copy").addEventListener("click", async () => {
  const notice = document.querySelector("#notice");
  try {
    await navigator.clipboard.writeText("_mamont1k_");
    notice.textContent = "Ник скопирован";
  } catch {
    notice.textContent = "Скопируй ник вручную: _mamont1k_";
  }
});
