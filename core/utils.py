import os
import json
from pathlib import Path

CONFIG_DIR = Path.home() / ".config" / "heroshell"
SESSION_FILE = CONFIG_DIR / "session.json"
TIMELINE_FILE = CONFIG_DIR / "timeline.jsonl"
STATS_FILE = CONFIG_DIR / "stats.json"
THEME_FILE = CONFIG_DIR / "current_theme.json"
INSTALL_DIR = Path(__file__).parent.parent

def ensure_config_dir():
    CONFIG_DIR.mkdir(parents=True, exist_ok=True)

def read_json(path, default=None):
    try:
        with open(path) as f:
            return json.load(f)
    except Exception:
        return default if default is not None else {}

def write_json(path, data):
    ensure_config_dir()
    with open(path, "w") as f:
        json.dump(data, f, indent=2, default=str)

def get_current_theme():
    data = read_json(THEME_FILE, {"theme": "batman"})
    return data.get("theme", "batman")

def set_current_theme(theme):
    write_json(THEME_FILE, {"theme": theme})

def get_theme_dir(theme=None):
    if theme is None:
        theme = get_current_theme()
    return INSTALL_DIR / "themes" / theme

def append_timeline(event):
    ensure_config_dir()
    import json as j
    from datetime import datetime
    event["ts"] = datetime.now().isoformat()
    with open(TIMELINE_FILE, "a") as f:
        f.write(j.dumps(event) + "\n")