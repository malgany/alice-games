// Para criar um jogo: faça uma pasta aqui com jogo.js e icone.webp e acrescente uma linha.
// Na tela inicial só o ícone é baixado; o resto do jogo vem quando ele é escolhido.
// lugar: 0 a 3 = coluna da esquerda, de cima para baixo; 4 a 7 = coluna da direita.
export const JOGOS=[
  {id:'macaco-das-frutas',nome:'Macaco das Frutas',lugar:0,abre:()=>import('./macaco-das-frutas/jogo.js')},
];
