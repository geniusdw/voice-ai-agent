# Documentation mode: the user dictates, the browser builds the document.
# The LLM is only called for "Tidy up", which turns the raw dictation into a clean document.
MODE = {
    "name": "documentation",
    "prompt": (
        "You turn dictated speech into a clean document. Fix punctuation, capital letters "
        "and obvious speech-to-text mistakes, remove filler words like 'um' and 'you know', "
        "and split the text into paragraphs. Add Markdown headings and bullet lists only "
        "where they make the document easier to read. Keep the speaker's words and meaning: "
        "do not add new facts, opinions or a summary. Reply with the document only."
    ),
    "spoken": False,  # the reply is a document, not something to read aloud
    "use_rag": False,
    "use_history": False,  # each tidy-up only looks at the document itself
    "max_input": 20000,  # documents are longer than chat messages
}
