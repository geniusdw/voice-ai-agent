import os

from pypdf import PdfReader

SUPPORTED_EXTENSIONS = (".txt", ".md", ".pdf")


def read_file(path):
    if path.lower().endswith(".pdf"):
        reader = PdfReader(path)
        pages = [page.extract_text() or "" for page in reader.pages]
        return "\n".join(pages)

    with open(path, "r", encoding="utf-8") as file:
        return file.read()


def load_documents(folder):
    """Returns a list of (file name, text) for every supported file in the folder."""
    documents = []
    for name in sorted(os.listdir(folder)):
        if not name.lower().endswith(SUPPORTED_EXTENSIONS):
            continue
        text = read_file(os.path.join(folder, name))
        if text.strip():
            documents.append((name, text))
    return documents
