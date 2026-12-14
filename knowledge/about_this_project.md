# Voice AI Agent: about this project

Voice AI Agent is a web app that lets you talk to an AI assistant with your voice. You speak into the microphone, your speech is turned into text, the text is sent to Google's Gemini model, and the answer is read back to you out loud. You can also type messages instead of speaking.

## How a question is answered

1. Speech to text: the browser's Web Speech API listens to the microphone and turns speech into text. This works in Chrome and Edge.
2. The text is sent to the backend at /api/chat together with the recent conversation, so the assistant remembers what was said earlier.
3. Retrieval (RAG): the backend turns the question into an embedding with Gemini's embedding model and compares it with the stored chunks of the documents in the knowledge folder using cosine similarity. The three most similar chunks are added to the prompt.
4. The Gemini model writes a short, spoken-style answer.
5. Text to speech: the browser's SpeechSynthesis API reads the answer aloud, one sentence at a time.

## Tech stack

The frontend is plain HTML, CSS and JavaScript split into small modules: speech.js for listening, tts.js for speaking, api.js for talking to the backend, ui.js for the page, theme.js for the theme dial, and main.js which connects everything.

The backend is Python with Flask. api/index.py is the main file. Requests go through routes, then validators, then the LLM service, then an LLM plugin. Plugins make the model swappable: gemini_plugin.py calls the real Gemini API, and echo_plugin.py is a fake model for testing without an API key.

The RAG code lives in backend/rag: loader.py reads .txt, .md and .pdf files, chunker.py splits text into overlapping chunks of about 120 words, embedder.py calls the Gemini embedding model, vector_store.py finds the best chunks with a heap, and retriever.py ties it together. The script scripts/build_index.py builds data/index.json from the knowledge folder.

The site is deployed on Vercel. The frontend is served as static files and the Python backend runs as a serverless function.

## Features

- Voice input and spoken answers, or typing as a fallback.
- Female and male voices. Edge has the most natural-sounding voices, such as Ava and Andrew.
- Adjustable voice speed and volume, with a mute button.
- Three themes, dark, light and pink, switched with a dial that works like a fan regulator, with a circular transition animation.
- Answers grounded in your own documents through RAG, with the source file shown under each answer.

## Adding your own knowledge

Put .txt, .md or .pdf files in the knowledge folder, then run python scripts/build_index.py. The assistant will then use those documents when they are relevant to a question.
