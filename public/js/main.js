import { CONFIG } from "./config.js";
import { getHealth, sendMessage } from "./api.js";
import { appendDictation, initDocumentMode, showDocumentView, showInterim, showNotice } from "./documentMode.js";
import { initModeMenu } from "./modeMenu.js";
import { createDictation, createRecognizer } from "./speech.js";
import { setSpeechRate, speak, stopSpeaking } from "./tts.js";
import { initThemeRegulator } from "./theme.js";
import { initVoiceMenu } from "./voiceMenu.js";
import { initVolumeControl } from "./volumeMenu.js";
import {
  addMessage,
  clearMessages,
  hideTyping,
  setEmptyText,
  setModelInfo,
  setState,
  showTyping,
  useDictationStatus,
} from "./ui.js";

// App state: idle -> listening -> thinking -> speaking -> idle
let state = "idle";
let history = []; // [{ role: "user" | "assistant", text }]
let chatId = 0; // goes up on "New chat" or a mode switch, so late replies are dropped
let currentMode = null; // one of MODES from modes.js

function isDocumentationMode() {
  return currentMode !== null && currentMode.name === "documentation";
}

function changeState(newState) {
  state = newState;
  setState(newState, recognizer !== null);
}

async function handleUserText(text) {
  // Only one question at a time: ignore anything sent while waiting for a reply
  if (state === "thinking") return;

  addMessage("user", text);
  changeState("thinking");
  showTyping();
  const askedInChat = chatId;

  try {
    const { reply, sources } = await sendMessage(text, history, currentMode.name);
    if (askedInChat !== chatId) return;
    hideTyping();

    history.push({ role: "user", text });
    history.push({ role: "assistant", text: reply });
    if (history.length > CONFIG.MAX_HISTORY_ITEMS) {
      history = history.slice(-CONFIG.MAX_HISTORY_ITEMS);
    }

    addMessage("assistant", reply, sources);
    changeState("speaking");
    speak(reply, () => {
      if (state === "speaking") changeState("idle");
    });
  } catch (error) {
    if (askedInChat !== chatId) return;
    hideTyping();
    addMessage("error", error.message);
    changeState("idle");
  }
}

// ---- Voice input: one question at a time (chat modes) ----
const recognizer = createRecognizer({
  onResult: (text) => {
    if (isDocumentationMode()) return; // user switched modes while we were listening
    handleUserText(text);
  },
  onEnd: () => {
    if (state === "listening") changeState("idle");
  },
  onError: (error) => {
    if (error !== "no-speech" && error !== "aborted") {
      addMessage("error", `Microphone error: ${error}`);
    }
    changeState("idle");
  },
});

// ---- Voice input: non-stop dictation (Documentation mode) ----
const dictation = createDictation({
  onFinalText: (text) => appendDictation(text),
  onInterimText: (text) => showInterim(text),
  onStop: () => {
    if (state === "listening") changeState("idle");
  },
  onError: (error) => {
    showNotice(`Microphone error: ${error}`, true); // the chat is hidden in this mode
    changeState("idle");
  },
});

function stopListening() {
  if (recognizer) recognizer.stop();
  if (dictation) dictation.stop();
}

const micButton = document.getElementById("micButton");

if (recognizer) {
  micButton.addEventListener("click", () => {
    if (state === "listening") {
      stopListening();
      return;
    }
    if (state === "speaking") {
      stopSpeaking();
    }
    changeState("listening");
    if (isDocumentationMode()) {
      dictation.start();
    } else {
      recognizer.start();
    }
  });
}

// ---- Text input (fallback) ----
const textForm = document.getElementById("textForm");
const textInput = document.getElementById("textInput");

textForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const text = textInput.value.trim();
  if (!text || state === "thinking") return;

  stopSpeaking();
  textInput.value = "";
  handleUserText(text);
});

// ---- New chat ----
document.getElementById("clearButton").addEventListener("click", () => {
  if (state === "listening") stopListening();
  stopSpeaking();
  chatId += 1;
  history = [];
  clearMessages();
  changeState("idle");
});

// ---- Modes ----
function switchMode(mode) {
  const isFirstLoad = currentMode === null;

  // Stop whatever the old mode was doing
  if (state === "listening") stopListening();
  stopSpeaking();
  if (state === "thinking" && !isDocumentationMode()) {
    chatId += 1; // the old mode's reply is no longer wanted
    hideTyping();
  }

  currentMode = mode;
  const isDocumentation = mode.name === "documentation";
  useDictationStatus(isDocumentation);
  showDocumentView(isDocumentation);

  if (!isDocumentation) {
    setEmptyText(mode.emptyTitle, mode.emptySub);
    if (!isFirstLoad && history.length > 0) {
      addMessage("divider", `Switched to ${mode.label} mode`);
    }
  }
  changeState("idle");
}

initDocumentMode({
  onBusyChange: (busy) => {
    if (busy) {
      changeState("thinking");
    } else if (state === "thinking") {
      changeState("idle");
    }
  },
});

// ---- Voice speed ----
const speedSlider = document.getElementById("speedSlider");
const speedValue = document.getElementById("speedValue");

function applySpeed(rate) {
  speedSlider.value = rate;
  speedValue.textContent = `${Number(rate).toFixed(1)}x`;
  setSpeechRate(Number(rate));
}

speedSlider.addEventListener("input", () => {
  applySpeed(speedSlider.value);
  localStorage.setItem("speechRate", speedSlider.value);
});
applySpeed(localStorage.getItem("speechRate") || CONFIG.SPEECH_RATE);

// ---- Model info in the sidebar ----
getHealth()
  .then((health) => {
    const knowledge = health.rag_enabled && health.knowledge_chunks > 0 ? ` · ${health.knowledge_chunks} notes` : "";
    setModelInfo(health.model + knowledge, true);
  })
  .catch(() => setModelInfo("Server offline", false));

// ---- Voice choice: the sample cuts off any reply being spoken ----
initVoiceMenu(() => {
  if (state === "speaking") changeState("idle");
});

// ---- Volume: muting stops a reply that is being spoken ----
initVolumeControl(() => {
  if (state === "speaking") changeState("idle");
});

initThemeRegulator();
initModeMenu(switchMode); // also sets the starting state
