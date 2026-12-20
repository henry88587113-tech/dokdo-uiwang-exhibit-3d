// 3D 디지털 독도 전시관 — 전용 관리자 (#/admin)
// · 유튜브 메인 스크린 URL 교체(1줄 붙여넣기 → ID 자동 추출 → 즉시 저장·미리보기)
// · 승인본 로고·지회 사진 업로드 슬롯(로컬 저장, 2MB 제한) · 관람 통계(샘플 24명 + 샘플 데이터 배지) · 방명록 관리 · 엑셀(.xlsx)
import { esc, toast, downloadBlob } from '../core/ui.js?v=20261220-err1';
import {
  getYoutube, setYoutube, resetYoutube, parseYoutubeId, DEFAULT_VIDEO,
  UPLOAD_SLOTS, getUploads, setUpload, removeUpload, fileToSlotDataUrl, UPLOAD_MAX_BYTES,
  listGuestbook, deleteGuestbook, getStats, exportData,
} from '../core/store.js?v=20261220-err1';
import { downloadExcel } from '../core/excel.js?v=20261220-err1';
import { openCinemaModal, headerHtml, HUB_URL } from './common.js?v=20261220-err1';

function fmt(ts) { const d = new Date(ts); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`; }

export function mountAdmin(root) {
  root.innerHTML = `
    ${headerHtml('admin')}
    <main class="admin-page notranslate" translate="no">
      <section class="admin-hero">
        <div>
          <h1>⚙️ 전용 관리자</h1>
          <p>3D 디지털 독도 전시관 · (사)영토지킴이 독도사랑회 의왕지회 — 메인 스크린 영상, 승인본 업로드, 관람 통계, 방명록, 엑셀 내보내기</p>
        </div>
        <span class="ah-badge">🔒 로컬 저장 · 서버 비용 0원</span>
      </section>

      <!-- 1. 유튜브 메인 스크린 -->
      <section class="admin-sec" id="sec-yt">
        <div class="admin-sec-head">
          <div><h2>📺 메인 LED 스크린 유튜브 영상 설정</h2><p>유튜브 URL 한 줄을 붙여넣으면 영상 ID를 자동으로 뽑아 즉시 저장하고 메인 스크린에 반영합니다.</p></div>
          <span class="chip red">● MAIN LED</span>
        </div>
        <div class="yt-preview">
          <div class="yt-thumb" id="yt-thumb" role="button" tabindex="0" title="클릭해서 미리보기">
            <img id="yt-thumb-img" alt="YouTube thumbnail">
            <div class="yt-mini" style="position:absolute;inset:0;display:grid;place-items:center;background:rgba(0,0,0,.25);color:#fff;font-size:12px;font-weight:900"><span style="background:rgba(0,0,0,.7);padding:5px 11px;border-radius:999px">▶ 미리보기</span></div>
          </div>
          <div>
            <div style="display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:8px">
              <span class="chip gold" id="yt-mode">기본 공식 영상</span>
              <span class="chip">ID: <b id="yt-current-id" style="margin-left:4px">-</b></span>
            </div>
            <div class="form-field">
              <label for="yt-url">유튜브 URL 또는 영상 ID (1줄 붙여넣기)</label>
              <input id="yt-url" type="text" placeholder="예: https://www.youtube.com/watch?v=mEF9FDh4nZc  또는  https://youtu.be/mEF9FDh4nZc">
              <span class="form-hint">watch?v= · youtu.be/ · /embed/ · /shorts/ · 11자리 영상 ID 모두 자동 인식 → <b id="yt-parsed">-</b></span>
            </div>
            <div class="admin-actions">
              <button type="button" class="btn btn-primary btn-sm" id="yt-save">💾 저장하고 메인 스크린에 적용</button>
              <button type="button" class="btn btn-gold btn-sm" id="yt-preview">▶ 미리보기 재생</button>
              <button type="button" class="btn btn-ghost btn-sm" id="yt-reset">↩ 기본 공식 영상으로</button>
            </div>
            <p style="font-size:12px;color:var(--muted);margin-top:10px" id="yt-url-text"></p>
          </div>
        </div>
      </section>

      <!-- 2. 승인본 업로드 슬롯 -->
      <section class="admin-sec" id="sec-slots">
        <div class="admin-sec-head">
          <div><h2>🖼️ 승인본 로고 · 의왕지회 사진 업로드 슬롯</h2><p>공식 로고·활동 사진은 무단 복제하지 않았습니다. 승인본을 받은 뒤 이 슬롯에 올리면 3D 갤러리 패널과 상세 카드에 즉시 반영됩니다. (이 기기에 저장 · 파일 1장 최대 2MB)</p></div>
          <span class="chip" id="slot-count">0 / ${UPLOAD_SLOTS.length}</span>
        </div>
        <div class="slot-grid" id="slot-grid"></div>
      </section>

      <!-- 3. 관람 통계 -->
      <section class="admin-sec" id="sec-stats">
        <div class="admin-sec-head">
          <div><h2>📊 관람 통계 <span class="badge-sample-lg">샘플 데이터</span></h2><p>샘플 24명 + 이 기기에서 실제로 관람한 기록을 합산합니다. 실제 방문 기록은 localStorage에만 저장됩니다.</p></div>
          <button type="button" class="btn btn-ghost btn-sm" id="stats-refresh">↻ 새로고침</button>
        </div>
        <div class="kpi-grid">
          <div class="kpi"><div class="kpi-label">총 관람객 <span class="badge-sample-lg">샘플 데이터</span></div><div class="kpi-val" id="stat-total">0</div><div class="kpi-sub" id="stat-total-sub">샘플 24명 포함</div></div>
          <div class="kpi"><div class="kpi-label">오늘 관람</div><div class="kpi-val" id="stat-today">0</div><div class="kpi-sub">샘플 + 실제 오늘</div></div>
          <div class="kpi"><div class="kpi-label">관람 인증서 발급</div><div class="kpi-val" id="stat-certs">0</div><div class="kpi-sub" id="stat-certs-sub">샘플 5건 포함</div></div>
          <div class="kpi"><div class="kpi-label">방명록 글</div><div class="kpi-val" id="stat-gb">0</div><div class="kpi-sub" id="stat-gb-sub">샘플 3건 포함</div></div>
        </div>
        <div class="daily-bars" id="daily-bars"></div>
        <p style="font-size:11.5px;color:#8494a8;margin-top:6px">※ 막대의 아래쪽 연한 금색이 샘플, 위쪽 파란색이 실제 방문입니다.</p>
      </section>

      <!-- 4. 방명록 관리 -->
      <section class="admin-sec" id="sec-gb">
        <div class="admin-sec-head">
          <div><h2>💬 방명록 관리</h2><p>방명록 글을 확인하고 삭제할 수 있습니다. <span class="badge-sample">샘플</span> 표시는 예시 데이터입니다.</p></div>
          <span class="chip" id="gb-count-chip">0건</span>
        </div>
        <div class="admin-table-wrap">
          <table class="admin-table">
            <thead><tr><th style="width:130px">이름</th><th style="width:130px">소속</th><th>한마디</th><th style="width:120px">시각</th><th style="width:70px">구분</th><th style="width:64px">관리</th></tr></thead>
            <tbody id="admin-gb-body"></tbody>
          </table>
        </div>
      </section>

      <!-- 5. 엑셀 내보내기 -->
      <section class="admin-sec" id="sec-xlsx">
        <div class="admin-sec-head">
          <div><h2>📥 엑셀(.xlsx) 내보내기</h2><p>요약 · 일별 관람 · 방명록 · 관람 인증서 · 방문 기록 · 승인본 슬롯 6개 시트로 한 번에 저장합니다.</p></div>
          <button type="button" class="btn btn-primary" id="xlsx-btn">📊 엑셀 다운로드 (.xlsx)</button>
        </div>
        <p style="font-size:12px;color:var(--muted)">파일 이름: 독도_전시관_관람기록_YYYY-MM-DD.xlsx · SheetJS 오픈소스로 브라우저에서 바로 생성합니다.</p>
      </section>

      <p style="font-size:12px;color:var(--muted);text-align:center;margin-top:18px">← <a href="#/" style="color:var(--ocean);font-weight:800;text-decoration:underline">홈으로</a> · <a href="#/exhibit" style="color:var(--ocean);font-weight:800;text-decoration:underline">3D 전시관으로</a> · <a href="${HUB_URL}" target="_blank" rel="noopener noreferrer" style="color:var(--ocean);font-weight:800;text-decoration:underline">PLAY ON 3D 허브</a></p>
    </main>`;

  // ---------- YouTube section ----------
  const ytInput = root.querySelector('#yt-url');
  const ytParsed = root.querySelector('#yt-parsed');
  const ytThumbImg = root.querySelector('#yt-thumb-img');
  function renderYt() {
    const v = getYoutube();
    root.querySelector('#yt-mode').textContent = v.isDefault ? '기본 공식 영상' : '관리자 설정 영상';
    root.querySelector('#yt-current-id').textContent = v.id;
    root.querySelector('#yt-url-text').textContent = `현재 주소: ${v.url}${v.title ? ' · ' + v.title : ''}`;
    ytThumbImg.onerror = () => { ytThumbImg.onerror = null; ytThumbImg.src = './assets/photos/dokdo-sunset.jpg'; };
    ytThumbImg.src = `https://i.ytimg.com/vi/${encodeURIComponent(v.id)}/hqdefault.jpg`;
    ytInput.value = '';
    ytParsed.textContent = '-';
  }
  ytInput.addEventListener('input', () => { const id = parseYoutubeId(ytInput.value); ytParsed.textContent = id || '-'; });
  const doSaveYt = () => {
    const raw = ytInput.value.trim();
    if (!raw) { toast('유튜브 URL을 입력해 주세요.', 'bad'); return; }
    try {
      const saved = setYoutube(raw);
      toast(`저장 완료! 메인 스크린 영상이 ${saved.id}로 바뀌었습니다.`, 'ok');
      renderYt();
    } catch (e) {
      toast('유튜브 URL에서 영상 ID를 찾지 못했어요. 주소를 다시 확인해 주세요.', 'bad');
    }
  };
  root.querySelector('#yt-save').addEventListener('click', doSaveYt);
  ytInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); doSaveYt(); } });
  root.querySelector('#yt-reset').addEventListener('click', () => { resetYoutube(); toast('기본 공식 영상으로 되돌렸어요.', 'ok'); renderYt(); });
  root.querySelector('#yt-preview').addEventListener('click', () => openCinemaModal(getYoutube()));
  root.querySelector('#yt-thumb').addEventListener('click', () => openCinemaModal(getYoutube()));
  renderYt();

  // ---------- Upload slots ----------
  const slotGrid = root.querySelector('#slot-grid');
  function renderSlots() {
    const ups = getUploads();
    root.querySelector('#slot-count').textContent = `${Object.keys(ups).length} / ${UPLOAD_SLOTS.length}`;
    slotGrid.innerHTML = UPLOAD_SLOTS.map((s) => {
      const up = ups[s.key];
      return `<div class="slot" data-slot="${esc(s.key)}">
        <div class="slot-thumb">${up ? `<img src="${up}" alt="${esc(s.label)}">` : '승인본<br>교체 대기'}</div>
        <div class="slot-info">
          <b>${esc(s.label)}</b>
          <span>${esc(s.hint)} · ${up ? '✅ 업로드됨' : '⏳ 대기 중'}</span>
          <div class="slot-btns">
            <label>📤 ${up ? '다른 사진으로 교체' : '승인본 업로드'}<input type="file" accept="image/*" data-slot-file="${esc(s.key)}"></label>
            ${up ? `<button type="button" class="danger" data-slot-del="${esc(s.key)}">삭제</button>` : ''}
          </div>
        </div>
      </div>`;
    }).join('');
    slotGrid.querySelectorAll('[data-slot-file]').forEach((inp) => inp.addEventListener('change', async () => {
      const key = inp.dataset.slotFile; const file = inp.files && inp.files[0];
      if (!file) return;
      try {
        const dataUrl = await fileToSlotDataUrl(file, 1280);
        const ok = setUpload(key, dataUrl);
        if (!ok) { toast('저장 공간이 부족해 업로드하지 못했어요.', 'bad'); return; }
        toast('승인본이 저장되어 3D 갤러리에 바로 반영됩니다.', 'ok');
        renderSlots();
      } catch (e) {
        const code = e && e.code;
        if (code === 'toobig' || (e && e.message === 'toobig')) toast('2MB 이하 이미지만 업로드할 수 있어요.', 'bad');
        else if (code === 'notimage' || (e && e.message === 'notimage')) toast('이미지 파일(JPG·PNG 등)만 업로드할 수 있어요.', 'bad');
        else toast('이미지를 읽지 못했어요. 다른 파일로 시도해 주세요.', 'bad');
      }
    }));
    slotGrid.querySelectorAll('[data-slot-del]').forEach((b) => b.addEventListener('click', () => {
      removeUpload(b.dataset.slotDel);
      toast('슬롯을 비웠어요. (승인본 교체 대기 상태)', 'ok');
      renderSlots();
    }));
  }
  renderSlots();

  // ---------- Stats ----------
  function renderStats() {
    const s = getStats();
    root.querySelector('#stat-total').textContent = s.total;
    root.querySelector('#stat-total-sub').textContent = `샘플 24명 + 실제 ${s.realVisits}명`;
    root.querySelector('#stat-today').textContent = s.today;
    root.querySelector('#stat-certs').textContent = s.certificates;
    root.querySelector('#stat-certs-sub').textContent = `샘플 5건 + 실제 ${s.certificates - 5}건`;
    root.querySelector('#stat-gb').textContent = s.guestbook;
    root.querySelector('#stat-gb-sub').textContent = `샘플 3건 + 실제 ${s.guestbookReal}건`;
    const max = Math.max(1, ...s.daily.map((d) => d.total));
    const bars = root.querySelector('#daily-bars');
    bars.innerHTML = s.daily.map((d) => {
      const hPct = Math.round((d.total / max) * 100);
      const samplePct = d.total ? Math.round((d.sample / d.total) * 100) : 0;
      const day = d.date.slice(5).replace('-', '/');
      return `<div class="daily-bar" title="${d.date} · 샘플 ${d.sample} · 실제 ${d.real}">
        <span class="db-val">${d.total}</span>
        <div class="db-fill" style="height:${Math.max(6, hPct)}%"><i style="height:${samplePct}%"></i></div>
        <span class="db-day">${day}</span>
      </div>`;
    }).join('');
    root.dataset.kpi = JSON.stringify({ total: s.total, today: s.today, certificates: s.certificates, guestbook: s.guestbook, realVisits: s.realVisits });
  }
  renderStats();
  root.querySelector('#stats-refresh').addEventListener('click', () => { renderStats(); renderGb(); toast('관람 통계를 새로 불러왔어요.', 'ok'); });

  // ---------- Guestbook admin ----------
  const gbBody = root.querySelector('#admin-gb-body');
  function renderGb() {
    const list = listGuestbook();
    root.querySelector('#gb-count-chip').textContent = `${list.length}건`;
    if (!list.length) { gbBody.innerHTML = `<tr><td colspan="6" class="admin-empty">방명록이 아직 없습니다.</td></tr>`; return; }
    gbBody.innerHTML = list.map((g) => `<tr data-row-id="${esc(g.id)}">
      <td><b>${esc(g.name)}</b></td>
      <td>${esc(g.org || '-')}</td>
      <td><span class="gb-msg">${esc(g.msg)}</span></td>
      <td>${esc(fmt(g.ts))}</td>
      <td>${g.sample ? '<span class="badge-sample">샘플</span>' : '실제'}</td>
      <td><button type="button" class="btn btn-ghost btn-sm" data-admin-gb-del="${esc(g.id)}" style="padding:4px 8px;font-size:11px;color:#b02525">삭제</button></td>
    </tr>`).join('');
    gbBody.querySelectorAll('[data-admin-gb-del]').forEach((b) => b.addEventListener('click', () => {
      deleteGuestbook(b.dataset.adminGbDel);
      toast('방명록 글을 삭제했어요.', 'ok');
      renderGb(); renderStats();
    }));
  }
  renderGb();

  // ---------- Excel ----------
  root.querySelector('#xlsx-btn').addEventListener('click', () => {
    try {
      const sheets = downloadExcel();
      toast(`엑셀(.xlsx) 6개 시트를 저장했어요: ${sheets.join(' · ')}`, 'ok', 3200);
    } catch (e) {
      console.warn(e);
      toast('엑셀 파일을 만들지 못했어요. 잠시 후 다시 시도해 주세요.', 'bad');
    }
  });

  // QA/debug
  root.dataset.ready = '1';
  return () => {};
}
