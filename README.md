# Ficha de Mapeamento e Recomposição — E. E. Wanda Mascagni de Sá

Aplicação web (Vercel) para os professores preencherem a Ficha de Mapeamento e Recomposição.

- `index.html` — página (login Supabase, ficha, PDF, painel da Coordenação).
- `api/dados.js` — função da Vercel que entrega horário, turmas, notas e frequência só a usuários logados com e-mail institucional.
- `api/_dados.js` / `api/_parse.js` — horário (manhã, tarde, noite), turmas, lista docente e notas dos conselhos do 1º ao 3º bimestre de 2026.
- `api/_freq.js` — frequência diária (planilhas de chamada do 1º ao 3º bimestre) dos estudantes em recuperação.
- `api/_ajustes.js` — correções informadas pela escola (apelidos no horário, disciplinas confirmadas).

Arquivos de `api/` que começam com `_` não são servidos publicamente.
Publicado em https://ficha-mapeamento-wanda.vercel.app (projeto Vercel `ficha-mapeamento-wanda`).
