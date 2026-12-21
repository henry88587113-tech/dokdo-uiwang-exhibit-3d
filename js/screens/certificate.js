// 3D 디지털 독도 전시관 — 명예 관람 인증서 (#/certificate)
import { t, L, getLang } from '../core/i18n.js?v=20261221-muse1';
import { esc, toast, downloadBlob } from '../core/ui.js?v=20261221-muse1';
import { recordCertificate, getVisitedZones, VISIT_ZONE_IDS } from '../core/store.js?v=20261221-muse1';
import { PHOTO, EXHIBIT_TITLE, ORG_NAME, ZONE_MAP } from '../data/content.js?v=20261221-muse1';
import { headerHtml, footerHtml, bindCommon } from './common.js?v=20261221-muse1';

const FONT = '"Noto Sans CJK KR","Noto Sans KR","Malgun Gothic",sans-serif';
const SERIF = '"Noto Serif CJK KR","Noto Serif KR",Georgia,serif';

function wrap(gctx, text, maxW, maxLines) {
  const tokens = String(text || '').split(/\s+/); const lines = []; let cur = '';
  for (const tok of tokens) {
    const test = cur ? cur + ' ' + tok : tok;
    if (gctx.measureText(test).width <= maxW) { cur = test; continue; }
    if (cur) lines.push(cur);
    if (gctx.measureText(tok).width <= maxW) cur = tok;
    else { let part = ''; for (const ch of tok) { if (gctx.measureText(part + ch).width <= maxW) part += ch; else { lines.push(part); part = ch; } } cur = part; }
    if (lines.length >= maxLines) break;
  }
  if (cur && lines.length < maxLines) lines.push(cur);
  return lines.slice(0, maxLines);
}

let heroImg = null;
function loadHero() {
  if (heroImg) return Promise.resolve(heroImg);
  return new Promise((res) => { const im = new Image(); im.onload = () => { heroImg = im; res(im); }; im.onerror = () => res(null); im.src = PHOTO.hero; });
}

function drawCert(canvas, info) {
  const g = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height;
  // paper
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#fffdf7'); bg.addColorStop(1, '#f5efe0');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // subtle waves bottom
  g.strokeStyle = 'rgba(14,107,168,.07)'; g.lineWidth = 3;
  for (let i = 0; i < 6; i++) { g.beginPath(); for (let x = 0; x <= W; x += 20) g.lineTo(x, H - 40 - i * 16 + Math.sin((x + i * 40) / 70) * 6); g.stroke(); }
  // borders
  g.strokeStyle = '#0b2a4a'; g.lineWidth = 14; g.strokeRect(26, 26, W - 52, H - 52);
  g.strokeStyle = '#c9a227'; g.lineWidth = 4; g.strokeRect(48, 48, W - 96, H - 96);
  g.strokeStyle = 'rgba(201,162,39,.55)'; g.lineWidth = 1.5; g.strokeRect(60, 60, W - 120, H - 120);
  // corner diamonds
  [[48, 48], [W - 48, 48], [48, H - 48], [W - 48, H - 48]].forEach(([x, y]) => { g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillStyle = '#c9a227'; g.fillRect(-9, -9, 18, 18); g.restore(); });

  const cx = 560;
  g.textAlign = 'center';
  // kicker
  g.fillStyle = '#0e6ba8'; g.font = `800 22px ${FONT}`;
  g.fillText('3D DIGITAL DOKDO EXHIBITION HALL', cx, 128);
  // title
  g.fillStyle = '#0b2a4a'; g.font = `900 76px ${SERIF}`;
  g.fillText(t('명예 관람 인증서'), cx, 232);
  g.fillStyle = '#a17f18'; g.font = `700 24px ${FONT}`;
  g.fillText(t('CERTIFICATE OF HONORARY VISIT'), cx, 276);
  // divider
  g.strokeStyle = '#c9a227'; g.lineWidth = 3; g.beginPath(); g.moveTo(cx - 240, 306); g.lineTo(cx + 240, 306); g.stroke();
  g.fillStyle = '#c9a227'; g.beginPath(); g.arc(cx, 306, 7, 0, Math.PI * 2); g.fill();

  // name
  g.fillStyle = '#6a7b90'; g.font = `700 22px ${FONT}`; g.fillText(t('성명'), cx, 372);
  g.fillStyle = '#0b2a4a'; g.font = `900 66px ${SERIF}`;
  const name = (info.name || '').trim() || t('관람객');
  g.fillText(name, cx, 448, 760);
  g.strokeStyle = 'rgba(11,42,74,.28)'; g.lineWidth = 2; g.beginPath(); g.moveTo(cx - 300, 476); g.lineTo(cx + 300, 476); g.stroke();
  // org
  const org = (info.org || '').trim();
  g.fillStyle = '#33465e'; g.font = `700 30px ${FONT}`;
  if (org) g.fillText(org, cx, 524, 760);

  // body
  g.fillStyle = '#26374c'; g.font = `600 27px ${FONT}`;
  const body = t('위 사람은 (사)영토지킴이 독도사랑회 의왕지회 3D 디지털 독도 전시관을 관람하였기에 이 증서를 드립니다.');
  const lines = wrap(g, body, 820, 3);
  let by = 604; for (const ln of lines) { g.fillText(ln, cx, by); by += 44; }

  // date & cert no
  g.fillStyle = '#33465e'; g.font = `700 26px ${FONT}`;
  g.fillText(`${info.dateStr}`, cx, 806);
  g.fillStyle = '#6a7b90'; g.font = `600 21px ${FONT}`;
  g.fillText(`No. ${info.certNo}`, cx, 848);

  // seal (red stamp)
  const sx = 940, sy = 930, sr = 76;
  g.strokeStyle = 'rgba(190,38,38,.92)'; g.lineWidth = 7; g.beginPath(); g.arc(sx, sy, sr, 0, Math.PI * 2); g.stroke();
  g.fillStyle = 'rgba(190,38,38,.06)'; g.fill();
  g.fillStyle = 'rgba(190,38,38,.92)'; g.font = `900 25px ${SERIF}`;
  g.fillText(t('독도사랑회'), sx, sy - 12); g.fillText(t('의왕지회'), sx, sy + 24);
  g.fillStyle = '#6a7b90'; g.font = `600 19px ${FONT}`; g.fillText(t('3D 디지털 독도 전시관'), cx, 1002);

  // photo panel (right)
  const px = 1050, py = 110, pw = 486, ph = 912;
  g.save(); g.beginPath(); g.rect(px, py, pw, ph); g.clip();
  g.fillStyle = '#0b2a4a'; g.fillRect(px, py, pw, ph);
  const drawPhoto = (img) => {
    if (!img) return;
    const s = Math.max(pw / img.width, ph / img.height); const sw = pw / s, sh = ph / s;
    g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, px, py, pw, ph);
  };
  if (heroImg) drawPhoto(heroImg);
  else {
    const bg2 = g.createLinearGradient(px, py, px + pw, py + ph); bg2.addColorStop(0, '#0e6ba8'); bg2.addColorStop(1, '#0b2a4a'); g.fillStyle = bg2; g.fillRect(px, py, pw, ph);
  }
  // bottom shade on photo
  const sh2 = g.createLinearGradient(0, py + ph - 260, 0, py + ph); sh2.addColorStop(0, 'rgba(6,24,44,0)'); sh2.addColorStop(1, 'rgba(6,24,44,.88)');
  g.fillStyle = sh2; g.fillRect(px, py + ph - 260, pw, 260);
  g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = `900 40px ${SERIF}`; g.fillText(t('독도'), px + pw / 2, py + ph - 116);
  g.fillStyle = '#f0d27a'; g.font = `700 21px ${FONT}`; g.fillText('131°52′E · 37°14′N', px + pw / 2, py + ph - 78);
  g.fillStyle = 'rgba(255,255,255,.85)'; g.font = `600 18px ${FONT}`; g.fillText(t('대한민국 영토 최동단'), px + pw / 2, py + ph - 44);
  g.restore();
  g.strokeStyle = '#c9a227'; g.lineWidth = 6; g.strokeRect(px, py, pw, ph);
  g.strokeStyle = '#0b2a4a'; g.lineWidth = 2; g.strokeRect(px - 8, py - 8, pw + 16, ph + 16);
}
function drawCertOverlay() {}

export function mountCertificate(root, app) {
  const lang = getLang();
  const today = new Date();
  const dateStr = lang === 'ko'
    ? `${today.getFullYear()}년 ${today.getMonth() + 1}월 ${today.getDate()}일`
    : today.toLocaleDateString({ ko: 'ko-KR', en: 'en-US', ja: 'ja-JP', zh: 'zh-CN', vi: 'vi-VN', id: 'id-ID', es: 'es-ES' }[lang] || 'en-US', { year: 'numeric', month: 'long', day: 'numeric' });
  const state = { name: '', org: '', dateStr, certNo: 'DOKDO-' + today.getFullYear() + '-1001' };
  // 인증서는 4개 구역을 실제로 둘러본 뒤에만 발급됩니다 (관람 완료 조건).
  const visited = getVisitedZones();
  const allDone = VISIT_ZONE_IDS.every((id) => visited.includes(id));
  const zoneRows = VISIT_ZONE_IDS.map((id) => {
    const z = ZONE_MAP[id];
    const done = visited.includes(id);
    const label = z ? L(z.title) : id;
    const href = '#/exhibit?zone=' + encodeURIComponent(id);
    return `<a class="cert-zone-row ${done ? 'done' : ''}" href="${href}" data-cert-zone="${id}">
      <span class="czr-mark">${done ? '✅' : '⬜'}</span>
      <span class="czr-name">${esc(z ? (z.icon || '') : '')} ${esc(label)}</span>
      <span class="czr-state">${esc(done ? t('관람 완료') : t('관람하러 가기'))} ›</span>
    </a>`;
  }).join('');
  const checkHtml = `<div class="cert-check ${allDone ? 'ok' : ''}" id="cert-check" role="status" aria-live="polite">
            <div class="cc-head"><b>🎟️ ${esc(t('인증서 발급 조건'))}</b><span class="cc-count">${esc(t('관람 {done}/4').replace('{done}', String(visited.length)))}</span></div>
            <p class="cc-msg">${esc(allDone ? t('관람 완료! 이제 인증서를 발급할 수 있어요.') : t('4개 구역을 모두 관람하면 인증서를 발급할 수 있어요. 아직 못 본 구역을 먼저 둘러보세요!'))}</p>
            <div class="cc-list">${zoneRows}</div>
          </div>`;

  root.innerHTML = `
    ${headerHtml('certificate')}
    <main class="page notranslate" translate="no">
      <div class="page-head">
        <div class="ph-kicker">CERTIFICATE OF HONORARY VISIT</div>
        <h1>🎓 ${esc(t('명예 관람 인증서'))}</h1>
        <p>${esc(t('이름과 소속을 넣으면 나만의 명예 관람 인증서가 완성됩니다. 그림 파일로 저장하거나 인쇄해서 간직하세요.'))}</p>
      </div>
      <div class="cert-layout">
        <section class="card pad">
          ${checkHtml}
          <h2 style="font-family:var(--serif);font-size:19px;color:var(--navy);margin:14px 0 12px">✍️ ${esc(t('인증서 정보 입력'))}</h2>
          <div class="form-field">
            <label for="cert-name">${esc(t('이름'))} <span style="color:#c0392b">*</span></label>
            <input id="cert-name" type="text" maxlength="24" placeholder="${esc(t('예: 홍길동'))}" autocomplete="name">
          </div>
          <div class="form-field">
            <label for="cert-org">${esc(t('소속 (선택)'))}</label>
            <input id="cert-org" type="text" maxlength="30" placeholder="${esc(t('예: 의왕시 / ○○학교'))}">
          </div>
          <div class="form-field">
            <label for="cert-date">${esc(t('발급일'))}</label>
            <input id="cert-date" type="text" value="${esc(dateStr)}" maxlength="40">
          </div>
          <p class="form-hint" style="margin-bottom:14px">${esc(t('입력한 내용은 이 기기에서만 처리되며 서버로 전송되지 않습니다.'))}</p>
          <div class="cert-actions">
            <button type="button" class="btn btn-primary ${allDone ? '' : 'locked'}" id="cert-download">⬇️ ${esc(t('그림 파일로 저장'))}</button>
            <button type="button" class="btn btn-gold ${allDone ? '' : 'locked'}" id="cert-print">🖨️ ${esc(t('인쇄하기'))}</button>
          </div>
          <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
            <a class="btn btn-ghost btn-sm" href="#/guestbook">💬 ${esc(t('방명록 남기기'))}</a>
            <a class="btn btn-ghost btn-sm" href="#/exhibit?zone=cert">🏛️ ${esc(t('3D 인증서 존으로'))}</a>
          </div>
        </section>
        <section>
          <div class="cert-preview-wrap"><canvas id="cert-canvas" width="1600" height="1131" aria-label="${esc(t('명예 관람 인증서 미리보기'))}"></canvas></div>
          <p style="font-size:12px;color:var(--muted);margin-top:10px">ⓘ ${esc(t('인증서는 1600×1131 고화질 그림 파일로 저장됩니다. 발급번호는 저장할 때마다 새로 기록됩니다.'))}</p>
        </section>
      </div>
    </main>
    ${footerHtml()}`;
  bindCommon(root);

  const canvas = root.querySelector('#cert-canvas');
  const redraw = () => drawCert(canvas, state);
  redraw();
  loadHero().then((img) => { if (img) redraw(); });

  const bind = (id, key) => root.querySelector(id).addEventListener('input', (e) => { state[key] = e.target.value; redraw(); });
  bind('#cert-name', 'name'); bind('#cert-org', 'org'); bind('#cert-date', 'dateStr');

  // 4개 구역 관람 전에는 발급하지 않고, 어느 구역이 남았는지 안내합니다.
  function requireVisited() {
    const v = getVisitedZones();
    if (VISIT_ZONE_IDS.every((id) => v.includes(id))) return true;
    const box = root.querySelector('#cert-check');
    if (box) {
      box.classList.remove('shake'); void box.offsetWidth; box.classList.add('shake');
      try { box.scrollIntoView({ behavior: 'smooth', block: 'center' }); } catch (_) {}
    }
    toast(t('아직 관람하지 않은 구역이 있어요! (관람 {n}/4) — 4개 구역을 모두 관람한 뒤 인증서를 받을 수 있어요.').replace('{n}', String(v.length)), 'bad', 3200);
    return false;
  }

  root.querySelector('#cert-download').addEventListener('click', () => {
    if (!requireVisited()) return;
    if (!state.name.trim()) {
      root.querySelector('#cert-name').focus();
      toast(t('이름을 입력해 주세요.'), 'bad');
      return;
    }
    const rec = recordCertificate({ name: state.name.trim(), org: state.org.trim() });
    state.certNo = rec.no; redraw();
    canvas.toBlob((blob) => {
      if (!blob) { toast(t('이미지 저장에 실패했어요.'), 'bad'); return; }
      const safe = state.name.trim().replace(/[\\/:*?"<>|]/g, '_').slice(0, 20) || 'guest';
      downloadBlob(blob, `독도_명예관람인증서_${safe}.png`);
      toast(t('명예 관람 인증서를 그림 파일로 저장했어요!'), 'ok');
    }, 'image/png');
  });
  root.querySelector('#cert-print').addEventListener('click', () => {
    if (!requireVisited()) return;
    if (!state.name.trim()) { root.querySelector('#cert-name').focus(); toast(t('이름을 입력해 주세요.'), 'bad'); return; }
    const rec = recordCertificate({ name: state.name.trim(), org: state.org.trim() });
    state.certNo = rec.no; redraw();
    const url = canvas.toDataURL('image/png');
    const fr = document.createElement('iframe');
    fr.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(fr);
    const d = fr.contentWindow.document;
    d.open(); d.write(`<html><head><title>${esc(t('명예 관람 인증서'))}</title><style>@page{size:landscape;margin:8mm}body{margin:0}img{width:100%;display:block}</style></head><body><img src="${url}"></body></html>`); d.close();
    fr.onload = () => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (_) {} setTimeout(() => fr.remove(), 4000); };
    setTimeout(() => { try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (_) {} }, 200);
  });

  return () => {};
}
