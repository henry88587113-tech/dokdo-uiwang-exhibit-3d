// 3D 디지털 독도 전시관 — 엑셀(.xlsx) 내보내기 (SheetJS · js/vendor/xlsx.full.min.js)
import { exportData } from './store.js?v=20261220-polish1';
import { downloadBlob } from './ui.js?v=20261220-polish1';

export function buildWorkbook() {
  const XLSX = window.XLSX;
  if (!XLSX) throw new Error('xlsx-not-loaded');
  const data = exportData();
  const wb = XLSX.utils.book_new();
  const add = (name, rows) => {
    const ws = XLSX.utils.json_to_sheet(rows && rows.length ? rows : [{ 안내: '데이터 없음' }]);
    const cols = Object.keys((rows && rows[0]) || { 안내: '' });
    ws['!cols'] = cols.map((c) => ({ wch: Math.min(46, Math.max(10, String(c).length * 2 + 4)) }));
    XLSX.utils.book_append_sheet(wb, ws, name);
  };
  add('요약', data.summary);
  add('일별 관람', data.daily);
  add('방명록', data.guestbook);
  add('관람 인증서', data.certificates);
  add('방문 기록', data.visits);
  add('승인본 슬롯', data.uploads);
  return wb;
}

export function downloadExcel(filename) {
  const XLSX = window.XLSX;
  const wb = buildWorkbook();
  const arr = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
  const blob = new Blob([arr], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  downloadBlob(blob, filename || `독도_전시관_관람기록_${new Date().toISOString().slice(0, 10)}.xlsx`);
  return wb.SheetNames.slice();
}
