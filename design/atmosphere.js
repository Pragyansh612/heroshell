// atmosphere.js — living cinematic background for Hero Terminal.
// window.Atmosphere.mount(theme, animate) builds the layer; .destroy() tears down.
// All spawned actors are tracked so theme switches never leak timers or nodes.
(function () {
  "use strict";

  const rand = (a, b) => Math.random() * (b - a) + a;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];

  let root = null;          // .atmos background container
  let fore = null;          // .atmos-fore foreground overlay (over panels)
  let theme = "nightwatch";
  let animate = true;
  const timers = [];        // setInterval ids
  const rafActors = [];     // running WAAPI animations to cancel
  let pointerHandler = null;

  function clearAll() {
    timers.forEach(clearInterval);
    timers.length = 0;
    rafActors.forEach((a) => { try { a.cancel(); } catch (e) {} });
    rafActors.length = 0;
    if (pointerHandler) { window.removeEventListener("pointermove", pointerHandler); pointerHandler = null; }
    if (root && root.parentNode) root.parentNode.removeChild(root);
    if (fore && fore.parentNode) fore.parentNode.removeChild(fore);
    root = null; fore = null;
  }

  // ── Procedural radial spider-web (quarter, anchored top-left) ───────────
  function radialWeb(w, h, spokes) {
    const lines = [];
    const step = (Math.PI / 2) / (spokes - 1);
    for (let y = 0; y < h; y++) {
      let s = "";
      for (let x = 0; x < w; x++) {
        const yy = y * 1.9; // monospace cells are ~1.9x taller than wide
        const r = Math.hypot(x, yy);
        const ang = Math.atan2(yy, x); // 0 (east) .. PI/2 (south)
        const onRing = r > 3 && Math.abs((r % 4.2)) < 0.62;
        let onSpoke = false, sa = 0;
        for (let k = 0; k < spokes; k++) {
          const a = k * step;
          if (Math.abs(ang - a) < 0.085) { onSpoke = true; sa = a; }
        }
        if (onSpoke && onRing) s += "◦";
        else if (onSpoke) s += sa < 0.45 ? "─" : sa > 1.12 ? "│" : "╲";
        else if (onRing)  s += ang < 0.5 ? "╲" : ang > 1.07 ? "╱" : "▴";
        else s += " ";
      }
      lines.push(s.replace(/\s+$/, ""));
    }
    return lines.join("\n");
  }

  // ── Diagonal web netting for parallax depth layers ──────────────────────
  function webNet(w, h, m) {
    const lines = [];
    for (let y = 0; y < h; y++) {
      let s = "";
      for (let x = 0; x < w; x++) {
        const gx = x % m, gy = y % m;
        if (gx === 0 && gy === 0) s += "╳";
        else if (gx === 0) s += "│";
        else if (gy === 0) s += "─";
        else if (gx === gy) s += "╲";
        else if (gx + gy === m) s += "╱";
        else s += " ";
      }
      lines.push(s);
    }
    return lines.join("\n");
  }

  // ════════════════════════════════════════════════════════════════════════
  //  NIGHTWATCH actors
  // ════════════════════════════════════════════════════════════════════════
  function buildNightwatch() {
    root.innerHTML = `
      <div class="cave-air"></div>
      <div class="ceiling-haze"></div>
      <div class="searchlight"></div>
      <pre class="signal-emblem">  ╱▔▔▔▔▔▔▔▔▔╲
 ◜   ◈ ◈ ◈   ◝
  ╲▁▁▁▁▁▁▁▁▁╱</pre>
      <div class="bay-glow"></div>`;

    if (!animate) { // a couple static bats so the still frame still reads
      spawnBat(true); spawnBat(true);
      return;
    }
    // bats: continuous, parallax tiers
    timers.push(setInterval(() => { if (Math.random() < 0.85) spawnBat(); }, 2600));
    spawnBat(); setTimeout(() => spawnBat(), 900);
    // drips from the ceiling
    timers.push(setInterval(() => spawnDrip(), 1700));
    // dust motes rising in the light
    timers.push(setInterval(() => spawnMote(), 700));
  }

  function spawnBat(stat) {
    if (!fore) return;
    const tier = pick(["far", "far", "mid", "mid", "near"]);
    const size = tier === "far" ? rand(9, 12) : tier === "mid" ? rand(14, 18) : rand(20, 26);
    const op   = tier === "far" ? 0.3 : tier === "mid" ? 0.46 : 0.64;
    const dur  = tier === "far" ? rand(11000, 15000) : tier === "mid" ? rand(8000, 11000) : rand(6000, 8500);
    const bat = document.createElement("span");
    bat.className = "bat";
    bat.style.fontSize = size + "px";
    bat.style.color = `rgba(240,192,64,${op})`;
    bat.innerHTML = `<span class="wing l">◤</span><span class="body">▾</span><span class="wing r">◤</span>`;
    bat.querySelectorAll(".wing").forEach((w) => {
      w.style.animationDuration = rand(180, 300).toFixed(0) + "ms";
    });
    fore.appendChild(bat);

    const dir = Math.random() < 0.5 ? 1 : -1;
    const y0 = rand(6, 48);
    if (stat) {
      bat.style.left = rand(20, 70) + "%";
      bat.style.top = y0 + "%";
      bat.querySelectorAll(".wing").forEach((w) => (w.style.animation = "none"));
      return;
    }
    bat.style.left = "0"; bat.style.top = "0";
    const startX = dir === 1 ? -8 : 108;
    const endX   = dir === 1 ? 108 : -8;
    const midX   = (startX + endX) / 2;
    const vw = fore.clientWidth, vh = fore.clientHeight;
    const xpx = (p) => (p / 100) * vw;
    const ypx = (p) => (p / 100) * vh;
    const flip = dir === 1 ? "" : " scaleX(-1)";
    const anim = bat.animate([
      { transform: `translate(${xpx(startX)}px, ${ypx(y0)}px)${flip}` },
      { transform: `translate(${xpx(midX)}px, ${ypx(y0 - rand(6, 14))}px)${flip}` },
      { transform: `translate(${xpx(endX)}px, ${ypx(y0 + rand(2, 10))}px)${flip}` },
    ], { duration: dur, easing: "ease-in-out" });
    rafActors.push(anim);
    anim.onfinish = () => { bat.remove(); };
  }

  function spawnDrip() {
    if (!fore) return;
    const d = document.createElement("div");
    d.className = "drip";
    const x = rand(4, 96);
    const h = rand(10, 26);
    const fall = rand(28, 64);
    d.style.left = x + "%";
    d.style.top = "0";
    d.style.height = h + "px";
    fore.appendChild(d);
    const vh = fore.clientHeight;
    const anim = d.animate([
      { transform: `translateY(${(rand(2, 14) / 100) * vh}px)`, opacity: 0 },
      { transform: `translateY(${(rand(16, 22) / 100) * vh}px)`, opacity: 0.9, offset: 0.25 },
      { transform: `translateY(${(fall / 100) * vh}px)`, opacity: 0 },
    ], { duration: rand(900, 1500), easing: "cubic-bezier(.5,0,.9,.4)" });
    rafActors.push(anim);
    anim.onfinish = () => d.remove();
  }

  function spawnMote() {
    if (!root) return;
    const m = document.createElement("div");
    m.className = "mote";
    const x = rand(28, 72);
    m.style.left = x + "%";
    m.style.top = "100%";
    m.style.opacity = "0";
    root.appendChild(m);
    const vh = root.clientHeight;
    const anim = m.animate([
      { transform: `translateY(0) translateX(0)`, opacity: 0 },
      { opacity: rand(0.4, 0.8), offset: 0.2 },
      { transform: `translateY(${-rand(28, 55) / 100 * vh}px) translateX(${rand(-18, 18)}px)`, opacity: 0 },
    ], { duration: rand(5000, 9000), easing: "ease-out" });
    rafActors.push(anim);
    anim.onfinish = () => m.remove();
  }

  // ════════════════════════════════════════════════════════════════════════
  //  KINETIC actors
  // ════════════════════════════════════════════════════════════════════════
  function buildKinetic() {
    const net1 = webNet(180, 80, 7);
    const net2 = webNet(150, 70, 6);
    const net3 = webNet(120, 60, 8);
    const corner = radialWeb(34, 26, 7);
    root.innerHTML = `
      <div class="duotone"></div>
      <div class="halftone"></div>
      <div class="weblayer far"  data-depth="6"><pre>${net1}</pre></div>
      <div class="weblayer mid"  data-depth="14"><pre>${net2}</pre></div>
      <div class="weblayer near" data-depth="26"><pre>${net3}</pre></div>
      <pre class="web-corner tl">${corner}</pre>
      <pre class="web-corner tr">${corner}</pre>`;

    // city lights along the lower third
    const lower = document.createElement("div");
    root.appendChild(lower);
    for (let i = 0; i < 46; i++) {
      const c = document.createElement("div");
      c.className = "citylight" + (Math.random() < 0.4 ? " blue" : "");
      c.style.left = rand(0, 100) + "%";
      c.style.top = rand(62, 96) + "%";
      c.style.animationDelay = rand(0, 3.4).toFixed(2) + "s";
      c.style.animationDuration = rand(2.4, 4.6).toFixed(2) + "s";
      if (!animate) c.style.animation = "none";
      root.appendChild(c);
    }

    if (!animate) return;

    // pointer parallax on the web layers
    const layers = [...root.querySelectorAll(".weblayer")];
    pointerHandler = (e) => {
      const cx = e.clientX / window.innerWidth - 0.5;
      const cy = e.clientY / window.innerHeight - 0.5;
      layers.forEach((l) => {
        const d = parseFloat(l.dataset.depth);
        l.style.transform = `translate(${(-cx * d).toFixed(1)}px, ${(-cy * d).toFixed(1)}px)`;
      });
    };
    window.addEventListener("pointermove", pointerHandler);

    // spider-sense pulses at random intervals
    const senseLoop = () => {
      spawnSense();
      timers.push(setTimeout(senseLoop, rand(5200, 9000)));
    };
    timers.push(setTimeout(senseLoop, 2600));

    // a web-slinger crosses now and then
    const slingLoop = () => {
      spawnSlinger();
      timers.push(setTimeout(slingLoop, rand(11000, 17000)));
    };
    timers.push(setTimeout(slingLoop, 4200));
  }

  function spawnSense(forceX, forceY) {
    if (!fore) return;
    const x = forceX != null ? forceX : rand(15, 85);
    const y = forceY != null ? forceY : rand(20, 70);
    const ring = document.createElement("div");
    ring.className = "sense";
    const sz = rand(46, 78);
    ring.style.width = sz + "px";
    ring.style.height = sz + "px";
    ring.style.left = x + "%";
    ring.style.top = y + "%";
    fore.appendChild(ring);
    const spikes = document.createElement("div");
    spikes.className = "sense-spikes";
    spikes.style.left = x + "%";
    spikes.style.top = y + "%";
    spikes.textContent = pick(["╲ │ ╱", "› ‹", "⟋ ⟍", "╳"]);
    fore.appendChild(spikes);
    void ring.offsetWidth;
    ring.classList.add("run");
    spikes.classList.add("run");
    setTimeout(() => { ring.remove(); spikes.remove(); }, 1500);
  }

  function spawnSlinger() {
    if (!fore) return;
    const s = document.createElement("div");
    s.className = "slinger";
    s.innerHTML = `<span class="thread"></span>◢◤`;
    fore.appendChild(s);
    const dir = Math.random() < 0.5 ? 1 : -1;
    const vw = fore.clientWidth, vh = fore.clientHeight;
    const startX = dir === 1 ? -0.06 * vw : 1.06 * vw;
    const endX   = dir === 1 ? 1.06 * vw : -0.06 * vw;
    const midX   = (startX + endX) / 2;
    const topY   = 0.04 * vh;
    const lowY   = 0.42 * vh; // bottom of the swing arc
    const anim = s.animate([
      { transform: `translate(${startX}px, ${topY}px) rotate(${-30 * dir}deg)`, opacity: 0 },
      { transform: `translate(${midX}px, ${lowY}px) rotate(0deg)`, opacity: 1, offset: 0.5 },
      { transform: `translate(${endX}px, ${topY}px) rotate(${30 * dir}deg)`, opacity: 0 },
    ], { duration: 1900, easing: "ease-in-out" });
    rafActors.push(anim);
    anim.onfinish = () => s.remove();
  }

  // ── Public API ───────────────────────────────────────────────────────────
  window.Atmosphere = {
    mount(t, anim) {
      clearAll();
      theme = t || "nightwatch";
      animate = anim !== false;
      const app = document.querySelector(".app");
      if (!app) return;
      root = document.createElement("div");
      root.className = "atmos atmos-" + (theme === "kinetic" ? "kn" : "nw");
      app.insertBefore(root, app.firstChild);
      fore = document.createElement("div");
      fore.className = "atmos-fore atmos-" + (theme === "kinetic" ? "kn" : "nw");
      app.appendChild(fore);
      if (theme === "kinetic") buildKinetic();
      else buildNightwatch();
    },
    destroy: clearAll,
    // expose so the command engine can trigger flourishes on demand
    pulse(x, y) { if (theme === "kinetic") spawnSense(x, y); },
    bat() { if (theme === "nightwatch") spawnBat(); },
    slinger() { if (theme === "kinetic") spawnSlinger(); },
  };
})();
