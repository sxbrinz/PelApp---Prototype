/* PelApp — Avaliação de usabilidade (SUS + observação de tarefas)
 * Armazenamento local (localStorage) + exportação/importação para juntar dados de vários aparelhos. */
const AVAL_KEY = 'pelapp_avaliacao_v1';

const SUS_ITEMS = [
  'Eu acho que gostaria de usar esse sistema com frequência.',
  'Eu acho o sistema desnecessariamente complexo.',
  'Eu achei o sistema fácil de usar.',
  'Eu acho que precisaria de ajuda de uma pessoa com conhecimentos técnicos para usar o sistema.',
  'Eu acho que as várias funções do sistema estão muito bem integradas.',
  'Eu acho que o sistema apresenta muita inconsistência.',
  'Eu imagino que as pessoas aprenderão como usar esse sistema rapidamente.',
  'Eu achei o sistema atrapalhado de usar.',
  'Eu me senti confiante ao usar o sistema.',
  'Eu precisei aprender várias coisas novas antes de conseguir usar o sistema.',
];

const TASKS = [
  { id: 'T1', name: 'Entrar com conta de demonstração de atleta', short: 'Login demo', target: 60 },
  { id: 'T2', name: 'Encontrar partida do seu nível e turno', short: 'Filtrar partida', target: 120 },
  { id: 'T3', name: 'Confirmar participação com pagamento simulado', short: 'Participar + pagar', target: 120 },
  { id: 'T4', name: 'Criar e publicar nova partida', short: 'Criar partida', target: 240 },
  { id: 'T5', name: 'Reservar quadra em data futura e achar o comprovante', short: 'Reservar + recibo', target: 180 },
  { id: 'T6', name: 'Atualizar o perfil e verificar se ficou salvo', short: 'Editar perfil', target: 90 },
];

function loadAval() {
  try {
    const d = JSON.parse(localStorage.getItem(AVAL_KEY));
    if (d && Array.isArray(d.sus) && Array.isArray(d.tasks)) return d;
  } catch (e) { /* noop */ }
  return { sus: [], tasks: [] };
}
function saveAval(d) { localStorage.setItem(AVAL_KEY, JSON.stringify(d)); }

/* Pontuação SUS (Brooke, 1996): ímpares = resposta − 1; pares = 5 − resposta; soma × 2,5 */
function susScore(answers) {
  let sum = 0;
  answers.forEach((v, i) => { sum += (i % 2 === 0) ? (v - 1) : (5 - v); });
  return sum * 2.5;
}
/* Contribuição normalizada de cada item (0 = pior, 4 = melhor) */
function itemContribution(v, i) { return (i % 2 === 0) ? (v - 1) : (5 - v); }

/* Escala de adjetivos (Bangor, Kortum & Miller, 2009) */
function susAdjective(s) {
  if (s >= 85) return 'Excelente (melhor imaginável)';
  if (s >= 73) return 'Bom';
  if (s >= 52) return 'Aceitável (OK)';
  if (s >= 39) return 'Ruim';
  if (s >= 25) return 'Muito ruim';
  return 'Pior imaginável';
}
/* Nota em curva (Sauro & Lewis, 2016) */
function susGrade(s) {
  const t = [[84.1,'A+'],[80.8,'A'],[78.9,'A-'],[77.2,'B+'],[74.1,'B'],[72.6,'B-'],[71.1,'C+'],[65,'C'],[62.7,'C-'],[51.7,'D']];
  for (const [min, g] of t) if (s >= min) return g;
  return 'F';
}
function susAcceptability(s) {
  if (s > 70) return 'Aceitável';
  if (s >= 50) return 'Marginal';
  return 'Não aceitável';
}

function mean(a) { return a.length ? a.reduce((x, y) => x + y, 0) / a.length : NaN; }
function sd(a) {
  if (a.length < 2) return NaN;
  const m = mean(a);
  return Math.sqrt(a.reduce((acc, x) => acc + (x - m) ** 2, 0) / (a.length - 1));
}
function median(a) {
  if (!a.length) return NaN;
  const s = [...a].sort((x, y) => x - y);
  const h = Math.floor(s.length / 2);
  return s.length % 2 ? s[h] : (s[h - 1] + s[h]) / 2;
}
/* t crítico bicaudal 95% */
function tCrit(df) {
  const t = [12.706,4.303,3.182,2.776,2.571,2.447,2.365,2.306,2.262,2.228,2.201,2.179,2.160,2.145,2.131,2.120,2.110,2.101,2.093,2.086,2.080,2.074,2.069,2.064,2.060,2.056,2.052,2.048,2.045,2.042];
  return df >= 1 && df <= 30 ? t[df - 1] : 1.96;
}
function ci95(a) {
  if (a.length < 2) return null;
  const m = mean(a), e = tCrit(a.length - 1) * sd(a) / Math.sqrt(a.length);
  return [m - e, m + e];
}
function fmt(n, d = 1) { return Number.isFinite(n) ? n.toFixed(d).replace('.', ',') : '—'; }

function downloadFile(name, content, type) {
  const blob = new Blob([content], { type });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 500);
}
function exportJSON() {
  downloadFile(`pelapp_avaliacao_${new Date().toISOString().slice(0,10)}.json`, JSON.stringify(loadAval(), null, 2), 'application/json');
}
function csvCell(v) { const s = String(v ?? ''); return /[;"\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; }
function exportCSV() {
  const d = loadAval();
  const head = ['participante','data','idade','vinculo','frequencia_esporte','usa_app_esporte','dispositivo',
    ...SUS_ITEMS.map((_, i) => `Q${i + 1}`), 'SUS', 'gostou', 'dificuldade', 'sugestao',
    ...TASKS.flatMap(t => [`${t.id}_resultado`, `${t.id}_tempo_s`, `${t.id}_erros`])];
  const rows = [head];
  const ids = [...new Set([...d.sus.map(r => r.participantId), ...d.tasks.map(r => r.participantId)])].sort();
  ids.forEach(pid => {
    const s = d.sus.find(r => r.participantId === pid);
    const t = d.tasks.find(r => r.participantId === pid);
    rows.push([pid, s?.timestamp || t?.timestamp || '',
      s?.profile.age, s?.profile.bond, s?.profile.freq, s?.profile.usesApps, s?.profile.device,
      ...(s ? s.answers : SUS_ITEMS.map(() => '')), s ? String(s.score).replace('.', ',') : '',
      s?.comments.liked, s?.comments.difficulty, s?.comments.suggestion,
      ...TASKS.flatMap(tk => { const r = t?.tasks.find(x => x.id === tk.id); return [r?.status || '', r?.seconds ?? '', r?.errors ?? '']; })]);
  });
  // ";" e BOM para abrir direto no Excel em português
  downloadFile(`pelapp_avaliacao_${new Date().toISOString().slice(0,10)}.csv`, '﻿' + rows.map(r => r.map(csvCell).join(';')).join('\n'), 'text/csv;charset=utf-8');
}
/* Junta um arquivo exportado de outro aparelho (o registro mais recente de cada participante vence) */
function mergeImported(obj) {
  const d = loadAval();
  let added = 0;
  ['sus', 'tasks'].forEach(k => {
    (obj[k] || []).forEach(rec => {
      const i = d[k].findIndex(r => r.participantId === rec.participantId);
      if (i === -1) { d[k].push(rec); added++; }
      else if ((rec.timestamp || '') > (d[k][i].timestamp || '')) { d[k][i] = rec; added++; }
    });
  });
  saveAval(d);
  return added;
}
function escapeHtml(s) { return String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c])); }

/* ---------- Importação das respostas do Google Forms ("Aplicação SUS - Pelapp") ----------
 * Aceita o CSV baixado em Formulários › Respostas › Baixar respostas (.csv) ou exportado da planilha
 * vinculada (separador vírgula ou ponto e vírgula). As linhas vêm em ordem de envio; como as sessões são
 * feitas uma por vez, a 1ª resposta recebe o código P01, a 2ª P02 e assim por diante — o mesmo código
 * usado na ficha de observação. */
function parseCSV(text) {
  text = text.replace(/^﻿/, '');
  const first = text.split(/\r?\n/, 1)[0];
  const sep = (first.match(/;/g) || []).length > (first.match(/,/g) || []).length ? ';' : ',';
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell); rows.push(row); row = []; cell = '';
    } else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  return rows.filter(r => r.some(c => c.trim() !== ''));
}
function importGoogleFormsCSV(text) {
  const rows = parseCSV(text);
  if (rows.length < 2) throw new Error('A planilha não tem respostas.');
  const head = rows[0].map(h => h.trim());
  const col = {};
  head.forEach((h, i) => { const m = h.match(/^(\d{1,2})\s*[.)-]/); if (m && +m[1] >= 1 && +m[1] <= 10 && col[+m[1]] === undefined) col[+m[1]] = i; });
  const missing = [...Array(10).keys()].map(k => k + 1).filter(k => col[k] === undefined);
  if (missing.length) throw new Error(`Não encontrei as colunas das afirmações ${missing.join(', ')}. O cabeçalho deve começar com "1.", "2."… como no formulário.`);
  const tsCol = head.findIndex(h => /carimbo|timestamp|data\/hora/i.test(h));
  const d = loadAval();
  d.sus = d.sus.filter(r => r.source !== 'google');
  let n = 0; const incompletas = [];
  rows.slice(1).forEach((r, idx) => {
    const answers = [...Array(10).keys()].map(k => parseInt(String(r[col[k + 1]] ?? '').trim(), 10));
    const stamp = tsCol >= 0 ? (r[tsCol] || '').trim() : '';
    const pid = 'P' + String(idx + 1).padStart(2, '0'); // código pela ordem de envio, mesmo se a resposta estiver incompleta
    if (answers.some(v => !(v >= 1 && v <= 5))) { incompletas.push(`${pid} (${stamp || 'linha ' + (idx + 2)})`); return; }
    n++;
    d.sus = d.sus.filter(x => x.participantId !== pid);
    d.sus.push({ source: 'google', participantId: pid, timestamp: stamp, profile: {}, comments: {}, answers, score: susScore(answers) });
  });
  saveAval(d);
  return { imported: n, incompletas };
}
