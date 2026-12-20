// 3D 디지털 독도 전시관 — PWA 앱 설치 (📲 앱 설치 버튼 · beforeinstallprompt · iOS/미지원 브라우저 3단계 안내 모달)
import { openModal, closeModal } from './ui.js?v=20261220-polish1';
import { t } from './i18n.js?v=20261220-polish1';

let deferredPrompt = null;
let installed = false;
let swReg = null;

export function isStandalone() {
  try {
    return (window.matchMedia && window.matchMedia('(display-mode: standalone)').matches) || window.navigator.standalone === true;
  } catch (_) { return false; }
}
export function canPrompt() { return !!deferredPrompt; }
export function isInstalled() { return installed || isStandalone(); }

export function initPwa() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPrompt = e;
    document.querySelectorAll('[data-pwa-install]').forEach((b) => { b.classList.add('pwa-ready'); b.disabled = false; });
    refreshInstallButtons();
  });
  window.addEventListener('appinstalled', () => {
    installed = true; deferredPrompt = null;
    refreshInstallButtons();
  });
  if ('serviceWorker' in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    let reloadingOnSwChange = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (!hadController || reloadingOnSwChange) return;
      reloadingOnSwChange = true;
      window.location.reload();
    });
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js', { scope: './', updateViaCache: 'none' }).then((reg) => {
        swReg = reg;
        window.__pwa = Object.assign(window.__pwa || {}, { sw: true, swScope: reg.scope, swState: reg.active ? 'active' : (reg.installing ? 'installing' : (reg.waiting ? 'waiting' : 'none')) });
        const checkForUpdate = () => { try { const p = reg.update(); if (p && p.catch) p.catch(() => {}); } catch (_) {} };
        checkForUpdate();
        document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkForUpdate(); });
      }).catch((err) => { console.warn('[pwa sw]', err && err.message); });
    });
  }
  window.__pwa = Object.assign(window.__pwa || {}, {
    init: true, canPrompt: canPrompt, isStandalone, isInstalled, openGuide: openInstallGuide, triggerInstall,
  });
}

function refreshInstallButtons() {
  document.querySelectorAll('[data-pwa-install]').forEach((b) => {
    if (isInstalled()) { b.classList.add('pwa-installed'); const lab = b.querySelector('.pwa-label'); if (lab) lab.textContent = t('✅ 앱 설치됨'); }
  });
}

export function installButtonHtml(cls = '') {
  return `<button type="button" class="pwa-install-btn ${cls}" data-pwa-install>📲 <span class="pwa-label">${t('앱 설치')}</span></button>`;
}

export function mountInstallButtons(root) {
  root.querySelectorAll('[data-install-slot]').forEach((slot) => { slot.innerHTML = installButtonHtml(); });
  root.querySelectorAll('[data-pwa-install]').forEach((b) => {
    if (b.dataset.pwaBound) return; b.dataset.pwaBound = '1';
    b.addEventListener('click', () => { triggerInstall(); });
  });
  refreshInstallButtons();
}

export async function triggerInstall() {
  if (isInstalled()) return;
  if (deferredPrompt) {
    try {
      deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      if (choice && choice.outcome === 'accepted') installed = true;
      deferredPrompt = null;
      refreshInstallButtons();
      return;
    } catch (_) { /* 안내 모달로 폴백 */ }
  }
  openInstallGuide();
}

function detectOs() {
  const ua = navigator.userAgent || '';
  const iOS = /iPad|iPhone|iPod/.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const android = /Android/i.test(ua);
  const inApp = /KAKAOTALK|Instagram|FBAN|FBAV|NAVER|Line\//i.test(ua);
  return { iOS, android, inApp, desktop: !iOS && !android };
}

const SVG = {
  share: `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><rect x="8" y="16" width="32" height="24" rx="5" fill="#e8f1ff" stroke="#1f5fa8" stroke-width="3"/><path d="M24 30V8M24 8l-7 7M24 8l7 7" fill="none" stroke="#1f5fa8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  menu: `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><circle cx="24" cy="24" r="19" fill="#e8f1ff" stroke="#1f5fa8" stroke-width="3"/><circle cx="24" cy="15" r="2.8" fill="#1f5fa8"/><circle cx="24" cy="24" r="2.8" fill="#1f5fa8"/><circle cx="24" cy="33" r="2.8" fill="#1f5fa8"/></svg>`,
  home: `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><rect x="5" y="5" width="38" height="38" rx="9" fill="#e8f1ff" stroke="#1f5fa8" stroke-width="3"/><path d="M14 25l10-9 10 9v10H28v-7h-8v7H14z" fill="#1f5fa8"/></svg>`,
  phone: `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><rect x="13" y="4" width="22" height="40" rx="5" fill="#e8f1ff" stroke="#1f5fa8" stroke-width="3"/><rect x="17" y="10" width="14" height="22" rx="2" fill="#ffffff" stroke="#9db8ff" stroke-width="2"/><circle cx="24" cy="38" r="2" fill="#1f5fa8"/></svg>`,
  install: `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#e8f1ff" stroke="#1f5fa8" stroke-width="3"/><path d="M24 12v16M24 28l-6-6M24 28l6-6M14 36h20" fill="none" stroke="#1f5fa8" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  check: `<svg viewBox="0 0 48 48" width="44" height="44" aria-hidden="true"><circle cx="24" cy="24" r="20" fill="#e6fff2" stroke="#1fb573" stroke-width="3"/><path d="M15 25l6 6 12-13" fill="none" stroke="#1fb573" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
};

export function openInstallGuide() {
  const os = detectOs();
  const steps = os.iOS ? [
    { icon: SVG.share, title: t('1. 공유 버튼 누르기'), text: t('Safari 아래쪽(맥은 위쪽)의 공유 아이콘을 누르세요.') },
    { icon: SVG.home, title: t('2. 홈 화면에 추가'), text: t('메뉴에서 [홈 화면에 추가]를 선택하세요.') },
    { icon: SVG.check, title: t('3. 추가 누르기'), text: t('오른쪽 위 [추가]를 누르면 홈 화면에 독도 3D 전시관 앱이 생겨요!') },
  ] : os.android ? [
    { icon: SVG.menu, title: t('1. 브라우저 메뉴 누르기'), text: t('Chrome 오른쪽 위 [⋮] 메뉴를 누르세요.') },
    { icon: SVG.install, title: t('2. 앱 설치 · 홈 화면에 추가'), text: t('[앱 설치] 또는 [홈 화면에 추가]를 선택하세요.') },
    { icon: SVG.check, title: t('3. 설치 누르기'), text: t('[설치]를 누르면 홈 화면에 독도 3D 전시관 앱이 생겨요!') },
  ] : [
    { icon: SVG.install, title: t('1. 주소창의 설치 아이콘'), text: t('Chrome·Edge 주소창 오른쪽의 [설치] 아이콘을 누르세요.') },
    { icon: SVG.menu, title: t('2. 또는 브라우저 메뉴'), text: t('메뉴에서 [저장 및 공유 → 앱으로 설치]를 선택해도 돼요.') },
    { icon: SVG.check, title: t('3. 설치 누르기'), text: t('[설치]를 누르면 바탕화면·시작 메뉴에 독도 3D 전시관 앱이 생겨요!') },
  ];
  openModal(`<div class="pwa-modal notranslate" translate="no">
      <div class="pwa-modal-head">${SVG.phone}<div><h3>📲 ${t('독도 3D 전시관 앱 설치')}</h3><p class="pwa-sub">${t('홈 화면에 추가하면 앱처럼 전체 화면으로 열리고, 한 번 누르면 바로 시작해요!')}</p></div></div>
      ${os.inApp ? `<div class="pwa-inapp">💡 ${t('지금은 앱 안 브라우저예요. 오른쪽 위 [⋯] → [다른 브라우저로 열기](Chrome·Safari) 후 설치해 주세요.')}</div>` : ''}
      <div class="pwa-steps">
        ${steps.map((s) => `<div class="pwa-step"><div class="pwa-step-icon">${s.icon}</div><div><b>${s.title}</b><p>${s.text}</p></div></div>`).join('')}
      </div>
      ${canPrompt() ? `<button type="button" class="btn btn-primary" id="pwa-prompt-btn">📲 ${t('지금 바로 설치하기')}</button>` : ''}
      <button type="button" class="btn btn-ghost" id="pwa-close-btn">${t('확인했어요')}</button>
      <div class="pwa-note">${t('무료 · 설치 용량 거의 없음 · 브라우저 설정에서 언제든 삭제 가능')}</div>
    </div>`, { cls: 'modal-pwa' });
  const close = () => closeModal();
  document.querySelector('#pwa-close-btn')?.addEventListener('click', close);
  document.querySelector('#pwa-prompt-btn')?.addEventListener('click', async () => { closeModal(); await triggerInstall(); });
}
