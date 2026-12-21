// 3D 디지털 독도 전시관 — 앱 라우터 (#/ , #/exhibit, #/video, #/guestbook, #/certificate, #/admin)
import { mountHome } from './screens/home.js?v=20261221-muse1';
import { mountExhibit } from './screens/exhibit.js?v=20261221-muse1';
import { mountVideo } from './screens/video.js?v=20261221-muse1';
import { mountGuestbook } from './screens/guestbook.js?v=20261221-muse1';
import { mountCertificate } from './screens/certificate.js?v=20261221-muse1';
import { mountAdmin } from './screens/admin.js?v=20261221-muse1';
import { closeModal } from './core/ui.js?v=20261221-muse1';
import { initI18n, mountLangSwitch, t, L, getLang, setLang, onLangChange } from './core/i18n.js?v=20261221-muse1';
import { initPwa, mountInstallButtons } from './core/pwa.js?v=20261221-muse1';
import * as store from './core/store.js?v=20261221-muse1';

const root = document.getElementById('app');
let cleanup = null;
let debug = {};
let currentRoute = { name: 'home' };
let langSwitchPending = false; // 언어만 바꿔 다시 그릴 때는 3D 전시관의 현재 위치·시선을 그대로 유지합니다.

function parseHash() {
  const raw = (location.hash || '#/').replace(/^#/, '');
  const [pathPart, queryStr] = raw.split('?');
  const path = pathPart || '/';
  const query = {};
  new URLSearchParams(queryStr || '').forEach((v, k) => { query[k] = v; });
  let m;
  if (path === '/' || path === '') return { name: 'home', query, path };
  if ((m = path.match(/^\/exhibit\/?$/))) return { name: 'exhibit', query, path };
  if ((m = path.match(/^\/video\/?$/))) return { name: 'video', query, path };
  if ((m = path.match(/^\/guestbook\/?$/))) return { name: 'guestbook', query, path };
  if ((m = path.match(/^\/certificate\/?$/))) return { name: 'certificate', query, path };
  if ((m = path.match(/^\/admin\/?$/))) return { name: 'admin', query, path };
  return { name: 'home', query, path };
}

function render() {
  if (cleanup) { try { cleanup(); } catch (e) { console.error(e); } cleanup = null; }
  debug = {};
  try { closeModal(); } catch (_) {}
  const r = parseHash();
  currentRoute = r;
  const api = { getQuery: () => r.query, setDebug: (obj) => { Object.assign(debug, obj); }, consumeLangSwitch: () => { const v = langSwitchPending; langSwitchPending = false; return v; }, isLangSwitchPending: () => langSwitchPending };
  try {
    if (r.name === 'exhibit') cleanup = mountExhibit(root, api);
    else if (r.name === 'video') cleanup = mountVideo(root, api, r.query);
    else if (r.name === 'guestbook') cleanup = mountGuestbook(root, api, r.query);
    else if (r.name === 'certificate') cleanup = mountCertificate(root, api, r.query);
    else if (r.name === 'admin') cleanup = mountAdmin(root, api, r.query);
    else cleanup = mountHome(root, api, r.query);
  } catch (e) {
    console.error(e);
    root.innerHTML = `<div class="fatal-err"><h2>화면을 여는 중 문제가 생겼어요</h2><p>${String((e && e.message) || e)}</p><a class="btn btn-primary" href="#/">홈으로 돌아가기</a></div>`;
  }
  document.documentElement.dataset.route = r.name;
  try { mountLangSwitch(root); mountInstallButtons(root); } catch (e) { console.warn('[pwa]', e && e.message); }
  syncHeaderHeight();
  langSwitchPending = false;
  window.scrollTo(0, 0);
}

// 헤더 실제 높이를 CSS 변수(--header-h)에 반영 → 모바일 2줄 헤더에서도 3D 화면·HUD가 화면 안에 꼭 맞습니다.
function syncHeaderHeight() {
  const h = document.querySelector('.site-header');
  if (!h) return;
  document.documentElement.style.setProperty('--header-h', Math.round(h.getBoundingClientRect().height) + 'px');
}
window.addEventListener('resize', () => { clearTimeout(window.__hdrT); window.__hdrT = setTimeout(syncHeaderHeight, 120); });

window.addEventListener('hashchange', render);

window.__dokdoExhibit = {
  version: '1.0.0',
  build: '20261221-muse1',
  route: () => currentRoute,
  debug: () => debug,
  store,
  i18n: { t, L, getLang, setLang, onLangChange },
};

initI18n();
initPwa();
onLangChange(() => { langSwitchPending = true; render(); });
try { store.recordVisit(getLang()); } catch (_) {}
render();
const boot = document.getElementById('boot-loading');
if (boot) boot.remove();
