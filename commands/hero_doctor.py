"""
hero-doctor — Development environment health check.
Progressive reveal: first output within 100ms.
"""

import subprocess
import os
import shutil
import time
from pathlib import Path
from rich.console import Console
from core.utils import get_current_theme

console = Console()

def _check(label, fn, theme):
    """Run a check and print result immediately."""
    if theme == "batman":
        primary = "#F0C040"
        secondary = "#888888"
        ok_sym = "▰"
        warn_sym = "◈"
        err_sym = "!"
    else:
        primary = "#E23636"
        secondary = "#4169E1"
        ok_sym = "●"
        warn_sym = "◐"
        err_sym = "✕"

    try:
        status, message = fn()
    except Exception as e:
        status, message = "error", str(e)

    if status == "ok":
        sym = f"[{primary}]{ok_sym}[/{primary}]"
        color = primary
    elif status == "warn":
        sym = f"[yellow]{warn_sym}[/yellow]"
        color = "yellow"
    else:
        sym = f"[red]{err_sym}[/red]"
        color = "red"

    label_padded = label.ljust(28)
    console.print(f"  {sym} [{secondary}]{label_padded}[/{secondary}] [{color}]{message}[/{color}]")
    return status

def check_zsh():
    if shutil.which("zsh"):
        r = subprocess.getoutput("zsh --version")
        return "ok", r.split()[1] if len(r.split()) > 1 else "installed"
    return "warn", "not installed — some features limited"

def check_python():
    import sys
    v = f"{sys.version_info.major}.{sys.version_info.minor}.{sys.version_info.micro}"
    if sys.version_info >= (3, 9):
        return "ok", f"python {v}"
    return "warn", f"python {v} — upgrade recommended (3.9+)"

def check_git():
    if shutil.which("git"):
        v = subprocess.getoutput("git --version").split()[-1]
        # Check git config
        name = subprocess.getoutput("git config user.name").strip()
        email = subprocess.getoutput("git config user.email").strip()
        if not name or not email:
            return "warn", f"git {v} — user.name or user.email not configured"
        return "ok", f"git {v}"
    return "error", "not installed"

def check_docker():
    if not shutil.which("docker"):
        return "warn", "not installed — hero-ops unavailable"
    try:
        subprocess.run(
            ["docker", "info"], capture_output=True, timeout=3, check=True
        )
        v = subprocess.getoutput("docker --version").split()[2].rstrip(",")
        return "ok", f"docker {v} · daemon running"
    except subprocess.CalledProcessError:
        return "warn", "installed but daemon not running"
    except Exception:
        return "warn", "installed but unreachable"

def check_starship():
    if shutil.which("starship"):
        v = subprocess.getoutput("starship --version").split()[1] if len(
            subprocess.getoutput("starship --version").split()
        ) > 1 else "installed"
        return "ok", f"starship {v}"
    return "error", "not installed — run install.sh"

def check_ssh_key():
    ssh_dir = Path.home() / ".ssh"
    keys = list(ssh_dir.glob("id_*")) if ssh_dir.exists() else []
    pub_keys = [k for k in keys if k.suffix == ".pub"]
    if pub_keys:
        return "ok", f"{len(pub_keys)} key(s) found"
    return "warn", "no SSH keys found — git over SSH unavailable"

def check_disk():
    import psutil
    disk = psutil.disk_usage("/")
    pct = disk.percent
    free_gb = round(disk.free / (1024**3), 1)
    if pct > 90:
        return "error", f"{pct}% used — only {free_gb}GB free"
    if pct > 80:
        return "warn", f"{pct}% used — {free_gb}GB free"
    return "ok", f"{pct}% used · {free_gb}GB free"

def check_large_files():
    home = Path.home()
    large = []
    try:
        for p in home.iterdir():
            if p.is_file():
                size = p.stat().st_size
                if size > 1024 ** 3:  # 1GB
                    large.append(p.name)
    except Exception:
        pass
    if large:
        return "warn", f"large files in home: {', '.join(large[:3])}"
    return "ok", "no files >1GB in home"

def check_packages():
    try:
        r = subprocess.run(
            ["apt", "list", "--upgradable", "--quiet"],
            capture_output=True, text=True, timeout=5
        )
        upgradable = [
            l for l in r.stdout.splitlines()
            if l and not l.startswith("Listing")
        ]
        count = len(upgradable)
        if count > 50:
            return "warn", f"{count} packages upgradable"
        return "ok", f"{count} packages upgradable"
    except Exception:
        return "ok", "package check skipped"

def run(args=None):
    theme = get_current_theme()

    if theme == "batman":
        primary = "#F0C040"
        secondary = "#888888"
        title = "🦇  SYSTEMS DIAGNOSTIC"
        labels = {
            "zsh": "SHELL · ZSH",
            "python": "RUNTIME · PYTHON",
            "git": "VCS · GIT",
            "docker": "CONTAINER SYSTEM",
            "starship": "PROMPT ENGINE",
            "ssh": "SECURE CHANNEL",
            "disk": "STORAGE CAPACITY",
            "files": "VAULT CONTENTS",
            "packages": "SYSTEM PACKAGES",
        }
    else:
        primary = "#E23636"
        secondary = "#4169E1"
        title = "🕷  SUIT DIAGNOSTICS"
        labels = {
            "zsh": "SHELL · ZSH",
            "python": "RUNTIME · PYTHON",
            "git": "VCS · GIT",
            "docker": "CONTAINER SYSTEM",
            "starship": "PROMPT ENGINE",
            "ssh": "SECURE CHANNEL",
            "disk": "STORAGE",
            "files": "HOME DIRECTORY",
            "packages": "SYSTEM PACKAGES",
        }

    console.print()
    console.print(f"  [{primary}]{title}[/{primary}]")
    console.print(f"  [{secondary}]Scanning...[/{secondary}]")
    console.print()

    checks = [
        (labels["zsh"], check_zsh),
        (labels["python"], check_python),
        (labels["git"], check_git),
        (labels["docker"], check_docker),
        (labels["starship"], check_starship),
        (labels["ssh"], check_ssh_key),
        (labels["disk"], check_disk),
        (labels["files"], check_large_files),
        (labels["packages"], check_packages),
    ]

    results = []
    for label, fn in checks:
        status = _check(label, fn, theme)
        results.append(status)
        time.sleep(0.04)  # Progressive reveal feel

    console.print()
    errors = results.count("error")
    warns = results.count("warn")

    if errors:
        console.print(f"  [red]{errors} critical issue{'s' if errors > 1 else ''} found.[/red]")
    elif warns:
        msg = "CAUTION FLAGS RAISED" if theme == "batman" else "Heads up — a few things to check"
        console.print(f"  [yellow]{msg}[/yellow]  [{secondary}]{warns} warning{'s' if warns > 1 else ''}[/{secondary}]")
    else:
        msg = "ALL SYSTEMS NOMINAL" if theme == "batman" else "All good. Nothing to report."
        console.print(f"  [{primary}]{msg}[/{primary}]")

    console.print()