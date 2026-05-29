"""
Context Graph — reads git, docker, system state on demand.
Caches results for 30 seconds so hero renders under 200ms.
Phase 1: synchronous reads. Phase 2: background daemon with socket.
"""

import os
import time
import subprocess
import psutil
from pathlib import Path
from core.utils import read_json, write_json, CONFIG_DIR

CACHE_FILE = CONFIG_DIR / "context_cache.json"
CACHE_TTL = 30  # seconds

def _cache_valid():
    try:
        data = read_json(CACHE_FILE)
        return data and (time.time() - data.get("_ts", 0)) < CACHE_TTL
    except Exception:
        return False

def _run(cmd, cwd=None):
    try:
        r = subprocess.run(
            cmd, shell=True, capture_output=True,
            text=True, timeout=5, cwd=cwd
        )
        return r.stdout.strip()
    except Exception:
        return ""

def _git_state(cwd):
    state = {}
    if not _run("git rev-parse --is-inside-work-tree", cwd):
        return state

    state["branch"] = _run("git branch --show-current", cwd) or "HEAD"
    state["dirty"] = bool(_run("git status --porcelain", cwd))

    ahead_behind = _run(
        "git rev-list --left-right --count HEAD...@{upstream} 2>/dev/null", cwd
    )
    if ahead_behind:
        parts = ahead_behind.split()
        if len(parts) == 2:
            state["ahead"] = int(parts[0])
            state["behind"] = int(parts[1])

    last_commit = _run(
        'git log -1 --format="%s|%cr" 2>/dev/null', cwd
    )
    if "|" in last_commit:
        msg, when = last_commit.rsplit("|", 1)
        state["last_commit_msg"] = msg[:60]
        state["last_commit_when"] = when

    uncommitted = _run("git status --porcelain", cwd)
    state["uncommitted_count"] = len([l for l in uncommitted.splitlines() if l.strip()])

    remote = _run("git remote get-url origin 2>/dev/null", cwd)
    if remote:
        state["remote"] = remote

    return state

def _docker_state():
    containers = []
    try:
        import docker as dk
        client = dk.from_env(timeout=3)
        for c in client.containers.list(all=True):
            containers.append({
                "name": c.name,
                "status": c.status,
                "healthy": c.attrs.get("State", {}).get("Health", {}).get("Status", ""),
                "image": c.image.tags[0] if c.image.tags else "unknown",
            })
    except Exception:
        pass
    return containers

def _system_state():
    cpu = psutil.cpu_percent(interval=0.1)
    mem = psutil.virtual_memory()
    disk = psutil.disk_usage("/")
    return {
        "cpu_pct": round(cpu, 1),
        "ram_used_gb": round(mem.used / (1024**3), 1),
        "ram_total_gb": round(mem.total / (1024**3), 1),
        "ram_pct": mem.percent,
        "disk_used_gb": round(disk.used / (1024**3), 1),
        "disk_total_gb": round(disk.total / (1024**3), 1),
        "disk_pct": disk.percent,
        "uptime_sec": int(time.time() - psutil.boot_time()),
    }

def _workspace_state(cwd):
    cwd = Path(cwd)
    name = None

    for f in ["package.json", "pyproject.toml", "Cargo.toml", "go.mod"]:
        fp = cwd / f
        if fp.exists():
            try:
                if f == "package.json":
                    import json
                    d = json.loads(fp.read_text())
                    name = d.get("name")
                elif f == "pyproject.toml":
                    for line in fp.read_text().splitlines():
                        if line.startswith("name"):
                            name = line.split("=")[1].strip().strip('"')
                            break
                elif f == "Cargo.toml":
                    for line in fp.read_text().splitlines():
                        if line.startswith("name"):
                            name = line.split("=")[1].strip().strip('"')
                            break
            except Exception:
                pass
            if name:
                break

    if not name:
        # Try git remote name
        remote = _run("git remote get-url origin 2>/dev/null", str(cwd))
        if remote:
            name = remote.rstrip("/").split("/")[-1].replace(".git", "")

    if not name:
        name = cwd.name

    return {"name": name, "path": str(cwd)}

def _missions_state():
    missions_file = CONFIG_DIR / "missions.json"
    missions = read_json(missions_file, [])
    open_missions = [m for m in missions if m.get("status") != "done"]
    overdue = []
    from datetime import datetime
    now = datetime.now()
    for m in open_missions:
        due = m.get("due")
        if due:
            try:
                due_dt = datetime.fromisoformat(due)
                if due_dt < now:
                    overdue.append(m)
            except Exception:
                pass
    return {
        "open": open_missions,
        "overdue": overdue,
        "total_open": len(open_missions),
    }

def collect(force=False):
    """Collect all context. Uses cache if fresh."""
    if not force and _cache_valid():
        return read_json(CACHE_FILE, {})

    cwd = os.getcwd()
    ctx = {
        "_ts": time.time(),
        "cwd": cwd,
        "workspace": _workspace_state(cwd),
        "git": _git_state(cwd),
        "docker": _docker_state(),
        "system": _system_state(),
        "missions": _missions_state(),
    }

    write_json(CACHE_FILE, ctx)
    return ctx