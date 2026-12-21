// 3D 디지털 독도 전시관 — 로컬 저장소 (설정 · 업로드 슬롯 · 방명록 · 관람 통계)
// · 서버 비용 0원: 모든 기록은 이 기기의 localStorage에만 저장됩니다.
// · 관람 통계는 "샘플 24명 + 실제 이 기기에서의 관람" 합산이며, 화면에 `샘플 데이터` 배지로 구분합니다.

const KEY = 'dokdo_exhibit_v1';
const SESSION_VISIT_KEY = 'dokdo_exhibit_visited_v1';

export const DEFAULT_VIDEO = {
  id: 'mEF9FDh4nZc',
  url: 'https://www.youtube.com/watch?v=mEF9FDh4nZc',
  title: 'Dokdo, Beautiful Island of Korea',
  channel: 'Ministry of Foreign Affairs, Republic of Korea',
  note: '대한민국 외교부 공식 영상 · 다국어 자막(영어·베트남어·인도네시아어 등) 제공',
};

export const UPLOAD_SLOTS = [
  { key: 'logo_uiwang', label: '의왕시 로고 (승인본)', hint: '의왕시 공식 로고 승인본 이미지' },
  { key: 'logo_branch', label: '독도사랑회 의왕지회 로고 (승인본)', hint: '지회 공식 로고 승인본 이미지' },
  { key: 'uiwang_1', label: '① 2022 지회 출범', hint: '출범식 승인 사진' },
  { key: 'uiwang_2', label: '② 2025 회원 41명 독도 탐방', hint: '독도 탐방 승인 사진' },
  { key: 'uiwang_3', label: '③ 찾아가는 독도 디지털 체험관', hint: '2025·2026 디지털 체험관 승인 사진' },
  { key: 'uiwang_4', label: '④ 독도수호 최우수지자체 수상', hint: '의왕시 수상 승인 사진' },
  { key: 'uiwang_5', label: '⑤ 장학금 전달식', hint: '장학금 전달식 승인 사진' },
];

export const SAMPLE_BASE = { visitors: 24, certificates: 5, daily: [3, 4, 2, 5, 2, 3, 5] }; // 마지막 값이 오늘(합계 24)

function todayKey(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function dayKeyOffset(daysAgo) {
  const d = new Date(); d.setDate(d.getDate() - daysAgo); return todayKey(d);
}

function seedGuestbook() {
  const now = Date.now();
  return [
    { id: 'sample-1', name: '의왕시민', org: '의왕시', msg: '우리 땅 독도를 3D로 생생하게 볼 수 있어서 정말 좋아요!', ts: now - 86400000 * 2, sample: true },
    { id: 'sample-2', name: '관람객', org: '의왕중학교', msg: '대형 LED 스크린 영상이 시원시원하고 역사관 설명이 알기 쉬워요.', ts: now - 86400000, sample: true },
    { id: 'sample-3', name: '독도지킴이', org: '독도사랑회 의왕지회', msg: '독도는 대한민국의 아름다운 영토입니다. 많이 방문해 주세요!', ts: now - 3600000 * 5, sample: true },
  ];
}

function blank() {
  return { youtube: null, uploads: {}, visits: [], certificates: [], guestbook: seedGuestbook(), createdAt: Date.now() };
}
function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const obj = JSON.parse(raw);
    return Object.assign(blank(), obj, { guestbook: Array.isArray(obj.guestbook) ? obj.guestbook : seedGuestbook() });
  } catch (_) { return blank(); }
}
function write(obj) {
  try { localStorage.setItem(KEY, JSON.stringify(obj)); return true; }
  catch (e) { console.warn('[store] save failed', e && e.message); return false; }
}

// ---------------- YouTube ----------------
export function parseYoutubeId(input) {
  const s = String(input || '').trim();
  if (!s) return null;
  if (/^[A-Za-z0-9_-]{11}$/.test(s)) return s;
  const m = s.match(/(?:youtu\.be\/|\/embed\/|\/shorts\/|\/live\/|\/v\/|[?&]v=)([A-Za-z0-9_-]{11})/);
  if (m) { try { const u = new URL(s.startsWith('http') ? s : 'https://' + s); const v = u.searchParams.get('v'); if (v && /^[A-Za-z0-9_-]{11}$/.test(v)) return v; } catch (_) {} return m[1]; }
  return null;
}
export function getYoutube() {
  const st = read();
  if (st.youtube && st.youtube.id) return { ...st.youtube, isDefault: false };
  return { ...DEFAULT_VIDEO, isDefault: true };
}
export function setYoutube(input) {
  const id = parseYoutubeId(input);
  if (!id) { const e = new Error('invalid'); e.code = 'invalid'; throw e; }
  const st = read();
  st.youtube = { id, url: `https://www.youtube.com/watch?v=${id}`, savedAt: Date.now() };
  write(st);
  return { ...st.youtube, isDefault: false };
}
export function resetYoutube() {
  const st = read(); st.youtube = null; write(st); return { ...DEFAULT_VIDEO, isDefault: true };
}

// ---------------- 업로드 슬롯 (로컬 저장 · 2MB 제한) ----------------
export const UPLOAD_MAX_BYTES = 2 * 1024 * 1024;
export function getUploads() { return { ...(read().uploads || {}) }; }
export function getUpload(key) { return (read().uploads || {})[key] || null; }
export function setUpload(key, dataUrl) { const st = read(); st.uploads = st.uploads || {}; st.uploads[key] = dataUrl; return write(st); }
export function removeUpload(key) { const st = read(); if (st.uploads) delete st.uploads[key]; return write(st); }

// 파일 → (필요하면 축소) → JPEG dataURL. 2MB 초과 원본은 거부합니다.
export function fileToSlotDataUrl(file, maxDim = 1280) {
  return new Promise((resolve, reject) => {
    if (!file) return reject(new Error('nofile'));
    if (file.size > UPLOAD_MAX_BYTES) { const e = new Error('toobig'); e.code = 'toobig'; return reject(e); }
    if (!/^image\//.test(file.type)) { const e = new Error('notimage'); e.code = 'notimage'; return reject(e); }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('readfail'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('decodefail'));
      img.onload = () => {
        try {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const w = Math.max(1, Math.round(img.width * scale)), h = Math.max(1, Math.round(img.height * scale));
          const c = document.createElement('canvas'); c.width = w; c.height = h;
          c.getContext('2d').drawImage(img, 0, 0, w, h);
          let q = 0.86, out = c.toDataURL('image/jpeg', q);
          while (out.length * 0.75 > 900 * 1024 && q > 0.5) { q -= 0.1; out = c.toDataURL('image/jpeg', q); }
          resolve(out);
        } catch (e) { reject(e); }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

// ---------------- 방명록 ----------------
export function listGuestbook() {
  return read().guestbook.slice().sort((a, b) => b.ts - a.ts);
}
export function addGuestbook({ name, org = '', msg }) {
  const st = read();
  const entry = { id: 'g-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6), name: String(name || '').trim().slice(0, 30), org: String(org || '').trim().slice(0, 40), msg: String(msg || '').trim().slice(0, 160), ts: Date.now(), sample: false };
  if (!entry.name || !entry.msg) { const e = new Error('required'); e.code = 'required'; throw e; }
  st.guestbook = [entry, ...(st.guestbook || [])].slice(0, 300);
  write(st);
  return entry;
}
export function deleteGuestbook(id) {
  const st = read();
  st.guestbook = (st.guestbook || []).filter((g) => g.id !== id);
  write(st);
}

// ---------------- 관람 통계 ----------------
export function recordVisit(lang = 'ko') {
  let seen = false;
  try { seen = sessionStorage.getItem(SESSION_VISIT_KEY) === '1'; } catch (_) {}
  if (seen) return false;
  try { sessionStorage.setItem(SESSION_VISIT_KEY, '1'); } catch (_) {}
  const st = read();
  st.visits = [...(st.visits || []), { t: Date.now(), lang }].slice(-1000);
  write(st);
  return true;
}
export function recordCertificate({ name = '', org = '' } = {}) {
  const st = read();
  const no = 'DOKDO-' + new Date().getFullYear() + '-' + String(1000 + (st.certificates || []).length + 1 + SAMPLE_BASE.certificates).slice(-4);
  const entry = { t: Date.now(), name: String(name).slice(0, 40), org: String(org).slice(0, 40), no };
  st.certificates = [...(st.certificates || []), entry].slice(-1000);
  write(st);
  return entry;
}
export function getStats() {
  const st = read();
  const visits = st.visits || [];
  const today = todayKey();
  const realToday = visits.filter((v) => todayKey(new Date(v.t)) === today).length;
  const certs = (st.certificates || []);
  const realCertToday = certs.filter((c) => todayKey(new Date(c.t)) === today).length;
  const daily = [];
  for (let i = 6; i >= 0; i--) {
    const k = dayKeyOffset(i);
    const sample = SAMPLE_BASE.daily[6 - i] || 0;
    const real = visits.filter((v) => todayKey(new Date(v.t)) === k).length;
    daily.push({ date: k, sample, real, total: sample + real });
  }
  const langs = {};
  visits.forEach((v) => { langs[v.lang || 'ko'] = (langs[v.lang || 'ko'] || 0) + 1; });
  return {
    sampleBase: SAMPLE_BASE.visitors,
    realVisits: visits.length,
    total: SAMPLE_BASE.visitors + visits.length,
    today: SAMPLE_BASE.daily[6] + realToday,
    certificates: SAMPLE_BASE.certificates + certs.length,
    certificatesToday: sampleCertToday(certs, today),
    guestbook: (st.guestbook || []).length,
    guestbookReal: (st.guestbook || []).filter((g) => !g.sample).length,
    daily, langs,
    isSample: true,
  };
}
function sampleCertToday(certs, today) { return certs.filter((c) => todayKey(new Date(c.t)) === today).length + 2; }

// ---------------- 관람 완료 구역 (인증서 발급 조건) ----------------
// 3D·2D 전시관에서 실제로 둘러본 구역만 기록합니다. 인증서는 4개 구역을 모두 관람한 뒤에 발급됩니다.
const ZONES_KEY = 'dokdo_exhibit_zones_v1';
export const VISIT_ZONE_IDS = ['history', 'eco', 'uiwang', 'cert'];
export function getVisitedZones() {
  try {
    const raw = JSON.parse(localStorage.getItem(ZONES_KEY) || '[]');
    const list = Array.isArray(raw) ? raw : [];
    return [...new Set(list.filter((z) => VISIT_ZONE_IDS.includes(z)))];
  } catch (_) { return []; }
}
export function markZoneVisited(id) {
  if (!VISIT_ZONE_IDS.includes(id)) return false;
  const cur = getVisitedZones();
  if (cur.includes(id)) return false;
  cur.push(id);
  try { localStorage.setItem(ZONES_KEY, JSON.stringify(cur)); } catch (_) {}
  return true;
}
export function clearVisitedZones() { try { localStorage.removeItem(ZONES_KEY); } catch (_) {} }

// ---------------- 엑셀 내보내기용 데이터 ----------------
export function exportData() {
  const st = read();
  const stats = getStats();
  const yt = getYoutube();
  const uploads = st.uploads || {};
  const gb = listGuestbook().map((g) => ({ id: g.id, 이름: g.name, 소속: g.org || '', 한마디: g.msg, 시각: new Date(g.ts).toLocaleString('ko-KR'), 구분: g.sample ? '샘플' : '실제' }));
  const certs = (st.certificates || []).map((c) => ({ 인증번호: c.no, 이름: c.name, 소속: c.org, 발급시각: new Date(c.t).toLocaleString('ko-KR') }));
  const visits = (st.visits || []).map((v, i) => ({ 번호: i + 1, 시각: new Date(v.t).toLocaleString('ko-KR'), 언어: v.lang }));
  return {
    summary: [
      { 항목: '총 관람객 (샘플 24명 포함)', 값: stats.total, 비고: '샘플 데이터' },
      { 항목: '오늘 관람객', 값: stats.today, 비고: '샘플 포함' },
      { 항목: '이 기기 실제 관람', 값: stats.realVisits, 비고: 'localStorage' },
      { 항목: '관람 인증서 발급 (샘플 5건 포함)', 값: stats.certificates, 비고: '샘플 데이터' },
      { 항목: '방명록 글 수 (샘플 3건 포함)', 값: stats.guestbook, 비고: '' },
      { 항목: '메인 스크린 유튜브 영상 ID', 값: yt.id, 비고: yt.isDefault ? '기본 공식 영상' : '관리자 설정' },
      { 항목: '메인 스크린 유튜브 URL', 값: yt.url, 비고: '' },
      { 항목: '승인본 업로드 슬롯', 값: Object.keys(uploads).length + ' / ' + UPLOAD_SLOTS.length, 비고: '로컬 저장' },
    ],
    daily: stats.daily.map((d) => ({ 날짜: d.date, 샘플: d.sample, 실제: d.real, 합계: d.total })),
    guestbook: gb, certificates: certs, visits,
    uploads: UPLOAD_SLOTS.map((s) => ({ 슬롯: s.label, 키: s.key, 상태: uploads[s.key] ? '업로드됨' : '승인본 교체 대기' })),
  };
}
