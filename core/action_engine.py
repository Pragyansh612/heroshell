"""
Action Engine — deterministic rule-based action suggestions.
Reads Context Graph state and returns numbered action list.
No AI needed for standard patterns.
"""

def generate_actions(ctx):
    """Returns list of {label, command, safe} dicts, max 5."""
    actions = []
    git = ctx.get("git", {})
    docker = ctx.get("docker", [])
    missions = ctx.get("missions", {})
    system = ctx.get("system", {})

    # Git: behind origin
    behind = git.get("behind", 0)
    if behind and behind > 0:
        actions.append({
            "label": f"Pull {behind} commit{'s' if behind > 1 else ''} from origin",
            "command": "git pull",
            "safe": True,
            "icon": "↓",
        })

    # Git: uncommitted changes
    uncommitted = git.get("uncommitted_count", 0)
    if uncommitted and uncommitted > 0:
        actions.append({
            "label": f"Review {uncommitted} uncommitted change{'s' if uncommitted > 1 else ''}",
            "command": "git status",
            "safe": True,
            "icon": "✎",
        })

    # Docker: unhealthy containers
    for c in docker:
        if c.get("healthy") == "unhealthy":
            actions.append({
                "label": f"Restart unhealthy container: {c['name']}",
                "command": f"docker restart {c['name']}",
                "safe": True,
                "icon": "↺",
            })
        elif c.get("status") == "exited":
            actions.append({
                "label": f"Container down: {c['name']} — start it?",
                "command": f"docker start {c['name']}",
                "safe": True,
                "icon": "▶",
            })

    # Missions: overdue tasks
    overdue = missions.get("overdue", [])
    if overdue:
        m = overdue[0]
        actions.append({
            "label": f"Overdue task: \"{m.get('title', 'untitled')}\"",
            "command": f"hero mission view {m.get('id', '')}",
            "safe": True,
            "icon": "!",
        })

    # System: disk warning
    disk_pct = system.get("disk_pct", 0)
    if disk_pct > 85:
        actions.append({
            "label": f"Disk at {disk_pct}% — review large files",
            "command": "du -sh ~/* 2>/dev/null | sort -rh | head -10",
            "safe": True,
            "icon": "⚠",
        })

    # System: high RAM
    ram_pct = system.get("ram_pct", 0)
    if ram_pct > 90:
        actions.append({
            "label": f"RAM at {ram_pct}% — check top processes",
            "command": "ps aux --sort=-%mem | head -10",
            "safe": True,
            "icon": "⚠",
        })

    return actions[:5]