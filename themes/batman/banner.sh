#!/usr/bin/env bash
# Batman startup cinematic
# Runs on every new terminal open

python3 << 'PYEOF'
import time, sys, os

def clear(): print('\033[2J\033[H', end='', flush=True)
def amber(s): return f'\033[38;2;240;192;64m{s}\033[0m'
def dim(s): return f'\033[38;2;80;70;30m{s}\033[0m'
def white(s): return f'\033[97m{s}\033[0m'
def red(s): return f'\033[31m{s}\033[0m'
def p(s='', flush=True): print(s, flush=flush)
def sleep(s): time.sleep(s)

LOGO = """
    ██▙▄                                          ▄▟██
    █████▙▄                                    ▄▟█████
    ████████▙▄                              ▄▟████████
    ███████████▙▄                        ▄▟███████████
       ▀▀████████████▙▄▖          ▗▄▟████████████▀▀
            ▀▀████████████▙▄  ▄▟████████████▀▀
                 ▀▀████████████████████▀▀
                      ▀▀████████████▀▀
                           ▀████▀
"""

clear()

# Frame 1 — darkness with cursor
p(amber("  ") + dim("·  ·  ·"))
sleep(0.3)

# Frame 2 — vault borders appear
clear()
p(amber("  ╔" + "═" * 54 + "╗"))
p(amber("  ║") + " " * 54 + amber("║"))
for _ in range(6):
    p(amber("  ║") + " " * 54 + amber("║"))
p(amber("  ╚" + "═" * 54 + "╝"))
sleep(0.3)

# Frame 3 — vault doors sliding open
clear()
for gap in [0, 8, 20, 36, 54]:
    clear()
    half = (54 - gap) // 2
    p(amber("  ╔" + "═" * 54 + "╗"))
    for _ in range(7):
        left = "█" * half
        right = "█" * half
        mid = " " * gap
        line = f"  ║{left}{mid}{right}║"
        p(amber(line[:4]) + left + " " * gap + right + amber("║"))
    p(amber("  ╚" + "═" * 54 + "╝"))
    sleep(0.1)

# Frame 4 — logo appears with flicker
clear()
for line in LOGO.split('\n'):
    p(amber(line))
sleep(0.1)

# Flicker effect
for _ in range(3):
    clear()
    for line in LOGO.split('\n'):
        p(dim(line))
    sleep(0.05)
    clear()
    for line in LOGO.split('\n'):
        p(amber(line))
    sleep(0.08)

# Frame 5 — systems coming online
p()
systems = [
    "BIOMETRICS        MATCHED",
    "VAULT SEAL        RELEASED",
    "SURVEILLANCE      ARMED",
    "UPLINK            STABLE",
    "THREAT LEVEL      NOMINAL",
]
for s in systems:
    key, val = s.split("  ", 1) if "  " in s else (s, "")
    parts = s.split()
    mid = s.index("  ") if "  " in s else len(s)
    k = s[:mid].strip()
    v = s[mid:].strip()
    print(f"  {amber('▰')}  {dim(k.ljust(18))}{amber(v)}", flush=True)
    time.sleep(0.08)

# Frame 6 — ONLINE
time.sleep(0.2)
print()
print(amber("  ◈  BATCAVE ONLINE"), flush=True)
print()
time.sleep(0.4)
PYEOF