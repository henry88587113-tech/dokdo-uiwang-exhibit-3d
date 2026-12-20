// 3D 디지털 독도 전시관 — 0원 자체 다국어(i18n) 엔진 (KO · EN · JA · ZH · VI · ID · ES)
// · 브라우저 자동번역(notranslate)은 잠가 두고, 우리 사전으로만 번역합니다.
// · 화면은 t('한국어 원문') / localize({ko,en,...}) 로 그려지고, 언어를 바꾸면 현재 화면을 다시 그립니다.
import { DICT } from '../data/i18n-dict.js?v=20261220-err1';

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

export function setLang(code) {
  if (!LANGS.some((l) => l.code === code)) return;
  const changed = code !== lang;
  lang = code;
  try { localStorage.setItem(LS_KEY, code); } catch (_) {}
  document.documentElement.lang = langInfo().htmlLang;
  renderSwitches();
  if (changed) listeners.forEach((fn) => { try { fn(code); } catch (e) { console.warn('[i18n listener]', e); } });
}
export function onLangChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function langSwitchHtml() {
  return `<div class="lang-switch" role="group" aria-label="Language">${LANGS.map((l) => `<button type="button" class="ls-btn${l.code === lang ? ' on' : ''}" data-lang="${l.code}" title="${l.name}" aria-label="${l.name}">${l.label}</button>`).join('')}</div>`;
}

function renderSwitches() {
  document.querySelectorAll('.lang-switch .ls-btn').forEach((b) => b.classList.toggle('on', b.dataset.lang === lang));
}

// 헤더에 심어 둔 언어 스위치를 클릭하면 즉시 전환 (이벤트 위임 — 한 번만 등록)
let delegated = false;
export function initI18n() {
  document.documentElement.lang = langInfo().htmlLang;
  if (delegated) return;
  delegated = true;
  document.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('.lang-switch .ls-btn');
    if (!b) return;
    setLang(b.dataset.lang);
  });
}
export function mountLangSwitch() { renderSwitches(); }
