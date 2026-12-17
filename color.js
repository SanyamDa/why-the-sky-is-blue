/* Spectrum → screen color, and the real numbers for air.
   CIE 1931 color matching functions: multi-lobe fit from Wyman, Sloan & Shirley (2013).
   Rayleigh optical depth: Hansen & Travis (1974). Air mass: Kasten & Young (1989). */
(function () {
  "use strict";

  const lobe = (x, mu, s1, s2) => {
    const t = (x - mu) / (x < mu ? s1 : s2);
    return Math.exp(-0.5 * t * t);
  };

  function cmf(l) {
    return [
      1.056 * lobe(l, 599.8, 37.9, 31.0) + 0.362 * lobe(l, 442.0, 16.0, 26.7) - 0.065 * lobe(l, 501.1, 20.4, 26.2),
      0.821 * lobe(l, 568.8, 46.9, 40.5) + 0.286 * lobe(l, 530.9, 16.3, 31.1),
      1.217 * lobe(l, 437.0, 11.8, 36.0) + 0.681 * lobe(l, 459.0, 26.0, 13.8),
    ];
  }

  // Planck's law, relative units. The Sun is close to a 5,778 K glowing body.
  function planck(lnm, T = 5778) {
    const l = lnm * 1e-9;
    return 1 / (Math.pow(l * 1e6, 5) * (Math.exp(0.014388 / (l * T)) - 1));
  }

  const WL = [];
  for (let l = 380; l <= 780; l += 5) WL.push(l);
  const SUN = WL.map((l) => planck(l));
  const sunMax = Math.max(...SUN);
  for (let i = 0; i < SUN.length; i++) SUN[i] /= sunMax;

  function xyzOf(filter) {
    let X = 0, Y = 0, Z = 0;
    for (let i = 0; i < WL.length; i++) {
      const s = SUN[i] * filter(WL[i]);
      const c = cmf(WL[i]);
      X += s * c[0]; Y += s * c[1]; Z += s * c[2];
    }
    return [X, Y, Z];
  }

  const toLinearRGB = ([X, Y, Z]) => [
    3.2406 * X - 1.5372 * Y - 0.4986 * Z,
    -0.9689 * X + 1.8758 * Y + 0.0415 * Z,
    0.0557 * X - 0.2040 * Y + 1.0570 * Z,
  ];

  const SUN_XYZ = xyzOf(() => 1);
  const SUN_RGB = toLinearRGB(SUN_XYZ);

  /* Sunlight passed through a filter (fraction kept at each wavelength).
     White-balanced so that unfiltered sunlight is exactly white, the way your eyes adapt.
     Returns linear RGB and Y = brightness relative to unfiltered sunlight. */
  function filtered(filter) {
    const xyz = xyzOf(filter);
    const rgb = toLinearRGB(xyz).map((v, i) => v / SUN_RGB[i]);
    return { rgb, Y: xyz[1] / SUN_XYZ[1] };
  }

  const gamma = (v) => {
    v = Math.max(0, Math.min(1, v));
    return v <= 0.0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - 0.055;
  };

  // Color only (brightness removed): scale so the brightest channel is 1.
  function chroma(rgb) {
    const r = rgb.map((v) => Math.max(0, v));
    const m = Math.max(...r) || 1;
    return r.map((v) => v / m);
  }

  const css = (rgbLin) => `rgb(${rgbLin.map((v) => Math.round(255 * gamma(v))).join(",")})`;

  /* A pure wavelength as a display color. Pure spectral colors can't be shown on a screen,
     so this uses the common piecewise approximation (after Dan Bruton), for labels only. */
  function spectralCSS(l) {
    let r = 0, g = 0, b = 0;
    if (l < 440) { r = (440 - l) / 60; b = 1; }
    else if (l < 490) { g = (l - 440) / 50; b = 1; }
    else if (l < 510) { g = 1; b = (510 - l) / 20; }
    else if (l < 580) { r = (l - 510) / 70; g = 1; }
    else if (l < 645) { r = 1; g = (645 - l) / 65; }
    else r = 1;
    let f = 1;
    if (l < 420) f = 0.3 + (0.7 * (l - 380)) / 40;
    else if (l > 700) f = 0.3 + (0.7 * (780 - l)) / 80;
    const ch = (v) => Math.round(255 * Math.pow(v * f, 0.8));
    return `rgb(${ch(r)},${ch(g)},${ch(b)})`;
  }

  function rayleighTau(lnm) {
    const u = lnm / 1000;
    return 0.008569 * Math.pow(u, -4) * (1 + 0.0113 * Math.pow(u, -2) + 0.00013 * Math.pow(u, -4));
  }

  // How many "atmospheres" of air the sunlight crosses, relative to the sun straight overhead.
  function airMass(elevDeg) {
    const z = 90 - Math.max(0, Math.min(90, elevDeg));
    return 1 / (Math.cos((z * Math.PI) / 180) + 0.50572 * Math.pow(96.07995 - z, -1.6364));
  }

  // Rough everyday name for a color, used in readouts and screen-reader text.
  function colorName(rgbLin) {
    const [r, g, b] = chroma(rgbLin).map(gamma);
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    const sat = max === 0 ? 0 : (max - min) / max;
    if (sat < 0.1) return "white";
    let h;
    if (max === r) h = ((g - b) / (max - min)) * 60;
    else if (max === g) h = (2 + (b - r) / (max - min)) * 60;
    else h = (4 + (r - g) / (max - min)) * 60;
    if (h < 0) h += 360;
    const pale = sat < 0.35 ? "pale " : "";
    let name;
    if (h < 14 || h >= 340) name = "red";
    else if (h < 28) name = "red-orange";
    else if (h < 42) name = "orange";
    else if (h < 58) name = "golden yellow";
    else if (h < 75) name = "yellow";
    else if (h < 160) name = "green";
    else if (h < 195) name = "cyan";
    else if (h < 250) name = "blue";
    else if (h < 285) name = "violet";
    else name = "pink";
    return pale + name;
  }

  window.Spectra = { WL, SUN, cmf, planck, filtered, chroma, gamma, css, spectralCSS, rayleighTau, airMass, colorName };
})();
