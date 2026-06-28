// ascii.js — All ASCII art assets for both themes
// Each multi-line block is built as an array of equal-width strings so monospace
// alignment holds in every renderer.

// ─────────────────────────────────────────────────────────────────────────────
// NIGHTWATCH — angular geometric wings (placeholder; user will swap in own logo)
// ─────────────────────────────────────────────────────────────────────────────
window.NW_LOGO = [
"██▙▄                                                                    ▄▟██",
"█████▙▄                                                              ▄▟█████",
"████████▙▄                                                        ▄▟████████",
"███████████▙▄                                                  ▄▟███████████",
"██████████████▙▄                                            ▄▟██████████████",
"   ▝▀▀████████████▙▄▖                                  ▗▄▟████████████▀▀▘   ",
"        ▝▀▀████████████▙▄▖                        ▗▄▟████████████▀▀▘        ",
"             ▝▀▀████████████▙▄                ▄▟████████████▀▀▘             ",
"                  ▝▀▀████████████▙▖      ▗▟████████████▀▀▘                  ",
"                       ▝▀▀████████████▟████████████▀▀▘                      ",
"                            ▝▀▀████████████████▀▀▘                          ",
"                                  ▝▀████████▀▘                              ",
"                                      ▝▀██▀▘                                ",
].join("\n");

// Stalactites — jagged cave-ceiling silhouette running across the top edge.
// Designed as multiple density rows; renders heavier than a single row.
window.NW_STALACTITES = [
"██▓▓▒▒░░  ▓▓██▓▓▒░  ████▓▓▒░  ██▓▒░  ███▓▓▒░░  ██▓▒░  ████▓▓▒░    ██▓▓▒░  ████▓▓▒░  ██▓▒░  ███▓▓▒░░  ██▓▒░  ████▓▓▒░  ██▓▒░  ██████▓▓▒░  ███▓▒░  ████▓▓▒░  ██▓▒░",
"██▓▒░     ▓██▓▒░     ███▓▒░    █▓▒░    ██▓▒░    █▓░    ███▓▒░       ██▓▒░    ███▓▒░    █▓░    ██▓▒░    █▓░    ███▓▒░    █▓░    ████▓▒░    ██▓░    ███▓▒░    █▓░  ",
" █▓▒░      ██▓░       ██▓░      █▒░     █▓░      ▓░     ██▓░         █▓░      ██▓░      ▒      █▓░     ▒      ██▓░       ▒      ███▓░      █▒░     ██▓░      ▒   ",
"  █▒        █▒         █▒        ▒                       █▒           ▒        █▒                                █▒              ██▒         ▒      █▒            ",
"   ▒                    ▒                                                                                                          ▒                                ",
].join("\n");

// Gothic skyline — cathedral spires, gargoyles, arched windows, water-towers.
window.NW_SKYLINE = [
"        ▲                              ▲▲                                  ▲                       ▲▲                              ▲                       ▲▲                ▲     ",
"       ▲█▲                            ▲██▲                                ▲█▲                     ▲██▲                            ▲█▲                     ▲██▲              ▲█▲   ",
"       ███                ▲▲          █▟█             ▲                   ███          ▲▲         █▟█             ▲                ███          ▲▲         █▟█              ███   ",
"   ▄   ▐█▌    ▄▄▄▄       ███▄        ▟███▙   ▄▄▄▄▄   ███   ▄▖   ▄▄▄▄      ▐█▌   ▄▄▄    ███▄      ▟███▙  ▄▄▄▄▄    ███   ▄▖    ▄▄▄    ▐█▌  ▄▄▄    ███▄      ▟███▙  ▄▄▄▄▄    ▄ ▐█▌    ",
"  ▟█▙  ▐█▌   ▟████▙    ▄█▟████▖     ▟█████▙ ▟██████▙ █▟█  ▟██▖ ▟████▙     ▐█▌  ▟██▙   ▄█▟████▖   ▟█████▙▟██████▙ █▟█  ▟██▖  ▟████▙  ▐█▌ ▟██▙  ▄█▟████▖   ▟█████▙▟██████▙ ▟██▟█▙    ",
" ▟█▐█▙▖▐█▌▗▄▟▌◊◊◊▐█▙▄▖▟█▐█████▙▖▗▄▟▌◊◊◊▐█▙▄▟█▐█████▙▖█▟▙▟▌◊◊◊▐▙▟████▙▖▗▄▟▌◊◊◊▐▙▟████▙▟█▐█████▙▖▗▄▟▌◊◊◊▐█▙▄▟█▐█████▙▖█▟▙▟▌◊◊◊▐▙▟████▙▖▗▄▟▌◊◊◊▐▙▟████▙▟█▐█████▙▖▗▄▟▌◊◊◊▐█▙▄▟▌◊◊◊▐▙▖  ",
"▄██▟███▟█▌█▌◊⌂◊◊⌂◊▐█▟████▟█████▙▄▌◊⌂◊◊⌂◊▐██▟████▟████▟███▌◊⌂◊⌂◊▐██████▟▌◊⌂◊◊⌂◊▐██████▟█████▟█████▙▄▌◊⌂◊◊⌂◊▐██▟████▟████▟███▌◊⌂◊⌂◊▐██████▟▌◊⌂◊◊⌂◊▐██████▟█████▟█████▙▄▌◊⌂◊◊⌂◊▐███▙▄▖",
].join("\n");

// Sleek aggressive vehicle silhouette (long, low, finned — generic, not a specific car)
window.NW_VEHICLE = [
"               ▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁ ",
"         ▁▁▁▟▀▘                                  ▝▀▙▁▁▁",
"   ▁▁▁▁▟▀▘                                              ▝▀▙▁▁▁▁▁▁▁▁  ",
" ▟▀▘                                                                ▀▀▀▀▀▀▙▁",
"▐▌  ╭───╮                                                        ╭───╮       ▝▙",
" ▜█▟┤ ◉ ├▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟┤ ◉ ├▟▟▟▟▟▟▟▟▟▘ ",
"    ╰───╯                                                        ╰───╯",
].join("\n");

// Throwing weapon — angular diamond/blade, generic (not a specific silhouette)
window.NW_BLADE = [
"     ▲     ",
"    ╱│╲    ",
"   ╱ │ ╲   ",
"  ╱  ◆  ╲  ",
" ╱   │   ╲ ",
"◀━━━━┿━━━━▶",
" ╲   │   ╱ ",
"  ╲  ◆  ╱  ",
"   ╲ │ ╱   ",
"    ╲│╱    ",
"     ▼     ",
].join("\n");

// Grappling hook — claws + cable
window.NW_GRAPPLE = [
"  ▐    ▐  ",
"  ╲╲  ╱╱  ",
"   ╲╲╱╱   ",
"   ╭──╮   ",
"   │  │   ",
"   ╰┬┬╯   ",
"    ││    ",
"    ││    ",
"    ╰╯    ",
].join("\n");

// Tactical incident-feed entries — drift through the side panel
window.NW_FEED = [
  "03:42 · sector 7 · clear",
  "03:43 · motion baseline · nominal",
  "03:44 · uplink #11 · stable",
  "03:45 · perimeter array · armed",
  "03:46 · rooftop cam 04 · clear",
  "03:47 · cold-spot scan · negative",
  "03:48 · subway grate · idle",
  "03:49 · port band 5 · quiet",
  "03:50 · vault seal · intact",
  "03:51 · refinery row · clear",
  "03:52 · 6th & main · 2 civ, walking",
  "03:53 · drone tether · taut",
  "03:54 · audio bin 12 · sub-threshold",
  "03:55 · cargo manifest delta · null",
  "03:56 · north pier · clear",
  "03:57 · scanner sweep · complete",
  "03:58 · sector 7 · clear",
  "03:59 · power grid · 99.4%",
  "04:00 · top of the hour · all green",
  "04:01 · long-range thermal · negative",
  "04:02 · alley 14 · 1 civ, idle",
  "04:03 · river mouth · clear",
  "04:04 · counter-intel scrape · 0 hits",
  "04:05 · transponder ping · matched",
  "04:06 · cell tower 9 · nominal",
  "04:07 · uplink #11 · stable",
];

// ─────────────────────────────────────────────────────────────────────────────
// KINETIC — concentric web/lattice (placeholder; user will swap in own logo)
// ─────────────────────────────────────────────────────────────────────────────
window.KN_LOGO = [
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
"      ╱       ╰╯       │        ╰╮       ╲      ",
"     ╱       ╱         │         ╲       ╲     ",
"            ╱          │          ╲            ",
].join("\n");

// Web strands radiating from corners — large diagonal cables
window.KN_STRAND_TL = [
"╲",
" ╲",
"  ╲",
"   ╲",
"    ╲",
"     ╲   ╲",
"      ╲   ╲",
"       ╲   ╲",
"        ╲   ╲",
"         ╲   ╲",
"          ╲   ╲",
"           ╲   ╲     ╲",
"            ╲   ╲     ╲",
"             ╲   ╲     ╲",
].join("\n");
window.KN_STRAND_TR = [
"            ╱",
"           ╱",
"          ╱",
"         ╱",
"        ╱",
"   ╱   ╱",
"  ╱   ╱",
" ╱   ╱",
"╱   ╱",
"   ╱",
"  ╱",
" ╱     ╱",
"╱     ╱",
"     ╱",
].join("\n");

// Bigger web strand: spans more of the screen
window.KN_STRAND_BIG = [
"╲           ╲                                                              ╱           ╱",
" ╲           ╲                                                            ╱           ╱ ",
"  ╲           ╲                                                          ╱           ╱  ",
"   ╲           ╲                                                        ╱           ╱   ",
"    ╲           ╲                                                      ╱           ╱    ",
].join("\n");

// Rooftop skyline — varied buildings with antennas, water-towers, billboards
window.KN_SKYLINE = [
"                 ╷                                            ╷                                                                  ╷                                                ╷                                                                  ╷                                ",
"                ┌┴┐         ╶─╮                              ┌┴┐         ╶─╮                                                     ┌┴┐                                            ┌┴┐         ╶─╮                                                     ┌┴┐                              ",
"       ╭─╮     ┌┘ └┐       ╭╴┴╴╮                    ╭─╮     ┌┘ └┐       ╭╴┴╴╮                                            ╭─╮    ┌┘ └┐                                   ╭─╮     ┌┘ └┐       ╭╴┴╴╮                                            ╭─╮    ┌┘ └┐                              ",
"       │ │     │ ▢ │       │ ▢ │                    │ │     │ ▢ │       │ ▢ │             ╭───╮                          │ │    │ ▢ │      ╭───╮                        │ │     │ ▢ │       │ ▢ │             ╭───╮                          │ │    │ ▢ │      ╭───╮                ",
"       ╰─╯  ┌──┴───┴──┐    ╰───╯  ┌────────┐        ╰─╯  ┌──┴───┴──┐    ╰───╯  ┌────────┐  │ ╶─┤      ┌──────────┐        ╰─╯ ┌──┴───┴──┐   │ ╶─┤      ┌─────────┐       ╰─╯  ┌──┴───┴──┐    ╰───╯  ┌────────┐  │ ╶─┤      ┌──────────┐        ╰─╯ ┌──┴───┴──┐   │ ╶─┤      ┌─────────┐",
"    ┌──┤    │ ▢ ▢ ▢ ▢ │   ┌────┐  │ ▢ ▢  ▢ │     ┌──┤    │ ▢ ▢ ▢ ▢ │   ┌────┐  │ ▢ ▢  ▢ │  │   │   ┌──┤ ▢ ▢  ▢  ▢ │     ┌──┤    │ ▢ ▢ ▢ ▢ │  │   │   ┌──┤ ▢ ▢  ▢ │    ┌──┤    │ ▢ ▢ ▢ ▢ │   ┌────┐  │ ▢ ▢  ▢ │  │   │   ┌──┤ ▢ ▢  ▢  ▢ │     ┌──┤    │ ▢ ▢ ▢ ▢ │  │   │   ┌──┤ ▢ ▢  ▢ │",
"────┘  │    │ ▢ ▢ ▢ ▢ │   │ ▢▢ │  │ ▢ ▢  ▢ │─────┘  │    │ ▢ ▢ ▢ ▢ │   │ ▢▢ │  │ ▢ ▢  ▢ │──┤   ├───┘  │ ▢ ▢  ▢  ▢ │─────┘  │    │ ▢ ▢ ▢ ▢ │──┤   ├───┘  │ ▢ ▢  ▢ │────┘  │    │ ▢ ▢ ▢ ▢ │   │ ▢▢ │  │ ▢ ▢  ▢ │──┤   ├───┘  │ ▢ ▢  ▢  ▢ │─────┘  │    │ ▢ ▢ ▢ ▢ │──┤   ├───┘  │ ▢ ▢  ▢ │",
].join("\n");

// Web-shooter device — cylindrical wrist module, decorative
window.KN_WEBSHOOTER = [
"      ╶─────╴ web-shooter mk.iv ╶─────╴",
"   ┌─────────────────────────────────┐",
" ╭─┤ ◉ ─ ⬢ ─ ◯ ──┐ │ ┌── ◯ ─ ⬢ ─ ◉ ├─╮",
" │ │   ──────────  ║║║  ──────────   │ │═════►",
" ╰─┤ ◯ ─ ⬢ ─ ◉ ──┘ │ └── ◉ ─ ⬢ ─ ◯ ├─╯",
"   └─────────────────────────────────┘",
"        ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔",
].join("\n");

// Web reticle — targeting brackets used as decoration
window.KN_RETICLE = [
"┌──┐         ┌──┐",
"└   ─   +   ─   ┘",
"   ─    ┼    ─   ",
"┌   ─   +   ─   ┐",
"└──┘         └──┘",
].join("\n");

// VEX one-liners
window.KN_VEX_LINES = [
  "VEX: perimeter's clear, you're good.",
  "VEX: that commit looked clean.",
  "VEX: heads up, postgres is running hot.",
  "VEX: rooftop wind's at twelve. you'll feel it.",
  "VEX: ping just touched 4ms. nice.",
  "VEX: webcache is at 91%. want me to flush?",
  "VEX: nothing on the scanner. quiet night.",
  "VEX: traffic on 6th is locking up again.",
  "VEX: i love this view, by the way.",
  "VEX: cpu's chill. fan's not even spinning.",
  "VEX: btw your laundry's done. just saying.",
  "VEX: little drift on the gyro. recalibrating.",
  "VEX: that PR's green across the board.",
  "VEX: signal solid. you're swinging on rails.",
];

// ─────────────────────────────────────────────────────────────────────────────
// COMMAND ART — printed in the terminal body by immersive commands
// ─────────────────────────────────────────────────────────────────────────────

// `signal` — a searchlight projecting the watch-emblem into the cave ceiling
window.NW_SIGNAL = [
"                    ▁▁▄▄▄▄▄▄▄▄▁▁                    ",
"                ▗▟▀▀            ▀▀▙▖                ",
"              ▟▀     ◣▆▆▆▆▆▆▆◢     ▀▙              ",
"             ▐    ◢▆▀         ▀▆◣    ▌             ",
"             ▐   ▆▀   E M B L E M   ▀▆   ▌             ",
"              ▜▖    ◥▆▆▆▆▆▆▆◤    ▗▛              ",
"                ▝▜▙▖▁        ▁▗▟▛▘                ",
"          ╲╲      ▝▀▀▜▆▆▆▆▆▜▀▀▘      ╱╱          ",
"           ╲ ╲        ╲│╱        ╱ ╱           ",
"            ╲ ╲       ╲│╱       ╱ ╱            ",
"             ╲ ╲      ╲│╱      ╱ ╱             ",
"          ▁▁▁▁▟▆▆▆▆▆▆▆▆█▆▆▆▆▆▆▆▆▙▁▁▁▁          ",
"        ▟▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▆▙        ",
"       ▕  P R O J E C T O R  ·  R O O F  ▏       ",
].join("\n");

// `garage` — the vehicle resting in a lit bay, floodlights flaring
window.NW_GARAGE = [
"        ◹ ░░░░░░░  B A Y · 0 1  ░░░░░░░ ◺        ",
"         ╲╲                            ╱╱         ",
"          ╲╲     ▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁     ╱╱          ",
"       ▁▁▁▟▀▀▘                   ▝▀▀▙▁▁▁       ",
"     ▟▀▀▘                              ▝▀▀▙     ",
"    ▐▌    ╭───╮                  ╭───╮    ▐▌    ",
"     ▜██▟─┤ ◉ ├▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟▟─┤ ◉ ├▟▟██▛     ",
"        ╰───╯                  ╰───╯           ",
"   ▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔▔   ",
"              f l o o d l i t                    ",
].join("\n");

// `swing` — web-slinger arcing off a strand (geometric, stylised)
window.KN_SLINGER = [
"  ╲                                               ",
"   ╲  ╲                                           ",
"    ╲  ╲   ╲                                       ",
"     ╲  ╲   ╲  ╲                                   ",
"      ╲  ╲   ╲   ╲ ╲                               ",
"       ╲  ╲   ╲   ╲  ╲╲                            ",
"        ╲  ╲   ╲   ╲  ╲ ╲╲                         ",
"         ╲  ╲   ╲   ╲  ╲  ◍                        ",
"          ╲  ╲   ╲   ╲ ╱▔◣▔╲                       ",
"           ╲  ╲   ╲   ◇  │  ◇                      ",
"            ╲  ╲   ╲ ╱ ╲ │ ╱ ╲                     ",
"             ╲  ╲   ◞   ╲│╱   ◟                    ",
"              ╲  ╲     ╱   ╲                       ",
].join("\n");

// `web` — a fired web-line splattering on a surface
window.KN_WEBSHOT = [
"  ◉═══════════════════════════════════════╗      ",
"   ╲    ╱╲    ╱╲    ╱╲    ╱╲    ╱╲    ╱    ╳      ",
"    ╲  ╱  ╲  ╱  ╲  ╱  ╲  ╱  ╲  ╱  ╲  ╱   ╱ ╲     ",
"     ╲╱    ╲╱    ╲╱    ╲╱    ╲╱    ╲╱   ◇───◇    ",
"     ╱╲    ╱╲    ╱╲    ╱╲    ╱╲    ╱╲   ╲   ╱    ",
"    ╱  ╲  ╱  ╲  ╱  ╲  ╱  ╲  ╱  ╲  ╱  ╲   ╲ ╱     ",
"   ╱    ╲╱    ╲╱    ╲╱    ╲╱    ╲╱    ╲   ╳      ",
].join("\n");
