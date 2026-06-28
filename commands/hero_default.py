"""
The main `hero` panel — the heartbeat of HeroShell.
Shows project, git, docker, missions, system, suggested actions.
Renders in under 200ms using cached context.
"""

from rich.console import Console
from rich.table import Table
from rich.panel import Panel
from rich.columns import Columns
from rich.text import Text
from rich import box
import sys
import os
import time

from core.context_graph import collect
from core.action_engine import generate_actions
from core.session import get_session_mode, read_session, compute_delta, format_gap
from core.utils import get_current_theme
from core.theme_engine import get_quote

console = Console()

BATMAN = {
    "primary": "#F0C040",
    "secondary": "#888888",
    "alert": "#CC0000",
    "ok": "#44AA44",
    "warn": "#F0C040",
    "title": "🦇  BATCAVE COMMAND CENTER",
    "project_label": "CASE FILE",
    "branch_label": "OPERATIVE",
    "containers_label": "BAT-UNITS",
    "missions_label": "OPEN CASES",
    "health_label": "THREAT LEVEL",
    "actions_label": "RECOMMENDED ACTIONS",
    "morning_greeting": "GOOD MORNING, DETECTIVE",
    "welcome_label": "WATCH RESUMED",
    "prompt": "BATMAN@BATCAVE",
    "border_style": "bold #F0C040",
    "box": box.HEAVY,
}

SPIDERMAN = {
    "primary": "#E23636",
    "secondary": "#4169E1",
    "alert": "#FF4444",
    "ok": "#44DD44",
    "warn": "#FFD700",
    "title": "🕷  SPIDER-VERSE TERMINAL",
    "project_label": "WEB PROJECT",
    "branch_label": "STRAND",
    "containers_label": "ACTIVE UNITS",
    "missions_label": "WEB MISSIONS",
    "health_label": "SPIDER-SENSE",
    "actions_label": "NEXT MOVES",
    "morning_greeting": "MORNING REPORT",
    "welcome_label": "SUIT RESUMED",
    "prompt": "PETER@QUEENS",
    "border_style": "bold #E23636",
    "box": box.ROUNDED,
}

def get_theme_cfg():
    theme = get_current_theme()
    return BATMAN if theme == "batman" else SPIDERMAN

def health_label(theme_cfg, system):
    cpu = system.get("cpu_pct", 0)
    ram = system.get("ram_pct", 0)
    disk = system.get("disk_pct", 0)
    if (cpu > 85 and ram > 90) or disk > 95:
        return f"[bold red]CRITICAL[/bold red]"
    if cpu > 60 or ram > 75 or disk > 80:
        return f"[{theme_cfg['warn']}]WARNING[/{theme_cfg['warn']}]"
    p = theme_cfg["primary"]
    label = "NOMINAL" if get_current_theme() == "batman" else "CLEAR"
    return f"[{p}]{label}[/{p}]"

def render_standard(ctx, theme_cfg, mode="standard"):
    t = theme_cfg
    p = t["primary"]
    s = t["secondary"]
    workspace = ctx.get("workspace", {})
    git = ctx.get("git", {})
    docker = ctx.get("docker", [])
    missions = ctx.get("missions", {})
    system = ctx.get("system", {})
    actions = generate_actions(ctx)

    # Title
    console.print()
    console.print(f"  [{p}]{t['title']}[/{p}]")
    console.print(f"  [{s}]{'─' * 54}[/{s}]")
    console.print()

    # Project + Git row
    project_name = workspace.get("name", "unknown")
    branch = git.get("branch", "")
    dirty = git.get("dirty", False)
    behind = git.get("behind", 0)
    uncommitted = git.get("uncommitted_count", 0)

    dirty_mark = f" [{t['warn']}]✗[/{t['warn']}]" if dirty else f" [{p}]✓[/{p}]"
    behind_str = f"  [{t['alert']}]↓{behind}[/{t['alert']}]" if behind else ""

    console.print(f"  [{s}]{t['project_label'].ljust(16)}[/{s}][bold white]{project_name}[/bold white]")
    if branch:
        console.print(f"  [{s}]{t['branch_label'].ljust(16)}[/{s}][white]{branch}[/white]{dirty_mark}{behind_str}")
    if uncommitted:
        console.print(f"  [{s}]{'uncommitted'.ljust(16)}[/{s}][{t['warn']}]{uncommitted} change{'s' if uncommitted > 1 else ''}[/{t['warn']}]")

    console.print()

    # Docker
    running = [c for c in docker if c.get("status") == "running"]
    stopped = [c for c in docker if c.get("status") != "running"]
    unhealthy = [c for c in running if c.get("healthy") == "unhealthy"]

    total = len(docker)
    run_count = len(running)
    unit_str = f"{run_count}/{total}" if total else "none"
    unit_color = t["ok"] if not unhealthy and not stopped else t["warn"]
    console.print(f"  [{s}]{t['containers_label'].ljust(16)}[/{s}][{unit_color}]{unit_str}[/{unit_color}]", end="")
    if unhealthy:
        names = ", ".join(c["name"] for c in unhealthy[:2])
        console.print(f"  [{t['alert']}]⚠ {names}[/{t['alert']}]")
    else:
        console.print()

    # Missions
    open_count = missions.get("total_open", 0)
    overdue_count = len(missions.get("overdue", []))
    mission_str = str(open_count)
    if overdue_count:
        mission_str += f" [{t['alert']}]({overdue_count} overdue)[/{t['alert']}]"
    console.print(f"  [{s}]{t['missions_label'].ljust(16)}[/{s}][white]{mission_str}[/white]")

    # System health
    cpu = system.get("cpu_pct", 0)
    ram_used = system.get("ram_used_gb", 0)
    ram_total = system.get("ram_total_gb", 0)
    sys_str = f"CPU {cpu}%  RAM {ram_used}/{ram_total}GB"
    console.print(f"  [{s}]{t['health_label'].ljust(16)}[/{s}]{health_label(t, system)}  [{s}]{sys_str}[/{s}]")

    # Actions
    if actions:
        console.print()
        console.print(f"  [{p}]{t['actions_label']}[/{p}]")
        for i, action in enumerate(actions, 1):
            icon = action.get("icon", "›")
            console.print(f"  [{s}][{i}][/{s}]  {icon}  [white]{action['label']}[/white]")

    console.print()
    console.print(f"  [{s}]run action: [/{s}][{p}]hero run N[/{p}]  [{s}]  help: [/{s}][{p}]hero help[/{p}]")
    console.print()

def render_morning(ctx, theme_cfg):
    """Morning briefing — what happened while you were away."""
    t = theme_cfg
    p = t["primary"]
    s = t["secondary"]
    session = read_session()
    gap_secs = time.time() - session.get("ts", time.time())
    gap_str = format_gap(gap_secs)
    delta = compute_delta(ctx, session)
    actions = generate_actions(ctx)
    workspace = ctx.get("workspace", {})

    console.print()
    console.print(f"  [{p}]{t['morning_greeting']}[/{p}]")
    console.print(f"  [{s}]While you were away ({gap_str})[/{s}]")
    console.print()

    project_name = workspace.get("name", "your project")
    console.print(f"  [{p}]{project_name}[/{p}]")

    if delta:
        for item in delta:
            console.print(f"  [{s}]•[/{s}] [white]{item}[/white]")
    else:
        ok = "NOMINAL" if get_current_theme() == "batman" else "CLEAR"
        console.print(f"  [{p}]All systems {ok}.[/{p}] Nothing changed.")

    # Missions today
    missions = ctx.get("missions", {})
    overdue = missions.get("overdue", [])
    open_count = missions.get("total_open", 0)
    if open_count or overdue:
        console.print()
        console.print(f"  [{p}]Your Day[/{p}]")
        if overdue:
            console.print(f"  [{t['alert']}]•[/{t['alert']}] [white]{len(overdue)} overdue task{'s' if len(overdue) > 1 else ''}[/white]")
        if open_count:
            console.print(f"  [{s}]•[/{s}] [white]{open_count} open task{'s' if open_count > 1 else ''} in queue[/white]")

    # Suggested first action
    if actions:
        console.print()
        label = "Suggested First Action" if get_current_theme() == "batman" else "First Move"
        console.print(f"  [{p}]{label}[/{p}]")
        a = actions[0]
        console.print(f"  [{s}]→[/{s}] [white]{a['label']}[/white]")
        console.print(f"    [{s}]hero run 1[/{s}]")

    console.print()

def render_welcome_back(ctx, theme_cfg):
    """Compact welcome back — under 6 hours."""
    t = theme_cfg
    p = t["primary"]
    s = t["secondary"]
    session = read_session()
    gap_secs = time.time() - session.get("ts", time.time())
    gap_str = format_gap(gap_secs)
    delta = compute_delta(ctx, session)
    actions = generate_actions(ctx)

    console.print()
    console.print(f"  [{p}]{t['welcome_label']}[/{p}]  [{s}]{gap_str} ago[/{s}]")

    if delta:
        for item in delta[:3]:
            console.print(f"  [{s}]·[/{s}] [white]{item}[/white]")

    if actions:
        a = actions[0]
        console.print(f"  [{s}]→[/{s}] [white]{a['label']}[/white]  [{s}]hero run 1[/{s}]")

    console.print()

def run(args=None):
    theme_cfg = get_theme_cfg()
    ctx = collect()
    mode = get_session_mode()

    if mode == "morning":
        render_morning(ctx, theme_cfg)
        # Also show the standard panel below
        render_standard(ctx, theme_cfg)
    elif mode == "welcome":
        render_welcome_back(ctx, theme_cfg)
    else:
        render_standard(ctx, theme_cfg)