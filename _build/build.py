# 과학 3D 갤러리(index.html)를 틀로 삼아 수학 체험센터 index.html 을 조립한다.
#   py -3.12 _build/build.py
import io, os

here = os.path.dirname(os.path.abspath(__file__))
rd = lambda p: io.open(p, encoding="utf-8").read()
s = rd(os.path.join(here, "..", "..", "science-3d-gallery", "index.html"))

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
