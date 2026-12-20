// 3D 디지털 독도 전시관 — WebGL을 열 수 없을 때 안전 화면
// · 딱딱한 영문 오류 대신 7개국어 친절 안내 + [다시 시도] + [📝 2D 전시관으로 바로 보기]
// · 3D 없이도 2D 목록(#/exhibit?view=2d)에서 모든 해설 패널을 그대로 볼 수 있습니다.
// · 오류는 error-reporter.js 로 runtime_errors 에 자동 보고합니다.

export function isWebGLError(err) {
  if (!err) return false;
  if (err.isWebGLError) return true;
  const msg = String(err.message || err || '');
  return /error creating webgl|webgl|webglrenderer|context[_ ]lost|contextlost|3d context|offscreen|gpu/i.test(msg);
}

export function reportWebGLError(err) {
  const msg = String((err && err.message) || err || 'Error creating WebGL context.').slice(0, 300);
  const stack = (err && err.stack) || '';
  try {
    if (window.BMNErrorReporter && typeof window.BMNErrorReporter.report === 'function') {
      window.BMNErrorReporter.report(msg, stack, 'webgl');
    } else if (typeof window.bmnReportError === 'function') {
      window.bmnReportError(msg);
    }
  } catch (_) { /* 보고 실패가 화면을 막지 않음 */ }
}

export function webglFallbackHtml(t, esc) {
  return `
  <div class="webgl-fallback notranslate" translate="no" data-webgl-fallback="1">
    <div class="webgl-fallback-card" role="alert">
      <div class="webgl-fallback-emoji" aria-hidden="true">3D</div>
      <h2>${esc(t('3D 화면을 열 수 없어요'))}</h2>
      <p>${esc(t('이 기기·브라우저에서 3D 화면을 열지 못했어요. [다시 시도]를 누르거나, 아래 버튼으로 2D 전시관을 바로 볼 수 있어요.'))}</p>
      <div class="webgl-fallback-btns">
        <button type="button" class="btn btn-primary" id="webgl-retry-btn">🔄 ${esc(t('다시 시도'))}</button>
        <a class="btn btn-gold" id="webgl-quiz-btn" href="#/exhibit?view=2d">📝 ${esc(t('2D 전시관으로 바로 보기'))}</a>
      </div>
      <p class="webgl-fallback-note">💡 ${esc(t('3D가 안 되는 기기에서도 이렇게 2D 목록으로 모든 해설을 그대로 볼 수 있어요.'))}</p>
      <p class="webgl-fallback-note"><a href="#/">🏠 ${esc(t('홈으로 돌아가기'))}</a></p>
    </div>
  </div>`;
}

export function bindWebGLFallback(root) {
  const retry = root.querySelector('#webgl-retry-btn');
  if (retry) retry.addEventListener('click', () => { try { location.reload(); } catch (_) {} });
}
