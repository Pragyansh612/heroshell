#!/usr/bin/env bash
# Spider-Man startup cinematic — suit powering on, HUD snap-in
# Reference: design/engine.js bootKinetic()
python3 << 'PYEOF'
import time

RE = '\033[38;2;226;54;54m'   # red
BL = '\033[38;2;65;105;225m'  # blue
DM = '\033[38;2;60;60;80m'    # dim
RS = '\033[0m'
CL = '\033[2J\033[H'

def r(s): return f'{RE}{s}{RS}'
def b(s): return f'{BL}{s}{RS}'
def d(s): return f'{DM}{s}{RS}'
def p(*args): print(*args, flush=True)
def clr():    print(CL, end='', flush=True)

W  = 60   # HUD interior width
H  = 11   # HUD interior height
CX = W // 2

def render_grid(g, hud_color=None):
    """Print HUD frame + grid contents. hud_color defaults to blue."""
    hc = hud_color or b
    p(hc("┌" + "─" * W + "┐"))
    for row in g:
        line = "".join(row)
        p(b("│") + r(line) + b("│"))
    p(hc("└" + "─" * W + "┘"))

def empty_grid():
    return [[" "] * W for _ in range(H)]

def place(g, row, col, s):
    for i, ch in enumerate(s):
        if 0 <= row < H and 0 <= col + i < W:
            g[row][col + i] = ch

# KN_LOGO — adapted from design/ascii.js KN_LOGO (web lattice, 50 chars wide)
KN_LOGO = [
"            ╲           │           ╱            ",
"     ╲       ╲          │          ╱       ╱     ",
"      ╲       ╲╮        │        ╭╱       ╱      ",
"   ╭───╲───────╳────────┼────────╳───────╱───╮   ",
"   │    ╲     ╱│╲       │       ╱│╲     ╱    │   ",
"   │     ╲   ╱ │ ╲      │      ╱ │ ╲   ╱     │   ",
"   ├──────╳───┼──╲──────┼──────╱──┼───╳──────┤   ",
"   │     ╱ ╲   │   ╲    │    ╱   │   ╱ ╲     │   ",
"   │    ╱   ╲  │    ╲   │   ╱    │  ╱   ╲    │   ",
"   ╰───╱─────╲─┼─────╲──┼──╱─────┼─╱─────╲───╯   ",
"      ╱       ╰╯        │       ╰╮       ╲        ",
"     ╱                  │                 ╲       ",
"            ╱           │           ╲            ",
]

# ── Stage 1: blank HUD frame ─────────────────────────────────────
clr()
g = empty_grid()
render_grid(g)
p(); p(b("  SUIT · OFFLINE") + "  " + d("STAND BY"))
time.sleep(0.28)

# ── Stage 2: corner HUD elements snap in ─────────────────────────
clr()
g = empty_grid()
place(g, 1,    1,      "[GYRO]")
place(g, 1,    W - 7,  "[AUX] ")
place(g, H-2,  1,      "[OPTIC]")
place(g, H-2,  W - 6,  "[NET] ")
render_grid(g)
p(); p(r("  HUD · CALIBRATING") + "  " + d("STAGE 2 / 5"))
time.sleep(0.2)

# ── Stage 3: targeting reticle sweeps inward ─────────────────────
base_grid = [row[:] for row in g]  # preserve corner labels
for step in range(7, -1, -1):
    clr()
    gg = [row[:] for row in base_grid]
    lx = CX - 5 - step
    rx = CX + 5 + step
    if lx >= 0:
        place(gg, H//2, lx, "[ ")
    if rx < W:
        place(gg, H//2, rx - 1, " ]")
    if step <= 2:
        for i in range(-2, 3):
            if 0 <= CX + i < W:
                gg[H//2][CX + i] = "─"
        if H//2 - 1 >= 0: gg[H//2 - 1][CX] = "│"
        if H//2 + 1 <  H: gg[H//2 + 1][CX] = "│"
        gg[H//2][CX] = "+"
    render_grid(gg)
    p(); p(r("  TARGETING · LOCK") + "  " + d("STAGE 3 / 5"))
    time.sleep(0.05)

time.sleep(0.18)

# ── Stage 4: VEX messages appear in frame ────────────────────────
clr()
g2 = empty_grid()
place(g2, 1,    1,      "[GYRO]")
place(g2, 1,    W - 7,  "[AUX] ")
place(g2, H-2,  1,      "[OPTIC]")
place(g2, H-2,  W - 6,  "[NET] ")
# crosshair locked
for i in range(-2, 3): g2[H//2][CX + i] = "─"
g2[H//2 - 1][CX] = "│"; g2[H//2 + 1][CX] = "│"; g2[H//2][CX] = "+"
# VEX text
place(g2, H//2 - 3, CX - 14, "▸ VEX online")
place(g2, H//2 - 2, CX - 14, "▸ web cache loaded")
place(g2, H//2 - 1, CX - 14, "▸ uplink locked · 4ms")
render_grid(g2)
p(); p(r("  VEX · ONLINE") + "  " + d("STAGE 4 / 5"))
time.sleep(0.5)

# ── Stage 5: web lattice logo + VEX greeting ─────────────────────
clr()
for logo_line in KN_LOGO:
    p(r(logo_line))
p()
vex_items = ["VEX online", "web cache loaded", "uplink locked · 4ms"]
for item in vex_items:
    p(f"  {r('▸')}  {d(item)}")
    time.sleep(0.07)

time.sleep(0.15)
p()
p(r("  ●  SUIT ONLINE"))
time.sleep(0.2)
p(b("  VEX") + d(" ›  hey. we're up."))
p()

# Startup quote
import json, random, os
hs_dir = os.environ.get('HEROSHELL_INSTALL', '')
if hs_dir:
    try:
        qf = os.path.join(hs_dir, 'themes/spiderman/quotes.json')
        with open(qf) as _f:
            _q = json.load(_f).get('startup', [])
        if _q:
            p(d('  "' + random.choice(_q) + '"'))
            p()
    except Exception:
        pass

time.sleep(0.4)
PYEOF
