// 3D 디지털 독도 전시관 — Three.js 박물관 홀 (중앙 LED 스크린 + 4개 전시 구역 + 자유 이동)
// · 밝은 박물관 조명, 실사 독도 사진 패널, 클릭 확대, WASD/방향키/바닥 클릭/방향 패드/빠른 이동 칩
import * as THREE from '../vendor/three.module.min.js?v=20261221-muse1';
import { ZONES, ZONE_MAP, HISTORY, ECOLOGY, UIWANG, PHOTO } from '../data/content.js?v=20261221-muse1';
import { getUploads } from '../core/store.js?v=20261221-muse1';

const HALL = { x: 17, z: 13, y: 9.4 };
const FONT = '"Noto Sans CJK KR","Noto Sans KR","Malgun Gothic",system-ui,sans-serif';
const SERIF = '"Noto Serif CJK KR","Noto Serif KR",Georgia,serif';
// 카메라 오빗(아바타 뒤에서 현재 시점 방향(camYaw)을 바라봄) 설정
const CAM = { dist: 4.9, height: 6.0, lookY: 4.0, lookAhead: 6.0, dragSens: 0.0075, yawK: 7.5 };
const STAND_OFF = 4.2; // 패널 클릭 시 벽에서 떨어져 서는 거리

const imgCache = new Map();
function loadImage(src, cors = false) {
  const key = (cors ? 'c:' : '') + src;
  if (imgCache.has(key)) return imgCache.get(key);
  const p = new Promise((resolve, reject) => {
    const img = new Image();
    if (cors) img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('img load failed: ' + src));
    img.src = src;
  });
  imgCache.set(key, p);
  return p;
}

function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath();
}
function coverDraw(ctx, img, dx, dy, dw, dh) {
  const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const s = Math.max(dw / iw, dh / ih);
  const sw = dw / s, sh = dh / s;
  ctx.drawImage(img, (iw - sw) / 2, (ih - sh) / 2, sw, sh, dx, dy, dw, dh);
}
function wrapLines(ctx, text, maxWidth, maxLines) {
  const raw = String(text || '').trim();
  if (!raw) return [];
  const tokens = raw.split(/\s+/);
  const lines = [];
  let cur = '';
  const pushToken = (tok) => {
    const test = cur ? cur + ' ' + tok : tok;
    if (ctx.measureText(test).width <= maxWidth) { cur = test; return; }
    if (cur) { lines.push(cur); cur = ''; }
    if (ctx.measureText(tok).width <= maxWidth) { cur = tok; return; }
    // too long token → char split
    let part = '';
    for (const ch of tok) {
      if (ctx.measureText(part + ch).width <= maxWidth) part += ch;
      else { if (part) lines.push(part); part = ch; }
    }
    cur = part;
  };
  for (const tok of tokens) {
    if (lines.length >= maxLines) break;
    pushToken(tok);
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines.slice(0, maxLines);
}
function ellipsis(ctx, text, maxWidth) {
  let s = String(text || '');
  if (ctx.measureText(s).width <= maxWidth) return s;
  while (s.length > 1 && ctx.measureText(s + '…').width > maxWidth) s = s.slice(0, -1);
  return s + '…';
}

export function mountHall(container, opts = {}) {
  const L = opts.L || ((o) => (typeof o === 'string' ? o : (o && (o.ko || o.en)) || ''));
  const t = opts.t || ((s) => s);
  let destroyed = false;
  let raf = 0;
  let ready = false;

  // ---------- renderer / scene ----------
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.setSize(container.clientWidth || 960, container.clientHeight || 560, false);
  renderer.domElement.setAttribute('aria-label', document.documentElement.lang === 'ko' ? '3D 독도 전시관' : '3D Dokdo Exhibition Hall');
  renderer.domElement.tabIndex = 0;
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#dfe9f4');
  scene.fog = new THREE.Fog('#e4edf6', 44, 96);
  const camera = new THREE.PerspectiveCamera(50, (container.clientWidth || 960) / (container.clientHeight || 560), 0.1, 200);
  camera.position.set(0, CAM.height, 6.4 + CAM.dist);
  camera.lookAt(0, CAM.lookY, 6.4 - CAM.lookAhead);

  // ---------- lights (밝은 박물관 조명) ----------
  scene.add(new THREE.HemisphereLight(0xffffff, 0xc9b898, 1.05));
  scene.add(new THREE.AmbientLight(0xffffff, 0.42));
  const sun = new THREE.DirectionalLight(0xfff3dc, 1.15); sun.position.set(9, 20, 12); scene.add(sun);
  const fill = new THREE.DirectionalLight(0xbfdcff, 0.55); fill.position.set(-10, 12, -8); scene.add(fill);
  const ledGlow = new THREE.PointLight(0x9fd0ff, 60, 26, 2); ledGlow.position.set(0, 5.2, -9.5); scene.add(ledGlow);
  const goldGlow = new THREE.PointLight(0xffe2a6, 40, 24, 2); goldGlow.position.set(0, 6.5, 5.5); scene.add(goldGlow);

  // ---------- materials ----------
  const matWall = new THREE.MeshStandardMaterial({ color: 0xf1ece1, roughness: 0.92, metalness: 0.0 });
  const matWallDark = new THREE.MeshStandardMaterial({ color: 0xe3dccd, roughness: 0.92 });
  const matGold = new THREE.MeshStandardMaterial({ color: 0xc9a227, roughness: 0.34, metalness: 0.72 });
  const matFrame = new THREE.MeshStandardMaterial({ color: 0x1d2c3e, roughness: 0.45, metalness: 0.35 });
  const matWood = new THREE.MeshStandardMaterial({ color: 0x8a623c, roughness: 0.7 });
  const matWoodDark = new THREE.MeshStandardMaterial({ color: 0x5a3d22, roughness: 0.75 });

  // ---------- floor texture (polished stone) ----------
  function makeFloorTexture() {
    const c = document.createElement('canvas'); c.width = 512; c.height = 512;
    const g = c.getContext('2d');
    g.fillStyle = '#e9e4d8'; g.fillRect(0, 0, 512, 512);
    // marble veins
    for (let i = 0; i < 26; i++) {
      g.strokeStyle = `rgba(160,150,132,${0.06 + Math.random() * 0.08})`;
      g.lineWidth = 1 + Math.random() * 2.4;
      g.beginPath(); let x = Math.random() * 512, y = Math.random() * 512; g.moveTo(x, y);
      for (let k = 0; k < 4; k++) { x += (Math.random() - 0.5) * 150; y += (Math.random() - 0.5) * 150; g.lineTo(x, y); }
      g.stroke();
    }
    g.strokeStyle = 'rgba(120,112,98,.30)'; g.lineWidth = 3;
    g.strokeRect(1.5, 1.5, 509, 509);
    g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1.5; g.strokeRect(5, 5, 502, 502);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(12, 9); tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy ? renderer.capabilities.getMaxAnisotropy() : 4);
    return tex;
  }
  const floorMat = new THREE.MeshStandardMaterial({ map: makeFloorTexture(), roughness: 0.42, metalness: 0.06, color: 0xffffff });
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(HALL.x * 2, HALL.z * 2), floorMat);
  floor.rotation.x = -Math.PI / 2; floor.position.y = 0; floor.userData = { type: 'floor' };
  scene.add(floor);

  // ---------- shell: walls / ceiling ----------
  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(HALL.x * 2, HALL.z * 2), new THREE.MeshStandardMaterial({ color: 0xf8f5ee, roughness: 1 }));
  ceiling.rotation.x = Math.PI / 2; ceiling.position.y = HALL.y; scene.add(ceiling);
  const wallT = 0.5;
  const mkWall = (w, h, d, x, y, z, mat = matWall) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); scene.add(m); return m; };
  mkWall(HALL.x * 2 + wallT * 2, HALL.y, wallT, 0, HALL.y / 2, -HALL.z - wallT / 2); // north
  mkWall(HALL.x * 2 + wallT * 2, HALL.y, wallT, 0, HALL.y / 2, HALL.z + wallT / 2);  // south
  mkWall(wallT, HALL.y, HALL.z * 2, -HALL.x - wallT / 2, HALL.y / 2, 0);             // west
  mkWall(wallT, HALL.y, HALL.z * 2, HALL.x + wallT / 2, HALL.y / 2, 0);              // east
  // baseboards
  mkWall(HALL.x * 2, 0.42, 0.08, 0, 0.21, -HALL.z + 0.04, matWoodDark);
  mkWall(HALL.x * 2, 0.42, 0.08, 0, 0.21, HALL.z - 0.04, matWoodDark);
  mkWall(0.08, 0.42, HALL.z * 2, -HALL.x + 0.04, 0.21, 0, matWoodDark);
  mkWall(0.08, 0.42, HALL.z * 2, HALL.x - 0.04, 0.21, 0, matWoodDark);
  // crown molding
  mkWall(HALL.x * 2, 0.22, 0.1, 0, HALL.y - 0.3, -HALL.z + 0.05, matGold);
  mkWall(HALL.x * 2, 0.22, 0.1, 0, HALL.y - 0.3, HALL.z - 0.05, matGold);
  mkWall(0.1, 0.22, HALL.z * 2, -HALL.x + 0.05, HALL.y - 0.3, 0, matGold);
  mkWall(0.1, 0.22, HALL.z * 2, HALL.x - 0.05, HALL.y - 0.3, 0, matGold);
  // ceiling skylight strips
  const lightMat = new THREE.MeshBasicMaterial({ color: 0xfffdf4 });
  for (let ix = -2; ix <= 2; ix++) for (let iz = -2; iz <= 2; iz++) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.08, 0.42), lightMat);
    p.position.set(ix * 6.2, HALL.y - 0.08, iz * 4.8); scene.add(p);
  }

  // ---------- floor decals: zone mats + compass ----------
  function zoneMat(x, z, w, d, color, opacity) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false }));
    m.rotation.x = -Math.PI / 2; m.position.set(x, 0.012, z); m.renderOrder = 1; scene.add(m); return m;
  }
  zoneMat(-15.0, 0, 3.4, 24.6, 0xc79a5b, 0.30);
  zoneMat(15.0, 0, 3.4, 24.6, 0x5fb2e0, 0.26);
  zoneMat(-8.5, 11.55, 14.2, 2.5, 0xe2b84f, 0.32);
  zoneMat(8.75, 11.55, 14.6, 2.5, 0xa98be0, 0.28);
  zoneMat(0, -11.3, 16.5, 2.6, 0xffffff, 0.22);

  // compass emblem
  const compassC = document.createElement('canvas'); compassC.width = 1024; compassC.height = 1024;
  drawCompass(compassC.getContext('2d'), 1024);
  const compassTex = new THREE.CanvasTexture(compassC); compassTex.colorSpace = THREE.SRGBColorSpace;
  const compass = new THREE.Mesh(new THREE.PlaneGeometry(8.6, 8.6), new THREE.MeshBasicMaterial({ map: compassTex, transparent: true, opacity: 0.92, depthWrite: false }));
  compass.rotation.x = -Math.PI / 2; compass.position.set(0, 0.02, 0.6); compass.renderOrder = 2; scene.add(compass);

  function drawCompass(g, S) {
    g.clearRect(0, 0, S, S);
    const cx = S / 2, cy = S / 2;
    g.save(); g.translate(cx, cy);
    g.strokeStyle = 'rgba(201,162,39,.85)'; g.lineWidth = 10; g.beginPath(); g.arc(0, 0, 430, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(11,42,74,.55)'; g.lineWidth = 4; g.beginPath(); g.arc(0, 0, 392, 0, Math.PI * 2); g.stroke();
    g.strokeStyle = 'rgba(14,107,168,.35)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 300, 0, Math.PI * 2); g.stroke();
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2; const long = i % 4 === 0; const mid = i % 2 === 0;
      g.save(); g.rotate(a);
      g.fillStyle = long ? 'rgba(11,42,74,.8)' : 'rgba(14,107,168,.5)';
      const len = long ? 400 : mid ? 250 : 140, wid = long ? 26 : 14;
      g.beginPath(); g.moveTo(0, -len); g.lineTo(wid, 0); g.lineTo(0, 0); g.lineTo(-wid, 0); g.closePath(); g.fill();
      g.restore();
    }
    g.fillStyle = 'rgba(255,255,255,.92)'; g.beginPath(); g.arc(0, 0, 150, 0, Math.PI * 2); g.fill();
    g.strokeStyle = 'rgba(201,162,39,.95)'; g.lineWidth = 9; g.stroke();
    g.fillStyle = '#0b2a4a'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `900 78px ${SERIF}`; g.fillText('독도', 0, -22);
    g.font = `800 34px ${FONT}`; g.fillStyle = '#0e6ba8'; g.fillText('DOKDO', 0, 54);
    g.font = `700 26px ${FONT}`; g.fillStyle = 'rgba(11,42,74,.6)';
    g.fillText('131°52′E · 37°14′N', 0, 360);
    g.restore();
  }

  // ---------- helpers for canvas planes ----------
  function makeCanvasPlane(w, h, pxW, pxH, { doubleSide = false } = {}) {
    const c = document.createElement('canvas'); c.width = pxW; c.height = pxH;
    const ctx = c.getContext('2d');
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, side: doubleSide ? THREE.DoubleSide : THREE.FrontSide });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    return { canvas: c, ctx, tex, mesh, pxW, pxH, w, h };
  }
  function addFrame(group, w, h, mat = matGold) {
    const fw = 0.10;
    const top = new THREE.Mesh(new THREE.BoxGeometry(w + fw * 2, fw, 0.12), mat); top.position.set(0, h / 2 + fw / 2, 0);
    const bot = top.clone(); bot.position.y = -h / 2 - fw / 2;
    const lf = new THREE.Mesh(new THREE.BoxGeometry(fw, h + fw * 2, 0.12), mat); lf.position.set(-w / 2 - fw / 2, 0, 0);
    const rt = lf.clone(); rt.position.x = w / 2 + fw / 2;
    group.add(top, bot, lf, rt);
  }

  // ---------- interactive registry ----------
  const interactables = [];
  const records = []; // {kind:'item'|'screen'|'cert'|'guestbook'|'board', ...}

  // ---------- LED screen (north wall) ----------
  const ledFrame = new THREE.Mesh(new THREE.BoxGeometry(15.4, 9.0, 0.36), matFrame); ledFrame.position.set(0, 5.0, -HALL.z + 0.02); scene.add(ledFrame);
  const ledTrim = new THREE.Mesh(new THREE.BoxGeometry(15.8, 9.4, 0.2), matGold); ledTrim.position.set(0, 5.0, -HALL.z - 0.06); scene.add(ledTrim);
  const led = makeCanvasPlane(14.2, 7.98, 1280, 720);
  led.mesh.position.set(0, 5.0, -HALL.z + 0.23);
  led.mesh.userData = { type: 'screen' };
  scene.add(led.mesh); interactables.push(led.mesh);
  const ledRec = { kind: 'screen', ...led };
  records.push(ledRec);

  // LED under-band (title strip)
  const ledBand = makeCanvasPlane(12.4, 0.72, 1280, 76);
  ledBand.mesh.position.set(0, 0.62, -HALL.z + 0.23); scene.add(ledBand.mesh);
  const ledBandRec = { kind: 'ledBand', ...ledBand };
  records.push(ledBandRec);
  drawLed(); drawLedBand(ledBandRec);

  // north wall side photo banners (non-interactive atmosphere)
  function wallPhoto(src, x, y, z, w, h, rotY) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; scene.add(g);
    const p = makeCanvasPlane(w, h, 512, Math.round(512 * h / w));
    p.mesh.position.z = 0.01; g.add(p.mesh); addFrame(g, w, h, matGold);
    drawFlat(p, '#0e3a62'); loadImage(src).then((img) => { coverDraw(p.ctx, img, 0, 0, p.pxW, p.pxH); p.tex.needsUpdate = true; }).catch(() => {});
    return p;
  }
  wallPhoto(PHOTO.sunrise, -11.6, 4.9, -HALL.z + 0.05, 5.2, 6.4, 0);
  wallPhoto(PHOTO.seodoCliffs, 11.6, 4.9, -HALL.z + 0.05, 5.2, 6.4, 0);
  function drawFlat(p, color) { p.ctx.fillStyle = color; p.ctx.fillRect(0, 0, p.pxW, p.pxH); p.tex.needsUpdate = true; }

  // ---------- panel drawing ----------
  function drawItemPanel(rec) {
    const { ctx: g, pxW: W, pxH: H, item, zoneId } = rec;
    g.clearRect(0, 0, W, H);
    const zone = ZONE_MAP[zoneId];
    const isPlaceholder = zoneId === 'uiwang';
    const upload = isPlaceholder ? (getUploads()[item.slot] || null) : null;
    // background
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#164a7a'); bg.addColorStop(1, '#0a2440');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    if (upload) {
      loadImage(upload).then((img) => { if (destroyed) return; coverDraw(g, img, 0, 0, W, H); drawPanelOverlays(rec); rec.tex.needsUpdate = true; }).catch(() => {});
    } else if (!isPlaceholder) {
      if (item.img) loadImage(item.img).then((img) => { if (destroyed) return; coverDraw(g, img, 0, 0, W, H); drawPanelOverlays(rec); rec.tex.needsUpdate = true; }).catch(() => {});
    } else if (item.img) {
      loadImage(item.img).then((img) => { if (destroyed) return; coverDraw(g, img, 0, 0, W, H); drawPanelOverlays(rec); rec.tex.needsUpdate = true; }).catch(() => {});
    }
    drawPanelOverlays(rec, { placeholder: isPlaceholder && !upload });
  }
  function drawPanelOverlays(rec, o = {}) {
    const { ctx: g, pxW: W, pxH: H, item, zoneId } = rec;
    const zone = ZONE_MAP[zoneId];
    if (o.placeholder) {
      const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#1c5d93'); bg.addColorStop(1, '#0a2440'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
      g.strokeStyle = 'rgba(240,210,122,.35)'; g.lineWidth = 3;
      for (let i = 0; i < 6; i++) { g.beginPath(); g.arc(W * 0.5, H * 0.4, 90 + i * 38, 0, Math.PI * 2); g.stroke(); }
      g.fillStyle = 'rgba(255,255,255,.12)'; g.font = `900 ${Math.round(W * 0.42)}px ${SERIF}`; g.textAlign = 'center'; g.fillText(item.num, W / 2, H * 0.50);
      g.font = `${Math.round(W * 0.16)}px ${FONT}`; g.fillStyle = 'rgba(255,255,255,.92)'; g.fillText(item.icon, W / 2, H * 0.51);
    }
    // darken bottom for text
    const gr = g.createLinearGradient(0, H * 0.38, 0, H);
    gr.addColorStop(0, 'rgba(6,24,44,0)'); gr.addColorStop(0.55, 'rgba(6,24,44,.78)'); gr.addColorStop(1, 'rgba(6,24,44,.96)');
    g.fillStyle = gr; g.fillRect(0, H * 0.3, W, H * 0.7);
    // accent top bar
    g.fillStyle = zone.accent; g.fillRect(0, 0, W, 14);
    // badge
    const badge = zoneId === 'history' ? item.era : zoneId === 'eco' ? L(item.tag) : zoneId === 'uiwang' ? item.year : L(item.tag);
    g.font = `900 ${Math.round(W * 0.07)}px ${FONT}`;
    const bw = g.measureText(badge).width + 34;
    g.fillStyle = zoneId === 'history' ? '#f0d27a' : 'rgba(255,255,255,.94)';
    roundRect(g, 24, 32, bw, Math.round(W * 0.115), 999); g.fill();
    g.fillStyle = zoneId === 'history' ? '#2a1f00' : '#0b2a4a'; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(badge, 24 + 17, 32 + Math.round(W * 0.115) / 2 + 1);
    // placeholder pill
    if (o.placeholder) {
      g.font = `800 ${Math.round(W * 0.052)}px ${FONT}`;
      const ph = t('디지털 아카이브');
      const pw = g.measureText(ph).width + 26;
      g.fillStyle = 'rgba(201,162,39,.95)'; roundRect(g, W - pw - 20, 34, pw, Math.round(W * 0.085), 999); g.fill();
      g.fillStyle = '#2a1f00'; g.fillText(ph, W - pw - 20 + 13, 34 + Math.round(W * 0.085) / 2 + 1);
    }
    // title
    g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    const fs = Math.round(W * 0.088);
    g.font = `900 ${fs}px ${SERIF}`; g.fillStyle = '#ffffff';
    const lines = wrapLines(g, L(item.title), W - 56, 3);
    let y = H - 92 - (lines.length - 1) * (fs * 1.22);
    for (const ln of lines) { g.fillText(ln, 28, y); y += fs * 1.22; }
    // hint
    g.font = `700 ${Math.round(W * 0.047)}px ${FONT}`; g.fillStyle = 'rgba(240,210,122,.95)';
    g.fillText('＋ ' + t('클릭해서 크게 보기'), 28, H - 30);
  }

  // 캔버스 전용 벡터 아이콘 (이모지 글꼴이 없는 기기에서도 깨진 글자(☒)가 나오지 않도록 직접 그립니다)
  function drawCapIcon(g, cx, cy, sz, color) {
    g.save(); g.fillStyle = color;
    g.beginPath(); g.moveTo(cx, cy - sz * 0.34); g.lineTo(cx + sz * 0.64, cy); g.lineTo(cx, cy + sz * 0.34); g.lineTo(cx - sz * 0.64, cy); g.closePath(); g.fill();
    g.beginPath(); g.moveTo(cx - sz * 0.34, cy + sz * 0.10); g.lineTo(cx - sz * 0.34, cy + sz * 0.44); g.quadraticCurveTo(cx, cy + sz * 0.68, cx + sz * 0.34, cy + sz * 0.44); g.lineTo(cx + sz * 0.34, cy + sz * 0.10); g.lineTo(cx, cy + sz * 0.30); g.closePath(); g.fill();
    g.strokeStyle = color; g.lineWidth = Math.max(3, sz * 0.055); g.lineCap = 'round';
    g.beginPath(); g.moveTo(cx + sz * 0.58, cy + sz * 0.02); g.lineTo(cx + sz * 0.58, cy + sz * 0.46); g.stroke();
    g.beginPath(); g.arc(cx + sz * 0.58, cy + sz * 0.50, sz * 0.075, 0, Math.PI * 2); g.fill();
    g.restore();
  }
  function drawBubbleIcon(g, cx, cy, sz, color) {
    g.save(); g.fillStyle = color;
    roundRect(g, cx - sz * 0.56, cy - sz * 0.42, sz * 1.12, sz * 0.72, sz * 0.2); g.fill();
    g.beginPath(); g.moveTo(cx - sz * 0.24, cy + sz * 0.26); g.lineTo(cx - sz * 0.34, cy + sz * 0.56); g.lineTo(cx + sz * 0.04, cy + sz * 0.30); g.closePath(); g.fill();
    g.fillStyle = '#0f4a78';
    [-0.26, 0, 0.26].forEach((dx) => { g.beginPath(); g.arc(cx + sz * dx, cy - sz * 0.06, sz * 0.07, 0, Math.PI * 2); g.fill(); });
    g.restore();
  }

  function drawCertPanel(rec) {
    const { ctx: g, pxW: W, pxH: H } = rec;
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#3c2a63'); bg.addColorStop(1, '#1a1440'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(240,210,122,.6)'; g.lineWidth = 6; g.strokeRect(18, 18, W - 36, H - 36);
    g.strokeStyle = 'rgba(240,210,122,.28)'; g.lineWidth = 2; g.strokeRect(30, 30, W - 60, H - 60);
    g.textAlign = 'center'; drawCapIcon(g, W / 2, H * 0.235, W * 0.26, '#f0d27a');
    g.fillStyle = '#ffffff'; g.font = `900 ${Math.round(W * 0.085)}px ${SERIF}`;
    const lines = wrapLines(g, L(ZONE_MAP.cert.title), W - 90, 3);
    let y = H * 0.44; g.textAlign = 'center';
    for (const ln of lines) { g.fillText(ln, W / 2, y); y += Math.round(W * 0.1); }
    g.fillStyle = 'rgba(230,225,255,.85)'; g.font = `600 ${Math.round(W * 0.05)}px ${FONT}`;
    const sl = wrapLines(g, t('이름·소속을 넣고 나만의 인증서를 그림 파일로 저장해 보세요'), W - 100, 2);
    y += 6; for (const ln of sl) { g.fillText(ln, W / 2, y); y += Math.round(W * 0.065); }
    g.fillStyle = '#f0d27a'; g.font = `900 ${Math.round(W * 0.055)}px ${FONT}`; g.fillText('＋ ' + t('클릭해서 크게 보기'), W / 2, H - 34);
  }
  function drawGuestbookPanel(rec) {
    const { ctx: g, pxW: W, pxH: H } = rec;
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#0f4a78'); bg.addColorStop(1, '#0a2440'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.strokeStyle = 'rgba(240,210,122,.6)'; g.lineWidth = 6; g.strokeRect(18, 18, W - 36, H - 36);
    g.textAlign = 'center'; drawBubbleIcon(g, W / 2, H * 0.235, W * 0.24, '#f0d27a');
    g.fillStyle = '#ffffff'; g.font = `900 ${Math.round(W * 0.085)}px ${SERIF}`;
    const lines = wrapLines(g, t('독도 응원 방명록'), W - 90, 2);
    let y = H * 0.45; for (const ln of lines) { g.fillText(ln, W / 2, y); y += Math.round(W * 0.1); }
    g.fillStyle = 'rgba(220,240,255,.88)'; g.font = `600 ${Math.round(W * 0.05)}px ${FONT}`;
    const sl = wrapLines(g, t('독도에 대한 응원 한마디를 남겨 주세요'), W - 100, 2);
    y += 4; for (const ln of sl) { g.fillText(ln, W / 2, y); y += Math.round(W * 0.065); }
    g.fillStyle = '#f0d27a'; g.font = `900 ${Math.round(W * 0.055)}px ${FONT}`; g.fillText('＋ ' + t('클릭해서 크게 보기'), W / 2, H - 34);
  }
  function drawBoardPanel(rec) {
    const { ctx: g, pxW: W, pxH: H } = rec;
    const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#fdfbf5'); bg.addColorStop(1, '#eef3f9'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = '#0b2a4a'; g.fillRect(0, 0, W, Math.round(H * 0.14));
    g.fillStyle = '#f0d27a'; g.font = `900 ${Math.round(W * 0.06)}px ${SERIF}`; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(ellipsis(g, t('방명록 라이브 보드'), W - 40), 20, Math.round(H * 0.14) / 2 + 1);
    let entries = [];
    try { entries = opts.getGuestbook ? opts.getGuestbook() : []; } catch (_) {}
    entries = entries.slice(0, 5);
    g.textBaseline = 'alphabetic';
    if (!entries.length) {
      g.fillStyle = '#5a6c84'; g.font = `700 ${Math.round(W * 0.055)}px ${FONT}`; g.textAlign = 'center';
      g.fillText(t('아직 방명록이 비어 있어요'), W / 2, H * 0.52);
      g.font = `600 ${Math.round(W * 0.042)}px ${FONT}`; g.fillText(t('첫 번째 응원을 남겨 주세요!'), W / 2, H * 0.62);
      return;
    }
    let y = Math.round(H * 0.22);
    const rowH = Math.round((H - y - 20) / 5);
    entries.forEach((e, i) => {
      g.fillStyle = i % 2 === 0 ? 'rgba(14,107,168,.06)' : 'rgba(201,162,39,.08)';
      roundRect(g, 14, y - rowH * 0.42, W - 28, rowH * 0.92, 12); g.fill();
      g.fillStyle = '#0b2a4a'; g.font = `900 ${Math.round(W * 0.046)}px ${FONT}`; g.textAlign = 'left';
      const who = ellipsis(g, (e.name || '') + (e.org ? ' · ' + e.org : '') + (e.sample ? '  [' + t('샘플') + ']' : ''), W - 44);
      g.fillText(who, 26, y);
      g.fillStyle = '#33465e'; g.font = `600 ${Math.round(W * 0.042)}px ${FONT}`;
      g.fillText(ellipsis(g, e.msg || '', W - 52), 26, y + rowH * 0.42);
      y += rowH;
    });
  }
  function drawHeaderBand(rec) {
    const { ctx: g, pxW: W, pxH: H, zoneId } = rec;
    const zone = ZONE_MAP[zoneId];
    const bg = g.createLinearGradient(0, 0, W, 0); bg.addColorStop(0, '#0b2a4a'); bg.addColorStop(0.5, '#123a62'); bg.addColorStop(1, '#0b2a4a');
    g.fillStyle = bg; g.fillRect(0, 0, W, H);
    g.fillStyle = zone.accent; g.fillRect(0, H - 8, W, 8);
    g.fillStyle = '#f0d27a'; g.fillRect(0, 0, W, 5);
    g.textAlign = 'left'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
    let x = 34;
    g.font = `900 ${Math.round(H * 0.48)}px ${SERIF}`;
    const title = L(zone.title);
    g.fillText(title, x, H / 2 - 2);
    const tw = g.measureText(title).width;
    g.font = `700 ${Math.round(H * 0.24)}px ${FONT}`; g.fillStyle = 'rgba(240,210,122,.85)';
    g.fillText(ellipsis(g, L(zone.desc), W - tw - 250), x + tw + 26, H / 2 + 1);
    // uiwang: logo slots on the right
    if (zoneId === 'uiwang') {
      const ups = getUploads();
      ['logo_uiwang', 'logo_branch'].forEach((key, i) => {
        const cx = W - 84 - i * 104, cy = H / 2, r = 34;
        const up = ups[key];
        if (up) loadImage(up).then((img) => {
          if (destroyed) return; g.save(); g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.clip(); g.fillStyle = '#fff'; g.fillRect(cx - r, cy - r, r * 2, r * 2);
          const s = Math.max((r * 2) / img.width, (r * 2) / img.height); g.drawImage(img, cx - r, cy - r * 0.5, img.width * s, img.height * s); g.restore();
          g.strokeStyle = '#f0d27a'; g.lineWidth = 4; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); rec.tex.needsUpdate = true;
        }).catch(() => {});
        g.fillStyle = up ? 'rgba(255,255,255,.1)' : 'rgba(255,255,255,.08)';
        g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
        g.strokeStyle = 'rgba(240,210,122,.8)'; g.lineWidth = 3; g.setLineDash([6, 6]); g.stroke(); g.setLineDash([]);
        if (!up) { g.fillStyle = 'rgba(240,210,122,.9)'; g.font = `800 15px ${FONT}`; g.textAlign = 'center'; g.fillText(t('로고'), cx, cy + 1); g.textAlign = 'left'; }
      });
    }
  }
  function drawSign(rec) {
    const { ctx: g, pxW: W, pxH: H, zoneId } = rec;
    const zone = ZONE_MAP[zoneId];
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(11,42,74,.95)'; roundRect(g, 6, 6, W - 12, H - 12, 28); g.fill();
    g.strokeStyle = '#f0d27a'; g.lineWidth = 5; roundRect(g, 6, 6, W - 12, H - 12, 28); g.stroke();
    g.fillStyle = zone.accent; roundRect(g, 20, 22, 14, H - 44, 7); g.fill();
    g.fillStyle = '#ffffff'; g.font = `900 ${Math.round(H * 0.36)}px ${SERIF}`; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(ellipsis(g, L(zone.title), W - 80), W / 2 + 6, H / 2 + 2);
  }
  function drawLedBand(rec) {
    const { ctx: g, pxW: W, pxH: H } = rec;
    g.clearRect(0, 0, W, H);
    g.fillStyle = 'rgba(11,42,74,.9)'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#f0d27a'; g.fillRect(0, 0, W, 3); g.fillRect(0, H - 3, W, 3);
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#ffffff';
    g.font = `800 30px ${SERIF}`;
    g.fillText(ellipsis(g, 'DOKDO DIGITAL EXHIBITION HALL  ·  ' + (opts.getOrgName ? opts.getOrgName() : ''), W - 40), W / 2, H / 2 + 1);
  }

  // ---------- LED screen ----------
  let ytThumbTry = 0;
  function drawLed() {
    const rec = records.find((r) => r.kind === 'screen');
    const { ctx: g, pxW: W, pxH: H } = rec;
    const v = opts.getVideo ? opts.getVideo() : null;
    const fallback = () => loadImage(PHOTO.hero).then((img) => { if (destroyed) return; coverDraw(g, img, 0, 0, W, H); ledOverlay(); rec.tex.needsUpdate = true; }).catch(() => { ledOverlay(); rec.tex.needsUpdate = true; });
    const ledOverlay = () => {
      const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(4,18,34,.55)'); gr.addColorStop(0.45, 'rgba(4,18,34,.12)'); gr.addColorStop(1, 'rgba(4,18,34,.86)');
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      // top pill
      g.fillStyle = '#d3242c'; roundRect(g, 34, 30, 248, 50, 999); g.fill();
      g.fillStyle = '#fff'; g.font = `900 26px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('● MAIN LED SCREEN', 34 + 124, 30 + 26);
      // play circle
      const cx = W / 2, cy = H * 0.46, r = 92;
      g.fillStyle = 'rgba(255,255,255,.94)'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
      g.strokeStyle = 'rgba(211,36,44,.9)'; g.lineWidth = 8; g.stroke();
      g.fillStyle = '#d3242c'; g.beginPath(); g.moveTo(cx - 26, cy - 40); g.lineTo(cx + 46, cy); g.lineTo(cx - 26, cy + 40); g.closePath(); g.fill();
      // (중복 제거) 재생 원 버튼 하나만 — 원 아래 반복되는 '▶ 영상 재생' 라벨은 표시하지 않음
      // bottom title
      g.textAlign = 'left'; g.fillStyle = '#f0d27a'; g.font = `800 30px ${FONT}`;
      g.fillText(ellipsis(g, v ? (v.title || v.id) : 'YouTube', W - 120), 40, H - 104);
      g.fillStyle = 'rgba(220,236,250,.92)'; g.font = `600 26px ${FONT}`;
      g.fillText(ellipsis(g, (v && v.channel ? v.channel + '  ·  ' : '') + t('클릭하면 16:9 큰 화면으로 재생됩니다'), W - 80), 40, H - 56);
    };
    g.fillStyle = '#0a2440'; g.fillRect(0, 0, W, H);
    if (v && v.id) {
      const id = encodeURIComponent(v.id);
      const drawThumb = (img) => { if (destroyed) return; coverDraw(g, img, 0, 0, W, H); ledOverlay(); rec.tex.needsUpdate = true; };
      const tryQuality = (i) => {
        if (i >= 3) { fallback(); return; }
        const q = ['maxresdefault', 'sddefault', 'hqdefault'][i];
        loadImage(`https://i.ytimg.com/vi/${id}/${q}.jpg`, true).then(drawThumb).catch(() => tryQuality(i + 1));
      };
      tryQuality(0);
      ledOverlay(); rec.tex.needsUpdate = true;
    } else { fallback(); }
  }

  // ---------- build panels ----------
  function addItemPanel(zoneId, item, { x, y, z, w, h, rotY }) {
    const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = rotY; scene.add(g);
    const pxW = 512, pxH = Math.min(720, Math.max(480, Math.round(pxW * h / w)));
    const p = makeCanvasPlane(w, h, pxW, pxH);
    p.mesh.position.z = 0.07; p.mesh.userData = { type: 'item', zoneId, item };
    g.add(p.mesh); addFrame(g, w, h, matGold); interactables.push(p.mesh);
    const rec = { kind: 'item', zoneId, item, plane: p, ...p };
    records.push(rec); drawItemPanel(rec); return rec;
  }
  // West wall — 독도 역사관 (8 panels)
  HISTORY.forEach((item, i) => {
    addItemPanel('history', item, { x: -HALL.x + 0.24, y: 3.35, z: -10.5 + i * 3.0, w: 2.55, h: 3.5, rotY: Math.PI / 2 });
  });
  // East wall — 생태·지리관 (6 panels)
  ECOLOGY.forEach((item, i) => {
    addItemPanel('eco', item, { x: HALL.x - 0.24, y: 3.35, z: -10.5 + i * 4.2, w: 3.4, h: 4.0, rotY: -Math.PI / 2 });
  });
  // South-left — 의왕지회 활동 갤러리 (5 slots)
  UIWANG.forEach((item, i) => {
    addItemPanel('uiwang', item, { x: -14.4 + i * 2.95, y: 3.2, z: HALL.z - 0.24, w: 2.7, h: 3.5, rotY: Math.PI });
  });
  // South-right — 명예 관람 인증서 & 방명록 존 (3 panels)
  {
    const defs = [
      { kind: 'cert', draw: drawCertPanel, x: 4.35 },
      { kind: 'guestbook', draw: drawGuestbookPanel, x: 9.2 },
      { kind: 'board', draw: drawBoardPanel, x: 14.05 },
    ];
    defs.forEach((d) => {
      const g = new THREE.Group(); g.position.set(d.x, 3.2, HALL.z - 0.24); g.rotation.y = Math.PI; scene.add(g);
      const p = makeCanvasPlane(4.2, 3.5, 640, 533);
      p.mesh.position.z = 0.07; p.mesh.userData = { type: d.kind }; g.add(p.mesh); addFrame(g, 4.2, 3.5, matGold); interactables.push(p.mesh);
      const rec = { kind: d.kind, plane: p, ...p }; records.push(rec); d.draw(rec);
    });
  }

  // ---------- header bands & hanging signs ----------
  function addBand(zoneId, { x, y, z, w, h, rotY }) {
    const p = makeCanvasPlane(w, h, 1280, 96);
    p.mesh.position.set(x, y, z); p.mesh.rotation.y = rotY; scene.add(p.mesh);
    const rec = { kind: 'band', zoneId, plane: p, ...p }; records.push(rec); drawHeaderBand(rec);
  }
  addBand('history', { x: -HALL.x + 0.18, y: 6.15, z: 0, w: 21.5, h: 0.86, rotY: Math.PI / 2 });
  addBand('eco', { x: HALL.x - 0.18, y: 6.15, z: 0, w: 21.5, h: 0.86, rotY: -Math.PI / 2 });
  addBand('uiwang', { x: -8.6, y: 5.85, z: HALL.z - 0.18, w: 13.6, h: 0.86, rotY: Math.PI });
  addBand('cert', { x: 8.75, y: 5.85, z: HALL.z - 0.18, w: 14.0, h: 0.86, rotY: Math.PI });

  function addSign(zoneId, { x, y, z, rotY }) {
    const p = makeCanvasPlane(4.4, 1.05, 512, 128, { doubleSide: true });
    p.mesh.position.set(x, y, z); p.mesh.rotation.y = rotY; scene.add(p.mesh);
    const rec = { kind: 'sign', zoneId, plane: p, ...p }; records.push(rec); drawSign(rec);
    // wires
    [-1.6, 1.6].forEach((dx) => {
      const w = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, HALL.y - y - 0.5, 6), matGold);
      w.position.set(x + (rotY % Math.PI === 0 ? dx : 0), y + (HALL.y - y - 0.5) / 2 + 0.5, z + (rotY % Math.PI === 0 ? 0 : dx));
      scene.add(w);
    });
  }
  addSign('history', { x: -13.6, y: 7.35, z: 0, rotY: Math.PI / 2 });
  addSign('eco', { x: 13.6, y: 7.35, z: 0, rotY: -Math.PI / 2 });
  addSign('uiwang', { x: -8.6, y: 7.35, z: 10.4, rotY: Math.PI });
  addSign('cert', { x: 8.75, y: 7.35, z: 10.4, rotY: Math.PI });

  // ---------- props ----------
  // 전시 벤치 (좌판 높이 seatTop — 착석 지점 등록 · 좌판 윗면 y = 0.89)
  const benches = [];
  function addBench(x, z, rotY = 0) {
    const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = rotY;
    const top = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.22, 1.1), matWood); top.position.y = 0.68; g.add(top);
    const cushion = new THREE.Mesh(new THREE.BoxGeometry(3.9, 0.1, 0.92), new THREE.MeshStandardMaterial({ color: 0x1d5f97, roughness: 0.8 })); cushion.position.y = 0.84; g.add(cushion);
    [-1.6, 1.6].forEach((dx) => { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.68, 0.9), matWoodDark); leg.position.set(dx, 0.34, 0); g.add(leg); });
    scene.add(g);
    // 앉는 자리: 벤치 중심, 좌판 윗면(0.89) 높이 · 몸은 전시관 중앙을 바라봄
    benches.push({ id: 'bench-' + (benches.length + 1), x, z, sitX: x, sitZ: z, seatTop: 0.89, yaw: Math.atan2(x, z) });
  }
  addBench(-6.2, 4.6, Math.PI / 2);
  addBench(6.2, 4.6, Math.PI / 2);
  addBench(-4.8, -6.8, 0);
  addBench(4.8, -6.8, 0);
  function addPlanter(x, z) {
    const g = new THREE.Group(); g.position.set(x, 0, z);
    const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.48, 0.8, 18), new THREE.MeshStandardMaterial({ color: 0x2b4a66, roughness: 0.6 })); pot.position.y = 0.4; g.add(pot);
    const bush = new THREE.Mesh(new THREE.SphereGeometry(0.82, 16, 12), new THREE.MeshStandardMaterial({ color: 0x3f8a5a, roughness: 0.85 })); bush.position.y = 1.5; g.add(bush);
    const bush2 = new THREE.Mesh(new THREE.SphereGeometry(0.56, 14, 10), new THREE.MeshStandardMaterial({ color: 0x59a86e, roughness: 0.85 })); bush2.position.set(0.35, 1.95, 0.2); g.add(bush2);
    scene.add(g);
  }
  [[-16, -12], [16, -12], [-16, 12], [16, 12]].forEach(([x, z]) => addPlanter(x, z));

  // ---------- avatar ----------
  const avatar = new THREE.Group();
  const rig = new THREE.Group(); avatar.add(rig); // 인사(상체 숙임) 회전용
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf3c9a2, roughness: 0.8 });
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x1f6fb0, roughness: 0.7 });
  const capMat = new THREE.MeshStandardMaterial({ color: 0x0b2a4a, roughness: 0.6 });
  const bodyMesh = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.5, 1.15, 18), bodyMat); bodyMesh.position.y = 0.78; rig.add(bodyMesh);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.4, 20, 16), skinMat); head.position.y = 1.62; rig.add(head);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.43, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), capMat); cap.position.y = 1.72; rig.add(cap);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.06, 16, 1, false, 0, Math.PI), capMat); brim.position.set(0, 1.75, -0.34); brim.rotation.y = Math.PI / 2; brim.rotation.x = 0; rig.add(brim);
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 0.24), matGold); pack.position.set(0, 1.0, 0.42); rig.add(pack);
  const badge = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.04, 14), new THREE.MeshStandardMaterial({ color: 0xf0d27a, emissive: 0x5a4300, emissiveIntensity: 0.4 })); badge.rotation.x = Math.PI / 2; badge.position.set(0, 1.15, -0.49); rig.add(badge);
  const blob = new THREE.Mesh(new THREE.CircleGeometry(0.72, 24), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22, depthWrite: false }));
  blob.rotation.x = -Math.PI / 2; blob.position.y = 0.025; rig.add(blob);
  scene.add(avatar);

  const state = {
    x: 0, z: 6.4, yaw: 0, // yaw 0 → 북쪽(-z) 바라봄 (아바타가 서 있는 방향)
    camYaw: 0, camYawTarget: 0, // 카메라 시점 yaw (0 → 북쪽 정면). 드래그·구역 이동·패널 클릭으로 회전
    target: null, restYaw: null, moving: false, bob: 0, zone: 'hall',
    camPos: new THREE.Vector3(0, CAM.height, 6.4 + CAM.dist), camLook: new THREE.Vector3(0, CAM.lookY, 6.4 - CAM.lookAhead),
    hovered: null,
    seated: false, seatId: null, seatTop: 0, bowT: 0, greetDur: 1.0,
  };
  const SEAT_SCALE = 0.74;   // 벤치에 앉았을 때 몸 높이(살짝 납작하게 앉은 모습)
  const SEAT_BODY_BOTTOM = 0.205; // bodyMesh 원기둥 바닥(로컬 y)
  avatar.position.set(state.x, 0, state.z);
  const keys = new Set();
  const clock = new THREE.Clock();

  function computeZone() {
    if (state.z > 10.0) return state.x < 0 ? 'uiwang' : 'cert';
    if (state.x < -11.0) return 'history';
    if (state.x > 11.0) return 'eco';
    return 'hall';
  }
  function setZone(z) { if (z !== state.zone) { state.zone = z; if (opts.onZoneChange) { try { opts.onZoneChange(z); } catch (_) {} } } }

  function walkTo(x, z, o = {}) {
    state.target = {
      x: Math.max(-HALL.x + 1.0, Math.min(HALL.x - 1.0, x)),
      z: Math.max(-HALL.z + 1.0, Math.min(HALL.z - 1.0, z)),
      onArrive: o.onArrive || null, restYaw: o.restYaw ?? null,
    };
  }
  function cancelWalk() { state.target = null; }
  // 자연스러운 방향 명령 — 카메라 기준으로 걷기. 왼쪽/오른쪽은 그 방향으로 카메라도 회전+이동(예: 왼쪽으로가 → 역사관 방향)
  function walkDir(dir, { onArrive = null, dist = 4.2 } = {}) {
    if (state.seated) standUp();
    clearHover();
    const y = state.camYaw;
    const fx = -Math.sin(y), fz = -Math.cos(y);
    const rx = Math.cos(y), rz = -Math.sin(y);
    let dx = 0, dz = 0, turn = 0;
    if (dir === 'left') { dx = -rx; dz = -rz; turn = Math.PI / 2; }
    else if (dir === 'right') { dx = rx; dz = rz; turn = -Math.PI / 2; }
    else if (dir === 'back') { dx = -fx; dz = -fz; turn = Math.PI; }
    else { dx = fx; dz = fz; }
    state.restYaw = null;
    if (turn) turnTo(state.camYawTarget + turn);
    walkTo(state.x + dx * dist, state.z + dz * dist, { onArrive });
    return true;
  }
  function turnBy(rad) { state.target = null; state.restYaw = null; turnTo(state.camYawTarget + rad); }
  function stopAll() { keys.clear(); state.target = null; state.restYaw = null; }
  function zoneDef(zoneId) { return zoneId === 'hall' ? { travel: [0, 4.6], look: [0, 4.5, -13] } : ZONE_MAP[zoneId]; }
  // 구역 정면으로 걸어가기: 도착하면 기존 camYaw 정면 회전(turnTo)을 그대로 재사용
  function walkToZone(zoneId, { onArrive = null } = {}) {
    const zone = zoneDef(zoneId); if (!zone) return false;
    walkTo(zone.travel[0], zone.travel[1], { onArrive: () => {
      const lx = zone.look[0] - state.x, lz = zone.look[2] - state.z;
      const faceYaw = Math.atan2(-lx, -lz);
      state.yaw = faceYaw; avatar.rotation.y = faceYaw; state.restYaw = null;
      turnTo(faceYaw);
      setZone(computeZone());
      try { onArrive && onArrive(); } catch (_) {}
    } });
    return true;
  }
  // ---------- 전시 벤치 착석 (좌판 높이 y · 바다 무릎 꿇기 0) ----------
  function standUp() {
    if (!state.seated) return;
    state.seated = false; state.seatId = null; state.bowT = 0; rig.rotation.x = 0;
    avatar.scale.set(1, 1, 1);
  }
  function sitAtBench(b) {
    if (!b) return false;
    state.target = null; state.restYaw = null;
    state.seated = true; state.seatId = b.id; state.seatTop = b.seatTop;
    state.x = b.sitX; state.z = b.sitZ;
    state.yaw = b.yaw; avatar.rotation.y = state.yaw;
    avatar.scale.set(1, SEAT_SCALE, 1);
    avatar.position.set(state.x, b.seatTop - SEAT_BODY_BOTTOM * SEAT_SCALE, state.z);
    setZone(computeZone());
    return true;
  }
  function nearestBench() {
    let best = null, bd = 1e9;
    benches.forEach((b) => { const d = Math.hypot(b.x - state.x, b.z - state.z); if (d < bd) { bd = d; best = b; } });
    return best;
  }
  function sitNearestBench() { return sitAtBench(nearestBench()); }
  function greet() { state.bowT = state.greetDur; }
  function wrapAngle(a) { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; }
  function clearHover() {
    if (!state.hovered) return;
    state.hovered = null;
    dom.style.cursor = 'default';
    interactables.forEach((m) => m.scale.setScalar(1));
    if (opts.onHover) { try { opts.onHover(null); } catch (_) {} }
  }
  // 카메라 시점을 가장 가까운 방향으로 부드럽게 회전 (여러 바퀴 회전 누적과 무관하게)
  function turnTo(yaw) {
    state.camYawTarget += wrapAngle(yaw - state.camYawTarget);
  }
  function clampCamX(x) { return Math.max(-HALL.x + 1.0, Math.min(HALL.x - 1.0, x)); }
  function clampCamZ(z) { return Math.max(-HALL.z + 1.0, Math.min(HALL.z - 1.0, z)); }
  function teleport(zoneId) {
    const zone = zoneDef(zoneId); if (!zone) return;
    clearHover();
    standUp();
    state.x = zone.travel[0]; state.z = zone.travel[1]; state.target = null; state.restYaw = null;
    const lx = zone.look[0] - state.x, lz = zone.look[2] - state.z;
    const faceYaw = Math.atan2(-lx, -lz);
    state.yaw = faceYaw;
    avatar.position.set(state.x, 0, state.z); avatar.rotation.y = state.yaw;
    // 카메라 시점도 해당 벽을 정면(수직)으로 바라보게 부드럽게 회전
    turnTo(faceYaw);
    setZone(computeZone());
  }
  // 패널이 붙은 벽을 판별해 그 벽 정면 시점으로 카메라를 돌리고, 아바타를 패널 앞으로 걸어가게 함
  function focusWallAt(wx, wz) {
    if (wx > HALL.x - 3.2) {            // 동벽 (생태·지리관) — 서쪽에서 동쪽(+X)을 정면으로
      walkTo(HALL.x - STAND_OFF, wz); state.restYaw = -Math.PI / 2; turnTo(-Math.PI / 2);
    } else if (wx < -HALL.x + 3.2) {    // 서벽 (역사관) — 동쪽에서 서쪽(-X)을 정면으로
      walkTo(-HALL.x + STAND_OFF, wz); state.restYaw = Math.PI / 2; turnTo(Math.PI / 2);
    } else if (wz > HALL.z - 3.2) {     // 남벽 (의왕지회 · 인증서/방명록) — 북쪽에서 남쪽(+Z)을 정면으로
      walkTo(wx, HALL.z - STAND_OFF); state.restYaw = Math.PI; turnTo(Math.PI);
    } else if (wz < -HALL.z + 3.2) {    // 북벽 (메인 LED 스크린) — 남쪽에서 북쪽(-Z)을 정면으로
      walkTo(wx, -HALL.z + STAND_OFF + 2.0); state.restYaw = 0; turnTo(0);
    }
  }
  function focusPanel(obj) {
    const wp = new THREE.Vector3(); obj.getWorldPosition(wp);
    focusWallAt(wp.x, wp.z);
  }

  // ---------- input ----------
  const dom = renderer.domElement;
  function setKey(code, down) {
    if (down) { keys.add(code); state.target = null; if (state.seated) standUp(); } else keys.delete(code);
  }
  const KEYMAP = ['KeyW', 'KeyA', 'KeyS', 'KeyD', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
  function onKeyDown(e) {
    if (opts.isBlocked && opts.isBlocked()) return;
    if (KEYMAP.includes(e.code) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement && document.activeElement.tagName)) {
      setKey(e.code, true);
      if (e.code.startsWith('Arrow')) e.preventDefault();
    }
  }
  function onKeyUp(e) { if (KEYMAP.includes(e.code)) setKey(e.code, false); }
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  function onBlur() { keys.clear(); }
  window.addEventListener('blur', onBlur);

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  function setNdc(e) {
    const r = dom.getBoundingClientRect();
    ndc.x = ((e.clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((e.clientY - r.top) / r.height) * 2 + 1;
  }
  function hitTest(e) {
    setNdc(e); raycaster.setFromCamera(ndc, camera);
    const hits = raycaster.intersectObjects(interactables, false);
    if (hits.length) return { kind: 'interact', hit: hits[0] };
    const f = raycaster.intersectObject(floor, false);
    if (f.length) return { kind: 'floor', point: f[0].point };
    return null;
  }
  // 포인터: 짧은 탭/클릭 = 패널·바닥 선택, 좌우 드래그(터치 1손가락·마우스) = 카메라 시점(yaw) 360° 회전
  const drag = { active: false, id: null, lastX: 0, startX: 0, startY: 0, moved: false };
  function onPointerDown(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    drag.active = true; drag.id = e.pointerId; drag.lastX = e.clientX; drag.startX = e.clientX; drag.startY = e.clientY; drag.moved = false;
    try { dom.setPointerCapture(e.pointerId); } catch (_) {}
    dom.classList.add('is-dragging');
  }
  function onPointerLeave() { if (!drag.active) clearHover(); }
  function onPointerUp(e) {
    if (!drag.active || (drag.id !== null && e.pointerId !== drag.id)) return;
    const wasMoved = drag.moved;
    drag.active = false; drag.id = null; drag.moved = false;
    dom.classList.remove('is-dragging');
    try { dom.releasePointerCapture(e.pointerId); } catch (_) {}
    if (e.pointerType !== 'touch') dom.style.cursor = state.hovered ? 'pointer' : 'default';
    if (wasMoved) return;
    const h = hitTest(e);
    if (!h) return;
    if (h.kind === 'interact') { handleInteract(h.hit.object); return; }
    if (h.kind === 'floor') { walkTo(h.point.x, h.point.z); if (opts.onFloorClick) opts.onFloorClick(h.point); }
  }
  function onPointerCancel(e) {
    if (!drag.active || e.pointerId !== drag.id) return;
    drag.active = false; drag.id = null; drag.moved = false;
    dom.classList.remove('is-dragging');
  }
  let hoverRaf = 0;
  function onPointerMove(e) {
    if (drag.active && e.pointerId === drag.id) {
      const dx = e.clientX - drag.lastX; drag.lastX = e.clientX;
      if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 7) drag.moved = true;
      if (drag.moved) {
        // 오른쪽으로 드래그 → 시점 왼쪽 회전, 왼쪽으로 드래그 → 시점 오른쪽 회전 (장면을 잡고 미는 느낌)
        state.camYawTarget += dx * CAM.dragSens;
        state.target = null; state.restYaw = null;
        clearHover();
      }
      return;
    }
    if (e.pointerType === 'touch') return;
    if (hoverRaf) return;
    hoverRaf = requestAnimationFrame(() => {
      hoverRaf = 0;
      const h = hitTest(e);
      const obj = h && h.kind === 'interact' ? h.hit.object : null;
      if (obj !== state.hovered) {
        state.hovered = obj;
        dom.style.cursor = obj ? 'pointer' : 'default';
        interactables.forEach((m) => m.scale.setScalar(m === obj ? 1.045 : 1));
        if (opts.onHover) { try { opts.onHover(obj ? obj.userData : null); } catch (_) {} }
      }
    });
  }
  function handleInteract(obj) {
    const u = obj.userData || {};
    if (u.type === 'item') { focusPanel(obj); if (opts.onOpenItem) opts.onOpenItem(u.item, u.zoneId); return; }
    if (u.type === 'screen') { turnTo(0); if (opts.onOpenScreen) opts.onOpenScreen(); return; }
    if (u.type === 'cert') { focusPanel(obj); if (opts.onGo) opts.onGo('#/certificate'); return; }
    if (u.type === 'guestbook' || u.type === 'board') { focusPanel(obj); if (opts.onGo) opts.onGo('#/guestbook'); return; }
  }
  dom.addEventListener('pointerdown', onPointerDown);
  dom.addEventListener('pointerup', onPointerUp);
  dom.addEventListener('pointercancel', onPointerCancel);
  dom.addEventListener('pointermove', onPointerMove);
  dom.addEventListener('pointerleave', onPointerLeave);

  // ---------- resize ----------
  function resize() {
    const w = container.clientWidth || 960, h = container.clientHeight || 560;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = w / h < 0.7 ? 74 : (w / h < 0.9 ? 64 : 50);
    camera.updateProjectionMatrix();
  }
  const ro = (typeof ResizeObserver !== 'undefined') ? new ResizeObserver(() => resize()) : null;
  if (ro) ro.observe(container);
  window.addEventListener('resize', resize);

  // ---------- main loop ----------
  function step() {
    if (destroyed) return;
    raf = requestAnimationFrame(step);
    const dt = Math.min(0.05, clock.getDelta());
    const now = clock.elapsedTime;
    // 카메라 시점 yaw 부드럽게 추적 (드래그·구역 이동·패널 클릭)
    state.camYaw += (state.camYawTarget - state.camYaw) * Math.min(1, 1 - Math.exp(-dt * CAM.yawK));
    // 입력 방향 — 현재 카메라가 바라보는 방향(camYaw) 기준: ▲ 앞, ▼ 뒤, ◀ 왼쪽, ▶ 오른쪽
    let fwd = 0, str = 0;
    if (keys.has('KeyW') || keys.has('ArrowUp')) fwd += 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) fwd -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) str += 1;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) str -= 1;
    let vx = 0, vz = 0;
    const speed = 6.4;
    if (fwd || str) {
      const fx = -Math.sin(state.camYaw), fz = -Math.cos(state.camYaw); // 앞 방향
      const rx = Math.cos(state.camYaw), rz = -Math.sin(state.camYaw);  // 오른쪽 방향
      const dx = fx * fwd + rx * str, dz = fz * fwd + rz * str;
      const len = Math.hypot(dx, dz) || 1;
      vx = (dx / len) * speed; vz = (dz / len) * speed;
    } else if (state.target) {
      const dx = state.target.x - state.x, dz = state.target.z - state.z;
      const d = Math.hypot(dx, dz);
      if (d < 0.22) {
        state.x = state.target.x; state.z = state.target.z;
        const tg = state.target; state.target = null;
        if (tg.restYaw != null) state.restYaw = tg.restYaw;
        if (tg.onArrive) { try { tg.onArrive(); } catch (_) {} }
      } else { vx = (dx / d) * speed; vz = (dz / d) * speed; }
    }
    state.moving = !!(vx || vz);
    if (state.moving) {
      if (state.seated) standUp();
      state.x = Math.max(-HALL.x + 0.95, Math.min(HALL.x - 0.95, state.x + vx * dt));
      state.z = Math.max(-HALL.z + 0.95, Math.min(HALL.z - 0.95, state.z + vz * dt));
      const wantYaw = Math.atan2(-vx, -vz);
      state.yaw += wrapAngle(wantYaw - state.yaw) * Math.min(1, dt * 12);
    } else if (state.restYaw != null) {
      // 걷기 도착 후에는 바라보던 벽 쪽으로 아바타 방향 정렬
      const dy = wrapAngle(state.restYaw - state.yaw);
      state.yaw += dy * Math.min(1, dt * 10);
      if (Math.abs(dy) < 0.02) { state.yaw = state.restYaw; state.restYaw = null; }
    }
    const avatarY = state.seated ? (state.seatTop - SEAT_BODY_BOTTOM * SEAT_SCALE) : 0;
    avatar.position.set(state.x, avatarY, state.z);
    avatar.rotation.y = state.yaw;
    // 인사(살짝 상체 숙임) — 벤치에 앉아 있어도 동작
    if (state.bowT > 0) {
      state.bowT = Math.max(0, state.bowT - dt);
      const prog = 1 - state.bowT / state.greetDur;
      rig.rotation.x = -Math.sin(Math.min(1, prog) * Math.PI) * 0.55;
    } else if (rig.rotation.x !== 0) rig.rotation.x = 0;
    state.bob += dt * (state.moving ? 11 : 0);
    bodyMesh.position.y = 0.78 + (state.moving ? Math.abs(Math.sin(state.bob)) * 0.07 : 0);
    head.position.y = 1.62 + (state.moving ? Math.abs(Math.sin(state.bob)) * 0.04 : 0);
    cap.position.y = 1.72 + (state.moving ? Math.abs(Math.sin(state.bob)) * 0.04 : 0);
    // zone
    setZone(computeZone());
    // camera orbit: 아바타 뒤(camYaw 반대편)에서 camYaw 방향을 바라봄 → 어느 벽이든 정면으로 보임
    const sy = Math.sin(state.camYaw), cy = Math.cos(state.camYaw);
    const wantPos = new THREE.Vector3(
      clampCamX(state.x + sy * CAM.dist),
      CAM.height,
      clampCamZ(state.z + cy * CAM.dist)
    );
    const wantLook = new THREE.Vector3(state.x - sy * CAM.lookAhead, CAM.lookY, state.z - cy * CAM.lookAhead);
    const k = 1 - Math.exp(-dt * 5.5);
    state.camPos.lerp(wantPos, k); state.camLook.lerp(wantLook, k);
    camera.position.copy(state.camPos); camera.lookAt(state.camLook);
    // subtle LED glow pulse
    ledGlow.intensity = 50 + Math.sin(now * 1.6) * 10;
    renderer.render(scene, camera);
    if (!ready) { ready = true; if (opts.onReady) { try { opts.onReady(); } catch (_) {} } }
  }
  step();

  // ---------- public API ----------
  const hall = {
    travelTo(zoneId) { teleport(zoneId); },
    get zone() { return state.zone; },
    get seated() { return !!state.seated; },
    get benches() { return benches; },
    walkTo(x, z, o = {}) { walkTo(x, z, o); return state.target; },
    walkDir(dir, o = {}) { return walkDir(dir, o); },
    turnBy(rad) { turnBy(rad); },
    stopAll() { stopAll(); },
    walkToZone(zoneId, o = {}) { return walkToZone(zoneId, o); },
    cancelWalk() { cancelWalk(); },
    sitNearestBench() { return sitNearestBench(); },
    nearestBench() { return nearestBench(); },
    sitAtBench(idOrIndex) {
      const b = typeof idOrIndex === 'number' ? benches[idOrIndex] : (idOrIndex ? benches.find((x) => x.id === idOrIndex) : nearestBench());
      return sitAtBench(b);
    },
    standUp() { standUp(); },
    greet() { greet(); },
    moveBy(dx, dz) { standUp(); state.target = null; state.x = Math.max(-HALL.x + 0.95, Math.min(HALL.x - 0.95, state.x + dx)); state.z = Math.max(-HALL.z + 0.95, Math.min(HALL.z - 0.95, state.z + dz)); },
    setDpad(dir, down) {
      const map = { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' };
      const code = map[dir]; if (!code) return;
      if (down) { keys.add(code); state.target = null; if (state.seated) standUp(); } else keys.delete(code);
    },
    // 짧은 톡(클릭)에도 한 걸음은 확실히 움직이도록 — 카메라 기준 상하좌우로 이동
    stepDir(dir, dist = 1.4) {
      if (state.seated) standUp();
      clearHover();
      const y = state.camYaw;
      const fx = -Math.sin(y), fz = -Math.cos(y), rx = Math.cos(y), rz = -Math.sin(y);
      let dx = 0, dz = 0;
      if (dir === 'up') { dx = fx; dz = fz; }
      else if (dir === 'down') { dx = -fx; dz = -fz; }
      else if (dir === 'left') { dx = -rx; dz = -rz; }
      else if (dir === 'right') { dx = rx; dz = rz; }
      else return false;
      state.target = null; state.restYaw = null;
      walkTo(state.x + dx * dist, state.z + dz * dist);
      return true;
    },
    // 현재 위치·시선 저장/복원 (언어를 바꿔도 입구로 초기화되지 않게)
    getPose() {
      return { x: state.x, z: state.z, yaw: state.yaw, camYaw: state.camYaw, camYawTarget: state.camYawTarget, zone: state.zone, seated: !!state.seated, seatId: state.seatId, seatTop: state.seatTop };
    },
    setPose(p) {
      if (!p) return false;
      clearHover(); standUp();
      state.x = Number.isFinite(p.x) ? p.x : 0; state.z = Number.isFinite(p.z) ? p.z : 6.4;
      state.yaw = Number.isFinite(p.yaw) ? p.yaw : 0;
      state.camYaw = Number.isFinite(p.camYaw) ? p.camYaw : 0;
      state.camYawTarget = Number.isFinite(p.camYawTarget) ? p.camYawTarget : state.camYaw;
      state.target = null; state.restYaw = null; state.moving = false;
      avatar.rotation.y = state.yaw; avatar.position.set(state.x, 0, state.z);
      if (p.seated && p.seatId) { const b = benches.find((x) => x.id === p.seatId); if (b) sitAtBench(b); }
      const sy = Math.sin(state.camYaw), cy = Math.cos(state.camYaw);
      state.camPos.set(clampCamX(state.x + sy * CAM.dist), CAM.height, clampCamZ(state.z + cy * CAM.dist));
      state.camLook.set(state.x - sy * CAM.lookAhead, CAM.lookY, state.z - cy * CAM.lookAhead);
      camera.position.copy(state.camPos); camera.lookAt(state.camLook);
      setZone(computeZone());
      return true;
    },
    rebuild() {
      records.forEach((r) => {
        if (r.kind === 'item') drawItemPanel(r);
        else if (r.kind === 'cert') drawCertPanel(r);
        else if (r.kind === 'guestbook') drawGuestbookPanel(r);
        else if (r.kind === 'board') drawBoardPanel(r);
        else if (r.kind === 'band') drawHeaderBand(r);
        else if (r.kind === 'sign') drawSign(r);
        else if (r.kind === 'ledBand') drawLedBand(r);
        else if (r.kind === 'screen') drawLed();
        if (r.tex) r.tex.needsUpdate = true;
      });
    },
    refreshLed() { drawLed(); },
    refreshBoard() { const r = records.find((x) => x.kind === 'board'); if (r) { drawBoardPanel(r); r.tex.needsUpdate = true; } },
    faceItem(id) { const rec = records.find((r) => r.kind === 'item' && r.item.id === id); if (!rec) return; focusPanel(rec.mesh); },
    turnTo(yaw) { turnTo(yaw); },
    resize,
    destroy() {
      destroyed = true; cancelAnimationFrame(raf); if (hoverRaf) cancelAnimationFrame(hoverRaf);
      window.removeEventListener('keydown', onKeyDown); window.removeEventListener('keyup', onKeyUp); window.removeEventListener('blur', onBlur);
      window.removeEventListener('resize', resize); if (ro) ro.disconnect();
      dom.removeEventListener('pointerdown', onPointerDown); dom.removeEventListener('pointerup', onPointerUp); dom.removeEventListener('pointercancel', onPointerCancel); dom.removeEventListener('pointermove', onPointerMove); dom.removeEventListener('pointerleave', onPointerLeave);
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); if (o.material) { const mats = Array.isArray(o.material) ? o.material : [o.material]; mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); }); } });
      renderer.dispose(); if (dom.parentNode) dom.parentNode.removeChild(dom);
    },
    debug() {
      return {
        ready, zone: state.zone, avatar: { x: +state.x.toFixed(2), z: +state.z.toFixed(2), y: +avatar.position.y.toFixed(3), yaw: +state.yaw.toFixed(2) },
        seated: !!state.seated, seatId: state.seatId, seatTop: state.seatTop, bowT: +state.bowT.toFixed(2),
        camYaw: +state.camYaw.toFixed(3), camYawTarget: +state.camYawTarget.toFixed(3),
        camForward: { x: +(-Math.sin(state.camYaw)).toFixed(3), z: +(-Math.cos(state.camYaw)).toFixed(3) },
        camera: { x: +camera.position.x.toFixed(2), y: +camera.position.y.toFixed(2), z: +camera.position.z.toFixed(2) }, camLook: { x: +state.camLook.x.toFixed(2), y: +state.camLook.y.toFixed(2), z: +state.camLook.z.toFixed(2) },
        panels: records.filter((r) => r.kind === 'item').map((r) => r.item.id),
        interactables: interactables.length,
        canvas: { w: dom.clientWidth, h: dom.clientHeight },
        hovered: state.hovered && state.hovered.userData ? (state.hovered.userData.item ? state.hovered.userData.item.id : state.hovered.userData.type) : null,
      };
    },
    // 프로젝션 (QA용): 패널/스크린의 화면 좌표
    screenPosOf(kind, id) {
      const rec = records.find((r) => (kind === 'item' ? r.kind === 'item' && r.item.id === id : r.kind === kind));
      if (!rec) return null;
      const v = new THREE.Vector3(); rec.mesh.getWorldPosition(v); v.project(camera);
      const r = dom.getBoundingClientRect();
      return { x: Math.round(r.left + (v.x + 1) / 2 * r.width), y: Math.round(r.top + (1 - v.y) / 2 * r.height), visible: v.z < 1 };
    },
  };
  resize();
  return hall;
}
