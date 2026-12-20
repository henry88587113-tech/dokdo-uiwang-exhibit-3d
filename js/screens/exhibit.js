// 3D 디지털 독도 전시관 — 3D 전시관 화면 (#/exhibit)
import { t, L, getLang } from '../core/i18n.js?v=20261220-cam2';
import { esc, isModalOpen, toast, openModal, closeModal } from '../core/ui.js?v=20261220-cam2';
import { ZONES, ZONE_MAP, EXHIBIT_TITLE, ORG_NAME } from '../data/content.js?v=20261220-cam2';
import { getYoutube, getUploads, listGuestbook } from '../core/store.js?v=20261220-cam2';
import { headerHtml, bindCommon, openCinemaModal, openItemModal } from './common.js?v=20261220-cam2';
import { mountHall } from '../three/hall3d.js?v=20261220-cam2';

const ZONE_LABEL = {
  hall: { icon: '🏛️', key: 'hall' },
};

export function mountExhibit(root, app) {
  const query = app && app.getQuery ? app.getQuery() : {};
  root.innerHTML = `
    ${headerHtml('exhibit')}
    <div class="exhibit-page notranslate" translate="no">
      <div class="hall3d" id="hall3d"></div>
      <div class="hall-loading" id="hall-loading"><div><div class="hl-ring"></div>${esc(t('3D 전시관을 준비하고 있어요…'))}</div></div>
      <div class="hud">
        <div class="hud-zone" id="hud-zone"><span class="hz-emoji">🏛️</span><span class="hz-name">${esc(t('메인 홀'))}</span></div>
        <div class="hud-hint"><span class="hh-desk">🖱️ ${esc(t('드래그: 시점 회전 · 바닥 클릭: 이동 · WASD/방향키: 걷기 · 패널 클릭: 확대'))}</span><span class="hh-mob">👆 ${esc(t('드래그: 시점 회전 · 탭: 패널 보기'))}</span></div>
        <div class="hud-side">
          <button type="button" class="hud-btn red" id="hud-screen">▶ ${esc(t('영상 재생'))}</button>
          <button type="button" class="hud-btn" id="hud-cert">🎓 ${esc(t('인증서'))}</button>
          <button type="button" class="hud-btn" id="hud-entrance">↺ ${esc(t('입구'))}</button>
        </div>
        <div class="zone-toast" id="zone-toast"><b></b><span></span></div>
        <div class="hud-hover" id="hud-hover"></div>
        <div class="hud-dpad" aria-label="${esc(t('이동 방향 패드'))}">
          <button type="button" class="dp-up" data-dpad="up" aria-label="up">▲</button>
          <button type="button" class="dp-left" data-dpad="left" aria-label="left">◀</button>
          <span class="dp-mid">${esc(t('이동'))}</span>
          <button type="button" class="dp-right" data-dpad="right" aria-label="right">▶</button>
          <button type="button" class="dp-down" data-dpad="down" aria-label="down">▼</button>
        </div>
        <div class="hud-quick">
          <button type="button" data-travel="history">📜 ${esc(t('역사관'))}</button>
          <button type="button" data-travel="eco">🌊 ${esc(t('생태·지리관'))}</button>
          <button type="button" data-travel="uiwang">🤝 ${esc(t('의왕지회'))}</button>
          <button type="button" data-travel="cert">🎓 ${esc(t('인증서·방명록'))}</button>
          <button type="button" data-travel="hall" class="primary">📺 ${esc(t('메인 스크린'))}</button>
        </div>
      </div>
    </div>`;
  bindCommon(root);

  const container = root.querySelector('#hall3d');
  const loading = root.querySelector('#hall-loading');
  const hudZone = root.querySelector('#hud-zone');
  const zoneToast = root.querySelector('#zone-toast');
  const hudHover = root.querySelector('#hud-hover');
  let toastTimer = 0;

  function updateZoneChip(zoneId) {
    const z = ZONE_MAP[zoneId];
    hudZone.querySelector('.hz-emoji').textContent = z ? z.icon : '🏛️';
    hudZone.querySelector('.hz-name').textContent = z ? L(z.title) : t('메인 홀');
  }
  function showZoneToast(zoneId) {
    const z = ZONE_MAP[zoneId];
    const b = zoneToast.querySelector('b'), s = zoneToast.querySelector('span');
    if (z) { b.textContent = z.icon + ' ' + L(z.title); s.textContent = L(z.desc); }
    else { b.textContent = '🏛️ ' + t('메인 홀'); s.textContent = t('중앙 대형 LED 스크린을 클릭하면 유튜브 영상이 16:9 큰 화면으로 재생됩니다.'); }
    zoneToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => zoneToast.classList.remove('show'), 3600);
  }

  const hall = mountHall(container, {
    t, L,
    getLang,
    getVideo: () => getYoutube(),
    getUploads: () => getUploads(),
    getGuestbook: () => listGuestbook(),
    getOrgName: () => L(ORG_NAME),
    isBlocked: () => isModalOpen(),
    onReady: () => { loading?.remove(); window.__exhibitReady = true; },
    onZoneChange: (zoneId) => { updateZoneChip(zoneId); showZoneToast(zoneId); },
    onHover: (u) => {
      if (!u) { hudHover.classList.remove('show'); return; }
      let txt = '';
      if (u.type === 'item') txt = '🔍 ' + L(u.item.title) + ' — ' + t('클릭해서 크게 보기');
      else if (u.type === 'screen') txt = '📺 ' + t('대형 LED 스크린') + ' — ' + t('클릭해서 영상 재생');
      else if (u.type === 'cert') txt = '🎓 ' + L(ZONE_MAP.cert.title) + ' — ' + t('클릭해서 인증서 만들기');
      else if (u.type === 'guestbook' || u.type === 'board') txt = '💬 ' + t('방명록') + ' — ' + t('클릭해서 방명록 보기');
      if (!txt) { hudHover.classList.remove('show'); return; }
      hudHover.textContent = txt; hudHover.classList.add('show');
    },
    onOpenItem: (item, zoneId) => { hudHover.classList.remove('show'); openItemModal(item, zoneId); },
    onOpenScreen: () => { hudHover.classList.remove('show'); openCinemaModal(getYoutube()); },
    onGo: (hash) => { location.hash = hash; },
  });

  // HUD wiring
  root.querySelector('#hud-screen')?.addEventListener('click', () => openCinemaModal(getYoutube()));
  root.querySelector('#hud-cert')?.addEventListener('click', () => { location.hash = '#/certificate'; });
  root.querySelector('#hud-entrance')?.addEventListener('click', () => { hall.travelTo('hall'); });
  root.querySelectorAll('[data-travel]').forEach((b) => b.addEventListener('click', () => {
    const z = b.dataset.travel;
    hall.travelTo(z);
    if (z === 'hall') { updateZoneChip('hall'); showZoneToast('hall'); }
  }));
  // D-pad (hold to move)
  root.querySelectorAll('[data-dpad]').forEach((b) => {
    const dir = b.dataset.dpad;
    const down = (e) => { e.preventDefault(); b.classList.add('down'); hall.setDpad(dir, true); try { b.setPointerCapture && b.setPointerCapture(e.pointerId); } catch (_) {} };
    const up = (e) => { b.classList.remove('down'); hall.setDpad(dir, false); };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', up);
    b.addEventListener('pointerleave', up);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // Deep link: #/exhibit?zone=history
  if (query.zone && (ZONE_MAP[query.zone] || query.zone === 'hall')) {
    setTimeout(() => { hall.travelTo(query.zone); }, 60);
  } else {
    updateZoneChip('hall');
  }

  const debugApi = { hall, zone: () => hall.debug() };
  if (app && app.setDebug) app.setDebug({ hall: () => hall.debug() });
  window.__exhibit = debugApi;

  return () => {
    clearTimeout(toastTimer);
    try { hall.destroy(); } catch (e) { console.warn('[hall destroy]', e && e.message); }
    if (window.__exhibit === debugApi) window.__exhibit = null;
    window.__exhibitReady = false;
  };
}
