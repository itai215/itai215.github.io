const video = document.querySelector("video");
const motionPreference = matchMedia("(prefers-reduced-motion: reduce)");
function syncVideo() {
  if (motionPreference.matches || navigator.connection?.saveData || document.hidden) {
    video.pause();
    if (motionPreference.matches) video.classList.remove("ready");
    return;
  }
  if (!video.hasAttribute("src")) video.src = video.dataset.src;
  video.play().catch(() => {});
}
video.addEventListener("playing", () => video.classList.add("ready"));
video.addEventListener("error", () => video.classList.remove("ready"));
document.addEventListener("visibilitychange", syncVideo);
motionPreference.addEventListener("change", syncVideo);
document.addEventListener("click", () => {
  if (video.paused) syncVideo();
}, { once: true, capture: true });
syncVideo();

const audio = document.querySelector("audio");
const soundButton = document.querySelector("#sound");
const soundLabel = document.querySelector("#sound-label");
const audioStatus = document.querySelector("#audio-status");
const gesture = new AbortController();
audio.volume = 0.35;

function playSound() {
  audioStatus.textContent = "";
  return audio.play().catch(error => {
    if (error.name !== "NotAllowedError" && error.name !== "AbortError") {
      audioStatus.textContent = "Не удалось загрузить саундтрек.";
    }
  });
}
function syncSound() {
  const playing = !audio.paused;
  soundButton.classList.toggle("playing", playing);
  soundLabel.textContent = playing ? "Выключить звук" : "Включить звук";
}
audio.addEventListener("playing", () => {
  gesture.abort();
  syncSound();
});
audio.addEventListener("pause", syncSound);
soundButton.addEventListener("click", () => {
  gesture.abort();
  if (audio.paused) playSound();
  else audio.pause();
});
// The first ordinary tap also unlocks sound when autoplay is restricted.
document.addEventListener("click", event => {
  if (event.isTrusted && !event.target.closest("#sound")) playSound();
}, {capture:true, signal:gesture.signal});
playSound();

const copyButton = document.querySelector("#copy");
const handle = document.querySelector("#handle");
const notice = document.querySelector("#notice");
let feedbackTimer;

copyButton.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(handle.textContent);
    copyButton.setAttribute("data-copied", "");
    notice.textContent = "Ник скопирован";
  } catch {
    copyButton.removeAttribute("data-copied");
    notice.textContent = "Скопируй вручную: " + handle.textContent;
  }
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    copyButton.removeAttribute("data-copied");
    notice.textContent = "";
  }, 2500);
});
