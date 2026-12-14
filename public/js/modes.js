// The 8 modes as the browser sees them. The personality prompts live on the server
// (backend/modes/); "name" must match a backend mode file.
// icon = inner SVG markup for a 24x24 line icon (our own constant, never user text).
export const MODES = [
  {
    name: "chatting",
    label: "Chatting",
    description: "Warm, emotional chats. It listens and cares.",
    icon: '<path d="M12 20s-7.5-4.6-7.5-10.2A4.3 4.3 0 0 1 12 7.4a4.3 4.3 0 0 1 7.5 2.4C19.5 15.4 12 20 12 20z"/>',
    emptyTitle: "How are you feeling today?",
    emptySub: "Talk to me about anything. I'm here to listen.",
  },
  {
    name: "logical",
    label: "Logical",
    description: "Direct answers with clear, step-by-step reasoning.",
    icon: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.6 1.1 1.3 1.1 2.2h5c0-.9.4-1.6 1.1-2.2A6 6 0 0 0 12 3z"/>',
    emptyTitle: "Ask a question",
    emptySub: "You'll get the answer first, then the reasoning.",
  },
  {
    name: "philosophical",
    label: "Philosophical",
    description: "Deep, multi-sided thinking that ends with a question for you.",
    icon: '<path d="M2 9.5 12 5l10 4.5-10 4.5z"/><path d="M6 11.3V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.7"/><path d="M22 9.5V15"/>',
    emptyTitle: "What's on your mind?",
    emptySub: "Big questions welcome: meaning, truth, choices, life.",
  },
  {
    name: "teacher",
    label: "Teacher",
    description: "Simple explanations with examples, then a quick check.",
    icon: '<rect x="8" y="3" width="13" height="10" rx="1"/><path d="M11 7h7M11 10h4"/><circle cx="4.5" cy="9" r="2"/><path d="M1.5 21v-5a3 3 0 0 1 3-3h1.5l3.5-2"/><path d="M6.5 21v-4"/>',
    emptyTitle: "What do you want to learn?",
    emptySub: "Ask about any topic and I'll explain it simply.",
  },
  {
    name: "interviewer",
    label: "Interviewer",
    description: "Mock interviews, one question at a time, with feedback.",
    icon: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M3 13h18"/>',
    emptyTitle: "Ready for your interview?",
    emptySub: "Say hello and tell me the role you're preparing for.",
  },
  {
    name: "language_partner",
    label: "Language partner",
    description: "Practise spoken English with gentle corrections.",
    icon: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z"/>',
    emptyTitle: "Let's practise English",
    emptySub: "Just start talking. I'll keep the chat going and fix small mistakes.",
  },
  {
    name: "quick_answer",
    label: "Quick answer",
    description: "One or two sentences. Nothing extra.",
    icon: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
    emptyTitle: "Quick question?",
    emptySub: "Short answers, fast.",
  },
  {
    name: "documentation",
    label: "Documentation",
    description: "Speak and it writes. Copy or download the document.",
    icon: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5"/><path d="M9 13h7M9 17h5"/>',
    emptyTitle: "",
    emptySub: "",
  },
];

export const DEFAULT_MODE = "chatting";

export function findMode(name) {
  for (const mode of MODES) {
    if (mode.name === name) return mode;
  }
  return null;
}
