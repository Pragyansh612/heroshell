/* ─────────────────────────────────────────────────────────────────────────
 * HeroShell · app.js
 *
 * Theme + animation toggles, token renderer for the terminal markup,
 * startup-cinematic player, theme-switch player, interactive prompt,
 * and Design-System table population.
 *
 * No frameworks. The terminal must stay pixel-aligned on a monospace grid;
 * adding React would only make that harder.
 * ───────────────────────────────────────────────────────────────────────── */

(() => {
'use strict';

const $  = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const body = document.body;

// ── State ────────────────────────────────────────────────────────────────
const state = {
  theme: (window.TWEAK_DEFAULTS && window.TWEAK_DEFAULTS.theme) || 'nightwatch',
  anim:  (window.TWEAK_DEFAULTS && window.TWEAK_DEFAULTS.anim)  ?? true,
  history: [],
  histIdx: -1,
  cinematicPlaying: false,
  switchPlaying: false,
};

// ── Token renderer ───────────────────────────────────────────────────────
//
// Source markup tokens:
//   {p:..}  primary (amber / red)
//   {a:..}  alert
//   {w:..}  warn
//   {d:..}  dim
//   {m:..}  meta
//   {b:..}  bold white
//   {L:..}  panel-line dim
//   {l:..}  live/pulsing primary
//
// Two-tone:  {p:nightwatch text||kinetic text}
//
// Parser handles nested braces (we never nest the same token, but content
// may contain {} from box-drawing rare cases — protected by greedy match).

const TOKEN_CLASS = {
  p: 't-primary', a: 't-alert', w: 't-warn',
  d: 't-dim',     m: 't-meta',  b: 't-text',
  L: 't-line',    l: 't-live',
};

function renderTokens(src) {
  // Escape HTML once, then walk tokens.
  const escaped = String(src)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');

  let out = '';
  let i = 0;
  while (i < escaped.length) {
    const m = escaped.slice(i).match(/^\{([palwdmbLl]):/);
    if (!m) { out += escaped[i++]; continue; }
    const tag = m[1];
    // find matching closing brace, allowing nested {} pairs
    let depth = 1;
    let j = i + m[0].length;
    while (j < escaped.length && depth > 0) {
      if (escaped[j] === '{') depth++;
      else if (escaped[j] === '}') depth--;
      if (depth === 0) break;
      j++;
    }
    const inner = escaped.slice(i + m[0].length, j);
    // two-tone split — apply only if the line is being themed; here we just
    // pass through the active half based on current state.
    let content = inner;
    const split = inner.indexOf('||');
    if (split !== -1) {
      content = state.theme === 'nightwatch'
        ? inner.slice(0, split)
        : inner.slice(split + 2);
    }
    out += `<span class="${TOKEN_CLASS[tag]}">${content}</span>`;
    i = j + 1;
  }
  return out;
}

// ── Theme & anim toggles ─────────────────────────────────────────────────
function setTheme(theme, opts = {}) {
  if (theme !== 'nightwatch' && theme !== 'kinetic') return;
  state.theme = theme;
  body.dataset.theme = theme;
  // re-render anything that depends on theme
  renderSwatches();
  renderEightyColGrid();
  renderCinematicGrid();
  renderSwitchGrid();
  setLivePrompt();
  rerenderTerminalOutput();
  // persist
  try {
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { theme } }, '*');
  } catch (e) {}
  if (opts.replayCinematic !== false) playCinematic();
}

function setAnim(on) {
  state.anim = !!on;
  body.dataset.anim = on ? 'on' : 'off';
  $('.anim-label').textContent = on ? 'ANIM ON' : 'ANIM OFF';
  try {
    window.parent.postMessage({ type: '__edit_mode_set_keys', edits: { anim: !!on } }, '*');
  } catch (e) {}
}

$('#theme-toggle').addEventListener('click', () => {
  setTheme(state.theme === 'nightwatch' ? 'kinetic' : 'nightwatch');
});
$('#anim-toggle').addEventListener('click', () => {
  setAnim(!state.anim);
});

// initial sync
body.dataset.theme = state.theme;
body.dataset.anim  = state.anim ? 'on' : 'off';
$('.anim-label').textContent = state.anim ? 'ANIM ON' : 'ANIM OFF';

// ── Cinematic player ─────────────────────────────────────────────────────
function playCinematic() {
  const screen = $('#cinematic-screen');
  const data = TERMINAL.CINEMATIC[state.theme];
  state.cinematicPlaying = true;

  if (!state.anim) {
    // jump straight to final frame
    screen.innerHTML = renderTokens(data.frames[data.frames.length - 1]);
    state.cinematicPlaying = false;
    return;
  }

  // clear and play
  screen.innerHTML = '';
  data.frames.forEach((f, idx) => {
    const t = data.stamps[idx];
    setTimeout(() => {
      if (body.dataset.theme !== state.theme) return; // theme changed mid-play
      screen.innerHTML = renderTokens(f);
      if (idx === data.frames.length - 1) state.cinematicPlaying = false;
    }, t);
  });
}
$('#cinematic-replay').addEventListener('click', () => playCinematic());

// ── Static frame grid for the cinematic ──────────────────────────────────
function renderCinematicGrid() {
  const grid = $('#cinematic-grid');
  const data = TERMINAL.CINEMATIC[state.theme];
  // Pick representative frames (1, 3, 4, 5, 6, 8) keeping it to 6 cells
  const picks = [0, 2, 3, 4, 5, 7];
  grid.innerHTML = picks.map((idx) => `
    <div class="frame-cell">
      <div class="frame-cell-head">
        <span>FRAME ${String(idx + 1).padStart(2, '0')}</span>
        <span class="stamp">t+${(data.stamps[idx] / 1000).toFixed(2)}s</span>
      </div>
      <pre>${renderTokens(data.frames[idx])}</pre>
    </div>
  `).join('');
}

// ── Theme-switch player ──────────────────────────────────────────────────
function playSwitch(direction) {
  const screen = $('#switch-screen');
  const key = direction || (state.theme === 'nightwatch' ? 'nightwatch->kinetic' : 'kinetic->nightwatch');
  const data = TERMINAL.SWITCH[key];
  state.switchPlaying = true;

  if (!state.anim) {
    screen.innerHTML = renderTokens(data.frames[data.frames.length - 1]);
    state.switchPlaying = false;
    return;
  }

  screen.innerHTML = '';
  data.frames.forEach((f, idx) => {
    const t = data.stamps[idx];
    setTimeout(() => {
      screen.innerHTML = renderTokens(f);
      // halfway through, swap body theme so the surrounding chrome also
      // transitions
      if (idx === Math.floor(data.frames.length / 2)) {
        const target = key.split('->')[1];
        // only swap chrome theme, don't trigger full replays
        body.dataset.theme = target;
        state.theme = target;
        renderSwatches();
        renderEightyColGrid();
        renderCinematicGrid();
      }
      if (idx === data.frames.length - 1) {
        state.switchPlaying = false;
        // sync the toggle thumb / re-render live prompt
        setLivePrompt();
        rerenderTerminalOutput();
      }
    }, t);
  });
}
$('#switch-replay').addEventListener('click', () => playSwitch());

function renderSwitchGrid() {
  const grid = $('#switch-grid');
  const key = state.theme === 'nightwatch' ? 'nightwatch->kinetic' : 'kinetic->nightwatch';
  const data = TERMINAL.SWITCH[key];
  grid.innerHTML = data.frames.map((f, idx) => `
    <div class="frame-cell">
      <div class="frame-cell-head">
        <span>F${String(idx + 1).padStart(2, '0')} · ${idx === 0 ? '50ms ACK' : idx === data.frames.length - 1 ? 'PROMPT' : 'TRANSITION'}</span>
        <span class="stamp">t+${(data.stamps[idx] / 1000).toFixed(2)}s</span>
      </div>
      <pre>${renderTokens(f)}</pre>
    </div>
  `).join('');
}

// ── Design system: swatches ──────────────────────────────────────────────
const PALETTES = {
  nightwatch: [
    { name: 'BG',       hex: '#0A0A0A', light: false, role: 'background' },
    { name: 'PANEL',    hex: '#1A1A1A', light: false, role: 'panel border' },
    { name: 'AMBER',    hex: '#F0C040', light: true,  role: 'primary accent' },
    { name: 'WHITE',    hex: '#FFFFFF', light: true,  role: 'primary text' },
    { name: 'GRAY',     hex: '#888888', light: true,  role: 'secondary' },
    { name: 'CRITICAL', hex: '#CC0000', light: true,  role: 'alerts only' },
  ],
  kinetic: [
    { name: 'BG',       hex: '#0D0D0D', light: false, role: 'background' },
    { name: 'PANEL',    hex: '#1A1A2E', light: false, role: 'panel border' },
    { name: 'RED',      hex: '#E23636', light: true,  role: 'primary' },
    { name: 'BLUE',     hex: '#4169E1', light: true,  role: 'secondary' },
    { name: 'WHITE',    hex: '#FFFFFF', light: true,  role: 'primary text' },
    { name: 'YELLOW',   hex: '#FFD700', light: true,  role: 'warnings' },
  ],
};

function renderSwatches() {
  const root = $('#swatches');
  const pal = PALETTES[state.theme];
  root.innerHTML = pal.map(s => `
    <div class="swatch">
      <div class="swatch-block ${s.light ? 'is-light' : ''}" style="background:${s.hex}">${s.name}</div>
      <div class="swatch-meta"><b>${s.hex}</b><span>${s.role}</span></div>
    </div>
  `).join('');
}

// ── Design system: vocab table ───────────────────────────────────────────
function renderVocab() {
  $('#vocab-body').innerHTML = TERMINAL.VOCAB.map(([k, n, kn]) => `
    <tr><td>${k}</td><td>${n}</td><td>${kn}</td></tr>
  `).join('');
}

// ── 80-col representative views ──────────────────────────────────────────
function renderEightyColGrid() {
  const grid = $('#eighty-col-grid');
  const tNight = TERMINAL.HERO_80.nightwatch;
  const tKin   = TERMINAL.HERO_80.kinetic;
  // Always show BOTH themes side-by-side regardless of active theme,
  // because this is the comparison panel.
  // But we render glyph colors using the active CSS theme — so we briefly
  // swap body dataset for each render. Simpler: render with explicit
  // theme-prefixed CSS variables via inline color hints in the markup. We
  // already encoded the markup theme-agnostically (uses the same {p:..}
  // tokens) — the visual difference comes from box-drawing chars + labels.
  // To get amber-for-nightwatch and red-for-kinetic in the same view, wrap
  // each pre in a sub-tree with a forced theme override.
  grid.innerHTML = `
    <div class="frame-cell" data-theme="nightwatch" style="--primary:#F0C040;--text:#fff;--text-dim:#888;--text-meta:#555;--alert:#CC0000;--warn:#b8862e;--bg:#0A0A0A;--glow:0 0 12px rgba(240,192,64,0.25);">
      <div class="frame-cell-head">
        <span>NIGHTWATCH · hero @ 80 columns</span>
        <span class="stamp">80×24</span>
      </div>
      <pre>${renderTokens(tNight)}</pre>
    </div>
    <div class="frame-cell" data-theme="kinetic" style="--primary:#E23636;--text:#fff;--text-dim:#b8b8c8;--text-meta:#6a6a82;--alert:#ff3a3a;--warn:#FFD700;--bg:#0D0D0D;--glow:0 0 12px rgba(226,54,54,0.30);">
      <div class="frame-cell-head">
        <span>KINETIC · hero @ 80 columns</span>
        <span class="stamp">80×24</span>
      </div>
      <pre>${renderTokens(tKin)}</pre>
    </div>
  `;
}

// ─────────────────────────────────────────────────────────────────────────
// INTERACTIVE TERMINAL
// ─────────────────────────────────────────────────────────────────────────

const liveOutputEl = $('#live-output');
const liveInputEl  = $('#live-input');
const livePromptEl = $('#live-prompt');
const liveScreenEl = $('#live-screen');

// keep a structured log of (prompt, command, response) so theme switches
// re-render labels but preserve session.
const session = [];   // [{type:'cmd', prompt, cmd}, {type:'out', src}]

function setLivePrompt() {
  livePromptEl.innerHTML = renderTokens(TERMINAL.PROMPT[state.theme]);
}

function appendOutput(srcOrHtml, opts = {}) {
  const el = document.createElement('div');
  if (opts.raw) el.innerHTML = srcOrHtml;
  else          el.innerHTML = renderTokens(srcOrHtml);
  liveOutputEl.appendChild(el);
}

function rerenderTerminalOutput() {
  liveOutputEl.innerHTML = '';
  for (const e of session) {
    if (e.type === 'cmd') {
      const promptHtml = renderTokens(TERMINAL.PROMPT[state.theme]);
      appendOutput(promptHtml + '<span class="t-text">' + escapeHtml(e.cmd) + '</span>', { raw: true });
    } else if (e.type === 'out') {
      appendOutput(e.src);
    } else if (e.type === 'switch-banner') {
      appendOutput(e.src);
    }
  }
  scrollScreenToBottom();
}

function scrollScreenToBottom() {
  liveScreenEl.scrollTop = liveScreenEl.scrollHeight;
}

function escapeHtml(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// ── Command dispatch ─────────────────────────────────────────────────────
function runCommand(raw) {
  const cmd = raw.trim();
  if (!cmd) return;

  // record the command line
  session.push({ type: 'cmd', cmd });

  // dispatch
  const parts = cmd.split(/\s+/);
  const head = parts[0];
  const rest = parts.slice(1).join(' ');

  switch (head) {
    case 'clear':
    case 'cls':
      session.length = 0;
      liveOutputEl.innerHTML = '';
      return;

    case 'help':
      session.push({ type: 'out', src: TERMINAL.HELP[state.theme] });
      break;

    case 'pwd':
      session.push({ type: 'out', src: TERMINAL.PWD });
      break;

    case 'ls':
      session.push({ type: 'out', src: TERMINAL.LS });
      break;

    case 'whoami':
      session.push({ type: 'out', src: TERMINAL.WHOAMI[state.theme] });
      break;

    case 'date':
      session.push({ type: 'out', src: `{b:${new Date().toString()}}` });
      break;

    case 'git':
      if (rest.startsWith('status')) {
        session.push({ type: 'out', src: TERMINAL.GIT_STATUS[state.theme] });
      } else {
        session.push({ type: 'out', src: TERMINAL.NOT_FOUND[state.theme](`git ${rest}`) });
      }
      break;

    case 'hero':
    case './hero':
      return handleHero(rest);

    default:
      session.push({ type: 'out', src: TERMINAL.NOT_FOUND[state.theme](cmd) });
  }

  rerenderTerminalOutput();
}

function handleHero(sub) {
  const arg = sub.trim();
  if (arg === '' || arg === 'default') {
    session.push({ type: 'out', src: TERMINAL.HERO[state.theme] });
    rerenderTerminalOutput();
    return;
  }
  if (arg === 'status') {
    session.push({ type: 'out', src: TERMINAL.STATUS[state.theme] });
    rerenderTerminalOutput();
    return;
  }
  if (arg === 'doctor') {
    runDoctor();
    return;
  }
  if (arg === 'nightwatch' || arg === 'kinetic') {
    if (arg === state.theme) {
      session.push({ type: 'out', src: state.theme === 'nightwatch'
        ? '{m:Already in NIGHTWATCH mode. Standing by.}'
        : '{m:Already KINETIC. VEX is here.}' });
      rerenderTerminalOutput();
      return;
    }
    runThemeSwitchInline(state.theme, arg);
    return;
  }
  if (arg === 'help' || arg === '--help' || arg === '-h') {
    session.push({ type: 'out', src: TERMINAL.HELP[state.theme] });
    rerenderTerminalOutput();
    return;
  }
  session.push({ type: 'out', src: TERMINAL.NOT_FOUND[state.theme](`hero ${arg}`) });
  rerenderTerminalOutput();
}

// progressive `hero doctor` — frames revealed over time, replacing the
// previous frame. After completion the final frame stays.
function runDoctor() {
  const frames = TERMINAL.DOCTOR[state.theme];
  const slot = { type: 'out', src: frames[0] };
  session.push(slot);
  rerenderTerminalOutput();

  if (!state.anim) {
    slot.src = frames[frames.length - 1];
    rerenderTerminalOutput();
    return;
  }

  const stamps = [60, 320, 620, 920, 1280];   // first line ≤ 100ms
  frames.slice(1).forEach((f, idx) => {
    setTimeout(() => {
      slot.src = f;
      rerenderTerminalOutput();
    }, stamps[idx]);
  });
}

// inline theme-switch sequence inside the live terminal
function runThemeSwitchInline(from, to) {
  const key = `${from}->${to}`;
  const data = TERMINAL.SWITCH[key];

  // we'll render frame-by-frame; each frame replaces a single output slot
  const slot = { type: 'out', src: data.frames[0] };
  session.push(slot);
  rerenderTerminalOutput();

  if (!state.anim) {
    setTheme(to, { replayCinematic: false });
    slot.src = data.frames[data.frames.length - 1];
    rerenderTerminalOutput();
    return;
  }

  data.frames.forEach((f, idx) => {
    setTimeout(() => {
      // theme swap at midpoint so chrome catches up
      if (idx === Math.floor(data.frames.length / 2)) {
        state.theme = to;
        body.dataset.theme = to;
        renderSwatches();
        renderEightyColGrid();
        renderCinematicGrid();
        renderSwitchGrid();
        setLivePrompt();
      }
      slot.src = f;
      rerenderTerminalOutput();
      if (idx === data.frames.length - 1) {
        // play cinematic in the cinematic frame too, for parity
      }
    }, data.stamps[idx]);
  });
}

// ── Input handling ───────────────────────────────────────────────────────
function placeCaretAtEnd(el) {
  el.focus();
  const range = document.createRange();
  range.selectNodeContents(el);
  range.collapse(false);
  const sel = window.getSelection();
  sel.removeAllRanges();
  sel.addRange(range);
}

liveInputEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const cmd = liveInputEl.textContent;
    liveInputEl.textContent = '';
    if (cmd.trim()) {
      state.history.push(cmd);
      state.histIdx = state.history.length;
    }
    runCommand(cmd);
    placeCaretAtEnd(liveInputEl);
    scrollScreenToBottom();
    return;
  }
  if (e.key === 'ArrowUp') {
    e.preventDefault();
    if (state.history.length === 0) return;
    state.histIdx = Math.max(0, state.histIdx - 1);
    liveInputEl.textContent = state.history[state.histIdx] || '';
    placeCaretAtEnd(liveInputEl);
    return;
  }
  if (e.key === 'ArrowDown') {
    e.preventDefault();
    if (state.history.length === 0) return;
    state.histIdx = Math.min(state.history.length, state.histIdx + 1);
    liveInputEl.textContent = state.history[state.histIdx] || '';
    placeCaretAtEnd(liveInputEl);
    return;
  }
  if (e.key === 'Tab') {
    e.preventDefault();
    // simple completion: cycle 'hero <subs>' if current text starts with 'hero '
    const subs = ['', ' status', ' doctor', ' nightwatch', ' kinetic'];
    const cur = liveInputEl.textContent;
    if (cur.startsWith('hero')) {
      const tail = cur.slice(4);
      const idx = subs.indexOf(tail);
      const next = subs[(idx + 1 + subs.length) % subs.length];
      liveInputEl.textContent = 'hero' + next;
      placeCaretAtEnd(liveInputEl);
    } else {
      liveInputEl.textContent = 'hero';
      placeCaretAtEnd(liveInputEl);
    }
    return;
  }
  if (e.key === 'l' && (e.ctrlKey || e.metaKey)) {
    e.preventDefault();
    runCommand('clear');
    return;
  }
});

// clicking the terminal area focuses the input
liveScreenEl.addEventListener('click', (e) => {
  // don't steal focus during text selection
  if (window.getSelection().toString()) return;
  liveInputEl.focus();
  placeCaretAtEnd(liveInputEl);
});

// ── Live clock ────────────────────────────────────────────────────────────
function tickClock() {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  const ss = String(d.getSeconds()).padStart(2, '0');
  $('#live-clock').textContent = `${hh}:${mm}:${ss}`;
}
setInterval(tickClock, 1000);
tickClock();

// ─────────────────────────────────────────────────────────────────────────
// BOOT
// ─────────────────────────────────────────────────────────────────────────
function boot() {
  setLivePrompt();
  renderSwatches();
  renderVocab();
  renderEightyColGrid();
  renderCinematicGrid();
  renderSwitchGrid();

  // seed the interactive terminal with a brief welcome
  const seed = state.theme === 'nightwatch'
    ? `{p:━━ NIGHTWATCH ONLINE ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━}
{b:WELCOME, DETECTIVE.}  {m:Last session ended 18h ago.}
{m:Type }{p:hero}{m: to begin · }{p:help}{m: for the command registry.}`
    : `{p:── KINETIC ONLINE ──────────────────────────────────────────────────────────}
{b:GOOD TO SEE YOU.}  {m:Last session was 18h ago.}
{p:VEX:} {b:Type }{p:hero}{b: whenever you're ready · }{p:help}{b: shows the full registry.}`;
  session.push({ type: 'out', src: seed });
  rerenderTerminalOutput();

  // play the cinematic immediately
  playCinematic();

  // expose Tweaks toggle to host
  setupTweaksProtocol();

  // focus the input lazily so the cinematic plays uninterrupted
  setTimeout(() => liveInputEl.focus(), 2400);
}

// ── Tweaks protocol (theme + anim only) ──────────────────────────────────
function setupTweaksProtocol() {
  window.addEventListener('message', (e) => {
    if (!e.data || typeof e.data !== 'object') return;
    if (e.data.type === '__activate_edit_mode') {
      // tweaks already live in the topbar; nothing to inject. Just flash it.
      $('.topbar').classList.add('flash');
      setTimeout(() => $('.topbar').classList.remove('flash'), 600);
    }
  });
  try {
    window.parent.postMessage({ type: '__edit_mode_available' }, '*');
  } catch (err) {}
}

document.addEventListener('DOMContentLoaded', boot);

})();
