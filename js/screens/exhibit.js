// 3D 디지털 독도 전시관 — 3D 전시관 화면 (#/exhibit) · 2D 전시관(#/exhibit?view=2d) · WebGL 안전 화면
import { t, L, getLang } from '../core/i18n.js?v=20261221-muse1';
import { esc, isModalOpen, toast, openModal, closeModal, ICON_RESET } from '../core/ui.js?v=20261221-muse1';
import { ZONES, ZONE_MAP, HISTORY, ECOLOGY, UIWANG, EXHIBIT_TITLE, ORG_NAME, PHOTO } from '../data/content.js?v=20261221-muse1';
import { getYoutube, getUploads, listGuestbook, markZoneVisited } from '../core/store.js?v=20261221-muse1';
import { headerHtml, footerHtml, bindCommon, openCinemaModal, openItemModal } from './common.js?v=20261221-muse1';
import { mountHall } from '../three/hall3d.js?v=20261221-muse1';
import { createActionQueue } from '../core/action-queue.js?v=20261221-muse1';
import { mountModeToggle } from '../core/control-mode.js?v=20261221-muse1';
import { parseVCommands, VCHAIN_CHIPS } from '../data/vmove-commands.js?v=20261221-muse1';
import { isWebGLError, reportWebGLError, webglFallbackHtml, bindWebGLFallback } from '../core/webgl-fallback.js?v=20261221-muse1';

const ZONE_LABEL = {
  hall: { icon: '🏛️', key: 'hall' },
};
// 언어만 바꿔 다시 그릴 때 3D 전시관의 현재 위치·시선을 그대로 되살리기 위한 저장값
let lastPose = null;

// 3D 없이 보는 2D 목록 — 모든 해설 패널을 카드로 보여 주고, 누르면 기존 확대 해설 카드가 열립니다.
function zoneItems(zoneId) {
  if (zoneId === 'history') return HISTORY;
  if (zoneId === 'eco') return ECOLOGY;
  if (zoneId === 'uiwang') return UIWANG;
  return [];
}

function mountExhibit2D(root) {
  const uploads = getUploads();
  const sections = ZONES.map((z) => {
    const items = zoneItems(z.id);
    if (!items.length) {
      return `<section class="g2d-sec">
        <h2><span class="g2d-emoji">${esc(z.icon || '')}</span> ${esc(L(z.title))}</h2>
        <p class="g2d-desc">${esc(L(z.desc))}</p>
        <div class="g2d-grid g2d-grid-cta">
          <a class="g2d-card g2d-cta" href="#/certificate"><b>🎓 ${esc(t('명예 관람 인증서'))}</b><span>${esc(L(ZONE_MAP.cert.desc))}</span></a>
          <a class="g2d-card g2d-cta" href="#/guestbook"><b>💬 ${esc(t('방명록'))}</b><span>${esc(t('독도에 대한 응원 한마디를 남겨 주세요'))}</span></a>
        </div>
      </section>`;
    }
    const cards = items.map((item) => {
      const up = item.slot ? uploads[item.slot] : null;
      const img = up || item.img || null;
      const badge = z.id === 'history' ? item.era : z.id === 'uiwang' ? item.year : (item.tag ? L(item.tag) : '');
      const thumb = img
        ? `<img src="${esc(img)}" alt="${esc(L(item.title))}" loading="lazy">`
        : `<span class="g2d-ph"><i>${esc(item.icon || '🏛')}</i>${esc(item.num || '')}</span>`;
      return `<button type="button" class="g2d-card" data-zone="${esc(z.id)}" data-item="${esc(item.id)}">
        <span class="g2d-thumb">${thumb}</span>
        <span class="g2d-body">
          <span class="g2d-badge">${esc(badge || '')}</span>
          <b>${esc(L(item.title))}</b>
        </span>
      </button>`;
    }).join('');
    return `<section class="g2d-sec">
      <h2><span class="g2d-emoji">${esc(z.icon || '')}</span> ${esc(L(z.title))}</h2>
      <p class="g2d-desc">${esc(L(z.desc))}</p>
      <div class="g2d-grid">${cards}</div>
    </section>`;
  }).join('');

  root.innerHTML = `
    ${headerHtml('exhibit')}
    <main class="page notranslate" translate="no">
      <div class="page-head">
        <div class="ph-kicker">2D GALLERY</div>
        <h1>📝 ${esc(t('2D 전시관'))}</h1>
        <p>${esc(t('3D가 안 되는 기기에서도 이렇게 2D 목록으로 모든 해설을 그대로 볼 수 있어요.'))}</p>
        <p style="font-size:12.5px;color:var(--ocean);font-weight:800">● ${esc(t('지금은 2D 전시관으로 보고 있어요'))}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px">
          <a class="btn btn-primary btn-sm" href="#/exhibit">🏛️ ${esc(t('3D 전시관으로 돌아가기'))}</a>
          <a class="btn btn-ghost btn-sm" href="#/">🏠 ${esc(t('홈으로 돌아가기'))}</a>
        </div>
      </div>
      ${sections}
    </main>
    ${footerHtml()}`;
  bindCommon(root);
  root.querySelectorAll('.g2d-card[data-item]').forEach((b) => b.addEventListener('click', () => {
    const zoneId = b.dataset.zone;
    const item = zoneItems(zoneId).find((x) => x.id === b.dataset.item);
    if (item) openItemModal(item, zoneId);
  }));
  root.querySelectorAll('.g2d-card.g2d-cta').forEach((a) => a.addEventListener('click', () => { markZoneVisited('cert'); }));
  window.__exhibit2D = { mode: '2d', zones: ZONES.map((z) => ({ id: z.id, items: zoneItems(z.id).length })) };
  return () => { window.__exhibit2D = null; };
}

function mountExhibitFallback(root) {
  root.innerHTML = `
    ${headerHtml('exhibit')}
    ${webglFallbackHtml(t, esc)}
    ${footerHtml()}`;
  bindCommon(root);
  bindWebGLFallback(root);
  window.__exhibitReady = false;
  window.__exhibitFallback = true;
  return () => { window.__exhibitFallback = false; };
}

export function mountExhibit(root, app) {
  const query = app && app.getQuery ? app.getQuery() : {};
  // 언어 변경으로 인한 재렌더인지 먼저 확인 (3D 전시관이면 직전 위치·시선을 복원)
  const restoring = !!(app && app.consumeLangSwitch && app.consumeLangSwitch());
  if (query.view === '2d') return mountExhibit2D(root);

  root.innerHTML = `
    ${headerHtml('exhibit')}
    <div class="exhibit-page notranslate" translate="no">
      <div class="hall3d" id="hall3d"></div>
      <div class="hall-loading" id="hall-loading"><div><div class="hl-ring"></div>${esc(t('3D 전시관을 준비하고 있어요…'))}</div></div>
      <div class="hud">
        <div class="hud-zone" id="hud-zone"><span class="hz-emoji">🏛️</span><span class="hz-name">${esc(t('메인 홀'))}</span></div>
        <div class="hud-hint"><span class="hh-desk">🖱️ ${esc(t('드래그: 시점 회전 · 바닥 클릭: 이동 · 방향키: 걷기 · 패널 클릭: 확대'))}</span><span class="hh-mob">👆 ${esc(t('드래그: 시점 회전 · 탭: 패널 보기'))}</span></div>
        <div class="hud-side">
          <button type="button" class="hud-btn red" id="hud-screen">▶ ${esc(t('영상 재생'))}</button>
          <button type="button" class="hud-btn" id="hud-cert">🎓 ${esc(t('인증서'))}</button>
          <button type="button" class="hud-btn" id="hud-entrance">${ICON_RESET} ${esc(t('입구'))}</button>
        </div>
        <div class="zone-toast" id="zone-toast"><b></b><span></span></div>
        <div class="hud-hover" id="hud-hover"></div>
        <div class="vmode-bar" id="vmode-bar"></div>
        <div class="vcmd-dock" id="vcmd-dock">
          <div class="vcmd-row">
            <input type="text" class="vcmd-input" id="vcmd-input" maxlength="120" autocomplete="off" spellcheck="false" enterkeyhint="send" placeholder="${esc(t('명령을 입력하거나 🎤로 말하세요. 예) 일어나서 역사관 정면 봐'))}">
            <button type="button" class="vcmd-send" id="vcmd-send" aria-label="${esc(t('실행'))}">▶</button>
            <button type="button" class="vcmd-mic" id="vcmd-mic" aria-label="${esc(t('🎤 말하기'))}">🎤</button>
          </div>
          <div class="vcmd-chips" id="vcmd-chips"></div>
        </div>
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
            <div class="cam-ctl" id="pg-camctl" role="group" aria-label="${esc(t('시선 360도 회전'))}">
          <button type="button" class="cam-btn" data-cam="left" aria-label="${esc(t('왼쪽으로 시선 돌리기'))}" title="${esc(t('왼쪽으로 시선 돌리기'))}">◀</button>
          <button type="button" class="cam-btn cam-reset" data-cam="reset" aria-label="${esc(t('시선 초기화'))}" title="${esc(t('시선 초기화'))}">🔄</button>
          <button type="button" class="cam-btn" data-cam="right" aria-label="${esc(t('오른쪽으로 시선 돌리기'))}" title="${esc(t('오른쪽으로 시선 돌리기'))}">▶</button>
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

  // ---------- 3D 홀 만들기 — WebGL을 열지 못하면 친절한 안전 화면 + 2D 전시관 우회 ----------
  let hall;
  try {
    hall = mountHall(container, {
      t, L,
      getLang,
      getVideo: () => getYoutube(),
      getUploads: () => getUploads(),
      getGuestbook: () => listGuestbook(),
      getOrgName: () => L(ORG_NAME),
      isBlocked: () => isModalOpen(),
      onReady: () => { loading?.remove(); window.__exhibitReady = true; },
      onZoneChange: (zoneId) => { if (zoneId && zoneId !== 'hall') markZoneVisited(zoneId); updateZoneChip(zoneId); showZoneToast(zoneId); },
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
      onOpenItem: (item, zoneId) => { hudHover.classList.remove('show'); markZoneVisited(zoneId); openItemModal(item, zoneId); },
      onOpenScreen: () => { hudHover.classList.remove('show'); openCinemaModal(getYoutube()); },
      onGo: (hash) => { location.hash = hash; },
    });
  } catch (err) {
    console.warn('[exhibit 3D]', err && err.message);
    reportWebGLError(err);
    clearTimeout(toastTimer);
    try { closeModal(); } catch (_) {}
    return mountExhibitFallback(root);
  }

  // ============================================================
  // 공통 2모드 조작 — [🎤 말로 움직이기 | ⌨️ 자판으로 움직이기] + 정밀 연속 명령
  // ============================================================
  const vmodeHost = root.querySelector('#vmode-bar');
  const vcmdInput = root.querySelector('#vcmd-input');
  const vcmdSend = root.querySelector('#vcmd-send');
  const vcmdMic = root.querySelector('#vcmd-mic');
  const vcmdChips = root.querySelector('#vcmd-chips');

  let pendingWalk = null;
  function settleWalk(v) { if (pendingWalk) { const f = pendingWalk; pendingWalk = null; f(v); } }
  const queue = createActionQueue({ onCancel: () => { try { hall.cancelWalk(); } catch (_) {} settleWalk(false); } });
  function walkUntil(startFn) {
    return new Promise((resolve) => {
      settleWalk(false);
      pendingWalk = resolve;
      const ok = startFn(() => { const f = pendingWalk; pendingWalk = null; if (f) f(true); });
      if (ok === false) settleWalk(false);
    });
  }

  async function runStandStep(ctx) {
    if (hall.seated) hall.standUp();
    toast(t('🧍 일어섰어요!'));
    await ctx.sleep(380);
  }
  async function runSitStep(ctx) {
    if (hall.seated) { await ctx.sleep(80); return; }
    const b = hall.nearestBench();
    if (!b) { await ctx.sleep(60); return; }
    toast(t('🪑 벤치로 가서 앉을게요'));
    await walkUntil((done) => hall.walkTo(b.x, b.z, { onArrive: done }));
    if (ctx.cancelled()) return;
    hall.sitAtBench(b.id);
    toast(t('🪑 벤치에 앉았어요!'));
    await ctx.sleep(420);
  }
  async function runGreetStep(ctx) {
    hall.greet();
    toast(t('🙇 인사해요!'));
    await ctx.sleep(900);
  }
  // 자연스러운 방향 이동 · 회전 · 멈춰 ("왼쪽으로가" → 역사관 방향 회전+이동)
  async function runDirStep(dir, ctx) {
    if (hall.seated) { hall.standUp(); await ctx.sleep(100); }
    const labels = { left: '⬅️ 왼쪽으로 가요', right: '➡️ 오른쪽으로 가요', forward: '⬆️ 앞으로 가요', back: '⬇️ 뒤로 가요' };
    toast(t(labels[dir] || '이동 중'));
    const ok = await walkUntil((done) => hall.walkDir(dir, { onArrive: done }));
    if (ctx.cancelled() || !ok) return;
    await ctx.sleep(100);
  }
  async function runTurnStep(dir, ctx) {
    if (hall.seated) { hall.standUp(); await ctx.sleep(80); }
    hall.turnBy(dir === 'left' ? Math.PI / 2 : -Math.PI / 2);
    toast(dir === 'left' ? '🔄 ⬅️ 왼쪽을 봐요' : '🔄 ➡️ 오른쪽을 봐요');
    await ctx.sleep(420);
  }
  async function runStopStep(ctx) {
    hall.stopAll();
    settleWalk(false);
    toast(t('⏹️ 멈췄어요'));
    await ctx.sleep(100);
  }
  async function runZoneStep(zoneId, look, ctx) {
    if (hall.seated) { hall.standUp(); await ctx.sleep(120); }
    const zid = zoneId || hall.zone || 'hall';
    const z = ZONE_MAP[zid];
    toast(`${z ? z.icon + ' ' : '📺 '}${t('이동 중')}: ${z ? L(z.title) : t('메인 스크린')}`);
    const ok = await walkUntil((done) => hall.walkToZone(zid, { onArrive: done }));
    if (ctx.cancelled() || !ok) return;
    await ctx.sleep(180);
  }

  function handleVCommand(text) {
    const txt = String(text || '').trim();
    if (!txt) { try { vcmdInput && vcmdInput.focus(); } catch (_) {} return []; }
    const cmds = parseVCommands(txt);
    if (!cmds.length) { toast(t('명령을 알아듣지 못했어요. 예) 일어나서 역사관 정면 봐'), 2600); return []; }
    queue.run(cmds.map((c) => ({
      label: c.text,
      run: (ctx) => {
        if (c.type === 'stand') return runStandStep(ctx);
        if (c.type === 'sit') return runSitStep(ctx);
        if (c.type === 'greet') return runGreetStep(ctx);
        if (c.type === 'stop') return runStopStep(ctx);
        if (c.type === 'dir') return runDirStep(c.dir, ctx);
        if (c.type === 'turn') return runTurnStep(c.dir, ctx);
        if (c.type === 'zone') return runZoneStep(c.zoneId, c.look, ctx);
        return ctx.sleep(0);
      },
    })));
    return cmds;
  }
  function submitVcmd() {
    const txt = (vcmdInput && vcmdInput.value || '').trim();
    if (!txt) { try { vcmdInput && vcmdInput.focus(); } catch (_) {} return; }
    if (hudHover) hudHover.classList.remove('show');
    try { vcmdInput && vcmdInput.blur(); } catch (_) {} // 입력 후 바로 자판 이동이 되도록 포커스 해제
    handleVCommand(txt);
  }
  function renderVChips() {
    if (!vcmdChips) return;
    const travels = [
      ['역사관 정면 봐', t('역사관')], ['생태·지리관 정면 봐', t('생태·지리관')],
      ['의왕지회 가', t('의왕지회')], ['인증서·방명록 가', t('인증서·방명록')], ['메인 스크린 봐', t('메인 스크린')],
    ];
    const travelHtml = travels.map(([txt, label]) => `<button type="button" class="vcmd-chip zone" data-text="${esc(txt)}">${esc(label)}</button>`).join('');
    const chainHtml = VCHAIN_CHIPS.map((txt) => `<button type="button" class="vcmd-chip chain" data-text="${esc(txt)}">${esc(t(txt))}</button>`).join('');
    vcmdChips.innerHTML = travelHtml + chainHtml;
    vcmdChips.querySelectorAll('.vcmd-chip').forEach((b) => b.addEventListener('click', () => {
      if (vcmdInput) vcmdInput.value = b.dataset.text;
      submitVcmd();
    }));
  }
  renderVChips();
  vcmdSend?.addEventListener('click', submitVcmd);
  vcmdInput?.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); submitVcmd(); } });

  // 🎤 말하기 (브라우저 음성 인식 — 안 되면 명령 입력창·칩 사용)
  let vRecog = null, vListening = false;
  function setVMicUI() { if (vcmdMic) { vcmdMic.classList.toggle('listening', vListening); vcmdMic.textContent = vListening ? '🎙️' : '🎤'; } }
  vcmdMic?.addEventListener('click', () => {
    if (vListening) { try { vRecog && vRecog.stop(); } catch (_) {} return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { toast(t('이 브라우저는 음성 인식을 지원하지 않아요. 아래 명령 칩을 눌러 주세요!'), 2800); return; }
    try { vRecog = new SR(); } catch (_) { toast(t('이 브라우저는 음성 인식을 지원하지 않아요. 아래 명령 칩을 눌러 주세요!'), 2800); return; }
    vRecog.lang = 'ko-KR'; vRecog.interimResults = false; vRecog.maxAlternatives = 3; vRecog.continuous = false;
    vRecog.onstart = () => { vListening = true; setVMicUI(); };
    vRecog.onresult = (ev) => {
      const alts = [];
      for (let i = 0; i < ev.results.length; i++) for (let j = 0; j < ev.results[i].length; j++) alts.push(ev.results[i][j].transcript);
      if (!alts.length) { toast(t('말을 못 들었어요. 다시 한 번 말해 주세요.')); return; }
      if (vcmdInput) vcmdInput.value = alts[0];
      for (const alt of alts) { if (parseVCommands(alt).length) { handleVCommand(alt); break; } }
    };
    vRecog.onerror = (e) => {
      vListening = false; setVMicUI();
      const err = e && e.error;
      if (err === 'not-allowed' || err === 'service-not-allowed') toast(t('마이크를 쓸 수 없어요. 아래 명령 입력창·칩을 이용해 주세요!'), 3000);
      else if (err === 'no-speech') toast(t('말을 못 들었어요. 다시 한 번 말해 주세요.'));
    };
    vRecog.onend = () => { vListening = false; setVMicUI(); };
    try { vRecog.start(); } catch (_) { toast(t('마이크를 쓸 수 없어요. 아래 명령 입력창·칩을 이용해 주세요!'), 2600); }
  });

  const vmode = mountModeToggle(vmodeHost, {
    voiceLabel: `🎤 ${esc(t('말로 움직이기'))}`, keyLabel: `⌨️ ${esc(t('자판으로 움직이기'))}`,
    onChange: (m) => { if (m === 'key') { try { vcmdInput && vcmdInput.blur(); } catch (_) {} } },
  });

  // ---------- 오른쪽 시선 회전 필(◀ 🔄 ▶) — 톡(≈30°) · 꾹(연속) · 🔄 정면 복귀 (20261221-ctrl1) ----------
  const camCtl = root.querySelector('#pg-camctl');
  const ROT_SPEED = 2.1, ROT_TAP_STEP = 0.52;
  let rotHold = null, rotRaf = 0;
  function endRotHold(e) {
    if (!rotHold) return;
    if (e && e.pointerId != null && rotHold.id != null && e.pointerId !== rotHold.id) return;
    const { btn, applied, dir } = rotHold;
    rotHold = null; btn.classList.remove('active');
    if (applied < ROT_TAP_STEP) hall.turnBy(dir * (ROT_TAP_STEP - applied));
  }
  function rotTick() {
    rotRaf = 0;
    if (!rotHold) return;
    const now = performance.now();
    const dt = Math.min(0.1, (now - rotHold.last) / 1000); rotHold.last = now;
    const d = rotHold.dir * ROT_SPEED * dt;
    hall.turnBy(d); rotHold.applied += Math.abs(d);
    rotRaf = requestAnimationFrame(rotTick);
  }
  camCtl?.querySelectorAll('.cam-btn').forEach((btn) => {
    const kind = btn.dataset.cam;
    btn.addEventListener('contextmenu', (e) => e.preventDefault());
    if (kind === 'reset') {
      btn.addEventListener('click', (e) => {
        e.preventDefault(); try { btn.blur(); } catch (_) {}
        hall.turnTo(0);
        try { toast('↺ ' + t('시선 초기화'), 1100); } catch (_) {}
      });
      return;
    }
    const dir = kind === 'left' ? 1 : -1; // ◀ = 시점 왼쪽 · ▶ = 시점 오른쪽 (turnBy + = 왼쪽)
    btn.addEventListener('pointerdown', (e) => {
      if (e.button != null && e.button > 0) return;
      e.preventDefault();
      try { btn.setPointerCapture && btn.setPointerCapture(e.pointerId); } catch (_) {}
      if (rotHold && rotHold.btn) rotHold.btn.classList.remove('active');
      rotHold = { dir, id: e.pointerId, btn, applied: 0, last: performance.now() };
      btn.classList.add('active');
      if (!rotRaf) rotRaf = requestAnimationFrame(rotTick);
    });
    btn.addEventListener('pointerup', endRotHold);
    btn.addEventListener('pointercancel', endRotHold);
    btn.addEventListener('lostpointercapture', endRotHold);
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
  // D-pad (hold to move · 짧은 톡은 한 걸음 확실히)
  root.querySelectorAll('[data-dpad]').forEach((b) => {
    const dir = b.dataset.dpad;
    let downAt = 0;
    const stopHold = () => { if (b.classList.contains('down')) { b.classList.remove('down'); hall.setDpad(dir, false); } };
    const down = (e) => { e.preventDefault(); b.classList.add('down'); downAt = performance.now(); hall.setDpad(dir, true); try { b.setPointerCapture && b.setPointerCapture(e.pointerId); } catch (_) {} };
    const up = () => {
      if (!b.classList.contains('down')) return;
      const held = performance.now() - downAt;
      stopHold();
      // 260ms 미만의 짧은 클릭·톡에도 한 걸음(1.4m)은 확실히 이동
      if (held < 260) hall.stepDir(dir, 1.4);
    };
    b.addEventListener('pointerdown', down);
    b.addEventListener('pointerup', up);
    b.addEventListener('pointercancel', stopHold);
    b.addEventListener('pointerleave', stopHold);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
  });

  // 언어 변경으로 다시 그려졌을 때: 직전 구역·위치·시선 그대로 복원 (입구로 돌아가지 않음)
  if (restoring && lastPose) {
    try { hall.setPose(lastPose); } catch (_) {}
    updateZoneChip(hall.zone);
  }
  // Deep link: #/exhibit?zone=history (언어 전환 복원 중에는 무시)
  if (!restoring && query.zone && (ZONE_MAP[query.zone] || query.zone === 'hall')) {
    setTimeout(() => { hall.travelTo(query.zone); }, 60);
  } else if (!restoring) {
    updateZoneChip('hall');
  }

  const debugApi = { hall, queue, vmode, zone: () => hall.debug(), handleVCommand, pose: () => hall.getPose() };
  if (app && app.setDebug) app.setDebug({ hall: () => hall.debug(), pose: () => hall.getPose() });
  window.__exhibit = debugApi;

  return () => {
    clearTimeout(toastTimer);
    // 언어만 바꿔 다시 그리는 중이면 지금 위치·시선을 저장해 두었다가 새 화면에서 그대로 복원합니다.
    try { if (app && app.isLangSwitchPending && app.isLangSwitchPending()) lastPose = hall.getPose(); } catch (_) {}
    try { queue.cancel(); } catch (_) {}
    try { vRecog && vRecog.stop(); } catch (_) {}
    try { hall.destroy(); } catch (e) { console.warn('[hall destroy]', e && e.message); }
    if (window.__exhibit === debugApi) window.__exhibit = null;
    window.__exhibitReady = false;
  };
}
