// Ajustes informados pela escola (aplicados sobre os dados gerados).
module.exports = {
  // nome completo na lista docente -> nomes usados no horário
  apelidos: {
    'CARLOS ALBERTO DE BARROS': ['KIKO'],
  },
  // 'NOME NO HORÁRIO|TURMA' -> disciplinas confirmadas pelo(a) professor(a)
  disciplinas: {
    'RAUL|2D.S.': ['Biologia'],
    'ERIKA|2C/ADM': ['Introdução à Administração', 'Carreira e Competências para o Mercado de Trabalho'],
    'ERIKA|2D/ADM': ['Introdução à Administração', 'Carreira e Competências para o Mercado de Trabalho'],
    'ERIKA|2D.S.': ['Carreira e Competências para o Mercado de Trabalho'],
  },
  // 'NOME NO HORÁRIO|TURMA' que não valem mais (professor informou que não dá aula na turma)
  remover: [
    'RAUL|1TMA',
    'RICARDO|9A',        // Ricardo: não tem mais o 9A
    'RICARDO MAT|1A',    // Ricardo: no 1A só Educação Financeira
  ],
  // aulas que faltam no horário: 'NOME NO HORÁRIO|TURMA|Disciplina1;Disciplina2'
  adicionar: [
    'RICARDO MAT|1C|Matemática',   // Ricardo: tem Matemática no 1C
  ],
};
