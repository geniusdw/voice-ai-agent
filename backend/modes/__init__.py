# Mode registry: every mode is one small file with a MODE dict.
# To add a mode: create a file like teacher.py, import it here and add it to the list.
from backend.modes import (
    chatting,
    documentation,
    interviewer,
    language_partner,
    logical,
    philosophical,
    quick_answer,
    teacher,
)

ALL_MODES = [
    chatting.MODE,
    logical.MODE,
    philosophical.MODE,
    teacher.MODE,
    interviewer.MODE,
    language_partner.MODE,
    quick_answer.MODE,
    documentation.MODE,
]

# name -> mode, so finding a mode is a single dictionary lookup
MODES = {mode["name"]: mode for mode in ALL_MODES}

DEFAULT_MODE = "chatting"


def get_mode(name):
    if name not in MODES:
        raise ValueError(f"Unknown mode '{name}'. Available: {', '.join(MODES)}")
    return MODES[name]
