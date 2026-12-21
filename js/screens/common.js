// 3D 디지털 독도 전시관 — 공통 헤더 · 모달(시네마 유튜브 · 패널 확대 · 사용법 · 출처)
import { openModal, closeModal, esc, ICON_X } from '../core/ui.js?v=20261221-muse1';
import { t, L, getLang, langSwitchHtml } from '../core/i18n.js?v=20261221-muse1';
import { SOURCES, SOURCE_MAP, ZONE_MAP, PHOTO, HISTORY, ECOLOGY, UIWANG } from '../data/content.js?v=20261221-muse1';
import { getYoutube, getUploads, markZoneVisited } from '../core/store.js?v=20261221-muse1';
import { ytThumbSrc, mountYtThumbs } from '../core/ytthumb.js?v=20261221-muse1';

export const HUB_URL = 'https://henry88587113-tech.github.io/playon-3d/#/';

// 출처(위키미디어 원제목 등)에 한국어가 섞인 항목은 외국어 화면에서 영어 표기로 보여 줍니다.
const SRC_LOCAL = {
  '독도 일출 및 일몰 (13)': 'Dokdo sunrise and sunset (13)',
  '독도 일출 및 일몰 (10)': 'Dokdo sunrise and sunset (10)',
  '독도(아리랑 3호) (686)': 'Dokdo (Arirang 3) (686)',
  '독도 땅채송화': 'Dokdo Sedum oryzifolium',
  '독도해국': 'Dokdo aster (Aster spathulifolius)',
  'Paldochongdo (팔도총도) — 우산도': 'Paldochongdo (Map of the Eight Provinces) — Usando',
  '조선 시대 지도 (《신증동국여지승람》)': 'Joseon-era map (Sinjeung Dongguk Yeoji Seungnam)',
  '전민조 촬영 / National Museum of Korean Contemporary History': 'Photo by Jeon Min-jo / National Museum of Korean Contemporary History',
  '대한민국 국군 Republic of Korea Armed Forces': 'Republic of Korea Armed Forces',
  'KOGL Type 1 (공공누리 제1유형)': 'KOGL Type 1 (Korea Open Government License)',
};
function locSrc(v) { return getLang() === 'ko' ? v : (SRC_LOCAL[v] || v); }

export function headerHtml(active = 'home') {
  const on = (k) => (active === k ? ' on' : '');
  return `<header class="site-header notranslate" translate="no">
    <div class="header-inner">
      <a class="back-hub" href="${HUB_URL}" target="_blank" rel="noopener noreferrer" title="${esc(t('PLAY ON 3D 허브로 이동'))}">← PLAY ON 3D</a>
      <a class="brand-mini" href="#/" title="Dokdo 3D Exhibition"><span class="bm-mark">${esc(getLang() === 'ko' ? '독도' : 'DOKDO')}</span><span class="bm-name">DOKDO <b>3D</b></span></a>
      <nav class="hnav" aria-label="Main">
        <a href="#/" class="hnav-home${on('home')}">🏠 ${esc(t('홈'))}</a>
        <a href="#/exhibit" class="${on('exhibit')}">${esc(t('3D 전시관'))}</a>
        <a href="#/video" class="${on('video')}">${esc(t('유튜브 영상'))}</a>
        <a href="#/guestbook" class="${on('guestbook')}">${esc(t('방명록'))}</a>
        <button type="button" data-guide>? ${esc(t('사용법'))}</button>
      </nav>
      <div class="header-tools">
        ${langSwitchHtml()}
        <span data-install-slot></span>
      </div>
    </div>
  </header>`;
}

export function footerHtml() {
  return `<footer class="site-footer notranslate" translate="no">
    <div class="sf-inner">
      <div><b>3D ${esc(t('디지털 독도 전시관'))}</b> · ${esc(t('(사)영토지킴이 독도사랑회 의왕지회'))}</div>
      <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
        <button type="button" class="btn btn-ghost btn-sm" data-sources>ⓘ ${esc(t('출처'))}</button>
        <button type="button" class="btn btn-ghost btn-sm" data-guide>? ${esc(t('사용법'))}</button>
        <a class="btn btn-ghost btn-sm" href="${HUB_URL}" target="_blank" rel="noopener noreferrer">← PLAY ON 3D</a>
      </div>
    </div>
  </footer>`;
}

export function bindCommon(root) {
  root.querySelectorAll('[data-guide]').forEach((b) => b.addEventListener('click', openGuideModal));
  root.querySelectorAll('[data-sources]').forEach((b) => b.addEventListener('click', openSourcesModal));
}

// ---------------- 🎬 시네마 유튜브 모달 (16:9) ----------------
export function openCinemaModal(video) {
  const v = video || getYoutube();
  const hl = { ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-CN', vi: 'vi', id: 'id', es: 'es' }[getLang()] || 'ko';
  const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?autoplay=1&rel=0&playsinline=1&hl=${hl}`;
  const title = v.title || v.id;
  const html = `
    <div class="cinema-head">
      <b><span class="ch-live">● MAIN LED</span> ${esc(t('대형 LED 스크린 · 유튜브 영상'))}</b>
      <button type="button" class="ch-x" data-cinema-close>${ICON_X} ${esc(t('닫기'))}</button>
    </div>
    <div class="cinema-player">
      <div class="cinema-poster"><img class="cinema-poster-img" src="${ytThumbSrc(v.id)}" data-yt-id="${esc(v.id)}" data-yt-fallback="${PHOTO.sunset}" alt="${esc(title)}"><span class="cp-play" aria-hidden="true"></span><span class="cp-tag">▶ YouTube · ${esc(title)}</span></div>
      <iframe id="youtube-cinema-iframe" src="${src}" title="${esc(title)}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
    </div>
    <div class="cinema-foot">
      <span>${esc(v.channel || 'YouTube')} · ${esc(title)}</span>
      <span><a href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener noreferrer">YouTube${esc(t('에서 크게 보기'))} ↗</a></span>
    </div>`;
  const modal = openModal(html, { cls: 'modal-cinema modal-wide' });
  mountYtThumbs(modal, PHOTO.sunset);
  modal.querySelector('[data-cinema-close]')?.addEventListener('click', closeModal);
  return modal;
}

// ---------------- 📜 패널 확대 해설 카드 ----------------
function zoneItemsOf(zoneId) {
  if (zoneId === 'history') return HISTORY;
  if (zoneId === 'eco') return ECOLOGY;
  if (zoneId === 'uiwang') return UIWANG;
  return [];
}
export function openItemModal(item, zoneId) {
  markZoneVisited(zoneId); // 패널을 실제로 열어본 구역을 관람 완료로 기록 (인증서 발급 조건)
  const zone = ZONE_MAP[zoneId] || { title: '' };
  const uploads = getUploads();
  const upload = item.slot ? uploads[item.slot] : null;
  const imgSrc = upload || item.img || null;
  const badge = zoneId === 'history' ? item.era : zoneId === 'uiwang' ? item.year : (item.tag ? L(item.tag) : '');
  const credit = item.creditKey && SOURCE_MAP[item.creditKey] ? SOURCE_MAP[item.creditKey] : null;
  const extra = item.extra && zoneId === 'eco' ? `<div class="detail-extra"><img src="${esc(item.extra)}" alt="${esc(L(item.title))}"></div>` : '';
  const imgBlock = imgSrc
    ? `<div class="detail-img"><img src="${esc(imgSrc)}" alt="${esc(L(item.title))}"><span class="di-badge">${esc(badge)}</span></div>`
    : `<div class="detail-placeholder"><div class="dp-icon">${esc(item.icon || '🏛')}</div><div class="dp-num">${esc(item.num || '')}</div><span class="dp-ph">${esc(t('디지털 아카이브'))}</span></div>`;
  const notice = zoneId === 'uiwang'
    ? `<div class="detail-notice">${esc(t('공식 로고와 지회 사진은 승인본이 확인된 뒤에만 전시관에 게시됩니다.'))}</div>`
    : '';
  const creditHtml = credit
    ? `<div class="detail-credit">📷 ${esc(locSrc(credit.title))} · ${esc(locSrc(credit.author))} · ${esc(locSrc(credit.license))} · <a href="${esc(credit.page)}" target="_blank" rel="noopener noreferrer">Wikimedia Commons</a></div>`
    : `<div class="detail-credit">© 3D ${esc(t('디지털 독도 전시관'))} · ${esc(t('(사)영토지킴이 독도사랑회 의왕지회'))}</div>`;
  // 닫기는 오른쪽 위 ✕ 하나만 — 아래에는 패널 이전/다음 이동 버튼을 둡니다.
  const list = zoneItemsOf(zoneId);
  const idx = list.findIndex((x) => x.id === item.id);
  const navHtml = (list.length > 1 && idx >= 0)
    ? `<div class="detail-actions detail-nav">
        <button type="button" class="btn btn-ghost btn-sm" data-item-nav="-1" ${idx <= 0 ? 'disabled' : ''}>‹ ${esc(t('이전'))}</button>
        <span class="detail-count">${idx + 1} / ${list.length}</span>
        <button type="button" class="btn btn-ghost btn-sm" data-item-nav="1" ${idx >= list.length - 1 ? 'disabled' : ''}>${esc(t('다음'))} ›</button>
      </div>` : '';
  const html = `
    <button type="button" class="modal-close" data-close-modal aria-label="${esc(t('닫기'))}">${ICON_X}</button>
    ${imgBlock}
    <div class="detail-body">
      <div class="db-org">${esc(zone.icon || '')} ${esc(L(zone.title))}</div>
      <h3>${esc(L(item.title))}</h3>
      <p class="db-text">${esc(L(item.body))}</p>
      ${extra}
      ${notice}
      ${creditHtml}
      ${navHtml}
    </div>`;
  const modal = openModal(html, { cls: 'modal-wide' });
  modal.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', closeModal));
  modal.querySelectorAll('[data-item-nav]').forEach((b) => b.addEventListener('click', () => {
    const ni = idx + Number(b.dataset.itemNav);
    if (ni >= 0 && ni < list.length) openItemModal(list[ni], zoneId);
  }));
  const onKey = (e) => {
    if (!document.body.contains(modal)) { document.removeEventListener('keydown', onKey); return; }
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    const ni = idx + (e.key === 'ArrowLeft' ? -1 : 1);
    if (ni >= 0 && ni < list.length) { e.preventDefault(); document.removeEventListener('keydown', onKey); openItemModal(list[ni], zoneId); }
  };
  document.addEventListener('keydown', onKey);
  return modal;
}

// ---------------- ❓ 사용법 모달 ----------------
export function openGuideModal() {
  const html = `
    <button type="button" class="modal-close" data-close aria-label="${esc(t('닫기'))}">${ICON_X}</button>
    <div class="guide-head">
      <div class="guide-kicker">HOW TO VISIT · ${esc(t('관람 안내'))}</div>
      <h3>${esc(t('3D 전시관 3분 사용법'))}</h3>
      <p>${esc(t('설치 없이 브라우저에서 바로 관람할 수 있어요. 무료이며, 7개국어로 안내합니다.'))}</p>
    </div>
    <div class="guide-steps">
      <div class="guide-step"><span class="gs-no">1</span><div><b>${esc(t('전시관 입장'))}</b><p>${esc(t('상단 [3D 전시관]을 누르면 중앙 대형 LED 스크린이 있는 메인 홀에 도착합니다.'))}</p></div></div>
      <div class="guide-step"><span class="gs-no">2</span><div><b>${esc(t('자유롭게 이동'))}</b><p>${esc(t('키보드로 걷고, 바닥을 클릭하면 그곳으로 걸어갑니다. 아래 빠른 이동 칩으로 4개 구역을 바로 찾아갈 수 있어요.'))}</p>
        <div class="guide-keys"><kbd>↑</kbd><kbd>↓</kbd><kbd>←</kbd><kbd>→</kbd></div>
        <p>${esc(t('휴대폰에서는 왼쪽 아래 방향 패드로 이동합니다.'))}</p></div></div>
      <div class="guide-step"><span class="gs-no">3</span><div><b>${esc(t('중앙 LED 스크린 영상'))}</b><p>${esc(t('메인 홀 중앙의 큰 스크린을 클릭(또는 [▶ 영상 재생])하면 16:9 영상 보기 창이 열립니다.'))}</p></div></div>
      <div class="guide-step"><span class="gs-no">4</span><div><b>${esc(t('4개 전시 구역 관람'))}</b><p>${esc(t('📜 독도 역사관 · 🌊 생태·지리관 · 🤝 의왕지회 활동 갤러리 · 🎓 명예 관람 인증서 & 방명록. 벽면 패널을 클릭하면 고화질 확대 해설 카드가 열립니다.'))}</p></div></div>
      <div class="guide-step"><span class="gs-no">5</span><div><b>${esc(t('인증서 발급 · 방명록'))}</b><p>${esc(t('이름과 소속을 넣어 [명예 관람 인증서]를 그림 파일로 저장하거나 인쇄하고, 방명록에 독도 응원 한마디를 남겨 보세요.'))}</p></div></div>
      <div class="guide-step"><span class="gs-no">6</span><div><b>${esc(t('앱 설치 · 언어 변경'))}</b><p>${esc(t('오른쪽 위 [📲 앱 설치]로 홈 화면에 추가할 수 있고, [🌐 한국어 ▾] 언어 선택에서 7개국어로 바로 바꿔 볼 수 있습니다.'))}</p></div></div>
    </div>
    <div class="guide-actions">
      <a class="btn btn-primary" href="#/exhibit" data-close>🏛️ ${esc(t('3D 전시관 입장하기'))}</a>
      <button type="button" class="btn btn-ghost" data-close>${esc(t('닫기'))}</button>
    </div>`;
  const modal = openModal(html, { cls: 'modal-guide' });
  modal.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  return modal;
}

// ---------------- ⓘ 출처 모달 ----------------
export function openSourcesModal() {
  const rows = SOURCES.map((s) => `<div class="source-row"><span class="sr-file">${esc(s.file)}</span><div><b>${esc(locSrc(s.title))}</b> · ${esc(locSrc(s.author))} · ${
    s.licenseUrl ? `<a href="${esc(s.licenseUrl)}" target="_blank" rel="noopener noreferrer">${esc(locSrc(s.license))}</a>` : esc(locSrc(s.license))
  } · <a href="${esc(s.page)}" target="_blank" rel="noopener noreferrer">${esc(t('원본'))}</a></div></div>`).join('');
  const html = `
    <button type="button" class="modal-close" data-close aria-label="${esc(t('닫기'))}">${ICON_X}</button>
    <div class="sources-head">
      <h3>ⓘ ${esc(t('사진 · 영상 출처와 라이선스'))}</h3>
      <p>${esc(t('이 전시관은 상업적 이용이 가능한 공개 라이선스 사진과 직접 만든 3D 공간·그래픽, 유튜브 공식 임베드만 사용합니다.'))}</p>
    </div>
    <div class="sources-list">${rows}</div>
    <div class="sources-foot">
      <div class="sf-note">📺 ${esc(t('유튜브 영상은 youtube-nocookie.com 공식 임베드 플레이어로만 재생합니다. 기본 영상은 대한민국 외교부의 공개 영상입니다.'))}</div>
      <div class="sf-note">🏛️ ${esc(t('3D 전시관 공간·조명·바닥·푸른 나침반 그래픽·LED 스크린 UI는 이 사이트에서 직접 제작(절차적 생성)했으며, AI 분위기 그라데이션 아트를 함께 사용했습니다.'))}</div>
      <div class="sf-note">🤝 ${esc(t('(사)영토지킴이 독도사랑회 의왕지회의 공식 로고와 활동 사진은 무단으로 복제하지 않았습니다. 승인본이 확인된 뒤에만 게시됩니다.'))}</div>
      <div class="sf-note">📜 ${esc(t('역사 사료: 《삼국사기》, 《세종실록지리지》, 《신증동국여지승람》 팔도총도, 대한제국 칙령 제41호, 1906년 심흥택 보고서, SCAPIN-677 등 공개 기록을 요약해 해설했습니다.'))}</div>
    </div>`;
  const modal = openModal(html, { cls: 'modal-sources' });
  modal.querySelectorAll('[data-close]').forEach((b) => b.addEventListener('click', closeModal));
  return modal;
}
