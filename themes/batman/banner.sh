#!/usr/bin/env bash
# Batman startup cinematic — Batcave vault door sequence
# Reference: design/engine.js bootNightwatch()
python3 << 'PYEOF'
import time, sys

A = '\033[38;2;240;192;64m'  # amber
D = '\033[38;2;80;70;30m'    # dim amber
R = '\033[0m'
C = '\033[2J\033[H'

def a(s): return f'{A}{s}{R}'
def d(s): return f'{D}{s}{R}'
def p(*args): print(*args, flush=True)
def clr():    print(C, end='', flush=True)

W = 60    # vault interior width
H = 11    # vault door height

def make_door(gap):
    """Vault frame with two door panels — gap opens as doors retract."""
    half = max(0, (W - gap) // 2)
    rows = []
    rows.append(a("╔" + "═" * W + "╗"))
    for r in range(H):
        lc = list("▓" * half)
        rc = list("▓" * half)
        # Decorative rivets / clamps on door face
        if half >= 4 and r in (1, H - 2):
            if len(lc) >= 3:
                lc[-3] = "◆"; lc[-2] = " "
            if len(rc) >= 3:
                rc[1] = " "; rc[2] = "◆"
        if half >= 8 and r == H // 2:
            if len(lc) >= 7:
                for i, ch in enumerate("◆━━━━ ▓"):
                    lc[half - 7 + i] = ch
            if len(rc) >= 7:
                for i, ch in enumerate("▓ ━━━━◆"):
                    rc[i] = ch
        ls = "".join(lc)
        rs = "".join(rc)
        inner = max(0, W - len(ls) - len(rs))
        rows.append(a("║") + a(ls) + " " * inner + a(rs) + a("║"))
    rows.append(a("╚" + "═" * W + "╝"))
    return rows

# NW_LOGO — adapted from design/ascii.js NW_LOGO (wings, scaled to 60 chars)
WINGS = [
"  ██▙▄                                                  ▄▟██  ",
"  █████▙▄                                            ▄▟█████  ",
"  ████████▙▄                                      ▄▟████████  ",
"  ███████████▙▄                                ▄▟███████████  ",
"  ██████████████▙▄                          ▄▟██████████████  ",
"     ▀▀████████████▙▄▖                ▗▄▟████████████▀▀       ",
"          ▀▀████████████▙▄        ▄▟████████████▀▀            ",
"               ▀▀████████████████████████▀▀                   ",
"                    ▀▀████████████████▀▀                      ",
"                          ▀████████▀                          ",
"                             ▀██▀                             ",
]

# ── Stage 1: vault sealed ────────────────────────────────────────
clr()
for line in make_door(0):
    p(line)
p()
p(a("  VAULT SEALED") + "  " + d("STAND BY · AUTHENTICATING"))
time.sleep(0.55)

# ── Stage 2: biometrics matched, seal releasing ──────────────────
clr()
for line in make_door(2):
    p(line)
p()
p(a("  BIOMETRICS MATCHED") + "  " + d("RELEASING SEAL"))
time.sleep(0.22)

# ── Animate vault doors opening ──────────────────────────────────
status_map = {
    16: ("VAULT UNSEALING",  "STAGE 2 / 4"),
    32: ("DOORS RETRACTING", "STAGE 3 / 4"),
    52: ("INTERIOR EXPOSED", "STAGE 4 / 4"),
}
label = ("BIOMETRICS MATCHED", "RELEASING SEAL")
for g in range(4, W + 2, 4):
    clr()
    for line in make_door(g):
        p(line)
    if g in status_map:
        label = status_map[g]
    p()
    p(a(f"  {label[0]}") + "  " + d(label[1]))
    time.sleep(0.055)

time.sleep(0.12)

# ── Interior exposed — wings logo ────────────────────────────────
clr()
p(a("╔" + "═" * W + "╗"))
for logo_line in WINGS:
    padded = logo_line[:W].ljust(W)
    p(a("║") + a(padded) + a("║"))
# fill remaining rows to match frame height
for _ in range(max(0, H - len(WINGS))):
    p(a("║") + " " * W + a("║"))
p(a("╚" + "═" * W + "╝"))
p()
p(a("  OPERATIONS CENTER ONLINE") + "  " + d("WATCH BEGINS"))
time.sleep(0.45)

# ── Systems coming online ────────────────────────────────────────
p()
systems = [
    ("BIOMETRICS",   "MATCHED"),
    ("VAULT SEAL",   "RELEASED"),
    ("SURVEILLANCE", "ARMED"),
    ("UPLINK",       "STABLE"),
    ("THREAT LEVEL", "NOMINAL"),
]
for key, val in systems:
    p(f"  {a('▰')}  {d(key.ljust(14))}{a(val)}")
    time.sleep(0.08)

time.sleep(0.2)
p()
p(a("  ◈  BATCAVE ONLINE"))
p()

# Startup quote
import json, random, os
hs_dir = os.environ.get('HEROSHELL_INSTALL', '')
if hs_dir:
    try:
        qf = os.path.join(hs_dir, 'themes/batman/quotes.json')
        with open(qf) as _f:
            _q = json.load(_f).get('startup', [])
        if _q:
            p(d('  "' + random.choice(_q) + '"'))
            p()
    except Exception:
        pass

time.sleep(0.45)
PYEOF
