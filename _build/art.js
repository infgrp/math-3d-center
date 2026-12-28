const ART = {
  // ── 공간도형 · 기하 ──
  "space-geometry-solid"(g) {
    g.scale(0.9, 0.9);
    const pr = (x, y, z) => [x * 0.95 + y * 0.45, -z + y * 0.3 - x * 0.08];
    const quad = (pts, fill, st) => { poly(g, pts.map((p) => pr(...p)), true); g.fillStyle = fill; g.fill(); g.strokeStyle = st; g.lineWidth = 2.5; g.stroke(); };
    quad([[-110, -70, -30], [110, -70, -30], [110, 70, -30], [-110, 70, -30]], "rgba(110,190,255,.28)", "#8fd0ff");
    quad([[-80, 0, -100], [80, 0, -100], [80, 0, 80], [-80, 0, 80]], "rgba(255,190,110,.26)", "#ffc98a");
    glowOn(g, "#fff", 12); g.strokeStyle = "#fff"; g.lineWidth = 4; poly(g, [pr(-80, 0, -30), pr(80, 0, -30)]); g.stroke(); glowOff(g);
    g.strokeStyle = "#ff8fb8"; g.lineWidth = 4; poly(g, [pr(-40, 60, -110), pr(50, -50, 95)]); g.stroke();
    disc(g, ...pr(13.6, -5.5, -30), 6, "#ff8fb8");
    label(g, "α", ...pr(-95, 55, -30).map((v, i) => v + (i ? 4 : 10))); label(g, "β", ...pr(62, 0, 62));
  },
  "space-coordinates-solid"(g) {
    const pr = (x, y, z) => [-x * 0.55 + y * 0.92, -z + x * 0.34 + y * 0.16 + 28];
    const O = pr(0, 0, 0);
    arrow(g, ...O, ...pr(140, 0, 0), "#ff9a9a", 3.5); arrow(g, ...O, ...pr(0, 130, 0), "#9be29b", 3.5); arrow(g, ...O, ...pr(0, 0, 135), "#8fc4ff", 3.5);
    label(g, "x", ...pr(158, 0, 0)); label(g, "y", ...pr(0, 146, 0)); label(g, "z", ...pr(0, 0, 152));
    const a = 78, b = 86, c = 84, V = (i) => pr(i & 1 ? a : 0, i & 2 ? b : 0, i & 4 ? c : 0);
    g.setLineDash([6, 6]); g.strokeStyle = "rgba(233,237,255,.6)"; g.lineWidth = 2;
    for (const [i, j] of [[1, 3], [2, 3], [3, 7], [1, 5], [2, 6], [4, 5], [4, 6], [5, 7], [6, 7]]) { poly(g, [V(i), V(j)]); g.stroke(); }
    g.setLineDash([]);
    glowOn(g, "#ffd76a", 18); g.strokeStyle = "#ffd76a"; g.lineWidth = 3.5; poly(g, [O, V(7)]); g.stroke(); disc(g, ...V(7), 8, "#ffd76a"); glowOff(g);
    label(g, "P", V(7)[0] + 18, V(7)[1] - 10); label(g, "O", O[0] - 14, O[1] + 14);
  },
  "three-perpendiculars-solid"(g) {
    const pr = (x, y, z) => [x * 0.95 + y * 0.5, -z + y * 0.34 + 40];
    poly(g, [[-120, -75, 0], [120, -75, 0], [120, 75, 0], [-120, 75, 0]].map((p) => pr(...p)), true);
    g.fillStyle = "rgba(110,190,255,.24)"; g.fill(); g.strokeStyle = "#8fd0ff"; g.lineWidth = 2.5; g.stroke();
    const P = pr(-40, -20, 120), O = pr(-40, -20, 0), M = pr(30, 30, 0), l1 = pr(-12, 88.8, 0), l2 = pr(86, -48.4, 0);
    g.strokeStyle = "#fff"; g.lineWidth = 3.5; poly(g, [l1, l2]); g.stroke();
    g.strokeStyle = "#ffd76a"; g.lineWidth = 4; glowOn(g, "#ffd76a", 10); poly(g, [P, O]); g.stroke(); glowOff(g);
    g.strokeStyle = "#9be29b"; poly(g, [O, M]); g.stroke(); g.strokeStyle = "#ff8fb8"; poly(g, [P, M]); g.stroke();
    for (const [q, c] of [[P, "#ffd76a"], [O, "#9be29b"], [M, "#ff8fb8"]]) disc(g, ...q, 6, c);
    g.strokeStyle = INK; g.lineWidth = 2; poly(g, [[O[0], O[1] - 13], [O[0] + 11, O[1] - 9], [O[0] + 11, O[1] + 4]]); g.stroke();
    label(g, "P", P[0] - 16, P[1]); label(g, "O", O[0] - 16, O[1] + 6); label(g, "M", M[0] + 16, M[1] + 14); label(g, "l", l2[0] + 4, l2[1] - 16); label(g, "α", ...pr(-100, 58, 0));
  },
  "space-unit-review-solid"(g) {
    const A = [0, -112], B = [-104, 58], C = [38, 96], D = [100, 22];
    g.fillStyle = "rgba(143,208,255,.18)"; poly(g, [A, B, C], true); g.fill(); g.fillStyle = "rgba(255,201,138,.2)"; poly(g, [A, C, D], true); g.fill();
    g.strokeStyle = INK; g.lineWidth = 3.5; for (const [p, q] of [[A, B], [A, C], [A, D], [B, C], [C, D]]) { poly(g, [p, q]); g.stroke(); }
    g.setLineDash([7, 7]); g.lineWidth = 2.5; poly(g, [B, D]); g.stroke(); g.setLineDash([]);
    for (const p of [A, B, C, D]) disc(g, ...p, 5.5, "#8fd0ff");
    glowOn(g, "#7be3a4", 16); g.strokeStyle = "#7be3a4"; g.lineWidth = 11; g.lineCap = "round"; poly(g, [[-22, 16], [4, 44], [62, -34]]); g.stroke(); glowOff(g);
  },
  "dandelin-spheres"(g) {
    const top = -134, half = 0.5, wAt = (y) => (y - top) * half, sb = half / Math.hypot(1, half);   // half = 원뿔 반꼭지각의 탄젠트
    g.fillStyle = "rgba(143,208,255,.14)"; poly(g, [[0, top], [-wAt(150), 150], [wAt(150), 150]], true); g.fill();
    g.strokeStyle = "#8fd0ff"; g.lineWidth = 3; poly(g, [[-wAt(150), 150], [0, top], [wAt(150), 150]]); g.stroke();
    ball(g, 0, 62, (62 - top) * sb, "#ff8fb8");   // 옆선에 닿는 구: 중심 높이 c, 반지름 (c − top)·sin β
    g.save(); g.translate(0, -37); g.rotate(-0.2); g.fillStyle = "rgba(255,255,255,.22)"; g.strokeStyle = "#fff"; g.lineWidth = 3;
    g.beginPath(); g.ellipse(2, 0, 50, 13, 0, 0, TAU); g.fill(); g.stroke(); disc(g, -14, 0, 4.5, "#fff"); disc(g, 20, 0, 4.5, "#fff"); g.restore();
    ball(g, 0, -74, (-74 - top) * sb, "#ffd76a");
  },
  "cylinder-sine"(g) {
    g.translate(-18, 6); g.scale(0.92, 0.92);
    const cx = -62, rx = 46, ry = 13, y0 = -98, y1 = 76;
    const cg = g.createLinearGradient(cx - rx, 0, cx + rx, 0); cg.addColorStop(0, "rgba(143,208,255,.5)"); cg.addColorStop(0.5, "rgba(143,208,255,.12)"); cg.addColorStop(1, "rgba(143,208,255,.45)");
    g.fillStyle = cg; g.fillRect(cx - rx, y0, rx * 2, y1 - y0); g.strokeStyle = "#8fd0ff"; g.lineWidth = 2.5;
    poly(g, [[cx - rx, y0], [cx - rx, y1]]); g.stroke(); poly(g, [[cx + rx, y0], [cx + rx, y1]]); g.stroke();
    g.beginPath(); g.ellipse(cx, y0, rx, ry, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(cx, y1, rx, ry, 0, 0, Math.PI); g.stroke();
    glowOn(g, "#ffd76a", 14); g.strokeStyle = "#ffd76a"; g.lineWidth = 4; g.beginPath(); g.ellipse(cx, -10, rx * 1.36, ry * 1.1, -0.74, 0, TAU); g.stroke(); glowOff(g);
    arrow(g, -4, -10, 22, -10, INK, 3, 10);
    g.strokeStyle = "rgba(233,237,255,.55)"; g.lineWidth = 2; g.strokeRect(34, -64, 96, 108);
    glowOn(g, "#ffd76a", 14); g.strokeStyle = "#ffd76a"; g.lineWidth = 4; g.beginPath();
    for (let i = 0; i <= 60; i++) { const x = 34 + (96 * i) / 60, y = -10 - 40 * Math.cos((i / 60) * TAU); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); glowOff(g);
  },
  "hyperbolic-slot"(g) {
    const n = 26, R = 78, H = 112, tw = 2.1, k = 0.3;
    for (let pass = 0; pass < 2; pass++) for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU, b = a + tw, back = Math.sin(a + tw / 2) < 0;
      if (back !== (pass === 0)) continue;
      g.strokeStyle = back ? "rgba(143,208,255,.35)" : "#8fd0ff"; g.lineWidth = back ? 1.6 : 2.4;
      poly(g, [[R * Math.cos(a), -H + R * k * Math.sin(a)], [R * Math.cos(b), H + R * k * Math.sin(b)]]); g.stroke();
    }
    g.strokeStyle = INK; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, -H, R, R * k, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, H, R, R * k, 0, 0, TAU); g.stroke();
    const a = 0.35, b = a + tw; glowOn(g, "#ffd76a", 16); g.strokeStyle = "#ffd76a"; g.lineWidth = 5;
    poly(g, [[R * Math.cos(a), -H + R * k * Math.sin(a)], [R * Math.cos(b), H + R * k * Math.sin(b)]]); g.stroke(); glowOff(g);
  },
  // ── 함수 · 미적분 ──
  "cubic-distance-product"(g) {
    const X = (x) => -118 + x * 31, f = (x) => (x - 1) * (x - 2) * (x - 6), Y = (v) => 18 - v * 6.2;
    arrow(g, -130, 62, 132, 62, "rgba(233,237,255,.6)", 2, 9); arrow(g, X(0), 128, X(0), -128, "rgba(233,237,255,.6)", 2, 9);
    g.setLineDash([7, 6]); g.strokeStyle = "#8fd0ff"; g.lineWidth = 2.5; poly(g, [[-128, Y(0)], [128, Y(0)]]); g.stroke(); g.setLineDash([]);
    glowOn(g, "#ff8fb8", 14); g.strokeStyle = "#ff8fb8"; g.lineWidth = 4.5; g.beginPath();
    for (let i = 0; i <= 90; i++) { const x = 0.2 + (i / 90) * 6.7; i ? g.lineTo(X(x), Y(f(x))) : g.moveTo(X(x), Y(f(x))); } g.stroke(); glowOff(g);
    for (const [x, s] of [[1, "a"], [2, "2"], [6, "6"]]) { disc(g, X(x), Y(0), 7, "#ffd76a"); label(g, s, X(x), Y(0) - 22, "#ffd76a"); }
    label(g, "y = k", 96, Y(0) + 20, "#8fd0ff", "italic 600 22px 'Times New Roman', serif");
  },
  "cubic-distance-product-3d"(g) {
    g.translate(-8, -6); g.scale(0.9, 0.9);
    const f = (x) => (x - 1) * (x - 2) * (x - 6), P = (x, d) => [-112 + x * 30 + d * 0.55, 30 - f(x) * 5.6 - d * 0.5];
    g.fillStyle = "rgba(143,208,255,.12)"; poly(g, [[-130, 96], [70, 96], [130, 44], [-70, 44]], true); g.fill();
    for (let d = 44; d >= 0; d -= 4) { g.strokeStyle = d ? `rgba(255,143,184,${0.16 + (44 - d) * 0.008})` : "#ff8fb8"; g.lineWidth = d ? 3 : 5; if (!d) glowOn(g, "#ff8fb8", 14);
      g.beginPath(); for (let i = 0; i <= 80; i++) { const x = 0.25 + (i / 80) * 6.5; i ? g.lineTo(...P(x, d)) : g.moveTo(...P(x, d)); } g.stroke(); }
    glowOff(g);
    for (let i = 0; i < 7; i++) { const t = i / 6; sparkle(g, -120 + t * 235, 112 - t * 34, 5 + (i % 2) * 2, "#ffd76a"); }
    for (const x of [1, 2, 6]) disc(g, ...P(x, 0), 7, "#ffd76a");
  },
  "cubic-distance-product-solid"(g) {
    const slab = (x, y, w, h, col, s) => { const d = 16;
      g.fillStyle = "rgba(20,26,60,.95)"; poly(g, [[x, y], [x + d, y - d], [x + w + d, y - d], [x + w + d, y + h - d], [x + w, y + h], [x, y + h]], true); g.fill();
      g.fillStyle = col; g.fillRect(x, y, w, h); g.fillStyle = "rgba(255,255,255,.35)"; poly(g, [[x, y], [x + d, y - d], [x + w + d, y - d], [x + w, y]], true); g.fill();
      label(g, s, x + w / 2, y + h / 2 + 1, "#12183a", "italic 700 28px 'Times New Roman', serif"); };
    label(g, "f(x) − k =", -6, -96, INK, "italic 600 30px 'Times New Roman', serif");
    slab(-122, -52, 96, 50, "#ffd76a", "(x−a)"); slab(-44, 4, 96, 50, "#ff8fb8", "(x−2)"); slab(34, 60, 96, 50, "#8fd0ff", "(x−6)");
  },
  "ln-abs-cubic-local-min"(g) {
    arrow(g, -130, -8, 132, -8, "rgba(233,237,255,.6)", 2, 9); arrow(g, 0, 60, 0, -130, "rgba(233,237,255,.6)", 2, 9);
    glowOn(g, "#ff8fb8", 14); g.strokeStyle = "#ff8fb8"; g.lineWidth = 4.5;
    for (const s of [1, -1]) { g.beginPath(); for (let i = 0; i <= 70; i++) { const t = 0.05 + (i / 70) * 3.1, x = s * t * 40, y = -8 - Math.log(t) * 44; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    glowOff(g);
    for (const s of [1, -1]) { g.setLineDash([5, 6]); g.strokeStyle = "#8fd0ff"; g.lineWidth = 2; poly(g, [[s * 40, -8], [s * 40, 104]]); g.stroke(); g.setLineDash([]); disc(g, s * 40, -8, 6, "#ffd76a"); }
    g.strokeStyle = "#9be29b"; g.lineWidth = 3.5; g.beginPath();
    for (let i = 0; i <= 60; i++) { const u = -1.2 + (i / 60) * 2.6, t = u * u * u - 1.6 * u + 0.2, x = t * 40, y = 70 + u * 34; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
    label(g, "y = ln|t|", 82, -66, "#ff8fb8", "italic 600 22px 'Times New Roman', serif"); label(g, "t = f(x)", -82, 56, "#9be29b", "italic 600 22px 'Times New Roman', serif");
  },
  "zeta-gamma-3d"(g) {
    g.translate(-6, 0); g.scale(0.8, 0.8);
    const ex = (s, x, y, f, col) => { g.font = f; g.textAlign = "center"; g.textBaseline = "middle";
      for (let d = 9; d >= 1; d--) { g.fillStyle = `rgba(40,52,110,${0.5 + d * 0.03})`; g.fillText(s, x + d, y - d); } g.fillStyle = col; g.fillText(s, x, y); };
    ex("∫", -104, -34, "400 150px 'Times New Roman', serif", "#ffd76a");
    ex("xⁿ⁻¹", -12, -66, "italic 600 46px 'Times New Roman', serif", INK); g.fillStyle = INK; g.fillRect(-66, -36, 150, 4); ex("eˣ − 1", 8, -6, "italic 600 46px 'Times New Roman', serif", INK);
    ex("dx", 112, -36, "italic 600 34px 'Times New Roman', serif", INK);
    glowOn(g, "#ff8fb8", 14); ex("= ζ(n) Γ(n)", 0, 74, "italic 700 50px 'Times New Roman', serif", "#ff8fb8"); glowOff(g);
  },
  "fourier-epicycles-3d"(g) {
    const R = [58, 30, 17, 9], W = [1, -3, 5, -7], ph = [0.3, 1.1, 0.4, 2];
    const tip = (t, n = R.length) => { let x = -44, y = 10; for (let k = 0; k < n; k++) { x += R[k] * Math.cos(W[k] * t + ph[k]); y += R[k] * Math.sin(W[k] * t + ph[k]); } return [x, y]; };
    g.strokeStyle = "rgba(255,215,106,.9)"; g.lineWidth = 3.5; glowOn(g, "#ffd76a", 12); g.beginPath();
    for (let i = 0; i <= 150; i++) { const [x, y] = tip((i / 200) * TAU); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); glowOff(g);
    const t = 0.75 * TAU; let c = [-44, 10];
    for (let k = 0; k < R.length; k++) { g.strokeStyle = "rgba(143,208,255,.65)"; g.lineWidth = 2; g.beginPath(); g.arc(c[0], c[1], R[k], 0, TAU); g.stroke(); const n = tip(t, k + 1); g.strokeStyle = INK; g.lineWidth = 3; poly(g, [c, n]); g.stroke(); disc(g, ...c, 3.5, INK); c = n; }
    disc(g, ...c, 7, "#ff8fb8");
  },
  "brachistochrone-3d-math"(g) {
    const r = 62, x0 = -118, y0 = -62, cyc = (t) => [x0 + r * (t - Math.sin(t)), y0 + r * (1 - Math.cos(t))];
    const E = cyc(3.4);
    g.strokeStyle = "rgba(233,237,255,.55)"; g.lineWidth = 3; poly(g, [[x0, y0], E]); g.stroke();
    glowOn(g, "#ffd76a", 16); g.strokeStyle = "#ffd76a"; g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 60; i++) { const p = cyc((i / 60) * 3.4); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); glowOff(g);
    const tc = 2.1, c = [x0 + r * tc, y0 + r]; g.strokeStyle = "rgba(143,208,255,.7)"; g.lineWidth = 2; g.beginPath(); g.arc(c[0], c[1], r, 0, TAU); g.stroke(); poly(g, [c, cyc(tc)]); g.stroke();
    ball(g, ...cyc(tc), 11, "#ff8fb8"); ball(g, x0 + (E[0] - x0) * 0.32, y0 + (E[1] - y0) * 0.32 - 10, 10, "#8fd0ff");
    disc(g, x0, y0, 5, INK); disc(g, ...E, 5, INK);
  },
  // ── 혼돈 · 복잡계 ──
  "attractors-3d"(g) {
    let x = 0.1, y = 0, z = 20; const dt = 0.006, pts = [];
    for (let i = 0; i < 5200; i++) { const dx = 10 * (y - x), dy = x * (28 - z) - y, dz = x * y - (8 / 3) * z; x += dx * dt; y += dy * dt; z += dz * dt; if (i > 200) pts.push([x * 5.6, 118 - z * 4.9]); }
    g.lineWidth = 1.5; for (let i = 1; i < pts.length; i++) { const u = i / pts.length; g.strokeStyle = `hsla(${200 + u * 150},90%,${62 + 10 * Math.sin(u * 20)}%,.75)`; poly(g, [pts[i - 1], pts[i]]); g.stroke(); }
  },
  "double-pendulum-chaos-math"(g) {
    const O = [0, -96], L = 72, n = 15;
    for (let i = 0; i < n; i++) { const u = i / (n - 1), a1 = 0.7 + u * 0.06, a2 = -1.9 + u * u * 3.4 + u * 0.9;
      const A = [O[0] + L * Math.sin(a1), O[1] + L * Math.cos(a1)], Bp = [A[0] + L * Math.sin(a2), A[1] + L * Math.cos(a2)], col = `hsl(${190 + u * 150},95%,68%)`;
      g.strokeStyle = col; g.globalAlpha = 0.85; g.lineWidth = 2.4; poly(g, [O, A, Bp]); g.stroke(); disc(g, ...Bp, 5.5, col); }
    g.globalAlpha = 1; disc(g, ...O, 7, INK); g.strokeStyle = INK; g.lineWidth = 4; poly(g, [[-46, -96], [46, -96]]); g.stroke();
  },
  "murmuration-ergodic-math"(g) {
    const sky = g.createLinearGradient(0, -140, 0, 140); sky.addColorStop(0, "#2a2f6e"); sky.addColorStop(0.55, "#c7567a"); sky.addColorStop(1, "#ffb35c"); g.fillStyle = sky; g.fillRect(-150, -150, 300, 300);
    disc(g, 62, 84, 30, "#ffe2a8"); const r = aRng(7);
    g.fillStyle = "rgba(14,12,34,.9)";
    for (let i = 0; i < 1500; i++) { const t = r() * TAU, u = gauss(r) * 0.5, s = 1 + 0.45 * Math.sin(2 * t + 1); const x = (58 * Math.cos(t) + 30 * Math.cos(2 * t)) * s * (0.55 + u * 0.5) + gauss(r) * 9, y = (40 * Math.sin(t) - 22 * Math.sin(3 * t)) * (0.6 + u * 0.5) - 14 + gauss(r) * 8;
      g.beginPath(); g.ellipse(x, y, 2.6, 1.1, t, 0, TAU); g.fill(); }
  },
  "boids-3d-math"(g) {
    const r = aRng(21);
    for (let i = 0; i < 46; i++) { const a = r() * TAU, rad = 34 + r() * 86, x = rad * Math.cos(a), y = rad * Math.sin(a) * 0.8, h = a + Math.PI / 2 + (r() - 0.5) * 0.5, s = 9 + r() * 6;
      g.save(); g.translate(x, y); g.rotate(h); g.fillStyle = `hsl(${185 + r() * 50},90%,${60 + r() * 18}%)`; poly(g, [[s, 0], [-s * 0.7, s * 0.5], [-s * 0.35, 0], [-s * 0.7, -s * 0.5]], true); g.fill(); g.restore(); }
    ball(g, 0, 0, 20, "#ff8fb8");
  },
  "differential-growth-3d-math"(g) {
    for (let k = 9; k >= 0; k--) { const R = 20 + k * 11.5, amp = 2 + k * 2.3, col = `hsl(${330 - k * 9},82%,${46 + k * 3.4}%)`;
      blob(g, 0, 0, (t) => R + amp * Math.sin((7 + k * 2) * t + k) + amp * 0.6 * Math.sin((13 + k * 3) * t - k * 2), 360);
      g.fillStyle = col; g.fill(); g.strokeStyle = "rgba(40,10,40,.55)"; g.lineWidth = 2; g.stroke(); }
  },
  "caustics-ot-math"(g) {
    g.fillStyle = "rgba(143,208,255,.28)"; g.strokeStyle = "#8fd0ff"; g.lineWidth = 2.5; g.beginPath(); g.moveTo(-118, -34);
    for (let i = 0; i <= 40; i++) { const x = -118 + (236 * i) / 40; g.lineTo(x, -34 + 7 * Math.sin(i * 0.9) + 4 * Math.sin(i * 2.1)); } g.lineTo(118, -62); g.lineTo(-118, -62); g.closePath(); g.fill(); g.stroke();
    const heart = (t) => [16 * Math.sin(t) ** 3 * 4.6, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 1.5 + 98];
    for (let i = 0; i < 26; i++) { const x = -112 + (224 * i) / 25, [hx, hy] = heart((i / 26) * TAU + 0.12);
      g.strokeStyle = "rgba(255,226,168,.5)"; g.lineWidth = 1.6; poly(g, [[x, -128], [x, -48]]); g.stroke(); poly(g, [[x, -32], [hx, hy]]); g.stroke(); }
    glowOn(g, "#ffd76a", 22); g.strokeStyle = "#fff3cf"; g.lineWidth = 4.5; g.beginPath(); for (let i = 0; i <= 80; i++) { const p = heart((i / 80) * TAU); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); glowOff(g);
  },
  // ── 프랙탈 ──
  "fractal-explorer"(g) {
    // 멘거 스펀지: 세 면에 시에르핀스키 양탄자를 그린 정육면체
    const hole = (i, j) => { for (let n = 0; n < 3; n++) { if (i % 3 === 1 && j % 3 === 1) return true; i = (i / 3) | 0; j = (j / 3) | 0; } return false; };
    const N = 27, L = 116, c = 0.866 * L, h = 0.5 * L;
    const face = (o, u, v, col) => { g.fillStyle = col; for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { if (hole(i, j)) continue; const a = i / N, b = j / N, a2 = (i + 1.06) / N, b2 = (j + 1.06) / N;
      poly(g, [[o[0] + a * u[0] + b * v[0], o[1] + a * u[1] + b * v[1]], [o[0] + a2 * u[0] + b * v[0], o[1] + a2 * u[1] + b * v[1]], [o[0] + a2 * u[0] + b2 * v[0], o[1] + a2 * u[1] + b2 * v[1]], [o[0] + a * u[0] + b2 * v[0], o[1] + a * u[1] + b2 * v[1]]], true); g.fill(); } };
    disc(g, 0, 0, 140, "#0e1230");
    face([0, -L], [c, h], [-c, h], "#ffe2a8");       // 윗면
    face([-c, -h], [c, h], [0, L], "#d9925a");       // 왼쪽 면
    face([0, 0], [c, -h], [0, L], "#8a5a3a");        // 오른쪽 면
  },
  "quaternion-julia"(g) {
    const S = 4, cr = -0.76, ci = 0.14;
    for (let py = -136; py < 136; py += S) for (let px = -136; px < 136; px += S) { let x = px / 86, y = py / 86, i = 0; for (; i < 60 && x * x + y * y < 6; i++) { const t = x * x - y * y + cr; y = 2 * x * y + ci; x = t; }
      if (i === 60) g.fillStyle = "#0b0b12"; else { const u = i / 60; g.fillStyle = `hsl(${38 + u * 20},${70 + u * 25}%,${8 + Math.sqrt(u) * 62}%)`; } g.fillRect(px, py, S, S); }
  },
  "kleinian-palace"(g) {
    // 아폴로니우스 개스킷: 서로 닿는 세 원 사이를 닿는 원으로 끝없이 채운다
    const R = 132, r3 = R / (1 + 2 / Math.sqrt(3)), d = R - r3, out = [];
    const C0 = [0, 1, 2].map((k) => [d * Math.cos(-Math.PI / 2 + (k * TAU) / 3), d * Math.sin(-Math.PI / 2 + (k * TAU) / 3), r3]);
    // a, b, c 에 닿는 원. 반지름이 음수인 원은 안쪽에서 닿는 바깥 원이다.
    const touch = (a, b, c, near) => {
      const k = [a, b, c].map((q) => 1 / q[2]), k4 = k[0] + k[1] + k[2] + 2 * Math.sqrt(Math.max(0, k[0] * k[1] + k[1] * k[2] + k[2] * k[0])), r = 1 / k4;
      const dist = (q) => (q[2] < 0 ? -q[2] - r : q[2] + r);
      const A = 2 * (b[0] - a[0]), Bq = 2 * (b[1] - a[1]), Cq = dist(a) ** 2 - dist(b) ** 2 - a[0] ** 2 + b[0] ** 2 - a[1] ** 2 + b[1] ** 2;
      const D = 2 * (c[0] - a[0]), E = 2 * (c[1] - a[1]), F = dist(a) ** 2 - dist(c) ** 2 - a[0] ** 2 + c[0] ** 2 - a[1] ** 2 + c[1] ** 2, det = A * E - Bq * D;
      return Math.abs(det) < 1e-9 ? null : [(Cq * E - Bq * F) / det, (A * F - Cq * D) / det, r];
    };
    const fill = (a, b, c, depth) => { if (depth > 6) return; const n = touch(a, b, c); if (!n || !(n[2] > 1.5) || n[2] > 60) return; out.push([...n, depth]); fill(a, b, n, depth + 1); fill(a, c, n, depth + 1); fill(b, c, n, depth + 1); };
    const O = [0, 0, -R];
    fill(C0[0], C0[1], C0[2], 0); fill(O, C0[0], C0[1], 0); fill(O, C0[1], C0[2], 0); fill(O, C0[0], C0[2], 0);
    disc(g, 0, 0, R, "#151a3a");
    for (const [x, y, r] of C0) ball(g, x, y, r, "#b9c4ee");
    for (const [x, y, r, dp] of out) ball(g, x, y, r, ["#ffd76a", "#ff8fb8", "#8fd0ff", "#9be29b", "#e0c0ff", "#ffffff", "#ffb35c"][dp % 7]);
    g.strokeStyle = "#cfd8ff"; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
  },
  // ── 위상 · 고차원 ──
  "hopf-fibration"(g) {
    // 가운데 축을 둘러 선 기울어진 고리들 — 이웃한 고리끼리 한 번씩 얽힌다
    const N = 14, R = 62, c = 46;
    const draw = (front) => { for (let k = 0; k < N; k++) { const a = (k / N) * TAU; g.strokeStyle = `hsl(${(k / N) * 360},90%,68%)`; g.lineWidth = 3.2; g.globalAlpha = front ? 1 : 0.38;
      g.beginPath(); let on = false;
      for (let i = 0; i <= 80; i++) { const t = (i / 80) * TAU, lx = R * Math.cos(t), ly = R * Math.sin(t) * 0.5, lz = R * Math.sin(t) * 0.87;
        const x3 = c * Math.cos(a) + lx * Math.cos(a) - lz * Math.sin(a), z3 = c * Math.sin(a) + lx * Math.sin(a) + lz * Math.cos(a), X = x3, Y = ly + z3 * 0.42;
        if ((z3 > 0) === front) { on ? g.lineTo(X, Y) : g.moveTo(X, Y); on = true; } else on = false; }
      g.stroke(); } };
    draw(false); draw(true); g.globalAlpha = 1; disc(g, 0, 0, 4, "#fff");
  },
  "cosmic-hopf-3d"(g) {
    const r = aRng(5); for (let i = 0; i < 90; i++) disc(g, (r() - 0.5) * 280, (r() - 0.5) * 280, r() * 1.4 + 0.3, "rgba(255,255,255,.7)");
    for (let k = 0; k < 9; k++) { const a = (k / 9) * TAU, R = 40 + (k % 3) * 22, col = `hsl(${250 + k * 26},95%,72%)`;
      for (let i = 0; i < 150; i++) { const t = (i / 150) * TAU + r() * 0.03, lx = R * Math.cos(t), ly = R * Math.sin(t) * 0.5, lz = R * Math.sin(t) * 0.86, c = 30 + (k % 3) * 8;
        const x = c * Math.cos(a) + lx * Math.cos(a) - lz * Math.sin(a), z = c * Math.sin(a) + lx * Math.sin(a) + lz * Math.cos(a), y = ly + z * 0.4;
        g.globalAlpha = z > 0 ? 0.95 : 0.45; disc(g, x + gauss(r) * 1.2, y + gauss(r) * 1.2, z > 0 ? 2 : 1.3, col); } }
    g.globalAlpha = 1; glowOn(g, "#fff", 20); disc(g, 0, 0, 5, "#fff"); glowOff(g);
  },
  "calabi-yau-3d"(g) {
    // 페르마 곡면 z1^5 + z2^5 = 1 의 25조각을 점으로 찍어 3차원으로 비춘다
    const n = 5, r = aRng(3);
    const pw = (re, im, ph) => { const m = Math.hypot(re, im) ** (2 / n), a = (Math.atan2(im, re) * 2) / n + ph; return [m * Math.cos(a), m * Math.sin(a)]; };
    for (let k1 = 0; k1 < n; k1++) for (let k2 = 0; k2 < n; k2++) { const hue = (k1 * 72 + k2 * 14) % 360;
      for (let i = 0; i < 150; i++) { const xi = (r() * 2 - 1) * 1.1, th = (r() * Math.PI) / 2;
        const cr = Math.cosh(xi) * Math.cos(th), ci = Math.sinh(xi) * Math.sin(th), sr = Math.sinh(xi) * Math.cos(th), si = Math.cosh(xi) * Math.sin(th);
        const z1 = pw(cr, ci, (k1 * TAU) / n), z2 = pw(si, -sr, (k2 * TAU) / n);
        const x = z1[0], y = z2[0], z = z1[1] * 0.72 + z2[1] * 0.69, X = (x * 0.86 - y * 0.5) * 62, Y = (-z * 0.9 + (x * 0.5 + y * 0.86) * 0.34) * 62;
        disc(g, X, Y, 1.7, `hsla(${hue},90%,${58 + z * 14}%,.85)`); } }
  },
  "chm-minimal-surface"(g) {
    // 헬리코이드(나선면)
    const pr = (x, y, z) => [x * 0.95 + y * 0.32, -z + y * 0.3 - x * 0.05], R = 104, turns = 1.5, H = 112;
    for (let i = 0; i < 90; i++) { const u0 = i / 90, u1 = (i + 1) / 90, t0 = u0 * turns * TAU, t1 = u1 * turns * TAU, z0 = -H + u0 * 2 * H, z1 = -H + u1 * 2 * H;
      const q = [pr(-R * Math.cos(t0), -R * Math.sin(t0), z0), pr(R * Math.cos(t0), R * Math.sin(t0), z0), pr(R * Math.cos(t1), R * Math.sin(t1), z1), pr(-R * Math.cos(t1), -R * Math.sin(t1), z1)];
      const sh = 0.5 + 0.5 * Math.cos(t0 + 0.6); g.fillStyle = `rgba(${Math.round(200 + sh * 55)},${Math.round(225 + sh * 30)},255,${0.28 + sh * 0.42})`; poly(g, q, true); g.fill();
      if (i % 6 === 0) { g.strokeStyle = "rgba(255,255,255,.75)"; g.lineWidth = 1.5; poly(g, [q[0], q[1]]); g.stroke(); } }
    g.strokeStyle = "#ffd76a"; g.lineWidth = 3; poly(g, [pr(0, 0, -H - 14), pr(0, 0, H + 14)]); g.stroke();
    for (const s of [1, -1]) { g.strokeStyle = "#8fd0ff"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 90; i++) { const u = i / 90, t = u * turns * TAU, p = pr(s * R * Math.cos(t), s * R * Math.sin(t), -H + u * 2 * H); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
  },
  // ── 수학 예술 ──
  "celestial-medusa-3d"(g) {
    const r = aRng(11);
    for (let i = 0; i < 2600; i++) { const u = r(), a = r() * TAU;
      if (u < 0.42) { const v = Math.sqrt(r()), x = 84 * v * Math.cos(a), y = -32 - 56 * Math.sqrt(Math.max(0, 1 - v * v)) + 12 * v * Math.sin(a); disc(g, x, y, 1.5, `hsla(${185 + v * 60},95%,${78 - v * 18}%,.85)`); }
      else { const k = Math.floor(r() * 11), s = r(), bx = -70 + k * 14, x = bx + 13 * Math.sin(s * 7 + k * 1.7) * s + gauss(r) * 1.6, y = -30 + s * 160; disc(g, x, y, 1.3, `hsla(${280 + k * 8},90%,${76 - s * 26}%,${0.9 - s * 0.5})`); } }
    glowOn(g, "#9be9ff", 26); g.strokeStyle = "rgba(190,240,255,.8)"; g.lineWidth = 2.5; g.beginPath(); g.ellipse(0, -30, 86, 14, 0, 0, TAU); g.stroke(); glowOff(g);
  },
  "heart-text-3d"(g) {
    const s = "수학은아름다운언어사랑은가장긴증명", heart = (t) => [16 * Math.sin(t) ** 3 * 7.2, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 7.2 - 8];
    // 글자가 한곳에 몰리지 않게 곡선 길이를 같은 간격으로 나눈다
    const pts = []; for (let i = 0; i <= 600; i++) pts.push(heart((i / 600) * TAU));
    const len = [0]; for (let i = 1; i < pts.length; i++) len.push(len[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const at = (u) => { const L = u * len[len.length - 1]; let i = 1; while (len[i] < L) i++; return pts[i]; };
    g.textAlign = "center"; g.textBaseline = "middle";
    for (const [k, n, al] of [[0.56, 14, 0.5], [1, 26, 1]]) for (let i = 0; i < n; i++) { const [x, y] = at((i + 0.5) / n); g.globalAlpha = al;
      g.font = `700 ${Math.round(24 * (0.55 + 0.45 * k))}px "Noto Sans KR"`; g.fillStyle = `hsl(${338 + i},92%,${k < 1 ? 80 : 66}%)`; g.fillText(s[i % s.length], x * k, y * k + (1 - k) * 6); }
    g.globalAlpha = 1;
  },
  "fibonacci-clock"(g) {
    // 황금 나선(로그 나선)이 바늘이 되는 시계
    for (let k = 0; k < 12; k++) { const a = (k / 12) * TAU; disc(g, 124 * Math.cos(a), 124 * Math.sin(a), k % 3 ? 3 : 6, k % 3 ? "rgba(233,237,255,.6)" : "#ffd76a"); }
    const b = Math.log(1.618034) / (Math.PI / 2), sp = (t, rot) => { const r = 2.3 * Math.exp(b * t); return [r * Math.cos(t + rot), r * Math.sin(t + rot)]; };
    for (const [rot, col, lw] of [[2.2, "#8fd0ff", 2.5], [0.5, "#ff8fb8", 3.5], [-1.1, "#ffd76a", 5]]) { glowOn(g, col, 12); g.strokeStyle = col; g.lineWidth = lw; g.lineCap = "round";
      g.beginPath(); for (let i = 0; i <= 240; i++) { const p = sp((i / 240) * 4 * Math.PI, rot); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
    glowOff(g); disc(g, 0, 0, 6, "#fff");
  },
  // ── 2026-12 추가 ──
  "galton-board-3d"(g) {
    for (let k = 0; k < 6; k++) for (let j = 0; j <= k; j++) disc(g, (j - k / 2) * 30, -125 + k * 24, 4.5, "#dfe6ff");
    const h = [1, 6, 15, 20, 15, 6, 1];
    h.forEach((v, j) => { const x = (j - 3) * 34; g.fillStyle = "#ffc766"; glowOn(g, "#ffc766", 10); g.fillRect(x - 13, 125 - v * 5.2, 26, v * 5.2); glowOff(g); });
    g.strokeStyle = "#ff8fb8"; g.lineWidth = 3.5; g.beginPath();
    for (let x = -125; x <= 125; x += 4) { const y = 125 - 104 * Math.exp(-(x * x) / (2 * 41 * 41)); x === -125 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    ball(g, 0, -150 + 8, 9, "#ffd76a");
  },
  "cube-section-lab"(g) {
    const pr = (x, y, z) => [x * 0.9 + y * 0.48, -z * 0.95 + y * 0.3 - x * 0.1], s = 82;
    const V = (i) => pr(i & 1 ? s : -s, i & 2 ? s : -s, i & 4 ? s : -s);
    const mid = (a, b) => { const p = V(a), q = V(b); return [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; };
    for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) { g.strokeStyle = (i & 2) || b === 2 ? "rgba(233,237,255,.4)" : "#8fd0ff"; g.lineWidth = 2.5; poly(g, [V(i), V(i | b)]); g.stroke(); }
    const hex = [mid(1, 3), mid(3, 2), mid(2, 6), mid(6, 4), mid(4, 5), mid(5, 1)];
    poly(g, hex, true); g.fillStyle = "rgba(255,217,138,.5)"; g.fill(); glowOn(g, "#ffd98a", 14); g.strokeStyle = "#ffd98a"; g.lineWidth = 4; g.stroke(); glowOff(g);
    for (const p of hex) disc(g, ...p, 5, "#fff");
  },
  "constant-width-rollers"(g) {
    const R = 150, V = [0, 1, 2].map((k) => [R * 0.577 * Math.cos(Math.PI / 2 + k * TAU / 3), 10 - R * 0.577 * Math.sin(Math.PI / 2 + k * TAU / 3)]);
    g.beginPath();
    for (let j = 0; j < 3; j++) { const c = V[(j + 2) % 3], a = V[j], b = V[(j + 1) % 3]; g.arc(c[0], c[1], R, Math.atan2(a[1] - c[1], a[0] - c[0]), Math.atan2(b[1] - c[1], b[0] - c[0]), true); }
    g.closePath(); g.fillStyle = "rgba(255,217,138,.3)"; g.fill(); glowOn(g, "#ffd98a", 14); g.strokeStyle = "#ffd98a"; g.lineWidth = 4; g.stroke(); glowOff(g);
    g.setLineDash([6, 6]); g.strokeStyle = "rgba(233,237,255,.5)"; g.lineWidth = 2; poly(g, V, true); g.stroke(); g.setLineDash([]);
    const top = Math.min(...V.map((p) => p[1])), bot = top + R;
    g.strokeStyle = "#8fd0ff"; g.lineWidth = 4; poly(g, [[-135, top], [135, top]]); g.stroke(); poly(g, [[-135, bot], [135, bot]]); g.stroke();
    arrow(g, 118, top + 26, 118, top + 4, "#fff", 2.5, 9); arrow(g, 118, bot - 26, 118, bot - 4, "#fff", 2.5, 9); label(g, "w", 118, (top + bot) / 2);
  },
  "square-wheel-catenary"(g) {
    const a = 46, L = a * Math.asinh(1), y0 = 62;
    g.beginPath(); g.moveTo(-140, 130);
    for (let x = -140; x <= 140; x += 2) { const k = Math.round(x / (2 * L)), u = x - k * 2 * L; g.lineTo(x, y0 + a * Math.cosh(u / a) - a); }
    g.lineTo(140, 130); g.closePath(); g.fillStyle = "rgba(255,179,92,.35)"; g.fill(); g.strokeStyle = "#ffb35c"; g.lineWidth = 3.5; g.stroke();
    const cx = L * 0.55, th = Math.atan(Math.sinh(cx / a)), cy = y0 - a;
    g.save(); g.translate(cx, cy); g.rotate(th); glowOn(g, "#8fd0ff", 14); g.fillStyle = "rgba(143,208,255,.35)"; g.fillRect(-a, -a, 2 * a, 2 * a); g.strokeStyle = "#8fd0ff"; g.lineWidth = 4; g.strokeRect(-a, -a, 2 * a, 2 * a); glowOff(g); g.restore();
    g.setLineDash([7, 7]); g.strokeStyle = "#ffe28a"; g.lineWidth = 2.5; poly(g, [[-140, cy], [140, cy]]); g.stroke(); g.setLineDash([]); disc(g, cx, cy, 6, "#fff");
  },
  "kaleidoscope-symmetry"(g) {
    const cols = ["#ffd98a", "#8fd0ff", "#ff8fb8", "#8be8b0", "#c9b0ff"];
    for (let k = 0; k < 12; k++) {
      g.save(); g.rotate((Math.floor(k / 2) * TAU) / 6); if (k % 2) g.scale(1, -1);
      g.strokeStyle = "rgba(255,226,138,.35)"; g.lineWidth = 1.5; poly(g, [[0, 0], [135, 0]]); g.stroke();
      disc(g, 60, 14, 11, cols[0]); disc(g, 98, 30, 9, cols[2]); g.fillStyle = cols[1]; g.fillRect(78, 6, 15, 15);
      poly(g, [[112, 8], [128, 20], [108, 26]], true); g.fillStyle = cols[3]; g.fill(); disc(g, 34, 7, 6, cols[4]);
      g.restore();
    }
    disc(g, 0, 0, 5, "#fff");
  },
  // ── 2026-12 추가 (둘째 묶음) ──
  "algebraic-surface-lab"(g) {
    const cone = (dir, col, fillc) => {
      g.beginPath(); g.moveTo(0, 0); g.lineTo(-92, dir * 112); g.ellipse(0, dir * 112, 92, 26, 0, Math.PI, 0, dir < 0); g.closePath();
      g.fillStyle = fillc; g.fill(); glowOn(g, col, 12); g.strokeStyle = col; g.lineWidth = 3.5; g.stroke(); glowOff(g);
      g.beginPath(); g.ellipse(0, dir * 112, 92, 26, 0, 0, TAU); g.stroke();
      for (const k of [0.35, 0.68]) { g.beginPath(); g.ellipse(0, dir * 112 * k, 92 * k, 26 * k, 0, 0, TAU); g.lineWidth = 1.5; g.strokeStyle = "rgba(255,255,255,.4)"; g.stroke(); }
    };
    cone(1, "#8fd0ff", "rgba(143,208,255,.28)"); cone(-1, "#ffd98a", "rgba(255,217,138,.3)");
    disc(g, 0, 0, 7, "#fff");
  },
  "knot-lab-3d"(g) {
    const N = 300, P = (t) => [(Math.sin(t) + 2 * Math.sin(2 * t)) * 42, (Math.cos(t) - 2 * Math.cos(2 * t)) * 42 - 8, -Math.sin(3 * t)];
    const seg = []; for (let i = 0; i < N; i++) { const a = P((i / N) * TAU), b = P(((i + 1.25) / N) * TAU); seg.push([a, b, a[2] + b[2]]); }
    seg.sort((p, q) => p[2] - q[2]); g.lineCap = "butt";
    for (const [a, b] of seg) { g.strokeStyle = "#0a0c1a"; g.lineWidth = 30; poly(g, [a, b]); g.stroke(); g.strokeStyle = "#ffd98a"; g.lineWidth = 16; poly(g, [a, b]); g.stroke(); g.strokeStyle = "#fff3cf"; g.lineWidth = 4; poly(g, [a, b]); g.stroke(); }
  },
  "mobius-cutting"(g) {
    const P = (u, v) => { const R = 96, w = 40, c = R + v * w * Math.cos(u / 2); return [c * Math.cos(u) * 1.22, c * Math.sin(u) * 0.5 - v * w * Math.sin(u / 2) * 0.95 + 14]; };
    for (let i = 0; i < 120; i++) { const u0 = (i / 120) * TAU, u1 = ((i + 1) / 120) * TAU; poly(g, [P(u0, -1), P(u1, -1), P(u1, 1), P(u0, 1)], true); g.fillStyle = `hsla(${38 + 14 * Math.sin(u0 / 2)},85%,${62 + 14 * Math.cos(u0)}%,.6)`; g.fill(); }
    for (const v of [-1, 1]) { g.strokeStyle = "#fff"; g.lineWidth = 2.5; g.beginPath(); for (let i = 0; i <= 200; i++) { const p = P((i / 200) * TAU, v); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); }
    g.setLineDash([8, 7]); g.strokeStyle = "#ff8fb8"; g.lineWidth = 3; g.beginPath(); for (let i = 0; i <= 200; i++) { const p = P((i / 200) * TAU, 0); i ? g.lineTo(...p) : g.moveTo(...p); } g.stroke(); g.setLineDash([]);
    label(g, "✂", 0, -108, "#fff", "64px 'Times New Roman', serif");
  },
  "ruled-surface-architecture"(g) {
    const R = 100, e = 0.27, H = 120, n = 22, ph = 1.9;
    const pt = (a, top) => [R * Math.cos(a), (top ? -H : H) + R * e * Math.sin(a)];
    for (const [sg, col] of [[1, "#ffd98a"], [-1, "#8fd0ff"]]) for (let i = 0; i < n; i++) { const a = (i / n) * TAU; g.strokeStyle = col; g.lineWidth = 2.2; poly(g, [pt(a, false), pt(a + sg * ph, true)]); g.stroke(); }
    glowOn(g, "#fff", 8); g.strokeStyle = "#fff"; g.lineWidth = 3.5;
    for (const y of [-H, H]) { g.beginPath(); g.ellipse(0, y, R, R * e, 0, 0, TAU); g.stroke(); } glowOff(g);
  },
  "elliptic-billiards"(g) {
    const a = 135, b = 92, c = Math.sqrt(a * a - b * b);
    g.beginPath(); g.ellipse(0, 0, a, b, 0, 0, TAU); g.fillStyle = "rgba(60,170,120,.3)"; g.fill(); glowOn(g, "#ffd98a", 12); g.strokeStyle = "#ffd98a"; g.lineWidth = 5; g.stroke(); glowOff(g);
    for (const t of [0.5, 1.15, 1.8, 2.5, 3.7, 4.4, 5.1, 5.8]) { const p = [a * Math.cos(t), b * Math.sin(t)]; g.strokeStyle = "#8fd0ff"; g.lineWidth = 2.2; poly(g, [[-c, 0], p]); g.stroke(); g.strokeStyle = "#ff8fb8"; poly(g, [p, [c, 0]]); g.stroke(); disc(g, ...p, 3.5, "#fff"); }
    ball(g, -c, 0, 10, "#fff"); disc(g, c, 0, 8, "#ff8fb8");
  },
  "polytope-4d"(g) {
    const V = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) for (const a of [-1, 1]) for (const b of [-1, 1]) { const v = [0, 0, 0, 0]; v[i] = a; v[j] = b; V.push(v); }
    const pr = (v) => { const k = 1 / (2.3 - v[3] * 0.62 - v[2] * 0.2); return [(v[0] * 0.92 + v[2] * 0.4 + v[1] * 0.18) * 235 * k, (v[1] * 0.9 - v[2] * 0.33 - v[0] * 0.16) * 235 * k, v[3]]; };
    const Q = V.map(pr);
    for (let i = 0; i < 24; i++) for (let j = i + 1; j < 24; j++) { let d = 0; for (let k = 0; k < 4; k++) d += (V[i][k] - V[j][k]) ** 2; if (Math.abs(d - 2) < 0.01) { const w = (V[i][3] + V[j][3]) / 2; g.strokeStyle = w > 0.2 ? "#ffd98a" : w < -0.2 ? "#8fd0ff" : "#c9b0ff"; g.lineWidth = w > 0.2 ? 2.6 : 1.7; poly(g, [Q[i], Q[j]]); g.stroke(); } }
    for (const q of Q) disc(g, q[0], q[1], 3 + (q[2] + 1) * 1.6, "#fff");
  },
  // ── 2026-12 추가 (셋째 묶음) ──
  "spherical-geometry-lab"(g) {
    const R = 128; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.fillStyle = "rgba(60,90,170,.35)"; g.fill();
    g.strokeStyle = "rgba(143,208,255,.4)"; g.lineWidth = 1.5;
    for (const k of [0.33, 0.68, 1]) { g.beginPath(); g.ellipse(0, 0, R * k, R, 0, 0, TAU); g.stroke(); g.beginPath(); g.ellipse(0, 0, R, R * k * 0.34, 0, 0, TAU); g.stroke(); }
    const A = [-78, 62], B2 = [6, -98], C2 = [92, 48];
    g.beginPath(); g.moveTo(...A); g.quadraticCurveTo(-66, -44, ...B2); g.quadraticCurveTo(84, -42, ...C2); g.quadraticCurveTo(6, 96, ...A); g.closePath();
    g.fillStyle = "rgba(255,217,138,.32)"; g.fill(); glowOn(g, "#ffd98a", 14); g.strokeStyle = "#ffd98a"; g.lineWidth = 4.5; g.stroke(); glowOff(g);
    disc(g, ...A, 7, "#ff8fb8"); disc(g, ...B2, 7, "#8be8b0"); disc(g, ...C2, 7, "#8fd0ff");
    g.strokeStyle = "#fff"; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, R, 0, TAU); g.stroke();
  },
  "buffon-needle-3d"(g) {
    g.save(); g.beginPath(); g.arc(0, 0, 134, 0, TAU); g.clip(); g.fillStyle = "rgba(205,179,138,.22)"; g.fillRect(-140, -140, 280, 280);
    for (let x = -120; x <= 120; x += 48) { g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2; poly(g, [[x, -140], [x, 140]]); g.stroke(); }
    let sd = 7; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    for (let i = 0; i < 46; i++) { const x = rnd() * 250 - 125, y = rnd() * 250 - 125, a = rnd() * Math.PI, h = 19, dx = h * Math.cos(a), dy = h * Math.sin(a);
      const hit = Math.floor((x - dx + 120) / 48) !== Math.floor((x + dx + 120) / 48); g.strokeStyle = hit ? "#ff6f9f" : "#6fb4ee"; g.lineWidth = 3.2; g.lineCap = "round"; poly(g, [[x - dx, y - dy], [x + dx, y + dy]]); g.stroke(); }
    g.restore();
  },
  "prime-spiral-3d"(g) {
    const st = 9.5; let x = 0, y = 0, dx = 1, dy = 0, run = 1, done = 0, turns = 0;
    const prime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
    for (let n = 1; n <= 729; n++) {
      if (prime(n)) disc(g, x * st, -y * st, 3.4, n % 4 === 1 ? "#8fd0ff" : "#ffd98a");
      x += dx; y += dy; if (++done === run) { done = 0; [dx, dy] = [-dy, dx]; if (++turns % 2 === 0) run++; }
    }
    disc(g, 0, 0, 4.5, "#ff8fb8");
  },
  "illusion-room-3d"(g) {
    // 펜로즈 삼각형 (막대 셋을 (1,1,1) 방향으로 눌러 그린다) + 두 얼굴의 글자
    const n = 5, pr = (x, y, z) => [(x - z) * 14 - 48, (x + z) * 8.1 - y * 16.2 - 12], face = (c, P) => { g.fillStyle = c; g.strokeStyle = "#0b0c13"; g.lineWidth = 1.5; poly(g, P.map((p) => pr(...p))); g.closePath(); g.fill(); g.stroke(); };
    const bar = ([a, b, c], [d, e, f]) => { face("#ffe0a3", [[a, e, c], [d, e, c], [d, e, f], [a, e, f]]); face("#ff6fae", [[d, b, c], [d, e, c], [d, e, f], [d, b, f]]); face("#5a9bff", [[a, b, f], [d, b, f], [d, e, f], [a, e, f]]); };
    bar([n, n, 1], [n + 1, n + 1, n]); bar([n, 1, 0], [n + 1, n + 1, 1]); bar([0, 0, 0], [n + 1, 1, 1]);
    glowOn(g, "#ffc94a", 12); label(g, "I LOVE YOU", 0, 62, "#ffd36a", "900 30px 'Noto Sans KR', sans-serif"); glowOff(g);
    glowOn(g, "#ff70b0", 12); label(g, "FOREVER♥", 0, 93, "#ff8fc0", "900 24px 'Noto Sans KR', sans-serif"); glowOff(g);
  },
  "hanoi-soma-puzzles"(g) {
    // 네 칸: 하노이 탑 · 회전 큐브 · 칠교판 · 15 퍼즐
    g.fillStyle = "#8a6a3c"; g.fillRect(-122, -22, 104, 7);
    for (const x of [-106, -70, -34]) { g.fillStyle = "#c9a45c"; g.fillRect(x - 2, -86, 4, 66); }
    [["#c9b0ff", 34], ["#8fd0ff", 26], ["#8be8b0", 18]].forEach(([c, w], k) => { g.fillStyle = c; g.beginPath(); g.roundRect(-106 - w / 2, -31 - k * 10, w, 9, 4); g.fill(); });
    g.fillStyle = "#ffd98a"; g.beginPath(); g.roundRect(-34 - 6, -31, 12, 9, 4); g.fill();
    const iso = (u, v, f) => f === 0 ? [62 + (u - v) * 15, -62 + (u + v) * 8.5 - 26] : f === 1 ? [62 - 45 + u * 15, -62 + 25.5 - 26 + u * 8.5 + v * 17] : [62 + u * 15, -62 + 51 - 26 - u * 8.5 + v * 17];
    const CC = [["#f4f4f4", "#ffd21e", "#f4f4f4"], ["#1fae5a", "#d8363a", "#1fae5a"], ["#d8363a", "#2a6cf0", "#ff8a1e"]];
    for (let f = 0; f < 3; f++) for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      const P = f === 0 ? [iso(a, b, 0), iso(a + 1, b, 0), iso(a + 1, b + 1, 0), iso(a, b + 1, 0)] : [iso(a, b, f), iso(a + 1, b, f), iso(a + 1, b + 1, f), iso(a, b + 1, f)];
      g.fillStyle = CC[f][(a + b * 2 + f) % 3]; g.strokeStyle = "#101116"; g.lineWidth = 2.2; poly(g, P); g.closePath(); g.fill(); g.stroke(); }
    const tg = [["#ff8f8f", [[-118, 94], [-38, 94], [-78, 54]]], ["#8fd0ff", [[-118, 94], [-78, 54], [-118, 14]]], ["#ffd98a", [[-38, 14], [-78, 14], [-38, 54]]],
      ["#8be8b0", [[-38, 94], [-38, 54], [-58, 74]]], ["#ff9f7a", [[-78, 54], [-58, 74], [-38, 54], [-58, 34]]], ["#c9b0ff", [[-78, 54], [-58, 34], [-98, 34]]], ["#e8ecff", [[-98, 34], [-58, 34], [-78, 14], [-118, 14]]]];
    for (const [c, P] of tg) { g.fillStyle = c; g.strokeStyle = "#0b0c13"; g.lineWidth = 2; poly(g, P); g.closePath(); g.fill(); g.stroke(); }
    const nums = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    nums.forEach((v, k) => { if (!v) return; const x = 22 + (k % 3) * 28, y = 14 + Math.floor(k / 3) * 28; g.fillStyle = ["#ffd98a", "#8be8b0", "#8fd0ff"][Math.floor(k / 3)]; g.beginPath(); g.roundRect(x, y, 25, 25, 4); g.fill(); label(g, String(v), x + 12.5, y + 13.5, "#17140a", "800 16px 'Noto Sans KR', sans-serif"); });
    label(g, "퍼즐 8가지", 0, 138, "#a9c4e8", "600 18px 'Noto Sans KR', sans-serif");
  },
  // ── 2026-12 추가 (넷째 묶음) ──
  "monty-hall-birthday"(g) {
    const cols = ["#8fd0ff", "#ff8fb8", "#8be8b0"];
    for (let i = 0; i < 3; i++) { const x = -88 + i * 88; g.fillStyle = "#2b2f47"; g.fillRect(x - 36, -92, 72, 176);
      if (i === 2) { g.fillStyle = "#11131d"; g.fillRect(x - 30, -86, 60, 164); g.fillStyle = "#f1ede2"; g.fillRect(x - 20, 22, 34, 20); g.fillRect(x + 8, 6, 14, 18); g.fillStyle = "#6a5a48"; g.fillRect(x - 17, 42, 5, 22); g.fillRect(x + 6, 42, 5, 22); }
      else { g.fillStyle = cols[i]; glowOn(g, cols[i], 10); g.fillRect(x - 30, -86, 60, 164); glowOff(g); disc(g, x + 20, 0, 4.5, "#ffd98a"); label(g, i === 0 ? "?" : "?", x, -24, "#fff", "700 46px 'Times New Roman', serif"); } }
    g.fillStyle = "#ffd98a"; g.beginPath(); g.moveTo(-88, 96); g.lineTo(-100, 118); g.lineTo(-76, 118); g.closePath(); g.fill();
  },
  "random-walk-3d"(g) {
    let sd = 11; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
    g.strokeStyle = "rgba(255,255,255,.12)"; g.lineWidth = 1; for (let k = -120; k <= 120; k += 24) { poly(g, [[k, -120], [k, 120]]); g.stroke(); poly(g, [[-120, k], [120, k]]); g.stroke(); }
    let x = 0, y = 0; const pts = [[0, 0]]; for (let i = 0; i < 150; i++) { const d = Math.floor(rnd() * 4); const nx = x + [12, -12, 0, 0][d], ny = y + [0, 0, 12, -12][d]; if (Math.abs(nx) <= 120 && Math.abs(ny) <= 120) { x = nx; y = ny; pts.push([x, y]); } }
    glowOn(g, "#ffd98a", 10); g.strokeStyle = "#ffd98a"; g.lineWidth = 3; g.lineJoin = "round"; poly(g, pts); g.stroke(); glowOff(g);
    disc(g, 0, 0, 8, "#fff"); disc(g, x, y, 7, "#ff8fb8");
  },
  "clt-dice-tower"(g) {
    const n = 13; for (let i = 0; i < n; i++) { const z = (i - 6) / 2.2, h = 190 * Math.exp(-z * z / 2), x = -117 + i * 18; g.fillStyle = `hsl(${205 - Math.abs(i - 6) * 20},65%,66%)`; g.fillRect(x - 7, 96 - h, 14, h); }
    glowOn(g, "#ffd98a", 10); g.strokeStyle = "#ffd98a"; g.lineWidth = 3.5; g.beginPath(); for (let x = -130; x <= 130; x += 4) { const z = x / 18 / 2.2, y = 96 - 190 * Math.exp(-z * z / 2); x === -130 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke(); glowOff(g);
    g.fillStyle = "#f6f1e4"; g.beginPath(); g.roundRect(-128, -128, 54, 54, 10); g.fill(); for (const [a, b] of [[-1, -1], [1, 1], [0, 0], [-1, 1], [1, -1]]) disc(g, -101 + a * 14, -101 + b * 14, 5, "#1b1c26");
  },
  "cavalieri-sphere-volume"(g) {
    g.fillStyle = "rgba(143,208,255,.35)"; g.strokeStyle = "#8fd0ff"; g.lineWidth = 3; g.beginPath(); g.arc(-66, 60, 62, Math.PI, 0); g.closePath(); g.fill(); g.stroke();
    g.fillStyle = "rgba(139,232,176,.3)"; g.strokeStyle = "#8be8b0"; g.fillRect(8, -2, 124, 62); g.strokeRect(8, -2, 124, 62);
    g.fillStyle = "rgba(255,143,184,.55)"; g.beginPath(); g.moveTo(8, -2); g.lineTo(132, -2); g.lineTo(70, 60); g.closePath(); g.fill();
    glowOn(g, "#ffd98a", 12); g.strokeStyle = "#ffd98a"; g.lineWidth = 6; const w = Math.sqrt(62 * 62 - 28 * 28);
    poly(g, [[-66 - w, 32], [-66 + w, 32]]); g.stroke(); poly(g, [[8, 32], [70 - 28, 32]]); g.stroke(); poly(g, [[70 + 28, 32], [132, 32]]); g.stroke(); glowOff(g);
    label(g, "=", 0, -44, "#ffd98a", "700 50px 'Times New Roman', serif"); label(g, "⅔πr³", 0, -100, "#fff", "700 38px 'Times New Roman', serif");
  },
  "solid-of-revolution-lab"(g) {
    const f = (x) => 34 + 26 * Math.sin((x + 110) / 38);
    for (let i = 0; i < 10; i++) { const x = -110 + i * 22, r = f(x + 11); g.fillStyle = `hsl(${30 + i * 17},62%,64%)`; g.beginPath(); g.ellipse(x + 11, 0, 7, r, 0, 0, TAU); g.fill(); g.fillRect(x, -r, 11, 2 * r); g.strokeStyle = "rgba(0,0,0,.35)"; g.lineWidth = 1; g.beginPath(); g.ellipse(x + 11, 0, 7, r, 0, 0, TAU); g.stroke(); }
    glowOn(g, "#ffd98a", 10); g.strokeStyle = "#ffd98a"; g.lineWidth = 4; g.beginPath(); for (let x = -110; x <= 116; x += 4) { x === -110 ? g.moveTo(x, -f(x)) : g.lineTo(x, -f(x)); } g.stroke(); glowOff(g);
    arrow(g, -134, 0, 138, 0, "#fff", 2, 9);
    g.strokeStyle = "#fff"; g.lineWidth = 2.5; g.beginPath(); g.ellipse(-124, 0, 9, 22, 0, 0.6, TAU - 0.6); g.stroke();
  },
  "complex-function-landscape"(g) {
    const q = Math.min(2, g._k || 1), N = Math.round(240 * q), im = g.createImageData(N, N);   // 크게 그릴 때는 계산도 촘촘히
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i / q - 120) / 70, y = (120 - j / q) / 70, k = (j * N + i) * 4;
      if (x * x + y * y > 2.9) continue;
      const re = x * x * x - 3 * x * y * y - 1, mi = 3 * x * x * y - y * y * y, r = Math.hypot(re, mi), h = ((Math.atan2(mi, re) / TAU) % 1 + 1) % 1, lg = Math.log2(r + 1e-9), l = 0.38 + 0.22 * (lg - Math.floor(lg));
      const c = (n) => { const kk = (n + h * 12) % 12, a = 0.85 * Math.min(l, 1 - l); return 255 * (l - a * Math.max(-1, Math.min(kk - 3, 9 - kk, 1))); };
      im.data[k] = c(0); im.data[k + 1] = c(8); im.data[k + 2] = c(4); im.data[k + 3] = 255; }
    const t = mkCanvas(N, N); t.getContext("2d").putImageData(im, 0, 0); g.drawImage(t, -120, -120, 240, 240);
    g.strokeStyle = "rgba(255,255,255,.8)"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 70, 0, TAU); g.stroke();
    for (let k = 0; k < 3; k++) disc(g, 70 * Math.cos((k * TAU) / 3), -70 * Math.sin((k * TAU) / 3), 6, "#111");
  },
  "riemann-sphere-mobius"(g) {
    g.strokeStyle = "rgba(143,208,255,.55)"; g.lineWidth = 1.5; for (let k = -4; k <= 4; k++) { poly(g, [[-130 + k * 6, 60 + k * 14], [130 + k * 6, 60 + k * 14]]); g.stroke(); poly(g, [[k * 30 - 40, 4], [k * 34 + 46, 118]]); g.stroke(); }
    const R = 66, cy = -18; g.beginPath(); g.arc(0, cy, R, 0, TAU); g.fillStyle = "rgba(40,54,120,.85)"; g.fill();
    g.strokeStyle = "rgba(255,143,184,.8)"; for (const k of [0.3, 0.62, 0.9]) { g.beginPath(); g.ellipse(0, cy, R * k, R, 0, 0, TAU); g.stroke(); }
    g.strokeStyle = "rgba(143,208,255,.85)"; for (const k of [-0.6, -0.2, 0.25, 0.65]) { const rr = R * Math.sqrt(1 - k * k); g.beginPath(); g.ellipse(0, cy + R * k, rr, rr * 0.28, 0, 0, TAU); g.stroke(); }
    g.strokeStyle = "#fff"; g.lineWidth = 2.5; g.beginPath(); g.arc(0, cy, R, 0, TAU); g.stroke();
    glowOn(g, "#ffd98a", 12); g.strokeStyle = "#ffd98a"; g.lineWidth = 2; for (const [x, y] of [[-112, 104], [-40, 112], [70, 108], [124, 84]]) { poly(g, [[0, cy - R], [x, y]]); g.stroke(); } disc(g, 0, cy - R, 6, "#ffd98a"); glowOff(g);
  },
  // ── 2026-12 추가: 해설 영상 방 ──
  "tnb-frame-3d"(g) {
    // 롤러코스터 레일 두 줄 + 한 점의 T·N·B
    const cv = (t, o) => [-120 + t * 240, 30 - 62 * Math.sin(t * 5.2 - 0.6) * (0.55 + 0.45 * t) + o];
    for (const o of [-9, 9]) { g.strokeStyle = o < 0 ? "#c8d2ff" : "#8e98d8"; g.lineWidth = 3; g.beginPath(); for (let t = 0; t <= 1.001; t += 0.01) { const [x, y] = cv(t, o); t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.strokeStyle = "rgba(200,210,255,.55)"; g.lineWidth = 2; for (let t = 0.02; t < 1; t += 0.05) { const [x1, y1] = cv(t, -9), [x2, y2] = cv(t, 9); poly(g, [[x1, y1], [x2, y2]]); g.stroke(); }
    const t0 = 0.47, [px, py] = cv(t0, 0), [qx, qy] = cv(t0 + 0.01, 0), l = Math.hypot(qx - px, qy - py), tx = (qx - px) / l, ty = (qy - py) / l;
    glowOn(g, "#ff5c6c", 10); arrow(g, px, py, px + tx * 78, py + ty * 78, "#ff5c6c", 5, 15); glowOff(g);
    glowOn(g, "#3ee08f", 10); arrow(g, px, py, px - ty * 66, py + tx * 66, "#3ee08f", 5, 15); glowOff(g);
    glowOn(g, "#4fa3ff", 10); arrow(g, px, py, px - 40, py - 46, "#4fa3ff", 5, 15); glowOff(g);
    disc(g, px, py, 7, "#ffc94d");
    label(g, "T", px + tx * 92, py + ty * 92, "#ff8f9a", "italic 700 30px 'Times New Roman', serif"); label(g, "N", px - ty * 80, py + tx * 80, "#7cf0b4", "italic 700 30px 'Times New Roman', serif"); label(g, "B", px - 50, py - 62, "#8cc4ff", "italic 700 30px 'Times New Roman', serif");
    label(g, "κ, τ", 92, 92, "#ffd98a", "italic 700 26px 'Times New Roman', serif");
  },
  "kepler-laws-3d-math"(g) {
    // 타원 궤도, 초점의 태양, 같은 시간 부채꼴 두 개
    const a = 118, e = 0.6, b = a * Math.sqrt(1 - e * e), cx = -a * e + 18, sun = [cx + a * e, 0];
    const pos = (E) => [cx + a * Math.cos(E), -b * Math.sin(E)];
    const sec = (E0, E1, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(...sun); for (let E = E0; E <= E1 + 1e-6; E += 0.02) g.lineTo(...pos(E)); g.closePath(); g.fill(); };
    sec(-0.55, 0.55, "rgba(62,224,143,.55)");
    sec(2.995, 3.288, "rgba(79,163,255,.5)");   // 근일점 쪽과 같은 시간(평균 근점 이각 차 0.47)
    g.strokeStyle = "#e6e0ff"; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, 0, a, b, 0, 0, TAU); g.stroke();
    g.setLineDash([6, 6]); g.strokeStyle = "rgba(185,140,255,.7)"; g.lineWidth = 2; poly(g, [[cx - a, 0], [cx + a, 0]]); g.stroke(); g.setLineDash([]);
    disc(g, cx - a * e, 0, 5, "#b98cff");
    glowOn(g, "#ffb347", 22); disc(g, ...sun, 15, "#ffcf7a"); glowOff(g);
    const pl = pos(1.6); disc(g, ...pl, 9, "#5fa8ff"); arrow(g, ...pl, pl[0] - 54, pl[1] + 6, "#4fa3ff", 3.5, 12);
    label(g, "T² ∝ a³", 0, 96, "#ffd98a", "italic 700 26px 'Times New Roman', serif");
  },
  "curl-divergence-3d"(g) {
    // 왼쪽: 한 점에서 퍼져 나가는 주황 화살표(∇·F) / 오른쪽: 소용돌이 속 보라 물레방아와 회전 벡터(∇×F)
    const sx = -62, sy = -18;
    glowOn(g, "#ff7a45", 10);
    for (let k = 0; k < 10; k++) { const a = (k * TAU) / 10 + 0.2, r0 = 12, r1 = 40 + 12 * (k % 2); arrow(g, sx + r0 * Math.cos(a), sy + r0 * Math.sin(a), sx + r1 * Math.cos(a), sy + r1 * Math.sin(a), "#ff9a6b", 3, 10); }
    glowOff(g); disc(g, sx, sy, 6, "#ffc94d");
    const vx = 62, vy = -10;
    g.strokeStyle = "rgba(127,227,255,.55)"; g.lineWidth = 2;
    for (const r of [26, 40, 54]) { g.beginPath(); g.arc(vx, vy, r, 0.3, 0.3 + TAU * 0.82); g.stroke(); const e = 0.3 + TAU * 0.82; arrow(g, vx + r * Math.cos(e - 0.15), vy + r * Math.sin(e - 0.15), vx + r * Math.cos(e), vy + r * Math.sin(e), "rgba(127,227,255,.8)", 2, 8); }
    glowOn(g, "#b98cff", 12); g.fillStyle = "rgba(185,140,255,.85)";
    for (let k = 0; k < 6; k++) { g.save(); g.translate(vx, vy); g.rotate((k * TAU) / 6 + 0.3); g.fillRect(4, -3.5, 20, 7); g.restore(); }
    glowOff(g); disc(g, vx, vy, 5, "#ffe7a8");
    glowOn(g, "#c9a2ff", 10); arrow(g, vx, vy, vx + 6, vy - 70, "#d7b8ff", 4, 13); glowOff(g);
    label(g, "∇·F", sx, 72, "#ffb08a", "italic 700 30px 'Times New Roman', serif");
    label(g, "∇×F", vx, 72, "#d7b8ff", "italic 700 30px 'Times New Roman', serif");
  },
  "epicycle-portrait-3d"(g) {
    // 원 사슬의 끝이 인물(머리·안경·어깨) 선화를 그려 가는 모습
    glowOn(g, "#ffd98a", 12); g.strokeStyle = "#ffe2a8"; g.lineWidth = 3.2;
    g.beginPath(); g.ellipse(18, -40, 46, 56, 0, 0, TAU); g.stroke();                       // 얼굴
    g.beginPath(); g.moveTo(-30, -62); g.bezierCurveTo(-34, -118, 70, -126, 66, -60); g.stroke();   // 머리카락
    g.beginPath(); g.roundRect(-14, -50, 28, 20, 6); g.roundRect(24, -50, 28, 20, 6); g.moveTo(14, -42); g.lineTo(24, -42); g.stroke();   // 안경
    g.beginPath(); g.moveTo(4, -8); g.quadraticCurveTo(18, 0, 32, -8); g.stroke();             // 입
    g.beginPath(); g.moveTo(-6, 14); g.lineTo(-74, 44); g.lineTo(-96, 112); g.moveTo(42, 14); g.lineTo(110, 44); g.lineTo(122, 84); g.stroke();   // 어깨
    glowOff(g);
    const R = [52, 28, 15, 8], th = [2.4, -0.7, 1.9, 0.4]; let c = [-71, 44];   // 끝점이 왼쪽 어깨선 위에 오게
    for (let k = 0; k < R.length; k++) {
      g.strokeStyle = "rgba(143,190,255,.6)"; g.lineWidth = 2; g.beginPath(); g.arc(c[0], c[1], R[k], 0, TAU); g.stroke();
      const n = [c[0] + R[k] * Math.cos(th[k]), c[1] + R[k] * Math.sin(th[k])];
      g.strokeStyle = "#c9d6ff"; g.lineWidth = 2.6; poly(g, [c, n]); g.stroke(); disc(g, ...c, 3.2, "#c9d6ff"); c = n;
    }
    glowOn(g, "#ffd98a", 18); disc(g, ...c, 6.5, "#fff3d6"); glowOff(g);
  },
  "fourier-series-video"(g) {
    g.fillStyle = "#0c0e18"; g.strokeStyle = "rgba(255,255,255,.35)"; g.lineWidth = 3; g.beginPath(); g.roundRect(-128, -92, 256, 150, 10); g.fill(); g.stroke();
    g.strokeStyle = "rgba(255,255,255,.28)"; g.lineWidth = 1.5; poly(g, [[-112, -17], [112, -17]]); g.stroke();
    g.strokeStyle = "#c9d1e0"; g.lineWidth = 2.5; poly(g, [[-104, -17], [-104, -59], [0, -59], [0, 25], [104, 25], [104, -17]]); g.stroke();
    const f = (x) => { const t = ((x + 104) / 208) * TAU; let y = 0; for (let n = 1; n <= 5; n += 2) y += Math.sin(n * t) / n; return -17 - 42 * (4 / Math.PI) * y; };
    glowOn(g, "#ffd98a", 10); g.strokeStyle = "#ffd98a"; g.lineWidth = 3.5; g.beginPath(); for (let x = -104; x <= 104; x += 2) { x === -104 ? g.moveTo(x, f(x)) : g.lineTo(x, f(x)); } g.stroke(); glowOff(g);
    disc(g, 0, 96, 26, "#f0b25a"); g.fillStyle = "#17130a"; g.beginPath(); g.moveTo(-8, 83); g.lineTo(14, 96); g.lineTo(-8, 109); g.closePath(); g.fill();
    label(g, "⟨f, g⟩", -84, 98, "#8fd0ff", "700 30px 'Times New Roman', serif"); label(g, "∫", 84, 98, "#ff9ed8", "700 44px 'Times New Roman', serif");
  },
  "integral-video-room"(g) {
    g.fillStyle = "#f6f4ec"; g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 3; g.beginPath(); g.roundRect(-128, -92, 256, 150, 10); g.fill(); g.stroke();
    g.strokeStyle = "#3a3f52"; g.lineWidth = 2; poly(g, [[-112, 40], [-8, 40]]); g.stroke(); poly(g, [[-104, 46], [-104, -78]]); g.stroke();
    const f = (x) => 40 - 78 * Math.sqrt(Math.max(0, (x + 104) / 96)) * (1 - 0.25 * (x + 104) / 96);
    g.fillStyle = "rgba(60,90,255,.45)"; g.beginPath(); g.moveTo(-84, 40); for (let x = -84; x <= -20; x += 2) g.lineTo(x, f(x)); g.lineTo(-20, 40); g.closePath(); g.fill();
    g.strokeStyle = "#2238d8"; g.lineWidth = 3; g.beginPath(); for (let x = -104; x <= -8; x += 2) { x === -104 ? g.moveTo(x, f(x)) : g.lineTo(x, f(x)); } g.stroke();
    const cx = 62, cy = 30, R = (t) => 44 + 26 * Math.cos(2 * t - 0.9);
    g.fillStyle = "rgba(255,70,70,.4)"; g.beginPath(); g.moveTo(cx, cy); for (let t = 0.35; t <= 1.75; t += 0.05) g.lineTo(cx + R(t) * Math.cos(t), cy - R(t) * Math.sin(t)); g.closePath(); g.fill();
    g.strokeStyle = "#d82222"; g.lineWidth = 3; g.beginPath(); for (let t = 0.1; t <= 2.2; t += 0.05) { const x = cx + R(t) * Math.cos(t), y = cy - R(t) * Math.sin(t); t === 0.1 ? g.moveTo(x, y) : g.lineTo(x, y); } g.stroke();
    g.strokeStyle = "#3a3f52"; g.lineWidth = 1.5; for (const t of [0.35, 0.8, 1.3, 1.75]) { poly(g, [[cx, cy], [cx + R(t) * Math.cos(t), cy - R(t) * Math.sin(t)]]); g.stroke(); }
    disc(g, 0, 96, 26, "#f0b25a"); g.fillStyle = "#17130a"; g.beginPath(); g.moveTo(-8, 83); g.lineTo(14, 96); g.lineTo(-8, 109); g.closePath(); g.fill();
    label(g, "∫ du", -84, 98, "#8fd0ff", "italic 700 30px 'Times New Roman', serif"); label(g, "½r²dθ", 86, 98, "#ff9ed8", "italic 700 26px 'Times New Roman', serif");
  },
};
