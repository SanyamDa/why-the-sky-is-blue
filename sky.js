/* The hero: a physically based sky.
   Single scattering through a spherical atmosphere (Nishita et al. 1993), with Rayleigh
   scattering from air molecules and Mie scattering from a fixed amount of haze. */
(function () {
  "use strict";

  const R = 6360e3, RA = 6420e3, HR = 8000, HM = 1200;
  const BR = [5.8e-6, 13.5e-6, 33.1e-6]; // red 680 nm, green 550 nm, blue 440 nm
  const BM = 9e-6, G = 0.8, SUN_I = 22;
  // Ozone absorbs orange and red (Chappuis band). Values from Hillaire (2020); layer peaks at 25 km.
  const BO = [0.65e-6, 1.881e-6, 0.085e-6];
  const ozone = (h) => Math.max(0, 1 - Math.abs(h - 25000) / 15000);
  const NV = 16, NL = 8;
  const OY = R + 2; // eye height: 2 m

  function hitSphere(ox, oy, oz, dx, dy, dz, r) {
    const b = dx * ox + dy * oy + dz * oz;
    const c = ox * ox + oy * oy + oz * oz - r * r;
    const d = b * b - c;
    if (d < 0) return null;
    const s = Math.sqrt(d);
    return [-b - s, -b + s];
  }

  // Light reaching the eye from direction d when the sun is in direction s.
  function skyLight(dx, dy, dz, sx, sy, sz, out) {
    const top = hitSphere(0, OY, 0, dx, dy, dz, RA);
    let tmax = top[1];
    const ground = hitSphere(0, OY, 0, dx, dy, dz, R);
    if (ground && ground[0] > 0) tmax = Math.min(tmax, ground[0]);
    const seg = tmax / NV;
    const mu = dx * sx + dy * sy + dz * sz;
    const pR = (3 / (16 * Math.PI)) * (1 + mu * mu);
    const pM = ((3 / (8 * Math.PI)) * ((1 - G * G) * (1 + mu * mu))) / ((2 + G * G) * Math.pow(1 + G * G - 2 * G * mu, 1.5));
    let odR = 0, odM = 0, odO = 0, r0 = 0, r1 = 0, r2 = 0, m0 = 0, m1 = 0, m2 = 0;
    for (let i = 0; i < NV; i++) {
      const t = (i + 0.5) * seg;
      const px = dx * t, py = OY + dy * t, pz = dz * t;
      const h = Math.sqrt(px * px + py * py + pz * pz) - R;
      const hr = Math.exp(-h / HR) * seg, hm = Math.exp(-h / HM) * seg;
      odR += hr; odM += hm; odO += ozone(h) * seg;
      const lt = hitSphere(px, py, pz, sx, sy, sz, RA)[1];
      const segL = lt / NL;
      let lR = 0, lM = 0, lO = 0, j = 0;
      for (; j < NL; j++) {
        const tl = (j + 0.5) * segL;
        const qx = px + sx * tl, qy = py + sy * tl, qz = pz + sz * tl;
        const hl = Math.sqrt(qx * qx + qy * qy + qz * qz) - R;
        if (hl < 0) break; // this bit of air is in Earth's shadow
        lR += Math.exp(-hl / HR) * segL;
        lM += Math.exp(-hl / HM) * segL;
        lO += ozone(hl) * segL;
      }
      if (j === NL) {
        const tm = BM * 1.1 * (odM + lM), tr = odR + lR, to = odO + lO;
        const a0 = Math.exp(-(BR[0] * tr + tm + BO[0] * to)), a1 = Math.exp(-(BR[1] * tr + tm + BO[1] * to)), a2 = Math.exp(-(BR[2] * tr + tm + BO[2] * to));
        r0 += a0 * hr; r1 += a1 * hr; r2 += a2 * hr;
        m0 += a0 * hm; m1 += a1 * hm; m2 += a2 * hm;
      }
    }
    out[0] = SUN_I * (r0 * BR[0] * pR + m0 * BM * pM);
    out[1] = SUN_I * (r1 * BR[1] * pR + m1 * BM * pM);
    out[2] = SUN_I * (r2 * BR[2] * pR + m2 * BM * pM);
  }

  // Fraction of direct sunlight (R, G, B) that survives the trip to the eye.
  function sunTransmittance(sx, sy, sz) {
    const g = hitSphere(0, OY, 0, sx, sy, sz, R);
    if (g && g[0] > 0) return [0, 0, 0];
    const t = hitSphere(0, OY, 0, sx, sy, sz, RA)[1];
    const n = 64, seg = t / n;
    let odR = 0, odM = 0, odO = 0;
    for (let i = 0; i < n; i++) {
      const s = (i + 0.5) * seg;
      const qx = sx * s, qy = OY + sy * s, qz = sz * s;
      const h = Math.sqrt(qx * qx + qy * qy + qz * qz) - R;
      odR += Math.exp(-h / HR) * seg;
      odM += Math.exp(-h / HM) * seg;
      odO += ozone(h) * seg;
    }
    return BR.map((b, i) => Math.exp(-(b * odR + BM * 1.1 * odM + BO[i] * odO)));
  }

  const tone = (v, k = 1) => {
    const x = 1 - Math.exp(-v * 1.25 * k);
    return x <= 0.0031308 ? 12.92 * x : 1.055 * Math.pow(x, 1 / 2.4) - 0.055;
  };

  window.SkyModel = { skyLight, sunTransmittance, tone };

  /* ---------- the hero widget ---------- */
  const canvas = document.getElementById("sky");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const buf = document.createElement("canvas");
  const bctx = buf.getContext("2d");
  const slider = document.getElementById("sun-elev");
  const out = {
    elev: document.getElementById("sun-elev-out"),
    air: document.getElementById("hero-air"),
    chip: document.getElementById("hero-sun-chip"),
    sunName: document.getElementById("hero-sun-name"),
    zenithChip: document.getElementById("hero-zenith-chip"),
    zenithName: document.getElementById("hero-zenith-name"),
    live: document.getElementById("hero-live"),
  };
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

  const ELEV_MIN = -6, ELEV_MAX = 70, TOP_ELEV = 78;
  const state = { elev: +slider.value, az: 0.18, W: 0, H: 0, fov: 1.9, horizon: 0.8, hover: false, drag: false };
  let hills = [], lin = null;

  function layout() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    state.W = rect.width; state.H = rect.height;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const aspect = rect.width / rect.height;
    state.fov = Math.min(2.1, 1.05 * aspect); // radians of view, narrower on a phone
    state.horizon = aspect < 1 ? 0.78 : 0.8;
    const bw = Math.max(64, Math.min(170, Math.round(rect.width / 5)));
    buf.width = bw;
    buf.height = Math.max(40, Math.round(bw / aspect));
    hills = makeHills();
    render();
  }

  // Deterministic hills, so the scene is the same on every visit.
  function makeHills() {
    let seed = 7;
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
    const layers = [];
    const specs = [
      { amp: 0.042, base: -0.004, n: 5, color: "#0078BF", alpha: 0.8 },
      { amp: 0.03, base: -0.03, n: 7, color: "#FF48B0", alpha: 0.95 },
      { amp: 0.016, base: -0.09, n: 9, color: "#23233A", alpha: 1 },
    ];
    for (const s of specs) {
      const pts = [];
      const phase = rnd() * 6, phase2 = rnd() * 6;
      for (let i = 0; i <= 60; i++) {
        const x = i / 60;
        const valley = 0.25 + 0.75 * Math.min(1, Math.abs(x - 0.6) / 0.22); // a dip where the sun sets
        const y = s.base + s.amp * valley * (0.55 + 0.3 * Math.sin(x * s.n + phase) + 0.15 * Math.sin(x * s.n * 2.7 + phase2));
        pts.push([x, y]);
      }
      layers.push({ ...s, pts });
    }
    return layers;
  }

  const elevToY = (e) => state.H * state.horizon * (1 - e / TOP_ELEV);
  const yToElev = (y) => TOP_ELEV * (1 - y / (state.H * state.horizon));
  const azToX = (a) => state.W * (0.5 + a / state.fov);
  const xToAz = (x) => (x / state.W - 0.5) * state.fov;

  const tmp = [0, 0, 0];
  function render() {
    if (!state.W) return;
    const e = (state.elev * Math.PI) / 180, a = state.az;
    const sx = Math.cos(e) * Math.sin(a), sy = Math.sin(e), sz = Math.cos(e) * Math.cos(a);
    const bw = buf.width, bh = buf.height;
    const img = bctx.createImageData(bw, bh);
    const d = img.data;
    if (!lin || lin.length !== bw * bh * 3) lin = new Float32Array(bw * bh * 3);
    const horizonRow = bh * state.horizon;
    let zenith = null, lumSum = 0, lumN = 0;
    for (let y = 0; y < bh; y++) {
      const elevDeg = TOP_ELEV * (1 - (y + 0.5) / horizonRow);
      const ev = (Math.max(elevDeg, 0.15) * Math.PI) / 180;
      for (let x = 0; x < bw; x++) {
        const az = ((x + 0.5) / bw - 0.5) * state.fov;
        skyLight(Math.cos(ev) * Math.sin(az), Math.sin(ev), Math.cos(ev) * Math.cos(az), sx, sy, sz, tmp);
        const k = (y * bw + x) * 3;
        lin[k] = tmp[0]; lin[k + 1] = tmp[1]; lin[k + 2] = tmp[2];
        if (y < horizonRow) { lumSum += 0.2126 * tmp[0] + 0.7152 * tmp[1] + 0.0722 * tmp[2]; lumN++; }
      }
    }
    // Like your eyes, the picture adapts as the light fades (up to 10× brighter at dusk).
    const expo = Math.max(1, Math.min(10, 0.24 / (lumSum / lumN || 1e-6)));
    state.expo = expo;
    for (let i = 0, j = 0; i < d.length; i += 4, j += 3) {
      d[i] = 255 * tone(lin[j], expo); d[i + 1] = 255 * tone(lin[j + 1], expo); d[i + 2] = 255 * tone(lin[j + 2], expo); d[i + 3] = 255;
    }
    bctx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(buf, 0, 0, state.W, state.H);

    // the sky straight overhead, for the readout
    skyLight(0, 1, 0, sx, sy, sz, tmp);
    zenith = tmp.slice();

    // the sun disc
    const T = sunTransmittance(sx, sy, sz);
    const sunX = azToX(a), sunY = elevToY(state.elev);
    const rad = Math.max(10, Math.min(state.W, state.H) * 0.032);
    if (state.elev > -1) {
      const bright = Math.max(...T);
      const c = T.map((v) => v / (bright || 1));
      const fill = `rgb(${c.map((v) => Math.round(255 * Math.pow(v, 0.45))).join(",")})`;
      ctx.save();
      ctx.globalAlpha = Math.min(1, 0.35 + bright * 3);
      ctx.fillStyle = fill;
      ctx.beginPath(); ctx.arc(sunX, sunY, rad, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    // handle ring (always visible, so you can find the sun even after sunset)
    ctx.save();
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.strokeStyle = state.elev > 8 ? "rgba(35,35,58,.75)" : "rgba(255,255,255,.8)";
    ctx.globalAlpha = state.hover || state.drag || document.activeElement === slider ? 1 : 0.55;
    ctx.beginPath(); ctx.arc(sunX, Math.min(sunY, elevToY(-1)), rad + 9, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();

    // riso hills: overprinted ink layers
    for (const L of hills) {
      ctx.save();
      ctx.globalCompositeOperation = L.color === "#23233A" ? "source-over" : "multiply";
      ctx.globalAlpha = L.alpha;
      ctx.fillStyle = L.color;
      ctx.beginPath();
      ctx.moveTo(0, state.H);
      for (const [x, y] of L.pts) ctx.lineTo(x * state.W, state.H * state.horizon - y * state.H);
      ctx.lineTo(state.W, state.H);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    updateReadouts(T, zenith);
  }

  let liveTimer = 0;
  function updateReadouts(T, zenith) {
    const e = state.elev;
    out.elev.textContent = `${e > 0 ? "" : e < 0 ? "−" : ""}${Math.abs(e).toFixed(e < 5 && e > -5 ? 1 : 0)}°`;
    if (e > 0) {
      const m = Spectra.airMass(e);
      out.air.textContent = `${m < 10 ? m.toFixed(1) : Math.round(m)}× as much air`;
    } else {
      out.air.textContent = "sun is below the horizon";
    }
    // Same clean-air spectral model as the sunset section, so the two readouts always agree.
    const sunRGB = e > 0 ? Spectra.filtered((l) => Math.exp(-Spectra.rayleighTau(l) * Spectra.airMass(e))).rgb : T;
    const sunName = e > 0 ? Spectra.colorName(sunRGB) : "hidden";
    out.chip.style.background = e > 0 ? Spectra.css(Spectra.chroma(sunRGB)) : "transparent";
    out.sunName.textContent = sunName;
    const zc = zenith.map((v) => tone(v, state.expo));
    out.zenithChip.style.background = `rgb(${zc.map((v) => Math.round(255 * v)).join(",")})`;
    const zenithBright = Math.max(...zenith);
    const zName = Spectra.colorName(zenith).replace("pale ", "");
    out.zenithName.textContent = zenithBright < 0.004 ? "nearly black" : zName === "white" ? (zenithBright < 0.12 ? "gray" : "white") : (zenithBright < 0.12 ? "deep " : "") + zName;
    clearTimeout(liveTimer);
    liveTimer = setTimeout(() => {
      out.live.textContent = `Sun ${Math.abs(e).toFixed(1)}° ${e < 0 ? "below" : "above"} the horizon. ${e > 0 ? `Its light crosses ${out.air.textContent} as when it is straight overhead, and it looks ${sunName}.` : "The sun is hidden."} The sky overhead is ${out.zenithName.textContent}.`;
    }, 400);
  }

  let pending = false;
  function requestRender() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; render(); });
  }

  function setElev(v, fromSlider) {
    state.elev = Math.max(ELEV_MIN, Math.min(ELEV_MAX, v));
    if (!fromSlider) slider.value = state.elev.toFixed(1);
    requestRender();
  }

  slider.addEventListener("input", () => setElev(+slider.value, true));
  slider.addEventListener("focus", requestRender);
  slider.addEventListener("blur", requestRender);

  function placeFrom(ev) {
    const r = canvas.getBoundingClientRect();
    const x = ev.clientX - r.left, y = ev.clientY - r.top;
    state.az = Math.max(-state.fov / 2 + 0.05, Math.min(state.fov / 2 - 0.05, xToAz(x)));
    setElev(yToElev(y));
  }
  let lastType = "mouse";
  canvas.addEventListener("pointerdown", (ev) => {
    lastType = ev.pointerType;
    if (ev.pointerType !== "mouse") return; // touch: tap to place (see click) so scrolling still works
    state.drag = true;
    canvas.setPointerCapture(ev.pointerId);
    placeFrom(ev);
    stopTween();
  });
  canvas.addEventListener("pointermove", (ev) => {
    if (state.drag) placeFrom(ev);
    else if (ev.pointerType === "mouse") {
      const r = canvas.getBoundingClientRect();
      const near = Math.hypot(ev.clientX - r.left - azToX(state.az), ev.clientY - r.top - elevToY(state.elev)) < 50;
      if (near !== state.hover) { state.hover = near; requestRender(); }
    }
  });
  const endDrag = () => { if (state.drag) { state.drag = false; requestRender(); } };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);
  canvas.addEventListener("click", (ev) => { if (lastType !== "mouse") { stopTween(); placeFrom(ev); } });

  // presets glide the sun there
  let tween = 0;
  function stopTween() { cancelAnimationFrame(tween); }
  document.querySelectorAll("[data-elev]").forEach((btn) =>
    btn.addEventListener("click", () => {
      const target = +btn.dataset.elev;
      stopTween();
      if (reduceMotion) return setElev(target);
      const from = state.elev, t0 = performance.now(), dur = 900;
      const step = (now) => {
        const p = Math.min(1, (now - t0) / dur);
        const ease = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        setElev(from + (target - from) * ease);
        if (p < 1) tween = requestAnimationFrame(step);
      };
      tween = requestAnimationFrame(step);
    })
  );

  new ResizeObserver(() => layout()).observe(canvas);
})();
