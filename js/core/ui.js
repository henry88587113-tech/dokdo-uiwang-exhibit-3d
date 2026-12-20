// 3D 디지털 독도 전시관 — 공통 UI 유틸 (토스트, 모달, 포맷)

export function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

export function fmtDate(ts, lang = 'ko') {
  const d = new Date(ts);
  try {
    return d.toLocaleDateString(lang === 'ko' ? 'ko-KR' : lang, { year: 'numeric', month: lang === 'ko' ? 'long' : 'short', day: 'numeric' });
  } catch (_) {
    return `${d.getFullYear()}.${String(d.getMonth() + 1).padStart(2, '0')}.${String(d.getDate()).padStart(2, '0')}`;
  }
}
export function fmtDateTime(ts, lang = 'ko') {
  const d = new Date(ts);
  const pad = (n) => String(n).padStart(2, '0');
  if (lang === 'ko') return `${d.getFullYear()}년 ${d.getMonth() + 1}월 ${d.getDate()}일 ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  try {
    return d.toLocaleString(lang, { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
  } catch (_) {
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }
}

export function toast(msg, kind = 'ok', ms = 2400) {
  let wrap = document.getElementById('toast-wrap');
  if (!wrap) {
    wrap = document.createElement('div');
    wrap.id = 'toast-wrap';
    wrap.className = 'notranslate';
    wrap.setAttribute('translate', 'no');
    document.body.appendChild(wrap);
  }
  const el = document.createElement('div');
  el.className = `toast toast-${kind}`;
  el.setAttribute('role', 'status');
  el.textContent = msg;
  wrap.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => { el.classList.remove('show'); setTimeout(() => el.remove(), 300); }, ms);
}

export function openModal(html, opts = {}) {
  const root = document.getElementById('modal-root');
  root.innerHTML = `<div class="modal-backdrop" data-backdrop="${opts.dismissable === false ? '0' : '1'}"><div class="modal ${opts.cls || ''}" role="dialog" aria-modal="true">${html}</div></div>`;
  root.style.display = 'block';
  document.body.classList.add('modal-open');
  const backdrop = root.querySelector('.modal-backdrop');
  if (opts.dismissable !== false) {
    backdrop.addEventListener('mousedown', (e) => { if (e.target === backdrop) closeModal(); });
  }
  return root.querySelector('.modal');
}
export function closeModal() {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.innerHTML = '';
  root.style.display = 'none';
  document.body.classList.remove('modal-open');
}
export function isModalOpen() {
  const root = document.getElementById('modal-root');
  return !!(root && root.style.display !== 'none' && root.innerHTML.trim());
}

export function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return Promise.resolve(fallbackCopy(text));
}
function fallbackCopy(text) {
  const ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch (_) {}
  ta.remove();
}

export function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename;
  document.body.appendChild(a); a.click();
  setTimeout(() => { a.remove(); URL.revokeObjectURL(url); }, 800);
}

// ---------- 인라인 SVG 아이콘 (폰트 의존 유니코드 글리프 깨짐(☒) 방지) ----------
export const ICON_X = '<svg class="ic-svg ic-x" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19"/></svg>';
export const ICON_REFRESH = '<svg class="ic-svg ic-refresh" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/></svg>';
export const ICON_RESET = '<svg class="ic-svg ic-reset" viewBox="0 0 24 24" width="1em" height="1em" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M4 12a8 8 0 1 0 2.34-5.66"/><path d="M4 4v5h5"/></svg>';

// ---------- Esc 키로 열린 모달 닫기 (3곳 공통) ----------
if (typeof window !== 'undefined' && !window.__escModalBound) {
  window.__escModalBound = true;
  window.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' && e.key !== 'Esc') return;
    const root = document.getElementById('modal-root');
    if (!root || root.style.display === 'none' || !root.innerHTML.trim()) return;
    const btn = root.querySelector('.modal-close, [data-cinema-close], [data-close-modal], .x[data-close], .x, [data-close]');
    if (btn) { try { btn.click(); e.preventDefault(); return; } catch (_) {} }
    closeModal();
  });
}
