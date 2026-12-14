from backend.plugins.echo_plugin import EchoPlugin
from backend.plugins.gemini_plugin import GeminiPlugin

# Registry: plugin name -> plugin class. To add a new LLM, write a plugin file and add it here.
PLUGINS = {
    "gemini": GeminiPlugin,
    "echo": EchoPlugin,
}


def get_plugin(name):
    if name not in PLUGINS:
        raise ValueError(f"Unknown LLM plugin '{name}'. Available: {list(PLUGINS)}")
    return PLUGINS[name]()
