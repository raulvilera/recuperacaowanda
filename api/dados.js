// Função da Vercel: entrega horário, turmas e alunos em recuperação
// somente para usuários autenticados no Supabase da Ficha de Mapeamento.
const { ESTRUTURA, REC, hashes } = require('./_dados.js');
const { apelidos, disciplinas = {}, remover = [], adicionar = [] } = require('./_ajustes.js');
const FREQ = require('./_freq.js')(REC);
for (const d of ESTRUTURA.docentes) if (apelidos[d.n]) d.a = [...new Set([...d.a, ...apelidos[d.n]])];
ESTRUTURA.horario = ESTRUTURA.horario.filter(h => !remover.includes(`${h.p}|${h.t}`));
for (const a of adicionar) { const [p, t, c] = a.split('|'); ESTRUTURA.horario.push({ p, t, c: c.split(';') }); }
// O horário da manhã não traz a disciplina: as disciplinas dessas aulas foram deduzidas e ficam
// marcadas como incertas (i), exceto quando o nome já indica a disciplina ou foram confirmadas.
for (const h of ESTRUTURA.horario) {
  const conf = disciplinas[`${h.p}|${h.t}`];
  if (conf) { h.c = conf.slice(); continue; }
  const manha = (ESTRUTURA.turmas[h.t] || {}).turno === 'Manhã';
  if (manha && !/ (FIS|BIO|MAT|ED\.F|OM|PRG)$/.test(h.p) && !adicionar.some(a => a.startsWith(`${h.p}|${h.t}|`))) h.i = 1;
}

const SUPABASE_URL = 'https://msqbguispziyazhmwrzh.supabase.co';
const SUPABASE_KEY = 'sb_publishable_3LJPN4rp4Tl3n6ybuWrP-Q_6n0cCSwy';
const EMAIL_OK = /@(prof\.)?educacao\.sp\.gov\.br$/i;

// Papel do usuário (coordenacao/desenvolvedor/professor), consultado no Supabase com o token dele
async function papelDoToken(token) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/rpc/mapeamento_papel`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: '{}',
  });
  if (!r.ok) return 'professor';
  return r.json();
}

// Recuperação de uma turma em todas as disciplinas (com frequência)
function recDaTurma(t) {
  const rec = {};
  for (const [c, lista] of Object.entries(REC[t] || {})) {
    rec[c] = lista.map(a => ({ ...a, freq: (FREQ[t] || {})[a.nome] || null }));
  }
  return { turma: t, turno: (ESTRUTURA.turmas[t] || {}).turno || '', componentes: (ESTRUTURA.turmas[t] || {}).componentes || [], rec };
}

// Turmas do(a) professor(a): nomes do horário marcados no cadastro (mapeamento_perfil) -> turmas
async function turmasDoProfessor(token, userId) {
  const r = await fetch(`${SUPABASE_URL}/rest/v1/mapeamento_perfil?select=nomes_horario&user_id=eq.${encodeURIComponent(userId)}`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
  });
  if (!r.ok) return new Set();
  const linhas = await r.json();
  const nomes = new Set(((linhas[0] || {}).nomes_horario || []).filter(n => !String(n).startsWith('=')));
  return new Set(ESTRUTURA.horario.filter(h => nomes.has(h.p)).map(h => h.t));
}

async function usuarioDoToken(token) {
  if (!token) return null;
  const r = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
    headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${token}` },
  });
  if (!r.ok) return null;
  return r.json();
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'private, no-store');
  try {
    if ((req.query || {}).tipo === 'verificar') return res.status(200).json(hashes);
    const token = (req.headers.authorization || '').replace(/^Bearer\s+/i, '');
    const user = await usuarioDoToken(token);
    if (!user || !user.email) return res.status(401).json({ erro: 'Faça login novamente.' });
    if (!EMAIL_OK.test(user.email)) {
      return res.status(403).json({ erro: 'Acesso permitido apenas com e-mail institucional.' });
    }

    const { tipo, turma, componente } = req.query || {};
    if (tipo === 'recuperacao') {
      if (!turma || !componente) return res.status(400).json({ erro: 'Informe turma e componente.' });
      const lista = ((REC[turma] || {})[componente] || []).map(a => ({ ...a, freq: (FREQ[turma] || {})[a.nome] || null }));
      const temNotas = !!(ESTRUTURA.turmas[turma] && ESTRUTURA.turmas[turma].componentes.includes(componente));
      return res.status(200).json({ turma, componente, temNotas, alunos: lista });
    }
    if (tipo === 'turma') {
      const papel = await papelDoToken(token);
      if (!turma) return res.status(400).json({ erro: 'Informe a turma.' });
      if (papel !== 'coordenacao' && papel !== 'desenvolvedor') {
        // Professor(a): só as turmas em que dá aula, conforme o cadastro dele(a)
        const minhas = await turmasDoProfessor(token, user.id);
        if (turma === '*' || !minhas.has(turma)) {
          return res.status(403).json({ erro: 'Você só pode ver a recuperação das turmas em que dá aula. Confira o seu cadastro.' });
        }
      }
      const turmas = turma === '*' ? Object.keys(ESTRUTURA.turmas) : [turma];
      return res.status(200).json({ turmas: turmas.filter(t => ESTRUTURA.turmas[t]).map(recDaTurma) });
    }
    return res.status(200).json(ESTRUTURA);
  } catch (e) {
    return res.status(500).json({ erro: 'Falha ao carregar os dados: ' + e.message });
  }
};
