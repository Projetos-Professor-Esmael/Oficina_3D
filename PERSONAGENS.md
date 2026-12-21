# Novo: personagens 3D com esqueleto

A Oficina 3D ganhou uma área para criar personagens articulados e controlar
os movimentos no celular ou no computador:

- Pasta: `personagens-esqueleto/`
- Endereço após publicar na `main`:
  https://projetos-professor-esmael.github.io/Ofinica3D/personagens-esqueleto/

O personagem tem quadril, coluna, peito, pescoço, cabeça, ombros,
cotovelos, pulsos, quadris, joelhos e tornozelos. Ele anda, corre, pula,
mira, acena e dança obedecendo aos controles, com passada e balanço dos
braços calculados a partir da velocidade real.

## Reconfiguração v2 — biblioteca reutilizável

O projeto foi reorganizado: o motor saiu da página e virou a biblioteca
`src/oficina3d-core.js`, que qualquer jogo pode reaproveitar (personagem
com esqueleto, animação, imagem → 3D, escaner 360°, STL e renderização
de qualidade). A página `personagens-esqueleto/` é só a vitrine, e
`exemplos/metal-slug.html` mostra o personagem dentro de um jogo de
tiro lateral. Guia da biblioteca em `src/README.md`.
