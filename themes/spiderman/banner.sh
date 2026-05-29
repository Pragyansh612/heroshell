#!/usr/bin/env bash
python3 << 'PYEOF'
import time, sys

def clear(): print('\033[2J\033[H', end='', flush=True)
def red(s): return f'\033[38;2;226;54;54m{s}\033[0m'
def blue(s): return f'\033[38;2;65;105;225m{s}\033[0m'
def dim(s): return f'\033[38;2;60;60;80m{s}\033[0m'
def white(s): return f'\033[97m{s}\033[0m'
def p(s=''): print(s, flush=True)
def sleep(s): time.sleep(s)

WEB = """
         ╲           │           ╱
  ╲       ╲          │          ╱       ╱
   ╲       ╲╮        │        ╭╱       ╱
╭───╲───────╳────────┼────────╳───────╱───╮
│    ╲     ╱│╲       │       ╱│╲     ╱    │
│     ╲   ╱ │ ╲      │      ╱ │ ╲   ╱     │
├──────╳───┼──╲──────┼──────╱──┼───╳──────┤
│     ╱ ╲   │   ╲    │    ╱   │   ╱ ╲     │
╰───╱─────╲─┼─────╲──┼──╱─────┼─╱─────╲───╯
   ╱       ╰╯        │       ╰╮       ╲
  ╱                  │                 ╲
"""

clear()

# Frame 1 — HUD corners snap in fast
p(blue("  ┌" + " " * 52 + "┐"))
for _ in range(7):
    p(blue("  │") + " " * 52 + blue("│"))
p(blue("  └" + " " * 52 + "┘"))
sleep(0.15)

# Frame 2 — targeting reticle sweeps in
clear()
p(blue("  ┌" + " " * 52 + "┐"))
for i in range(7):
    if i == 3:
        p(blue("  │") + " " * 22 + red("[ + ]") + " " * 25 + blue("│"))
    else:
        p(blue("  │") + " " * 52 + blue("│"))
p(blue("  └" + " " * 52 + "┘"))
sleep(0.15)

# Frame 3 — web logo pulses in
clear()
for line in WEB.split('\n'):
    p(red(line))
sleep(0.2)

# Frame 4 — HUD elements slide in from edges
clear()
for line in WEB.split('\n'):
    p(red(line))
p()
hud_items = [
    ("GYRO", "stable"),
    ("OPTICS", "locked"),
    ("UPLINK", "4ms"),
    ("VEX", "online"),
]
for key, val in hud_items:
    print(f"  {red('●')}  {dim(key.ljust(10))}{blue(val)}", flush=True)
    time.sleep(0.07)

# Frame 5 — SUIT ONLINE + VEX greeting
sleep(0.15)
p()
p(red("  ●  SUIT ONLINE"))
sleep(0.2)
p(blue("  VEX") + dim(" ›  hey. we're up."))
p()
sleep(0.35)
PYEOF