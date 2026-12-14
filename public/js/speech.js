import { CONFIG } from "./config.js";

// Speech-to-text using the browser's Web Speech API.
// Returns null when the browser has no speech recognition (e.g. Firefox).
export function createRecognizer({ onResult, onEnd, onError }) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = CONFIG.LANGUAGE;
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  // Some browsers (Edge, Chrome on Android) fire onresult many times with a growing sentence,
  // so we only remember the latest text and send it once, when listening ends.
  let heardText = "";

  recognition.onresult = (event) => {
    const lastResult = event.results[event.results.length - 1];
    heardText = lastResult[0].transcript.trim();
  };
  recognition.onerror = (event) => onError(event.error);
  recognition.onend = () => {
    const text = heardText;
    heardText = "";
    if (text) {
      onResult(text);
    } else {
      onEnd();
    }
  };

  return {
    start: () => {
      heardText = "";
      recognition.start();
    },
    stop: () => recognition.stop(),
  };
}

// Dictation for Documentation mode: keeps listening across pauses until stop() is called.
// onFinalText(text) gets each finished phrase once; onInterimText(text) gets the words
// still being recognised (for a live preview).
export function createDictation({ onFinalText, onInterimText, onStop, onError }) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    return null;
  }

  const recognition = new SpeechRecognition();
  recognition.lang = CONFIG.LANGUAGE;
  recognition.continuous = true;
  recognition.interimResults = true;

  let wanted = false; // true while the user wants dictation on

  recognition.onresult = (event) => {
    let interim = "";
    // Results before resultIndex were already handled in earlier events
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const result = event.results[i];
      if (result.isFinal) {
        onFinalText(result[0].transcript.trim());
      } else {
        interim += result[0].transcript;
      }
    }
    onInterimText(interim.trim());
  };

  recognition.onerror = (event) => {
    // Silence: onend restarts us. Anything else (blocked mic, no network) stops dictation.
    if (event.error === "no-speech" || event.error === "aborted") return;
    wanted = false;
    onError(event.error);
  };

  // Browsers end recognition after a long pause; restart it if the user hasn't pressed stop
  recognition.onend = () => {
    if (wanted) {
      try {
        recognition.start();
        return;
      } catch {
        wanted = false;
      }
    }
    onInterimText("");
    onStop();
  };

  return {
    start: () => {
      wanted = true;
      recognition.start();
    },
    stop: () => {
      wanted = false;
      recognition.stop();
    },
  };
}
