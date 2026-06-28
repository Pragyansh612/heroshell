// engine.js — boot cinematics, terminal command engine, theme management
(function () {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  // ─── State ────────────────────────────────────────────────────────────
  const state = {
    theme: localStorage.getItem("hero.theme") || "nightwatch",
    animate: localStorage.getItem("hero.animate") !== "false",
    history: [],
    histIdx: 0,
    feedIdx: 0,
    vexIdx: 0,
    busy: false,
  };

  // ─── DOM refs ─────────────────────────────────────────────────────────
  const refs = {};

  // ─── Utilities ────────────────────────────────────────────────────────
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const now = () => {
    const d = new Date();
    const p = (n) => n.toString().padStart(2, "0");
    return `${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
  };
  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  // ─── Boot cinematics ──────────────────────────────────────────────────
  // NIGHTWATCH: vault doors opening
  async function bootNightwatch(stage, status, sub) {
    const W = 64, H = 13;
    const make = (gap) => {
      const half = Math.max(0, Math.floor((W - gap) / 2));
      const interiorWidth = W - half * 2;
      const lines = [];
      const interior = " ".repeat(interiorWidth);
      for (let r = 0; r < H; r++) {
        let l = "▓".repeat(half);
        let ri = "▓".repeat(half);
        if (half >= 4 && (r === 1 || r === H - 2)) {
          l = l.slice(0, -3) + "◆ ▓"; ri = "▓ ◆" + ri.slice(3);
        }
        if (half >= 8 && r === Math.floor(H / 2)) {
          l = l.slice(0, -7) + "◆━━━━ ▓"; ri = "▓ ━━━━◆" + ri.slice(7);
        }
        if (half >= 6 && r === 3) {
          l = l.slice(0, -5) + "◇ ▓▓▓"; ri = "▓▓▓ ◇" + ri.slice(5);
        }
        if (half >= 6 && r === H - 4) {
          l = l.slice(0, -5) + "◇ ▓▓▓"; ri = "▓▓▓ ◇" + ri.slice(5);
        }
        lines.push(l + interior + ri);
      }
      const frame = "╔" + "═".repeat(W - 2) + "╗";
      const fbot  = "╚" + "═".repeat(W - 2) + "╝";
      return [frame, ...lines, fbot].join("\n");
    };

    const interiorReveal = [
      "▓▓▓▓▓▓▓▓▓▓                                                ▓▓▓▓▓▓▓▓▓▓",
      "▓▓▓▓▓▓▓                                                      ▓▓▓▓▓▓▓",
      "▓▓▓▓                                                            ▓▓▓▓",
      "▓▓        ░░░ ▟▙        ╔═════════════╗        ▟▙ ░░░             ▓▓",
      "▓        ░░ ▟██▙        ║   N I G H T W A T C H   ║        ▟██▙ ░░       ▓",
      "▓        ░ ▟████▙       ╚═════════════╝       ▟████▙ ░             ▓",
      "▓          ▔▔▔▔▔▔                              ▔▔▔▔▔▔             ▓",
      "▓▓                                                              ▓▓",
      "▓▓▓▓                                                          ▓▓▓▓",
      "▓▓▓▓▓▓▓                                                  ▓▓▓▓▓▓▓",
      "▓▓▓▓▓▓▓▓▓▓                                          ▓▓▓▓▓▓▓▓▓▓",
      "▓▓▓▓▓▓▓▓▓▓▓▓▓▓                                  ▓▓▓▓▓▓▓▓▓▓▓▓▓▓",
      "▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓                          ▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓▓",
    ].join("\n");

    stage.textContent = make(0);
    status.textContent = "VAULT SEALED";
    sub.textContent = "STAND BY · AUTHENTICATING";
    await sleep(state.animate ? 550 : 50);

    if (state.animate) {
      status.textContent = "BIOMETRICS MATCHED";
      sub.textContent = "RELEASING SEAL";
      stage.textContent = make(2);
      await sleep(220);

      for (let g = 4; g <= 60; g += 4) {
        stage.textContent = make(g);
        if (g === 16) { status.textContent = "VAULT UNSEALING"; sub.textContent = "STAGE 2 / 4"; }
        if (g === 32) { status.textContent = "DOORS RETRACTING"; sub.textContent = "STAGE 3 / 4"; }
        if (g === 52) { status.textContent = "INTERIOR EXPOSED"; sub.textContent = "STAGE 4 / 4"; }
        await sleep(55);
      }
      await sleep(120);
    }

    stage.textContent = interiorReveal;
    status.textContent = "OPERATIONS CENTER ONLINE";
    sub.textContent = "WATCH BEGINS";
    await sleep(state.animate ? 750 : 50);
  }

  // KINETIC: suit powering on, HUD elements snap in
  async function bootKinetic(stage, status, sub) {
    const blank = (w, h, ch = " ") => Array.from({ length: h }, () => ch.repeat(w)).join("\n");
    const W = 64, H = 13;
    const grid = () => Array.from({ length: H }, () => Array.from({ length: W }, () => " "));
    const render = (g) => g.map((row) => row.join("")).join("\n");
    const place = (g, r, c, s) => {
      for (let i = 0; i < s.length; i++) {
        if (g[r] && c + i >= 0 && c + i < W) g[r][c + i] = s[i];
      }
    };

    stage.textContent = blank(W, H);
    status.textContent = "SUIT · OFFLINE";
    sub.textContent = "STAND BY";
    await sleep(state.animate ? 280 : 50);

    if (state.animate) {
      let g = grid();
      place(g, 0, 0, "┌" + "─".repeat(W - 2) + "┐");
      place(g, H - 1, 0, "└" + "─".repeat(W - 2) + "┘");
      for (let r = 1; r < H - 1; r++) { place(g, r, 0, "│"); place(g, r, W - 1, "│"); }
      stage.textContent = render(g);
      status.textContent = "POWER · LINK";
      sub.textContent = "STAGE 1 / 5";
      await sleep(180);

      place(g, 2, 2, "[GYRO]");
      place(g, 2, W - 9, "[AUX]");
      place(g, H - 3, 2, "[OPTIC]");
      place(g, H - 3, W - 9, "[NET]");
      stage.textContent = render(g);
      status.textContent = "HUD · CALIBRATING";
      sub.textContent = "STAGE 2 / 5";
      await sleep(200);

      const cx = Math.floor(W / 2), cy = Math.floor(H / 2);
      for (let step = 6; step >= 0; step--) {
        const gg = g.map((r) => r.slice());
        const x = cx - 4 - step, x2 = cx + 4 + step;
        if (x >= 0) place(gg, cy, x, "[ ");
        if (x2 < W) place(gg, cy, x2 - 1, " ]");
        if (step <= 2) {
          for (let i = -2; i <= 2; i++) place(gg, cy, cx + i, "─");
          place(gg, cy - 1, cx, "│");
          place(gg, cy + 1, cx, "│");
          place(gg, cy, cx, "+");
        }
        stage.textContent = render(gg);
        await sleep(50);
      }
      status.textContent = "TARGETING · LOCK";
      sub.textContent = "STAGE 3 / 5";
      await sleep(180);

      g = grid();
      place(g, 0, 0, "┌" + "─".repeat(W - 2) + "┐");
      place(g, H - 1, 0, "└" + "─".repeat(W - 2) + "┘");
      for (let r = 1; r < H - 1; r++) { place(g, r, 0, "│"); place(g, r, W - 1, "│"); }
      place(g, 2, cx - 1, "╲│╱");
      place(g, 3, cx - 2, "─╳─");
      place(g, 4, cx - 1, "╱│╲");
      place(g, 6, cx - 8, "▸ VEX online");
      place(g, 7, cx - 8, "▸ web cache loaded");
      place(g, 8, cx - 8, "▸ uplink locked · 4ms");
      place(g, 10, cx - 10, "VEX: hey. we're up.");
      stage.textContent = render(g);
      status.textContent = "VEX · ONLINE";
      sub.textContent = "READY TO RUN";
      await sleep(650);
    } else {
      const g = grid();
      place(g, 0, 0, "┌" + "─".repeat(W - 2) + "┐");
      place(g, H - 1, 0, "└" + "─".repeat(W - 2) + "┘");
      for (let r = 1; r < H - 1; r++) { place(g, r, 0, "│"); place(g, r, W - 1, "│"); }
      place(g, 6, 4, "▸ VEX online · web cache loaded · uplink locked");
      place(g, 8, 4, "VEX: hey. we're up.");
      stage.textContent = render(g);
      status.textContent = "VEX · ONLINE";
      sub.textContent = "READY TO RUN";
      await sleep(50);
    }
  }

  async function runBoot() {
    refs.boot.classList.remove("gone");
    const stage = refs.bootArt;
    const status = refs.bootStatus;
    const sub = refs.bootSub;
    if (state.theme === "kinetic") await bootKinetic(stage, status, sub);
    else await bootNightwatch(stage, status, sub);
    refs.boot.classList.add("gone");
    focusPrompt();
  }

  // ─── Layout build ─────────────────────────────────────────────────────
  function buildShell() {
    refs.app = $("#app");
    refs.app.className = "app theme-" + state.theme + (state.animate ? "" : " no-animate");
    refs.app.innerHTML = "";

    const T = state.theme === "kinetic";

    // Watermarks — heavy atmospheric ASCII positioned absolute on the shell.
    const wmHTML = `
      <div class="watermark wm-stalactites" data-theme="nightwatch">${window.NW_STALACTITES}</div>
      <div class="watermark wm-skyline-nw"  data-theme="nightwatch">${window.NW_SKYLINE}</div>
      <div class="watermark wm-vehicle"     data-theme="nightwatch">${window.NW_VEHICLE}</div>
      <div class="watermark wm-blade"       data-theme="nightwatch">${window.NW_BLADE}</div>
      <div class="watermark wm-grapple"     data-theme="nightwatch">${window.NW_GRAPPLE}</div>

      <div class="watermark wm-strand-tl"   data-theme="kinetic">${window.KN_STRAND_TL}</div>
      <div class="watermark wm-strand-tr"   data-theme="kinetic">${window.KN_STRAND_TR}</div>
      <div class="watermark wm-strand-big"  data-theme="kinetic">${window.KN_STRAND_BIG}</div>
      <div class="watermark wm-skyline-kn"  data-theme="kinetic">${window.KN_SKYLINE}</div>
      <div class="watermark wm-webshooter"  data-theme="kinetic">${window.KN_WEBSHOOTER}</div>
      <div class="watermark wm-reticle"     data-theme="kinetic">${window.KN_RETICLE}</div>
    `;

    // Boot overlay
    const bootHTML = `
      <div class="boot" id="boot">
        <div class="boot-stage">
          <pre class="boot-art" id="bootArt"> </pre>
          <div class="boot-status" id="bootStatus">INIT</div>
          <div class="boot-sub" id="bootSub">…</div>
        </div>
      </div>`;

    // Main shell — NO BUTTONS. All control is via the terminal.
    const shellHTML = `
      <div class="shell">
        <header class="topbar">
          <div class="bracket left">${T ? "[ KINETIC ]" : "▰▰ NIGHTWATCH ▰▰"}</div>
          <div class="ident">${T ? "SUIT.OS · v04.21" : "OPCEN · v07.11"}</div>
          <div class="bracket dim">${T ? "·  rooftop · r-04 · 412 ft  ·" : "·  opcen · cave-01 · −82 ft  ·"}</div>
          <div class="spacer"></div>
          <div class="bracket dim">${T ? "uplink · 4ms · open" : "uplink · 11ms · encrypted"}</div>
          <div class="bracket"  id="clock">--:--:--</div>
          <div class="bracket right">${T ? "[ ◐ LIVE ]" : "▰▰ ◈ ARMED ▰▰"}</div>
        </header>

        <aside class="panel sidepanel-left">
          <span class="corner-bl"></span><span class="corner-br"></span>
          <div class="panel-head">
            <span class="head-title">${T ? "▸ VEX · LIVE" : "▰▰ INCIDENT FEED"}</span>
            <span class="head-right">${T ? "ch.01" : "ch.077"}</span>
          </div>
          <div class="panel-body" id="sideLeft"></div>
          <div class="panel-foot">${T ? "// streaming" : "// streaming"}</div>
        </aside>

        <section class="mainpanel">
          <div class="logo-frame">
            <span class="lf-corner lf-tl"></span>
            <span class="lf-corner lf-tr"></span>
            <span class="lf-corner lf-bl"></span>
            <span class="lf-corner lf-br"></span>
            <div class="lf-badge tl">${T ? "▸ SUIT.OS" : "▰ OPCEN"}</div>
            <div class="lf-badge tr">${T ? "MK.IV" : "REV 11"}</div>
            <div class="lf-badge bl">${T ? "// LOGO" : "// LOGO"}</div>
            <div class="lf-badge br">${T ? "FAST · DIRECT · ALIVE" : "COLD · TERSE · DECLARATIVE"}</div>
            <pre class="logo-art" id="logoArt" data-placeholder="drop your logo here">${T ? window.KN_LOGO : window.NW_LOGO}</pre>
          </div>

          <div class="term-frame">
            <div class="term-head">
              <span class="dot"></span>
              <span class="th-title">HERO//SHELL</span>
              <span class="th-sep">·</span>
              <span class="th-tty">${T ? "tty.rftp" : "tty.cave"}</span>
              <span class="th-sep">·</span>
              <span class="th-mode">${T ? "VEX·MONITORING" : "WATCH·ACTIVE"}</span>
              <span class="th-spacer"></span>
              <span class="th-meta">${T ? "buffer 0/8k" : "buffer 0/8k"}</span>
            </div>
            <div class="term-body" id="termBody"></div>
            <div class="prompt-row">
              <span class="ps1">${T ? "peter@rftp" : "v@cave"}<span class="arrow">▸</span></span>
              <input id="termInput" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
              <span class="caret" aria-hidden="true"></span>
            </div>
            <div class="term-reticle" id="termReticle"><span class="b"></span><span class="c"></span></div>
          </div>

          <div class="hint-strip">
            <span class="hk">hero ${T ? "nightwatch" : "kinetic"}</span>
            ${T ? '<span class="hk">swing midtown</span><span class="hk">web</span><span class="hk">sense</span>' : '<span class="hk">signal</span><span class="hk">garage</span>'}
            <span class="hk">hero status</span>
            <span class="hk">scan</span>
            <span class="hk">help</span>
          </div>
        </section>

        <aside class="panel sidepanel-right">
          <span class="corner-bl"></span><span class="corner-br"></span>
          <div class="panel-head">
            <span class="head-title">${T ? "◐ TARGETING" : "▰▰ SCANNER"}</span>
            <span class="head-right">${T ? "lock·0.92" : "rev·14"}</span>
          </div>
          <div class="panel-body" id="sideRight"></div>
          <div class="panel-foot">${T ? "// tracking" : "// rotating"}</div>
        </aside>

        <footer class="bottombar">
          <div class="seg"><span class="pulse"></span><span>${T ? "VEX·ONLINE" : "WATCH·NOMINAL"}</span></div>
          <div class="seg"><span class="glyph">${T ? "●" : "▰"}</span><span>NET <b>${T ? "4ms" : "11ms"}</b></span></div>
          <div class="seg"><span class="glyph">${T ? "◐" : "◈"}</span><span>SIG <b>${T ? "STRONG" : "ENCRYPTED"}</b></span></div>
          <div class="seg"><span class="glyph">${T ? "●" : "▰"}</span><span>SYS <b>${T ? "ONLINE" : "NOMINAL"}</b></span></div>
          <div class="seg"><span class="glyph">${T ? "◐" : "◇"}</span><span>${T ? "WIND <b>12mph NE</b>" : "TEMP <b>−4°C</b>"}</span></div>
          <div class="spacer"></div>
          <div class="seg dim"><span>${T ? "ROOFTOP · R-04 · 412 ft" : "OPCEN · CAVE-01 · −82 ft"}</span></div>
          <div class="seg"><span class="glyph">${T ? "▸" : "▰"}</span><span class="big" id="hud-clock">--:--</span></div>
        </footer>
      </div>
    `;

    const overlays = `
      <div class="crt"></div>
      <div class="scanline"></div>
      ${T ? '<div class="visor"></div><div class="swing" id="swing">~~~~~  /\\__\n      \\\\_o_/</div>' : ''}
    `;

    refs.app.innerHTML = wmHTML + bootHTML + shellHTML + overlays;

    $$(".watermark").forEach((el) => {
      el.style.display = el.dataset.theme === state.theme ? "" : "none";
    });

    // Mount the living cinematic background (bats / cave / web-city / sense)
    if (window.Atmosphere) window.Atmosphere.mount(state.theme, state.animate);

    refs.boot = $("#boot");
    refs.bootArt = $("#bootArt");
    refs.bootStatus = $("#bootStatus");
    refs.bootSub = $("#bootSub");
    refs.termBody = $("#termBody");
    refs.termInput = $("#termInput");
    refs.termReticle = $("#termReticle");
    refs.sideLeft = $("#sideLeft");
    refs.sideRight = $("#sideRight");
    refs.clock = $("#clock");
    refs.hudClock = $("#hud-clock");
    refs.swing = $("#swing");

    buildSidePanels();
    bindControls();
    seedTerminal();
  }

  function bindControls() {
    refs.termInput.addEventListener("keydown", onInputKey);
    document.addEventListener("click", (e) => {
      if (e.target.closest("input")) return;
      focusPrompt();
    });
    // Clicking a hint-strip chip auto-types & runs the command
    $$(".hk").forEach((el) => {
      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        refs.termInput.value = el.textContent.trim();
        runCommand(refs.termInput.value);
        refs.termInput.value = "";
      });
    });
  }

  function focusPrompt() { if (refs.termInput) refs.termInput.focus(); }

  // ─── Side panels content ──────────────────────────────────────────────
  function buildSidePanels() {
    if (state.theme === "nightwatch") {
      refs.sideLeft.innerHTML = `<div class="feed-list" id="feed"></div>`;
      const feed = $("#feed");
      for (let i = 0; i < 16; i++) {
        const div = document.createElement("div");
        div.className = "row";
        const line = window.NW_FEED[(state.feedIdx + i) % window.NW_FEED.length];
        div.innerHTML = `<span class="ts">▰</span>${line}`;
        feed.appendChild(div);
      }
      refs.sideRight.innerHTML = `<div class="rail-top">${renderRadar()}</div><div class="rail-bot">${renderMeters()}</div>`;
    } else {
      refs.sideLeft.innerHTML = `<div class="vex-list" id="vex"></div>`;
      const v = $("#vex");
      for (let i = 0; i < 6; i++) {
        const line = window.KN_VEX_LINES[(state.vexIdx + i) % window.KN_VEX_LINES.length];
        const div = document.createElement("div");
        div.className = "vex";
        div.innerHTML = `<span class="vname">VEX</span> ${line.replace(/^VEX:\s*/, "· ")}`;
        v.appendChild(div);
      }
      refs.sideRight.innerHTML = `<div class="rail-top">${renderScope()}</div><div class="rail-bot">${renderMeters()}</div>`;
    }
  }

  function renderRadar() {
    return `
      <div class="radar">
        <svg viewBox="0 0 200 200">
          <circle class="ring" cx="100" cy="100" r="92" />
          <circle class="ring" cx="100" cy="100" r="68" />
          <circle class="ring" cx="100" cy="100" r="44" />
          <circle class="ring bright" cx="100" cy="100" r="20" />
          <line class="grid" x1="100" y1="8" x2="100" y2="192" />
          <line class="grid" x1="8" y1="100" x2="192" y2="100" />
          <line class="grid" x1="35" y1="35" x2="165" y2="165" opacity="0.4" />
          <line class="grid" x1="35" y1="165" x2="165" y2="35" opacity="0.4" />
          <g class="sweep">
            <defs>
              <linearGradient id="sweepGrad" x1="0" x2="1" y1="0" y2="0">
                <stop offset="0%"   stop-color="var(--primary)" stop-opacity="0.55"/>
                <stop offset="100%" stop-color="var(--primary)" stop-opacity="0"/>
              </linearGradient>
            </defs>
            <path d="M100 100 L100 8 A92 92 0 0 1 184 80 Z" fill="url(#sweepGrad)" />
            <line x1="100" y1="100" x2="100" y2="8" stroke="var(--primary)" stroke-width="1.2" />
          </g>
          <circle class="blip" cx="140" cy="60" r="2.2" />
          <circle class="blip" cx="62"  cy="130" r="1.8" opacity="0.55" />
          <circle class="blip" cx="120" cy="150" r="1.4" opacity="0.4" />
          <circle class="ping" cx="100" cy="100" r="6" />
          <circle class="ping ping-2" cx="100" cy="100" r="6" />
          <circle class="ping ping-3" cx="100" cy="100" r="6" />
          <text class="label" x="100" y="18" text-anchor="middle">N</text>
          <text class="label" x="186" y="103" text-anchor="end">E</text>
          <text class="label" x="100" y="192" text-anchor="middle">S</text>
          <text class="label" x="14"  y="103">W</text>
        </svg>
      </div>`;
  }

  function renderScope() {
    return `
      <div class="scope">
        <svg viewBox="0 0 200 200">
          <g class="target">
            <rect class="reticle-line" x="40" y="40" width="120" height="120" fill="none"/>
            <line class="reticle-line" x1="100" y1="20" x2="100" y2="58" />
            <line class="reticle-line" x1="100" y1="142" x2="100" y2="180" />
            <line class="reticle-line" x1="20" y1="100" x2="58" y2="100" />
            <line class="reticle-line" x1="142" y1="100" x2="180" y2="100" />
            <circle class="reticle-line blue" cx="100" cy="100" r="22" fill="none" />
            <circle class="reticle-line" cx="100" cy="100" r="2.5" fill="var(--primary)" />
            <line class="reticle-line" x1="40" y1="40" x2="52" y2="40"/>
            <line class="reticle-line" x1="40" y1="40" x2="40" y2="52"/>
            <line class="reticle-line" x1="160" y1="40" x2="148" y2="40"/>
            <line class="reticle-line" x1="160" y1="40" x2="160" y2="52"/>
            <line class="reticle-line" x1="40" y1="160" x2="52" y2="160"/>
            <line class="reticle-line" x1="40" y1="160" x2="40" y2="148"/>
            <line class="reticle-line" x1="160" y1="160" x2="148" y2="160"/>
            <line class="reticle-line" x1="160" y1="160" x2="160" y2="148"/>
          </g>
          <circle class="sense-ring" cx="100" cy="100" r="20" />
          <circle class="sense-ring sr-2" cx="100" cy="100" r="20" />
          <text class="scope-text"  x="14"  y="18">TGT·04</text>
          <text class="scope-dim"   x="186" y="18"  text-anchor="end">d 28.4m</text>
          <text class="scope-dim"   x="14"  y="190">az 117°</text>
          <text class="scope-dim"   x="186" y="190" text-anchor="end">v +2.1</text>
        </svg>
      </div>`;
  }

  function renderMeters() {
    if (state.theme === "nightwatch") {
      return `
        <div class="meters">
          <div class="meter"><div class="meter-head"><span>POWER</span><b>97%</b></div><div class="bar"><div class="fill" style="width:97%"></div></div></div>
          <div class="meter"><div class="meter-head"><span>UPLINK</span><b>STABLE</b></div><div class="bar"><div class="fill" style="width:84%"></div></div></div>
          <div class="meter warn"><div class="meter-head"><span>COOLANT</span><b>62%</b></div><div class="bar striped"><div class="fill" style="width:62%"></div></div></div>
          <div class="meter"><div class="meter-head"><span>SEAL</span><b>INTACT</b></div><div class="bar"><div class="fill" style="width:100%"></div></div></div>
          <div class="meter"><div class="meter-head"><span>PERIMETER</span><b>ARMED</b></div><div class="bar"><div class="fill" style="width:92%"></div></div></div>
          <div class="meter"><div class="meter-head"><span>PHASE</span><b>0.81</b></div><div class="bar"><div class="fill" style="width:81%"></div></div></div>
        </div>
      `;
    }
    return `
      <div class="meters">
        <div class="meter"><div class="meter-head"><span>WEB CACHE</span><b>91%</b></div><div class="bar"><div class="fill" style="width:91%"></div></div></div>
        <div class="meter"><div class="meter-head"><span>GYRO</span><b>STABLE</b></div><div class="bar"><div class="fill" style="width:88%"></div></div></div>
        <div class="meter warn"><div class="meter-head"><span>SUIT HEAT</span><b>HIGH</b></div><div class="bar striped"><div class="fill" style="width:74%"></div></div></div>
        <div class="meter"><div class="meter-head"><span>UPLINK</span><b>4ms</b></div><div class="bar"><div class="fill" style="width:96%"></div></div></div>
        <div class="meter"><div class="meter-head"><span>BATTERY</span><b>83%</b></div><div class="bar"><div class="fill" style="width:83%"></div></div></div>
        <div class="meter"><div class="meter-head"><span>WIND</span><b>12mph NE</b></div><div class="bar"><div class="fill" style="width:42%"></div></div></div>
      </div>
    `;
  }

  // ─── Terminal ─────────────────────────────────────────────────────────
  function seedTerminal() {
    refs.termBody.innerHTML = "";
    const banner = state.theme === "kinetic" ? kineticBanner() : nightwatchBanner();
    banner.forEach((l) => write(l.text, l.cls));
    write("");
    writeHTML(`<span class="dim">type</span> <span style="color:var(--primary)">help</span> <span class="dim">to list commands · </span><span style="color:var(--primary)">hero ${state.theme === "kinetic" ? "nightwatch" : "kinetic"}</span><span class="dim"> to swap themes</span>`);
    write("");
  }

  function nightwatchBanner() {
    return [
      { text: "─── NIGHTWATCH ▰▰ OPCEN ───────────────────────────", cls: "pri" },
      { text: " node       cave-01 · −82 ft", cls: "sec" },
      { text: " operator   v-01", cls: "sec" },
      { text: " uplink     stable · " + Math.floor(rand(9, 14)) + "ms · encrypted", cls: "sec" },
      { text: " perimeter  ▰ ARMED  ·  vault seal  ▰ INTACT", cls: "ok" },
      { text: " status     ▰ NOMINAL", cls: "ok" },
    ];
  }
  function kineticBanner() {
    return [
      { text: "─── KINETIC ▸ SUIT.OS ─────────────────────────────", cls: "pri" },
      { text: " operator   peter", cls: "sec" },
      { text: " node       rftp-04 · 412 ft · midtown north", cls: "sec" },
      { text: " uplink     4ms · web cache 91% · rooftop wind 12mph NE", cls: "sec" },
      { text: " status     ● ONLINE", cls: "ok" },
      { text: " VEX:       hey. ready when you are.", cls: "vex" },
    ];
  }

  function write(text, cls = "") {
    const div = document.createElement("div");
    div.className = "term-line " + (cls || "");
    div.textContent = text;
    refs.termBody.appendChild(div);
    refs.termBody.scrollTop = refs.termBody.scrollHeight;
    return div;
  }
  function writeHTML(html, cls = "") {
    const div = document.createElement("div");
    div.className = "term-line " + (cls || "");
    div.innerHTML = html;
    refs.termBody.appendChild(div);
    refs.termBody.scrollTop = refs.termBody.scrollHeight;
    return div;
  }
  async function typewrite(text, cls = "", speed = 12) {
    const div = write("", cls);
    if (!state.animate) { div.textContent = text; return; }
    for (let i = 0; i < text.length; i++) {
      div.textContent += text[i];
      refs.termBody.scrollTop = refs.termBody.scrollHeight;
      if (i % 4 === 0) await sleep(speed);
    }
  }

  function onInputKey(e) {
    if (state.busy) { e.preventDefault(); return; }
    if (e.key === "Enter") {
      const cmd = refs.termInput.value;
      refs.termInput.value = "";
      runCommand(cmd);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      if (state.history.length === 0) return;
      state.histIdx = Math.max(0, state.histIdx - 1);
      refs.termInput.value = state.history[state.histIdx] || "";
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      state.histIdx = Math.min(state.history.length, state.histIdx + 1);
      refs.termInput.value = state.history[state.histIdx] || "";
    } else if (e.key === "Tab") {
      e.preventDefault();
      const cur = refs.termInput.value;
      const opts = ["hero nightwatch","hero kinetic","hero status","hero doctor","hero fx on","hero fx off","hero replay","help","clear","whoami","ls","scan","signal","garage","swing","web","sense","feed","vex"];
      const m = opts.find((o) => o.startsWith(cur));
      if (m) refs.termInput.value = m;
    }
  }

  async function runCommand(raw) {
    const line = raw.trim();
    const ps1 = state.theme === "kinetic" ? "peter@rftp ▸" : "v@cave ▸";
    write(`${ps1} ${line}`, "pri");
    if (!line) return;
    state.history.push(line);
    state.histIdx = state.history.length;

    if (state.theme === "kinetic" && state.animate) {
      refs.termReticle.classList.remove("lock");
      void refs.termReticle.offsetWidth;
      refs.termReticle.classList.add("lock");
    }

    state.busy = true;
    try { await dispatch(line); }
    catch (err) { write("error: " + err.message, "crit"); }
    state.busy = false;
    focusPrompt();
  }

  async function dispatch(line) {
    const [cmd, ...args] = line.split(/\s+/);
    switch (cmd) {
      case "help":      return cmdHelp();
      case "clear":     refs.termBody.innerHTML = ""; return;
      case "whoami":    return cmdWhoami();
      case "ls":        return cmdLs();
      case "feed":      return cmdFeed();
      case "vex":       return cmdVex();
      case "scan":      return cmdScan();
      case "signal":    return cmdSignal();
      case "garage":
      case "vehicle":   return cmdGarage();
      case "swing":     return cmdSwing(args);
      case "sense":     return cmdSense();
      case "web":       return cmdWeb();
      case "hero":      return cmdHero(args[0], args.slice(1));
      default:
        write(`unknown command: ${cmd}. try 'help'.`, "warn");
    }
  }

  function cmdHelp() {
    const rows = [
      ["hero nightwatch", "switch to NIGHTWATCH"],
      ["hero kinetic",    "switch to KINETIC"],
      ["hero status",     "live tactical readout"],
      ["hero doctor",     "diagnostic sweep"],
      ["hero fx [on|off]","toggle animation / CRT fx"],
      ["hero replay",     "replay boot cinematic"],
      ["scan",            "perimeter / target sweep"],
      ["signal",          "project the signal · NW"],
      ["garage",          "roll out the vehicle · NW"],
      ["swing [place]",   "web-swing across · KN"],
      ["web",             "fire a web-line · KN"],
      ["sense",           "spider-sense sweep · KN"],
      ["feed",            "print latest incident feed"],
      ["vex",             "VEX one-liner (kinetic only)"],
      ["whoami",          "you, but cooler"],
      ["ls",              "directory listing"],
      ["clear",           "wipe terminal"],
    ];
    write("commands ──────────────────────────────", "pri");
    rows.forEach(([c, d]) => writeHTML(`  <span style="color:var(--primary)">${c.padEnd(20)}</span><span class="dim">${d}</span>`));
  }

  async function cmdWhoami() {
    if (state.theme === "nightwatch") {
      await typewrite("v-01");
      write("clearance:  OMEGA", "sec");
      write("posture:    armored · vantage from above", "sec");
      write("creed:      i am the watch.", "dim");
    } else {
      await typewrite("peter");
      write("clearance:  street-level", "sec");
      write("posture:    rooftop · web-mobile", "sec");
      write("partner:    VEX (suit AI)", "sec");
      write("VEX:        you forgot the laundry again.", "vex");
    }
  }

  function cmdLs() {
    if (state.theme === "nightwatch") {
      [
        "tac/      surveillance/  vault/        intel/",
        "weapons/  vehicles/      blueprints/   contacts/",
        "logs/     comms/         armory.lock   .creed",
      ].forEach((i) => write(i, "sec"));
    } else {
      [
        "patrols/  notes/         photos/       hw/",
        "vex/      web-cache/     uplinks/      .suit",
        "logs/     midtown.map    homework.tex  pizza.txt",
      ].forEach((i) => write(i, "sec"));
    }
  }

  function cmdFeed() {
    if (state.theme === "nightwatch") {
      for (let i = 0; i < 6; i++) {
        const t = window.NW_FEED[(state.feedIdx + i) % window.NW_FEED.length];
        writeHTML(`<span class="ts">▰</span> <span>${t}</span>`, "sec");
      }
    } else {
      [
        "[ 04:01 ] 6th & main · traffic locking up",
        "[ 04:02 ] queens overpass · clear",
        "[ 04:03 ] water tower hum at chrysler · normal",
        "[ 04:04 ] police band · 10-7 on a fender bender",
        "[ 04:05 ] webcache flushed (auto)",
      ].forEach((i) => write(i, "sec"));
    }
  }

  function cmdVex() {
    if (state.theme !== "kinetic") {
      write("VEX is unavailable on this channel.", "warn");
      write("(switch to KINETIC to bring VEX online — `hero kinetic`)", "dim");
      return;
    }
    const line = pick(window.KN_VEX_LINES);
    writeHTML(`<span style="color:var(--secondary);font-weight:600">VEX</span> · ${line.replace(/^VEX:\s*/, "")}`, "vex");
  }

  async function cmdScan() {
    if (state.theme === "nightwatch") {
      await typewrite("scanning sectors 1–12 …", "sec");
      for (let s = 1; s <= 12; s++) {
        write(`  sector ${String(s).padStart(2, " ")}   ▰ clear`, "ok");
        await sleep(state.animate ? 60 : 0);
      }
      write("sweep complete · 0 hostiles · 0 anomalies", "pri");
    } else {
      await runSwing();
      await typewrite("scanning rooftops + comms band …", "sec");
      const items = [
        "  midtown north     ● clear",
        "  hudson piers      ● clear",
        "  queens overpass   ● clear",
        "  brooklyn span     ◐ wind advisory",
        "  uptown corridor   ● clear",
        "  police band       ● routine",
      ];
      for (const i of items) {
        write(i, i.includes("◐") ? "warn" : "ok");
        await sleep(state.animate ? 60 : 0);
      }
      writeHTML(`<span style="color:var(--secondary);font-weight:600">VEX</span> · we're clean. nothing weird out there.`, "vex");
    }
  }

  // ─── Art helper: print a monospace block, optionally line-by-line ─────────
  function writeArt(art, cls = "pri") {
    const div = document.createElement("div");
    div.className = "term-line term-art " + (cls || "");
    div.textContent = art;
    refs.termBody.appendChild(div);
    refs.termBody.scrollTop = refs.termBody.scrollHeight;
    return div;
  }
  async function revealArt(art, cls = "pri") {
    if (!state.animate) { writeArt(art, cls); return; }
    const lines = art.split("\n");
    const div = writeArt("", cls);
    for (let i = 0; i < lines.length; i++) {
      div.textContent += (i ? "\n" : "") + lines[i];
      refs.termBody.scrollTop = refs.termBody.scrollHeight;
      await sleep(34);
    }
  }

  // ─── NIGHTWATCH: project the signal ───────────────────────────────────────
  async function cmdSignal() {
    if (state.theme !== "nightwatch") {
      writeHTML(`<span style="color:var(--secondary);font-weight:600">VEX</span> · no sky-projector up here. i'll just text you. ✦`, "vex");
      return;
    }
    await typewrite("powering arc-lamp · aligning shutter …", "sec");
    flashSearchlight();
    await revealArt(window.NW_SIGNAL, "pri");
    write("signal up. the city knows the watch is awake.", "ok");
  }

  // Flash + hold the background searchlight beam for the signal moment
  function flashSearchlight() {
    if (!state.animate) return;
    const sl = document.querySelector(".atmos-nw .searchlight");
    const em = document.querySelector(".atmos-nw .signal-emblem");
    [sl, em].forEach((el) => {
      if (!el) return;
      el.style.animation = "none";
      el.style.transition = "opacity 320ms ease";
      el.style.opacity = el === sl ? "1" : "0.7";
      el.style.transform = el === sl ? "rotate(0deg)" : el.style.transform;
      setTimeout(() => {
        el.style.transition = "opacity 1400ms ease";
        el.style.opacity = "";
        el.style.animation = "";
      }, 2600);
    });
  }

  // ─── NIGHTWATCH: roll out the vehicle ─────────────────────────────────────
  async function cmdGarage() {
    if (state.theme !== "nightwatch") {
      writeHTML(`<span style="color:var(--secondary);font-weight:600">VEX</span> · you don't have a car. you have webs. and a metrocard.`, "vex");
      return;
    }
    await typewrite("bay-01 · floodlights ▰ ON · clamps releasing …", "sec");
    await revealArt(window.NW_GARAGE, "pri");
    write("vehicle hot. ignition armed. say the word.", "ok");
  }

  // ─── KINETIC: swing to a place ────────────────────────────────────────────
  async function cmdSwing(args) {
    if (state.theme !== "kinetic") {
      write("nightwatch doesn't swing. it descends.", "dim");
      return;
    }
    const dest = (args && args.length) ? args.join(" ") : "midtown";
    if (window.Atmosphere) { window.Atmosphere.slinger(); window.Atmosphere.slinger(); }
    await typewrite(`thwip — line anchored · vectoring to ${dest} …`, "sec");
    await revealArt(window.KN_SLINGER, "pri");
    writeHTML(`<span style="color:var(--secondary);font-weight:600">VEX</span> · nice arc. you stuck the landing at ${dest}.`, "vex");
  }

  // ─── KINETIC: fire a web-line ─────────────────────────────────────────────
  async function cmdWeb() {
    if (state.theme !== "kinetic") {
      write("no web-shooters on this loadout.", "dim");
      return;
    }
    await typewrite("web-shooter mk.iv · pressurising · *thwip* …", "sec");
    await revealArt(window.KN_WEBSHOT, "pri");
    write("solid anchor. tank A −3% · tank B holding.", "ok");
  }

  // ─── KINETIC: spider-sense check ──────────────────────────────────────────
  async function cmdSense() {
    if (state.theme !== "kinetic") {
      await typewrite("running passive threat-sweep …", "sec");
      write("perimeter ▰ quiet · nothing on the long-range thermal.", "ok");
      return;
    }
    await typewrite("opening spider-sense · tuning …", "sec");
    if (window.Atmosphere) {
      window.Atmosphere.pulse(50, 35);
      setTimeout(() => window.Atmosphere && window.Atmosphere.pulse(32, 52), 280);
      setTimeout(() => window.Atmosphere && window.Atmosphere.pulse(68, 48), 560);
    }
    await sleep(state.animate ? 700 : 0);
    write("  bearing 117°   ◐ faint · traffic, not trouble", "warn");
    write("  bearing 004°   ● clear", "ok");
    write("  bearing 270°   ● clear", "ok");
    writeHTML(`<span style="color:var(--secondary);font-weight:600">VEX</span> · tingle's mild. keep moving, you're fine.`, "vex");
  }

  async function cmdHero(sub) {
    if (sub === "nightwatch") return switchTheme("nightwatch");
    if (sub === "kinetic")    return switchTheme("kinetic");
    if (sub === "status")     return heroStatus();
    if (sub === "doctor")     return heroDoctor();
    if (sub === "fx") {
      // toggle if no value, otherwise read second arg from history's last
      const last = state.history[state.history.length - 1] || "";
      const parts = last.split(/\s+/);
      const v = parts[2];
      if (v === "on")       state.animate = true;
      else if (v === "off") state.animate = false;
      else state.animate = !state.animate;
      localStorage.setItem("hero.animate", String(state.animate));
      refs.app.classList.toggle("no-animate", !state.animate);
      if (window.Atmosphere) window.Atmosphere.mount(state.theme, state.animate);
      write(`fx ${state.animate ? "on" : "off"}`, "ok");
      return;
    }
    if (sub === "replay") {
      write("replaying boot cinematic …", "sec");
      await runBoot();
      return;
    }
    if (!sub) {
      write("hero — primary interface", "sec");
      write("usage: hero {nightwatch | kinetic | status | doctor | fx | replay}", "dim");
      return;
    }
    write(`hero: unknown subcommand '${sub}'`, "warn");
  }

  async function heroStatus() {
    if (state.theme === "nightwatch") {
      const rows = [
        ["watch",       "▰ NOMINAL",  "ok"],
        ["uplink",      "stable · 11ms", "sec"],
        ["perimeter",   "▰ ARMED",    "ok"],
        ["vault seal",  "▰ INTACT",   "ok"],
        ["coolant",     "◈ CAUTION · 62%", "warn"],
        ["sector 7",    "▰ CLEAR",    "ok"],
        ["incident q",  "0 hostiles · 0 anomalies", "sec"],
      ];
      write("── status · NIGHTWATCH ──────────────────────────", "pri");
      for (const [k, v, c] of rows) {
        writeHTML(`  <span style="color:var(--secondary)">${k.padEnd(14)}</span><span>${v}</span>`, c);
        await sleep(state.animate ? 45 : 0);
      }
    } else {
      const rows = [
        ["suit",        "● ONLINE",   "ok"],
        ["vex",         "● ONLINE",   "ok"],
        ["uplink",      "4ms · web cache 91%", "sec"],
        ["targeting",   "● lock 0.92","ok"],
        ["suit heat",   "◐ HEADS UP · running hot", "warn"],
        ["wind · roof", "12 mph · NE", "sec"],
        ["scanner",     "● clear",     "ok"],
      ];
      write("── status · KINETIC ─────────────────────────────", "pri");
      for (const [k, v, c] of rows) {
        writeHTML(`  <span style="color:var(--secondary)">${k.padEnd(14)}</span><span>${v}</span>`, c);
        await sleep(state.animate ? 45 : 0);
      }
      writeHTML(`<span style="color:var(--secondary);font-weight:600">VEX</span> · heads up — postgres is running hot. you might want to look.`, "vex");
    }
  }

  async function heroDoctor() {
    const steps = state.theme === "nightwatch"
      ? [
          ["▰ vault seal             integrity", "ok"],
          ["▰ uplink certificate     valid",     "ok"],
          ["▰ perimeter array        armed",     "ok"],
          ["◈ coolant loop           CAUTION — 62%, trending down", "warn"],
          ["▰ surveillance grid      11/12 nodes responsive", "ok"],
          ["▰ vehicle bay            standby", "ok"],
          ["▰ armory                 inventory matched", "ok"],
          ["! CRITICAL ANOMALY       none detected", "crit"],
        ]
      : [
          ["● suit power            83% · drawing down 4%/hr", "ok"],
          ["● gyro                  stable",                   "ok"],
          ["● web fluid             tank A 84% · tank B 91%", "ok"],
          ["◐ suit heat             HEADS UP — running hot",   "warn"],
          ["● VEX                   online · latency 1ms",     "ok"],
          ["● uplink                4ms · cache 91%",          "ok"],
          ["● scanner               6/6 bands clear",          "ok"],
          ["✕ ALERT                 none",                      "crit"],
        ];
    if (state.theme === "kinetic") await runSwing();
    write(state.theme === "kinetic" ? "── hero doctor · KINETIC ─────────────" : "── hero doctor · NIGHTWATCH ────────────", "pri");
    for (const [t, c] of steps) await typewrite("  " + t, c, 6);
    if (state.theme === "kinetic") {
      writeHTML(`<span style="color:var(--secondary);font-weight:600">VEX</span> · all green except the heat. keep an eye on it.`, "vex");
    } else {
      write("hold the line.", "dim");
    }
  }

  async function runSwing() {
    if (!state.animate || !refs.swing) { await sleep(150); return; }
    refs.swing.classList.remove("run");
    void refs.swing.offsetWidth;
    refs.swing.classList.add("run");
    await sleep(1600);
  }

  // ─── Theme switching ──────────────────────────────────────────────────
  async function switchTheme(next) {
    if (next === state.theme) { write(`already on ${next}.`, "dim"); return; }
    write(next === "kinetic"
      ? "disengaging watch · re-skinning to KINETIC …"
      : "standing down · re-skinning to NIGHTWATCH …", "sec");
    await playSwitchFX(next);
    state.theme = next;
    localStorage.setItem("hero.theme", next);
    buildShell();
    runBoot();
  }

  // Dramatic bridge: collapse the current world (CRT power-off), burst of the
  // incoming theme's colour, then buildShell()+runBoot() open the new world.
  async function playSwitchFX(next) {
    if (!state.animate) { await sleep(0); return; }
    const shell = document.querySelector(".shell");
    const flash = document.createElement("div");
    flash.className = "switch-flash to-" + next;
    refs.app.appendChild(flash);
    // glyph storm racing across as the old world destabilises
    const storm = document.createElement("div");
    storm.className = "switch-storm to-" + next;
    const chars = next === "kinetic" ? "╳╱╲◇│─" : "▰◈▓▆◆═";
    let s = "";
    for (let i = 0; i < 1400; i++) s += chars[(Math.random() * chars.length) | 0];
    storm.textContent = s;
    refs.app.appendChild(storm);
    await sleep(90);
    if (shell) shell.classList.add("powering-down");
    storm.classList.add("run");
    await sleep(150);
    flash.classList.add("burst");
    await sleep(540);
  }

  // ─── Ambient loops ────────────────────────────────────────────────────
  function startAmbient() {
    setInterval(() => {
      if (refs.clock) refs.clock.textContent = now();
      if (refs.hudClock) refs.hudClock.textContent = now().slice(0, 5);
    }, 500);

    setInterval(() => {
      if (state.theme !== "nightwatch") return;
      const feed = $("#feed"); if (!feed) return;
      state.feedIdx++;
      const next = window.NW_FEED[state.feedIdx % window.NW_FEED.length];
      const div = document.createElement("div");
      div.className = "row fresh";
      const rr = Math.random();
      if (rr < 0.04) { div.classList.add("crit"); div.innerHTML = `<span class="ts">!</span>${next.replace(/clear|nominal|stable|quiet/, "anomaly")}`; }
      else if (rr < 0.12) { div.classList.add("warn"); div.innerHTML = `<span class="ts">◈</span>${next}`; }
      else { div.innerHTML = `<span class="ts">▰</span>${next}`; }
      feed.appendChild(div);
      while (feed.children.length > 16) feed.removeChild(feed.firstChild);
      [...feed.children].forEach((c, i, a) => {
        if (i < a.length - 1) c.classList.remove("fresh");
      });
    }, 3200);

    setInterval(() => {
      if (state.theme !== "kinetic") return;
      const list = $("#vex"); if (!list) return;
      state.vexIdx++;
      const line = window.KN_VEX_LINES[state.vexIdx % window.KN_VEX_LINES.length];
      const div = document.createElement("div");
      div.className = "vex fresh";
      div.innerHTML = `<span class="vname">VEX</span> · ${line.replace(/^VEX:\s*/, "")}`;
      list.appendChild(div);
      [...list.children].forEach((c, i, a) => {
        if (i < a.length - 1) c.classList.remove("fresh");
      });
      while (list.children.length > 6) list.removeChild(list.firstChild);
    }, 5400);

    setInterval(() => {
      if (!state.animate) return;
      if (state.theme !== "nightwatch") return;
      const lines = $$(".term-body .term-line");
      if (!lines.length) return;
      const ln = pick(lines);
      ln.classList.add("glitch");
      setTimeout(() => ln.classList.remove("glitch"), 240);
    }, 7000);
  }

  // ─── Init ─────────────────────────────────────────────────────────────
  window.addEventListener("DOMContentLoaded", async () => {
    buildShell();
    startAmbient();
    await runBoot();
  });
})();
