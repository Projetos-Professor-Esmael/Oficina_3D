/*
 * Oficina3D Core v2 — biblioteca reutilizável de personagens 3D com esqueleto,
 * imagem → personagem/objeto 3D e escaner 360° por silhuetas.
 *
 * Uso em qualquer jogo web (inclusive MetalSlug3D):
 *   <script src="three.min.js"></script>
 *   <script src="oficina3d-core.js"></script>
 *   const heroi = Oficina3D.criarPersonagem({ estilo:'neon', roupa:0x111318, detalhe:0x39ff6a });
 *   cena.add(heroi.grupo);
 *   // no loop do jogo:
 *   heroi.animador.atualizar(dt, { velocidade: 4.2, acao:'correr', noChao:true });
 *
 * O núcleo não conhece a interface: quem usa decide controles, câmera e regras.
 */
(function (global) {
'use strict';
const THREE = global.THREE;
if (!THREE) throw new Error('Oficina3D: carregue o Three.js antes do núcleo.');

const PADRAO = {
  estilo: 'soldado', altura: 1, forca: 1, cabeca: 1,
  roupa: 0x5f7f86, pele: 0xe8c4ae, calca: 0x3c4145, detalhe: 0xb98a4e,
  cabelo: 0xa97c46, barba: 0x7a4a2b, sapato: 0xb98a4e
};

function material(cor, rugosidade, metal) {
  return new THREE.MeshStandardMaterial({
    color: cor, roughness: rugosidade == null ? .68 : rugosidade,
    metalness: metal == null ? .04 : metal
  });
}
function peca(pai, geometria, mat, x, y, z) {
  const m = new THREE.Mesh(geometria, mat);
  m.position.set(x || 0, y || 0, z || 0);
  m.castShadow = true; m.receiveShadow = true;
  pai.add(m); return m;
}
function esfera(pai, raio, mat, x, y, z, sx, sy, sz) {
  const m = peca(pai, new THREE.SphereGeometry(raio, 40, 30), mat, x, y, z);
  m.scale.set(sx || 1, sy || 1, sz || 1); return m;
}
function capsula(pai, comprimento, raio, mat, x, y, z) {
  const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); pai.add(g);
  peca(g, new THREE.CylinderGeometry(raio, raio, comprimento, 28), mat);
  esfera(g, raio, mat, 0, comprimento / 2, 0);
  esfera(g, raio, mat, 0, -comprimento / 2, 0);
  return g;
}
function membro(pai, comprimento, raioTopo, raioBase, mat, x, y, z) {
  const g = new THREE.Group(); g.position.set(x || 0, y || 0, z || 0); pai.add(g);
  peca(g, new THREE.CylinderGeometry(raioTopo, raioBase, comprimento, 32), mat);
  esfera(g, raioTopo, mat, 0, comprimento / 2, 0);
  esfera(g, raioBase, mat, 0, -comprimento / 2, 0);
  return g;
}
function junta(pai, nome, x, y, z) {
  const g = new THREE.Group(); g.name = nome; g.position.set(x, y, z); pai.add(g); return g;
}

/* ---------- Personagem com esqueleto articulado ---------- */
function criarPersonagem(opcoes) {
  const cfg = Object.assign({}, PADRAO, opcoes || {});
  const mats = {
    roupa: material(cfg.roupa, .74), pele: material(cfg.pele, .58),
    calca: material(cfg.calca, .8), detalhe: material(cfg.detalhe, .45, .12),
    escuro: material(0x20242c, .42, .25), bota: material(0x33261b, .82),
    brilho: new THREE.MeshBasicMaterial({ color: cfg.detalhe }),
    cabelo: material(cfg.cabelo, .62), barba: material(cfg.barba, .78),
    sapato: material(cfg.sapato, .7)
  };
  const grupo = new THREE.Group(); grupo.name = 'PersonagemOficina3D';
  const quadril = junta(grupo, 'Quadril', 0, 1.04, 0);
  esfera(quadril, .31, mats.calca, 0, 0, 0, 1.12, .74, .84);
  esfera(quadril, .3, mats.escuro, 0, .1, 0, 1.08, .42, .86); // cinto
  const coluna = junta(quadril, 'Coluna', 0, .12, 0);
  const perfilTronco = [
    [.01,-.08],[.27,-.06],[.31,.06],[.30,.28],[.285,.52],[.30,.74],[.335,.9],[.30,1.0],[.16,1.06],[.01,1.07]
  ].map(([x,y]) => new THREE.Vector2(x,y));
  const tronco = peca(coluna, new THREE.LatheGeometry(perfilTronco, 48), mats.roupa);
  tronco.scale.set(1.08, 1, .78);
  const gola = peca(coluna, new THREE.TorusGeometry(.155, .028, 14, 40), mats.roupa, 0, 1.03, .01);
  gola.rotation.x = Math.PI / 2.15; gola.scale.set(1, .82, 1);
  const peito = junta(coluna, 'Peito', 0, .62, 0);
  if (cfg.estilo !== 'professor') {
    esfera(peito, .21, mats.detalhe, 0, .12, .24, 1.12, 1.12, .4);
    esfera(peito, .29, mats.calca, 0, .12, -.34, .92, 1.16, .55);
  }
  if (cfg.estilo === 'neon') {
    for (const [x, y, rz] of [[-.13, .34, .65], [.13, .34, -.65], [-.13, .02, -.65], [.13, .02, .65]]) {
      const linha = capsula(peito, .3, .018, mats.brilho, x, y, .345); linha.rotation.z = rz;
    }
    const cintura = peca(peito, new THREE.TorusGeometry(.345, .018, 12, 48), mats.brilho, 0, -.08, 0);
    cintura.rotation.x = Math.PI / 2; cintura.scale.set(1.1, 1, .84);
  }
  const pescoco = junta(peito, 'Pescoco', 0, .42, 0);
  capsula(pescoco, .12, .09, mats.pele, 0, .04, 0);
  const cabeca = junta(pescoco, 'Cabeca', 0, .16, 0);
  esfera(cabeca, .315, mats.pele, 0, .18, 0, .94, 1.1, .98);
  esfera(cabeca, .042, mats.escuro, -.105, .23, .285, .82, 1.45, .45);
  esfera(cabeca, .042, mats.escuro, .105, .23, .285, .82, 1.45, .45);
  esfera(cabeca, .06, mats.pele, 0, .12, .305, .8, .95, .75);
  esfera(cabeca, .075, material(0xc98a7a, .6), 0, .005, .27, 1.25, .42, .45);
  esfera(cabeca, .085, mats.pele, -.305, .16, 0, .42, .85, .68);
  esfera(cabeca, .085, mats.pele, .305, .16, 0, .42, .85, .68);
  if (cfg.estilo === 'professor') {
    esfera(cabeca, .335, mats.cabelo, 0, .29, -.055, .99, .92, 1.0);
    esfera(cabeca, .30, mats.pele, 0, .17, .045, .93, 1.05, .94);
    esfera(cabeca, .042, mats.escuro, -.105, .24, .31, .82, 1.45, .45);
    esfera(cabeca, .042, mats.escuro, .105, .24, .31, .82, 1.45, .45);
    esfera(cabeca, .06, mats.pele, 0, .13, .33, .8, .95, .75);
    esfera(cabeca, .29, mats.barba, 0, -.055, .075, .96, .78, .9);
    esfera(cabeca, .24, mats.pele, 0, .075, .14, .92, .82, .82);
    esfera(cabeca, .075, material(0xc98a7a, .6), 0, .015, .315, 1.25, .42, .45);
    esfera(cabeca, .09, mats.pele, -.315, .16, 0, .42, .88, .7);
    esfera(cabeca, .09, mats.pele, .315, .16, 0, .42, .88, .7);
  }
  if (cfg.estilo === 'soldado' || cfg.estilo === 'explorador') {
    esfera(cabeca, .328, mats.roupa, 0, .31, -.015, 1, .74, 1);
    esfera(cabeca, .345, mats.roupa, 0, .25, .12, 1.08, .18, 1.02);
  } else if (cfg.estilo === 'robo') {
    esfera(cabeca, .335, mats.detalhe, 0, .25, 0, 1, .84, 1);
    esfera(cabeca, .24, mats.escuro, 0, .2, .19, 1.05, .48, .55);
    esfera(cabeca, .035, mats.brilho, -.09, .21, .34);
    esfera(cabeca, .035, mats.brilho, .09, .21, .34);
    peca(cabeca, new THREE.CylinderGeometry(.015, .015, .42, 10), mats.escuro, .2, .62, 0);
    esfera(cabeca, .055, mats.brilho, .2, .85, 0);
  } else if (cfg.estilo === 'neon') {
    esfera(cabeca, .328, mats.roupa, 0, .2, -.01, .98, 1.1, 1);
    esfera(cabeca, .25, mats.escuro, 0, .2, .17, 1.02, .62, .58);
    const anel = peca(cabeca, new THREE.TorusGeometry(.29, .018, 12, 48), mats.brilho, 0, .2, .08);
    anel.rotation.x = Math.PI / 2.25;
    for (const lado of [-1, 1]) {
      const faixa = capsula(cabeca, .34, .016, mats.brilho, lado * .24, .28, .16);
      faixa.rotation.z = lado * .18;
    }
  } else { // heroi
    esfera(cabeca, .32, mats.detalhe, 0, .34, -.03, 1, .58, 1);
    esfera(cabeca, .16, mats.detalhe, 0, .2, -.3, .75, 1.35, .35);
  }
  function braco(lado) {
    const ombro = junta(peito, lado < 0 ? 'OmbroEsquerdo' : 'OmbroDireito', lado * .43, .36, 0);
    esfera(ombro, .145, mats.roupa);
    membro(ombro, .34, .105, .082, mats.roupa, lado * .035, -.24, 0);
    if (cfg.estilo === 'neon') capsula(ombro, .3, .016, mats.brilho, lado * .135, -.24, .07);
    const cotovelo = junta(ombro, lado < 0 ? 'CotoveloEsquerdo' : 'CotoveloDireito', lado * .07, -.5, 0);
    esfera(cotovelo, .108, mats.roupa);
    membro(cotovelo, .34, .072, .052, cfg.estilo === 'neon' ? mats.roupa : mats.pele, 0, -.22, 0);
    if (cfg.estilo === 'neon') capsula(cotovelo, .28, .015, mats.brilho, lado * .09, -.2, .06);
    const pulso = junta(cotovelo, lado < 0 ? 'PulsoEsquerdo' : 'PulsoDireito', 0, -.47, 0);
    const maoMat = cfg.estilo === 'neon' ? mats.escuro : mats.pele;
    esfera(pulso, .105, maoMat, 0, -.075, .01, .92, 1.28, .42);
    for (let dedo = 0; dedo < 4; dedo++) {
      const comprimentoDedo = [.15, .185, .175, .14][dedo];
      const f = capsula(pulso, comprimentoDedo, .021, maoMat,
        (dedo - 1.5) * .047, -.19 - comprimentoDedo / 2, .015);
      f.rotation.z = (dedo - 1.5) * .07;
    }
    const polegar = capsula(pulso, .13, .024, maoMat, -lado * .095, -.13, .03);
    polegar.rotation.z = lado * .75;
    return { ombro, cotovelo, pulso };
  }
  function perna(lado) {
    const quadrilPerna = junta(quadril, lado < 0 ? 'QuadrilEsquerdo' : 'QuadrilDireito', lado * .19, -.08, 0);
    membro(quadrilPerna, .42, .132, .098, mats.calca, 0, -.27, 0);
    if (cfg.estilo === 'neon') capsula(quadrilPerna, .36, .016, mats.brilho, lado * .125, -.25, .08);
    const joelho = junta(quadrilPerna, lado < 0 ? 'JoelhoEsquerdo' : 'JoelhoDireito', 0, -.52, 0);
    esfera(joelho, .132, mats.calca, 0, 0, .035);
    membro(joelho, .38, .092, .062, mats.calca, 0, -.25, 0);
    if (cfg.estilo === 'neon') capsula(joelho, .32, .016, mats.brilho, lado * .105, -.23, .07);
    const tornozelo = junta(joelho, lado < 0 ? 'TornozeloEsquerdo' : 'TornozeloDireito', 0, -.47, .015);
    esfera(tornozelo, .15, cfg.estilo === 'professor' ? mats.sapato : mats.bota, 0, -.045, .1, .9, .56, 1.62);
    esfera(tornozelo, .158, mats.escuro, 0, -.125, .1, .98, .3, 1.68);
    return { quadril: quadrilPerna, joelho, tornozelo };
  }
  const ossos = {
    quadril, coluna, peito, pescoco, cabeca,
    bracoE: braco(-1), bracoD: braco(1), pernaE: perna(-1), pernaD: perna(1)
  };
  grupo.scale.set(cfg.forca, cfg.altura, cfg.forca);
  cabeca.scale.setScalar(cfg.cabeca);
  const personagem = { grupo, ossos, config: cfg, materiais: mats };
  personagem.animador = criarAnimador(personagem);
  personagem.mostrarMalha = function (mostrar) {
    Object.values(mats).forEach(m => { if ('wireframe' in m) m.wireframe = !!mostrar; });
  };
  personagem.mostrarEsqueleto = function (mostrar, raioX) {
    grupo.traverse(o => {
      if (o.isMesh && o.material && o.material.transparent !== undefined) {
        o.material.transparent = !!raioX;
        o.material.opacity = raioX ? .26 : 1;
        o.material.depthWrite = !raioX;
      }
    });
    if (mostrar) desenharOssos(personagem); else if (personagem.linhasOssos) personagem.linhasOssos.visible = false;
  };
  return personagem;
}
function desenharOssos(personagem) {
  const o = personagem.ossos;
  const pares = [
    [o.quadril, o.coluna], [o.coluna, o.peito], [o.peito, o.pescoco], [o.pescoco, o.cabeca],
    [o.peito, o.bracoE.ombro], [o.bracoE.ombro, o.bracoE.cotovelo], [o.bracoE.cotovelo, o.bracoE.pulso],
    [o.peito, o.bracoD.ombro], [o.bracoD.ombro, o.bracoD.cotovelo], [o.bracoD.cotovelo, o.bracoD.pulso],
    [o.quadril, o.pernaE.quadril], [o.pernaE.quadril, o.pernaE.joelho], [o.pernaE.joelho, o.pernaE.tornozelo],
    [o.quadril, o.pernaD.quadril], [o.pernaD.quadril, o.pernaD.joelho], [o.pernaD.joelho, o.pernaD.tornozelo]
  ];
  if (!personagem.linhasOssos) {
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(pares.length * 6), 3));
    const linhas = new THREE.LineSegments(geo,
      new THREE.LineBasicMaterial({ color: 0xff2e63, depthTest: false }));
    linhas.renderOrder = 10;
    personagem.linhasOssos = linhas;
    personagem.grupo.add(linhas);
  }
  personagem.grupo.updateMatrixWorld(true);
  const inversa = new THREE.Matrix4().copy(personagem.grupo.matrixWorld).invert();
  const pos = personagem.linhasOssos.geometry.attributes.position;
  const v = new THREE.Vector3();
  pares.forEach(([a, b], i) => {
    a.getWorldPosition(v).applyMatrix4(inversa); pos.setXYZ(i * 2, v.x, v.y, v.z);
    b.getWorldPosition(v).applyMatrix4(inversa); pos.setXYZ(i * 2 + 1, v.x, v.y, v.z);
  });
  pos.needsUpdate = true;
  personagem.linhasOssos.visible = true;
}

/* ---------- Animação procedural que obedece aos controles ---------- */
function criarAnimador(personagem) {
  const o = personagem.ossos;
  let fase = Math.random() * 6, tempo = 0, pouso = 0, estavaNoChao = true;
  return {
    atualizar: function (dt, estado) {
      estado = estado || {};
      const velocidade = estado.velocidade || 0;
      const acao = estado.acao || (velocidade > 4.2 ? 'correr' : velocidade > .15 ? 'andar' : 'parado');
      const noChao = estado.noChao !== false;
      const velocidadeVertical = estado.velocidadeVertical || 0;
      tempo += dt;
      if (!estavaNoChao && noChao) pouso = 1;
      estavaNoChao = noChao;
      pouso = Math.max(0, pouso - dt * 5);
      const movendo = noChao && velocidade > .15 && acao !== 'mirar';
      const passo = velocidade > 4.2 ? 2.55 : 1.75;
      fase += dt * (movendo ? velocidade * passo : 1);
      const balanco = movendo ? Math.sin(fase) : 0;
      const balanco2 = movendo ? Math.sin(fase + Math.PI) : 0;
      const esforco = Math.min(1, velocidade / 6.4);
      const sobeDesce = movendo ? Math.abs(Math.cos(fase)) * (.035 + esforco * .075)
        : Math.sin(tempo * 1.7) * .012;
      o.quadril.position.y = 1.04 + sobeDesce - pouso * .14;
      o.quadril.rotation.z = movendo ? Math.sin(fase) * .045 : Math.sin(tempo * 1.3) * .012;
      o.quadril.rotation.x = movendo ? esforco * .13 : 0;
      o.coluna.rotation.x = movendo ? esforco * .12 : Math.sin(tempo * 1.7) * .018;
      o.coluna.rotation.y = movendo ? balanco * .09 : 0;
      o.peito.rotation.y = movendo ? -balanco * .11 : Math.sin(tempo * .9) * .025;
      o.peito.rotation.x = movendo ? esforco * .06 : 0;
      o.pescoco.rotation.x = movendo ? -esforco * .08 : 0;
      o.cabeca.rotation.y = movendo ? balanco * .045 : Math.sin(tempo * .65) * .08;
      o.cabeca.rotation.x = movendo ? Math.cos(fase * 2) * .025 : Math.sin(tempo * 1.1) * .025;
      o.pernaE.quadril.rotation.x = movendo ? balanco * (.58 + esforco * .35) : 0;
      o.pernaD.quadril.rotation.x = movendo ? balanco2 * (.58 + esforco * .35) : 0;
      o.pernaE.joelho.rotation.x = movendo ? Math.max(0, -Math.cos(fase)) * (.75 + esforco * .65) + .08 : 0;
      o.pernaD.joelho.rotation.x = movendo ? Math.max(0, Math.cos(fase)) * (.75 + esforco * .65) + .08 : 0;
      o.pernaE.tornozelo.rotation.x = movendo ? Math.sin(fase - .7) * .38 : 0;
      o.pernaD.tornozelo.rotation.x = movendo ? Math.sin(fase + Math.PI - .7) * .38 : 0;
      o.bracoE.ombro.rotation.x = movendo ? balanco2 * (.5 + esforco * .42) : Math.sin(tempo * 1.7) * .035;
      o.bracoD.ombro.rotation.x = movendo ? balanco * (.5 + esforco * .42) : -Math.sin(tempo * 1.7) * .035;
      o.bracoE.ombro.rotation.z = .1 + (movendo ? esforco * .08 : 0);
      o.bracoD.ombro.rotation.z = -.1 - (movendo ? esforco * .08 : 0);
      o.bracoE.cotovelo.rotation.x = movendo ? -.35 - esforco * .55 + Math.max(0, balanco) * .25 : -.12;
      o.bracoD.cotovelo.rotation.x = movendo ? -.35 - esforco * .55 + Math.max(0, balanco2) * .25 : -.12;
      o.bracoE.pulso.rotation.x = movendo ? balanco * .18 : 0;
      o.bracoD.pulso.rotation.x = movendo ? balanco2 * .18 : 0;
      if (!noChao) {
        const subindo = velocidadeVertical > 0;
        o.pernaE.quadril.rotation.x = subindo ? -.65 : -.25;
        o.pernaD.quadril.rotation.x = subindo ? .35 : .15;
        o.pernaE.joelho.rotation.x = subindo ? 1.05 : .45;
        o.pernaD.joelho.rotation.x = subindo ? .55 : .8;
        o.bracoE.ombro.rotation.z = 2.45; o.bracoD.ombro.rotation.z = -2.45;
        o.bracoE.cotovelo.rotation.x = -.25; o.bracoD.cotovelo.rotation.x = -.25;
        o.coluna.rotation.x = subindo ? -.08 : .16;
      }
      if (acao === 'mirar' && noChao) {
        o.bracoD.ombro.rotation.x = -1.48; o.bracoD.ombro.rotation.z = -.08; o.bracoD.cotovelo.rotation.x = -.08;
        o.bracoE.ombro.rotation.x = -1.25; o.bracoE.ombro.rotation.z = .38; o.bracoE.cotovelo.rotation.x = -.72;
        o.peito.rotation.y = -.18; o.cabeca.rotation.y = .18;
      }
      if (acao === 'acenar' && noChao) {
        o.bracoD.ombro.rotation.z = -2.75; o.bracoD.ombro.rotation.x = 0;
        o.bracoD.cotovelo.rotation.x = -.25 + Math.sin(tempo * 9) * .55;
      }
      if (acao === 'dancar' && noChao) {
        const ritmo = Math.sin(tempo * 6);
        o.quadril.position.y += Math.abs(Math.cos(tempo * 6)) * .09;
        o.quadril.rotation.z = ritmo * .13; o.peito.rotation.y = ritmo * .32;
        o.bracoE.ombro.rotation.z = 2.35 + ritmo * .35;
        o.bracoD.ombro.rotation.z = -2.35 + ritmo * .35;
        o.bracoE.cotovelo.rotation.x = -.5 + Math.cos(tempo * 6) * .4;
        o.bracoD.cotovelo.rotation.x = -.5 - Math.cos(tempo * 6) * .4;
        o.pernaE.quadril.rotation.x = ritmo * .38; o.pernaD.quadril.rotation.x = -ritmo * .38;
        o.pernaE.joelho.rotation.x = Math.max(0, ritmo) * .7;
        o.pernaD.joelho.rotation.x = Math.max(0, -ritmo) * .7;
      }
      personagem.grupo.scale.y = personagem.config.altura * (1 - pouso * .13);
    }
  };
}

/* ---------- Análise de imagem: silhueta, paleta e objeto ---------- */
function analisarImagem(fonte, largura, altura) {
  const canvas = document.createElement('canvas');
  canvas.width = largura; canvas.height = altura;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(fonte, 0, 0, largura, altura);
  const dados = ctx.getImageData(0, 0, largura, altura).data;
  const cantos = [[2, 2], [largura - 3, 2], [2, altura - 3], [largura - 3, altura - 3]];
  const fundo = [0, 0, 0];
  for (const [x, y] of cantos) {
    const i = (y * largura + x) * 4;
    fundo[0] += dados[i] / 4; fundo[1] += dados[i + 1] / 4; fundo[2] += dados[i + 2] / 4;
  }
  let mascara = new Uint8Array(largura * altura);
  for (let y = 0; y < altura; y++) for (let x = 0; x < largura; x++) {
    const i = (y * largura + x) * 4;
    const distancia = Math.hypot(dados[i] - fundo[0], dados[i + 1] - fundo[1], dados[i + 2] - fundo[2]);
    const pele = dados[i] > 95 && dados[i + 1] > 38 && dados[i + 2] > 18 &&
      dados[i] > dados[i + 1] + 18 && dados[i + 1] > dados[i + 2] + 8;
    mascara[y * largura + x] = dados[i + 3] > 35 && distancia > 42 && !pele ? 1 : 0;
  }
  // limpa ruído e mantém o maior pedaço conectado
  const limpa = new Uint8Array(largura * altura);
  for (let y = 0; y < altura; y++) for (let x = 0; x < largura; x++) {
    let vizinhos = 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < largura && ny < altura && mascara[ny * largura + nx]) vizinhos++;
    }
    limpa[y * largura + x] = vizinhos >= 5 ? 1 : 0;
  }
  mascara = limpa;
  const visto = new Uint8Array(largura * altura);
  let maior = [];
  for (let inicio = 0; inicio < largura * altura; inicio++) {
    if (!mascara[inicio] || visto[inicio]) continue;
    const pilha = [inicio], pedaco = []; visto[inicio] = 1;
    while (pilha.length) {
      const atual = pilha.pop(); pedaco.push(atual);
      const cx = atual % largura, cy = Math.floor(atual / largura);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = cx + dx, ny = cy + dy;
        if (nx < 0 || ny < 0 || nx >= largura || ny >= altura) continue;
        const proximo = ny * largura + nx;
        if (mascara[proximo] && !visto[proximo]) { visto[proximo] = 1; pilha.push(proximo); }
      }
    }
    if (pedaco.length > maior.length) maior = pedaco;
  }
  const objeto = new Uint8Array(largura * altura);
  let minX = largura, maxX = 0, minY = altura, maxY = 0;
  for (const indice of maior) {
    objeto[indice] = 1;
    const x = indice % largura, y = Math.floor(indice / largura);
    minX = Math.min(minX, x); maxX = Math.max(maxX, x);
    minY = Math.min(minY, y); maxY = Math.max(maxY, y);
  }
  return { dados, mascara: objeto, largura, altura, limites: { minX, maxX, minY, maxY }, total: maior.length };
}
function paletaDaImagem(analise) {
  const { dados, mascara, largura, limites } = analise;
  const grupos = new Map();
  let pele = [0, 0, 0], peleTotal = 0;
  for (let y = limites.minY; y <= limites.maxY; y++)
    for (let x = limites.minX; x <= limites.maxX; x++) {
      if (!mascara[y * largura + x]) continue;
      const i = (y * largura + x) * 4, r = dados[i], g = dados[i + 1], b = dados[i + 2];
      const chave = [r >> 5, g >> 5, b >> 5].join(',');
      const grupo = grupos.get(chave) || { total: 0, r: 0, g: 0, b: 0 };
      grupo.total++; grupo.r += r; grupo.g += g; grupo.b += b; grupos.set(chave, grupo);
      if (r > 95 && g > 38 && b > 18 && r > g + 18 && g > b + 8) {
        pele[0] += r; pele[1] += g; pele[2] += b; peleTotal++;
      }
    }
  const cores = [...grupos.values()]
    .map(c => ({ total: c.total, r: c.r / c.total, g: c.g / c.total, b: c.b / c.total }))
    .sort((a, b) => b.total - a.total);
  const roupa = cores[0] || { r: 40, g: 40, b: 40 };
  const detalhe = [...cores].sort((a, b) =>
    (Math.max(b.r, b.g, b.b) - Math.min(b.r, b.g, b.b)) * Math.sqrt(b.total) -
    (Math.max(a.r, a.g, a.b) - Math.min(a.r, a.g, a.b)) * Math.sqrt(a.total))[0] || roupa;
  const hex = c => (Math.round(c.r) << 16) | (Math.round(c.g) << 8) | Math.round(c.b);
  const brilhoRoupa = (roupa.r + roupa.g + roupa.b) / 3;
  const saturacao = Math.max(detalhe.r, detalhe.g, detalhe.b) - Math.min(detalhe.r, detalhe.g, detalhe.b);
  return {
    estilo: brilhoRoupa < 85 && saturacao > 70 ? 'neon' : 'heroi',
    roupa: hex(roupa), calca: hex(roupa), detalhe: hex(detalhe),
    pele: peleTotal > 20 ? hex({ r: pele[0] / peleTotal, g: pele[1] / peleTotal, b: pele[2] / peleTotal }) : PADRAO.pele
  };
}
function imagemParaPersonagem(imagem) {
  const detalhe = 96;
  const escala = Math.min(detalhe / imagem.naturalWidth, detalhe / imagem.naturalHeight);
  const largura = Math.max(8, Math.round(imagem.naturalWidth * escala));
  const altura = Math.max(8, Math.round(imagem.naturalHeight * escala));
  const analise = analisarImagem(imagem, largura, altura);
  if (analise.total < 20) return null;
  return criarPersonagem(paletaDaImagem(analise));
}
function imagemParaVoxels(imagem, profundidade, detalhe) {
  profundidade = profundidade == null ? .45 : profundidade;
  detalhe = detalhe || 72;
  const escala = Math.min(detalhe / imagem.naturalWidth, detalhe / imagem.naturalHeight);
  const largura = Math.max(8, Math.round(imagem.naturalWidth * escala));
  const altura = Math.max(8, Math.round(imagem.naturalHeight * escala));
  const analise = analisarImagem(imagem, largura, altura);
  const { minX, maxX, minY, maxY } = analise.limites;
  const tamanho = 3.4 / Math.max(maxX - minX + 1, maxY - minY + 1);
  const voxels = [];
  for (let y = minY; y <= maxY; y++) {
    let primeiro = -1, ultimo = -1;
    for (let x = minX; x <= maxX; x++)
      if (analise.mascara[y * largura + x]) { if (primeiro < 0) primeiro = x; ultimo = x; }
    for (let x = minX; x <= maxX; x++) {
      if (!analise.mascara[y * largura + x] && !(x > primeiro && x < ultimo)) continue;
      const i = (y * largura + x) * 4;
      const brilho = (analise.dados[i] + analise.dados[i + 1] + analise.dados[i + 2]) / 765;
      const camadas = Math.max(5, Math.round((.65 + brilho) * profundidade * 16));
      for (let z = 0; z < camadas; z++) voxels.push({
        x: (x - (minX + maxX) / 2) * tamanho, y: (maxY - y + .5) * tamanho,
        z: (z - camadas / 2) * tamanho,
        r: analise.dados[i], g: analise.dados[i + 1], b: analise.dados[i + 2]
      });
    }
  }
  return { voxels, tamanho };
}

/* ---------- Escaner 360°: cruza silhuetas e reconstrói o volume ---------- */
function capturarQuadro(fonte, angulo) {
  let origem = fonte;
  const larguraFonte = fonte.videoWidth || fonte.naturalWidth || fonte.width;
  const alturaFonte = fonte.videoHeight || fonte.naturalHeight || fonte.height;
  if (larguraFonte > alturaFonte * 1.15) { // vídeo deitado: objeto fica em pé
    const girado = document.createElement('canvas');
    girado.width = 96; girado.height = 96;
    const ctx = girado.getContext('2d');
    ctx.translate(48, 48); ctx.rotate(Math.PI / 2);
    ctx.drawImage(fonte, -48, -48, 96, 96);
    origem = girado;
  }
  const analise = analisarImagem(origem, 96, 96);
  analise.angulo = angulo;
  return analise.total >= 80 ? analise : null;
}
function reconstruirVolume(quadros) {
  if (!quadros || quadros.length < 6) return null;
  const proporcoes = quadros
    .map(q => (q.limites.maxX - q.limites.minX + 1) / Math.max(1, q.limites.maxY - q.limites.minY + 1))
    .sort((a, b) => a - b);
  const proporcao = proporcoes[Math.floor(proporcoes.length / 2)] || .5;
  const raio = Math.max(.28, Math.min(1.55, 3.1 * proporcao / 2));
  const resolucao = 44, voxels = [];
  for (let ix = 0; ix < resolucao; ix++)
    for (let iy = 0; iy < resolucao; iy++)
      for (let iz = 0; iz < resolucao; iz++) {
        const x = ix / (resolucao - 1) * 2 - 1;
        const y = iy / (resolucao - 1);
        const z = iz / (resolucao - 1) * 2 - 1;
        if (x * x + z * z > 1) continue;
        let dentro = true, r = 0, g = 0, b = 0, vistos = 0;
        for (const quadro of quadros) {
          const u = x * Math.cos(quadro.angulo) - z * Math.sin(quadro.angulo);
          const centroX = (quadro.limites.minX + quadro.limites.maxX) / 2;
          const metade = (quadro.limites.maxX - quadro.limites.minX) / 2;
          const px = Math.round(centroX + u * metade);
          const py = Math.round(quadro.limites.minY + (1 - y) * (quadro.limites.maxY - quadro.limites.minY));
          if (px < 0 || px >= quadro.largura || py < 0 || py >= quadro.altura ||
              !quadro.mascara[py * quadro.largura + px]) { dentro = false; break; }
          const i = (py * quadro.largura + px) * 4;
          r += quadro.dados[i]; g += quadro.dados[i + 1]; b += quadro.dados[i + 2]; vistos++;
        }
        if (dentro && vistos) voxels.push({
          x: x * raio, y: y * 3.1 + .08, z: z * raio,
          r: r / vistos, g: g / vistos, b: b / vistos
        });
      }
  if (!voxels.length) return null;
  const ocupados = new Set(voxels.map(v => [v.x, v.y, v.z].map(n => n.toFixed(3)).join(',')));
  const passoX = 2 * raio / (resolucao - 1), passoY = 3.1 / (resolucao - 1);
  const solidos = voxels.filter(v => {
    let vizinhos = 0;
    for (const [dx, dy, dz] of [[passoX, 0, 0], [-passoX, 0, 0], [0, passoY, 0],
        [0, -passoY, 0], [0, 0, passoX], [0, 0, -passoX]])
      if (ocupados.has([v.x + dx, v.y + dy, v.z + dz].map(n => n.toFixed(3)).join(','))) vizinhos++;
    return vizinhos >= 2;
  });
  return { voxels: solidos.length ? solidos : voxels, tamanho: 3.1 / resolucao };
}
function voxelsParaObjeto(modelo) {
  const grupo = new THREE.Group();
  const geometria = new THREE.BoxGeometry(modelo.tamanho, modelo.tamanho, modelo.tamanho);
  const mat = new THREE.MeshStandardMaterial({ roughness: .6, metalness: .04, emissive: 0x181818 });
  const instancias = new THREE.InstancedMesh(geometria, mat, modelo.voxels.length);
  const matriz = new THREE.Matrix4(), cor = new THREE.Color();
  modelo.voxels.forEach((voxel, indice) => {
    matriz.makeTranslation(voxel.x, voxel.y, voxel.z);
    instancias.setMatrixAt(indice, matriz);
    instancias.setColorAt(indice, cor.setRGB(voxel.r / 255, voxel.g / 255, voxel.b / 255));
  });
  if (instancias.instanceColor) instancias.instanceColor.needsUpdate = true;
  instancias.castShadow = true; instancias.receiveShadow = true;
  grupo.add(instancias);
  grupo.userData.modelo = modelo;
  return grupo;
}
function exportarSTL(modelo) {
  const metade = modelo.tamanho / 2;
  const faces = [
    [[-1, 0, 0], [0, -1, -1], [0, 1, -1], [0, 1, 1], [0, -1, 1]],
    [[1, 0, 0], [0, -1, 1], [0, 1, 1], [0, 1, -1], [0, -1, -1]],
    [[0, -1, 0], [-1, 0, 1], [1, 0, 1], [1, 0, -1], [-1, 0, -1]],
    [[0, 1, 0], [-1, 0, -1], [1, 0, -1], [1, 0, 1], [-1, 0, 1]],
    [[0, 0, -1], [-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0]],
    [[0, 0, 1], [-1, 1, 0], [1, 1, 0], [1, -1, 0], [-1, -1, 0]]
  ];
  let stl = 'solid oficina3d\n';
  for (const voxel of modelo.voxels)
    for (const [normal, a, b, c, d] of faces) {
      const ponto = p => [voxel.x + p[0] * metade, voxel.y + p[1] * metade, voxel.z + p[2] * metade]
        .map(v => v.toFixed(4)).join(' ');
      stl += ' facet normal ' + normal.join(' ') + '\n  outer loop\n   vertex ' + ponto(a) +
        '\n   vertex ' + ponto(b) + '\n   vertex ' + ponto(c) + '\n  endloop\n endfacet\n';
      stl += ' facet normal ' + normal.join(' ') + '\n  outer loop\n   vertex ' + ponto(a) +
        '\n   vertex ' + ponto(c) + '\n   vertex ' + ponto(d) + '\n  endloop\n endfacet\n';
    }
  return stl + 'endsolid oficina3d\n';
}
/* Renderização de qualidade: mesma receita em todos os projetos */
function prepararRenderizador(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  renderer.setPixelRatio(Math.min(global.devicePixelRatio || 1, 2.5));
  renderer.setSize(global.innerWidth, global.innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  if (THREE.SRGBEncoding !== undefined) renderer.outputEncoding = THREE.SRGBEncoding;
  if (renderer.outputColorSpace !== undefined && THREE.SRGBColorSpace !== undefined)
    renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  return renderer;
}
function iluminarCena(cena, alvo) {
  cena.add(new THREE.HemisphereLight(0xdff2ff, 0x5d7a52, 1.05));
  const sol = new THREE.DirectionalLight(0xfff2d8, 1.7);
  sol.position.set(7, 13, 6); sol.castShadow = true;
  sol.shadow.mapSize.set(4096, 4096);
  sol.shadow.camera.left = -16; sol.shadow.camera.right = 16;
  sol.shadow.camera.top = 16; sol.shadow.camera.bottom = -16;
  sol.shadow.bias = -0.0004;
  if (alvo) sol.target = alvo;
  cena.add(sol);
  const contorno = new THREE.DirectionalLight(0x8fd4ff, .6);
  contorno.position.set(-8, 6, -9); cena.add(contorno);
  return sol;
}

global.Oficina3D = {
  versao: '3.0.0', PADRAO,
  criarPersonagem, analisarImagem, paletaDaImagem, imagemParaPersonagem,
  imagemParaVoxels, capturarQuadro, reconstruirVolume, voxelsParaObjeto,
  exportarSTL, prepararRenderizador, iluminarCena
};
})(typeof window !== 'undefined' ? window : this);
