// ───────────────────────── 수학 체험센터 복도 꾸밈 ─────────────────────────
// 벽: 분야마다 '수학 이야기' 액자 · 바닥: 놋쇠 · 강철을 박은 수직선(소수는 놋쇠) · 천장: 분야마다 매단 놋쇠 정다면체
// 액자 · 숫자판 · 안내판의 그림은 paint.js(PAINT) 와 facts.js(FACTS) 에 있다(그림 일꾼과 함께 쓴다).
// 점검용: ?facts 로 열면 패널 그림을 한 화면에 늘어놓는다
const FACTS_DBG = location.search.includes("facts");
function dbgFact(tex) {
  if (!FACTS_DBG) return tex;
  let d = document.getElementById("dbgFacts");
  if (!d) { d = document.createElement("div"); d.id = "dbgFacts"; d.style.cssText = "position:fixed;inset:0;z-index:99;background:#000;overflow:auto;display:grid;grid-template-columns:repeat(3,1fr);gap:6px;align-content:start"; document.body.appendChild(d); }
  tex.image.style.width = "100%"; d.appendChild(tex.image); return tex;
}
const SPIN = [], SPIN_IM = [], SPIN_Y = 2.48;   // 천장에 매단 놋쇠 정다면체(모양마다 InstancedMesh 하나)
function addDeco() {
  const rowsOf = (a) => [...new Set(slots.filter((s) => s.cat === a.cat).map((s) => s.z))];
  // ① 벽 액자: 복도 창과 다음 교실 문 사이의 벽마다 하나. 가는 브론즈 틀에 넣은 인쇄물
  let no = 0;
  const PW = 1.8, PH = PW * 624 / 1000, PY = 1.74, FW = 0.016, FD = 0.03;
  const posterOvl = new THREE.PlaneGeometry(PW, PH, 12, 8);   // 덧그릴 때 빛을 꼭짓점마다 계산하므로 잘게
  for (const a of arches) {
    const list = FACTS[a.cat.id] || [];
    rowsOf(a).forEach((rz, r) => {
      for (const side of [-1, 1]) {
        const f = list[r * 2 + (side > 0 ? 1 : 0)]; if (!f) continue;
        const zc = rz - NOTICE_Z, xw = side * W / 2, xf = xw - side * FD / 2, ry = side > 0 ? -Math.PI / 2 : Math.PI / 2;
        box(FD, PH + 2 * FW, FW, M.trim, xf, PY, zc + PW / 2 + FW / 2);
        box(FD, PH + 2 * FW, FW, M.trim, xf, PY, zc - PW / 2 - FW / 2);
        box(FD, FW, PW, M.trim, xf, PY + PH / 2 + FW / 2, zc);
        box(FD, FW, PW, M.trim, xf, PY - PH / 2 - FW / 2, zc);
        addStatic(new THREE.PlaneGeometry(PW, PH), M.posterFar, xw - side * 0.012, PY, zc, ry);   // 멀리서는 이 어두운 판만
        const fa = { cat: a.cat.id, i: r * 2 + (side > 0 ? 1 : 0), no: ++no };
        const m = noRefl(signPlane(PW, PH, FACTS_DBG ? dbgFact(paintTex("fact", 1000, 624, fa)) : PLACE, xw - side * 0.022, PY, zc, ry));
        if (!FACTS_DBG) lazyMap(m.material, zc, ["fact", 1000, 624, fa]);   // 가까이 와야 그린다(그림 일꾼이)
        DETAIL.push({ o: m, z: zc });
        ovlAdd(m, { geo: posterOvl, c: new THREE.Vector3(xw, PY, zc), hi: ["fact", 1800, 1123, fa], dens: 1000 / PW, half: PW / 2 });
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
  decoTick(0);
  // ③ 바닥 수직선: 가운데에 박은 강철 선, 1 m 마다 눈금(소수는 놋쇠)과 숫자판
  const z0 = Z_START - 1.5, nMax = Math.floor(z0 - (Z_END + 1.2));
  addStatic(new THREE.BoxGeometry(0.012, 0.002, nMax + 0.4), M.inlayS, 0, 0.001, z0 - nMax / 2);
  const COLS = 16, CW = 128, CH = 80, rows = Math.ceil((nMax + 1) / COLS);
  const atlas = paintTex("nums", COLS * CW, rows * CH, { nMax, cols: COLS });
  const plates = [], numOvl = [];
  for (let n = 0; n <= nMax; n++) {
    const zc = z0 - n, pr = isPrime(n);
    addStatic(new THREE.BoxGeometry(pr ? 0.34 : 0.22, 0.002, 0.012), pr ? M.inlayB : M.inlayS, 0, 0.001, zc);
    const g = new THREE.PlaneGeometry(0.3, 0.1875), uv = g.attributes.uv;
    g.setAttribute("uvHi", uv.clone());
    const u0 = (n % COLS) / COLS, u1 = u0 + 1 / COLS, v1 = 1 - Math.floor(n / COLS) / rows, v0 = v1 - 1 / rows;
    for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) ? u1 : u0, uv.getY(j) ? v1 : v0);
    g.rotateX(-Math.PI / 2); g.translate(0.36, 0.0012, zc); numOvl.push([g, zc, n]);
    const g2 = g.clone(); g2.deleteAttribute("uvHi"); plates.push(g2);
  }
  const inlay = (map) => hallMat({ map, metalness: 1, roughness: 0.3, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, { wuv: null });
  const nm = noRefl(new THREE.Mesh(mergeGeometries(plates), inlay(atlas))); hallRoot.add(nm);
  for (const [g, zc, n] of numOvl) ovlAdd(nm, { geo: g, c: new THREE.Vector3(0.36, 0, zc), hi: ["num", 256, 160, { n }], dens: CW / 0.3, half: 0.15 });
  // 입구 바닥의 놋쇠 안내판
  const lg = paintTex("legend", 1100, 180);
  const lp = new THREE.Mesh(new THREE.PlaneGeometry(1.7, 0.278), inlay(lg));
  lp.rotation.x = -Math.PI / 2; lp.position.set(-1.05, 0.0012, Z_START - 4.6); hallRoot.add(noRefl(lp));
  ovlAdd(lp, { c: lp.position.clone(), hi: ["legend", 2200, 360], dens: 1100 / 1.7, half: 0.85 });
}
// 방 안쪽 화면 양옆: 받침대 위에서 도는 놋쇠 정다면체(도는 물체들을 돌려준다)
function roomDeco(add, s, farX, z) {
  return [-1, 1].map((k, i) => {
    const px = farX - s * 1.25, pz = z + k * 2.7;
    add(new THREE.BoxGeometry(0.5, 1.0, 0.5), RM.white, px, 0.5, pz);
    return add(i ? new THREE.DodecahedronGeometry(0.26) : new THREE.IcosahedronGeometry(0.27), RM.brass, px, 1.33, pz);
  });
}
const _q = new THREE.Quaternion(), _m4 = new THREE.Matrix4(), _p3 = new THREE.Vector3(), _s3 = new THREE.Vector3(1, 1, 1), _Y = new THREE.Vector3(0, 1, 0);
function decoTick(t) {
  for (const s of SPIN) {
    _q.setFromAxisAngle(_Y, t * 0.22 + s.ph).multiply(s.tilt);
    s.im.setMatrixAt(s.j, _m4.compose(_p3.set(0, SPIN_Y, s.z), _q, _s3));
  }
  for (const im of SPIN_IM) im.instanceMatrix.needsUpdate = true;
}

// '복도로 나가기' 막대: 끌어서 옮길 수 있고 자리는 이 기기에 기억한다(손잡이를 두 번 누르면 제자리)
const placeLabBar = (() => {
  const bar = document.getElementById("labBar"), KEY = SITE.key + ".backPos";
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

