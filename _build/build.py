# 과학 3D 갤러리(index.html)를 틀로 삼아 수학 체험센터 index.html 을 조립한다.
#   py -3.12 _build/build.py
import io, os

here = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: io.open(p, encoding="utf-8").read()
s = rd(os.path.join(here, "..", "..", "science-3d-gallery", "_build", "src.html"))

a = s.index("const CATS = ["); b = s.index("const catOf")
s = s[:a] + rd(os.path.join(here, "cats.js")) + s[b:]
a = s.index("const ART = {"); b = s.index("function drawArt")
s = s[:a] + rd(os.path.join(here, "art.js")) + s[b:]

n = s.count("3D 과학 실험실")
s = s.replace("3D 과학 실험실", "3차원 수학 체험센터")
for x, y in [
    ("Babylon.js와 three.js로 만든 3D 과학 시뮬레이션 모음 — 복도를 걸으며 방에 들어가 보는 가상 전시관",
     "Babylon.js와 three.js로 만든 3차원 수학 시각화 모음 — 복도를 걸으며 방에 들어가 보는 가상 체험센터"),
    ("Babylon.js · three.js 과학 시뮬레이션 전시관", "Babylon.js · three.js 수학 시각화 체험센터"),
    ("▶ 실험실 열기", "▶ 체험관 열기"),
    ("개 실험실 ·", "개 체험관 ·"),
    ('aria-label="실험실"', 'aria-label="체험관"'),
    ('title="실험실"', 'title="체험관"'),
]:
    assert x in s, x
    s = s.replace(x, y)

io.open(os.path.join(here, "..", "index.html"), "w", encoding="utf-8", newline="").write(s)
print("replaced title", n, "times;", len(s), "bytes")

# ── 수학 체험센터만의 복도: 수학 이야기 패널 · 수직선 바닥 · 정다면체 · 옮길 수 있는 나가기 막대 ──
s = rd(os.path.join(here, "..", "index.html"))
def sub(x, y, cnt=1):
    global s
    assert s.count(x) == cnt, (s.count(x), x)
    s = s.replace(x, y)
sub("// 문\nconst doors = [];" if "// 문\nconst doors = [];" in s else "// 문\r\nconst doors = [];",
    rd(os.path.join(here, "corridor.js")) + "// 문\nconst doors = [];")
sub("  slots.forEach(addDoor);", "  slots.forEach(addDoor);\n  addMathDeco();")
sub("  zoneLights.forEach((l, i) => {", "  mathTick(t);\n  zoneLights.forEach((l, i) => {")
sub('<div id="labBar"><button id="labBack">', '<div id="labBar"><span id="labGrip" title="끌어서 옮기기 · 두 번 누르면 제자리" aria-hidden="true">⠿</span><button id="labBack">')
sub("#labBar a { font-weight: 500; font-size: 13px; }",
    "#labBar a { font-weight: 500; font-size: 13px; }\n"
    "#labBar { align-items: center; touch-action: none; user-select: none; -webkit-user-select: none; }\n"
    "#labBar.drag, #labBar.drag * { cursor: grabbing !important; }\n"
    "#labGrip { padding: 8px 9px; border-radius: 999px; font: 700 16px sans-serif; color: #fff; cursor: grab; background: rgba(10,14,30,.72);\n"
    "  border: 1px solid rgba(255,255,255,.28); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px); box-shadow: 0 6px 22px rgba(0,0,0,.45); }")
sub('lab.classList.add("show"); labOpen = true;', 'lab.classList.add("show"); labOpen = true; placeLabBar();')
# 점검용: ?cam=x,z,방향(도)
sub("  frame();\n" if "  frame();\n" in s else "  frame();\r\n",
    "  frame();\n  { const cm = new URLSearchParams(location.search).get(\"cam\"); if (cm) { const v = cm.split(\",\").map(Number); camera.position.x = v[0]; camera.position.z = v[1]; yaw = (v[2] || 0) * Math.PI / 180; } }\n")
sub("    for (const zz of uniq) pilaster(side, zz - GAP / 2, a.cat.color);", "    // (문 사이 기둥 자리에는 수학 이야기 패널을 건다)")
# 색: 과학 갤러리의 푸른 복도와 달리 먹색 벽 + 황동빛 조명(밤의 박물관)
NL = "\n"
s = s.replace('g.strokeStyle = "rgba(150,170,255,.16)"; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);' + NL + '});' + NL + 'tileTex', 'g.strokeStyle = "rgba(255,215,150,.17)"; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);' + NL + '});' + NL + 'tileTex')
for x, y, c in [
    ("scene.background = new THREE.Color(0x0b1024);", "scene.background = new THREE.Color(0x0b0c13);", 1),
    ("new THREE.FogExp2(0x0b1024, 0.014)", "new THREE.FogExp2(0x0b0c13, 0.013)", 1),
    ("new THREE.HemisphereLight(0xc4ceff, 0x2a3050, 1.5)", "new THREE.HemisphereLight(0xfff1dc, 0x2b2a33, 1.45)", 1),
    ("new THREE.AmbientLight(0x8890b8, 0.6)", "new THREE.AmbientLight(0xa8a2a0, 0.6)", 1),
    ("clipBias: 0.003, color: 0x9aa3c8,", "clipBias: 0.003, color: 0xb3ab9c,", 1),
    ('g.fillStyle = "rgba(26,32,58,0.82)"; g.fillRect(0, 0, w, h);', 'g.fillStyle = "rgba(24,25,33,0.84)"; g.fillRect(0, 0, w, h);', 1),
    ('gr.addColorStop(0, "rgba(120,140,220,.05)");', 'gr.addColorStop(0, "rgba(255,220,160,.05)");', 1),
    ('h - 3);' + NL + '});' + NL + 'tileTex', 'h - 3);' + NL + '});' + NL + 'tileTex', 1),
    ('basic(glow("#7d90ff", 0.3))', 'basic(glow("#ffd98a", 0.32))', 1),
    ("color: 0x1b2140, roughness: 0.85", "color: 0x15161d, roughness: 0.85", 1),
    ("new THREE.Color(0.95, 0.97, 1.15)", "new THREE.Color(1.12, 1.05, 0.93)", 1),
    ("new THREE.PointLight(0xf2f4ff, 14, 16, 1.4)", "new THREE.PointLight(0xfff0dc, 14, 16, 1.4)", 1),
    ("basic(new THREE.Color(0.42, 0.5, 1.0))", "basic(new THREE.Color(1.0, 0.72, 0.36))", 1),
    ("color: 0x2a3360, roughness: 0.5, metalness: 0.35", "color: 0x30323f, roughness: 0.55, metalness: 0.3", 1),
    ("color: 0x333d70, roughness: 0.35, metalness: 0.55", "color: 0x5a4c36, roughness: 0.32, metalness: 0.75", 1),
    ("color: new THREE.Color(0.75, 0.8, 1.2) }));", "color: new THREE.Color(1.15, 0.95, 0.7) }));", 1),
]:
    sub(x, y, c)
# ── 첫 화면: 3D 글자가 날아와 제목을 만들고 복도로 들어가는 장면 (intro.js · glyphs.js) ──
s = s.replace(chr(13) + NL, NL)
BAR = "// " + "─" * 25 + " 매 프레임 " + "─" * 25
sub("wallBox(0, H / 2, Z_START + 1, W + 0.5, H, T_W); // 입구 뒤", "const backWall = wallBox(0, H / 2, Z_START + 1, W + 0.5, H, T_W); // 입구 뒤")
sub(BAR, rd(os.path.join(here, "glyphs.js")) + rd(os.path.join(here, "intro.js")) + BAR)
sub("  camera.rotation.set(pitch, yaw, 0);" + NL + "  if (room) room.deco", '  if (mode === "intro") intro.tick(dt); else camera.rotation.set(pitch, yaw, 0);' + NL + "  if (room) room.deco")
sub('  setMode("walk");' + NL + '  const ld = document.getElementById("load");', '  setMode("walk");' + NL + "  if (intro) intro.start();" + NL + '  const ld = document.getElementById("load");')
sub("setTimeout(() => enterRoom(k), 600)", "(intro ? intro.after : (f) => setTimeout(f, 600))(() => enterRoom(k))")
sub("#load { position: fixed;", "#brand, #tools, #zones, #hint, #pad { transition: opacity .9s; }" + NL
    + "body.intro #brand, body.intro #tools, body.intro #zones, body.intro #hint, body.intro #pad, body.intro #tip { opacity: 0 !important; pointer-events: none; }" + NL
    + "#introSkip { position: fixed; right: 18px; bottom: 18px; z-index: 8; padding: 9px 16px; border-radius: 999px; font-size: 14px; color: #fff; cursor: pointer; opacity: .8; }" + NL
    + "#load { position: fixed;")
# 로딩 글자 화면은 쓰지 않는다 (빈 어두운 바탕만 있다가 첫 화면이 바로 시작)
sub('<div id="load"><div><b>3차원 수학 체험센터</b>복도의 불을 켜는 중…</div></div>', '<div id="load"></div>')
sub("ld.style.opacity = 0; setTimeout(() => ld.remove(), 700);", "ld.remove();")
io.open(os.path.join(here, "..", "index.html"), "w", encoding="utf-8", newline="").write(s)
print("math corridor patched;", len(s), "bytes")
