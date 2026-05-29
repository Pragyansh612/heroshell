"""
Session Engine — writes snapshot on exit, reads on startup.
Determines: morning briefing (6h+), welcome back (<6h), standard.
"""

import time
from datetime import datetime, timedelta
from core.utils import SESSION_FILE, read_json, write_json
from core.context_graph import collect

SESSION_GAP_MORNING = 6 * 3600  # 6 hours = morning briefing
SESSION_GAP_WELCOME = 6 * 3600  # under 6 hours = welcome back

def read_session():
    return read_json(SESSION_FILE, {})

def write_session(ctx=None):
    """Call on shell exit via zshexit hook."""
    if ctx is None:
        ctx = collect()
    session = {
        "ts": time.time(),
        "project": ctx.get("workspace", {}).get("name"),
        "cwd": ctx.get("cwd"),
        "git_branch": ctx.get("git", {}).get("branch"),
        "git_dirty": ctx.get("git", {}).get("dirty", False),
        "docker_running": [
            c["name"] for c in ctx.get("docker", [])
            if c.get("status") == "running"
        ],
        "open_missions": ctx.get("missions", {}).get("total_open", 0),
        "system": ctx.get("system", {}),
    }
    write_json(SESSION_FILE, session)

def get_session_mode():
    """Returns 'morning', 'welcome', or 'standard'."""
    session = read_session()
    if not session or "ts" not in session:
        return "standard"
    gap = time.time() - session["ts"]
    if gap >= SESSION_GAP_MORNING:
        return "morning"
    elif gap > 300:  # more than 5 minutes
        return "welcome"
    return "standard"

def compute_delta(current_ctx, session):
    """What changed since last session."""
    delta = []

    # New git commits (approximate via branch dirty state change)
    prev_dirty = session.get("git_dirty", False)
    curr_dirty = current_ctx.get("git", {}).get("dirty", False)
    behind = current_ctx.get("git", {}).get("behind", 0)
    if behind and behind > 0:
        delta.append(f"{behind} new commit{'s' if behind > 1 else ''} on remote")

    # Docker changes
    prev_running = set(session.get("docker_running", []))
    curr_running = set(
        c["name"] for c in current_ctx.get("docker", [])
        if c.get("status") == "running"
    )
    stopped = prev_running - curr_running
    started = curr_running - prev_running
    for c in stopped:
        delta.append(f"{c} stopped — was running when you left")
    for c in started:
        delta.append(f"{c} started while you were away")

    # Mission changes
    prev_missions = session.get("open_missions", 0)
    curr_missions = current_ctx.get("missions", {}).get("total_open", 0)
    if curr_missions > prev_missions:
        delta.append(f"{curr_missions - prev_missions} new task(s) added")

    # Disk warning
    disk_pct = current_ctx.get("system", {}).get("disk_pct", 0)
    if disk_pct > 85:
        delta.append(f"Disk usage at {disk_pct}%")

    return delta

def format_gap(seconds):
    if seconds < 3600:
        m = int(seconds / 60)
        return f"{m}m"
    h = int(seconds / 3600)
    m = int((seconds % 3600) / 60)
    if m:
        return f"{h}h {m}m"
    return f"{h}h"