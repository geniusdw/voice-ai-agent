import { sendMessage } from "./api.js";

// Documentation mode: dictated phrases are added to a text area that you can edit,
// tidy up with AI, copy, or download. The text is saved in the browser so it survives a reload.
const chat = document.getElementById("chat");
const composer = document.getElementById("textForm");
const view = document.getElementById("docView");
const editor = document.getElementById("docEditor");
const notice = document.getElementById("docInterim");
const count = document.getElementById("docCount");
const tidyButton = document.getElementById("docTidy");
const undoButton = document.getElementById("docUndo");
const copyButton = document.getElementById("docCopy");
const txtButton = document.getElementById("docTxt");
const mdButton = document.getElementById("docMd");
const clearButton = document.getElementById("docClear");

const STORAGE_KEY = "documentText";
let textBeforeTidy = null; // lets "Undo tidy" bring back the raw dictation

function countWords(text) {
  const trimmed = text.trim();
  return trimmed === "" ? 0 : trimmed.split(/\s+/).length;
}

function saveAndRefresh() {
  localStorage.setItem(STORAGE_KEY, editor.value);
  const words = countWords(editor.value);
  count.textContent = words === 1 ? "1 word" : `${words} words`;

  const isEmpty = words === 0;
  for (const button of [tidyButton, copyButton, txtButton, mdButton, clearButton]) {
    button.disabled = isEmpty;
  }
}

function hideUndo() {
  textBeforeTidy = null;
  undoButton.hidden = true;
}

export function showNotice(text, isError = false) {
  notice.textContent = text;
  notice.style.color = isError ? "var(--error)" : "";
}

function capitalizeFirstLetter(text) {
  // Only the first non-space character, and only if it is a lowercase letter
  return text.replace(/^(\s*)([a-z])/, (match, spaces, letter) => spaces + letter.toUpperCase());
}

// Spoken commands: "new line" and "new paragraph" become real line breaks
function applyVoiceCommands(phrase) {
  return phrase
    .replace(/\s*\bnew paragraph\b\s*/gi, "\n\n")
    .replace(/\s*\bnew line\b\s*/gi, "\n")
    .replace(/\n([a-z])/g, (match, letter) => "\n" + letter.toUpperCase());
}

// Adds one finished phrase to the end of the document
export function appendDictation(phrase) {
  let text = applyVoiceCommands(phrase);
  if (text.trim() === "" && !text.includes("\n")) return;

  const current = editor.value;
  const startsSentence = current.trim() === "" || /[.!?\n]\s*$/.test(current);
  if (startsSentence) text = capitalizeFirstLetter(text);

  const needsSpace = current !== "" && !/\s$/.test(current) && !text.startsWith("\n");
  editor.value = current + (needsSpace ? " " : "") + text;
  editor.scrollTop = editor.scrollHeight;

  hideUndo();
  saveAndRefresh();
}

// Grey preview of the words the browser is still recognising
export function showInterim(text) {
  showNotice(text ? `${text}...` : "");
}

// Swap the chat panel between the conversation and the document
export function showDocumentView(show) {
  view.hidden = !show;
  chat.hidden = show;
  composer.hidden = show;
}

function download(extension, mimeType) {
  const blob = new Blob([editor.value], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `document-${new Date().toISOString().slice(0, 10)}.${extension}`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

// onBusyChange(true/false) tells main.js when "Tidy up" is waiting for the AI
export function initDocumentMode({ onBusyChange }) {
  editor.value = localStorage.getItem(STORAGE_KEY) || "";
  saveAndRefresh();

  editor.addEventListener("input", () => {
    hideUndo();
    saveAndRefresh();
  });

  tidyButton.addEventListener("click", async () => {
    const text = editor.value.trim();
    if (!text) return;

    onBusyChange(true);
    tidyButton.disabled = true;
    showNotice("Tidying up your document...");
    try {
      const { reply } = await sendMessage(text, [], "documentation");
      textBeforeTidy = editor.value;
      editor.value = reply;
      undoButton.hidden = false;
      showNotice("Tidied. Use \"Undo tidy\" to get the original back.");
    } catch (error) {
      showNotice(error.message, true);
    } finally {
      saveAndRefresh();
      onBusyChange(false);
    }
  });

  undoButton.addEventListener("click", () => {
    if (textBeforeTidy === null) return;
    editor.value = textBeforeTidy;
    hideUndo();
    saveAndRefresh();
    showNotice("");
  });

  copyButton.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(editor.value);
      copyButton.textContent = "Copied!";
    } catch {
      editor.select();
      copyButton.textContent = "Press Ctrl+C";
    }
    setTimeout(() => (copyButton.textContent = "Copy"), 1500);
  });

  txtButton.addEventListener("click", () => download("txt", "text/plain"));
  mdButton.addEventListener("click", () => download("md", "text/markdown"));

  clearButton.addEventListener("click", () => {
    if (!confirm("Clear the whole document? This can't be undone.")) return;
    editor.value = "";
    hideUndo();
    saveAndRefresh();
    showNotice("");
  });
}
