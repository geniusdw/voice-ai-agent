const chatBox = document.getElementById("chat");
const emptyState = document.getElementById("emptyState");
const statusText = document.getElementById("status");
const micButton = document.getElementById("micButton");
const modelInfo = document.getElementById("modelInfo");

const emptyTitle = document.getElementById("emptyTitle");
const emptySub = document.getElementById("emptySub");

const DEFAULT_STATUS = {
  idle: "Tap the mic and start talking",
  listening: "Listening...",
  thinking: "Thinking...",
  speaking: "Speaking... tap to interrupt",
};

// Documentation mode uses different words for the same states
const DICTATION_STATUS = {
  idle: "Tap the mic and start dictating",
  listening: "Writing down what you say... tap to stop",
  thinking: "Tidying up your document...",
  speaking: "",
};

let statusMessages = DEFAULT_STATUS;

export function useDictationStatus(isDictation) {
  statusMessages = isDictation ? DICTATION_STATUS : DEFAULT_STATUS;
}

export function setEmptyText(title, sub) {
  emptyTitle.textContent = title;
  emptySub.textContent = sub;
}

const NO_VOICE_MESSAGE = "Voice input needs Chrome or Edge. You can still type below.";

let typingBubble = null;

// role: "user" | "assistant" | "error" | "divider". textContent keeps user/LLM text from being run as HTML.
export function addMessage(role, text, sources = []) {
  emptyState.hidden = true;
  const bubble = document.createElement("div");
  bubble.className = `message ${role}`;
  bubble.textContent = text;

  if (sources.length > 0) {
    const sourceLine = document.createElement("div");
    sourceLine.className = "sources";
    sourceLine.textContent = `Sources: ${sources.join(", ")}`;
    bubble.appendChild(sourceLine);
  }

  chatBox.appendChild(bubble);
  chatBox.scrollTop = chatBox.scrollHeight;
}

export function showTyping() {
  hideTyping();
  typingBubble = document.createElement("div");
  typingBubble.className = "message assistant typing";
  typingBubble.setAttribute("aria-label", "Assistant is typing");
  typingBubble.innerHTML = "<span></span><span></span><span></span>";
  chatBox.appendChild(typingBubble);
  chatBox.scrollTop = chatBox.scrollHeight;
}

export function hideTyping() {
  if (typingBubble) {
    typingBubble.remove();
    typingBubble = null;
  }
}

export function clearMessages() {
  hideTyping();
  chatBox.querySelectorAll(".message").forEach((bubble) => bubble.remove());
  emptyState.hidden = false;
}

export function setState(state, voiceSupported) {
  document.body.className = `state-${state}`;
  micButton.disabled = !voiceSupported || state === "thinking";

  if (!voiceSupported && state === "idle") {
    statusText.textContent = NO_VOICE_MESSAGE;
  } else {
    statusText.textContent = statusMessages[state];
  }
}

export function setModelInfo(text, online) {
  modelInfo.textContent = text;
  modelInfo.title = text;
  modelInfo.previousElementSibling.classList.toggle("offline", !online);
}
