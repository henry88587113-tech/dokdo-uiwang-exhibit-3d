// 3D 디지털 독도 전시관 — 방명록 (#/guestbook)
import { t, getLang } from '../core/i18n.js?v=20261221-muse1';
import { esc, toast, fmtDate } from '../core/ui.js?v=20261221-muse1';
import { listGuestbook, addGuestbook, deleteGuestbook, markZoneVisited } from '../core/store.js?v=20261221-muse1';
import { headerHtml, footerHtml, bindCommon } from './common.js?v=20261221-muse1';

export function mountGuestbook(root) {
  markZoneVisited('cert'); // 인증서·방명록 존을 실제로 방문한 것으로 기록
  root.innerHTML = `
    ${headerHtml('guestbook')}
    <main class="page notranslate" translate="no">
      <div class="page-head">
        <div class="ph-kicker">GUESTBOOK</div>
        <h1>💬 ${esc(t('독도 응원 방명록'))}</h1>
        <p>${esc(t('3D 전시관을 관람하고 느낀 점이나 독도에 대한 응원 한마디를 남겨 주세요. 방명록은 이 기기에 저장되며, 3D 전시관 방명록 존의 라이브 보드에도 바로 나타납니다.'))}</p>
      </div>
      <div class="gb-layout">
        <section class="card pad">
          <h2 style="font-family:var(--serif);font-size:19px;color:var(--navy);margin-bottom:12px">✍️ ${esc(t('방명록 작성'))}</h2>
          <form id="gb-form" novalidate>
            <div class="form-field">
              <label for="gb-name">${esc(t('이름'))} <span style="color:#c0392b">*</span></label>
              <input id="gb-name" name="name" type="text" maxlength="30" placeholder="${esc(t('예: 홍길동'))}" autocomplete="name" required>
            </div>
            <div class="form-field">
              <label for="gb-org">${esc(t('소속 (선택)'))}</label>
              <input id="gb-org" name="org" type="text" maxlength="40" placeholder="${esc(t('예: 의왕시, ○○학교'))}">
            </div>
            <div class="form-field">
              <label for="gb-msg">${esc(t('응원 한마디'))} <span style="color:#c0392b">*</span></label>
              <textarea id="gb-msg" name="msg" maxlength="160" placeholder="${esc(t('예: 독도는 대한민국의 아름다운 영토입니다!'))}" required></textarea>
              <span class="form-hint">${esc(t('최대 160자 · 이 기기에만 저장됩니다'))}</span>
            </div>
            <button type="submit" class="btn btn-primary btn-block" id="gb-submit">💬 ${esc(t('방명록 등록'))}</button>
          </form>
          <div style="margin-top:12px;display:flex;gap:8px;flex-wrap:wrap">
            <a class="btn btn-ghost btn-sm" href="#/certificate">🎓 ${esc(t('명예 관람 인증서 받기'))}</a>
            <a class="btn btn-ghost btn-sm" href="#/exhibit?zone=cert">🏛️ ${esc(t('3D 방명록 존으로'))}</a>
          </div>
        </section>
        <section>
          <div class="section-head" style="margin-bottom:10px">
            <div><h2 style="font-family:var(--serif);font-size:20px;color:var(--navy)">📖 ${esc(t('방명록'))} <span id="gb-count" style="font-size:13px;color:var(--muted);font-weight:600"></span></h2></div>
          </div>
          <div class="gb-list" id="gb-list"></div>
        </section>
      </div>
    </main>
    ${footerHtml()}`;
  bindCommon(root);

  const list = root.querySelector('#gb-list');
  const count = root.querySelector('#gb-count');
  const lang = getLang();

  function renderList() {
    const entries = listGuestbook();
    count.textContent = `(${entries.length})`;
    if (!entries.length) {
      list.innerHTML = `<div class="gb-empty">${esc(t('아직 방명록이 비어 있어요. 첫 번째 응원을 남겨 주세요!'))}</div>`;
      return;
    }
    list.innerHTML = entries.map((e) => {
      const initial = (e.name || '?').trim().slice(0, 1);
      return `<article class="gb-item" data-gb-id="${esc(e.id)}">
        <div class="gb-avatar">${esc(initial)}</div>
        <div class="gb-main">
          <div class="gb-top">
            <b>${esc(e.name)}</b>
            ${e.org ? `<span class="gb-org">${esc(e.org)}</span>` : ''}
            ${e.sample ? `<span class="badge-sample">${esc(t('샘플'))}</span>` : ''}
            <span class="gb-date">${esc(fmtDate(e.ts, lang))}</span>
          </div>
          <p class="gb-msg">${esc(e.msg)}</p>
          ${!e.sample ? `<button type="button" class="btn btn-ghost btn-sm" data-gb-del="${esc(e.id)}" style="margin-top:8px;padding:4px 9px;font-size:11px">${esc(t('삭제'))}</button>` : ''}
        </div>
      </article>`;
    }).join('');
    list.querySelectorAll('[data-gb-del]').forEach((b) => b.addEventListener('click', () => {
      deleteGuestbook(b.dataset.gbDel);
      toast(t('방명록 글을 삭제했어요.'), 'ok');
      renderList();
    }));
  }
  renderList();

  root.querySelector('#gb-form').addEventListener('submit', (ev) => {
    ev.preventDefault();
    const name = root.querySelector('#gb-name').value.trim();
    const org = root.querySelector('#gb-org').value.trim();
    const msg = root.querySelector('#gb-msg').value.trim();
    if (!name || !msg) { toast(t('이름과 응원 한마디를 입력해 주세요.'), 'bad'); return; }
    try {
      addGuestbook({ name, org, msg });
      root.querySelector('#gb-form').reset();
      toast(t('방명록에 등록했어요. 감사합니다!'), 'ok');
      renderList();
    } catch (e) { toast(t('등록에 실패했어요. 다시 시도해 주세요.'), 'bad'); }
  });
  return () => {};
}
