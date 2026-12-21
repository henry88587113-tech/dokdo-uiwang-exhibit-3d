// 3D 디지털 독도 전시관 — 0원 자체 다국어(i18n) 엔진 (KO · EN · JA · ZH · VI · ID · ES)
// · 브라우저 자동번역(notranslate)은 잠가 두고, 우리 사전으로만 번역합니다.
// · 화면은 t('한국어 원문') / localize({ko,en,...}) 로 그려지고, 언어를 바꾸면 현재 화면을 다시 그립니다.
import { DICT } from '../data/i18n-dict.js?v=20261221-muse1';

export const LANGS = [
  { code: 'ko', label: 'KO', name: '한국어', htmlLang: 'ko' },
  { code: 'en', label: 'EN', name: 'English', htmlLang: 'en' },
  { code: 'ja', label: 'JA', name: '日本語', htmlLang: 'ja' },
  { code: 'zh', label: 'ZH', name: '中文', htmlLang: 'zh-CN' },
  { code: 'vi', label: 'VI', name: 'Tiếng Việt', htmlLang: 'vi' },
  { code: 'id', label: 'ID', name: 'Bahasa Indonesia', htmlLang: 'id' },
  { code: 'es', label: 'ES', name: 'Español', htmlLang: 'es' },
];
const IDX = { en: 0, ja: 1, zh: 2, vi: 3, id: 4, es: 5 };
const LS_KEY = 'dokdo_exhibit_lang_v1';
const listeners = new Set();

function detectLang() {
  try {
    const saved = localStorage.getItem(LS_KEY);
    if (saved && LANGS.some((l) => l.code === saved)) return saved;
  } catch (_) {}
  return 'ko';
}
let lang = detectLang();

export function getLang() { return lang; }
export function isKo() { return lang === 'ko'; }
export function langInfo(code = lang) { return LANGS.find((l) => l.code === code) || LANGS[0]; }

function pickRow(row) {
  if (!row) return null;
  if (typeof row === 'string') return row;
  if (lang === 'ko') return row.ko ?? row[0];
  const i = IDX[lang];
  return row[i] ?? row[0] ?? null;
}

// 한 줄 번역 (사전에 없으면 한국어 원문 그대로)
export function t(ko) {
  if (lang === 'ko' || ko == null) return ko;
  const s = String(ko);
  const row = DICT[s];
  if (row) { const v = pickRow(row); if (v) return v; }
  return s;
}

// 데이터 오브젝트 {ko,en,ja,zh,vi,id,es} 에서 현재 언어 문자열 선택
export function L(obj) {
  if (obj == null) return '';
  if (typeof obj === 'string') return t(obj);
  return obj[lang] ?? obj.en ?? obj.ko ?? '';
}

function applyDocTitle() {
  try {
    const row = DICT['doc.title'];
    if (!row) return;
    document.title = lang === 'ko' ? '3D 디지털 독도 전시관 — (사)영토지킴이 독도사랑회 의왕지회' : (row[IDX[lang]] ?? row[0]);
  } catch (_) {}
}
export function setLang(code) {
  if (!LANGS.some((l) => l.code === code)) return;
  const changed = code !== lang;
  lang = code;
  try { localStorage.setItem(LS_KEY, code); } catch (_) {}
  document.documentElement.lang = langInfo().htmlLang;
  applyDocTitle();
  renderSwitches();
  if (changed) listeners.forEach((fn) => { try { fn(code); } catch (e) { console.warn('[i18n listener]', e); } });
}
export function onLangChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

// 터치 편한 언어 드롭다운 (🌐 한국어 ▾) — 헤더의 작은 7개국어 칩을 대신합니다.
export function langSwitchHtml() {
  const cur = langInfo();
  return `<label class="lang-switch" title="Language">
    <span class="ls-globe" aria-hidden="true">🌐</span>
    <span class="ls-label" data-lang-label>${cur.name}</span>
    <span class="ls-caret" aria-hidden="true">▾</span>
    <select class="ls-select" data-lang-select aria-label="${cur.name} — Language">
      ${LANGS.map((l) => `<option value="${l.code}"${l.code === lang ? ' selected' : ''}>${l.name}</option>`).join('')}
    </select>
  </label>`;
}

function renderSwitches() {
  const info = langInfo();
  document.querySelectorAll('.lang-switch').forEach((w) => {
    const lab = w.querySelector('[data-lang-label]'); if (lab) lab.textContent = info.name;
    const sel = w.querySelector('[data-lang-select]'); if (sel && sel.value !== lang) sel.value = lang;
    sel && sel.setAttribute('aria-label', info.name + ' — Language');
  });
}

// 헤더에 심어 둔 언어 드롭다운을 바꾸면 즉시 전환 (이벤트 위임 — 한 번만 등록)
let delegated = false;
export function initI18n() {
  document.documentElement.lang = langInfo().htmlLang;
  applyDocTitle();
  if (delegated) return;
  delegated = true;
  const onChange = (e) => {
    const s = e.target && e.target.closest && e.target.closest('.lang-switch .ls-select');
    if (!s) return;
    setLang(s.value);
  };
  document.addEventListener('change', onChange);
}
export function mountLangSwitch() { renderSwitches(); }
