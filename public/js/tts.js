import { CONFIG } from "./config.js";

// Text-to-speech using the browser's SpeechSynthesis API.
// Which voices exist depends on the browser: Edge has very natural "Online (Natural)" voices,
// Chrome has Google voices, and Windows itself only has older robotic ones (David, Mark, Zira).

const FEMALE_NAMES = [
  "female", "aria", "jenny", "ava", "emma", "michelle", "ana", "sonia", "libby", "maisie", "natasha",
  "neerja", "zira", "samantha", "karen", "moira", "tessa", "fiona", "susan", "hazel", "heera",
  "victoria", "allison", "serena", "clara", "google us english", "google uk english female",
];
const MALE_NAMES = [
  "male", "guy", "andrew", "brian", "christopher", "eric", "roger", "steffan", "ryan", "thomas",
  "william", "prabhat", "david", "mark", "george", "ravi", "daniel", "alex", "fred", "rishi",
  "aaron", "tom", "google uk english male",
];

const hasSpeech = "speechSynthesis" in window;
let allVoices = [];
let gender = "female";
let chosenVoiceUri = null; // null = pick the best voice automatically
let speechRate = CONFIG.SPEECH_RATE;
let speechVolume = 1;

let speechId = 0; // goes up on every new speak/stop, so callbacks from old speech are ignored
let currentUtterance = null; // kept referenced: Chrome drops events of garbage-collected utterances

function containsWord(name, word) {
  return new RegExp(`\\b${word}\\b`).test(name);
}

function guessGender(voice) {
  // Edge names some voices like "AvaMultilingual", so split that off before matching names
  const name = voice.name.toLowerCase().replace(/multilingual/g, " ");
  // Check male first: "female" contains "male", so it's matched as a whole word only
  if (MALE_NAMES.some((word) => containsWord(name, word))) return "male";
  if (FEMALE_NAMES.some((word) => containsWord(name, word))) return "female";
  return "unknown";
}

// Higher score = sounds more human
function naturalScore(voice) {
  const name = voice.name.toLowerCase();
  let score = 0;
  if (name.includes("natural") || name.includes("neural")) score += 100;
  if (name.includes("online")) score += 40;
  if (name.includes("google")) score += 50;
  if (!voice.localService) score += 10;
  if (voice.lang === CONFIG.LANGUAGE) score += 5;
  return score;
}

function englishVoices() {
  return allVoices.filter((voice) => voice.lang.toLowerCase().startsWith("en"));
}

// Voices for one gender, most natural first. Voices of unknown gender come last.
export function getVoices(forGender) {
  const voices = englishVoices();
  const sortBest = (list) => list.sort((a, b) => naturalScore(b) - naturalScore(a));
  const matching = sortBest(voices.filter((voice) => guessGender(voice) === forGender));
  const unknown = sortBest(voices.filter((voice) => guessGender(voice) === "unknown"));
  return matching.concat(unknown);
}

export function voiceLabel(voice) {
  const shortName = voice.name.replace(/^(Microsoft|Google)\s+/, "").replace(/\s+-\s+.*$/, "");
  return `${shortName} (${voice.lang})`;
}

function currentVoice() {
  const options = getVoices(gender);
  const chosen = options.find((voice) => voice.voiceURI === chosenVoiceUri);
  return chosen || options[0] || null;
}

export function setVoice(newGender, voiceUri) {
  gender = newGender;
  chosenVoiceUri = voiceUri;
}

export function getCurrentVoiceUri() {
  const voice = currentVoice();
  return voice ? voice.voiceURI : null;
}

export function setSpeechRate(rate) {
  speechRate = rate;
}

// 0 (silent) to 1 (full)
export function setVolume(volume) {
  speechVolume = volume;
}

// Voices load in the background in most browsers; onChange runs when the list is ready.
export function initVoices(onChange) {
  if (!hasSpeech) return;
  const load = () => {
    allVoices = window.speechSynthesis.getVoices();
    onChange();
  };
  window.speechSynthesis.addEventListener("voiceschanged", load);
  load();
}

// Split into sentences: short utterances sound smoother and avoid Chrome cutting off long ones.
function splitSentences(text) {
  const parts = text.match(/[^.!?]+[.!?]+["')\]]*|[^.!?]+$/g) || [text];
  return parts.map((part) => part.trim()).filter((part) => part.length > 0);
}

export function speak(text, onDone) {
  stopSpeaking();
  if (!hasSpeech || speechVolume === 0) {
    onDone();
    return;
  }

  const myId = speechId;
  const voice = currentVoice();
  const sentences = splitSentences(text);

  const finish = () => {
    if (myId !== speechId) return;
    currentUtterance = null;
    onDone();
  };

  // One sentence at a time, so a volume or speed change applies from the next sentence
  const speakSentence = (index) => {
    if (myId !== speechId) return;
    if (index >= sentences.length) {
      finish();
      return;
    }
    const utterance = new SpeechSynthesisUtterance(sentences[index]);
    if (voice) utterance.voice = voice;
    utterance.lang = voice ? voice.lang : CONFIG.LANGUAGE;
    utterance.rate = speechRate;
    utterance.volume = speechVolume;
    utterance.onend = () => speakSentence(index + 1);
    utterance.onerror = finish;
    currentUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  };

  speakSentence(0);
}

export function stopSpeaking() {
  speechId += 1;
  currentUtterance = null;
  if (hasSpeech) {
    window.speechSynthesis.cancel();
  }
}
