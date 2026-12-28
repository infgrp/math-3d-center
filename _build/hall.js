// ───────────────────────── 기본 장면: 실제 건물 복도처럼 ─────────────────────────
// 재질은 실제 사진(CC0 · Poly Haven: 화강암 타일, 칠한 회벽, 참나무 무늬목)으로 입히고,
// 천장 평판 조명은 셰이더 안에서 규칙적으로 놓인 넓은 광원으로 계산하고, 광택은 복도를 찍은 반사 지도로 준다.
// 바닥은 복도를 흐릿하게 비추는 광택 돌, 구석은 주변광 차폐(GTAO)로 어둡게, 색은 필름 톤(AgX)으로 맞춘다.
const canvas = document.getElementById("c");
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: "high-performance" }); }
catch (e) { noWebGL(); throw e; }
const Q = new URLSearchParams(location.search);
const LOW = Q.has("lq") || (!Q.has("hq") && matchMedia("(pointer: coarse)").matches);   // 휴대폰은 처음부터 가볍게
const gl = renderer.getContext();
const GPU_NAME = (() => { try { const e = gl.getExtension("WEBGL_debug_renderer_info"); return e ? String(gl.getParameter(e.UNMASKED_RENDERER_WEBGL)) : ""; } catch (e) { return ""; } })();
const WEAK = !Q.has("hq") && /Intel|Mali|Adreno|PowerVR|SwiftShader|llvmpipe|Basic Render/i.test(GPU_NAME) && !/Intel.*Arc/i.test(GPU_NAME);   // 내장 그래픽
// 고해상도 화면(배율 2 등)에서는 화소를 다 그리지 않고 조금 작게 그려 늘린다. 내장 그래픽이면 배율 1 로 그린다.
let DPR = Q.has("dpr") ? +Q.get("dpr") : Math.min(devicePixelRatio || 1, LOW || WEAK ? 1 : 1.25);
renderer.setPixelRatio(DPR);
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.AgXToneMapping;
renderer.toneMappingExposure = +Q.get("exp") || 1.0;
renderer.info.autoReset = false;   // 한 프레임(반사 · 그늘 · 본 장면)의 그리기 횟수를 모아서 센다

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07080c);
scene.fog = new THREE.FogExp2(0xb9b1a6, 0.0032);   // 180 m 복도 끝이 공기에 조금 묻히게
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;   // 복도를 다 지은 뒤 복도 자체를 찍은 것으로 바꾼다
const fovFor = (a) => a < 1 ? 62 + 22 * Math.min(1, (1 - a) / 0.45) : 58;   // 세로 화면은 시야를 넓혀 방 안 화면이 잘리지 않게
const camera = new THREE.PerspectiveCamera(fovFor(innerWidth / innerHeight), innerWidth / innerHeight, 0.05, 420);
camera.rotation.order = "YXZ";
const EYE = 1.62;
// 바닥 반사 · 반사 지도에는 그리지 않는 작은 물체(액자 그림 · 명판 · 바닥 숫자판 · 손잡이 · 천장 소품): 흐린 반사 속에서는 보이지 않는다
const NO_REFL = 2;
camera.layers.enable(NO_REFL);
const noRefl = (o) => { o.layers.set(NO_REFL); return o; };

// 후처리: 장면(MSAA) → 구석 그늘(GTAO, 절반 해상도) → 밝은 조명의 번짐 → 톤 · 색공간 · 비네트 · 옅은 필름 입자
// MSAA 는 장면을 그리는 한 번에만 쓰고, 뒤의 처리는 보통 버퍼에서 한다(통합 그래픽에서 메모리 대역폭을 아낀다).
const MSAA = Q.has("msaa") ? +Q.get("msaa") : (renderer.capabilities.isWebGL2 ? 4 : 0);
class ScenePass extends Pass {
  constructor() {
    super(); this.needsSwap = false;
    // 깊이도 그림으로 받아 구석 그늘 계산에 그대로 쓴다(장면을 한 번 더 그리지 않는다)
    this.rt = new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: MSAA, depthTexture: new THREE.DepthTexture(1, 1) });
    this.copy = new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: { t: { value: null } }, depthTest: false, depthWrite: false,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      // 옮기면서 잘못된 화소(NaN · 무한대)를 걸러 낸다: 뒤의 그늘 · 번짐 효과가 한 화소를 넓게 퍼뜨리지 않게
      fragmentShader: `uniform sampler2D t; varying vec2 vUv;
        void main() {
          vec4 c = texture2D(t, vUv);
        #if __VERSION__ >= 300
          if (any(equal(floatBitsToUint(c) & 0x7f800000u, uvec4(0x7f800000u)))) c = vec4(0.0, 0.0, 0.0, 1.0);   // 지수 비트가 모두 1
        #endif
          gl_FragColor = clamp(c, 0.0, 1000.0);
        }` }));
  }
  setSize(w, h) { this.rt.setSize(w, h); }
  render(r, writeBuffer, readBuffer) {
    r.setRenderTarget(this.rt); r.render(scene, camera);
    this.copy.material.uniforms.t.value = this.rt.texture; r.setRenderTarget(readBuffer); this.copy.render(r);
  }
}
const composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType }));
composer.setPixelRatio(DPR); composer.setSize(innerWidth, innerHeight);
const scenePass = new ScenePass();
composer.addPass(scenePass);
const gtao = new GTAOPass(scene, camera, innerWidth >> 1, innerHeight >> 1);
gtao.setGBuffer(scenePass.rt.depthTexture);   // 법선은 깊이에서 되살린다
{ const ss = gtao.setSize.bind(gtao); gtao.setSize = (w, h) => ss(Math.max(1, w >> 1), Math.max(1, h >> 1)); }
// 그늘을 고르게 펴는 단계는 이웃 화소마다 법선을 다시 구하지 않고(깊이에서 구하면 한 화소에 9번 읽는다) 가운데 법선과 깊이 차로만 가른다
gtao.pdMaterial.fragmentShader = gtao.pdMaterial.fragmentShader.replace("vec3 sampleNormal = getViewNormal(sampleUv);", "vec3 sampleNormal = viewNormal;");
gtao.updateGtaoMaterial({ radius: 0.45, distanceExponent: 1.6, thickness: 1.5, scale: 1.0, samples: 12, distanceFallOff: 1.0 });
gtao.updatePdMaterial({ lumaPhi: 10, depthPhi: 2, normalPhi: 3, radius: 4, radiusExponent: 1, rings: 2, samples: 10 });
gtao.blendIntensity = 0.9; gtao.enabled = !LOW && !Q.has("noao");
gtao.needsSwap = false;
gtao.render = function (r, writeBuffer, readBuffer) {   // 그늘을 장면 그림 위에 바로 곱한다(전체 화면 복사 한 번을 아낀다)
  const c = this.camera, u = this.gtaoMaterial.uniforms;
  u.cameraNear.value = c.near; u.cameraFar.value = c.far;
  u.cameraProjectionMatrix.value.copy(c.projectionMatrix); u.cameraProjectionMatrixInverse.value.copy(c.projectionMatrixInverse);
  u.cameraWorldMatrix.value.copy(c.matrixWorld);
  this.renderPass(r, this.gtaoMaterial, this.gtaoRenderTarget, 0xffffff, 1.0);
  this.pdMaterial.uniforms.cameraProjectionMatrixInverse.value.copy(c.projectionMatrixInverse);
  this.renderPass(r, this.pdMaterial, this.pdRenderTarget, 0xffffff, 1.0);
  this.blendMaterial.uniforms.intensity.value = this.blendIntensity;
  this.blendMaterial.uniforms.tDiffuse.value = this.pdRenderTarget.texture;
  this.renderPass(r, this.blendMaterial, readBuffer);
};
composer.addPass(gtao);
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), 0.2, 0.55, 2.4);
bloom.materialHighPassFilter.fragmentShader = bloom.materialHighPassFilter.fragmentShader.replace("vec4 texel = texture2D( tDiffuse, vUv );",
  "vec4 texel = texture2D( tDiffuse, vUv );\n#if __VERSION__ >= 300\nif (any(equal(floatBitsToUint(texel) & 0x7f800000u, uvec4(0x7f800000u)))) texel = vec4(0.0);\n#endif\ntexel = clamp(texel, 0.0, 1000.0);");
bloom.enabled = !Q.has("nobloom");
composer.addPass(bloom);
const output = new OutputPass();   // 톤 매핑 · sRGB 에 비네트와 필름 입자를 덧붙인다
output.uniforms.uTime = { value: 0 };
output.material.fragmentShader = output.material.fragmentShader
  .replace("uniform sampler2D tDiffuse;", "uniform sampler2D tDiffuse; uniform float uTime;\nfloat filmHash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }")
  .replace(/}\s*$/, `
  vec2 vd = vUv - 0.5;
  gl_FragColor.rgb *= 1.0 - 0.24 * smoothstep(0.18, 0.75, dot(vd, vd) * 2.0);
  gl_FragColor.rgb += (filmHash(vUv * 917.0 + fract(uTime * 7.3) * 113.0) - 0.5) * 0.018;
}`);
composer.addPass(output);

// ───────────────────────── 빛 ─────────────────────────
// 천장 평판 조명(600 mm, 가운데 줄에 1.8 m 마다)은 셰이더 안에서 계산한다. 조명이 규칙적으로 놓였으므로 화소마다 가까운 몇 개만
// 더하면 180 m 복도 어디서나 똑같이 밝다. 각 조명은 넓이가 있는 점광원으로 보고(가까이서 터지지 않게 부드럽게) 램버트 반사를 더한다.
// 금속 · 광택면에 비치는 조명은 복도 자체를 찍은 반사 지도가 맡는다. 방 안의 조명 둘도 같은 셰이더에 다른 값으로 계산한다
// (장면의 조명 개수가 늘 같아 셰이더를 다시 만들 일이 없고, 셰이더가 작아 그래픽 드라이버가 빨리 준비한다).
const lampSet = (o, st, n, hx, hz, c, nd) => ({
  hallO: { value: o }, hallS: { value: st }, hallN: { value: n }, hallH: { value: new THREE.Vector2(hx, hz) }, hallC: { value: c }, hallND: { value: nd },
});
const HALL = lampSet(new THREE.Vector3(0, H - 0.0155, 3.3), new THREE.Vector3(0, 0, -1.8), 1, 0.28, 0.28,
  new THREE.Color(1.0, 0.94, 0.86).multiplyScalar(+Q.get("lum") || 24), Q.has("nd") ? +Q.get("nd") : 5);   // 복도: 첫 조명 자리, 간격, 개수, 반폭, 휘도, 더할 범위(±5개)
const ROOM = lampSet(new THREE.Vector3(0, H - 0.013, 0), new THREE.Vector3(3.4, 0, 0), 2, 0.58, 0.28, new THREE.Color(0, 0, 0), 1);   // 방: 조명 둘
const hemi = new THREE.HemisphereLight(0xfff4e6, 0xd9cfc2, +Q.get("amb") || 1.2);   // 벽 · 천장 · 바닥에서 되비친 빛
scene.add(hemi);
const hallRoot = new THREE.Group(); scene.add(hallRoot);   // 복도 전체(첫 화면에서 막이 걷히기 전에는 감춘다)

const HALL_PARS = `
varying vec3 vHallPos;
uniform vec3 hallO, hallS, hallC; uniform vec2 hallH; uniform float hallN; uniform int hallND;
#if __VERSION__ < 300
#define hallND 5
#endif
`;
const HALL_APPLY = `
{
  vec3 hp = vHallPos, hn = inverseTransformDirection(normal, viewMatrix);
  float dsum = 0.0;
  if (hp.y < hallO.y) {
    float k0 = floor(dot(hp - hallO, hallS) / dot(hallS, hallS) + 0.5), soft = hallH.x * hallH.y;
    for (int i = -hallND; i <= hallND; i++) {
      float k = k0 + float(i);
      if (k < 0.0 || k > hallN - 1.0) continue;
      vec3 l = hallO + k * hallS - hp;
      float d2 = dot(l, l);
      l *= inversesqrt(d2);
      dsum += max(dot(hn, l), 0.0) * max(l.y, 0.0) / (d2 + soft);   // 표면 쪽 cos × 조명 쪽 cos / 거리² (조명은 아래를 본다)
    }
  }
  reflectedLight.directDiffuse += hallC * material.diffuseColor * (4.0 * hallH.x * hallH.y / PI) * dsum;
}
`;
const HALL_VPOS = `
#ifdef USE_INSTANCING
vHallPos = (modelMatrix * instanceMatrix * vec4(transformed, 1.0)).xyz;
#else
vHallPos = (modelMatrix * vec4(transformed, 1.0)).xyz;
#endif
`;
// 재질 무늬를 세계 좌표로 입힌다(상자마다 UV 를 따로 펴지 않아도 벽 · 바닥 · 천장이 실제 크기로 이어진다).
// local 이면 물체 좌표를 써서 움직이는 문짝에서도 무늬가 미끄러지지 않는다(문짝마다 무늬 자리를 조금씩 옮긴다).
const WUV = (space) => (space === "local" ? `
#ifdef USE_INSTANCING
vec3 wP0 = position + vec3(0.0, 0.37, 0.61) * instanceMatrix[3].z;
#else
vec3 wP0 = position;
#endif
vec3 wN0 = abs(normal);
` : `
vec3 wP0 = (modelMatrix * vec4(position, 1.0)).xyz;
vec3 wN0 = abs(normalize(mat3(modelMatrix) * normal));
`) + `
vec2 wuv = wN0.y > max(wN0.x, wN0.z) ? vec2(wP0.x, -wP0.z) : (wN0.x > wN0.z ? vec2(-wP0.z, wP0.y) : vec2(wP0.x, wP0.y));
` + THREE.ShaderChunk.uv_vertex.replace(/\b[A-Z_]*MAP_UV\b/g, "wuv");
const REFL_PARS = "uniform sampler2D tRefl; uniform float reflBlur, reflBias, reflDistort, reflAmt; varying vec4 vReflUv;\n";
const REFL_APPLY = `
{   // 거울에 비친 복도를 거칠기만큼 흐리게(밉맵), 돌의 요철만큼 일그러뜨려 광택 돌바닥처럼
  vec2 ruv = vReflUv.xy / vReflUv.w;
#ifdef USE_NORMALMAP
  ruv += (texture2D(normalMap, vNormalMapUv).xy * 2.0 - 1.0) * reflDistort;
#endif
  vec3 rr = textureLod(tRefl, ruv, clamp(material.roughness * reflBlur + reflBias, 0.0, 8.0)).rgb;
  radiance = mix(radiance, rr, reflAmt);
}
`;
function hallMat(params, { wuv = "world", hall = true, refl = null, room = false } = {}) {
  const m = new THREE.MeshStandardMaterial(params);
  if (!(params.map || params.normalMap || params.roughnessMap)) wuv = null;   // 무늬가 없으면 좌표 방식은 상관없다(셰이더 종류를 줄인다)
  const key = `hall-${wuv}-${hall ? 1 : 0}${refl ? 1 : 0}`;
  m.customProgramCacheKey = () => key;
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, room ? ROOM : HALL, refl || {});   // 방 재질은 같은 셰이더에 방 조명 값을 쓴다
    let v = sh.vertexShader, f = sh.fragmentShader;
    v = v.replace("#include <common>", "#include <common>\nvarying vec3 vHallPos;\n" + (refl ? "uniform mat4 reflMat;\nvarying vec4 vReflUv;\n" : ""));
    if (wuv) v = v.replace("#include <uv_vertex>", WUV(wuv));
    v = v.replace("#include <project_vertex>", "#include <project_vertex>\n" + HALL_VPOS + (refl ? "vReflUv = reflMat * vec4(position, 1.0);\n" : ""));
    f = f.replace("#include <common>", "#include <common>\n" + HALL_PARS + (refl ? REFL_PARS : ""));
    if (refl) f = f.replace("#include <lights_fragment_maps>", "#include <lights_fragment_maps>\n" + REFL_APPLY);
    if (hall) f = f.replace("#include <lights_fragment_end>", "#include <lights_fragment_end>\n" + HALL_APPLY);
    sh.vertexShader = v; sh.fragmentShader = f;
  };
  return m;
}

// ───────────────────────── 재질 ─────────────────────────
const loading = new THREE.LoadingManager();
const texReady = new Promise((res) => { loading.onLoad = res; setTimeout(res, 12000); });
const TL = new THREE.TextureLoader(loading);
// 사진은 화면을 그리는 줄 밖에서 풀어(ImageBitmap) 올릴 때 멈칫하지 않게 한다
const IBL = typeof createImageBitmap === "function" ? new THREE.ImageBitmapLoader(loading) : null;
if (IBL) IBL.setOptions({ imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" });
const ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());
function photo(name, metres, srgb = false) {   // 실제 크기(m)가 metres 인 재질 사진
  let t;
  if (IBL) { t = new THREE.Texture(); t.flipY = false; IBL.load("tex/" + name + ".webp", (bmp) => { t.image = bmp; t.needsUpdate = true; }); }
  else t = TL.load("tex/" + name + ".webp");
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1 / metres, 1 / metres); t.anisotropy = ANISO;
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const TEX = {
  graniteD: photo("granite_d", 1.8, true), graniteN: photo("granite_n", 1.8),
  plasterD: photo("plaster_d", 2.0, true), plasterN: photo("plaster_n", 2.0),
  oakD: photo("oak_d", 1.83, true), oakN: photo("oak_n", 1.83), oakR: photo("oak_arm", 1.83),
};
// 천장 흡음 텍스(600 mm)와 하얀 T바: 그려서 만든다
const ceilTex = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = "#e7e4dd"; g.fillRect(0, 0, w, h);
  const r = aRng(41);
  for (let i = 0; i < 2600; i++) {   // 텍스 특유의 벌레 먹은 듯한 홈
    const x = r() * w, y = r() * h, a = r() * Math.PI * 2, l = 2 + r() * 7;
    g.strokeStyle = `rgba(90,84,74,${0.06 + r() * 0.16})`; g.lineWidth = 0.8 + r() * 1.3;
    g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a + 1) * l * 0.6, y + Math.sin(a + 1) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
  for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(80,74,66,${0.08 + r() * 0.18})`; g.fillRect(r() * w, r() * h, 1.4, 1.4); }
  g.strokeStyle = "rgba(60,56,50,.35)"; g.lineWidth = 2; g.strokeRect(13, 13, w - 26, h - 26);   // 텍스 가장자리 그늘
  g.strokeStyle = "#f3f2ee"; g.lineWidth = 12; g.strokeRect(6, 6, w - 12, h - 12);                // T바
});
ceilTex.wrapS = ceilTex.wrapT = THREE.RepeatWrapping; ceilTex.repeat.set(1 / 0.6, 1 / 0.6); ceilTex.offset.set(0.5, 0);
const ventTex = canvasTex(256, 256, (g, w, h) => {   // 천장 공기 디퓨저(네모 고리)
  g.fillStyle = "#ecebe7"; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 4; i++) { const m = 20 + i * 24; g.strokeStyle = "rgba(60,58,54,.6)"; g.lineWidth = 8; g.strokeRect(m, m, w - 2 * m, h - 2 * m); }
  g.fillStyle = "#dedcd7"; g.fillRect(w / 2 - 20, h / 2 - 20, 40, 40);
});
const M = {
  wall: hallMat({ map: TEX.plasterD, normalMap: TEX.plasterN, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.93 }),
  ceil: hallMat({ map: ceilTex, roughness: 0.96 }, {}),
  oak: hallMat({ map: TEX.oakD, normalMap: TEX.oakN, roughnessMap: TEX.oakR, normalScale: new THREE.Vector2(0.45, 0.45), roughness: 0.72, color: 0xf2e6da }),
  leaf: hallMat({ map: TEX.oakD, normalMap: TEX.oakN, roughnessMap: TEX.oakR, normalScale: new THREE.Vector2(0.45, 0.45), roughness: 0.62, color: 0x96785e }, { wuv: "local" }),
  frame: hallMat({ color: 0x2b2c2f, roughness: 0.48, metalness: 0.45 }, { wuv: null }),
  skirt: hallMat({ color: 0x353331, roughness: 0.55 }, { wuv: null }),
  steel: hallMat({ color: 0xc6c9ce, roughness: 0.3, metalness: 1 }, { wuv: null }),
  brass: hallMat({ color: 0xd2ab66, roughness: 0.3, metalness: 1 }, { wuv: null }),
  alu: hallMat({ color: 0xc3c6cb, roughness: 0.4, metalness: 1 }, { wuv: null }),
  black: hallMat({ color: 0x1a1b1d, roughness: 0.42, metalness: 0.55 }, { wuv: null }),
  white: hallMat({ color: 0xf1efea, roughness: 0.55 }, { wuv: null }),
  red: hallMat({ color: 0xa8121a, roughness: 0.32, metalness: 0.15 }, { wuv: null }),
  vent: hallMat({ map: ventTex, roughness: 0.6 }, { wuv: null }),
  posterFar: hallMat({ color: 0x141829, roughness: 0.35 }, { wuv: null }),   // 멀리 있는 액자 속(가까이 오면 그림이 그 앞에 나타난다)
  // 바닥에 박은 쇠붙이: 바닥면과 겹쳐도 깜빡이지 않게 깊이를 살짝 당긴다
  inlayB: hallMat({ color: 0xcfa45c, roughness: 0.28, metalness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, { wuv: null }),
  inlayS: hallMat({ color: 0xb9bdc3, roughness: 0.32, metalness: 1, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }, { wuv: null }),
};

// ───────────────────────── 같은 재질끼리 합쳐 그리기 ─────────────────────────
// 복도의 벽 · 문틀 · 마감재 수백 개를 재질마다 한 덩어리로 합쳐, 그리는 횟수를 줄인다.
const BATCH = new Map();
function addStatic(geo, mat, x = 0, y = 0, z = 0, ry = 0) {
  if (ry) geo.rotateY(ry);
  geo.translate(x, y, z);
  if (!BATCH.has(mat)) BATCH.set(mat, []);
  BATCH.get(mat).push(geo.index ? geo.toNonIndexed() : geo);
}
const box = (w, h, d, mat, x, y, z, ry = 0) => addStatic(new THREE.BoxGeometry(w, h, d), mat, x, y, z, ry);
const cylY = (r, h, seg = 10) => new THREE.CylinderGeometry(r, r, h, seg);
function finishStatic() {
  for (const [mat, geos] of BATCH) {
    for (const g of geos) for (const k of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(k)) g.deleteAttribute(k);
    const m = new THREE.Mesh(mergeGeometries(geos, false), mat);
    m.matrixAutoUpdate = false; m.updateMatrix(); hallRoot.add(m);
    if (mat === M.inlayB || mat === M.inlayS) noRefl(m);   // 바닥에 박은 쇠붙이는 바닥 반사에 넣지 않는다
    geos.forEach((g) => g.dispose());
  }
  BATCH.clear();
}

// ───────────────────────── 바닥: 광택 화강암 타일 ─────────────────────────
// 반사는 흐리게 쓰므로 작은 그림에 찍는다. 그림이 작아진 만큼 덜 흐리게 읽어(밉맵 단계를 낮춰) 보이는 흐림은 같다.
let reflScale = +Q.get("rs") || (LOW ? 0.25 : 0.35);
const mirror = new Reflector(new THREE.PlaneGeometry(W, LEN), {
  clipBias: 0.003, multisample: 0,
  textureWidth: Math.round(innerWidth * DPR * reflScale), textureHeight: Math.round(innerHeight * DPR * reflScale),
});
mirror.rotation.x = -Math.PI / 2; mirror.position.set(0, 0, ZMID); hallRoot.add(mirror);
const REFL = { tRefl: { value: mirror.getRenderTarget().texture }, reflMat: { value: mirror.material.uniforms.textureMatrix.value },
  reflBlur: { value: +Q.get("blur") || 9 }, reflBias: { value: Math.log2(reflScale / 0.5) }, reflDistort: { value: 0.012 }, reflAmt: { value: 1 } };
{
  const rt = mirror.getRenderTarget();
  rt.texture.generateMipmaps = true; rt.texture.minFilter = THREE.LinearMipmapLinearFilter;
  mirror.material.dispose();
  mirror.material = hallMat({ map: TEX.graniteD, normalMap: TEX.graniteN, normalScale: new THREE.Vector2(0.7, 0.7),
    roughness: +Q.get("rough") || 0.2, color: 0xeceae6 }, { refl: REFL });
  // 반사는 보는 카메라에서 한 번만 찍는다(구석 그늘 계산 · 반사 지도 촬영 때는 건너뛴다)
  const base = mirror.onBeforeRender;
  if (Q.has("norefl")) REFL.reflAmt.value = 0;   // 점검용: 거울 반사 끄기
  mirror.onBeforeRender = function (r, s, c) {
    if (s.overrideMaterial || c !== camera || !REFL.reflAmt.value) return;
    const nd = HALL.hallND.value;   // 거울 속은 흐리게 보이므로 조명 계산을 덜 한다
    HALL.hallND.value = Math.min(nd, 3);
    base.call(this, r, s, c);
    HALL.hallND.value = nd;
  };
}

// ───────────────────────── 천장: 텍스 · 평판 조명 · 디퓨저 · 스프링클러 · 감지기 ─────────────────────────
{
  const ceil = new THREE.Mesh(new THREE.PlaneGeometry(W, LEN), M.ceil);
  ceil.rotation.x = Math.PI / 2; ceil.position.set(0, H, ZMID); hallRoot.add(ceil);
  const PZ0 = 3.3, PSTEP = 1.8, PN = Math.floor((PZ0 - (Z_END - 0.3)) / PSTEP) + 1;   // 조명 한가운데가 텍스 한가운데에 오게
  HALL.hallO.value.z = PZ0; HALL.hallS.value.z = -PSTEP; HALL.hallN.value = PN;
  const o = new THREE.Object3D();
  const inst = (geo, mat, list) => {
    const m = new THREE.InstancedMesh(geo, mat, list.length);
    list.forEach(([x, y, zz], i) => { o.position.set(x, y, zz); o.updateMatrix(); m.setMatrixAt(i, o.matrix); });
    m.frustumCulled = false; hallRoot.add(m); return m;
  };
  const lamps = []; for (let k = 0; k < PN; k++) lamps.push(PZ0 - k * PSTEP);
  inst(new THREE.BoxGeometry(0.565, 0.012, 0.565), new THREE.MeshBasicMaterial({ color: HALL.hallC.value.clone() }), lamps.map((zz) => [0, H - 0.0095, zz]));
  inst(new THREE.BoxGeometry(0.6, 0.012, 0.6), M.alu, lamps.map((zz) => [0, H - 0.006, zz]));
  const vents = [], spr = [], det = [];
  for (let zz = 2.1, i = 0; zz > Z_END; zz -= 5.4, i++) vents.push([i % 2 ? 1.2 : -1.2, H - 0.004, zz]);
  for (let zz = Z_START - 0.9; zz > Z_END; zz -= 3.6) for (const sx of [-1.5, 1.5]) spr.push([sx, H - 0.017, zz]);
  for (let zz = Z_START - 2.1; zz > Z_END; zz -= 9) det.push([0.6, H - 0.02, zz]);
  noRefl(inst(new THREE.BoxGeometry(0.595, 0.008, 0.595), M.vent, vents));
  noRefl(inst(new THREE.CylinderGeometry(0.022, 0.03, 0.035, 14), M.steel, spr));
  noRefl(inst(new THREE.CylinderGeometry(0.055, 0.06, 0.04, 20), M.white, det));
}

// ───────────────────────── 벽 · 문 둘레 마감 · 걸레받이 ─────────────────────────
const T_W = 0.24;                              // 벽 두께
const FR = 0.06;                               // 강철 문틀 너비
const HOLE_W = DW + 2 * FR, HOLE_H = DH + FR;  // 벽에 낸 문 구멍
const PORTAL_W = 1.9, PORTAL_H = 2.9, PORTAL_D = 0.025;   // 문 둘레 참나무 마감
for (const side of [-1, 1]) {
  const x = side * (W / 2 + T_W / 2);
  const holes = slots.filter((s) => s.side === side).map((s) => s.z).sort((a, b) => b - a);
  let top = Z_START + 1;
  for (const hz of holes) {
    const a = hz + HOLE_W / 2, b = hz - HOLE_W / 2;
    if (top - a > 0.01) box(T_W, H, top - a, M.wall, x, H / 2, (top + a) / 2);
    box(T_W, H - HOLE_H, HOLE_W, M.wall, x, HOLE_H + (H - HOLE_H) / 2, hz);
    top = b;
  }
  if (top - (Z_END - 1) > 0.01) box(T_W, H, top - (Z_END - 1), M.wall, x, H / 2, (top + Z_END - 1) / 2);
  // 걸레받이(높이 10 cm): 문 둘레 마감 사이에만
  let t2 = Z_START + 1 - T_W / 2;
  const sx = side * (W / 2 - 0.006);
  for (const hz of holes) {
    const a = hz + PORTAL_W / 2;
    if (t2 - a > 0.02) box(0.012, 0.1, t2 - a, M.skirt, sx, 0.05, (t2 + a) / 2);
    t2 = hz - PORTAL_W / 2;
  }
  const end = Z_END - 1 + T_W / 2;
  if (t2 - end > 0.02) box(0.012, 0.1, t2 - end, M.skirt, sx, 0.05, (t2 + end) / 2);
}

// ───────────────────────── 멀리 있는 그림은 만들지 않는다 ─────────────────────────
// 벽 액자와 문 명판은 120장이 넘는다. 다 그려 두면 그래픽 메모리가 300 MB 를 넘고 올리는 동안 화면이 버벅인다.
// 그래서 카메라에서 50 m 안에 들어오면 한 프레임에 하나씩 그려 올리고, 64 m 밖으로 멀어지면 버린다. 그동안은 어두운 한 점 그림을 끼운다.
const PLACE = new THREE.DataTexture(new Uint8Array([20, 24, 41, 255]), 1, 1);
PLACE.colorSpace = THREE.SRGBColorSpace; PLACE.needsUpdate = true;
const LAZY = [];   // {mat, z, make, glow, tex}
function lazyMap(mat, z, make, glow = false) {
  mat.map = PLACE; if (glow) mat.emissiveMap = PLACE;
  LAZY.push({ mat, z, make, glow, tex: null });
}
let lazyGap = 0;
function updateLazy(all = false) {
  if (Q.has("nolazy")) return;
  const cz = mode === "intro" ? Z_START - 0.5 : camera.position.z;   // 첫 화면 동안은 그 끝에 설 자리를 기준으로(날아 들어오며 그리지 않게)
  let near = 0;
  for (const e of LAZY) {
    const d = Math.abs(e.z - cz);
    if (e.tex && d > 64) { e.mat.map = PLACE; if (e.glow) e.mat.emissiveMap = PLACE; e.tex.dispose(); e.tex = null; }
    else if (!e.tex && d < 50) near++;
  }
  if (!near || (!all && near <= 8 && ++lazyGap < 4)) return;   // 걷는 동안은 네 프레임에 한 장씩(한 장에 5~30 ms)
  lazyGap = 0;
  for (let n = all ? near : (near > 8 ? 3 : 1); n > 0; n--) {   // 순간이동으로 한꺼번에 비면 조금 더 빨리
    let best = null, bd = 50;
    for (const e of LAZY) { const d = Math.abs(e.z - cz); if (!e.tex && d < bd) { bd = d; best = e; } }
    if (!best) break;
    const t = best.make(); best.tex = t; best.mat.map = t; if (best.glow) best.mat.emissiveMap = t;
    renderer.initTexture(t);
  }
}

// ───────────────────────── 표지판 그림 ─────────────────────────
function signPlane(w, h, tex, x, y, zc, rotY = 0, glowK = 0) {
  const mat = hallMat({ map: tex, roughness: 0.32 }, { wuv: null });
  if (glowK) { mat.emissiveMap = tex; mat.emissive.setScalar(glowK); }
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  m.position.set(x, y, zc); m.rotation.y = rotY; hallRoot.add(m); return m;
}
function fitFont(g, text, weight, size, maxW, min = 20, fam = '"Noto Sans KR"') {
  let fs = size; g.font = `${weight} ${fs}px ${fam}`;
  while (g.measureText(text).width > maxW && fs > min) { fs -= 2; g.font = `${weight} ${fs}px ${fam}`; }
  return fs;
}
const endTex = () => canvasTex(900, 600, (g, w, h) => {   // 복도 끝 안내판(흰 아크릴)
  g.fillStyle = "#f5f3ef"; g.fillRect(0, 0, w, h);
  g.fillStyle = "#1f2126"; g.fillRect(0, 0, w, 16);
  g.textAlign = "left"; g.textBaseline = "alphabetic";
  g.fillStyle = "#1f2126"; fitFont(g, "3차원 수학 체험센터", 700, 76, w - 110, 40, '"Gowun Batang"'); g.fillText("3차원 수학 체험센터", 56, 150);
  g.fillStyle = "#5c606a"; g.font = '500 38px "Noto Sans KR"'; g.fillText(`${P.length}개의 방 · 여기가 복도 끝입니다`, 56, 232);
  g.fillStyle = "#30333a"; g.font = '400 34px "Noto Sans KR"';
  g.fillText("뒤로 돌아 다른 문을 열어 보세요.", 56, 330);
  g.fillText("숫자키 1~8 로 분야 앞에 바로 갈 수 있습니다.", 56, 384);
  g.font = `400 52px ${EMOJI}`; g.fillText(CATS.map((c) => c.icon).join("  "), 56, 500);
});
const welcomeTex = () => canvasTex(1600, 260, (g, w, h) => {   // 입구 안쪽 위의 글자판
  g.fillStyle = "#26282d"; g.fillRect(0, 0, w, h);
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "#efe9de"; g.font = '700 104px "Gowun Batang"'; g.fillText("3차원 수학 체험센터", w / 2, 108);
  g.fillStyle = "#b9b2a6"; g.font = '400 40px "Noto Sans KR"'; g.fillText("Babylon.js · three.js 수학 시각화 체험센터", w / 2, 205);
});
function exitTexOf(text) {   // 녹색 비상구 표지(사람이 달려 나가는 그림)
  return canvasTex(640, 240, (g, w, h) => {
    g.fillStyle = "#0b8a3e"; g.fillRect(0, 0, w, h);
    g.strokeStyle = "#ffffff"; g.lineWidth = 8; g.strokeRect(14, 14, w - 28, h - 28);
    const s = 150, x = 120, y = h / 2 + 6;
    g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = "#fff"; g.fillStyle = "#fff"; g.lineWidth = s * 0.12;
    g.beginPath(); g.arc(x + s * 0.2, y - s * 0.42, s * 0.1, 0, Math.PI * 2); g.fill();
    const seg = (pts) => { g.beginPath(); pts.forEach(([a, b], i) => (i ? g.lineTo(x + a * s, y + b * s) : g.moveTo(x + a * s, y + b * s))); g.stroke(); };
    seg([[0.12, -0.28], [-0.04, 0.02]]); seg([[0.1, -0.24], [0.3, -0.12], [0.42, -0.22]]); seg([[0.08, -0.22], [-0.12, -0.16], [-0.24, -0.28]]);
    seg([[-0.04, 0.02], [0.16, 0.2], [0.1, 0.42]]); seg([[-0.04, 0.02], [-0.18, 0.22], [-0.4, 0.26]]);
    g.textAlign = "left"; g.textBaseline = "middle"; g.font = '700 74px "Noto Sans KR"'; g.fillText(text, 250, h / 2 + 4);
  });
}

// ───────────────────────── 분야 표지: 천장에 매단 양면 광고판 ─────────────────────────
function addArch(cat, zc) {
  const n = P.filter((p) => p.c === cat.id).length, sy = 2.72, sz = zc - 0.1;
  const tex = canvasTex(1200, 220, (g, w, h) => {
    g.fillStyle = "#f6f5f2"; g.fillRect(0, 0, w, h);
    g.fillStyle = cat.color; g.fillRect(0, 0, 190, h);
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = `400 104px ${EMOJI}`; g.fillText(cat.icon, 95, h / 2 + 6);
    g.textAlign = "left"; g.fillStyle = "#1d1f24"; fitFont(g, cat.name, 700, 96, w - 470, 50); g.fillText(cat.name, 236, h / 2 + 6);
    g.textAlign = "right"; g.fillStyle = "#6a6e78"; g.font = '500 40px "Noto Sans KR"'; g.fillText(`${n}개의 방`, w - 44, h / 2 + 6);
  });
  box(2.4, 0.44, 0.06, M.alu, 0, sy, sz);
  for (const cx of [-0.95, 0.95]) addStatic(cylY(0.003, H - sy - 0.22, 6), M.steel, cx, (H + sy + 0.22) / 2, sz);
  // 속에 등이 든 광고판: 앞면은 무광 필름이라 천장 조명이 번들거리며 비치지 않는다(비치면 글자가 회색으로 바랜다)
  const mat = hallMat({ map: tex, roughness: 0.6, envMapIntensity: 0.15 }, { wuv: null });
  mat.emissiveMap = tex; mat.emissive.setScalar(0.55);
  const faces = [1, -1].map((dz) => { const g = new THREE.PlaneGeometry(2.34, 0.38); if (dz < 0) g.rotateY(Math.PI); return g.translate(0, sy, sz + dz * 0.0312); });
  hallRoot.add(new THREE.Mesh(mergeGeometries(faces), mat));
}

// ───────────────────────── 문 ─────────────────────────
// 문짝과 손잡이는 57개를 한 번에 그린다(InstancedMesh). 돌아가는 축(hinge)의 각도가 바뀌면 그 문만 고쳐 준다.
const doors = [];      // doors[k] = {k, side, z, cat, hinge, hot(on)}
const hitMeshes = [];  // 누를 수 있는 곳(보이지 않는 상자)
const SIGNS = [];      // 돌출 명패: 다 모은 뒤 한 장의 그림판에 그려 한 번에 그린다
const DETAIL = [];     // 가까이 있을 때만 그리는 작은 물체 {o, z}
const HINGES = [];     // {hinge, r}
const HIT_MAT = new THREE.MeshBasicMaterial();
const LT = 0.045, LW = DW - 0.008, LH = DH - 0.008, HZ = -DW + 0.075;   // 문짝 두께 · 너비 · 높이, 손잡이 자리
let leafIM = null, hwIM = null;
function plateTex(p, cat) {   // 문에 붙인 검은 아크릴 명판: 개념 그림 + 방 이름
  return canvasTex(400, 532, (g) => {
    g.scale(400 / 512, 532 / 680);
    const w = 512, h = 680;
    g.fillStyle = "#15171c"; g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(w / 2, 250, 20, w / 2, 250, 270);
    gr.addColorStop(0, cat.color + "30"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = cat.color; g.fillRect(0, 0, w, 12);
    g.save(); g.translate(w / 2, 250); g.scale(1.1, 1.1); g.beginPath(); g.arc(0, 0, 147, 0, Math.PI * 2); g.clip(); const drew = drawArt(g, p); g.restore();
    g.strokeStyle = cat.color; g.globalAlpha = 0.6; g.lineWidth = 3; g.beginPath(); g.arc(w / 2, 250, 166, 0, Math.PI * 2); g.stroke(); g.globalAlpha = 1;
    g.textAlign = "center";
    if (!drew) { g.textBaseline = "middle"; g.font = `400 150px ${EMOJI}`; g.fillText(p.i, w / 2, 256); }
    g.textBaseline = "alphabetic"; g.fillStyle = "#f3f1ec"; g.font = '700 44px "Noto Sans KR"';
    let lines = wrapText(g, p.n, w - 64);
    if (lines.length > 2) { g.font = '700 36px "Noto Sans KR"'; lines = wrapText(g, p.n, w - 56).slice(0, 2); }
    lines.forEach((ln, i) => g.fillText(ln, w / 2, (lines.length > 1 ? 494 : 520) + i * 54));
    g.fillStyle = "#8e94a2"; g.font = '500 26px "Noto Sans KR"'; g.fillText(cat.name, w / 2, h - 40);
  });
}
function addDoor(s) {
  const p = P[s.k], cat = catOf(p.c), sd = s.side, xw = sd * W / 2;
  // 문 둘레 참나무 마감(벽에서 2.5 cm 나옴)
  const pw = (PORTAL_W - HOLE_W) / 2, px = xw - sd * PORTAL_D / 2;
  box(PORTAL_D, PORTAL_H, pw, M.oak, px, PORTAL_H / 2, s.z + HOLE_W / 2 + pw / 2);
  box(PORTAL_D, PORTAL_H, pw, M.oak, px, PORTAL_H / 2, s.z - HOLE_W / 2 - pw / 2);
  box(PORTAL_D, PORTAL_H - HOLE_H, HOLE_W, M.oak, px, HOLE_H + (PORTAL_H - HOLE_H) / 2, s.z);
  // 강철 문틀: 벽 두께를 감싼다
  const fd = T_W + PORTAL_D + 0.006, fx = xw + sd * (T_W - PORTAL_D - 0.006) / 2;
  box(fd, HOLE_H, FR, M.frame, fx, HOLE_H / 2, s.z + DW / 2 + FR / 2);
  box(fd, HOLE_H, FR, M.frame, fx, HOLE_H / 2, s.z - DW / 2 - FR / 2);
  box(fd, FR, DW, M.frame, fx, DH + FR / 2, s.z);
  // 문짝이 도는 축: 복도 쪽 면에서 5 cm 들어간 곳. 문은 방 안쪽으로 열린다
  const hinge = new THREE.Group(); hinge.position.set(xw + sd * (0.05 + LT / 2), 0, s.z + DW / 2); hallRoot.add(hinge);
  HINGES.push({ hinge, r: NaN });
  // 명판(복도 쪽 면)
  const pm = hallMat({ map: PLACE, roughness: 0.2 }, { wuv: null });
  lazyMap(pm, s.z, () => plateTex(p, cat), true);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.611), pm);
  plate.position.set(-sd * (LT / 2 + 0.002), 1.5, -DW / 2); plate.rotation.y = sd > 0 ? -Math.PI / 2 : Math.PI / 2; hinge.add(noRefl(plate));
  DETAIL.push({ o: plate, z: s.z });
  // 돌출 명패(복도 쪽으로 62 cm 나온 양면 표지)
  const sy = 2.62, sx = xw - sd * (0.05 + 0.31);
  box(0.62, 0.17, 0.026, M.alu, sx, sy, s.z);
  box(0.05, 0.05, 0.05, M.alu, xw - sd * 0.025, sy, s.z);
  SIGNS.push({ p, cat, x: sx, y: sy, z: s.z });
  // 누를 곳: 문 둘레와 돌출 명패
  for (const [w, h, d, x, y] of [[0.14, PORTAL_H, PORTAL_W, xw - sd * 0.07, PORTAL_H / 2], [0.66, 0.22, 0.08, sx, sy]]) {
    const hit = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), HIT_MAT);
    hit.position.set(x, y, s.z); hit.visible = false; hit.userData.k = s.k; hallRoot.add(hit); hitMeshes.push(hit);
  }
  doors[s.k] = { ...s, hinge, hot(on) { pm.emissive.setScalar(on ? 0.55 : 0); } };
}
function buildDoors() {   // 문짝 · 손잡이(양쪽 면) · 발차기판을 모든 문에 한꺼번에
  const leafGeo = new THREE.BoxGeometry(LT, LH, LW).translate(0, LH / 2 + 0.004, -DW / 2);
  const hw = [];
  for (const f of [-1, 1]) {
    const o = f * LT / 2;
    hw.push(cylY(0.028, 0.012, 24).rotateZ(Math.PI / 2).translate(o + f * 0.006, 1.0, HZ));
    hw.push(cylY(0.0105, 0.07, 12).rotateZ(Math.PI / 2).translate(o + f * 0.035, 1.0, HZ));
    hw.push(cylY(0.011, 0.13, 12).rotateX(Math.PI / 2).translate(o + f * 0.062, 1.0, HZ + 0.058));
    hw.push(new THREE.BoxGeometry(0.003, 0.25, LW - 0.06).translate(o + f * 0.0015, 0.135, -DW / 2));
  }
  leafIM = new THREE.InstancedMesh(leafGeo, M.leaf, HINGES.length);
  hwIM = new THREE.InstancedMesh(mergeGeometries(hw.map((g) => (g.index ? g.toNonIndexed() : g))), M.steel, HINGES.length);
  for (const m of [leafIM, hwIM]) { m.frustumCulled = false; hallRoot.add(m); }
  noRefl(hwIM);
  syncDoors();
}
function syncDoors() {
  let ch = false;
  HINGES.forEach((d, i) => {
    const r = d.hinge.rotation.y; if (r === d.r) return;
    d.r = r; d.hinge.updateMatrix(); leafIM.setMatrixAt(i, d.hinge.matrix); hwIM.setMatrixAt(i, d.hinge.matrix); ch = true;
  });
  if (ch) leafIM.instanceMatrix.needsUpdate = hwIM.instanceMatrix.needsUpdate = true;
}
function buildSigns() {   // 돌출 명패 57개를 한 장(4열)에 그리고, 앞뒤 면을 한 덩어리로 합친다
  const CW = 512, CH = 140, COLS = 4, rows = Math.ceil(SIGNS.length / COLS);
  const tex = canvasTex(CW * COLS, CH * rows, (g) => {
    SIGNS.forEach(({ p, cat }, i) => {
      const x0 = (i % COLS) * CW, y0 = Math.floor(i / COLS) * CH;
      g.fillStyle = "#f7f6f3"; g.fillRect(x0, y0, CW, CH);
      g.fillStyle = cat.color; g.fillRect(x0, y0 + CH - 14, CW, 14);
      g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#1e2025";
      fitFont(g, p.n, 700, 50, CW - 40, 24); g.fillText(p.n, x0 + CW / 2, y0 + CH / 2 - 6);
    });
  });
  const geos = [];
  SIGNS.forEach(({ x, y, z }, i) => {
    const u0 = (i % COLS) / COLS, u1 = u0 + 1 / COLS, v1 = 1 - Math.floor(i / COLS) / rows, v0 = v1 - 1 / rows;
    for (const dz of [1, -1]) {
      const g = new THREE.PlaneGeometry(0.6, 0.15), uv = g.attributes.uv;
      for (let j = 0; j < uv.count; j++) uv.setXY(j, uv.getX(j) ? u1 : u0, uv.getY(j) ? v1 : v0);
      if (dz < 0) g.rotateY(Math.PI);
      g.translate(x, y, z + dz * 0.0135); geos.push(g);
    }
  });
  const mat = hallMat({ map: tex, roughness: 0.6, envMapIntensity: 0.2 }, { wuv: null });
  mat.emissiveMap = tex; mat.emissive.setScalar(0.22);
  hallRoot.add(new THREE.Mesh(mergeGeometries(geos), mat));
}

// ───────────────────────── 방 ─────────────────────────
const RD = 7.5, RW = 7.8;   // 방 깊이 · 너비
let room = null;
const RM = {   // 방 안 재질: 복도 조명 대신 방 천장의 조명 둘로 비춘다
  floor: hallMat({ map: TEX.oakD, normalMap: TEX.oakN, roughnessMap: TEX.oakR, roughness: 0.55, color: 0xc9b29a }, { room: true }),
  wall: hallMat({ map: TEX.plasterD, normalMap: TEX.plasterN, normalScale: new THREE.Vector2(0.55, 0.55), roughness: 0.93 }, { room: true }),
  ceil: hallMat({ map: ceilTex, roughness: 0.96 }, { room: true }),
  white: hallMat({ color: 0xf3f1ec, roughness: 0.6 }, { wuv: null, room: true }),
  black: hallMat({ color: 0x111214, roughness: 0.35, metalness: 0.4 }, { wuv: null, room: true }),
  brass: hallMat({ color: 0xd2ab66, roughness: 0.28, metalness: 1 }, { wuv: null, room: true }),
  lit: new THREE.MeshBasicMaterial({ color: HALL.hallC.value.clone() }),
  // 화면과 비상구 표지는 방마다 그림만 바꿔 끼운다(재질을 새로 만들면 셰이더도 새로 만들어야 해서 방에 들어설 때 멈칫한다)
  screen: new THREE.MeshBasicMaterial({ map: new THREE.Texture(), color: new THREE.Color().setScalar(1.6) }),
  exit: new THREE.MeshBasicMaterial({ map: new THREE.Texture(), color: new THREE.Color().setScalar(2.2) }),
};
function screenTex(p, cat) {
  return canvasTex(2048, 1152, (g, w, h) => {
    g.fillStyle = "#070a14"; g.fillRect(0, 0, w, h);
    const gr = g.createRadialGradient(w * .3, h * .3, 50, w * .3, h * .3, w * .8);
    gr.addColorStop(0, cat.color + "30"); gr.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = cat.color; g.fillRect(130, 1060, 260, 10);
    g.textBaseline = "alphabetic";
    g.save(); g.translate(250, 250); g.scale(0.82, 0.82); g.beginPath(); g.arc(0, 0, 147, 0, Math.PI * 2); g.clip(); const drew = drawArt(g, p); g.restore();
    if (!drew) { g.font = `400 230px ${EMOJI}`; g.fillText(p.i, 120, 360); }
    g.fillStyle = cat.color; g.font = '700 52px "Noto Sans KR"'; g.fillText(`${cat.icon}  ${cat.name}`, 440, 190);
    g.fillStyle = "#e8ebf6"; fitFont(g, p.n, 900, 116, w - 560, 70); g.fillText(p.n, 440, 330);
    g.fillStyle = "#b2b9d6"; g.font = '400 62px "Noto Sans KR"';
    wrapText(g, p.d, w - 260).slice(0, 4).forEach((ln, i) => g.fillText(ln, 130, 560 + i * 94));
    g.fillStyle = "#8a92b5"; g.font = '500 46px "Noto Sans KR"'; g.fillText(p.l, 130, 1010);
    g.fillStyle = cat.color; rrect(g, w - 720, 900, 600, 130, 65); g.fill();
    g.fillStyle = "#0a0d1c"; g.font = '700 56px "Noto Sans KR"'; g.textAlign = "center"; g.fillText("▶ 체험관 열기", w - 420, 985);
  });
}
function buildRoom(d, attach = true) {
  const p = P[d.k], cat = catOf(p.c), s = d.side;
  const grp = new THREE.Group(), own = [];
  const cx = s * (W / 2 + T_W + RD / 2), farX = s * (W / 2 + T_W + RD), face = s > 0 ? -Math.PI / 2 : Math.PI / 2;
  const add = (geo, mat, x, y, zz, rx = 0, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, zz); m.rotation.set(rx, ry, 0); grp.add(m); own.push(geo); return m; };
  add(new THREE.PlaneGeometry(RD, RW), RM.floor, cx, 0, d.z, -Math.PI / 2);
  add(new THREE.PlaneGeometry(RD, RW), RM.ceil, cx, H, d.z, Math.PI / 2);
  for (const sz of [-1, 1]) add(new THREE.PlaneGeometry(RD, H), RM.wall, cx, H / 2, d.z + sz * RW / 2, 0, sz > 0 ? Math.PI : 0);
  add(new THREE.PlaneGeometry(RW, H), RM.wall, farX, H / 2, d.z, 0, face);
  for (const sz of [-1, 1]) add(new THREE.BoxGeometry(RD, 0.1, 0.012), RM.black, cx, 0.05, d.z + sz * (RW / 2 - 0.006));   // 걸레받이
  // 천장 조명 둘(셰이더에서 면광원으로 계산한다)
  for (const k of [-1, 1]) add(new THREE.BoxGeometry(1.2, 0.012, 0.6), RM.lit, cx + k * 1.7, H - 0.006, d.z);
  if (attach) { ROOM.hallO.value.set(cx - 1.7, H - 0.013, d.z); ROOM.hallC.value.copy(HALL.hallC.value).multiplyScalar(0.95); }
  // 안쪽 벽의 큰 화면
  add(new THREE.BoxGeometry(0.06, 2.42, 4.18), RM.black, farX - s * 0.03, 1.62, d.z);
  const st = screenTex(p, cat); own.push(st); if (attach) RM.screen.map = st;
  const scr = add(new THREE.PlaneGeometry(4.04, 2.27), RM.screen, farX - s * 0.062, 1.62, d.z, 0, face);
  // 들어온 문 위의 녹색 비상구 표지(누르면 복도로)
  const et = exitTexOf("← 복도로"); own.push(et); if (attach) RM.exit.map = et;
  add(new THREE.BoxGeometry(0.06, 0.26, 0.66), RM.white, s * (W / 2 + T_W + 0.03), DH + 0.4, d.z);
  const ex = add(new THREE.PlaneGeometry(0.62, 0.232), RM.exit, s * (W / 2 + T_W + 0.061), DH + 0.4, d.z, 0, -face);
  // 받침대 위에서 도는 놋쇠 정다면체
  const deco = [-1, 1].map((k, i) => {
    const px = farX - s * 1.25, pz = d.z + k * 2.7;
    add(new THREE.BoxGeometry(0.5, 1.0, 0.5), RM.white, px, 0.5, pz);
    return add(i ? new THREE.DodecahedronGeometry(0.26) : new THREE.IcosahedronGeometry(0.27), RM.brass, px, 1.33, pz);
  });
  if (attach) hallRoot.add(grp);
  return { grp, own, scr, ex, deco };
}
function disposeRoom() {
  if (!room) return;
  hallRoot.remove(room.grp);
  room.own.forEach((x) => x.dispose());   // 방마다 새로 만든 모양과 그림만 버린다(재질은 다음 방에서 다시 쓴다)
  ROOM.hallC.value.setRGB(0, 0, 0);
  room = null;
}

// ───────────────────────── 복도 끝과 입구 ─────────────────────────
let backWall = null;
function daylightTex() {   // 젖빛 유리 너머의 낮빛
  return canvasTex(256, 512, (g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h);
    gr.addColorStop(0, "#f4f8ff"); gr.addColorStop(0.55, "#e9eef4"); gr.addColorStop(1, "#d9d6cf");
    g.fillStyle = gr; g.fillRect(0, 0, w, h);
    const r = aRng(5); for (let i = 0; i < 1800; i++) { g.fillStyle = `rgba(255,255,255,${r() * 0.1})`; g.fillRect(r() * w, r() * h, 2, 2); }
  });
}
function addExtinguishers() {   // 소화기와 그 위 표지: 네 줄마다 양쪽 벽을 번갈아
  const rows = [...new Set(slots.map((s) => s.z))];
  const geos = [];
  const sign = canvasTex(256, 112, (g, w, h) => {
    g.fillStyle = "#c8141c"; g.fillRect(0, 0, w, h);
    g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "middle"; g.font = '700 58px "Noto Sans KR"'; g.fillText("소화기", w / 2, h / 2 + 3);
  });
  rows.forEach((rz, i) => {
    if (i % 4 !== 1) return;
    const sd = (i >> 2) % 2 ? 1 : -1, x = sd * (W / 2 - 0.1), zz = rz - 1.26;
    addStatic(cylY(0.075, 0.4, 24), M.red, x, 0.26, zz);
    addStatic(new THREE.SphereGeometry(0.075, 24, 8, 0, Math.PI * 2, 0, Math.PI / 2), M.red, x, 0.46, zz);
    addStatic(cylY(0.077, 0.06, 24), M.black, x, 0.03, zz);
    addStatic(cylY(0.018, 0.07, 12), M.black, x, 0.565, zz);
    box(0.13, 0.012, 0.026, M.black, x - sd * 0.02, 0.6, zz);
    addStatic(cylY(0.009, 0.32, 8), M.black, x, 0.33, zz + 0.082);
    const g = new THREE.PlaneGeometry(0.26, 0.114); g.rotateY(sd > 0 ? -Math.PI / 2 : Math.PI / 2); g.translate(sd * (W / 2 - 0.004), 1.02, zz); geos.push(g);
  });
  if (geos.length) hallRoot.add(new THREE.Mesh(mergeGeometries(geos), hallMat({ map: sign, roughness: 0.4 }, { wuv: null })));
}
function addEnds() {
  addExtinguishers();
  // 복도 끝 벽: 젖빛 유리창, 그 옆의 안내판, 창 아래 긴 의자
  const ze = Z_END - 1, zi = ze + T_W / 2, X = W / 2 + T_W;
  const wx0 = -1.75, wx1 = 0.45, wy0 = 0.9, wy1 = 2.75, wc = (wx0 + wx1) / 2;
  box(2 * X, wy0, T_W, M.wall, 0, wy0 / 2, ze);
  box(2 * X, H - wy1, T_W, M.wall, 0, (H + wy1) / 2, ze);
  box(wx0 + X, wy1 - wy0, T_W, M.wall, (wx0 - X) / 2, (wy0 + wy1) / 2, ze);
  box(X - wx1, wy1 - wy0, T_W, M.wall, (wx1 + X) / 2, (wy0 + wy1) / 2, ze);
  const glass = new THREE.MeshBasicMaterial({ map: daylightTex(), color: new THREE.Color().setScalar(5.5) });
  const gm = new THREE.Mesh(new THREE.PlaneGeometry(wx1 - wx0, wy1 - wy0), glass); gm.position.set(wc, (wy0 + wy1) / 2, ze - 0.02); hallRoot.add(gm);
  for (const [w, h, x, y] of [[wx1 - wx0 + 0.1, 0.05, wc, wy0], [wx1 - wx0 + 0.1, 0.05, wc, wy1], [0.05, wy1 - wy0, wx0, (wy0 + wy1) / 2], [0.05, wy1 - wy0, wx1, (wy0 + wy1) / 2], [0.04, wy1 - wy0, wc, (wy0 + wy1) / 2]])
    box(w, h, 0.09, M.frame, x, y, zi - 0.02);
  box(wx1 - wx0 + 0.16, 0.03, 0.22, M.white, wc, wy0 - 0.005, zi + 0.08);   // 창턱
  signPlane(0.9, 0.6, endTex(), 1.35, 1.5, zi + 0.012);
  box(0.92, 0.62, 0.012, M.frame, 1.35, 1.5, zi + 0.004);   // 안내판 뒤판
  // 긴 의자(참나무 판 + 강철 다리)
  box(1.8, 0.045, 0.42, M.oak, wc, 0.45, zi + 0.45);
  for (const lx of [-0.75, 0.75]) for (const lz of [0.28, 0.62]) box(0.04, 0.43, 0.04, M.steel, wc + lx, 0.215, zi + lz);
  // 입구 벽(첫 화면에서는 카메라가 이 벽을 지나 들어오므로 따로 둔다): 젖빛 유리문 둘, 위에 글자판과 비상구 표지
  backWall = new THREE.Group(); hallRoot.add(backWall);
  const zb = Z_START + 1, zf = zb - T_W / 2, dw = 2.0, dh = 2.45;
  const put = (geo, mat, x, y, zz, ry = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, zz); m.rotation.y = ry; backWall.add(m); return m; };
  put(new THREE.BoxGeometry(X - dw / 2, H, T_W), M.wall, -(X + dw / 2) / 2, H / 2, zb);
  put(new THREE.BoxGeometry(X - dw / 2, H, T_W), M.wall, (X + dw / 2) / 2, H / 2, zb);
  put(new THREE.BoxGeometry(dw, H - dh, T_W), M.wall, 0, (H + dh) / 2, zb);
  put(new THREE.PlaneGeometry(dw, dh), new THREE.MeshBasicMaterial({ map: daylightTex(), color: new THREE.Color().setScalar(4.2) }), 0, dh / 2, zb + 0.03, Math.PI);
  for (const [w, h, x, y] of [[0.06, dh, -dw / 2, dh / 2], [0.06, dh, dw / 2, dh / 2], [0.05, dh, 0, dh / 2], [dw, 0.07, 0, dh], [dw, 0.12, 0, 0.06]])
    put(new THREE.BoxGeometry(w, h, 0.08), M.frame, x, y, zf - 0.01);
  for (const sx of [-0.12, 0.12]) put(new THREE.BoxGeometry(0.03, 0.03, 1.1).rotateX(Math.PI / 2), M.steel, sx, 1.05, zf - 0.07);   // 미는 손잡이
  put(new THREE.PlaneGeometry(2.6, 0.4225), hallMat({ map: welcomeTex(), roughness: 0.4 }, { wuv: null }), 0, dh + 0.42, zf - 0.005, Math.PI);
  put(new THREE.PlaneGeometry(0.5, 0.1875), new THREE.MeshBasicMaterial({ map: exitTexOf("비상구"), color: new THREE.Color().setScalar(2.2) }), 1.55, 2.62, zf - 0.03, Math.PI);
  put(new THREE.BoxGeometry(0.54, 0.22, 0.05), M.white, 1.55, 2.62, zf - 0.002);
}

// ───────────────────────── 다 지은 뒤 · 매 프레임 ─────────────────────────
function finishHall() {
  buildDoors();
  buildSigns();
  finishStatic();
}
// 복도 한가운데에서 사방을 찍어 문 손잡이 · 액자 유리 · 금속에 비칠 반사 지도로 쓴다.
// 재질 사진이 다 오고 미리 올리기가 끝난 뒤, 한 프레임에 한 면씩 여섯 프레임에 나누어 찍는다(첫 화면이 멈칫하지 않게).
const roomEnv = scene.environment;   // 첫 화면의 금빛 글자는 처음 반사 지도를 계속 쓴다
let envJob = null;
function startEnvCapture() {
  const crt = new THREE.WebGLCubeRenderTarget(256, { type: THREE.HalfFloatType });
  const cc = new THREE.CubeCamera(0.05, 300, crt); cc.position.set(0, 1.7, Z_START - 13);
  cc.coordinateSystem = renderer.coordinateSystem; cc.updateCoordinateSystem(); cc.updateMatrixWorld(true);
  envJob = { crt, cc, face: 0 };
}
function stepEnv() {
  const j = envJob; if (!j) return;
  const rt = renderer.getRenderTarget(), vis = [hallRoot.visible, backWall.visible];
  const ra = REFL.reflAmt.value;
  hallRoot.visible = backWall.visible = true; REFL.reflAmt.value = 0;
  renderer.setRenderTarget(j.crt, j.face); renderer.render(scene, j.cc.children[j.face]);
  renderer.setRenderTarget(rt); [hallRoot.visible, backWall.visible] = vis; REFL.reflAmt.value = ra;
  if (++j.face < 6) return;
  const old = scene.environment;
  scene.environment = pmrem.fromCubemap(j.crt.texture).texture;
  j.crt.dispose(); if (old && old !== roomEnv) old.dispose();
  envJob = null;
}
// 그림(재질 사진 · 글자판)을 미리 그래픽 메모리에 올려 두는 줄: 입구에서 가까운 것부터 한 프레임에 몇 장씩
const UPQ = [];
let texDone = false, upDone = null;
const uploadsDone = new Promise((r) => { upDone = r; });
texReady.then(() => { texDone = true; });
function queueUploads() {
  const seen = new Set(), list = [], wp = new THREE.Vector3();
  hallRoot.traverse((o) => {
    const m = o.material; if (!m || Array.isArray(m)) return;
    for (const k of ["map", "normalMap", "roughnessMap", "emissiveMap"]) {
      const t = m[k]; if (!t || seen.has(t)) continue;
      seen.add(t); o.getWorldPosition(wp); list.push({ t, d: o.isInstancedMesh ? 0 : Math.abs(wp.z - Z_START) });
    }
  });
  list.sort((a, b) => a.d - b.d).forEach((e) => UPQ.push(e.t));
}
function pumpUploads(n) {
  for (let tries = UPQ.length + 8; n > 0 && tries > 0 && UPQ.length; tries--) {
    const t = UPQ.shift();
    if (t.version === 0) { if (!texDone) UPQ.push(t); continue; }       // 사진이 아직 오는 중(끝내 안 오면 버린다)
    if (renderer.properties.get(t).__version === t.version) continue;  // 이미 올라가 있다
    renderer.initTexture(t); n--;
  }
  if (!UPQ.length && upDone) { upDone(); upDone = null; }
}
// 셰이더는 시작할 때 한 번에 만들어 둔다. 장면의 조명 구성이 늘 같으므로(반구광 하나) 첫 화면 · 복도 · 방이 모두 같은 셰이더를 쓴다.
// 그래픽 드라이버가 뒤에서 만드는 동안 첫 화면은 계속 움직이고, 복도는 다 된 뒤에 드러난다.
let hallReady = false;
function compileFor(obj, target = scene) {   // 장면을 실제로 그리는 대상(합성기 버퍼)에 맞춰 셰이더를 만든다
  const rt = renderer.getRenderTarget(); renderer.setRenderTarget(composer.readBuffer);
  try { return renderer.compileAsync(obj, camera, target); } finally { renderer.setRenderTarget(rt); }
}
// 시작하자마자(글꼴을 받는 동안) 셰이더를 만들기 시작한다. 복도는 아직 짓기 전이므로 같은 종류의 재질을 단 견본으로 만든다.
// 견본의 재질은 버리지 않는다(버리면 같은 셰이더를 쓰는 재질이 아직 없을 때 셰이더도 함께 지워진다).
const PRIME = new THREE.Group();
function primeHall() {
  const geo = new THREE.BoxGeometry(0.01, 0.01, 0.01), D = new THREE.Texture();
  const one = [...Object.values(M), ...Object.values(RM), mirror.material,
    hallMat({ map: D, roughness: 0.32 }, { wuv: null }),                    // 액자 · 바닥 숫자판 · 안내판
    hallMat({ map: D, emissiveMap: D, roughness: 0.2 }, { wuv: null }),     // 문 명판
    new THREE.MeshBasicMaterial({ map: D }), new THREE.MeshBasicMaterial()];
  for (const m of one) PRIME.add(m === mirror.material ? noRefl(new THREE.Mesh(geo, m)) : new THREE.Mesh(geo, m));   // 거울 재질 견본이 거울 속에 찍히면 제 그림을 읽으며 그리게 된다
  for (const m of [M.leaf, M.steel, M.alu, M.vent, M.white, M.brass, new THREE.MeshBasicMaterial()])
    PRIME.add(new THREE.InstancedMesh(geo, m, 1));
  const rt = renderer.getRenderTarget(); renderer.setRenderTarget(composer.readBuffer);
  pmrem.compileCubemapShader();   // 반사 지도를 찍은 뒤 쓰는 셰이더(그릴 대상에 맞춰)
  renderer.setRenderTarget(rt);
  return Promise.all([compileFor(PRIME), primePost()]);
}
function primePost() {   // 후처리 셰이더도 미리 만든다(처음 그릴 때 한꺼번에 만들면 0.5 초쯤 멈춘다)
  output.material.defines = {};   // OutputPass 가 처음 그릴 때 정하는 값을 미리 정해 둔다
  if (THREE.ColorManagement.getTransfer(renderer.outputColorSpace) === THREE.SRGBTransfer) output.material.defines.SRGB_TRANSFER = "";
  if (renderer.toneMapping === THREE.AgXToneMapping) output.material.defines.AGX_TONE_MAPPING = "";
  output._outputColorSpace = renderer.outputColorSpace; output._toneMapping = renderer.toneMapping; output.material.needsUpdate = true;
  const g = new THREE.Group(), quad = new THREE.PlaneGeometry(2, 2);
  for (const m of [scenePass.copy.material, gtao.gtaoMaterial, gtao.pdMaterial, gtao.blendMaterial, bloom.materialHighPassFilter,
    ...bloom.separableBlurMaterials, bloom.compositeMaterial, bloom.blendMaterial, output.material]) if (m) g.add(new THREE.Mesh(quad, m));
  return compileFor(g, new THREE.Scene());   // 후처리는 조명 없는 장면으로 그리므로 셰이더 열쇠도 조명 없이
}
// 셰이더가 다 만들어져도 그래픽 드라이버는 처음 그릴 때 마저 준비한다(그동안 화면이 멈춘다). 그래서 덮개 뒤에서 한 번 그려 둔다.
function warmDraw() {
  const vis = hallRoot.visible;
  PRIME.traverse((o) => { o.frustumCulled = false; });
  scene.add(PRIME); hallRoot.visible = true;
  composer.render(0);
  scene.remove(PRIME); hallRoot.visible = vis;
}
function warmHall() {
  const t0 = performance.now(), jobs = [];
  try { jobs.push(compileFor(hallRoot)); }   // 견본이 이미 만든 셰이더는 다시 만들지 않는다
  catch (e) { console.warn("warm", e); }
  queueUploads();
  const done = Promise.race([Promise.all(jobs), new Promise((r) => setTimeout(r, 9000))]).catch((e) => console.warn("warm", e)).then(() => {
    hallReady = true;
    if (Q.has("dbg")) console.log("warm ms", Math.round(performance.now() - t0));
  });
  if (!Q.has("noenv")) Promise.all([texReady, done, uploadsDone]).then(startEnvCapture);
  return done;
}
function updateDetail() {
  const cz = camera.position.z;
  for (const d of DETAIL) { const v = Math.abs(d.z - cz) < 48; if (d.o.visible !== v) d.o.visible = v; }
}
const DBG = Q.has("dbg") ? [] : null;   // 점검용: [시각, 그림 올리기 ms, 그리기 ms]
// 복도를 걷기 시작하면 한 프레임에 그래픽 카드가 쓰는 시간을 재서(재는 기능이 없으면 프레임 간격으로),
// 60 프레임을 못 맞추면 해상도 → 구석 그늘 → 계단 현상 줄이기(MSAA) → 반사 · 번짐 순으로 하나씩 덜어 낸다.
const TQ = gl.getExtension("EXT_disjoint_timer_query_webgl2");
const perf = { n: 0, t0: 0, skip: 40, gpu: [], qs: [], done: Q.has("hq") };
function degrade() {
  if (DPR > 1) DPR = 1;
  else if (gtao.enabled) gtao.enabled = false;
  else if (scenePass.rt.samples) { scenePass.rt.samples = 0; scenePass.rt.dispose(); }
  else { reflScale = 0.25; REFL.reflBias.value = Math.log2(reflScale / 0.5); bloom.enabled = false; DPR = Math.min(DPR, 0.8); perf.done = true; }
  resizeHall();
}
function perfTick(probe) {
  while (perf.qs.length && gl.getQueryParameter(perf.qs[0], gl.QUERY_RESULT_AVAILABLE)) {   // 몇 프레임 늦게 나온다
    const q = perf.qs.shift();
    if (!gl.getParameter(TQ.GPU_DISJOINT_EXT)) perf.gpu.push(gl.getQueryParameter(q, gl.QUERY_RESULT) / 1e6);
    gl.deleteQuery(q);
  }
  if (!probe) { perf.n = 0; return; }
  if (perf.skip > 0) { perf.skip--; return; }
  const now = performance.now();
  if (!perf.n++) { perf.t0 = now; perf.gpu.length = 0; return; }
  if (perf.n < 60 || (TQ && perf.gpu.length < 40 && perf.n < 240)) return;
  const avg = (now - perf.t0) / (perf.n - 1), g = perf.gpu.slice().sort((a, b) => a - b), gm = g.length >= 20 ? g[g.length >> 1] : null;
  const slow = gm !== null ? gm > 17 : avg > 21;
  perf.n = 0;
  if (DBG) console.log("perf", avg.toFixed(1), gm && gm.toFixed(1), g.length, slow ? "slow" : "ok", DPR, gtao.enabled, scenePass.rt.samples);
  if (slow) { degrade(); perf.skip = 20; } else perf.done = true;
}
function renderHall(dt, t) {
  output.uniforms.uTime.value = t;
  const c0 = performance.now();
  syncDoors(); updateDetail(); updateLazy(); if (!Q.has("noup")) pumpUploads(mode === "intro" ? 3 : 2);
  const c1 = performance.now();
  stepEnv();
  renderer.info.reset();
  const probe = !perf.done && mode === "walk" && hallReady && !envJob && scene.environment !== roomEnv;   // 반사 지도까지 다 찍은 뒤
  let q = null;
  if (probe && TQ && perf.qs.length < 6) { q = gl.createQuery(); gl.beginQuery(TQ.TIME_ELAPSED_EXT, q); }
  composer.render(dt);
  if (q) { gl.endQuery(TQ.TIME_ELAPSED_EXT); perf.qs.push(q); }
  if (DBG) DBG.push([Math.round(c0), +(c1 - c0).toFixed(1), +(performance.now() - c1).toFixed(1)]);
  perfTick(probe);
}
function resizeHall() {
  camera.aspect = innerWidth / innerHeight; camera.fov = fovFor(camera.aspect); camera.updateProjectionMatrix();
  renderer.setPixelRatio(DPR); renderer.setSize(innerWidth, innerHeight);
  composer.setPixelRatio(DPR); composer.setSize(innerWidth, innerHeight);
  mirror.getRenderTarget().setSize(Math.round(innerWidth * DPR * reflScale), Math.round(innerHeight * DPR * reflScale));
}
if (Q.has("dbg")) window.HALL = { renderer, scene, camera, composer, scenePass, startEnvCapture, stepEnv, LAZY, gtao, bloom, mirror, GPU_NAME, dpr: () => DPR, M, HALL, ROOM, REFL, hemi, perf, hallRoot, UPQ, DBG, ready: () => hallReady, env: () => !envJob && scene.environment !== roomEnv, info: () => ({ ...renderer.info.render, programs: renderer.info.programs.length, textures: renderer.info.memory.textures, geometries: renderer.info.memory.geometries }) };
