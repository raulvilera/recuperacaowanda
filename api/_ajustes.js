// Ajustes informados pela escola (aplicados sobre os dados gerados).
module.exports = {
  // nome completo na lista docente -> nomes usados no horário
  apelidos: {
    'CARLOS ALBERTO DE BARROS': ['KIKO'],
  },
  // 'NOME NO HORÁRIO|TURMA' -> disciplinas confirmadas pelo(a) professor(a)
  disciplinas: {
    'RAUL|2D.S.': ['Biologia'],
  },
  // 'NOME NO HORÁRIO|TURMA' que não valem mais (professor informou que não dá aula na turma)
  remover: [
    'RAUL|1TMA',
  ],
};
