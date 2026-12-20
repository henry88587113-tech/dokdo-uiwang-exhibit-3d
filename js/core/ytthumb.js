// 3D 디지털 독도 전시관 — 유튜브 썸네일 고화질 우선 로더
// · maxresdefault.jpg(1280×720) → sddefault.jpg(640×480) → hqdefault.jpg(480×360) → 대체 사진 순으로 폴백
// · <img data-yt-id="영상ID" data-yt-fallback="대체사진"> 형태로 쓰고, 렌더 뒤 mountYtThumbs(root) 를 부릅니다.

export const YT_THUMB_QUALITIES = ['maxresdefault', 'sddefault', 'hqdefault'];

export function ytThumbUrl(id, quality = 'maxresdefault') {
  return `https://i.ytimg.com/vi/${encodeURIComponent(String(id || ''))}/${quality}.jpg`;
}

// 맨 처음(최고 화질) 주소 — HTML의 src 에 바로 넣습니다.
export function ytThumbSrc(id) {
  return ytThumbUrl(id, YT_THUMB_QUALITIES[0]);
}

// img 요소 하나에 폴백 체인을 연결합니다. (실패할 때마다 다음 화질로)
export function bindYtThumb(img, id, fallbackSrc = '') {
  if (!img || !id) return;
  let step = 0;
  const next = () => {
    if (step < YT_THUMB_QUALITIES.length) {
      const q = YT_THUMB_QUALITIES[step++];
      img.src = ytThumbUrl(id, q);
      return true;
    }
    img.onerror = null;
    if (fallbackSrc) img.src = fallbackSrc;
    return false;
  };
  img.onerror = () => { next(); };
  step = 1; // 첫 화질(maxresdefault)은 이미 src 로 시도함
  img.src = ytThumbUrl(id, YT_THUMB_QUALITIES[0]);
}

// 화면에 그려진 모든 [data-yt-id] 썸네일을 한 번에 연결합니다.
export function mountYtThumbs(root, fallbackSrc = '') {
  if (!root) return;
  root.querySelectorAll('img[data-yt-id]').forEach((img) => {
    bindYtThumb(img, img.dataset.ytId, img.dataset.ytFallback || fallbackSrc);
  });
}
