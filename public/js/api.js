import { CONFIG } from "./config.js";

// Sends the user's message + past conversation + current mode to the backend.
// Returns { reply, sources } where sources are the knowledge files the answer used.
export async function sendMessage(message, history, mode) {
  const response = await fetch(CONFIG.API_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, history, mode }),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Server error ${response.status}`);
  }
  return { reply: data.reply, sources: data.sources || [] };
}

export async function getHealth() {
  const response = await fetch(CONFIG.HEALTH_URL);
  if (!response.ok) {
    throw new Error(`Server error ${response.status}`);
  }
  return response.json();
}
