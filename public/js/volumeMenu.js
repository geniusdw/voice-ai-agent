import { setVolume, stopSpeaking } from "./tts.js";

const control = document.getElementById("volumeControl");
const muteButton = document.getElementById("muteButton");
const slider = document.getElementById("volumeSlider");
const valueText = document.getElementById("volumeValue");

let volume = Number(localStorage.getItem("volume") ?? 1);
let volumeBeforeMute = volume > 0 ? volume : 1;

function levelName(value) {
  if (value === 0) return "muted";
  if (value < 0.5) return "low";
  return "high";
}

function apply(value) {
  volume = value;
  setVolume(value);
  slider.value = value;
  valueText.textContent = `${Math.round(value * 100)}%`;
  control.dataset.level = levelName(value);
  muteButton.setAttribute("aria-label", value === 0 ? "Unmute" : "Mute");
  localStorage.setItem("volume", String(value));
}

// onMuted runs when the voice is switched off, so the app can stop a reply being spoken
export function initVolumeControl(onMuted) {
  apply(volume);

  slider.addEventListener("input", () => {
    const value = Number(slider.value);
    if (value > 0) volumeBeforeMute = value;
    apply(value);
    if (value === 0) {
      stopSpeaking();
      onMuted();
    }
  });

  muteButton.addEventListener("click", () => {
    if (volume > 0) {
      volumeBeforeMute = volume;
      apply(0);
      stopSpeaking();
      onMuted();
    } else {
      apply(volumeBeforeMute);
    }
  });
}
