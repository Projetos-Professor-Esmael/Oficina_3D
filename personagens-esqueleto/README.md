# Personagens com esqueleto — Oficina 3D

Nova área da Oficina 3D para criar personagens articulados no navegador.

Abra `index.html` ou, depois de publicar na `main`, acesse:

https://projetos-professor-esmael.github.io/Ofinica3D/personagens-esqueleto/

## O que dá para fazer

- Ajustar altura, largura/força, tamanho da cabeça e cores.
- Escolher os estilos Soldado, Explorador, Robô e Herói.
- Mostrar o esqueleto e usar o modo raio-X para enxergar as articulações.
- Controlar com WASD, Shift para correr, Espaço para pular e mouse para girar a câmera.
- No celular, usar o analógico virtual e os botões de movimento.
- Executar parado, andar, correr, pular, mirar, acenar e dançar.
- Salvar o personagem no aparelho e baixar uma foto PNG.

## Como o movimento funciona

O personagem usa uma hierarquia de ossos: quadril, coluna, peito, pescoço,
cabeça, ombros, cotovelos, pulsos, quadris, joelhos e tornozelos. Girar um
osso move todos os ossos filhos, como num rig de jogo.

A animação é procedural e responde aos controles: aceleração e frenagem,
inclinação do tronco conforme a velocidade, balanço contrário de braços e
pernas, dobra dos joelhos durante a passada, empurrão dos tornozelos,
respiração parado, pose de subida e queda no pulo e compressão no pouso.

## Limite honesto

Este é um personagem estilizado montado por código, com esqueleto e
movimentos naturais para teste e aprendizado. Para um boneco fotorrealista,
o próximo passo é importar um modelo glTF/GLB profissional com esqueleto e
animações, mantendo estes mesmos controles.

## Imagem → 3D e escaner 360°

- **Enviar imagem**: o sistema separa o objeto do fundo liso, usa as cores
  da foto e o brilho para estimar profundidade, gerando um modelo 3D em
  blocos com controles de profundidade e detalhe.
- **Escaner com câmera**: capture 12 fotos girando o objeto uma volta
  completa, uma a cada 30°. O sistema cruza as silhuetas de todos os lados
  (visual hull) e reconstrói o volume em 3D com as cores capturadas.
- **Vídeo 360°**: envie um vídeo girando o objeto; o sistema extrai 16
  quadros ao redor da volta e reconstrói o modelo.
- **Baixar STL**: exporta o modelo gerado para abrir no fatiador e imprimir.

Para escanear bem: fundo liso e diferente da cor do objeto, luz forte e
uniforme, mesma distância em todas as capturas e giro regular, sem balançar.
Objetos brilhantes, transparentes ou muito escuros são os mais difíceis.

O layout é responsivo: no celular o painel vira recolhível pelo botão ⚙️,
os botões de movimento rolam na parte inferior e o analógico respeita as
áreas seguras da tela, em retrato ou paisagem.
