// 3D 디지털 독도 전시관 — 홈(랜딩)
import { t, L } from '../core/i18n.js?v=20261220-desk3';
import { esc } from '../core/ui.js?v=20261220-desk3';
import { ZONES, EXHIBIT_TITLE, ORG_NAME, PHOTO } from '../data/content.js?v=20261220-desk3';
import { getYoutube } from '../core/store.js?v=20261220-desk3';
import { headerHtml, footerHtml, bindCommon, openCinemaModal, openSourcesModal, openGuideModal, HUB_URL } from './common.js?v=20261220-desk3';
import { ytThumbSrc, mountYtThumbs } from '../core/ytthumb.js?v=20261220-desk3';

const ZONE_IMG = {
  history: PHOTO.doc1906,
  eco: PHOTO.dongdo,
  uiwang: null,
  cert: PHOTO.sunrise,
};

export function mountHome(root) {
  const video = getYoutube();
  const thumb = ytThumbSrc(video.id);
  const zoneCards = ZONES.map((z, i) => {
    const img = ZONE_IMG[z.id];
    const thumbHtml = img
      ? `<div class="zone-thumb"><img src="${img}" alt="${esc(L(z.title))}" loading="lazy"><span class="zt-icon">${z.icon}</span>${z.id === 'uiwang' ? `<span class="zt-slot">${esc(t('승인본 교체'))}</span>` : ''}</div>`
      : `<div class="zone-thumb placeholder-art"><span class="pa-mark">${esc(t('의왕'))}</span><span class="zt-icon">${z.icon}</span><span class="zt-slot">${esc(t('승인본 교체'))}</span></div>`;
    return `<a class="zone-card" href="#/exhibit?zone=${z.id}" data-zone-card="${z.id}">
      ${thumbHtml}
      <div class="zone-body">
        <h3>${z.icon} ${esc(L(z.title))}</h3>
        <p>${esc(L(z.desc))}</p>
        <span class="zone-go">${esc(t('전시관에서 보기'))} →</span>
      </div>
    </a>`;
  }).join('');

  root.innerHTML = `
  <div class="landing notranslate" translate="no">
    ${headerHtml('home')}
    <section class="hero">
      <div class="hero-bg" style="background-image:url('${PHOTO.hero}')"></div>
      <div class="hero-shade"></div>
      <div class="hero-inner">
        <div class="hero-copy">
          <span class="hero-kicker">3D DIGITAL EXHIBITION · ${esc(t('무료 관람'))}</span>
          <h1>${esc(L(EXHIBIT_TITLE))}</h1>
          <div class="hero-org">${esc(L(ORG_NAME))}</div>
          <p class="hero-tag">${esc(t('중앙 대형 LED 스크린의 유튜브 영상과 4개 전시 구역을 3D 공간에서 자유롭게 걸어 다니며 관람하세요. 관람 후에는 나만의 명예 관람 인증서와 방명록까지.'))}</p>
          <div class="hero-cta">
            <a class="btn btn-gold" href="#/exhibit" id="cta-enter">🏛️ ${esc(t('3D 전시관 입장'))}</a>
            <button type="button" class="btn btn-primary" id="cta-screen">▶ ${esc(t('대형 스크린 영상 재생'))}</button>
            <a class="btn btn-white" href="#/certificate">🎓 ${esc(t('명예 관람 인증서'))}</a>
          </div>
          <div class="hero-stats">
            <div class="hero-stat"><b>4</b><span>${esc(t('전시 구역'))}</span></div>
            <div class="hero-stat"><b>7</b><span>${esc(t('개국어 안내'))}</span></div>
            <div class="hero-stat"><b>100%</b><span>${esc(t('무료 관람'))}</span></div>
            <div class="hero-stat"><b>LED</b><span>${esc(t('유튜브 스크린'))}</span></div>
          </div>
        </div>
        <div class="hero-card" id="hero-video-card" role="button" tabindex="0" aria-label="${esc(t('대형 스크린 영상 재생'))}">
          <img src="${thumb}" data-yt-id="${esc(video.id)}" data-yt-fallback="${PHOTO.sunset}" alt="${esc(video.title || 'Dokdo')}">
          <div class="hc-shade"></div>
          <span class="hc-live"><i></i>MAIN LED</span>
          <span class="hc-play" aria-hidden="true"></span>
          <div class="hc-label">
            <b>▶ ${esc(t('대형 LED 스크린에서 영상 재생'))}</b>
            <span>${esc(video.title || '')} · ${esc(video.channel || 'YouTube')}</span>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="zones">
      <div class="section-head">
        <div>
          <div class="kicker">EXHIBITION ZONES</div>
          <h2>${esc(t('4개 전시 구역을 걸어서 만나요'))}</h2>
          <p>${esc(t('메인 홀을 중심으로 역사관·생태 지리관·의왕지회 갤러리·인증서·방명록 존이 이어집니다. 카드를 누르면 그 구역으로 바로 이동합니다.'))}</p>
        </div>
        <a class="btn btn-primary btn-sm" href="#/exhibit">🏛️ ${esc(t('3D 전시관 입장'))} →</a>
      </div>
      <div class="zone-grid">${zoneCards}</div>
    </section>

    <section class="section" id="led">
      <div class="led-preview">
        <div class="led-frame" id="led-preview-frame" role="button" tabindex="0" aria-label="${esc(t('대형 스크린 영상 재생'))}">
          <img src="${thumb}" data-yt-id="${esc(video.id)}" data-yt-fallback="${PHOTO.sunset}" alt="${esc(video.title || 'Dokdo')}">
          <div class="led-overlay"><span class="lo-play" aria-hidden="true"></span><b>▶ ${esc(t('영상 재생'))}</b></div>
        </div>
        <div class="led-side">
          <h3>📺 ${esc(t('중앙 대형 LED 스크린'))}</h3>
          <p>${esc(t('전시관 메인 홀 정면의 초대형 LED 스크린에서 독도 소개 영상을 16:9 영상 화면으로 재생합니다.'))}</p>
          <ul>
            <li>${esc(t('유튜브 공식 임베드(youtube-nocookie.com)로 안전하게 재생'))}</li>
            <li>${esc(t('관리자는 URL 한 줄만 붙여넣으면 영상이 바로 교체'))}</li>
            <li>${esc(t('기본 영상: 대한민국 외교부 공식 영상 (다국어 자막 지원)'))}</li>
          </ul>
          <div style="display:flex;gap:10px;flex-wrap:wrap">
            <button type="button" class="btn btn-gold" id="led-play-btn">▶ ${esc(t('지금 재생'))}</button>
            <a class="btn btn-white" href="#/admin">⚙️ ${esc(t('영상 교체 (관리자)'))}</a>
          </div>
        </div>
      </div>
    </section>

    <section class="section" id="how">
      <div class="section-head">
        <div>
          <div class="kicker">HOW TO VISIT</div>
          <h2>${esc(t('관람은 이렇게'))}</h2>
          <p>${esc(t('복잡한 설치나 회원가입 없이, 누르고 걷고 확대하면 끝나요.'))}</p>
        </div>
      </div>
      <div class="steps3">
        <div class="step-card"><span class="sc-n">1</span><div><b>${esc(t('입장하고 걷기'))}</b><p>${esc(t('방향키나 바닥 클릭으로 이동하고, 휴대폰은 왼쪽 아래 방향 패드를 누릅니다.'))}</p></div></div>
        <div class="step-card"><span class="sc-n">2</span><div><b>${esc(t('패널 클릭해서 확대'))}</b><p>${esc(t('벽면 패널과 중앙 LED 스크린을 누르면 고화질 해설 카드와 영상이 열립니다.'))}</p></div></div>
        <div class="step-card"><span class="sc-n">3</span><div><b>${esc(t('인증서 · 방명록'))}</b><p>${esc(t('명예 관람 인증서를 그림 파일로 저장하거나 인쇄하고, 방명록에 응원 한마디를 남겨 보세요.'))}</p></div></div>
      </div>
    </section>

    <div class="source-strip">
      <div class="source-strip-inner">
        <span>ⓘ ${esc(t('사진은 Wikimedia Commons의 CC BY-SA·공공누리·퍼블릭 도메인 자료만 사용했고, 유튜브는 공식 임베드로 재생합니다. 공식 로고·지회 사진은 승인본 교체 슬롯으로 비워 두었습니다.'))}</span>
        <button type="button" class="btn btn-ghost btn-sm" data-sources>ⓘ ${esc(t('출처 보기'))}</button>
      </div>
    </div>
    ${footerHtml()}
  </div>`;

  bindCommon(root);
  mountYtThumbs(root, PHOTO.sunset);
  const openVideo = () => openCinemaModal(getYoutube());
  root.querySelector('#cta-screen')?.addEventListener('click', openVideo);
  root.querySelector('#hero-video-card')?.addEventListener('click', openVideo);
  root.querySelector('#hero-video-card')?.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVideo(); } });
  root.querySelector('#led-preview-frame')?.addEventListener('click', openVideo);
  root.querySelector('#led-play-btn')?.addEventListener('click', openVideo);
  return () => {};
}
