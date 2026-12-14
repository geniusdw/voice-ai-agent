import { getCurrentVoiceUri, getVoices, initVoices, setVoice, speak, voiceLabel } from "./tts.js";

const SAMPLE_TEXT = "Hi! This is how I sound.";

const toggleButtons = document.querySelectorAll("[data-gender]");
const voiceSelect = document.getElementById("voiceSelect");
const voiceHint = document.getElementById("voiceHint");

let gender = localStorage.getItem("voiceGender") || "female";
let voiceUri = localStorage.getItem("voiceUri"); // null = automatic

function isNatural(voice) {
  const name = voice.name.toLowerCase();
  return name.includes("natural") || name.includes("neural") || name.includes("google");
}

function render() {
  toggleButtons.forEach((button) => {
    const isActive = button.dataset.gender === gender;
    button.classList.toggle("active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  const voices = getVoices(gender);
  voiceSelect.innerHTML = "";

  if (voices.length === 0) {
    voiceSelect.add(new Option("Browser default voice", ""));
    voiceSelect.disabled = true;
    voiceHint.hidden = true;
    return;
  }

  voiceSelect.disabled = false;
  voices.forEach((voice) => voiceSelect.add(new Option(voiceLabel(voice), voice.voiceURI)));
  voiceSelect.value = getCurrentVoiceUri();
  voiceHint.hidden = voices.some(isNatural);
}

// onVoiceChange runs before the sample plays, so the app can stop whatever it was saying
export function initVoiceMenu(onVoiceChange) {
  setVoice(gender, voiceUri);

  toggleButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.gender === gender) return;
      gender = button.dataset.gender;
      voiceUri = null;
      localStorage.setItem("voiceGender", gender);
      localStorage.removeItem("voiceUri");
      setVoice(gender, null);
      render();
      onVoiceChange();
      speak(SAMPLE_TEXT, () => {});
    });
  });

  voiceSelect.addEventListener("change", () => {
    voiceUri = voiceSelect.value;
    localStorage.setItem("voiceUri", voiceUri);
    setVoice(gender, voiceUri);
    onVoiceChange();
    speak(SAMPLE_TEXT, () => {});
  });

  initVoices(render);
}
