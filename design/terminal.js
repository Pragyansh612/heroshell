/* ─────────────────────────────────────────────────────────────────────────
 * HeroShell · terminal data
 *
 * Themed responses for the interactive prompt + frame data for the
 * startup cinematic and theme-switch transition.
 *
 * Every string here is plain text; rendering colorizes through inline
 * <span class="t-..."> tokens injected by app.js via a tiny markup parser:
 *
 *   {p:..}  = primary (amber for nightwatch, red for kinetic)
 *   {a:..}  = alert (red, urgent)
 *   {w:..}  = warning (dim amber / yellow)
 *   {d:..}  = dim text / secondary
 *   {m:..}  = metadata / faint
 *   {b:..}  = bold white primary data
 *   {L:..}  = panel line (faded border color)
 *   {l:..}  = "live" pulsing token
 *
 * Theme-aware tokens can be inserted with two-tone form:  {p:a||b}
 *   first half = NIGHTWATCH text, second half = KINETIC text.
 * ───────────────────────────────────────────────────────────────────────── */

const TERMINAL = (() => {

  // ── Terminology dictionaries (also surfaced in the Design System table) ──
  const VOCAB = [
    ['Repository',           'CASE FILE',           'GRID PROJECT'],
    ['Branch',               'OPERATIVE',           'THREAD'],
    ['Uncommitted changes',  'UNSECURED EVIDENCE',  'UNSAVED LINES'],
    ['Containers',           'NIGHT-UNITS',         'ACTIVE UNITS'],
    ['Running',              'UNITS ACTIVE',        'UNITS ONLINE'],
    ['Stopped',              'UNIT OFFLINE',        'UNIT DOWN'],
    ['Open tasks',           'OPEN CASES',          'ACTIVE MISSIONS'],
    ['Completed',            'CASE CLOSED',         'MISSION COMPLETE'],
    ['System health',        'THREAT LEVEL',        'SIXTH-SENSE'],
    ['CPU',                  'PROCESSING LOAD',     'PROCESSING'],
    ['RAM',                  'MEMORY ALLOCATION',   'MEMORY'],
    ['Disk',                 'STORAGE CAPACITY',    'STORAGE'],
    ['Network',              'SURVEILLANCE GRID',   'SIGNAL GRID'],
    ['Error',                'CRITICAL ANOMALY',    'SYSTEM ALERT'],
    ['Warning',              'CAUTION FLAG',        'HEADS UP'],
    ['Success',              'OBJECTIVE SECURED',   'LOCKED IN'],
    ['Loading',              'SCANNING',            'SCANNING'],
    ['SSH',                  'REMOTE UPLINK',       'REMOTE LINK'],
    ['git push',             'EVIDENCE FILED',      'SYNCED OUT'],
    ['git pull',             'INTEL UPDATE',        'SYNCED IN'],
  ];

  // ── Prompt strings ───────────────────────────────────────────────────────
  const PROMPT = {
    nightwatch: `{p:[◈ NIGHTWATCH]} {d:agent@watch}:{b:~/projects/keytake-ai} {L:·} {p:OPERATIVE:}{b:feature-auth}{p: ▰} {L:·} {m:14:22} {p:▸} `,
    kinetic:    `{p:[● KINETIC]}   {d:kid@grid}:{b:~/projects/keytake-ai}   {L:·} {p:THREAD:}{b:feature-auth}{p: ●} {L:·} {m:14:22} {p:▸} `,
  };

  // ── Default dashboard — 'hero' ───────────────────────────────────────────
  const HERO = {
    nightwatch: `
{p:┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓}
{p:┃} {b:CASE FILE · KEYTAKE-AI}                            {m:14:22}   {p:THREAT: }{l:▰ NOMINAL}  {p:┃}
{p:┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫}
{p:┃}                                                                              {p:┃}
{p:┃}  {p:OPERATIVE}      {b:feature-auth}   {p:▰ CLEAN}                                          {p:┃}
{p:┃}  {p:EVIDENCE}       {b:4 items unsecured}   {m:last filed 11:48}                            {p:┃}
{p:┃}                                                                              {p:┃}
{p:┃} {p:━━ SURVEILLANCE GRID ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━} {p:┃}
{p:┃}   {p:▰} {b:postgres       }  {p:UNIT ACTIVE}    {m:· port 5432   uptime 18h          }    {p:┃}
{p:┃}   {p:▰} {b:redis          }  {p:UNIT ACTIVE}    {m:· port 6379   uptime 18h          }    {p:┃}
{p:┃}   {p:▰} {b:api-gateway    }  {p:UNIT ACTIVE}    {m:· port 8080   uptime 18h          }    {p:┃}
{p:┃}   {w:◈} {b:worker-queue   }  {w:UNIT OFFLINE}   {m:· last seen 09:14                 }    {p:┃}
{p:┃}                                                                              {p:┃}
{p:┃} {p:━━ OPEN CASES ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━} {p:┃}
{p:┃}   {m:#142}  {b:patch auth token refresh        }   {a:HIGH}                            {p:┃}
{p:┃}   {m:#138}  {b:reduce p99 on /search           }   {w:MED }                            {p:┃}
{p:┃}   {m:#131}  {b:flaky test in billing.spec.ts   }   {w:MED }                            {p:┃}
{p:┃}   {m:#127}  {b:add tracing to gateway          }   {d:LOW }                            {p:┃}
{p:┃}                                                                              {p:┃}
{p:┃} {p:━━ RECOMMENDED ACTIONS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━} {p:┃}
{p:┃}   {p:[1] DEPLOY}   {b:push feature-auth → staging}                                  {p:┃}
{p:┃}   {p:[2] SECURE}   {b:commit 4 evidence items}                                      {p:┃}
{p:┃}   {p:[3] SWEEP }   {b:restart worker-queue}                                         {p:┃}
{p:┃}                                                                              {p:┃}
{p:┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛}
`,

    kinetic: `
{p:╭──────────────────────────────────────────────────────────────────────────────╮}
{p:│} {b:GRID PROJECT · KEYTAKE-AI}                           {m:14:22}  {p:SIXTH-SENSE: }{l:● CLEAR} {p:│}
{p:├──────────────────────────────────────────────────────────────────────────────┤}
{p:│}                                                                              {p:│}
{p:│}  {p:THREAD}        {b:feature-auth}   {p:● CLEAN}                                          {p:│}
{p:│}  {p:UNSAVED}       {b:4 lines}        {m:last saved 11:48}                                {p:│}
{p:│}                                                                              {p:│}
{p:│} {p:── SIGNAL GRID ──────────────────────────────────────────────────────────────} {p:│}
{p:│}   {p:●} {b:postgres       }  {p:UNIT ONLINE}    {m:· port 5432   up 18h               }    {p:│}
{p:│}   {p:●} {b:redis          }  {p:UNIT ONLINE}    {m:· port 6379   up 18h               }    {p:│}
{p:│}   {p:●} {b:api-gateway    }  {p:UNIT ONLINE}    {m:· port 8080   up 18h               }    {p:│}
{p:│}   {w:◐} {b:worker-queue   }  {w:UNIT DOWN}      {m:· last seen 09:14                  }    {p:│}
{p:│}                                                                              {p:│}
{p:│} {p:── ACTIVE MISSIONS ──────────────────────────────────────────────────────────} {p:│}
{p:│}   {m:#142}  {b:patch auth token refresh        }   {a:HIGH}                            {p:│}
{p:│}   {m:#138}  {b:reduce p99 on /search           }   {w:MED }                            {p:│}
{p:│}   {m:#131}  {b:flaky test in billing.spec.ts   }   {w:MED }                            {p:│}
{p:│}   {m:#127}  {b:add tracing to gateway          }   {d:LOW }                            {p:│}
{p:│}                                                                              {p:│}
{p:│} {p:── SUGGESTED MOVES ──────────────────────────────────────────────────────────} {p:│}
{p:│}   {p:[1] SHIP }   {b:push feature-auth → staging}                                   {p:│}
{p:│}   {p:[2] SAVE }   {b:commit 4 unsaved lines}                                        {p:│}
{p:│}   {p:[3] CHECK}   {b:restart worker-queue}                                          {p:│}
{p:│}                                                                              {p:│}
{p:╰──────────────────────────────────────────────────────────────────────────────╯}
`,
  };

  // ── 'hero status' ─────────────────────────────────────────────────────────
  const STATUS = {
    nightwatch: `
{p:┏━ BATCOMPUTER DIAGNOSTICS ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓}
{p:┃}                                                                            {p:┃}
{p:┃}  {p:PROCESSING LOAD}   {b:18%}   {p:▰▰░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░}  {p:┃}
{p:┃}  {p:MEMORY ALLOC. }   {b:12.4 / 32.0 GB}                                       {p:┃}
{p:┃}  {p:STORAGE CAP.  }   {b:421 / 932 GB}     {m:45% engaged}                       {p:┃}
{p:┃}  {p:UPLINK LATENCY}   {b:38ms}             {p:▰ STABLE}                          {p:┃}
{p:┃}  {p:KERNEL        }   {b:Linux 6.8.0}      {m:#42 SMP x86_64}                    {p:┃}
{p:┃}  {p:SHELL         }   {b:zsh 5.9}          {m:posix-compatible}                  {p:┃}
{p:┃}  {p:LOCAL ADDRESS }   {b:10.0.4.118}       {m:eth0}                              {p:┃}
{p:┃}  {p:UPTIME        }   {b:18d 04:11:42}                                          {p:┃}
{p:┃}                                                                            {p:┃}
{p:┗━━ ALL TACTICAL SYSTEMS NOMINAL ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛}
`,
    kinetic: `
{p:╭── SIXTH-SENSE SCAN ─────────────────────────────────────────────────────────╮}
{p:│}                                                                            {p:│}
{p:│}  {p:PROCESSING}     {b:18%}    {p:▮▮░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░}  {p:│}
{p:│}  {p:MEMORY    }     {b:12.4 / 32.0 GB}                                        {p:│}
{p:│}  {p:STORAGE   }     {b:421 / 932 GB}     {m:45% used}                            {p:│}
{p:│}  {p:LINK PING }     {b:38ms}             {p:● STRONG}                            {p:│}
{p:│}  {p:KERNEL    }     {b:Linux 6.8.0}      {m:#42 SMP x86_64}                      {p:│}
{p:│}  {p:SHELL     }     {b:zsh 5.9}          {m:posix-compatible}                    {p:│}
{p:│}  {p:LOCAL IP  }     {b:10.0.4.118}       {m:eth0}                                {p:│}
{p:│}  {p:UPTIME    }     {b:18d 04:11:42}                                            {p:│}
{p:│}                                                                            {p:│}
{p:╰── ALL SUIT SYSTEMS LOOK GOOD ──────────────────────────────────────────────╯}
`,
  };

  // ── 'hero doctor' ─ progressive frames (final shown after a beat) ─────────
  // Each entry: array of frames played in order. First frame ≤ 100ms.
  const DOCTOR = {
    nightwatch: [
      `{p:SYSTEMS DIAGNOSTIC · sweep beginning ...}`,
      `{p:SYSTEMS DIAGNOSTIC}
{p:▰} {b:python 3.12.1            }  {p:NOMINAL}
{d:░ scanning docker daemon ...}`,
      `{p:SYSTEMS DIAGNOSTIC}
{p:▰} {b:python 3.12.1            }  {p:NOMINAL}
{p:▰} {b:docker 24.0.7            }  {p:NOMINAL}
{p:▰} {b:git 2.43.0               }  {p:NOMINAL}
{d:░ scanning postgres uplink ...}`,
      `{p:SYSTEMS DIAGNOSTIC}
{p:▰} {b:python 3.12.1            }  {p:NOMINAL}
{p:▰} {b:docker 24.0.7            }  {p:NOMINAL}
{p:▰} {b:git 2.43.0               }  {p:NOMINAL}
{w:◈} {b:postgres uplink          }  {w:CAUTION FLAG}    {m:· latency 312ms (>200ms target)}
{d:░ scanning redis ...}`,
      `{p:SYSTEMS DIAGNOSTIC}
{p:▰} {b:python 3.12.1            }  {p:NOMINAL}
{p:▰} {b:docker 24.0.7            }  {p:NOMINAL}
{p:▰} {b:git 2.43.0               }  {p:NOMINAL}
{w:◈} {b:postgres uplink          }  {w:CAUTION FLAG}    {m:· latency 312ms (>200ms target)}
{p:▰} {b:redis 7.2                }  {p:NOMINAL}
{a:!} {b:worker-queue             }  {a:CRITICAL ANOMALY} {m:· unit offline since 09:14}
{p:▰} {b:disk capacity            }  {p:NOMINAL}        {m:· 45% engaged}
{p:▰} {b:remote uplink            }  {p:NOMINAL}        {m:· 38ms · stable}

{p:━━ SWEEP COMPLETE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━}
{p:▰} {b:6 systems nominal     } {w:◈} {b:1 caution flag     } {a:!} {b:1 critical anomaly}

{p:RECOMMENDED ACTIONS}
  {p:[1] PURGE}   {b:restart worker-queue}     {a:[!] confirmation required}
  {p:[2] TRACE}   {b:investigate postgres latency}
  {p:[3] BRIEF}   {b:open evidence on worker-queue downtime}`
    ],
    kinetic: [
      `{p:SUIT DIAGNOSTICS · running ...}`,
      `{p:SUIT DIAGNOSTICS}
{p:●} {b:python 3.12.1            }  {p:ONLINE}
{d:○ checking docker ...}`,
      `{p:SUIT DIAGNOSTICS}
{p:●} {b:python 3.12.1            }  {p:ONLINE}
{p:●} {b:docker 24.0.7            }  {p:ONLINE}
{p:●} {b:git 2.43.0               }  {p:ONLINE}
{d:○ feeling out the postgres link ...}`,
      `{p:SUIT DIAGNOSTICS}
{p:●} {b:python 3.12.1            }  {p:ONLINE}
{p:●} {b:docker 24.0.7            }  {p:ONLINE}
{p:●} {b:git 2.43.0               }  {p:ONLINE}
{w:◐} {b:postgres link            }  {w:HEADS UP}     {m:· 312ms — a little slow}
{d:○ pinging redis ...}`,
      `{p:SUIT DIAGNOSTICS}
{p:●} {b:python 3.12.1            }  {p:ONLINE}
{p:●} {b:docker 24.0.7            }  {p:ONLINE}
{p:●} {b:git 2.43.0               }  {p:ONLINE}
{w:◐} {b:postgres link            }  {w:HEADS UP}     {m:· 312ms — a little slow}
{p:●} {b:redis 7.2                }  {p:ONLINE}
{a:✕} {b:worker-queue             }  {a:SYSTEM ALERT} {m:· down since 09:14}
{p:●} {b:storage                  }  {p:ONLINE}       {m:· 45% used}
{p:●} {b:remote link              }  {p:ONLINE}       {m:· 38ms · steady}

{p:── SCAN COMPLETE ────────────────────────────────────────────────────────────}
{p:●} {b:6 systems good   } {w:◐} {b:1 heads up   } {a:✕} {b:1 alert}

{p:VEX:} {b:Looks like worker-queue went quiet. Want me to bring it back online?}

{p:SUGGESTED MOVES}
  {p:[1] BOOT }   {b:restart worker-queue}   {a:[!] confirm}
  {p:[2] TRACE}   {b:dig into postgres latency}
  {p:[3] LOG  }   {b:open report on worker-queue}`
    ],
  };

  // ── `help` ────────────────────────────────────────────────────────────────
  const HELP = {
    nightwatch: `
{p:━━ COMMAND REGISTRY ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━}
  {p:hero            } {d:· tactical briefing for the active case}
  {p:hero status     } {d:· batcomputer diagnostics}
  {p:hero doctor     } {d:· full systems sweep}
  {p:hero nightwatch } {d:· remain in current operational mode}
  {p:hero kinetic    } {d:· transition to alternate operator}
  {p:clear           } {d:· wipe the screen}
  {p:ls · git status · whoami · pwd · date}  {d:· standard linux commands, themed}
{p:━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━}
{m:All Linux commands work normally underneath. The theme is the layer.}
`,
    kinetic: `
{p:── COMMAND REGISTRY ─────────────────────────────────────────────────────────}
  {p:hero            } {d:· quick briefing for the active grid project}
  {p:hero status     } {d:· suit diagnostic scan}
  {p:hero doctor     } {d:· full suit sweep}
  {p:hero kinetic    } {d:· stay in current mode}
  {p:hero nightwatch } {d:· switch to the other operator}
  {p:clear           } {d:· wipe the screen}
  {p:ls · git status · whoami · pwd · date}  {d:· standard linux, just dressed up}
{p:─────────────────────────────────────────────────────────────────────────────}
{p:VEX:} {b:Try 'hero' for the dashboard, or 'hero doctor' if anything feels off.}
`,
  };

  // ── small commands ────────────────────────────────────────────────────────
  const LS = `{p:src/}            {p:tests/}          {p:docker-compose.yml}   {p:README.md}
{p:.github/}        {p:scripts/}        {p:pyproject.toml}      {p:.gitignore}
{p:docs/}           {p:.venv/}          {b:hero.py}              {d:LICENSE}`;

  const GIT_STATUS = {
    nightwatch: `{p:CASE FILE STATUS}
  {p:OPERATIVE:} {b:feature-auth}
  {p:OBJECTIVE:} commit 2 ahead, 0 behind {d:origin/feature-auth}

{p:UNSECURED EVIDENCE} {m:(staged for filing)}
  {p:M} src/auth/refresh.py
  {p:M} src/auth/__init__.py

{p:UNSECURED EVIDENCE} {m:(unstaged)}
  {w:M} tests/test_refresh.py
  {w:?} src/auth/_legacy.py

{m:Use "hero secure" to file 4 items of evidence.}`,
    kinetic: `{p:GRID PROJECT STATUS}
  {p:THREAD:}    {b:feature-auth}
  {p:STATE:}     2 ahead, 0 behind {d:origin/feature-auth}

{p:UNSAVED LINES} {m:(staged)}
  {p:M} src/auth/refresh.py
  {p:M} src/auth/__init__.py

{p:UNSAVED LINES} {m:(not yet staged)}
  {w:M} tests/test_refresh.py
  {w:?} src/auth/_legacy.py

{p:VEX:} {b:Want me to ship the 4 unsaved lines?}`,
  };

  const WHOAMI = {
    nightwatch: `{p:OPERATIVE PROFILE}
  {p:CALLSIGN  } {b:agent}
  {p:CLEARANCE } {b:level-5 / detective}
  {p:STATION   } {b:watch-tower · ~/projects/keytake-ai}
  {p:STATUS    } {p:▰ ON DUTY}`,
    kinetic: `{p:OPERATOR}
  {p:HANDLE   } {b:kid}
  {p:SUIT     } {b:Mk IV · vex-os}
  {p:LOCATION } {b:grid-side · ~/projects/keytake-ai}
  {p:STATUS   } {p:● READY}`,
  };

  const PWD = `{b:/home/agent/projects/keytake-ai}`;

  const NOT_FOUND = {
    nightwatch: (cmd) => `{a:! CRITICAL ANOMALY} {d:· command not recognized: }{b:${cmd}}
{m:Try 'hero' to see what's possible.}`,
    kinetic: (cmd) => `{a:✕ SYSTEM ALERT} {d:· don't know that one: }{b:${cmd}}
{p:VEX:} {b:Try 'hero' — it's a good place to start.}`,
  };

  // ── Startup cinematic frames (8 frames each) ──────────────────────────────
  // Frames are full screen contents. Empty lines preserved.
  // NIGHTWATCH is deliberate (longer between frames). KINETIC is fast.

  const CINEMATIC = {
    nightwatch: {
      stamps: [0, 220, 460, 760, 1100, 1480, 1900, 2350],
      frames: [
        // F1 — first signal in the dark
        `

                                  {l:▰}

                          {m:· uplink establishing ·}
`,
        // F2 — systems coming up
        `
{m:[t+0.22]} {p:powering tactical bus     }{p:.........................} {p:[ONLINE]}
{m:[t+0.22]} {p:loading shell core         }{p:.........................} {p:[ONLINE]}
{m:[t+0.22]} {d:scanning theme registry    }{d:.........................} {d:..}
`,
        // F3 — atmosphere set; readable
        `
{m:[t+0.22]} {p:powering tactical bus     }{p:.........................} {p:[ONLINE]}
{m:[t+0.22]} {p:loading shell core         }{p:.........................} {p:[ONLINE]}
{m:[t+0.46]} {p:scanning theme registry    }{p:.........................} {p:[ONLINE]}
{m:[t+0.46]} {p:engaging operator profile  }{p:.........................} {p:[ ARMED]}
{m:[t+0.46]} {d:bringing optics up         }{d:.........................} {d:..}
`,
        // F4 — visor logo flickers in
        `
                  {p:    ▟████████████████▙}
                  {p:   ████              ████}
                  {p:   ███    ▂▂▂▂▂▂▂▂    ███}
                  {p:   ███   ▟██████████▙  ███}
                  {p:   ███   ▝▀▀▀▀▀▀▀▀▀▘  ███}
                  {p:   ████              ████}
                  {p:    ▜████████████████▛}

                       {d:· · ·  N I G H T W A T C H  · · ·}
`,
        // F5 — logo stable + WATCH ONLINE banner
        `
                  {p:    ▟████████████████▙}
                  {p:   ████              ████}
                  {p:   ███    ▂▂▂▂▂▂▂▂    ███}
                  {p:   ███   ▟██████████▙  ███}
                  {p:   ███   ▝▀▀▀▀▀▀▀▀▀▘  ███}
                  {p:   ████              ████}
                  {p:    ▜████████████████▛}

                  {p:▰▰▰▰▰▰▰▰  WATCH ONLINE  ▰▰▰▰▰▰▰▰}
                            {m:tactical operations console}
`,
        // F6 — threat assessment crawl
        `
{p:━━ THREAT ASSESSMENT ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━}
  {p:▰} ambient hostility       {p:NOMINAL}    {m:· no inbound traffic detected}
  {p:▰} primary uplink          {p:STABLE}     {m:· 38ms · packets clean}
  {p:▰} encrypted channels      {p:SECURED}    {m:· 4 standing}
  {l:░} surveillance grid        {l:SYNCING}    {m:· 3 of 4 nodes acknowledged}
`,
        // F7 — grid live, briefing ready
        `
{p:━━ THREAT ASSESSMENT ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━}
  {p:▰} ambient hostility       {p:NOMINAL}
  {p:▰} primary uplink          {p:STABLE}     {m:38ms}
  {p:▰} encrypted channels      {p:SECURED}    {m:4 standing}
  {p:▰} surveillance grid       {p:ACTIVE}     {m:· 4 of 4 acknowledged}

           {p:━━ BRIEFING READY ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━}
                {b:WELCOME, DETECTIVE.}  {m:Last session ended 18h ago.}
                           {d:Type 'hero' to begin.}
`,
        // F8 — prompt arrives
        `

           {p:━━ NIGHTWATCH ONLINE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━}
                {b:WELCOME, DETECTIVE.}  {m:Last session ended 18h ago.}
                           {d:Type 'hero' to begin.}


{p:[◈ NIGHTWATCH]} {d:agent@watch}:{b:~/projects/keytake-ai} {L:·} {p:OPERATIVE:}{b:feature-auth}{p: ▰} {L:·} {m:14:22} {p:▸} {l:█}
`,
      ],
    },

    // KINETIC plays noticeably FASTER than NIGHTWATCH
    kinetic: {
      stamps: [0, 120, 240, 380, 560, 760, 1000, 1380],
      frames: [
        // F1
        `

                     {l:●}     {l:○}     {l:○}

                        {m:· suit warming ·}
`,
        // F2
        `
            {m:[+0.12s]}  {p:HUD boot      }{p:>>>>}  {p:[ok]}
            {m:[+0.12s]}  {p:shell link    }{p:>>>>}  {p:[ok]}
            {m:[+0.12s]}  {d:vex handshake }{d:>...}  {d:..}
`,
        // F3
        `
            {m:[+0.12s]}  {p:HUD boot      }{p:>>>>}  {p:[ok]}
            {m:[+0.12s]}  {p:shell link    }{p:>>>>}  {p:[ok]}
            {m:[+0.24s]}  {p:vex handshake }{p:>>>>}  {p:[ok]}
            {m:[+0.24s]}  {p:webware load  }{p:>>>>}  {p:[ok]}
            {m:[+0.24s]}  {d:optics align  }{d:>...}  {d:..}
`,
        // F4 — lattice logo assembles
        `
                          {p:╲   │   ╱}
                           {p:╲ ◢═◣ ╱}
                        {p:───◢═╋═◣───}
                        {p:───◥═╋═◤───}
                           {p:╱ ◥═◤ ╲}
                          {p:╱   │   ╲}

                       {d:· · ·  K I N E T I C  · · ·}
`,
        // F5 — VEX greeting
        `
                          {p:╲   │   ╱}
                           {p:╲ ◢═◣ ╱}
                        {p:───◢═╋═◣───}
                        {p:───◥═╋═◤───}
                           {p:╱ ◥═◤ ╲}
                          {p:╱   │   ╲}

                  {p:●●●●●●●●  SUIT ONLINE  ●●●●●●●●}
                       {p:VEX:} {b:Hey — you back? Let's go.}
`,
        // F6 — quick subsystem check
        `
{p:── SUIT CHECK ───────────────────────────────────────────────────────────────}
  {p:●} sixth-sense        {p:CLEAR}
  {p:●} web-ware           {p:LOADED}
  {p:●} comms link         {p:STRONG}   {m:38ms}
  {l:○} signal grid        {l:SYNCING}   {m:3/4 nodes pinged}
`,
        // F7 — grid live, ready
        `
{p:── SUIT CHECK ───────────────────────────────────────────────────────────────}
  {p:●} sixth-sense        {p:CLEAR}
  {p:●} web-ware           {p:LOADED}
  {p:●} comms link         {p:STRONG}    {m:38ms}
  {p:●} signal grid        {p:LIVE}      {m:4/4 nodes pinged}

           {p:── HUD READY ──────────────────────────────────────}
            {b:GOOD TO SEE YOU.}   {m:Last session was 18h ago.}
                       {p:VEX:} {b:Type 'hero' whenever you're set.}
`,
        // F8 — prompt
        `

           {p:── KINETIC ONLINE ─────────────────────────────────}
            {b:GOOD TO SEE YOU.}   {m:Last session was 18h ago.}
                       {p:VEX:} {b:Type 'hero' whenever you're set.}


{p:[● KINETIC]}   {d:kid@grid}:{b:~/projects/keytake-ai}   {L:·} {p:THREAD:}{b:feature-auth}{p: ●} {L:·} {m:14:22} {p:▸} {l:█}
`,
      ],
    },
  };

  // ── Theme switch transition (NIGHTWATCH ⇄ KINETIC) ────────────────────────
  // Plays as a separate sequence; same structure as cinematic.
  const SWITCH = {
    // FROM nightwatch TO kinetic
    'nightwatch->kinetic': {
      stamps: [0, 50, 220, 420, 620, 820],
      frames: [
        // F1 — 50ms: instant amber flash acknowledging command
        `{p:[◈ NIGHTWATCH]} {d:agent@watch}:{b:~/projects/keytake-ai} {L:·} {p:OPERATIVE:}{b:feature-auth}{p: ▰} {L:·} {m:14:22} {p:▸} {b:hero kinetic}

{p:▰▰▰▰  COMMAND ACKNOWLEDGED  ▰▰▰▰}
{m:initiating operator handover ...}
`,
        // F2 — amber decays
        `
{p:▰} closing tactical channels   {p:[OK]}
{p:▰} releasing surveillance grid {p:[OK]}
{p:▰} archiving case file         {p:[OK]}
{d:░ shutting down watch shell ...}
`,
        // F3 — dark interlude
        `



                              {d:· · ·}

                       {d:transferring to kinetic}

                              {d:· · ·}


`,
        // F4 — KINETIC red comes up
        `
{p:●} bringing HUD online         {p:[ok]}
{p:●} loading webware             {p:[ok]}
{p:●} pinging vex                 {p:[ok]}
{l:○} catching the signal grid    {l:syncing ...}
`,
        // F5 — VEX joins
        `
{p:●} HUD                         {p:[ready]}
{p:●} webware                     {p:[loaded]}
{p:●} vex                         {p:[online]}
{p:●} signal grid                 {p:[live]}

       {p:── KINETIC ONLINE ──────────────────────────────────}
            {p:VEX:} {b:Switched. Same project, different feel.}
                  {m:Your session continues here.}
`,
        // F6 — new prompt, same directory
        `       {p:── KINETIC ONLINE ──────────────────────────────────}
            {p:VEX:} {b:Switched. Same project, different feel.}
                  {m:Your session continues here.}


{p:[● KINETIC]}   {d:kid@grid}:{b:~/projects/keytake-ai}   {L:·} {p:THREAD:}{b:feature-auth}{p: ●} {L:·} {m:14:22} {p:▸} {l:█}
`,
      ],
    },

    'kinetic->nightwatch': {
      stamps: [0, 50, 220, 420, 620, 820],
      frames: [
        `{p:[● KINETIC]}   {d:kid@grid}:{b:~/projects/keytake-ai}   {L:·} {p:THREAD:}{b:feature-auth}{p: ●} {L:·} {m:14:22} {p:▸} {b:hero nightwatch}

{p:●●●●  GOT IT — SWITCHING.  ●●●●}
{p:VEX:} {b:Handing you off ...}
`,
        `
{p:●} closing HUD                 {p:[ok]}
{p:●} parking webware             {p:[ok]}
{p:●} VEX standing by             {p:[ok]}
{d:○ powering down kinetic shell ...}
`,
        `



                              {d:· · ·}

                       {d:transferring to nightwatch}

                              {d:· · ·}


`,
        `
{p:▰} powering tactical bus       {p:[ONLINE]}
{p:▰} engaging operator profile   {p:[ARMED]}
{p:▰} mounting case file          {p:[READY]}
{l:░ acquiring surveillance grid ...}
`,
        `
{p:▰} tactical bus                {p:[NOMINAL]}
{p:▰} surveillance grid           {p:[ACTIVE]}
{p:▰} encrypted channels          {p:[SECURED]}

       {p:━━ NIGHTWATCH ONLINE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━}
            {b:OPERATOR HANDOVER COMPLETE.}
                  {m:Detective resumes the watch.}
`,
        `       {p:━━ NIGHTWATCH ONLINE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━}
            {b:OPERATOR HANDOVER COMPLETE.}
                  {m:Detective resumes the watch.}


{p:[◈ NIGHTWATCH]} {d:agent@watch}:{b:~/projects/keytake-ai} {L:·} {p:OPERATIVE:}{b:feature-auth}{p: ▰} {L:·} {m:14:22} {p:▸} {l:█}
`,
      ],
    },
  };

  // ── 80-column reduced views ──────────────────────────────────────────────
  const HERO_80 = {
    nightwatch: `{p:┏━ CASE FILE · KEYTAKE-AI ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓}
{p:┃}  {b:OPERATIVE}  feature-auth   {p:▰ CLEAN}                  {m:14:22}     {p:┃}
{p:┃}  {b:EVIDENCE}   {w:4 items}            {p:THREAT: ▰ NOMINAL}              {p:┃}
{p:┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫}
{p:┃} {p:SURVEILLANCE GRID}                                                  {p:┃}
{p:┃}   {p:▰} postgres   {p:▰} redis   {p:▰} api-gateway   {w:◈} worker-queue       {p:┃}
{p:┃}                                                                       {p:┃}
{p:┃} {p:OPEN CASES}                                                         {p:┃}
{p:┃}   {m:#142}  patch auth token refresh         {a:HIGH}                    {p:┃}
{p:┃}   {m:#138}  reduce p99 on /search            {w:MED }                    {p:┃}
{p:┃}   {m:#131}  flaky test in billing            {w:MED }                    {p:┃}
{p:┃}                                                                       {p:┃}
{p:┃} {p:ACTIONS} {p:[1] DEPLOY} {p:[2] SECURE} {p:[3] SWEEP}                          {p:┃}
{p:┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛}
`,
    kinetic: `{p:╭─ GRID PROJECT · KEYTAKE-AI ──────────────────────────────────────────────╮}
{p:│}  {b:THREAD}    feature-auth   {p:● CLEAN}                  {m:14:22}      {p:│}
{p:│}  {b:UNSAVED}   {w:4 lines}            {p:SIXTH-SENSE: ● CLEAR}            {p:│}
{p:├──────────────────────────────────────────────────────────────────────────┤}
{p:│} {p:SIGNAL GRID}                                                          {p:│}
{p:│}   {p:●} postgres   {p:●} redis   {p:●} api-gateway   {w:◐} worker-queue        {p:│}
{p:│}                                                                         {p:│}
{p:│} {p:ACTIVE MISSIONS}                                                      {p:│}
{p:│}   {m:#142}  patch auth token refresh         {a:HIGH}                     {p:│}
{p:│}   {m:#138}  reduce p99 on /search            {w:MED }                     {p:│}
{p:│}   {m:#131}  flaky test in billing            {w:MED }                     {p:│}
{p:│}                                                                         {p:│}
{p:│} {p:MOVES} {p:[1] SHIP} {p:[2] SAVE} {p:[3] CHECK}                                  {p:│}
{p:╰──────────────────────────────────────────────────────────────────────────╯}
`,
  };

  // ── ambient quotes (after-command) ────────────────────────────────────────
  const QUOTES = {
    nightwatch: [
      'The city never sleeps. Neither does the work.',
      'Even the world\'s finest detective fails. Adapt.',
      'Cold rooms. Clean reports.',
      'No movement on the wire. Stand by.',
      'Evidence preserved. Move.',
    ],
    kinetic: [
      'Nailed it.',
      'Yeah, that didn\'t work. Try again?',
      'Still here. Taking a breather?',
      'On it.',
      'VEX has your back.',
    ],
  };

  return {
    VOCAB, PROMPT, HERO, STATUS, DOCTOR, HELP,
    LS, GIT_STATUS, WHOAMI, PWD, NOT_FOUND,
    CINEMATIC, SWITCH, HERO_80, QUOTES,
  };
})();
