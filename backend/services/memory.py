from backend import config


def trim_history(history):
    """Keep only the last MAX_HISTORY_TURNS turns (one turn = user + assistant = 2 items)."""
    max_items = config.MAX_HISTORY_TURNS * 2
    if len(history) <= max_items:
        return history
    return history[-max_items:]
