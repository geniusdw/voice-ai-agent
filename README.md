# Voice AI Agent

Talk to an LLM in your browser. Your speech becomes text, Gemini answers (using your own documents when they're relevant), and the answer is spoken back. Eight modes change how it answers, from caring chats to mock interviews to hands-free dictation.

![Voice AI Agent in Logical mode, answering from the knowledge base with sources](docs/images/chat-dark.png)

| Teacher mode (light theme) | Documentation mode (pink theme) |
|---|---|
| ![Teacher mode explaining recursion](docs/images/teacher-light.png) | ![Documentation mode with a tidied-up document](docs/images/documentation-pink.png) |

## Features

- **Voice in, voice out:** speech recognition and natural-sounding voices in the browser, with female/male voices, speed and volume controls
- **8 modes:** Chatting, Logical, Philosophical, Teacher, Interviewer, Language partner, Quick answer and Documentation, each with its own icon beside the mic
- **RAG:** answers from your own `.txt` / `.md` / `.pdf` files and shows which files it used
- **Documentation mode:** non-stop dictation, AI "Tidy up", copy, and save as `.txt` / `.md`
- **Three themes:** dark, light and cherry-blossom pink, switched with a fan-regulator dial
- **Reliable on the free tier:** falls back to other Gemini models when one hits its limit

## How it works

![Workflow diagram](docs/images/workflow.png)

```
User speaks -> Browser STT (Web Speech API) -> /api/chat (Python/Flask) -> mode prompt + RAG notes -> Gemini API
User hears  <- Browser TTS (SpeechSynthesis) <- reply text + sources <----------------------------------------'
```

The diagram's source is [docs/workflow.html](docs/workflow.html).

## Folder structure

```
VoiceAIAgent/
├── api/
│   ├── index.py              # MAIN FILE: run locally (python api/index.py)
│   ├── chat.py               # Vercel entry point for /api/chat
│   └── health.py             # Vercel entry point for /api/health
├── backend/
│   ├── app.py                # Creates the Flask app and registers all routes
│   ├── config.py             # All settings (API key, models, limits, prompts, RAG)
│   ├── routes/               # One file per type of request
│   │   ├── chat.py           #   POST /api/chat   -> ask the LLM
│   │   └── health.py         #   GET  /api/health -> is the server up? which model?
│   ├── modes/                # One file per assistant mode (personality prompt + options)
│   │   ├── __init__.py       #   registry: name -> mode
│   │   ├── chatting.py       #   emotional, caring (default)
│   │   ├── logical.py        #   answer first, then step-by-step reasoning
│   │   ├── philosophical.py  #   several perspectives, ends with a question
│   │   ├── teacher.py        #   simple explanation + a check question
│   │   ├── interviewer.py    #   mock interviews with feedback
│   │   ├── language_partner.py # English practice with gentle corrections
│   │   ├── quick_answer.py   #   one or two sentences
│   │   └── documentation.py  #   "Tidy up" prompt for dictated documents
│   ├── services/             # Business logic, no HTTP here
│   │   ├── llm_service.py    #   builds the prompt (mode + voice rules + RAG notes), calls the plugin
│   │   └── memory.py         #   trims conversation history
│   ├── rag/                  # Retrieval-augmented generation
│   │   ├── loader.py         #   reads .txt / .md / .pdf files
│   │   ├── chunker.py        #   splits text into overlapping chunks (sliding window)
│   │   ├── embedder.py       #   turns text into vectors with Gemini embeddings
│   │   ├── vector_store.py   #   loads the index, cosine similarity, top-k with a heap
│   │   └── retriever.py      #   question -> best matching chunks
│   ├── plugins/              # Swappable LLM providers
│   │   ├── __init__.py       #   registry: name -> plugin
│   │   ├── base.py           #   the interface every plugin follows
│   │   ├── gemini_plugin.py  #   real Gemini API (with fallback models)
│   │   └── echo_plugin.py    #   fake LLM for testing without a key
│   └── utils/
│       └── validators.py     # Checks incoming request data
├── knowledge/                # YOUR DOCUMENTS: put .txt, .md or .pdf files here
├── data/
│   └── index.json            # Built by the script below; commit it so Vercel has it
├── scripts/
│   └── build_index.py        # knowledge/ -> chunks -> embeddings -> data/index.json
├── public/                   # Frontend (served as static files)
│   ├── index.html
│   ├── css/style.css
│   └── js/
│       ├── main.js           #   wires everything, holds app state
│       ├── config.js         #   frontend settings
│       ├── api.js            #   calls the backend
│       ├── speech.js         #   speech -> text (one question, or non-stop dictation)
│       ├── tts.js            #   text -> speech, picks the most natural voice
│       ├── modes.js          #   the 8 modes: label, icon, description
│       ├── modeMenu.js       #   mode picker + mode icon beside the mic
│       ├── documentMode.js   #   dictation document: tidy up, copy, download
│       ├── voiceMenu.js      #   female / male voice switch
│       ├── volumeMenu.js     #   volume slider and mute
│       ├── theme.js          #   dark / light / pink dial
│       └── ui.js             #   updates the page
├── docs/
│   ├── images/               # Screenshots and the workflow diagram used in this README
│   └── workflow.html         # Source of the workflow diagram
├── .env.example
├── requirements.txt
└── vercel.json               # Bundles backend/ and data/ with each api/*.py function on Vercel
```

**Request flow:** `routes/chat.py` -> `utils/validators.py` -> `services/llm_service.py` -> `rag/retriever.py` -> `plugins/<provider>.py`

**Add a new LLM:** create `backend/plugins/my_plugin.py` with a class that extends `LLMPlugin` and implements `generate()`, add it to `PLUGINS` in `backend/plugins/__init__.py`, then set `LLM_PROVIDER=my_plugin`.

**Add a new mode:** create `backend/modes/my_mode.py` with a `MODE` dict (`name`, `prompt`, `spoken`, `use_rag`, `use_history`), add it to `ALL_MODES` in `backend/modes/__init__.py`, and add a matching entry (label, icon, description) to `public/js/modes.js`.

## Modes

Pick a mode in the sidebar; its icon appears beside the mic. The browser sends `mode` with every request, and the server builds the system prompt from that mode's personality, plus voice rules for spoken modes and RAG notes for modes that use them.

| Mode | Behaviour |
|---|---|
| Chatting | Warm and empathetic, asks caring follow-up questions |
| Logical | Direct answer first, then the reasoning step by step |
| Philosophical | Questions assumptions, weighs several views, ends with a question |
| Teacher | Simple explanation with an example, then checks you understood |
| Interviewer | Mock HR / DSA / system-design interview, one question at a time |
| Language partner | English conversation practice with gentle corrections |
| Quick answer | One or two sentences |
| Documentation | Non-stop dictation into an editable document. Say "new line" or "new paragraph". "Tidy up" asks Gemini to fix punctuation and add headings; then copy or save as .txt / .md |

## RAG: answering from your documents

1. Put `.txt`, `.md` or `.pdf` files in `knowledge/`.
2. Run `python scripts/build_index.py`. It splits each file into ~120-word chunks (30 words overlap), embeds them with `gemini-embedding-2`, and saves `data/index.json`.
3. For every question, the server embeds the question, scores it against every chunk with cosine similarity, and keeps the best 3 that score at least `RAG_MIN_SCORE` (0.62). Those go into the prompt, and the file names are shown under the answer as "Sources".

Re-run the script whenever you change the documents. Questions that don't match any document are answered normally. Set `RAG_ENABLED=false` in `.env` to turn it off.

## Run locally

```powershell
python -m venv .venv
.venv\Scripts\activate
python -m pip install -r requirements.txt
copy .env.example .env      # then put your Gemini key in .env
python scripts/build_index.py
python api/index.py
```

If `.venv\Scripts` doesn't exist (MSYS2 Python), use `.venv\bin\python.exe` instead of `python`.

Open http://127.0.0.1:5000 in Edge (most natural voices) or Chrome. No key yet? Set `LLM_PROVIDER=echo` in `.env`.

**Free-tier limits:** each Gemini model has its own small daily limit. When the main model's limit is used up, the app automatically tries the models in `GEMINI_FALLBACK_MODELS`.

## Deploy to Vercel

1. Build the index locally and commit `data/index.json`.
2. Push this folder to a GitHub repo.
3. On vercel.com: **Add New -> Project**, import the repo (no build settings needed).
4. In **Settings -> Environment Variables**, add `GEMINI_API_KEY` (and optionally `GEMINI_MODEL`, `GEMINI_FALLBACK_MODELS`).
5. Deploy. The site is served from `public/`, and each file in `api/` becomes its own URL (`api/chat.py` answers `/api/chat`). They all share the Flask app in `backend/app.py`.

The server keeps no memory between requests: the browser sends the recent conversation with each message, which is what lets it run on serverless functions.
