"""
hero-status — Themed system diagnostics panel.
Batman: BATCOMPUTER DIAGNOSTICS
Spider-Man: SPIDER-SENSE SCAN
"""

import platform
import subprocess
import socket
import psutil
from rich.console import Console
from rich.table import Table
from rich import box
from core.utils import get_current_theme
from core.context_graph import collect

console = Console()

def _bar(pct, width=20):
    filled = int(width * pct / 100)
    empty = width - filled
    return "█" * filled + "░" * empty

def _uptime_str(seconds):
    h = int(seconds // 3600)
    m = int((seconds % 3600) // 60)
    if h > 24:
        d = h // 24
        h = h % 24
        return f"{d}d {h}h {m}m"
    return f"{h}h {m}m"

def _local_ip():
    try:
        s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        s.connect(("8.8.8.8", 80))
        ip = s.getsockname()[0]
        s.close()
        return ip
    except Exception:
        return "unavailable"

def run(args=None):
    theme = get_current_theme()
    ctx = collect()
    system = ctx.get("system", {})

    if theme == "batman":
        primary = "#F0C040"
        secondary = "#888888"
        title = "🦇  BATCOMPUTER DIAGNOSTICS"
        labels = {
            "cpu": "PROCESSING LOAD",
            "ram": "MEMORY ALLOCATION",
            "disk": "STORAGE CAPACITY",
            "uptime": "UPTIME",
            "kernel": "KERNEL",
            "shell": "SHELL",
            "ip": "SURVEILLANCE GRID",
            "hostname": "STATION ID",
        }
    else:
        primary = "#E23636"
        secondary = "#4169E1"
        title = "🕷  SPIDER-SENSE SCAN"
        labels = {
            "cpu": "PROCESSING",
            "ram": "MEMORY",
            "disk": "STORAGE",
            "uptime": "UPTIME",
            "kernel": "KERNEL",
            "shell": "SHELL",
            "ip": "WEB SIGNAL",
            "hostname": "SUIT ID",
        }

    cpu_pct = system.get("cpu_pct", psutil.cpu_percent(interval=0.2))
    ram_used = system.get("ram_used_gb", 0)
    ram_total = system.get("ram_total_gb", 0)
    ram_pct = system.get("ram_pct", 0)
    disk_used = system.get("disk_used_gb", 0)
    disk_total = system.get("disk_total_gb", 0)
    disk_pct = system.get("disk_pct", 0)
    uptime = system.get("uptime_sec", 0)

    kernel = platform.release()
    shell = subprocess.getoutput("echo $SHELL").strip()
    ip = _local_ip()
    hostname = socket.gethostname()

    console.print()
    console.print(f"  [{primary}]{title}[/{primary}]")
    console.print(f"  [{secondary}]{'─' * 48}[/{secondary}]")
    console.print()

    # CPU
    cpu_color = "red" if cpu_pct > 85 else primary
    cpu_bar = _bar(cpu_pct)
    console.print(f"  [{secondary}]{labels['cpu'].ljust(20)}[/{secondary}] [{cpu_color}]{cpu_bar}[/{cpu_color}] [{secondary}]{cpu_pct}%[/{secondary}]")

    # RAM
    ram_color = "red" if ram_pct > 90 else primary
    ram_bar = _bar(ram_pct)
    console.print(f"  [{secondary}]{labels['ram'].ljust(20)}[/{secondary}] [{ram_color}]{ram_bar}[/{ram_color}] [{secondary}]{ram_used}/{ram_total}GB[/{secondary}]")

    # Disk
    disk_color = "red" if disk_pct > 90 else primary
    disk_bar = _bar(disk_pct)
    console.print(f"  [{secondary}]{labels['disk'].ljust(20)}[/{secondary}] [{disk_color}]{disk_bar}[/{disk_color}] [{secondary}]{disk_used}/{disk_total}GB[/{secondary}]")

    console.print()

    # System info
    rows = [
        (labels["uptime"], _uptime_str(uptime)),
        (labels["kernel"], kernel[:40]),
        (labels["shell"], shell.split("/")[-1] if "/" in shell else shell),
        (labels["ip"], ip),
        (labels["hostname"], hostname),
    ]
    for label, value in rows:
        console.print(f"  [{secondary}]{label.ljust(20)}[/{secondary}] [white]{value}[/white]")

    console.print()