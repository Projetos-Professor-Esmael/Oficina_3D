# Oficina3D Core — biblioteca reutilizável

O núcleo da Oficina 3D virou uma biblioteca única, sem interface:
`oficina3d-core.js`. Qualquer jogo web pode reaproveitar o mesmo
personagem com esqueleto, a mesma animação, a imagem → 3D e o escaner.

## Como usar num jogo

```html
<script src="three.min.js"></script>
<script src="oficina3d-core.js"></script>
<script>
  const heroi = Oficina3D.criarPersonagem({
    estilo: 'neon', roupa: 0x14181f, calca: 0x14181f, detalhe: 0x39ff6a
  });
  cena.add(heroi.grupo);

  // dentro do loop do jogo, a cada quadro:
  heroi.animador.atualizar(dt, {
    velocidade: velocidadeAtual,   // m/s, a passada acompanha
    acao: 'correr',                // parado|andar|correr|mirar|acenar|dancar
    noChao: true,
    velocidadeVertical: vy
  });
</script>
```

Estilos: `soldado`, `explorador`, `robo`, `heroi`, `neon`.
Opções: `altura`, `forca`, `cabeca`, `roupa`, `pele`, `calca`, `detalhe`.

## API completa

| Função | O que faz |
|---|---|
| `criarPersonagem(opcoes)` | Personagem 3D com esqueleto articulado e animador |
| `personagem.animador.atualizar(dt, estado)` | Pose do quadro conforme velocidade/ação |
| `personagem.mostrarEsqueleto(mostrar, raioX)` | Ossos visíveis e modo raio-X |
| `imagemParaPersonagem(imagem)` | Lê as cores da imagem e veste no esqueleto |
| `imagemParaVoxels(imagem, profundidade, detalhe)` | Objeto da imagem em blocos 3D |
| `capturarQuadro(video, angulo)` | Silhueta de um lado do escaner 360° |
| `reconstruirVolume(quadros)` | Cruza as silhuetas e reconstrói o volume |
| `voxelsParaObjeto(modelo)` | Transforma os blocos em objeto Three.js |
| `exportarSTL(modelo)` | Texto STL para a impressora 3D |
| `prepararRenderizador(canvas)` | Renderizador na qualidade máxima do aparelho |
| `iluminarCena(cena)` | Luz do sol com sombra fina + luz de contorno |

## Exemplo jogável

`exemplos/metal-slug.html` mostra o herói neon e inimigos criados pela
biblioteca dentro de um jogo de tiro lateral: mover, pular e atirar,
com a câmera seguindo. É o modelo para levar o personagem ao
repositório Metal Slug numa versão nova, sem tocar nas versões atuais.

## Qualidade de imagem

- Antialiasing e resolução cheia do aparelho (pixel ratio até 2,5)
- Sombras suaves de 4096, luz de contorno e correção de cor de cinema
- Geometria fina (esferas de 40×30, cápsulas de 28 lados) e materiais
  com rugosidade própria por tecido, pele, metal e brilho neon

## Direção visual v3

O padrão da Oficina é o personagem estilizado suave das referências de
Esmael: proporções esguias, cabeça grande com cabelo, barba, orelhas e
olhos ovais, camiseta torneada, braços e pernas afunilados, mãos com
dedos e sapatos — nada de blocos. O estilo `professor` é o modelo-base;
o botão Malha mostra a topologia em wireframe, como nos programas de
modelagem. UV e textura pintada são o próximo degrau dessa direção.
