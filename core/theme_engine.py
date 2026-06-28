"""
Theme Engine — switches themes, runs startup cinematic.
"""

import os
import subprocess
import time
from pathlib import Path
from core.utils import (
    get_current_theme, set_current_theme,
    get_theme_dir, CONFIG_DIR, INSTALL_DIR
)

STARSHIP_CONFIG = Path.home() / ".config" / "starship.toml"

def switch_theme(theme):
    """Switch to batman or spiderman theme."""
    theme_dir = get_theme_dir(theme)
    if not theme_dir.exists():
        print(f"Theme '{theme}' not found at {theme_dir}")
        return False

    # Symlink starship config
    starship_src = theme_dir / "starship.toml"
    if starship_src.exists():
        STARSHIP_CONFIG.parent.mkdir(parents=True, exist_ok=True)
        if STARSHIP_CONFIG.exists() or STARSHIP_CONFIG.is_symlink():
            STARSHIP_CONFIG.unlink()
        STARSHIP_CONFIG.symlink_to(starship_src)

    # Write current theme
    set_current_theme(theme)

    # Copy colors and aliases so the next terminal open sources them
    import shutil
    colors_src = theme_dir / "colors.sh"
    active_colors = CONFIG_DIR / "active_colors.sh"
    if colors_src.exists():
        shutil.copy(colors_src, active_colors)

    aliases_src = theme_dir / "aliases.sh"
    active_aliases = CONFIG_DIR / "active_aliases.sh"
    if aliases_src.exists():
        shutil.copy(aliases_src, active_aliases)

    # Apply terminal colors immediately via OSC escape sequences
    _apply_colors_now(theme)

    return True


def _apply_colors_now(theme):
    """Print OSC escape sequences to change the current terminal's appearance."""
    import sys
    if theme == "batman":
        fg = "#FFFFFF"; bg = "#0A0A0A"; cursor = "#F0C040"; title = "\U0001F987 BATCAVE"
    else:
        fg = "#FFFFFF"; bg = "#0D0D0D"; cursor = "#E23636"; title = "\U0001F577 SPIDER-VERSE"

    def osc(seq):
        sys.stdout.write(f"\033]{seq}\007")

    osc(f"10;{fg}")
    osc(f"11;{bg}")
    osc(f"12;{cursor}")
    osc(f"0;{title}")
    sys.stdout.flush()

def run_cinematic(theme=None):
    """Run the startup animation for the given theme."""
    if theme is None:
        theme = get_current_theme()

    banner_script = get_theme_dir(theme) / "banner.sh"
    if banner_script.exists():
        subprocess.run(["bash", str(banner_script)])

def get_quote(theme=None, context="startup"):
    """Get a context-aware quote for the current theme."""
    import json
    import random
    if theme is None:
        theme = get_current_theme()

    quotes_file = get_theme_dir(theme) / "quotes.json"
    try:
        with open(quotes_file) as f:
            quotes = json.load(f)
        pool = quotes.get(context, quotes.get("startup", []))
        if pool:
            return random.choice(pool)
    except Exception:
        pass
    return ""