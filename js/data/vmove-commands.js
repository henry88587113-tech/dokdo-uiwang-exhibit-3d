// 3D 디지털 독도 전시관 — 말로 움직이기 명령 파서 (연속 행동 체인 · 공통 action-queue.js 공유)
// 예: "일어나서 역사관 정면 봐" · "벤치에 앉아" · "메인 스크린 봐" · "의왕지회로 걸어가서 인사해"
import { splitChain } from '../core/action-queue.js?v=20261220-vmove1';

// 연속 명령 칩 (표시 글자는 t(한국어) 로 번역)
export const VCHAIN_CHIPS = [
  '일어나서 역사관 정면 봐',
  '벤치에 앉아',
  '메인 스크린 봐',
  '의왕지회로 걸어가서 인사해',
  '생태·지리관 정면 봐',
  '인증서·방명록 가',
];

const ZONE_KEYS = [
  { id: 'history', keys: ['역사관', '역사', 'history'] },
  { id: 'eco', keys: ['생태', '지리관', '지리', '자연', 'ecology', 'eco'] },
  { id: 'uiwang', keys: ['의왕지회', '의왕', '지회', 'uiwang'] },
  { id: 'cert', keys: ['인증서', '방명록', '인증', 'cert'] },
  { id: 'hall', keys: ['메인 스크린', '메인스크린', '메인', '스크린', '영상', '화면', '홀', '중앙', 'screen'] },
];

function norm(s) { return String(s || '').toLowerCase().replace(/\s+/g, ''); }

function parseClause(clause) {
  const raw = String(clause || '').trim();
  const n = norm(raw);
  if (!n) return null;
  // 1) 일어나기 / 앉기 / 인사
  if (/일어나|일어서|기립|stand/.test(n)) return { type: 'stand' };
  if (/앉아|앉기|앉을|sit/.test(n)) return { type: 'sit' };
  if (/인사|절해|경례|고개숙|손흔들|흔들어|wave|bow/.test(n)) return { type: 'greet' };
  // 2) 구역 이동 (+ 정면 보기)
  let zoneId = null;
  for (const z of ZONE_KEYS) {
    if (z.keys.some((k) => n.includes(norm(k)))) { zoneId = z.id; break; }
  }
  const look = /봐|보기|보고|정면|구경|둘러|look/.test(n);
  if (zoneId) return { type: 'zone', zoneId, look };
  if (look) return { type: 'zone', zoneId: null, look: true };
  return null;
}

/**
 * 명령 문장 → 순서대로 실행할 동작 배열
 * @returns {Array<{type:string, zoneId?:string|null, look?:boolean, text:string}>}
 */
export function parseVCommands(text) {
  const clauses = splitChain(text);
  const out = [];
  clauses.forEach((cl) => {
    const c = parseClause(cl);
    if (c && !(out.length && out[out.length - 1].type === c.type && out[out.length - 1].type !== 'zone')) out.push({ ...c, text: cl });
  });
  return out;
}
