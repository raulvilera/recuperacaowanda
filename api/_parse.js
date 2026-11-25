// Lê o texto de dados (gerado dos conselhos de classe, horários e lista docente).
const crypto = require('crypto');
module.exports = function parse(txt) {
  const docentes = [], horario = [], turmas = {}, REC = {}, hashTurma = {};
  let t = null, cs = [];
  for (const linha of txt.split('\n')) {
    if (!linha) continue;
    const p = linha.split('|');
    if (p[0] === 'D' && p.length === 3) { docentes.push({ n: p[1], a: p[2] ? p[2].split(';') : [] }); continue; }
    if (p[0] === 'H' && p.length === 4) { horario.push({ p: p[1], t: p[2], c: p[3] ? p[3].split(';') : [] }); continue; }
    if (p[0] === 'T' && p.length === 4) { t = p[1]; cs = p[3].split(';'); turmas[t] = { turno: p[2], componentes: cs }; REC[t] = {}; hashTurma[t] = crypto.createHash('sha1'); continue; }
    hashTurma[t].update(linha + '\n');
    const nome = p[0];
    for (const item of p[1].split(';')) {
      const [ci, g] = item.split(':');
      const notas = g.split(',').map(v => (v === '' ? null : Number(v)));
      const pres = notas.filter(v => v !== null);
      const c = cs[Number(ci)];
      (REC[t][c] = REC[t][c] || []).push({ nome, notas, soma: pres.reduce((s, v) => s + v, 0), parcial: pres.length < 3 });
    }
  }
  const hashes = { total: crypto.createHash('sha1').update(txt).digest('hex') };
  for (const k in hashTurma) hashes[k] = hashTurma[k].digest('hex').slice(0, 10);
  return { ESTRUTURA: { turmas, horario, docentes }, REC, hashes };
};
