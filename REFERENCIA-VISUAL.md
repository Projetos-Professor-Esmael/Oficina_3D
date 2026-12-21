# Referência visual da Oficina 3D

Registrado em 2026-12-21 a partir das imagens enviadas por Esmael
(personagem estilizado visto no TurboSquid e capturas de modelagem).
Esmael avisou que ainda enviará mais imagens; este documento deve ser
atualizado com cada lote novo.

## O nível que a Oficina deve alcançar

- Personagem estilizado suave, superfície contínua, nada de blocos.
- Proporções: cabeça grande, corpo esguio, pernas longas e finas,
  braços finos com mãos grandes e dedos modelados.
- Rosto: pele clara, olhos ovais pretos, nariz pequeno arredondado,
  boca pequena, orelhas, cabelo castanho claro curto e barba castanha
  contornando o queixo.
- Roupa: camiseta de manga curta (azul-acinzentada ou cinza), calça
  justa escura (grafite ou marrom), sapato bege/mostarda.
- Pose de referência: A-pose relaxada, braços afastados e levemente
  dobrados, palmas para baixo.
- Por baixo: malha limpa com topologia organizada (loops ao redor de
  olhos, boca, ombros, cotovelos, joelhos e dedos), UV aberta em
  ilhas (corpo/roupa, cabeça, mãos, sapatos) e textura pintada.
- Apresentação: fundo neutro ou azul, luz suave de estúdio, sombra de
  contato, render limpo sem serrilhado.

## Degraus até lá

1. ✅ Personagem por peças suaves com esqueleto e animação (v3,
   estilo Professor, modo Malha em wireframe).
2. Superfície contínua: unir as peças e suavizar as emendas.
3. UV aberta e textura pintada por região do corpo.
4. Exportar/importar glTF/GLB com esqueleto para reutilizar nos jogos.
5. Variações de roupa, cabelo e acessórios sobre a mesma malha-base.

## Cuidado de licença

As imagens são referência de estilo e qualidade. O personagem da
Oficina é criação própria nesse padrão, sem copiar o modelo vendido
no TurboSquid nem baixar o arquivo dele sem licença.

## Veículos (lote de 2026-12-21)

Caminhão basculante de transferência como referência de veículo:
cabine branca detalhada (para-brisa refletivo, quebra-sol, grade,
faróis duplos, para-choque, placa, espelhos com braço, giroflex
amarelo), caçamba cinza com nervuras laterais, aba de proteção sobre
a cabine, portas traseiras com quadros e dobradiças, chassi com
tanque e grades laterais, pistão hidráulico, rodas duplas traseiras
com sulcos, aro e parafusos, lanternas e para-barros. Vistas de
frente, lado, traseira, malha e modelo cinza. A Oficina reproduz o
padrão com veículo próprio genérico, sem marca nem placa do modelo
de referência, e com a caçamba basculando de verdade.

## Pacote de zumbis low-poly (lote de 2026-12-21)

Dez variações sobre a mesma malha-base: pele verde-limão, olhos
vermelhos quadrados, boca escura avermelhada, mãos vermelhas,
camiseta curta, bermuda/calça ou saia, canela verde aparente e
sapatos coloridos. Cabelos variam: maria-chiquinha laranja, curto
preto, topete castanho, moicano pontudo loiro, coque, grisalho.
Vistas de frente, costas, com e sem malha. Lição para a Oficina:
uma malha-base bem feita gera um pacote inteiro trocando cores,
cabelo e peça de roupa — é assim que se povoa um jogo sem modelar
dez personagens do zero. Implementado como estilo `zumbi` com dez
variações no controle deslizante da vitrine.
