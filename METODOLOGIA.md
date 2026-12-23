# Metodologia de desenvolvimento — Oficina 3D / jogo

Baseada em práticas de jogos web profissionais (Three.js/mobile), aplicada ao GitHub Pages.

## Orçamentos (budgets)
- 60 FPS em celular intermediário; nunca abaixo de 30 FPS sustentado.
- Pixel ratio limitado a 1,5 no celular (resolução dinâmica adaptativa por FPS).
- Draw calls: meta < 300; objetos repetidos com InstancedMesh ou geometria fundida.
- Download inicial enxuto: sons e assets pesados carregam depois do início (lazy load).
- Áudio: efeitos 48–64 kbps mono, música ~96 kbps. Modelos futuros em glTF/GLB
  comprimidos (Draco/Meshopt), texturas WebP/KTX2, LOD para objetos distantes.

## Regras de produção
1. Medir antes de otimizar: FPS e renderer.info no painel de pause.
2. Qualidade adaptativa: se o FPS cai, reduz resolução antes de cortar conteúdo.
3. Nada de alocação pesada dentro do loop; reutilizar vetores e objetos (pooling).
4. Cada versão sobe o número, sintaxe conferida e teste no celular do Esmael
   (captura é o veredito). Erro de ordem de inicialização já travou a v38:
   declarar antes de usar, sempre.
5. História: Modo Missão com liberdades conquistadas e recompensa a cada
   5 missões; Mundo Livre com tudo liberado. Progresso salvo + backup JSON.
6. Visual: câmera livre estilo Black, celular primeiro, controles arrastáveis,
   sons reais licenciados com créditos, nomes limpos de versão na tela.

## Linguagens e formatos que o GitHub Pages aceita (tudo estático)
HTML/CSS/JavaScript, WebGL (Three.js), WebAssembly (.wasm) para física pesada
no futuro, JSON para dados/backup, MP3/Opus para áudio, WebP/AVIF para imagem,
glTF/GLB para modelos 3D. Sem servidor: tudo roda no aparelho do jogador.

## Métodos dos jogos similares incorporados
- **GTA (mundo aberto)**: cidade em células com LOD/streaming, minimapa com
  jogador/inimigos/objetivo, marcador de missão (waypoint), ciclo dia/noite e
  clima rodando com ou sem missão ativa, missões em marcador no mundo.
- **No Man's Sky (espaço)**: mundo determinístico por semente (mesma
  coordenada, mesmo mundo, sem salvar o mapa), biomas por regras, transição
  planeta↔espaço sem tela de carregamento, descobertas registradas.
- **Outer Wilds (sistema solar)**: gravidade gentil e estável (só o corpo
  dominante puxa), diário de bordo das descobertas, progressão por
  conhecimento e liberdades conquistadas.
- **Metal Slug / Black (ação)**: câmera livre atrás do ombro, tiro com recuo,
  resgate de prisioneiros, granadas, veículos e chefão (nave mãe).
