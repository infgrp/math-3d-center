// ───────────────────────── 수학 체험센터 복도 꾸밈 ─────────────────────────
// 벽: 분야마다 '수학 이야기' 액자 · 바닥: 놋쇠 · 강철을 박은 수직선(소수는 놋쇠) · 천장: 분야마다 매단 놋쇠 정다면체
const KO = (px, w = 500) => `${w} ${px}px "Noto Sans KR"`;
function mLine(g, pts, col, lw = 3, close = false) { g.strokeStyle = col; g.lineWidth = lw; g.lineJoin = "round"; g.lineCap = "round"; poly(g, pts, close); g.stroke(); }
function mCurve(g, f, a, b, col, lw = 3, n = 200) {
  const pts = []; for (let i = 0; i <= n; i++) { const t = a + (b - a) * i / n; pts.push(f(t)); }
  mLine(g, pts, col, lw);
}
// 위첨자 ^{ } · 아래첨자 _{ } 가 있는 한 줄 수식
function fml(g, str, cx, y, size, col, maxW = 1e9) {
  const parts = []; const re = /([\^_])\{([^}]*)\}/g; let i = 0, m;
  while ((m = re.exec(str))) { if (m.index > i) parts.push({ t: str.slice(i, m.index), k: 0 }); parts.push({ t: m[2], k: m[1] === "^" ? 1 : -1 }); i = re.lastIndex; }
  if (i < str.length) parts.push({ t: str.slice(i), k: 0 });
  const F = (px) => `700 ${px}px "Gowun Batang", "Times New Roman", serif`;
  let wd;
  for (;;) {
    wd = 0; let prev = null;
    for (const p of parts) {
      g.font = F(p.k ? size * 0.6 : size); p.w = g.measureText(p.t).width;
      if (p.k && prev && prev.k && prev.k !== p.k) { p.x = prev.x; wd = Math.max(wd, p.x + p.w); }   // ∫ 의 위·아래 끝은 같은 자리에
      else { p.x = wd; wd += p.w; }
      prev = p;
    }
    if (wd <= maxW || size < 22) break; size -= 2;
  }
  g.textAlign = "left"; g.textBaseline = "middle"; g.fillStyle = col;
  for (const p of parts) { g.font = F(p.k ? size * 0.6 : size); g.fillText(p.t, cx - wd / 2 + p.x, y - p.k * size * 0.36); }
}

const GOLD = "#ffe28a", SKY = "#8fd0ff", PINK = "#ff8fb8", MINT = "#8be8b0", LILAC = "#c9b0ff", DIM = "rgba(233,237,255,.45)";
const FACTS = {
  geo: [
    { n: "피타고라스 정리", f: "a² + b² = c²", d: "직각삼각형에서 빗변 위에 그린 정사각형의 넓이는 나머지 두 변 위에 그린 정사각형 넓이의 합과 같다.",
      a(g) {
        g.scale(0.82, 0.82); g.translate(-10, 10);
        const A = [-40, -50], B = [80, 40], C = [-40, 40];
        const sq = (p, fill, st) => { poly(g, p, true); g.fillStyle = fill; g.fill(); mLine(g, p, st, 3, true); };
        sq([[-130, -50], A, C, [-130, 40]], "rgba(143,208,255,.22)", SKY);
        sq([C, B, [80, 160], [-40, 160]], "rgba(139,232,176,.22)", MINT);
        sq([A, B, [170, -80], [50, -170]], "rgba(255,226,138,.22)", GOLD);
        poly(g, [A, B, C], true); g.fillStyle = "rgba(255,255,255,.16)"; g.fill(); mLine(g, [A, B, C], "#fff", 3.5, true);
        label(g, "a²", -85, -5, SKY, "700 34px serif"); label(g, "b²", 20, 100, MINT, "700 34px serif"); label(g, "c²", 82, -70, GOLD, "700 34px serif");
      } },
    { n: "오일러 다면체 공식", f: "V − E + F = 2", d: "볼록다면체는 꼭짓점 수에서 모서리 수를 빼고 면의 수를 더하면 언제나 2 이다. 정육면체는 8 − 12 + 6 = 2.",
      a(g) {
        const pr = (x, y, z) => [x + y * 0.5, -z + y * 0.3 + 10], s = 85;
        const V = (i) => pr(i & 1 ? s : -s, i & 2 ? s : -s, i & 4 ? s : -s);
        for (let i = 0; i < 8; i++) for (const b of [1, 2, 4]) if (!(i & b)) mLine(g, [V(i), V(i | b)], (i & 2) || b === 2 ? DIM : SKY, 3);
        for (let i = 0; i < 8; i++) { glowOn(g, GOLD, 12); disc(g, ...V(i), 8, GOLD); glowOff(g); }
      } },
    { n: "정다면체는 다섯 개뿐", f: "4 · 6 · 8 · 12 · 20", d: "모든 면이 합동인 정다각형이고 꼭짓점마다 모인 면의 수가 같은 볼록다면체는 다섯 가지뿐이다. 천장에서 돌고 있는 입체를 찾아보자.",
      a(g) {
        const ng = (cx, cy, n, r, col, rot = -Math.PI / 2) => { const p = []; for (let i = 0; i < n; i++) p.push([cx + r * Math.cos(rot + i * TAU / n), cy + r * Math.sin(rot + i * TAU / n)]); poly(g, p, true); g.fillStyle = "rgba(255,255,255,.07)"; g.fill(); mLine(g, p, col, 3, true); return p; };
        const xs = [-200, -100, 0, 100, 200], cols = [PINK, SKY, MINT, GOLD, LILAC], ns = [3, 4, 3, 5, 3], nm = ["정사면체", "정육면체", "정팔면체", "정십이면체", "정이십면체"];
        xs.forEach((x, i) => {
          const y = i % 2 ? 70 : -60;
          const p = ng(x, y, i === 1 ? 6 : i === 2 ? 4 : i === 3 ? 10 : i === 4 ? 6 : 3, 46, cols[i], i === 2 ? 0 : -Math.PI / 2);
          if (i === 0) for (const q of p) mLine(g, [[x, y], q], cols[i], 2);
          if (i === 1) for (const k of [1, 3, 5]) mLine(g, [[x, y], p[k]], cols[i], 2);
          if (i === 2) { mLine(g, [p[0], p[2]], cols[i], 2); mLine(g, [p[1], p[3]], DIM, 2); }
          if (i === 3) ng(x, y, 5, 24, cols[i]);
          if (i === 4) { const q = ng(x, y, 3, 26, cols[i]); for (let k = 0; k < 3; k++) { mLine(g, [q[k], p[2 * k]], cols[i], 2); mLine(g, [q[k], p[(2 * k + 1) % 6]], cols[i], 2); mLine(g, [q[k], p[(2 * k + 5) % 6]], cols[i], 2); } }
          label(g, nm[i], x, y + 72, cols[i], KO(20));
          label(g, `면 ${[4, 6, 8, 12, 20][i]}개`, x, y + 98, DIM, KO(18, 400));
        });
      } },
    { n: "삼수선의 정리", f: "PO ⊥ α,  OH ⊥ l  ⇒  PH ⊥ l", d: "평면 밖의 점 P 에서 평면에 내린 수선의 발을 O, O 에서 평면 위의 직선 l 에 내린 수선의 발을 H 라 하면 PH 도 l 과 수직이다.",
      a(g) {
        const pl = [[-230, 120], [110, 120], [230, 10], [-110, 10]];
        poly(g, pl, true); g.fillStyle = "rgba(143,208,255,.16)"; g.fill(); mLine(g, pl, SKY, 2.5, true);
        const P = [-60, -150], O = [-60, 60], H = [85, 78];
        mLine(g, [[40, 115], [150, 25]], "#fff", 3.5);
        mLine(g, [P, O], GOLD, 3.5); mLine(g, [O, H], MINT, 3.5); glowOn(g, PINK, 12); mLine(g, [P, H], PINK, 3.5); glowOff(g);
        for (const q of [P, O, H]) disc(g, ...q, 6, "#fff");
        label(g, "P", P[0] - 20, P[1]); label(g, "O", O[0] - 20, O[1] + 4); label(g, "H", H[0] + 20, H[1] + 12); label(g, "l", 162, 14); label(g, "α", -190, 100);
      } },
    { n: "원뿔곡선", f: "원 · 타원 · 포물선 · 쌍곡선", d: "원뿔을 평면으로 자르면 자르는 기울기에 따라 네 가지 곡선이 나온다. 당들랭의 구는 그 초점이 어디인지 보여 준다.",
      a(g) {
        g.beginPath(); g.ellipse(-165, -10, 72, 46, 0, 0, TAU); g.strokeStyle = SKY; g.lineWidth = 3.5; g.stroke();
        disc(g, -165 - 55, -10, 4.5, "#fff"); disc(g, -165 + 55, -10, 4.5, "#fff");
        mCurve(g, (t) => [t, 70 - t * t / 22], -62, 62, GOLD, 3.5); disc(g, 0, 70 - 5.5, 4.5, "#fff");
        for (const s of [-1, 1]) mCurve(g, (t) => [170 + s * 26 * Math.cosh(t), 34 * Math.sinh(t) - 10], -1.75, 1.75, PINK, 3.5);
        disc(g, 170 - 43, -10, 4.5, "#fff"); disc(g, 170 + 43, -10, 4.5, "#fff");
        label(g, "타원", -165, 120, SKY, KO(24)); label(g, "포물선", 0, 120, GOLD, KO(24)); label(g, "쌍곡선", 170, 120, PINK, KO(24));
        label(g, "흰 점은 초점", 0, -135, DIM, KO(20, 400));
      } },
    { n: "공간에서 대각선의 길이", f: "d = √(a² + b² + c²)", d: "직육면체의 대각선 길이는 피타고라스 정리를 두 번 쓰면 구할 수 있다. 바닥의 대각선을 먼저 구하고 높이와 한 번 더.",
      a(g) {
        const pr = (x, y, z) => [x + y * 0.55 - 40, -z + y * 0.32 + 50], a = 190, b = 130, c = 150;
        const V = (i) => pr(i & 1 ? a : 0, i & 2 ? -b : 0, i & 4 ? c : 0);
        for (let i = 0; i < 8; i++) for (const k of [1, 2, 4]) if (!(i & k)) mLine(g, [V(i), V(i | k)], i === 2 || (i | k) === 2 ? DIM : SKY, 2.5);
        mLine(g, [V(0), V(3)], MINT, 3); glowOn(g, GOLD, 14); mLine(g, [V(0), V(7)], GOLD, 4); glowOff(g);
        disc(g, ...V(0), 6, "#fff"); disc(g, ...V(7), 6, "#fff");
        label(g, "a", 60, 72); label(g, "b", 190, 30); label(g, "c", 172, -60); label(g, "d", -15, -45, GOLD);
      } },
    { n: "구와 원기둥", f: "V = ⁴⁄₃ πr³ ,  S = 4πr²", d: "아르키메데스는 구의 부피와 겉넓이가 구를 꼭 맞게 둘러싼 원기둥의 3분의 2 임을 알아내고 가장 자랑스러워했다.",
      a(g) {
        const r = 105;
        g.strokeStyle = SKY; g.lineWidth = 3; g.beginPath(); g.ellipse(0, -r, r, 26, 0, 0, TAU); g.stroke();
        g.beginPath(); g.ellipse(0, r, r, 26, 0, 0, Math.PI); g.stroke();
        g.setLineDash([6, 6]); g.beginPath(); g.ellipse(0, r, r, 26, 0, Math.PI, TAU); g.stroke(); g.setLineDash([]);
        mLine(g, [[-r, -r], [-r, r]], SKY, 3); mLine(g, [[r, -r], [r, r]], SKY, 3);
        ball(g, 0, 0, r - 2, "#d9a94a"); g.globalAlpha = 0.5; g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.ellipse(0, 0, r - 2, 24, 0, 0, Math.PI); g.stroke(); g.globalAlpha = 1;
        mLine(g, [[0, 0], [r - 2, 0]], "#fff", 2.5); label(g, "r", 50, -16, "#fff");
      } },
    { n: "원주율 π", f: "π = 3.14159 26535 89793…", d: "원의 둘레를 지름으로 나눈 값. 원이 크든 작든 같고, 소수점 아래가 끝없이 이어지며 되풀이되지 않는 무리수이다.",
      a(g) {
        glowOn(g, SKY, 14); g.strokeStyle = SKY; g.lineWidth = 4; g.beginPath(); g.arc(-110, -10, 95, 0, TAU); g.stroke(); glowOff(g);
        mLine(g, [[-205, -10], [-15, -10]], GOLD, 3.5); label(g, "지름 1", -110, -32, GOLD, KO(22));
        mLine(g, [[30, 70], [30 + 3.14159 * 62, 70]], SKY, 4); mLine(g, [[30, 20], [30 + 62, 20]], GOLD, 3.5);
        for (let k = 0; k <= 3; k++) mLine(g, [[30 + k * 62, 62], [30 + k * 62, 78]], "#fff", 2);
        label(g, "지름", 61, -4, GOLD, KO(20)); label(g, "둘레 = 지름 × π", 128, 108, SKY, KO(22));
      } },
    { n: "뢸로 삼각형", f: "둘레 = π × 폭", d: "정삼각형의 꼭짓점마다 맞은편 두 꼭짓점을 잇는 원호를 그려 만든다. 어느 방향으로 재도 폭이 같아서 맨홀 뚜껑이나 동전 모양으로 쓰인다.",
      a(g) {
        const R = 250, V = [0, 1, 2].map((k) => [R * 0.577 * Math.cos(Math.PI / 2 + k * TAU / 3), 30 - R * 0.577 * Math.sin(Math.PI / 2 + k * TAU / 3)]);
        g.beginPath(); for (let j = 0; j < 3; j++) { const c = V[(j + 2) % 3], p = V[j], q = V[(j + 1) % 3]; g.arc(c[0], c[1], R, Math.atan2(p[1] - c[1], p[0] - c[0]), Math.atan2(q[1] - c[1], q[0] - c[0]), true); }
        g.closePath(); g.fillStyle = "rgba(255,226,138,.2)"; g.fill(); glowOn(g, GOLD, 12); g.strokeStyle = GOLD; g.lineWidth = 4; g.stroke(); glowOff(g);
        g.setLineDash([6, 6]); mLine(g, V, DIM, 2, true); g.setLineDash([]);
        const top = Math.min(...V.map((p) => p[1]));
        mLine(g, [[-215, top], [215, top]], SKY, 3.5); mLine(g, [[-215, top + R], [215, top + R]], SKY, 3.5);
        for (const p of V) disc(g, ...p, 6, "#fff");
      } },
    { n: "평면을 채우는 정다각형", f: "정삼각형 · 정사각형 · 정육각형", d: "한 가지 정다각형만으로 빈틈없이 평면을 덮을 수 있는 것은 세 가지뿐이다. 한 꼭짓점에 모인 각의 합이 꼭 360° 가 되어야 하기 때문이다.",
      a(g) {
        g.save(); g.beginPath(); g.rect(-235, -160, 470, 320); g.clip();
        const tri = (x, y, s, up) => poly(g, up ? [[x, y], [x + s, y], [x + s / 2, y - s * 0.866]] : [[x, y - s * 0.866], [x + s, y - s * 0.866], [x + s / 2, y]], true);
        for (let r = 0; r < 8; r++) for (let c = -1; c < 4; c++) { const s = 44, y = -160 + (r + 1) * s * 0.866, x = -235 + c * s + (r % 2 ? s / 2 : 0); tri(x, y, s, true); g.strokeStyle = SKY; g.lineWidth = 2; g.stroke(); }
        for (let r = 0; r < 8; r++) for (let c = 0; c < 4; c++) { g.strokeStyle = MINT; g.lineWidth = 2; g.strokeRect(-78 + c * 40, -160 + r * 40, 40, 40); }
        for (let r = -1; r < 8; r++) for (let c = 0; c < 4; c++) { const s = 26, x = 108 + c * s * 1.5, y = -150 + r * s * 1.732 + (c % 2 ? s * 0.866 : 0); const p = []; for (let i = 0; i < 6; i++) p.push([x + s * Math.cos(i * TAU / 6), y + s * Math.sin(i * TAU / 6)]); mLine(g, p, GOLD, 2, true); }
        g.restore();
        g.fillStyle = "rgba(9,11,24,.85)"; g.fillRect(-235, 128, 470, 40);
        label(g, "60° × 6", -160, 148, SKY, "600 22px serif"); label(g, "90° × 4", 0, 148, MINT, "600 22px serif"); label(g, "120° × 3", 165, 148, GOLD, "600 22px serif");
      } },
    { n: "선직면", f: "x² + y² − z² = 1", d: "직선이 움직이며 지나간 자취로 된 곡면. 일엽쌍곡면은 휘어 보이지만 곧은 막대만으로 지을 수 있어 냉각탑과 전망탑에 쓰인다. 곡면 위 어느 점에서나 직선이 두 개씩 지난다.",
      a(g) {
        const R = 150, e = 0.25, H = 128, n = 30, ph = 1.9;
        const pt = (t, top) => [R * Math.cos(t), (top ? -H : H) + R * e * Math.sin(t)];
        for (const [sg, col] of [[1, GOLD], [-1, SKY]]) for (let i = 0; i < n; i++) { const t = (i / n) * TAU; mLine(g, [pt(t, false), pt(t + sg * ph, true)], col, 2); }
        glowOn(g, "#fff", 8); g.strokeStyle = "#fff"; g.lineWidth = 3.5;
        for (const y of [-H, H]) { g.beginPath(); g.ellipse(0, y, R, R * e, 0, 0, TAU); g.stroke(); } glowOff(g);
        mLine(g, [pt(0.4, false), pt(0.4 + ph, true)], "#fff", 4.5);
      } },
    { n: "타원의 반사 성질", f: "PF₁ + PF₂ = 2a", d: "타원 위의 점에서 두 초점까지 거리의 합은 늘 같다. 그래서 한 초점에서 나온 빛이나 소리는 벽에 한 번 튕긴 뒤 다른 초점에 모인다. 속삭이는 회랑이 이 성질을 쓴다.",
      a(g) {
        const A = 225, Bv = 148, c = Math.sqrt(A * A - Bv * Bv);
        g.beginPath(); g.ellipse(0, 0, A, Bv, 0, 0, TAU); g.fillStyle = "rgba(111,195,255,.08)"; g.fill(); glowOn(g, GOLD, 12); g.strokeStyle = GOLD; g.lineWidth = 4.5; g.stroke(); glowOff(g);
        for (const t of [0.45, 1.05, 1.7, 2.4, 3.6, 4.3, 5.0, 5.75]) { const p = [A * Math.cos(t), Bv * Math.sin(t)]; const m = [(-c + p[0]) / 2, p[1] / 2];
          mLine(g, [[-c, 0], p], SKY, 2.2); mLine(g, [p, [c, 0]], PINK, 2.2); disc(g, ...p, 4, "#fff");
          const an = Math.atan2(p[1], p[0] + c); poly(g, [[m[0] + 9 * Math.cos(an), m[1] + 9 * Math.sin(an)], [m[0] - 7 * Math.cos(an) - 6 * Math.sin(an), m[1] - 7 * Math.sin(an) + 6 * Math.cos(an)], [m[0] - 7 * Math.cos(an) + 6 * Math.sin(an), m[1] - 7 * Math.sin(an) - 6 * Math.cos(an)]], true); g.fillStyle = SKY; g.fill(); }
        disc(g, -c, 0, 9, "#fff"); disc(g, c, 0, 9, "#fff");
        label(g, "F₁", -c, 30, "#fff", "italic 700 26px serif"); label(g, "F₂", c, 30, "#fff", "italic 700 26px serif");
      } },
  ],
  calc: [
    { n: "오일러 공식", f: "e^{iπ} + 1 = 0", d: "e, i, π, 1, 0 — 가장 중요한 다섯 수가 한 식에 모인다. 지수가 허수이면 점이 원 위를 돈다. 각 θ 가 π 가 되면 점은 −1 에 닿는다.",
      a(g) {
        arrow(g, -190, 0, 190, 0, DIM, 2, 10); arrow(g, 0, 150, 0, -150, DIM, 2, 10);
        glowOn(g, SKY, 12); g.strokeStyle = SKY; g.lineWidth = 3.5; g.beginPath(); g.arc(0, 0, 115, 0, TAU); g.stroke(); glowOff(g);
        const t = 0.9, P = [115 * Math.cos(t), -115 * Math.sin(t)];
        mLine(g, [[0, 0], P], GOLD, 3.5); g.strokeStyle = GOLD; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, 34, -t, 0); g.stroke();
        disc(g, ...P, 8, GOLD); disc(g, -115, 0, 8, PINK); disc(g, 115, 0, 6, "#fff");
        label(g, "θ", 48, -20, GOLD); label(g, "−1", -140, 24, PINK); label(g, "1", 130, 24); label(g, "i", 16, -134);
      } },
    { n: "미분은 접선의 기울기", f: "f′(a) = lim_{h→0} [ f(a+h) − f(a) ] / h", d: "두 점을 잇는 직선에서 한 점을 다른 점으로 한없이 가까이 보내면 접선이 된다. 그 기울기가 순간변화율, 곧 미분계수이다.",
      a(g) {
        arrow(g, -220, 120, 220, 120, DIM, 2, 10); arrow(g, -190, 150, -190, -150, DIM, 2, 10);
        const f = (x) => 110 - 0.0013 * (x + 190) * (x + 190) - 30 * Math.sin((x + 190) / 70);
        mCurve(g, (x) => [x, f(x)], -190, 200, SKY, 3.5);
        const a = -40, m = (f(a + 0.5) - f(a - 0.5));
        mLine(g, [[a + 150, f(a + 150)], [a, f(a)]], DIM, 2.5); disc(g, a + 150, f(a + 150), 6, DIM);
        glowOn(g, GOLD, 12); mLine(g, [[a - 130, f(a) - 130 * m], [a + 170, f(a) + 170 * m]], GOLD, 3.5); glowOff(g);
        disc(g, a, f(a), 7, "#fff"); g.setLineDash([5, 5]); mLine(g, [[a, f(a)], [a, 120]], DIM, 2); g.setLineDash([]);
        label(g, "a", a, 140); label(g, "접선", a + 165, f(a) + 170 * m - 22, GOLD, KO(22));
      } },
    { n: "미적분의 기본정리", f: "∫_{a}^{b} f(x) dx = F(b) − F(a)", d: "넓이를 구하는 적분과 기울기를 구하는 미분은 서로 거꾸로인 계산이다. 뉴턴과 라이프니츠가 각자 알아냈다.",
      a(g) {
        arrow(g, -220, 110, 220, 110, DIM, 2, 10); arrow(g, -190, 140, -190, -150, DIM, 2, 10);
        const f = (x) => -20 - 70 * Math.sin((x + 60) / 85) - 0.12 * x;
        g.beginPath(); g.moveTo(-110, 110); for (let x = -110; x <= 130; x += 4) g.lineTo(x, f(x)); g.lineTo(130, 110); g.closePath();
        const gr = g.createLinearGradient(0, -120, 0, 110); gr.addColorStop(0, "rgba(255,226,138,.55)"); gr.addColorStop(1, "rgba(255,226,138,.08)"); g.fillStyle = gr; g.fill();
        mCurve(g, (x) => [x, f(x)], -185, 200, SKY, 3.5);
        mLine(g, [[-110, f(-110)], [-110, 110]], GOLD, 2.5); mLine(g, [[130, f(130)], [130, 110]], GOLD, 2.5);
        label(g, "a", -110, 132); label(g, "b", 130, 132); label(g, "넓이", 10, 50, GOLD, KO(26, 700));
      } },
    { n: "테일러 급수", f: "sin x = x − x³/3! + x⁵/5! − x⁷/7! + ⋯", d: "매끄러운 함수는 다항식을 끝없이 더한 꼴로 쓸 수 있다. 항을 더할수록 다항식의 그래프가 사인 곡선에 더 멀리까지 달라붙는다.",
      a(g) {
        arrow(g, -235, 0, 235, 0, DIM, 2, 10); arrow(g, 0, 150, 0, -150, DIM, 2, 10);
        const sx = 36, sy = 70, cl = (y) => Math.max(-150, Math.min(150, y));
        const T = [(x) => x, (x) => x - x ** 3 / 6, (x) => x - x ** 3 / 6 + x ** 5 / 120, (x) => x - x ** 3 / 6 + x ** 5 / 120 - x ** 7 / 5040];
        [PINK, MINT, LILAC, GOLD].forEach((c, i) => { g.save(); g.beginPath(); g.rect(-235, -148, 470, 296); g.clip(); mCurve(g, (x) => [x * sx, -T[i](x) * sy], -6.4, 6.4, c, 2.5); g.restore(); });
        glowOn(g, "#fff", 10); mCurve(g, (x) => [x * sx, -Math.sin(x) * sy], -6.4, 6.4, "#fff", 4); glowOff(g);
        label(g, "1항", 78, -128, PINK, KO(18)); label(g, "2항", 128, 128, MINT, KO(18)); label(g, "3항", 172, -128, LILAC, KO(18)); label(g, "4항", 214, 128, GOLD, KO(18));
      } },
    { n: "푸리에 급수", f: "f(x) = Σ ( a_{n} cos nx + b_{n} sin nx )", d: "되풀이되는 파동은 어떤 모양이든 사인과 코사인을 더해서 만들 수 있다. 소리 압축, 사진 압축, 통신이 모두 이 생각 위에 서 있다.",
      a(g) {
        arrow(g, -235, 0, 235, 0, DIM, 2, 10);
        const sx = 36, sy = 95, sq = (x) => Math.sign(Math.sin(x));
        const ptsq = []; for (let x = -6.3; x <= 6.3; x += 0.01) ptsq.push([x * sx, -sq(x) * sy * 0.785]); mLine(g, ptsq, DIM, 2.5);
        const S = (N) => (x) => { let s = 0; for (let k = 1; k <= N; k += 2) s += Math.sin(k * x) / k; return s; };
        mCurve(g, (x) => [x * sx, -S(1)(x) * sy], -6.3, 6.3, PINK, 2.5); mCurve(g, (x) => [x * sx, -S(3)(x) * sy], -6.3, 6.3, MINT, 2.5);
        glowOn(g, GOLD, 10); mCurve(g, (x) => [x * sx, -S(15)(x) * sy], -6.3, 6.3, GOLD, 3.5, 600); glowOff(g);
        label(g, "사인 1개", -170, -135, PINK, KO(20)); label(g, "2개", -80, -135, MINT, KO(20)); label(g, "8개를 더하면 네모 파동에 가까워진다", 0, 135, GOLD, KO(20));
      } },
    { n: "바젤 문제", f: "1 + 1/2² + 1/3² + 1/4² + ⋯ = π²/6", d: "제곱수의 역수를 끝없이 더했는데 원주율이 나타난다. 여러 수학자가 풀지 못한 이 합을 오일러가 처음 구했다.",
      a(g) {
        let x = -228; const base = 110, u = 152, cols = [GOLD, SKY, MINT, PINK, LILAC];
        for (let n = 1; n <= 8; n++) {
          const s = u / n; g.fillStyle = cols[(n - 1) % 5]; g.globalAlpha = 0.28; g.fillRect(x, base - s, s, s); g.globalAlpha = 1;
          g.strokeStyle = cols[(n - 1) % 5]; g.lineWidth = 2.5; g.strokeRect(x, base - s, s, s);
          if (n <= 3) label(g, n === 1 ? "1" : `1/${n}²`, x + s / 2, base - s / 2, "#fff", `700 ${n === 1 ? 44 : 32 - n * 5}px serif`);
          x += s + 4;
        }
        label(g, "정사각형 넓이를 모두 더하면 1.6449…", 0, -120, DIM, KO(22, 400));
      } },
    { n: "자연상수 e", f: "e = lim_{n→∞} (1 + 1/n)^{n} = 2.71828…", d: "이자를 쉬지 않고 잘게 나누어 붙일 때 원금이 불어나는 한계이다. 지수함수 y = eˣ 은 미분해도 자기 자신이 된다.",
      a(g) {
        arrow(g, -220, 120, 220, 120, DIM, 2, 10); arrow(g, -60, 150, -60, -150, DIM, 2, 10);
        const X = (x) => -60 + x * 75, Y = (y) => 120 - y * 36;
        glowOn(g, GOLD, 12); mCurve(g, (x) => [X(x), Y(Math.exp(x))], -2.1, 1.98, GOLD, 4); glowOff(g);
        mLine(g, [[X(-1), Y(0)], [X(1.6), Y(2.6)]], SKY, 2.5);
        disc(g, X(0), Y(1), 6, "#fff"); disc(g, X(1), Y(Math.E), 6, "#fff");
        g.setLineDash([5, 5]); mLine(g, [[X(1), Y(Math.E)], [X(1), Y(0)]], DIM, 2); mLine(g, [[X(1), Y(Math.E)], [X(0), Y(Math.E)]], DIM, 2); g.setLineDash([]);
        label(g, "1", X(1), 140); label(g, "e", X(0) - 18, Y(Math.E)); label(g, "1", X(0) - 18, Y(1) - 6);
        label(g, "x = 0 에서 접선의 기울기 1", X(1.75), Y(1.3), SKY, KO(19));
      } },
    { n: "리만 제타 함수", f: "ζ(s) = 1 + 1/2^{s} + 1/3^{s} + 1/4^{s} + ⋯", d: "소수의 분포를 품고 있는 함수. 자명하지 않은 영점이 모두 실수부가 1/2 인 직선 위에 있다는 리만 가설은 아직 아무도 증명하지 못했다.",
      a(g) {
        g.fillStyle = "rgba(143,208,255,.12)"; g.fillRect(-60, -150, 120, 300);
        arrow(g, -220, 130, 220, 130, DIM, 2, 10); arrow(g, -60, 150, -60, -150, DIM, 2, 10);
        mLine(g, [[60, -150], [60, 150]], DIM, 2); glowOn(g, GOLD, 12); mLine(g, [[0, -150], [0, 150]], GOLD, 3); glowOff(g);
        for (const y of [14.13, 21.02, 25.01, 30.42, 32.94, 37.59, 40.92]) { glowOn(g, PINK, 12); disc(g, 0, 130 - y * 6.4, 7, PINK); glowOff(g); }
        label(g, "0", -60, 148, INK, "600 22px serif"); label(g, "1/2", 0, 148, GOLD, "600 20px serif"); label(g, "1", 60, 148, INK, "600 22px serif");
        label(g, "영점", 48, -100, PINK, KO(22)); label(g, "임계선", 140, -20, GOLD, KO(22));
      } },
    { n: "카발리에리의 원리", f: "V(구) = 4/3 πr³", d: "두 입체를 같은 높이에서 자른 단면의 넓이가 언제나 같으면 부피도 같다. 반구의 단면 π(r² − h²) 은 원기둥에서 원뿔을 파낸 입체의 고리 모양 단면과 같다. 그래서 반구의 부피는 πr³ − ⅓πr³ 이다.",
      a(g) {
        const R = 104, h = 46, w = Math.sqrt(R * R - h * h), y0 = 96;
        g.fillStyle = "rgba(143,208,255,.28)"; g.beginPath(); g.arc(-122, y0, R, Math.PI, 0); g.closePath(); g.fill(); mCurve(g, (t) => [-122 + R * Math.cos(t), y0 - R * Math.sin(t)], 0, Math.PI, SKY, 3); mLine(g, [[-226, y0], [-18, y0]], SKY, 3);
        g.fillStyle = "rgba(139,232,176,.25)"; g.fillRect(20, y0 - R, 2 * R, R); g.strokeStyle = MINT; g.lineWidth = 3; g.strokeRect(20, y0 - R, 2 * R, R);
        g.fillStyle = "rgba(255,143,184,.5)"; g.beginPath(); g.moveTo(20, y0 - R); g.lineTo(20 + 2 * R, y0 - R); g.lineTo(20 + R, y0); g.closePath(); g.fill();
        glowOn(g, GOLD, 12); mLine(g, [[-122 - w, y0 - h], [-122 + w, y0 - h]], GOLD, 6); mLine(g, [[20, y0 - h], [20 + R - h, y0 - h]], GOLD, 6); mLine(g, [[20 + R + h, y0 - h], [20 + 2 * R, y0 - h]], GOLD, 6); glowOff(g);
        mLine(g, [[-122, y0], [-122, y0 - h]], "#fff", 2); mLine(g, [[-122, y0], [-122 + w, y0 - h]], "#fff", 2); label(g, "h", -136, y0 - h / 2, "#fff", "italic 700 22px serif"); label(g, "r", -70, y0 - 8, "#fff", "italic 700 22px serif");
        label(g, "π(r² − h²)", -122, -70, GOLD, "700 26px serif"); label(g, "πr² − πh²", 124, -70, GOLD, "700 26px serif"); label(g, "=", 0, -70, "#fff", "700 34px serif");
      } },
    { n: "회전체의 부피", f: "V = ∫ π f(x)² dx", d: "곡선을 x축 둘레로 돌린 입체를 축에 수직으로 얇게 썰면, 조각 하나는 반지름 f(x), 두께 dx 인 원판이다. 원판의 부피 π f(x)² dx 를 모두 더한 것이 정적분이다.",
      a(g) {
        const f = (x) => 46 + 34 * Math.sin((x + 200) / 62);
        for (let i = 0; i < 12; i++) { const x = -200 + i * 33, r = f(x + 33); g.fillStyle = `hsla(${30 + i * 15},60%,62%,.9)`; g.fillRect(x, -r, 33 - 3, 2 * r); g.beginPath(); g.ellipse(x + 30, 0, 9, r, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = "rgba(0,0,0,.4)"; g.lineWidth = 1.2; g.stroke(); }
        glowOn(g, GOLD, 10); mCurve(g, (x) => [x, -f(x)], -200, 200, GOLD, 4); glowOff(g);
        arrow(g, -236, 0, 240, 0, "#fff", 2, 10); label(g, "x", 236, 22, DIM, "italic 600 22px serif"); label(g, "y = f(x)", 150, -118, GOLD, "italic 700 24px serif");
        g.strokeStyle = "#fff"; g.lineWidth = 2.5; g.beginPath(); g.ellipse(-222, 0, 11, 30, 0, 0.7, Math.PI * 2 - 0.7); g.stroke();
      } },
    { n: "곡률과 접촉원", f: "κ = ‖r′ × r″‖ / ‖r′‖³,  R = 1/κ", d: "곡선이 휘는 정도는 단위접선벡터가 단위 길이마다 방향을 얼마나 바꾸는지로 잰다. 그 점에서 곡선을 가장 잘 흉내 내는 원의 반지름이 1/κ 이다.",
      a(g) {
        const f = (x) => 60 - 0.0042 * x * x;
        mCurve(g, (x) => [x, -f(x) + 40], -220, 220, SKY, 4);
        const R = 1 / (2 * 0.0042);   // 꼭짓점의 곡률 반지름
        glowOn(g, GOLD, 10); g.strokeStyle = GOLD; g.lineWidth = 3; g.beginPath(); g.arc(0, -20 + R, R, Math.PI * 1.08, Math.PI * 1.92); g.stroke(); glowOff(g);
        g.setLineDash([7, 6]); mLine(g, [[0, -20], [0, 140]], GOLD, 2); g.setLineDash([]);
        disc(g, 0, -20, 8, "#fff"); arrow(g, 0, -20, 110, -20, "#ff8f9a", 4, 14); arrow(g, 0, -20, 0, 50, MINT, 4, 14);
        label(g, "T", 126, -24, "#ff8f9a", "italic 700 26px serif"); label(g, "N", 22, 60, MINT, "italic 700 26px serif"); label(g, "R = 1/κ", 70, 110, GOLD, "italic 700 24px serif");
      } },
    { n: "프레네–세레 공식", f: "T′ = κN,  N′ = −κT + τB,  B′ = −τN", d: "곡선을 따라가는 세 단위벡터 T, N, B 는 곡률 κ 와 비틀림 τ 만으로 움직인다. 계수 행렬이 반대칭인 것은 세 벡터가 늘 서로 수직이기 때문이다.",
      a(g) {
        const H = (t) => [-210 + t * 30, 70 * Math.sin(t * 1.4) * 0.35 - 40 * Math.cos(t * 1.4) + 20];
        g.strokeStyle = LILAC; g.lineWidth = 3.5; g.beginPath(); for (let t = 0; t <= 14; t += 0.05) { const [x, y] = H(t); t ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
        for (const t0 of [2.4, 7.0, 11.5]) {
          const [x, y] = H(t0), [x2, y2] = H(t0 + 0.02), l = Math.hypot(x2 - x, y2 - y), tx = (x2 - x) / l, ty = (y2 - y) / l, s = Math.sign(Math.cos(t0 * 1.4)) || 1;
          arrow(g, x, y, x + tx * 60, y + ty * 60, "#ff8f9a", 3.5, 12); arrow(g, x, y, x - ty * 46 * s, y + tx * 46 * s, MINT, 3.5, 12); arrow(g, x, y, x - 22, y - 44, SKY, 3.5, 12);
          disc(g, x, y, 5, GOLD);
        }
        label(g, "T", 0, 120, "#ff8f9a", "italic 700 26px serif"); label(g, "N", 40, 120, MINT, "italic 700 26px serif"); label(g, "B", 80, 120, SKY, "italic 700 26px serif");
      } },
    { n: "케플러 제2법칙", f: "dA/dt = ½ ‖r × v‖ = 일정", d: "태양과 행성을 잇는 선분은 같은 시간에 같은 넓이를 쓸고 간다. 태양이 당기는 힘이 늘 태양 쪽을 향하는 중심력이라 각운동량이 보존되기 때문이다.",
      a(g) {
        const A = 165, e = 0.6, B = A * Math.sqrt(1 - e * e), cx = -10, S = [cx + A * e, 0], P = (E) => [cx + A * Math.cos(E), -B * Math.sin(E)];
        const sec = (E0, E1, col) => { g.fillStyle = col; g.beginPath(); g.moveTo(...S); for (let E = E0; E <= E1 + 1e-6; E += 0.02) g.lineTo(...P(E)); g.closePath(); g.fill(); };
        sec(-0.55, 0.55, "rgba(139,232,176,.55)"); sec(2.995, 3.288, "rgba(143,208,255,.55)");
        g.strokeStyle = "#eee8ff"; g.lineWidth = 3; g.beginPath(); g.ellipse(cx, 0, A, B, 0, 0, Math.PI * 2); g.stroke();
        glowOn(g, GOLD, 20); disc(g, ...S, 15, GOLD); glowOff(g); disc(g, cx - A * e, 0, 5, LILAC);
        label(g, "같은 시간 → 같은 넓이", 0, 132, MINT, "700 22px sans-serif");
      } },
    { n: "케플러 제3법칙", f: "T² = (4π² / GM) · a³", d: "주기를 년, 긴반지름을 AU로 재면 수성부터 해왕성까지 T² / a³ 이 모두 1 이다. 로그 눈금에서는 여덟 행성이 기울기 3/2 인 한 직선 위에 놓인다.",
      a(g) {
        arrow(g, -220, 120, 220, 120, DIM, 2, 10); arrow(g, -200, 140, -200, -140, DIM, 2, 10);
        const pts = [[0.387, 0.241], [0.723, 0.615], [1, 1], [1.524, 1.881], [5.203, 11.86], [9.54, 29.46], [19.19, 84.0], [30.07, 164.8]];
        const X = (a) => -190 + (Math.log10(a) + 0.5) * 205, Yv = (T) => 110 - (Math.log10(T) + 0.7) * 92;
        glowOn(g, GOLD, 8); mLine(g, [[X(0.33), Yv(0.33 ** 1.5)], [X(34), Yv(34 ** 1.5)]], GOLD, 2.5); glowOff(g);
        pts.forEach(([a, T]) => disc(g, X(a), Yv(T), 7, SKY));
        label(g, "log a", 196, 140, DIM, "italic 600 20px serif"); label(g, "log T", -160, -128, DIM, "italic 600 20px serif"); label(g, "기울기 3/2", 60, -20, GOLD, "700 22px sans-serif");
      } },
    { n: "발산 정리", f: "∯ F·n dS = ∭ ∇·F dV", d: "겉면으로 나가는 전체 양은 안쪽 작은 상자들의 발산을 모두 더한 것과 같다. 이웃한 상자끼리 맞닿은 면에서는 나가는 양과 들어오는 양이 지워진다.",
      a(g) {
        g.strokeStyle = DIM; g.lineWidth = 2;
        for (let i = -2; i <= 2; i++) { mLine(g, [[i * 50, -100], [i * 50, 100]], "rgba(200,210,255,.25)", 1.5); mLine(g, [[-100, i * 50], [100, i * 50]], "rgba(200,210,255,.25)", 1.5); }
        glowOn(g, SKY, 10); g.strokeStyle = SKY; g.lineWidth = 3.5; g.beginPath(); g.rect(-100, -100, 200, 200); g.stroke(); glowOff(g);
        for (let i = -1; i <= 1; i += 2) for (let k = -1; k <= 1; k += 2) { const x = i * 25, y = k * 25; arrow(g, x - 10, y, x + 10, y, "rgba(255,154,107,.7)", 2, 7); arrow(g, x + 10, y + 8, x - 10, y + 8, "rgba(255,154,107,.4)", 2, 7); }
        glowOn(g, "#ff9a6b", 10);
        for (let t = -75; t <= 75; t += 50) { arrow(g, 100, t, 150, t, "#ff9a6b", 3, 11); arrow(g, -100, t, -150, t, "#ff9a6b", 3, 11); arrow(g, t, -100, t, -150, "#ff9a6b", 3, 11); arrow(g, t, 100, t, 150, "#ff9a6b", 3, 11); }
        glowOff(g);
        label(g, "∇·F", 0, 4, GOLD, "italic 700 30px serif");
      } },
    { n: "스토크스 정리", f: "∮ F·dr = ∬ (∇×F)·n dS", d: "테두리를 따라 도는 양은 곡면 위 작은 고리들의 순환을 모두 더한 것과 같다. 이웃한 고리의 맞닿은 변은 서로 반대로 돌아 지워진다.",
      a(g) {
        const cell = (x, y, s, col) => { g.strokeStyle = col; g.lineWidth = 2; g.beginPath(); g.arc(x, y, s, -2.4, 2.4); g.stroke(); const a = 2.4; arrow(g, x + s * Math.cos(a - 0.3), y + s * Math.sin(a - 0.3), x + s * Math.cos(a), y + s * Math.sin(a), col, 2, 7); };
        for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) cell(i * 62, k * 52, 20, "rgba(185,140,255,.7)");
        glowOn(g, MINT, 12); g.strokeStyle = MINT; g.lineWidth = 3.5; g.beginPath(); g.ellipse(0, 0, 118, 96, 0, 0, TAU); g.stroke(); glowOff(g);
        arrow(g, 118 * Math.cos(-0.5), 96 * Math.sin(-0.5), 118 * Math.cos(-0.25), 96 * Math.sin(-0.25), MINT, 3.5, 13);
        glowOn(g, "#c9a2ff", 10); arrow(g, 150, 60, 150, -40, "#d7b8ff", 4, 13); glowOff(g);
        label(g, "∇×F", 150, 82, "#d7b8ff", "italic 700 26px serif"); label(g, "∂S", -132, -96, MINT, "italic 700 26px serif");
      } },
  ],
  prob: [
    { n: "파스칼 삼각형과 이항분포", f: "P(X = k) = ₙCₖ p^{k} (1 − p)^{n−k}", d: "위의 두 수를 더해 아래 수를 만든다. n 번째 줄의 수는 골턴 보드에서 공이 각 칸에 이르는 길의 수이고, 전체로 나누면 그 칸에 떨어질 확률이 된다.",
      a(g) {
        for (let r = 0; r < 7; r++) { let c = 1; for (let k = 0; k <= r; k++) { const x = (k - r / 2) * 64, y = -140 + r * 46; g.strokeStyle = "rgba(255,159,122,.35)"; g.lineWidth = 1.5; if (r < 6) { poly(g, [[x, y + 14], [x - 32, y + 32]]); g.stroke(); poly(g, [[x, y + 14], [x + 32, y + 32]]); g.stroke(); }
          label(g, String(c), x, y, r === 6 ? GOLD : INK, "700 30px serif"); c = (c * (r - k)) / (k + 1); } }
      } },
    { n: "정규분포", f: "68% · 95% · 99.7%", d: "평균 둘레에 좌우 대칭으로 모이는 종 모양 분포. 평균에서 표준편차의 1배, 2배, 3배 안에 전체의 약 68%, 95%, 99.7% 가 들어간다. 키, 측정 오차, 시험 점수에서 볼 수 있다.",
      a(g) {
        const f = (x) => 130 - 250 * Math.exp(-(x * x) / (2 * 62 * 62));
        const fill = (a, b, col) => { g.beginPath(); g.moveTo(a, 130); for (let x = a; x <= b; x += 3) g.lineTo(x, f(x)); g.lineTo(b, 130); g.closePath(); g.fillStyle = col; g.fill(); };
        fill(-186, 186, "rgba(201,176,255,.25)"); fill(-124, 124, "rgba(143,208,255,.3)"); fill(-62, 62, "rgba(255,159,122,.45)");
        glowOn(g, "#fff", 10); mCurve(g, (x) => [x, f(x)], -235, 235, "#fff", 3.5); glowOff(g);
        arrow(g, -240, 130, 240, 130, DIM, 2, 10);
        for (let k = -3; k <= 3; k++) { mLine(g, [[k * 62, 124], [k * 62, 136]], "#fff", 2); label(g, k === 0 ? "m" : (k > 0 ? "+" : "−") + Math.abs(k) + "σ", k * 62, 156, DIM, "600 20px serif"); }
        label(g, "68%", 0, 60, "#fff", "700 30px serif");
      } },
    { n: "몬티 홀 문제", f: "바꾸면 2/3, 지키면 1/3", d: "문 셋 가운데 하나를 고르면, 답을 아는 사회자가 남은 문 가운데 염소 문을 연다. 처음 고른 문이 맞을 확률은 1/3 그대로이므로, 남은 한 문이 나머지 2/3 을 모두 가져간다.",
      a(g) {
        const cols = [SKY, PINK, MINT];
        for (let i = 0; i < 3; i++) { const x = -150 + i * 150; g.fillStyle = "#2b2f47"; g.fillRect(x - 52, -120, 104, 210);
          if (i === 2) { g.fillStyle = "#0f1119"; g.fillRect(x - 44, -112, 88, 196); g.fillStyle = "#f1ede2"; g.fillRect(x - 28, 26, 46, 26); g.fillRect(x + 10, 6, 18, 24); g.fillStyle = "#8a7a66"; g.fillRect(x - 24, 52, 6, 28); g.fillRect(x + 8, 52, 6, 28); }
          else { g.fillStyle = cols[i]; g.fillRect(x - 44, -112, 88, 196); disc(g, x + 30, -10, 6, GOLD); } }
        label(g, "1/3", -150, -20, "#10121c", "700 40px serif"); label(g, "2/3", 0, -20, "#10121c", "700 40px serif"); label(g, "염소", 150, 112, DIM, KO(20));
        label(g, "처음 고른 문", -150, 112, DIM, KO(20)); label(g, "바꿀 문", 0, 112, GOLD, KO(20, 700));
      } },
    { n: "생일 문제", f: "23명이면 50.7%", d: "한 반에 생일이 같은 두 사람이 있을 확률은 23명에서 절반을 넘고 57명이면 99%가 된다. 견주는 것은 사람이 아니라 쌍이다. 23명이면 쌍이 253개나 된다.",
      a(g) {
        const P = (n) => { let q = 1; for (let k = 0; k < n; k++) q *= (365 - k) / 365; return 1 - q; };
        arrow(g, -220, 120, 232, 120, DIM, 2, 10); arrow(g, -220, 120, -220, -150, DIM, 2, 10);
        const X = (n) => -220 + n * 6.2, Y = (p) => 120 - p * 240;
        mLine(g, [[-220, Y(0.5)], [225, Y(0.5)]], "rgba(255,255,255,.3)", 1.5); label(g, "50%", -246, Y(0.5), DIM, "600 18px serif"); label(g, "100%", -250, Y(1), DIM, "600 18px serif");
        glowOn(g, GOLD, 10); mCurve(g, (n) => [X(n), Y(P(n))], 0, 70, GOLD, 4); glowOff(g);
        mLine(g, [[X(23), 120], [X(23), Y(P(23))]], PINK, 2.5); disc(g, X(23), Y(P(23)), 7, PINK); label(g, "23명", X(23), 142, PINK, KO(20, 700));
        label(g, "학생 수", 190, 144, DIM, KO(18));
      } },
    { n: "무작위 걷기", f: "거리 ≈ √n", d: "아무 방향으로나 n 걸음을 걸으면 출발점에서 평균 √n 걸음쯤 떨어진다. 직선과 평면에서는 언젠가 반드시 출발점에 돌아오지만 공간에서는 돌아올 확률이 34%뿐이다(포여, 1921).",
      a(g) {
        let sd = 5; const rnd = () => { sd = (sd * 16807) % 2147483647; return sd / 2147483647; };
        for (const [col, lw] of [[SKY, 1.6], [MINT, 1.6], [PINK, 1.6], [GOLD, 3.2]]) { let x = 0, y = 0; const pts = [[0, 0]]; for (let i = 0; i < 260; i++) { const d = Math.floor(rnd() * 4); x += [9, -9, 0, 0][d]; y += [0, 0, 9, -9][d]; if (Math.abs(x) > 232 || Math.abs(y) > 150) break; pts.push([x, y]); } mLine(g, pts, col, lw); disc(g, x, y, 5, col); }
        g.setLineDash([6, 7]); g.strokeStyle = "rgba(255,255,255,.5)"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 9 * Math.sqrt(260), 0, Math.PI * 2); g.stroke(); g.setLineDash([]);
        disc(g, 0, 0, 8, "#fff"); label(g, "√n", 9 * Math.sqrt(260) * 0.72 + 16, -9 * Math.sqrt(260) * 0.72 - 6, "#fff", "700 26px serif");
      } },
    { n: "중심극한정리", f: "합의 표준편차 = √n · σ", d: "어떤 분포에서 뽑든, 여러 개를 더한 합은 개수가 늘수록 정규분포에 가까워진다. 주사위 한 개는 고른 분포이지만 두 개의 합은 세모꼴, 여러 개의 합은 종 모양이 된다.",
      a(g) {
        const draw = (cx, vals, t) => { const mx = Math.max(...vals), w = 124 / vals.length; vals.forEach((v, i) => { g.fillStyle = SKY; g.fillRect(cx - 62 + i * w + 1, 96 - (v / mx) * 170, w - 2, (v / mx) * 170); }); label(g, t, cx, 128, DIM, KO(20)); };
        draw(-158, [1, 1, 1, 1, 1, 1], "1개"); draw(0, [1, 2, 3, 4, 5, 6, 5, 4, 3, 2, 1], "2개");
        const v = []; for (let i = 0; i < 21; i++) { const z = (i - 10) / 3.4; v.push(Math.exp(-z * z / 2)); } draw(158, v, "여러 개");
        glowOn(g, GOLD, 10); mCurve(g, (x) => [158 + x, 96 - 170 * Math.exp(-((x / 62 * 10 / 3.4) ** 2) / 2)], -62, 62, GOLD, 3.5); glowOff(g);
        arrow(g, -86, 20, -70, 20, "#fff", 2.5, 9); arrow(g, 72, 20, 88, 20, "#fff", 2.5, 9);
      } },
  ],
  chaos: [
    { n: "나비 효과", f: "x′ = σ(y − x),  y′ = x(ρ − z) − y,  z′ = xy − βz", d: "처음 상태의 아주 작은 차이가 시간이 지나면 전혀 다른 결과로 자란다. 1963년 기상학자 로렌츠가 날씨 모형에서 발견했다.",
      a(g) {
        let x = 0.1, y = 0, z = 0; const dt = 0.006, pts = [];
        for (let i = 0; i < 5200; i++) { const dx = 10 * (y - x), dy = x * (28 - z) - y, dz = x * y - 8 / 3 * z; x += dx * dt; y += dy * dt; z += dz * dt; if (i > 200) pts.push([x * 9.5, -(z - 25) * 6]); }
        g.globalAlpha = 0.9; for (let i = 0; i < pts.length - 1; i += 1) { g.strokeStyle = `hsl(${320 + (i / pts.length) * 80},90%,72%)`; g.lineWidth = 1.5; g.beginPath(); g.moveTo(...pts[i]); g.lineTo(...pts[i + 1]); g.stroke(); }
        g.globalAlpha = 1;
      } },
    { n: "로지스틱 사상", f: "x_{n+1} = r x_{n} (1 − x_{n})", d: "식은 이렇게 단순한데, r 를 키우면 값이 2개, 4개, 8개로 갈라지다가 마침내 혼돈에 빠진다. 혼돈 속에도 질서의 창이 다시 열린다.",
      a(g) {
        arrow(g, -235, 145, 235, 145, DIM, 2, 10);
        g.fillStyle = "rgba(255,160,205,.6)";
        for (let c = 0; c < 460; c++) {
          const r = 2.7 + (1.3 * c) / 460; let x = 0.5;
          for (let i = 0; i < 260; i++) { x = r * x * (1 - x); if (i > 140) g.fillRect(-230 + c, 140 - x * 280, 1.1, 1.1); }
        }
        label(g, "r", 222, 128); label(g, "3", -230 + 0.3 / 1.3 * 460, 162, INK, "600 20px serif"); label(g, "3.57", -230 + 0.87 / 1.3 * 460, 162, INK, "600 20px serif"); label(g, "4", 228, 162, INK, "600 20px serif");
      } },
    { n: "파이겐바움 상수", f: "δ = 4.66920 16091…", d: "갈라지는 간격은 매번 약 4.669분의 1로 줄어든다. 놀랍게도 전혀 다른 식에서도 똑같은 수가 나온다. 혼돈으로 가는 길의 보편 상수이다.",
      a(g) {
        const br = (x, y, w, h, d) => { if (d > 5) return; mLine(g, [[x, y], [x + w, y]], d ? [SKY, MINT, GOLD, PINK, LILAC][d - 1] : "#fff", Math.max(1.5, 4 - d * 0.6));
          for (const s of [-1, 1]) { const y2 = y + s * h; mLine(g, [[x + w, y], [x + w, y2]], DIM, 1.5); br(x + w, y2, w / 2.2, h / 2.3, d + 1); } };
        br(-225, -10, 180, 74, 0);
        const xs = [-45, -45 + 180 / 2.2, -45 + 180 / 2.2 + 180 / 4.84];
        for (const q of xs) { g.setLineDash([4, 5]); mLine(g, [[q, -150], [q, 158]], DIM, 1.2); g.setLineDash([]); }
        mLine(g, [[xs[0], 158], [xs[1], 158]], GOLD, 4); mLine(g, [[xs[1], 158], [xs[2], 158]], PINK, 4);
        label(g, "긴 간격 ÷ 짧은 간격 → δ", -105, -150, DIM, KO(20, 400));
      } },
    { n: "이중 진자", f: "정해진 법칙, 예측할 수 없는 미래", d: "진자 끝에 진자를 하나 더 달았을 뿐인데 움직임이 혼돈이 된다. 운동 방정식은 정확히 알지만 처음 각도를 조금만 바꿔도 궤적이 완전히 달라진다.",
      a(g) {
        const sim = (a0, col, al) => {
          let a = a0, b = 2.6, wa = 0, wb = 0; const G = 9.8, dt = 0.004, L = 62, pts = [];
          for (let i = 0; i < 4200; i++) {
            const d = a - b, den = 3 - Math.cos(2 * d);
            const aa = (-3 * G * Math.sin(a) - G * Math.sin(a - 2 * b) - 2 * Math.sin(d) * (wb * wb + wa * wa * Math.cos(d))) / den;
            const ab = (2 * Math.sin(d) * (2 * wa * wa + 2 * G * Math.cos(a) + wb * wb * Math.cos(d))) / den;
            wa += aa * dt; wb += ab * dt; a += wa * dt; b += wb * dt;
            pts.push([L * (Math.sin(a) + Math.sin(b)), -20 + L * (Math.cos(a) + Math.cos(b)), a, b]);
          }
          g.globalAlpha = al; mLine(g, pts, col, 1.6); g.globalAlpha = 1; return pts[pts.length - 1];
        };
        sim(2.201, SKY, 0.55); const e = sim(2.2, PINK, 0.8), L = 62;
        const j = [L * Math.sin(e[2]), -20 + L * Math.cos(e[2])];
        mLine(g, [[0, -20], j, [e[0], e[1]]], "#fff", 4); disc(g, 0, -20, 6, "#fff"); ball(g, ...j, 11, "#ffd76a"); ball(g, e[0], e[1], 11, "#ff8fb8");
        label(g, "처음 각도 차이 0.001", 120, -140, DIM, KO(19, 400));
      } },
    { n: "보이드의 세 규칙", f: "분리 · 정렬 · 응집", d: "너무 가까우면 떨어지고, 이웃과 방향을 맞추고, 무리 한가운데로 모인다. 대장이 없어도 이 세 규칙만으로 새 떼의 군무가 나타난다.",
      a(g) {
        const bd = (x, y, a, col, s = 1) => { g.save(); g.translate(x, y); g.rotate(a); poly(g, [[16 * s, 0], [-10 * s, 8 * s], [-5 * s, 0], [-10 * s, -8 * s]], true); g.fillStyle = col; g.fill(); g.restore(); };
        const r = aRng(7);
        for (let i = 0; i < 46; i++) { const t = r() * TAU, q = Math.sqrt(r()); bd(-10 + Math.cos(t) * q * 215, -40 + Math.sin(t) * q * 85, -0.25 + (r() - 0.5) * 0.5 + Math.cos(t) * 0.15, `hsl(${200 + r() * 140},85%,75%)`, 0.75 + r() * 0.4); }
        const cs = [-150, 0, 150], nm = ["분리", "정렬", "응집"], cl = [PINK, SKY, GOLD];
        cs.forEach((x, i) => {
          const y = 105; label(g, nm[i], x, y + 42, cl[i], KO(22, 700));
          if (i === 0) { bd(x - 14, y, Math.PI, cl[i]); bd(x + 14, y, 0, cl[i]); }
          if (i === 1) { bd(x - 22, y - 8, -0.5, cl[i]); bd(x + 4, y + 2, -0.5, cl[i]); bd(x + 30, y - 10, -0.5, cl[i]); }
          if (i === 2) { bd(x - 30, y, 0, cl[i]); bd(x + 30, y, Math.PI, cl[i]); disc(g, x, y, 4, "#fff"); }
        });
      } },
    { n: "에르고드성", f: "시간 평균 = 공간 평균", d: "한 입자를 아주 오래 따라가며 낸 평균이, 한순간에 전체를 둘러보고 낸 평균과 같아지는 성질이다. 통계역학과 확률론의 바탕이 된다.",
      a(g) {
        g.strokeStyle = SKY; g.lineWidth = 3; g.strokeRect(-200, -140, 400, 280);
        let x = -150, y = -20, vx = 1, vy = 0.6180339; const pts = [];
        for (let i = 0; i < 5200; i++) { x += vx * 2.2; y += vy * 2.2; if (x < -196 || x > 196) vx = -vx; if (y < -136 || y > 136) vy = -vy; pts.push([x, y]); }
        g.globalAlpha = 0.55; mLine(g, pts, GOLD, 1.2); g.globalAlpha = 1;
        glowOn(g, "#fff", 14); disc(g, x, y, 8, "#fff"); glowOff(g);
      } },
  ],
  fractal: [
    { n: "만델브로 집합", f: "z_{n+1} = z_{n}² + c", d: "0 에서 시작해 이 계산을 되풀이해도 멀리 달아나지 않는 복소수 c 를 모은 것이다. 경계는 아무리 확대해도 새로운 무늬가 끝없이 나온다.",
      a(g) {
        const w = 368, h = 264, cv = document.createElement("canvas"); cv.width = w; cv.height = h;
        const c2 = cv.getContext("2d"), im = c2.createImageData(w, h);
        for (let py = 0; py < h; py++) for (let px = 0; px < w; px++) {
          const cr = -2.25 + (px / w) * 3.2, ci = -1.15 + (py / h) * 2.3; let zr = 0, zi = 0, k = 0;
          while (k < 90 && zr * zr + zi * zi < 16) { const t = zr * zr - zi * zi + cr; zi = 2 * zr * zi + ci; zr = t; k++; }
          const o = (py * w + px) * 4;
          if (k === 90) { im.data[o] = 12; im.data[o + 1] = 14; im.data[o + 2] = 34; }
          else { const s = (k + 1 - Math.log2(Math.log(Math.sqrt(zr * zr + zi * zi)))) / 26; im.data[o] = 30 + 225 * Math.min(1, s * 0.9) ** 1.2; im.data[o + 1] = 40 + 190 * Math.min(1, s) ** 0.8; im.data[o + 2] = 90 + 150 * Math.min(1, s * 1.6) ** 0.5; }
          im.data[o + 3] = 255;
        }
        c2.putImageData(im, 0, 0); g.imageSmoothingQuality = "high"; g.save(); rrect(g, -240, -172, 480, 344, 18); g.clip(); g.drawImage(cv, -240, -172, 480, 344); g.restore();
      } },
    { n: "코흐 눈송이", f: "차원 = log 4 / log 3 ≈ 1.26", d: "변마다 가운데 3분의 1 에 작은 정삼각형을 끝없이 붙인다. 둘레는 무한히 길어지는데 넓이는 처음 삼각형의 1.6배에서 멈춘다.",
      a(g) {
        const seg = (a, b, d, out) => { if (!d) { out.push(b); return; }
          const dx = (b[0] - a[0]) / 3, dy = (b[1] - a[1]) / 3, p = [a[0] + dx, a[1] + dy], q = [a[0] + 2 * dx, a[1] + 2 * dy];
          const m = [p[0] + dx * 0.5 + dy * 0.866, p[1] + dy * 0.5 - dx * 0.866];
          seg(a, p, d - 1, out); seg(p, m, d - 1, out); seg(m, q, d - 1, out); seg(q, b, d - 1, out); };
        const R = 185, T = [0, 1, 2].map((i) => [R * Math.cos(-Math.PI / 2 + i * TAU / 3), 45 + R * Math.sin(-Math.PI / 2 + i * TAU / 3)]);
        const out = [T[0]]; seg(T[0], T[1], 4, out); seg(T[1], T[2], 4, out); seg(T[2], T[0], 4, out);
        poly(g, out, true); g.fillStyle = "rgba(139,232,176,.16)"; g.fill(); glowOn(g, MINT, 12); mLine(g, out, MINT, 2.2, true); glowOff(g);
      } },
    { n: "시에르핀스키 삼각형", f: "차원 = log 3 / log 2 ≈ 1.58", d: "삼각형의 가운데를 덜어 내고, 남은 세 삼각형에서 또 가운데를 덜어 낸다. 끝없이 하면 넓이는 0 이 되지만 무늬는 남는다.",
      a(g) {
        const tri = (a, b, c, d) => { if (!d) { poly(g, [a, b, c], true); g.fill(); return; }
          const m = (p, q) => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; tri(a, m(a, b), m(a, c), d - 1); tri(m(a, b), b, m(b, c), d - 1); tri(m(a, c), m(b, c), c, d - 1); };
        const gr = g.createLinearGradient(-180, 150, 180, -160); gr.addColorStop(0, SKY); gr.addColorStop(0.5, MINT); gr.addColorStop(1, GOLD); g.fillStyle = gr;
        tri([0, -165], [190, 160], [-190, 160], 6);
      } },
    { n: "멩거 스펀지", f: "차원 = log 20 / log 3 ≈ 2.73", d: "정육면체를 27개로 나누어 가운데 7개를 빼고, 남은 20개마다 같은 일을 되풀이한다. 부피는 0 으로, 겉넓이는 무한대로 간다.",
      a(g) {
        const N = 27, s = 120 / N * 1.0, hole = (i, j) => { for (; i || j; i = (i / 3) | 0, j = (j / 3) | 0) if (i % 3 === 1 && j % 3 === 1) return true; return false; };
        const face = (o, u, v, col) => { for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) { if (hole(i, j)) continue;
          poly(g, [[o[0] + u[0] * i + v[0] * j, o[1] + u[1] * i + v[1] * j], [o[0] + u[0] * (i + 1) + v[0] * j, o[1] + u[1] * (i + 1) + v[1] * j], [o[0] + u[0] * (i + 1) + v[0] * (j + 1), o[1] + u[1] * (i + 1) + v[1] * (j + 1)], [o[0] + u[0] * i + v[0] * (j + 1), o[1] + u[1] * i + v[1] * (j + 1)]], true); g.fillStyle = col; g.fill(); } };
        const a = 5.6, ux = [a * 0.92, a * 0.42], uy = [-a * 0.92, a * 0.42], uz = [0, a * 1.02];
        const top = [0, -168];
        face(top, ux, uy, "#a9f0c6");
        face([top[0] + uy[0] * N, top[1] + uy[1] * N], ux, uz, "#55b98a");
        face([top[0] + ux[0] * N + uy[0] * N, top[1] + ux[1] * N + uy[1] * N], [-uy[0], -uy[1]], uz, "#2f7f66");
      } },
  ],
  topo: [
    { n: "뫼비우스 띠", f: "면도 하나, 모서리도 하나", d: "종이 띠를 한 번 꼬아서 붙이면 안쪽과 바깥쪽의 구분이 사라진다. 한가운데를 따라 가위로 자르면 둘로 나뉘지 않고 긴 고리 하나가 된다.",
      a(g) {
        const P = (u, v) => { const R = 135, w = 52, x = (R + v * w * Math.cos(u / 2)) * Math.cos(u), y = (R + v * w * Math.cos(u / 2)) * Math.sin(u), z = v * w * Math.sin(u / 2); return [x * 1.25, y * 0.5 - z * 0.95 + 5]; };
        for (let i = 0; i < 120; i++) { const u0 = (i / 120) * TAU, u1 = ((i + 1) / 120) * TAU;
          poly(g, [P(u0, -1), P(u1, -1), P(u1, 1), P(u0, 1)], true); g.fillStyle = `hsla(${255 + 70 * Math.sin(u0 / 2)},80%,${58 + 16 * Math.cos(u0)}%,.5)`; g.fill(); }
        mCurve(g, (u) => P(u, 1), 0, TAU, "#fff", 2.5, 240); mCurve(g, (u) => P(u, -1), 0, TAU, "#fff", 2.5, 240);
        g.setLineDash([7, 7]); mCurve(g, (u) => P(u, 0), 0, TAU, GOLD, 2, 240); g.setLineDash([]);
      } },
    { n: "사원수", f: "i² = j² = k² = ijk = −1", d: "1843년 해밀턴이 다리를 건너다 떠올린, 네 성분으로 된 수이다. 곱하는 순서를 바꾸면 값이 달라진다. 3차원 회전을 계산할 때 게임과 우주선에서 쓰인다.",
      a(g) {
        const O = [0, 30]; arrow(g, ...O, 170, 80, PINK, 3.5); arrow(g, ...O, -160, 95, MINT, 3.5); arrow(g, ...O, 0, -150, SKY, 3.5);
        label(g, "i", 188, 88, PINK, "italic 700 34px serif"); label(g, "j", -178, 104, MINT, "italic 700 34px serif"); label(g, "k", 0, -168, SKY, "italic 700 34px serif");
        g.strokeStyle = GOLD; g.lineWidth = 3; glowOn(g, GOLD, 10); g.beginPath(); g.ellipse(0, -75, 62, 20, 0, 0.5, TAU - 0.35); g.stroke(); glowOff(g);
        const e = [62 * Math.cos(-0.35), -75 + 20 * Math.sin(-0.35)]; poly(g, [[e[0] + 4, e[1] + 14], [e[0] - 13, e[1] - 4], [e[0] + 10, e[1] - 8]], true); g.fillStyle = GOLD; g.fill();
        label(g, "ij = k,  ji = −k", 140, -128, DIM, "italic 600 24px serif");
      } },
    { n: "4차원 초입방체", f: "꼭짓점 16 · 모서리 32 · 면 24 · 방 8", d: "점을 밀면 선분, 선분을 밀면 정사각형, 정사각형을 밀면 정육면체가 된다. 정육면체를 네 번째 방향으로 한 번 더 밀면 초입방체가 된다.",
      a(g) {
        const pr = (x, y, z, s) => [(x + y * 0.42) * s, (-z + y * 0.3) * s + 6];
        const V = (i) => pr(i & 1 ? 1 : -1, i & 2 ? 1 : -1, i & 4 ? 1 : -1, i & 8 ? 52 : 118);
        for (let i = 0; i < 16; i++) for (const b of [1, 2, 4, 8]) if (!(i & b)) mLine(g, [V(i), V(i | b)], b === 8 ? GOLD : i & 8 ? PINK : LILAC, b === 8 ? 1.8 : 3);
        for (let i = 0; i < 16; i++) disc(g, ...V(i), 5, "#fff");
      } },
    { n: "호프 올뭉치", f: "S³ → S²", d: "4차원 속에 있는 3차원 구는 서로 고리처럼 걸린 원들로 빈틈없이 채울 수 있다. 어느 두 원을 골라도 꼭 한 번씩 걸려 있다.",
      a(g) {
        for (let k = 0; k < 14; k++) { const a = (k / 14) * TAU;
          g.save(); g.translate(Math.cos(a) * 62, Math.sin(a) * 62); g.rotate(a + Math.PI / 2 + 0.5);
          g.strokeStyle = `hsl(${(k / 14) * 360},85%,72%)`; g.lineWidth = 3; glowOn(g, g.strokeStyle, 8); g.beginPath(); g.ellipse(0, 0, 100, 44, 0, 0, TAU); g.stroke(); glowOff(g); g.restore(); }
      } },
    { n: "매듭", f: "원 ≠ 세잎매듭", d: "끈의 양 끝을 이어 붙인 고리를 매듭이라 한다. 세잎매듭은 끊지 않고는 아무리 움직여도 풀 수 없다. 교차점 3개로 그릴 수 있는 가장 단순한 매듭이다.",
      a(g) {
        glowOn(g, SKY, 10); g.strokeStyle = SKY; g.lineWidth = 13; g.beginPath(); g.arc(-158, 0, 58, 0, TAU); g.stroke(); glowOff(g);
        label(g, "≠", -62, 0, "#fff", "700 60px serif");
        const N = 300, P = (t) => [92 + (Math.sin(t) + 2 * Math.sin(2 * t)) * 44, (Math.cos(t) - 2 * Math.cos(2 * t)) * 44 - 10, -Math.sin(3 * t)];
        const seg = []; for (let i = 0; i < N; i++) { const p = P((i / N) * TAU), q = P(((i + 1.25) / N) * TAU); seg.push([p, q, p[2] + q[2]]); }
        seg.sort((p, q) => p[2] - q[2]); g.lineCap = "butt";
        for (const [p, q] of seg) { g.strokeStyle = "#0b0d1c"; g.lineWidth = 27; poly(g, [p, q]); g.stroke(); g.strokeStyle = GOLD; g.lineWidth = 13; poly(g, [p, q]); g.stroke(); }
      } },
    { n: "클라인 병", f: "안과 밖이 없는 닫힌 곡면", d: "정사각형의 마주 보는 변을 한 쌍은 같은 방향으로, 한 쌍은 반대 방향으로 붙이면 된다. 3차원에서는 제 몸을 뚫고 지나가야 하지만 4차원에서는 뚫지 않고 만들 수 있다.",
      a(g) {
        const sq = (cx, flip, name) => { const h = 78; g.fillStyle = "rgba(201,176,255,.14)"; g.fillRect(cx - h, -h - 12, 2 * h, 2 * h);
          arrow(g, cx - h, -h - 12, cx + h, -h - 12, GOLD, 4, 14); arrow(g, flip ? cx + h : cx - h, h - 12, flip ? cx - h : cx + h, h - 12, GOLD, 4, 14);
          arrow(g, cx - h, h - 12, cx - h, -h - 12, SKY, 4, 14); arrow(g, cx + h, h - 12, cx + h, -h - 12, SKY, 4, 14);
          label(g, name, cx, 108, "#fff", KO(26, 700)); };
        sq(-128, false, "도넛(토러스)"); sq(128, true, "클라인 병");
      } },
    { n: "4차원 정다포체", f: "3차원 5개 · 4차원 6개 · 5차원부터 3개", d: "정다면체처럼 똑같은 방이 고르게 모여 만든 4차원 도형. 정이십사포체는 정팔면체 24개로 이루어지며 다른 어느 차원에도 닮은 도형이 없다.",
      a(g) {
        const V = []; for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) for (const p of [-1, 1]) for (const q of [-1, 1]) { const v = [0, 0, 0, 0]; v[i] = p; v[j] = q; V.push(v); }
        const pr = (v) => { const k = 1 / (2.3 - v[3] * 0.62 - v[2] * 0.2); return [(v[0] * 0.92 + v[2] * 0.4 + v[1] * 0.18) * 290 * k, (v[1] * 0.9 - v[2] * 0.33 - v[0] * 0.16) * 290 * k, v[3]]; };
        const Q = V.map(pr);
        for (let i = 0; i < 24; i++) for (let j = i + 1; j < 24; j++) { let d = 0; for (let k = 0; k < 4; k++) d += (V[i][k] - V[j][k]) ** 2; if (Math.abs(d - 2) < 0.01) { const w = (V[i][3] + V[j][3]) / 2; mLine(g, [Q[i], Q[j]], w > 0.2 ? GOLD : w < -0.2 ? SKY : LILAC, w > 0.2 ? 2.8 : 1.8); } }
        for (const q of Q) disc(g, q[0], q[1], 3.5 + (q[2] + 1) * 1.8, "#fff");
      } },
    { n: "오일러 표수", f: "V − E + F = 2 − 2g", d: "곡면을 다각형으로 나누어 꼭짓점, 모서리, 면을 세면 V − E + F 는 나누는 방법과 상관없이 구멍의 수 g 로만 정해진다. 그래서 손잡이 달린 컵과 도넛은 같은 곡면이다.",
      a(g) {
        const body = (cx, rx, col, holes) => { g.beginPath(); g.ellipse(cx, -18, rx, 62, 0, 0, TAU); g.fillStyle = col.replace("1)", ".18)"); g.fill(); glowOn(g, col, 10); g.strokeStyle = col; g.lineWidth = 3.5; g.stroke(); glowOff(g);
          for (const hx of holes) { g.beginPath(); g.ellipse(cx + hx, -14, 21, 9, 0, 0.15, Math.PI - 0.15); g.stroke(); g.beginPath(); g.ellipse(cx + hx, -6, 15, 7, 0, Math.PI + 0.3, TAU - 0.3); g.stroke(); } };
        body(-170, 56, "rgba(143,208,255,1)", []); g.beginPath(); g.ellipse(-170, -18, 56, 17, 0, 0, Math.PI); g.lineWidth = 1.5; g.strokeStyle = DIM; g.stroke();
        body(-22, 72, "rgba(255,226,138,1)", [0]); body(156, 84, "rgba(255,143,184,1)", [-36, 36]);
        label(g, "g = 0", -170, 76, DIM, "italic 600 24px serif"); label(g, "g = 1", -22, 76, DIM, "italic 600 24px serif"); label(g, "g = 2", 156, 76, DIM, "italic 600 24px serif");
        label(g, "2", -170, 122, SKY, "700 40px serif"); label(g, "0", -22, 122, GOLD, "700 40px serif"); label(g, "−2", 156, 122, PINK, "700 40px serif");
      } },
  ],
  num: [
    { n: "복소평면과 오일러 공식", f: "e^{iθ} = cos θ + i sin θ", d: "복소수 a + bi 를 평면의 점 (a, b) 로 본다. 크기가 1 이고 편각이 θ 인 수가 e^(iθ) 이다. 복소수를 곱하면 크기는 곱해지고 편각은 더해진다. θ = π 를 넣으면 e^(iπ) + 1 = 0 이 된다.",
      a(g) {
        const R = 112; arrow(g, -210, 0, 215, 0, DIM, 2, 10); arrow(g, 0, 150, 0, -155, DIM, 2, 10); label(g, "실수", 196, 22, DIM, KO(18)); label(g, "허수", 30, -146, DIM, KO(18));
        g.strokeStyle = "rgba(255,255,255,.55)"; g.lineWidth = 2.5; g.beginPath(); g.arc(0, 0, R, 0, Math.PI * 2); g.stroke();
        const th = 0.95, x = R * Math.cos(th), y = -R * Math.sin(th);
        mLine(g, [[x, 0], [x, y]], PINK, 2.5); mLine(g, [[0, 0], [x, 0]], SKY, 4); glowOn(g, GOLD, 10); mLine(g, [[0, 0], [x, y]], GOLD, 4); disc(g, x, y, 8, GOLD); glowOff(g);
        g.strokeStyle = "#fff"; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 30, -th, 0); g.stroke(); label(g, "θ", 42, -18, "#fff", "italic 700 22px serif");
        label(g, "cos θ", x / 2, 20, SKY, "italic 700 20px serif"); label(g, "sin θ", x + 38, y / 2, PINK, "italic 700 20px serif"); label(g, "e^{iθ}".replace("^{iθ}", "ⁱᶿ"), x + 26, y - 16, GOLD, "italic 700 28px serif");
        disc(g, -R, 0, 6, MINT); label(g, "−1", -R - 22, -18, MINT, "700 22px serif"); disc(g, R, 0, 5, "#fff"); label(g, "1", R + 14, -16, "#fff", "700 22px serif"); label(g, "i", 14, -R - 14, "#fff", "italic 700 22px serif");
      } },
    { n: "입체 사영과 리만 구면", f: "∞ 도 하나의 점", d: "평면 위에 공을 놓고 북극과 평면의 점을 직선으로 이으면 공과 한 점에서 만난다. 평면의 모든 점이 공 위의 점과 짝이 되고, 남는 북극 하나가 무한대가 된다. 원과 직선은 모두 공 위의 원이 된다.",
      a(g) {
        const R = 92, cy = -34, by = cy + R;
        g.fillStyle = "rgba(143,208,255,.1)"; g.beginPath(); g.moveTo(-235, by + 46); g.lineTo(-150, by - 22); g.lineTo(235, by - 22); g.lineTo(190, by + 46); g.closePath(); g.fill(); g.strokeStyle = "rgba(143,208,255,.5)"; g.lineWidth = 1.5; g.stroke();
        g.beginPath(); g.arc(0, cy, R, 0, Math.PI * 2); g.fillStyle = "rgba(40,54,120,.6)"; g.fill(); g.strokeStyle = "#fff"; g.lineWidth = 2.5; g.stroke();
        g.strokeStyle = "rgba(255,255,255,.4)"; g.lineWidth = 1.5; g.beginPath(); g.ellipse(0, cy, R, R * 0.26, 0, 0, Math.PI * 2); g.stroke();
        const N = [0, cy - R]; glowOn(g, GOLD, 10);
        for (const [px, col] of [[-196, PINK], [128, MINT], [216, SKY]]) { const py = by + 10, dx = px - N[0], dy = py - N[1], a = dx * dx + dy * dy, b = 2 * (dx * (N[0]) + dy * (N[1] - cy)), t = -b / a; const sx = N[0] + t * dx, sy = N[1] + t * dy;
          mLine(g, [N, [px, py]], "rgba(255,217,138,.75)", 2); disc(g, px, py, 7, col); disc(g, sx, sy, 6, col); }
        disc(g, N[0], N[1], 7, GOLD); glowOff(g); label(g, "북극 = ∞", 0, cy - R - 24, GOLD, KO(22, 700)); label(g, "평면", -196, by + 68, DIM, KO(18));
      } },
  ],
  art: [
    { n: "황금비", f: "φ = (1 + √5) / 2 = 1.61803…", d: "전체와 긴 부분의 비가 긴 부분과 짧은 부분의 비와 같아지게 나눈 비율이다. 황금 직사각형에서 정사각형을 잘라 내면 다시 황금 직사각형이 남는다.",
      a(g) {
        let w = 440, h = 440 / 1.6180339, x = -220, y = -h / 2;
        g.strokeStyle = DIM; g.lineWidth = 2; g.strokeRect(x, y, w, h);
        glowOn(g, GOLD, 12); g.strokeStyle = GOLD; g.lineWidth = 4; g.beginPath();
        for (let k = 0; k < 9; k++) {
          const d = k % 4;
          if (d === 0) { g.arc(x + h, y + h, h, Math.PI, 1.5 * Math.PI); x += h; w -= h; }
          else if (d === 1) { g.arc(x, y + w, w, 1.5 * Math.PI, TAU); y += w; h -= w; }
          else if (d === 2) { g.arc(x + w - h, y, h, 0, 0.5 * Math.PI); w -= h; }
          else { g.arc(x + w, y + h - w, w, 0.5 * Math.PI, Math.PI); h -= w; }
        }
        g.stroke(); glowOff(g);
        w = 440; h = 440 / 1.6180339; x = -220; y = -h / 2; g.strokeStyle = "rgba(233,237,255,.4)"; g.lineWidth = 1.6;
        for (let k = 0; k < 8; k++) { const d = k % 4;
          if (d === 0) { g.strokeRect(x, y, h, h); x += h; w -= h; } else if (d === 1) { g.strokeRect(x, y, w, w); y += w; h -= w; }
          else if (d === 2) { g.strokeRect(x + w - h, y, h, h); w -= h; } else { g.strokeRect(x, y + h - w, w, w); h -= w; } }
      } },
    { n: "피보나치 수열", f: "1, 1, 2, 3, 5, 8, 13, 21, 34, …", d: "앞의 두 수를 더해 다음 수를 만든다. 해바라기 씨앗은 137.5° 씩 돌며 자리를 잡는데, 그 나선의 수를 세면 이웃한 피보나치 수가 나온다.",
      a(g) {
        for (let n = 1; n < 520; n++) { const r = 6.6 * Math.sqrt(n), a = n * 2.3999632; disc(g, r * Math.cos(a), r * Math.sin(a), 2.2 + r / 62, `hsl(${38 + (n % 21) * 1.2},${70 + (n % 13)}%,${52 + (r / 150) * 22}%)`); }
      } },
    { n: "심장 곡선", f: "r = 1 − sin θ", d: "원이 같은 크기의 다른 원 둘레를 따라 구를 때 원 위의 한 점이 그리는 곡선이다. 컵 속에 비친 빛의 무늬에서도 볼 수 있다.",
      a(g) {
        const P = (t) => { const r = 92 * (1 - Math.sin(t)); return [r * Math.cos(t), -r * Math.sin(t) - 95]; };
        const pts = []; for (let i = 0; i <= 240; i++) pts.push(P((i / 240) * TAU));
        poly(g, pts, true); const gr = g.createRadialGradient(0, 0, 10, 0, 0, 190); gr.addColorStop(0, "rgba(255,143,184,.5)"); gr.addColorStop(1, "rgba(255,143,184,.08)"); g.fillStyle = gr; g.fill();
        glowOn(g, PINK, 14); mLine(g, pts, PINK, 4, true); glowOff(g);
        g.strokeStyle = DIM; g.lineWidth = 2; g.beginPath(); g.arc(0, -95 + 46, 46, 0, TAU); g.stroke(); g.beginPath(); g.arc(0, -95 + 138, 46, 0, TAU); g.stroke(); disc(g, 0, 89, 6, "#fff");
      } },
    { n: "극소곡면", f: "평균곡률 H = 0", d: "철사 틀에 맺힌 비누막처럼, 주어진 테두리 안에서 넓이가 가장 작은 곡면이다. 모든 점에서 말안장처럼 서로 반대쪽으로 똑같이 휘어 있다.",
      a(g) {
        const c = 62, R = (y) => c * Math.cosh(y / c), T = 118;
        for (let i = 0; i <= 10; i++) { const y = -T + (2 * T * i) / 10, r = R(y); g.strokeStyle = i === 0 || i === 10 ? "#fff" : `hsla(${190 + i * 9},85%,74%,.8)`; g.lineWidth = i === 0 || i === 10 ? 4 : 1.8; g.beginPath(); g.ellipse(0, y, r, r * 0.2, 0, 0, TAU); g.stroke(); }
        for (let k = 0; k < 16; k++) { const a = (k / 16) * TAU; mCurve(g, (y) => [R(y) * Math.cos(a), y + R(y) * 0.2 * Math.sin(a)], -T, T, "rgba(160,220,255,.5)", 1.5, 40); }
      } },
    { n: "울람 나선", f: "n² + n + 41", d: "수를 네모나게 감아 적고 소수만 남기면 비스듬한 줄무늬가 나타난다. 줄 하나는 이차식 하나에 해당한다. 오일러의 n² + n + 41 은 n 이 0 부터 39 일 때까지 모두 소수이다.",
      a(g) {
        const st = 11; let x = 0, y = 0, dx = 1, dy = 0, run = 1, done = 0, turns = 0;
        const prime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
        for (let n = 1; n <= 841; n++) {
          if (prime(n)) disc(g, x * st, -y * st, 4, GOLD); else disc(g, x * st, -y * st, 1.2, "rgba(233,237,255,.18)");
          x += dx; y += dy; if (++done === run) { done = 0; [dx, dy] = [-dy, dx]; if (++turns % 2 === 0) run++; }
        }
        disc(g, 0, 0, 5, PINK);
      } },
    { n: "하노이 탑", f: "2^{n} − 1", d: "원판 n 개를 옮기려면 위의 n − 1 개를 옆으로 치우고, 가장 큰 원판을 옮긴 뒤, 치운 것을 다시 올려야 한다. 그래서 한 개 늘 때마다 횟수는 두 배보다 1 많아진다. 64개면 1초에 하나씩 옮겨도 5800억 년이 걸린다.",
      a(g) {
        g.fillStyle = "#8a6a3c"; g.fillRect(-225, 96, 450, 16);
        for (const x of [-150, 0, 150]) { g.fillStyle = "#c9a45c"; g.fillRect(x - 4, -70, 8, 168); }
        const cols = [LILAC, SKY, MINT, GOLD, PINK];
        const dsc = (x, lv, w, c) => { g.fillStyle = c; glowOn(g, c, 8); g.beginPath(); g.roundRect(x - w / 2, 96 - (lv + 1) * 25, w, 22, 9); g.fill(); glowOff(g); };
        dsc(-150, 0, 124, cols[0]); dsc(-150, 1, 100, cols[1]); dsc(-150, 2, 76, cols[2]); dsc(150, 0, 52, cols[3]); dsc(0, 0, 30, cols[4]);
        label(g, "1, 3, 7, 15, 31, 63, …", 0, -120, "#fff", "700 30px serif");
      } },
    { n: "원 위의 원, 에피사이클", f: "z(t) = Σ c_{k} e^{ikt}", d: "원 위에 원을 얹어 각자 다른 빠르기로 돌리면 끝점이 복잡한 곡선을 그린다. 닫힌 곡선이라면 무엇이든 원을 충분히 많이 쓰면 원하는 만큼 가깝게 그릴 수 있다. 큰 원은 대강의 모양을, 작은 원은 세부를 맡는다.",
      a(g) {
        const R = [86, 44, 24, 12], W = [1, -2, 4, -7], ph = [0.4, 1.2, 0.2, 2.1];
        const tip = (t, n = R.length) => { let x = -10, y = 0; for (let k = 0; k < n; k++) { x += R[k] * Math.cos(W[k] * t + ph[k]); y += R[k] * Math.sin(W[k] * t + ph[k]); } return [x, y]; };
        const pts = []; for (let i = 0; i <= 400; i++) pts.push(tip((i / 400) * TAU));
        glowOn(g, GOLD, 12); mLine(g, pts, GOLD, 3.5, true); glowOff(g);
        const t = 1.3; let c = [-10, 0];
        for (let k = 0; k < R.length; k++) { g.strokeStyle = "rgba(143,208,255,.6)"; g.lineWidth = 2; g.beginPath(); g.arc(c[0], c[1], R[k], 0, TAU); g.stroke(); const n = tip(t, k + 1); mLine(g, [c, n], "#e9edff", 2.6); disc(g, ...c, 3.5, "#e9edff"); c = n; }
        disc(g, ...c, 7, PINK);
      } },
    { n: "한붓그리기", f: "홀수점의 개수 = 0 또는 2", d: "모든 선을 한 번씩만 지나 한 번에 그리려면 홀수 개의 선이 모인 점이 없거나 두 개뿐이어야 한다(오일러, 1736). 쾨니히스베르크의 다리 일곱 개는 홀수점이 넷이라 한 번에 건널 수 없다. 초상 선화도 이렇게 한 줄로 이어 그린다.",
      a(g) {
        const A = [-150, -10], B = [0, -105], C = [0, 95], D = [155, -5];
        const arc = (p, q, bend, col) => { const mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2, dx = q[0] - p[0], dy = q[1] - p[1], L = Math.hypot(dx, dy); g.strokeStyle = col; g.lineWidth = 4; g.beginPath(); g.moveTo(...p); g.quadraticCurveTo(mx - (dy / L) * bend, my + (dx / L) * bend, ...q); g.stroke(); };
        glowOn(g, SKY, 8);
        arc(A, B, 34, SKY); arc(A, B, -34, SKY); arc(A, C, 34, SKY); arc(A, C, -34, SKY); arc(A, D, 0, SKY); arc(B, D, 0, SKY); arc(C, D, 0, SKY);
        glowOff(g);
        for (const [p, n] of [[A, 5], [B, 3], [C, 3], [D, 3]]) { glowOn(g, PINK, 14); disc(g, ...p, 15, PINK); glowOff(g); label(g, String(n), p[0], p[1] + 1, "#1a1020", "700 20px serif"); }
      } },
  ],
};

function factTex(f, cat, no) {
  // 액자에 넣은 인쇄물(1000×624). 그리기는 1250×780 좌표로 하고 0.8배로 줄여 담는다
  return canvasTex(1000, 624, (g) => {
    g.scale(0.8, 0.8);
    const w = 1250, h = 780;
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, "rgb(17,20,40)"); bg.addColorStop(1, "rgb(9,11,24)");
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = cat.color; g.fillRect(0, 0, 14, h);
    // 왼쪽: 그림(모눈종이 위)
    g.fillStyle = "rgba(4,6,16,.55)"; rrect(g, 40, 30, 540, 720, 22); g.fill();
    g.save(); rrect(g, 40, 30, 540, 720, 22); g.clip(); g.strokeStyle = "rgba(170,185,255,.06)"; g.lineWidth = 1;
    for (let x = 40; x < 580; x += 36) { g.beginPath(); g.moveTo(x, 30); g.lineTo(x, 750); g.stroke(); }
    for (let y = 30; y < 750; y += 36) { g.beginPath(); g.moveTo(40, y); g.lineTo(580, y); g.stroke(); }
    g.restore();
    g.save(); g.translate(310, 390); g.scale(1.12, 1.12); f.a(g); g.restore();
    g.shadowBlur = 0; g.globalAlpha = 1; g.setLineDash([]);
    // 오른쪽: 이름 · 식 · 설명
    const X = 620, RW = w - X - 44;
    g.textBaseline = "middle"; g.textAlign = "left"; g.fillStyle = cat.color; g.font = KO(27, 500);
    g.fillText(`수학 이야기 ${String(no).padStart(2, "0")}`, X, 66);
    g.textAlign = "right"; g.fillStyle = "rgba(233,237,255,.45)"; g.fillText(cat.name, w - 44, 66);
    g.textAlign = "left"; g.fillStyle = "#f3f5fd"; let fs = 70; g.font = `700 ${fs}px "Gowun Batang"`;
    while (g.measureText(f.n).width > RW && fs > 36) { fs -= 2; g.font = `700 ${fs}px "Gowun Batang"`; }
    g.fillText(f.n, X, 152);
    g.fillStyle = "rgba(255,226,138,.09)"; rrect(g, X - 10, 212, RW + 20, 96, 18); g.fill();
    fml(g, f.f, X + RW / 2, 261, 44, GOLD, RW - 24);
    g.textAlign = "left"; g.fillStyle = "#c6cbe6"; g.font = KO(39, 400);
    wrapText(g, f.d, RW).slice(0, 7).forEach((ln, i) => g.fillText(ln, X, 380 + i * 59));
  });
}

const isPrime = (n) => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
// 점검용: ?facts 로 열면 패널 그림을 한 화면에 늘어놓는다
const FACTS_DBG = location.search.includes("facts");
function dbgFact(tex) {
  if (!FACTS_DBG) return tex;
  let d = document.getElementById("dbgFacts");
  if (!d) { d = document.createElement("div"); d.id = "dbgFacts"; d.style.cssText = "position:fixed;inset:0;z-index:99;background:#000;overflow:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;align-content:start"; document.body.appendChild(d); }
  tex.image.style.width = "100%"; d.appendChild(tex.image); return tex;
}
const SPIN = [], SPIN_IM = [], SPIN_Y = 2.48;   // 천장에 매단 놋쇠 정다면체(모양마다 InstancedMesh 하나)
function addMathDeco() {
  const rowsOf = (a) => [...new Set(slots.filter((s) => s.cat === a.cat).map((s) => s.z))];
  // ① 벽 액자: 문 줄 사이의 벽마다 하나. 검은 알루미늄 틀에 넣은 인쇄물
  let no = 0;
  const PW = 2.2, PH = PW * 624 / 1000, PY = 1.5, FW = 0.035, FD = 0.03;
  for (const a of arches) {
    const list = FACTS[a.cat.id] || [];
    rowsOf(a).forEach((rz, r) => {
      for (const side of [-1, 1]) {
        const f = list[r * 2 + (side > 0 ? 1 : 0)]; if (!f) continue;
        const zc = rz - GAP / 2, xw = side * W / 2, xf = xw - side * FD / 2, ry = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        box(FD, PH + 2 * FW, FW, M.black, xf, PY, zc + PW / 2 + FW / 2);
        box(FD, PH + 2 * FW, FW, M.black, xf, PY, zc - PW / 2 - FW / 2);
        box(FD, FW, PW, M.black, xf, PY + PH / 2 + FW / 2, zc);
        box(FD, FW, PW, M.black, xf, PY - PH / 2 - FW / 2, zc);
        addStatic(new THREE.PlaneGeometry(PW, PH), M.posterFar, xw - side * 0.012, PY, zc, ry);   // 멀리서는 이 어두운 판만
        const n = ++no, make = () => dbgFact(factTex(f, a.cat, n));
        const m = noRefl(signPlane(PW, PH, FACTS_DBG ? make() : PLACE, xw - side * 0.022, PY, zc, ry));
        if (!FACTS_DBG) lazyMap(m.material, zc, make);   // 가까이 와야 그린다
        DETAIL.push({ o: m, z: zc });
      }
    });
  }
  // ② 분야마다 하나, 가운데 줄 위 천장에 매단 놋쇠 정다면체(세로축으로 천천히 돈다)
  const R = 0.34;
  const shapes = [new THREE.TetrahedronGeometry(R * 1.2), new THREE.BoxGeometry(R * 1.15, R * 1.15, R * 1.15), new THREE.OctahedronGeometry(R * 1.05),
    new THREE.DodecahedronGeometry(R * 0.95), new THREE.IcosahedronGeometry(R)];
  const spots = arches.map((a, i) => { const rows = rowsOf(a); return { s: i % 5, z: rows[Math.floor((rows.length - 1) / 2)] - GAP / 2 }; });
  shapes.forEach((geo, s) => {
    const cnt = spots.filter((p) => p.s === s).length; if (!cnt) return;
    const im = new THREE.InstancedMesh(geo, M.brass, cnt); im.frustumCulled = false; hallRoot.add(im); SPIN_IM.push(im); im.userData.used = 0;
    spots.filter((p) => p.s === s).forEach((p) => {
      const i = SPIN.length;
      SPIN.push({ im, j: im.userData.used++, z: p.z, ph: i * 1.7, tilt: new THREE.Quaternion().setFromEuler(new THREE.Euler(0.45 + (i % 3) * 0.2, 0, 0.3)) });
      addStatic(cylY(0.002, H - SPIN_Y - R * 0.7, 6), M.steel, 0, (H + SPIN_Y + R * 0.7) / 2, p.z);   // 매단 줄
    });
  });
  mathTick(0);
  // ③ 바닥 수직선: 가운데에 박은 강철 선, 1 m 마다 눈금(소수는 놋쇠)과 숫자판
  const z0 = Z_START - 1.5, nMax = Math.floor(z0 - (Z_END + 1.2));
  addStatic(new THREE.BoxGeometry(0.012, 0.002, nMax + 0.4), M.inlayS, 0, 0.001, z0 - nMax / 2);
  const COLS = 16, CW = 128, CH = 80, rows = Math.ceil((nMax + 1) / COLS);
  const atlas = canvasTex(COLS * CW, rows * CH, (g) => {
    g.textAlign = "center"; g.textBaseline = "middle";
    for (let n = 0; n <= nMax; n++) {
      const x0 = (n % COLS) * CW, y0 = Math.floor(n / COLS) * CH, pr = isPrime(n);
      g.fillStyle = pr ? "#d4aa62" : "#bfc3c9"; g.fillRect(x0, y0, CW, CH);
      g.strokeStyle = "rgba(0,0,0,.3)"; g.lineWidth = 3; g.strokeRect(x0 + 2.5, y0 + 2.5, CW - 5, CH - 5);
      g.fillStyle = "#211d17"; g.font = `700 ${n > 99 ? 54 : 64}px "Gowun Batang", serif`; g.fillText(String(n), x0 + CW / 2, y0 + CH / 2 + 4);
    }
  });
  const plates = [];
  for (let n = 0; n <= nMax; n++) {
    const zc = z0 - n, pr = isPrime(n);
    addStatic(new THREE.BoxGeometry(pr ? 0.34 : 0.22, 0.002, 0.012), pr ? M.inlayB : M.inlayS, 0, 0.001, zc);
    const g = new THREE.PlaneGeometry(0.3, 0.1875), uv = g.attributes.uv;
    const u0 = (n % COLS) / COLS, u1 = u0 + 1 / COLS, v1 = 1 - Math.floor(n / COLS) / rows, v0 = v1 - 1 / rows;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) ? u1 : u0, uv.getY(j) ? v1 : v0);
    g.rotateX(-Math.PI / 2); g.translate(0.36, 0.0012, zc); plates.push(g);
  }
  const inlay = (map) => hallMat({ map, metalness: 1, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, { wuv: null });
  hallRoot.add(noRefl(new THREE.Mesh(mergeGeometries(plates), inlay(atlas))));
  // 입구 바닥의 놋쇠 안내판
  const lg = canvasTex(1100, 180, (g, w, h) => {
    g.fillStyle = "#cba45e"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "rgba(0,0,0,.3)"; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
    g.fillStyle = "#28221a"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = KO(60, 700);
    g.fillText("바닥은 수직선 · 놋쇠로 된 수는 소수", w / 2, h / 2 + 3);
  });
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.278), inlay(lg));
  lp.rotation.x = -Math.PI / 2; lp.position.set(-1.05, 0.0012, Z_START - 4.6); hallRoot.add(noRefl(lp));
}
const _q = new THREE.Quaternion(), _m4 = new THREE.Matrix4(), _p3 = new THREE.Vector3(), _s3 = new THREE.Vector3(1, 1, 1), _Y = new THREE.Vector3(0, 1, 0);
function mathTick(t) {
  for (const s of SPIN) {
    _q.setFromAxisAngle(_Y, t * 0.22 + s.ph).multiply(s.tilt);
    s.im.setMatrixAt(s.j, _m4.compose(_p3.set(0, SPIN_Y, s.z), _q, _s3));
  }
  for (const im of SPIN_IM) im.instanceMatrix.needsUpdate = true;
}

// '복도로 나가기' 막대: 끌어서 옮길 수 있고 자리는 이 기기에 기억한다(손잡이를 두 번 누르면 제자리)
const placeLabBar = (() => {
  const bar = document.getElementById("labBar"), KEY = "mc.backPos";
  let pos = null, st = null, moved = false;
  try { pos = JSON.parse(localStorage.getItem(KEY)); } catch (e) { /* 무시 */ }
  const cl = (v, a, b) => Math.min(Math.max(v, a), Math.max(a, b));
  const put = () => {
    if (!pos || typeof pos.x !== "number") { bar.style.left = bar.style.top = bar.style.transform = ""; return; }
    const w = bar.offsetWidth || 300, h = bar.offsetHeight || 44;
    bar.style.left = cl(pos.x * innerWidth, w / 2 + 6, innerWidth - w / 2 - 6) + "px";
    bar.style.top = cl(pos.y * innerHeight, h / 2 + 6, innerHeight - h / 2 - 6) + "px";
    bar.style.transform = "translate(-50%,-50%)";
  };
  bar.querySelectorAll("a,button").forEach((el) => { el.draggable = false; });
  bar.addEventListener("pointerdown", (e) => {
    if (e.button) return; const r = bar.getBoundingClientRect();
    st = { x: e.clientX, y: e.clientY, cx: r.left + r.width / 2, cy: r.top + r.height / 2, id: e.pointerId }; moved = false;
  });
  bar.addEventListener("pointermove", (e) => {
    if (!st || e.pointerId !== st.id) return;
    const dx = e.clientX - st.x, dy = e.clientY - st.y;
    if (!moved) { if (Math.hypot(dx, dy) < 8) return; moved = true; try { bar.setPointerCapture(st.id); } catch (x) { /* 무시 */ } bar.classList.add("drag"); }
    pos = { x: (st.cx + dx) / innerWidth, y: (st.cy + dy) / innerHeight }; put();
  });
  const end = () => {
    if (!st) return; st = null; bar.classList.remove("drag");
    if (moved) { try { localStorage.setItem(KEY, JSON.stringify(pos)); } catch (x) { /* 무시 */ } setTimeout(() => { moved = false; }, 0); }
  };
  bar.addEventListener("pointerup", end); bar.addEventListener("pointercancel", end);
  bar.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); } }, true);
  document.getElementById("labGrip").addEventListener("dblclick", () => { pos = null; try { localStorage.removeItem(KEY); } catch (x) { /* 무시 */ } put(); });
  addEventListener("resize", put);
  return put;
})();

