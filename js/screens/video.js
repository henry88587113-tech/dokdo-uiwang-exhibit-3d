// 3D 디지털 독도 전시관 — 유튜브 영상 페이지 (#/video)
import { t, getLang } from '../core/i18n.js?v=20261220-polish1';
import { esc } from '../core/ui.js?v=20261220-polish1';
import { getYoutube } from '../core/store.js?v=20261220-polish1';
import { PHOTO } from '../data/content.js?v=20261220-polish1';
import { headerHtml, footerHtml, bindCommon } from './common.js?v=20261220-polish1';
import { ytThumbSrc, mountYtThumbs } from '../core/ytthumb.js?v=20261220-polish1';

export function mountVideo(root) {
  const v = getYoutube();
  const hl = { ko: 'ko', en: 'en', ja: 'ja', zh: 'zh-CN', vi: 'vi', id: 'id', es: 'es' }[getLang()] || 'ko';
  const src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(v.id)}?rel=0&playsinline=1&hl=${hl}`;
  const thumb = ytThumbSrc(v.id);
  root.innerHTML = `
    ${headerHtml('video')}
    <main class="page notranslate" translate="no">
      <div class="page-head">
        <div class="ph-kicker">MAIN LED SCREEN · YOUTUBE</div>
        <h1>📺 ${esc(t('중앙 대형 LED 스크린 영상'))}</h1>
        <p>${esc(t('전시관 메인 홀의 대형 LED 스크린에 걸리는 유튜브 영상입니다. 아래에서 바로 재생하거나, 3D 전시관에서 스크린을 클릭해 16:9 영상 화면으로 볼 수 있어요.'))}</p>
      </div>
      <div class="video-layout">
        <div>
          <div class="video-frame">
            <div class="vf-inner">
              <iframe id="video-page-iframe" src="${src}" title="${esc(v.title || 'Dokdo')}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
            </div>
          </div>
          <div class="video-meta">
            <span class="chip red">● MAIN LED</span>
            <span class="chip">${esc(v.channel || 'YouTube')}</span>
            <span class="chip gold">${v.isDefault ? esc(t('기본 공식 영상')) : esc(t('관리자 설정 영상'))}</span>
            <span class="chip">ID: ${esc(v.id)}</span>
          </div>
        </div>
        <aside class="card pad video-info">
          <div style="display:flex;gap:12px;align-items:center">
            <img src="${thumb}" data-yt-id="${esc(v.id)}" data-yt-fallback="${PHOTO.sunset}" alt="${esc(v.title || 'Dokdo')}" style="width:104px;aspect-ratio:16/9;object-fit:cover;border-radius:10px;border:2px solid #0d2236">
            <div><b style="font-family:var(--serif);font-size:16.5px;color:var(--navy)">${esc(v.title || 'YouTube')}</b><div style="font-size:12px;color:var(--muted)">${esc(v.channel || '')}</div></div>
          </div>
          <div class="vi-row"><span class="vi-ico">▶</span><div><b>${esc(t('16:9 영상 보기 플레이어'))}</b><p>${esc(t('유튜브 공식 임베드(youtube-nocookie.com)로 재생하며, 3D 전시관 메인 스크린과 같은 영상을 사용합니다.'))}</p></div></div>
          <div class="vi-row"><span class="vi-ico">⚙️</span><div><b>${esc(t('URL 한 줄로 영상 교체'))}</b><p>${esc(t('관리자가 [전용 관리자]에서 유튜브 URL을 붙여넣으면 메인 스크린·홈·이 페이지가 한 번에 새 영상으로 바뀝니다.'))}</p></div></div>
          <div class="vi-row"><span class="vi-ico">🌏</span><div><b>${esc(t('다국어 자막'))}</b><p>${esc(t('기본 영상은 대한민국 외교부 공식 영상으로, 설정(CC)에서 영어·베트남어·인도네시아어 등 여러 언어 자막을 켤 수 있습니다.'))}</p></div></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">
            <a class="btn btn-primary btn-sm" href="#/exhibit">🏛️ ${esc(t('3D 전시관에서 보기'))}</a>
            <a class="btn btn-ghost btn-sm" href="#/admin">⚙️ ${esc(t('전용 관리자'))}</a>
            <a class="btn btn-ghost btn-sm" href="https://www.youtube.com/watch?v=${encodeURIComponent(v.id)}" target="_blank" rel="noopener noreferrer">YouTube ↗</a>
          </div>
        </aside>
      </div>
      <p style="font-size:12px;color:var(--muted);margin-top:18px">ⓘ ${esc(t('유튜브 영상은 공식 임베드로만 재생되며, 영상의 저작권은 원작자(외교부 등)에게 있습니다.'))}</p>
    </main>
    ${footerHtml()}`;
  bindCommon(root);
  mountYtThumbs(root, PHOTO.sunset);
  return () => {};
}
