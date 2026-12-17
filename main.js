/* Everything below the hero: spectrum strip, photon toy, "why not violet" steps,
   the sunset path diagram, and the Mars prediction. */
(function () {
  "use strict";
  const S = window.Spectra;
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (id) => document.getElementById(id);
  const fmtPct = (v) => (v >= 0.995 ? "100%" : v >= 0.1 ? `${Math.round(v * 100)}%` : v >= 0.01 ? `${(v * 100).toFixed(1)}%` : `${(v * 100).toFixed(2)}%`);

  /* ---------- 01 spectrum strip ---------- */
  (function spectrum() {
    const stops = [];
    for (let l = 400; l <= 700; l += 10) stops.push(`${S.spectralCSS(l)} ${(((l - 400) / 300) * 100).toFixed(1)}%`);
    $("spectrum").style.background = `linear-gradient(90deg, ${stops.join(",")})`;
  })();

  /* ---------- 02 photon toy ---------- */
  const toy = (function () {
    const canvas = $("toy");
    const ctx = canvas.getContext("2d");
    const airIn = $("toy-air"), sizeIn = $("toy-size");
    const WLS = [410, 455, 500, 545, 590, 635, 680];
    const COLS = WLS.map((l) => S.spectralCSS(l));
    const TAU550 = S.rayleighTau(550);
    let W = 0, H = 0, photons = [], flashes = [], particles = [];
    let running = !reduceMotion, visible = false, onScreen = false, last = 0, spawnAcc = 0, raf = 0;

    const air = () => Math.pow(40, airIn.value / 100); // 1× … 40×
    const t = () => sizeIn.value / 100;
    const alpha = () => 4 * Math.pow(1 - t(), 1.6); // wavelength exponent: 4 (molecules) → 0 (droplets)
    const tauOf = (l) => (t() === 0 ? S.rayleighTau(l) : TAU550 * Math.pow(550 / l, alpha()));

    function geom() {
      const portrait = W < 560;
      return {
        sunX: W * (portrait ? 0.09 : 0.07), beamY: H * 0.6,
        x0: W * (portrait ? 0.2 : 0.18), x1: W * (portrait ? 0.68 : 0.76),
        y0: H * 0.3, y1: H * 0.92, eyeX: W * 0.92, skyEyeX: W * 0.49, skyEyeY: H * 0.11,
      };
    }

    function makeParticles() {
      let seed = 11;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const g = geom();
      const k = t();
      const r = k < 0.33 ? 1.6 : k < 0.75 ? 4.5 : 10;
      const n = Math.round(((g.x1 - g.x0) * (g.y1 - g.y0)) / (r < 2 ? 260 : r < 5 ? 900 : 3200));
      particles = [];
      for (let i = 0; i < n; i++) particles.push([g.x0 + 8 + rnd() * (g.x1 - g.x0 - 16), g.y0 + 8 + rnd() * (g.y1 - g.y0 - 16), r * (0.8 + rnd() * 0.4)]);
    }

    function resize() {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      makeParticles();
      if (!running) drawStatic();
    }

    function spawn(g) {
      const i = Math.floor(Math.random() * WLS.length);
      photons.push({ i, x: g.sunX + 14, y: g.beamY + (Math.random() - 0.5) * H * 0.1, vx: 1, vy: 0, done: false });
    }

    function step(dt, g) {
      const speed = Math.max(160, W * 0.28);
      const boxW = g.x1 - g.x0, m = air();
      for (const p of photons) {
        const dx = p.vx * speed * dt, dy = p.vy * speed * dt;
        if (!p.done && p.x > g.x0 && p.x < g.x1 && p.y > g.y0 && p.y < g.y1) {
          const prob = 1 - Math.exp(-(tauOf(WLS[p.i]) * m * Math.abs(dx)) / boxW);
          if (Math.random() < prob) scatter(p);
        }
        p.x += dx; p.y += dy;
      }
      photons = photons.filter((p) => p.x > -10 && p.x < W + 10 && p.y > -10 && p.y < H + 10);
      flashes = flashes.filter((f) => (f.life -= dt) > 0);
    }

    function scatter(p) {
      p.done = true;
      const a = alpha();
      const spread = Math.PI * Math.min(1, a / 4 + 0.12); // big particles mostly nudge light forward
      const ang = a > 3.5 ? Math.random() * Math.PI * 2 : (Math.random() - 0.5) * 2 * spread;
      p.vx = Math.cos(ang); p.vy = Math.sin(ang);
      flashes.push({ x: p.x, y: p.y, life: 0.35, i: p.i });
    }

    function drawScene(g) {
      ctx.clearRect(0, 0, W, H);
      // air box
      ctx.save();
      ctx.fillStyle = "rgba(0,120,191,.07)";
      ctx.strokeStyle = "#23233A"; ctx.lineWidth = 2; ctx.setLineDash([7, 6]);
      roundRect(g.x0, g.y0, g.x1 - g.x0, g.y1 - g.y0, 10); ctx.fill(); ctx.stroke();
      ctx.restore();
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.fillStyle = "rgba(0,120,191,.45)";
      for (const [x, y, r] of particles) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }
      ctx.restore();
      label("AIR", g.x0 + 10, g.y1 - 12, "left");
      // sun
      ctx.save();
      ctx.fillStyle = "#FFE800"; ctx.strokeStyle = "#23233A"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(g.sunX, g.beamY, 16, 0, 7); ctx.fill(); ctx.stroke();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        ctx.beginPath(); ctx.moveTo(g.sunX + Math.cos(a) * 21, g.beamY + Math.sin(a) * 21); ctx.lineTo(g.sunX + Math.cos(a) * 28, g.beamY + Math.sin(a) * 28); ctx.stroke();
      }
      ctx.restore();
      label("SUN", g.sunX, g.beamY + 46, "center");
      eye(g.eyeX, g.beamY, 0); label("you, facing", W - 8, g.beamY + 32, "right"); label("the sun", W - 8, g.beamY + 47, "right");
      eye(g.skyEyeX, g.skyEyeY, Math.PI / 2); label("you, facing the sky", g.skyEyeX + 26, g.skyEyeY + 4, "left");
    }

    function drawPhotons() {
      for (const p of photons) {
        ctx.fillStyle = COLS[p.i];
        ctx.strokeStyle = COLS[p.i];
        ctx.globalAlpha = p.done ? 0.75 : 1;
        ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 12, p.y - p.vy * 12); ctx.stroke();
        ctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 7); ctx.fill();
      }
      ctx.globalAlpha = 1;
      for (const f of flashes) {
        ctx.strokeStyle = COLS[f.i]; ctx.globalAlpha = f.life / 0.35; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(f.x, f.y, 4 + (0.35 - f.life) * 30, 0, 7); ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    // Reduced motion: draw 140 photon paths at once instead of animating.
    function drawStatic() {
      const g = geom();
      drawScene(g);
      let seed = 3;
      const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
      const m = air(), boxW = g.x1 - g.x0;
      ctx.lineWidth = 1.6;
      for (let n = 0; n < 140; n++) {
        const i = n % WLS.length;
        const y = g.beamY + (rnd() - 0.5) * H * 0.1;
        // where (if anywhere) does it scatter?
        const tau = tauOf(WLS[i]) * m;
        const u = rnd();
        const frac = -Math.log(1 - u) / tau; // fraction of the box crossed before scattering
        ctx.strokeStyle = COLS[i]; ctx.globalAlpha = 0.55;
        ctx.beginPath(); ctx.moveTo(g.sunX + 14, y);
        if (frac < 1) {
          const sx = g.x0 + frac * boxW;
          ctx.lineTo(sx, y);
          const a = alpha() > 3.5 ? rnd() * Math.PI * 2 : (rnd() - 0.5) * 2 * Math.PI * Math.min(1, alpha() / 4 + 0.12);
          ctx.lineTo(sx + Math.cos(a) * W * 0.18, y + Math.sin(a) * W * 0.18);
        } else ctx.lineTo(g.eyeX - 20, y);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }

    function frame(now) {
      raf = 0;
      if (!running || !visible) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const g = geom();
      spawnAcc += dt * 70;
      while (spawnAcc > 1 && photons.length < 500) { spawn(g); spawnAcc -= 1; }
      step(dt, g);
      drawScene(g);
      drawPhotons();
      raf = requestAnimationFrame(frame);
    }
    function kick() { if (!raf && running && visible) { last = 0; raf = requestAnimationFrame(frame); } }

    function roundRect(x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    }
    function label(text, x, y, align) {
      ctx.save();
      ctx.font = "700 12px 'Bricolage Grotesque', system-ui, sans-serif";
      ctx.fillStyle = "#23233A"; ctx.textAlign = align; ctx.letterSpacing = "0.06em";
      ctx.fillText(text.toUpperCase(), x, y);
      ctx.restore();
    }
    function eye(x, y, rot) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.fillStyle = "#F4EFE4"; ctx.strokeStyle = "#23233A"; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(14, 0); ctx.quadraticCurveTo(0, -13, -14, 0); ctx.quadraticCurveTo(0, 13, 14, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#23233A"; ctx.beginPath(); ctx.arc(-3, 0, 4.5, 0, 7); ctx.fill();
      ctx.restore();
    }

    let liveT = 0;
    function readouts() {
      const m = air(), a = alpha();
      $("toy-air-out").textContent = `${m < 10 ? m.toFixed(1) : Math.round(m)}×`;
      const k = t();
      $("toy-size-out").textContent = k === 0 ? "air molecules" : k < 0.33 ? "very fine haze" : k < 0.75 ? "smoke and haze" : "cloud droplets";
      $("toy-ratio").textContent = `${Math.pow(700 / 450, a).toFixed(1)}×`;
      const direct = S.filtered((l) => Math.exp(-tauOf(l) * m));
      const sky = S.filtered((l) => 1 - Math.exp(-tauOf(l) * m));
      $("toy-direct-chip").style.background = S.css(S.chroma(direct.rgb));
      $("toy-sky-chip").style.background = S.css(S.chroma(sky.rgb));
      $("toy-direct-name").textContent = S.colorName(direct.rgb);
      $("toy-sky-name").textContent = S.colorName(sky.rgb);
      clearTimeout(liveT);
      liveT = setTimeout(() => {
        $("toy-live").textContent = `${$("toy-air-out").textContent} air, ${$("toy-size-out").textContent}. Light straight through looks ${$("toy-direct-name").textContent}; light knocked toward you looks ${$("toy-sky-name").textContent}.`;
      }, 400);
    }

    airIn.addEventListener("input", () => { readouts(); if (!running) drawStatic(); });
    sizeIn.addEventListener("input", () => { makeParticles(); readouts(); if (!running) drawStatic(); });

    const pauseBtn = $("toy-pause");
    if (reduceMotion) { pauseBtn.textContent = "Animate"; }
    pauseBtn.addEventListener("click", () => {
      running = !running;
      pauseBtn.setAttribute("aria-pressed", String(!running));
      pauseBtn.textContent = running ? "Pause" : reduceMotion ? "Animate" : "Play";
      if (running) { photons = []; kick(); } else drawStatic();
    });
    if (reduceMotion) pauseBtn.setAttribute("aria-pressed", "true");

    new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; visible = onScreen && !document.hidden; kick(); }).observe(canvas);
    document.addEventListener("visibilitychange", () => { visible = onScreen && !document.hidden; kick(); });
    new ResizeObserver(resize).observe(canvas);
    readouts();

    return {
      setSize(v) { sizeIn.value = v; makeParticles(); readouts(); if (!running) drawStatic(); },
    };
  })();

  /* ---------- 03 why not violet ---------- */
  (function violet() {
    const chart = $("violet-chart");
    const cap = $("violet-cap");
    const WL = [];
    for (let l = 380; l <= 700; l += 20) WL.push(l);
    const norm = (a) => { const m = Math.max(...a); return a.map((v) => v / m); };
    const sun = norm(WL.map((l) => S.planck(l)));
    const scat = norm(WL.map((l, i) => sun[i] * Math.pow(l, -4)));
    const sky = S.filtered((l) => S.rayleighTau(l));
    const violet410 = S.spectralCSS(410);
    // how strongly sky light drives each of the three sensor curves
    const sens = [0, 0, 0];
    for (let l = 380; l <= 700; l += 5) {
      const c = S.cmf(l), s = S.planck(l) * Math.pow(l, -4);
      sens[0] += s * c[2]; sens[1] += s * c[1]; sens[2] += s * c[0];
    }
    const sensN = norm(sens);

    const steps = [
      { rows: ["sun"], text: "<strong>Step 1.</strong> Sunlight. It contains every color, but there's a bit less violet than blue to start with." },
      { rows: ["sun", "scat"], text: "<strong>Step 2.</strong> Multiply by how strongly air scatters each color (1/wavelength<sup>4</sup>). This is the light coming from the sky, and it's strongest at the violet end. So far, violet wins." },
      { rows: ["sun", "scat", "cmf"], text: "<strong>Step 3.</strong> But your eye doesn't measure wavelengths one by one. It has three kinds of color sensors, called cones, and each responds to a broad band. The curves here are the standard color-matching curves (CIE 1931), which stand in for the cones. Look at the far left: they barely respond to deep violet at all." },
      { rows: ["sun", "scat", "cmf", "mix"], text: "<strong>Step 4.</strong> Add up how hard the sky's light drives each curve. The blue-ish one responds most, but the other two respond too. That mix reads as pale sky blue, not violet." },
    ];
    let cur = 0;

    const W = 640, rowH = 92, gap = 26, padL = 128;
    function barsRow(y, vals, title, sub) {
      const bw = (W - padL - 10) / vals.length;
      let s = `<text x="0" y="${y + 30}" class="vc-title">${title}</text><text x="0" y="${y + 48}" class="vc-sub">${sub}</text>`;
      vals.forEach((v, i) => {
        const h = Math.max(1.5, v * (rowH - 14));
        s += `<rect x="${(padL + i * bw + 1).toFixed(1)}" y="${(y + rowH - h).toFixed(1)}" width="${(bw - 2).toFixed(1)}" height="${h.toFixed(1)}" fill="${S.spectralCSS(WL[i])}" stroke="#23233A" stroke-width="1"/>`;
      });
      return s + `<line x1="${padL}" x2="${W - 10}" y1="${y + rowH}" y2="${y + rowH}" stroke="#23233A" stroke-width="1.5"/>`;
    }
    function cmfRow(y) {
      const x = (l) => padL + ((l - 380) / 320) * (W - padL - 10);
      const curves = [[2, "#0078BF", "blue-ish"], [1, "#2DA44E", "green-ish"], [0, "#FF6C2F", "red-ish"]];
      let peak = 0;
      for (let l = 380; l <= 700; l += 4) peak = Math.max(peak, ...S.cmf(l));
      let s = `<text x="0" y="${y + 30}" class="vc-title">× color</text><text x="0" y="${y + 48}" class="vc-sub">matching curves</text>`;
      s += `<rect x="${x(380)}" y="${y}" width="${x(420) - x(380)}" height="${rowH}" fill="url(#hatch)" opacity=".9"/>`;
      for (const [k, col, name] of curves) {
        let d = "";
        for (let l = 380; l <= 700; l += 4) d += `${l === 380 ? "M" : "L"}${x(l).toFixed(1)},${(y + rowH - (S.cmf(l)[k] / peak) * (rowH - 8)).toFixed(1)}`;
        s += `<path d="${d}" fill="none" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>`;
        const lp = k === 2 ? 445 : k === 1 ? 555 : 640;
        s += `<text x="${x(lp) + 6}" y="${y + 10 + (k === 0 ? 6 : 0)}" class="vc-curve" fill="${col}">${name}</text>`;
      }
      s += `<text x="${x(381)}" y="${y + rowH + 16}" class="vc-note">eyes barely see this</text>`;
      return s + `<line x1="${padL}" x2="${W - 10}" y1="${y + rowH}" y2="${y + rowH}" stroke="#23233A" stroke-width="1.5"/>`;
    }
    function mixRow(y) {
      const names = ["blue-ish", "green-ish", "red-ish"], cols = ["#0078BF", "#2DA44E", "#FF6C2F"];
      let s = `<text x="0" y="${y + 30}" class="vc-title">= eye</text><text x="0" y="${y + 48}" class="vc-sub">response</text>`;
      const bw = 70;
      sensN.forEach((v, i) => {
        const h = v * (rowH - 14);
        const bx = padL + 10 + i * (bw + 18);
        s += `<rect x="${bx}" y="${y + rowH - h}" width="${bw}" height="${h}" fill="${cols[i]}" stroke="#23233A" stroke-width="1.5"/>`;
        s += `<text x="${bx + bw / 2}" y="${y + rowH + 16}" text-anchor="middle" class="vc-note">${names[i]}</text>`;
      });
      const sx = padL + 10 + 3 * (bw + 18) + 20;
      s += `<text x="${sx}" y="${y + 12}" class="vc-sub">looks like</text>`;
      s += `<rect x="${sx}" y="${y + 22}" width="76" height="62" rx="8" fill="${S.css(S.chroma(sky.rgb))}" stroke="#23233A" stroke-width="2"/>`;
      s += `<text x="${sx + 38}" y="${y + rowH + 16}" text-anchor="middle" class="vc-note">sky light</text>`;
      s += `<rect x="${sx + 96}" y="${y + 22}" width="76" height="62" rx="8" fill="${violet410}" stroke="#23233A" stroke-width="2"/>`;
      s += `<text x="${sx + 134}" y="${y + rowH + 16}" text-anchor="middle" class="vc-note">pure violet</text>`;
      return s;
    }

    function render() {
      const st = steps[cur];
      const rows = st.rows;
      const H = rows.length * (rowH + gap) + 10;
      let y = 4, body = "";
      for (const r of rows) {
        if (r === "sun") body += barsRow(y, sun, "Sunlight", "a 5,500 °C glow");
        if (r === "scat") body += barsRow(y, scat, "× scattering", "= light from the sky");
        if (r === "cmf") body += cmfRow(y);
        if (r === "mix") body += mixRow(y);
        y += rowH + gap;
      }
      chart.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${st.text.replace(/<[^>]+>/g, "")}"><defs><pattern id="hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="6" height="6" fill="#F4EFE4"/><line x1="0" y1="0" x2="0" y2="6" stroke="#FF48B0" stroke-width="2.5"/></pattern></defs>${body}</svg>`;
      cap.innerHTML = st.text;
      $("v-count").textContent = `Step ${cur + 1} of ${steps.length}`;
      $("v-prev").disabled = cur === 0;
      $("v-next").disabled = cur === steps.length - 1;
    }
    $("v-prev").addEventListener("click", () => { cur = Math.max(0, cur - 1); render(); });
    $("v-next").addEventListener("click", () => { cur = Math.min(steps.length - 1, cur + 1); render(); });
    render();
  })();

  /* ---------- 04 sunset path ---------- */
  (function path() {
    const svg = $("path-svg"), input = $("path-elev");
    const NS = "http://www.w3.org/2000/svg";
    const WLS = [410, 450, 500, 550, 600, 650, 700];
    const cx = 400, cy = 1420, R = 1100, A = 60; // drawn atmosphere: 60/1100 vs real 60/6360 ≈ 6× too thick
    const ox = 240, oy = cy - R; // the observer stands left of centre so the long sunset ray fits
    const el = (tag, attrs, parent = svg) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); parent.appendChild(e); return e; };

    // observer sits at the top of the circle, rotated so local "up" is vertical
    const defs = el("defs", {});
    const grad = el("linearGradient", { id: "rayGrad", gradientUnits: "userSpaceOnUse" }, defs);
    const g0 = el("stop", { offset: "0", "stop-color": "#fff" }, grad);
    const g1 = el("stop", { offset: "1", "stop-color": "#fff" }, grad);
    const clip = el("clipPath", { id: "pathClip" }, defs);
    el("rect", { x: 0, y: 165, width: 800, height: 265 }, clip);
    const world = el("g", { "clip-path": "url(#pathClip)" });
    // earth circle is centred at (cx, cy); rotate the world so the observer (at angle θ0) is at (ox, oy)
    const theta0 = Math.asin((ox - cx) / R);
    const obsX = cx + R * Math.sin(theta0), obsY = cy - R * Math.cos(theta0);
    el("circle", { cx, cy, r: R + A, fill: "rgba(0,120,191,.16)", stroke: "#0078BF", "stroke-width": 2, "stroke-dasharray": "6 6" }, world);
    el("circle", { cx, cy, r: R + A * 0.45, fill: "rgba(0,120,191,.10)" }, world);
    el("circle", { cx, cy, r: R, fill: "#FF48B0", stroke: "#23233A", "stroke-width": 3 }, world);
    const straight = el("line", { stroke: "#23233A", "stroke-width": 2, "stroke-dasharray": "3 5" }, world);
    const beyond = el("line", { stroke: "#23233A", "stroke-width": 1.5, "stroke-dasharray": "2 6", opacity: 0.6 }, world);
    const ray = el("line", { stroke: "url(#rayGrad)", "stroke-width": 9, "stroke-linecap": "round" }, world);
    const rayEdge = el("line", { stroke: "#23233A", "stroke-width": 1.5, fill: "none", opacity: 0.0 }, world);
    const sun = el("circle", { r: 20, fill: "#FFE800", stroke: "#23233A", "stroke-width": 2.5 }, world);
    el("circle", { cx: obsX, cy: obsY - 7, r: 7, fill: "#FFE800", stroke: "#23233A", "stroke-width": 2.5 }, world);
    const tAtm = el("text", { x: 640, y: 312, class: "pd-label" }, world); tAtm.textContent = "ATMOSPHERE";
    const tYou = el("text", { x: obsX, y: obsY + 26, "text-anchor": "middle", class: "pd-label" }, world); tYou.textContent = "YOU";
    const tPath = el("text", { class: "pd-label" }, world);
    rayEdge.remove();

    const bars = $("path-bars");
    bars.innerHTML = WLS.map((l) => `<div class="bar"><span class="bar-fill" style="background:${S.spectralCSS(l)}"></span><span class="bar-pct">–</span><span class="bar-wl">${l}</span></div>`).join("");
    const fills = [...bars.querySelectorAll(".bar-fill")], pcts = [...bars.querySelectorAll(".bar-pct")];

    let pathLive = 0;
    function update() {
      const e = +input.value;
      const er = (e * Math.PI) / 180;
      // local frame at the observer: up = (sinθ0, -cosθ0), east = (cosθ0, sinθ0)
      const ux = Math.sin(theta0), uy = -Math.cos(theta0), exx = Math.cos(theta0), exy = Math.sin(theta0);
      const dx = exx * Math.cos(er) + ux * Math.sin(er), dy = exy * Math.cos(er) + uy * Math.sin(er);
      // distance along d from observer to the top of the drawn atmosphere
      const px = obsX - cx, py = obsY - cy;
      const b = px * dx + py * dy, c = px * px + py * py - (R + A) * (R + A);
      const L = -b + Math.sqrt(b * b - c);
      const qx = obsX + dx * L, qy = obsY + dy * L;
      ray.setAttribute("x1", qx); ray.setAttribute("y1", qy); ray.setAttribute("x2", obsX); ray.setAttribute("y2", obsY - 7);
      grad.setAttribute("x1", qx); grad.setAttribute("y1", qy); grad.setAttribute("x2", obsX); grad.setAttribute("y2", obsY);
      const sunDist = L + 70;
      sun.setAttribute("cx", obsX + dx * sunDist); sun.setAttribute("cy", obsY + dy * sunDist);
      beyond.setAttribute("x1", qx); beyond.setAttribute("y1", qy); beyond.setAttribute("x2", obsX + dx * (sunDist - 22)); beyond.setAttribute("y2", obsY + dy * (sunDist - 22));
      straight.setAttribute("x1", obsX - 14); straight.setAttribute("y1", obsY - 7); straight.setAttribute("x2", obsX - 14 + ux * A); straight.setAttribute("y2", obsY - 7 + uy * A);
      tPath.setAttribute("x", obsX - 22); tPath.setAttribute("y", obsY - A / 2 - 2); tPath.setAttribute("text-anchor", "end");
      tPath.textContent = "SHORTEST PATH";

      const m = S.airMass(e);
      const T = WLS.map((l) => Math.exp(-S.rayleighTau(l) * m));
      T.forEach((v, i) => { fills[i].style.height = `${Math.max(1, v * 100)}%`; pcts[i].textContent = fmtPct(v); });
      const direct = S.filtered((l) => Math.exp(-S.rayleighTau(l) * m));
      const col = S.css(S.chroma(direct.rgb));
      g0.setAttribute("stop-color", "#FFFFFF");
      g1.setAttribute("stop-color", col);
      $("path-chip").style.background = col;
      $("path-chip-name").textContent = S.colorName(direct.rgb);
      const overhead = S.filtered((l) => Math.exp(-S.rayleighTau(l))).Y;
      $("path-bright").textContent = fmtPct(direct.Y / overhead);
      $("path-elev-out").textContent = `${e}°`;
      $("path-air").textContent = `${m < 10 ? m.toFixed(1) : Math.round(m)}×`;
      const tb = Math.exp(-S.rayleighTau(450) * m), tr = Math.exp(-S.rayleighTau(700) * m);
      const blueTxt = tb < 0.01 ? `about ${Math.max(1, Math.round(tb * 10000))} in 10,000` : fmtPct(tb);
      clearTimeout(pathLive);
      pathLive = setTimeout(() => { $("path-readout").textContent = `At ${e}°, ${blueTxt} of blue light (450 nm) gets through, and ${fmtPct(tr)} of red (700 nm).`; }, 350);
    }
    input.addEventListener("input", update);
    update();
  })();

  /* ---------- 05 try clouds ---------- */
  $("try-clouds").addEventListener("click", () => {
    toy.setSize(100);
    const fig = document.querySelector(".toy");
    fig.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "center" });
    $("toy-size").focus({ preventScroll: true });
  });

  /* jump links back to the hero */
  document.querySelectorAll("[data-jump]").forEach((a) =>
    a.addEventListener("click", (ev) => {
      ev.preventDefault();
      document.querySelector(".hero").scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
      const btn = document.querySelector(`[data-elev="${a.dataset.jump}"]`);
      if (btn) setTimeout(() => btn.click(), reduceMotion ? 0 : 500);
    })
  );

  /* ---------- 06 Mars prediction ---------- */
  document.querySelectorAll("[data-guess]").forEach((b) =>
    b.addEventListener("click", () => {
      const right = b.dataset.guess === "blue";
      document.querySelectorAll("[data-guess]").forEach((x) => { x.disabled = true; x.classList.toggle("is-picked", x === b); x.classList.toggle("is-right", x.dataset.guess === "blue"); });
      $("mars-verdict").innerHTML = right ? "<strong>You got it.</strong>" : b.dataset.guess === "red" ? "<strong>Not quite.</strong> Red is the answer on Earth. On Mars, the dust changes it." : "<strong>Not quite.</strong>";
      $("mars-answer").hidden = false;
      $("mars-verdict").setAttribute("tabindex", "-1");
      $("mars-verdict").focus();
    })
  );
})();
