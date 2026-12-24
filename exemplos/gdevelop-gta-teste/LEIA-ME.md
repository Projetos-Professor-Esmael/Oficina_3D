# Teste GTA — GDevelop

Teste ao lado do jogo atual, sem tocar nas versões publicadas.

- Starter oficial **3D GTA Expanded** do GDevelop (licença MIT),
  fonte: https://github.com/GDevelopApp/GDevelop-examples
  (`examples/starting-expanded-3d-grand-theft-auto`)
- Mundo aberto 3D com terreno esculpível, cidade, fazendas, floresta,
  túnel na colina; andar, pular, entrar no carro e dirigir,
  com teclado ou controles de celular.
- Exportado para HTML5 com `gdexporter` e publicado nesta pasta.
  Os modelos/imagens carregam da fonte oficial acima e os binários
  WebAssembly vão embutidos em `wasm-embutido.js`, porque o envio ao
  GitHub só aceita texto UTF-8.

## Abrir no editor e esculpir o terreno

1. Abra https://editor.gdevelop.io (ou o GDevelop desktop 5.7+).
2. Abra o projeto `projeto/game.json` desta pasta. Os assets ficam na
   pasta `assets/` do starter oficial; baixe o starter completo do
   link acima se o editor pedir os arquivos.
3. Na cena "Game Scene", selecione o objeto de terreno 3D e use as
   ferramentas de esculpir/pintar no editor em tempo real:
   levante colinas, cave vales, pinte grama/asfalto/pedra.
4. Aperte o play para testar andando e dirigindo sobre o terreno.

## Limites honestos

- É o starter oficial quase sem alterações: serve para sentir o editor
  e o terreno, não é o nosso jogo migrado.
- Precisa de internet para carregar os modelos da fonte oficial.
- O veredito de desempenho é o celular: se pesar, o próximo passo é
  reduzir objetos ou usar o starter menor "3D GTA".

## Passe de arte (24/12/2026)
Camada `arte.js`: céu em gradiente azul→dourado, névoa na cor do céu,
luz quente com sombras, terreno verde, ruas de asfalto, prédios/casas em
paleta pastel variada, veículos em cores vivas, árvores verdes, cones/
barreiras vermelhos (perigo), vinheta suave e selo limpo na tela.
