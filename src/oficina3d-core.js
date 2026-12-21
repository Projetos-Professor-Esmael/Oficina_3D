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
  cabelo: 0xa97c46, barba: 0x7a4a2b, sapato: 0xb98a4e, variacao: 0, saia: false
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
  if (cfg.saia) {
    const perfilSaia = [[.3,.32],[.38,.05],[.48,-.35],[.52,-.62]]
      .map(([x,y]) => new THREE.Vector2(x,y));
    const saia = peca(quadril, new THREE.LatheGeometry(perfilSaia, 24), mats.calca, 0, .05, 0);
    saia.scale.set(1.08, 1, .85);
  }
  const coluna = junta(quadril, 'Coluna', 0, .12, 0);
  const perfilTronco = [
    [.01,-.08],[.27,-.06],[.31,.06],[.30,.28],[.285,.52],[.30,.74],[.335,.9],[.30,1.0],[.16,1.06],[.01,1.07]
  ].map(([x,y]) => new THREE.Vector2(x,y));
  const tronco = peca(coluna, new THREE.LatheGeometry(perfilTronco, 48), mats.roupa);
  tronco.scale.set(1.08, 1, .78);
  const gola = peca(coluna, new THREE.TorusGeometry(.155, .028, 14, 40), mats.roupa, 0, 1.03, .01);
  gola.rotation.x = Math.PI / 2.15; gola.scale.set(1, .82, 1);
  const peito = junta(coluna, 'Peito', 0, .62, 0);
  if (cfg.estilo === 'heroi' || cfg.estilo === 'rebelde') {
    esfera(coluna, .31, material(cfg.estilo === 'heroi' ? 0x6b7a4a : 0x4a5d3f, .8),
      0, .62, .1, 1.05, 1.15, .72);
    for (let i = 0; i < 3; i++)
      esfera(coluna, .075, material(0x8a6b42, .8), -.14 + i * .14, .48, .3, 1, 1.25, .55);
  }
  if (cfg.estilo === 'prisioneiro') {
    for (const y of [.35, .62, .88]) {
      const corda = peca(coluna, new THREE.TorusGeometry(.32, .04, 10, 32),
        material(0xb08a5e, .95), 0, y, 0);
      corda.rotation.x = Math.PI / 2; corda.scale.set(1.08, .82, 1);
    }
  }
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
  const matOlho = cfg.estilo === 'zumbi'
    ? new THREE.MeshBasicMaterial({ color: 0xff1a1a }) : mats.escuro;
  esfera(cabeca, .042, matOlho, -.105, .23, .285, .82, 1.45, .45);
  esfera(cabeca, .042, matOlho, .105, .23, .285, .82, 1.45, .45);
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
  if (cfg.estilo === 'zumbi') {
    esfera(cabeca, .27, material(0x7d1010, .8), 0, -.04, .1, .95, .72, .9);
    esfera(cabeca, .24, mats.pele, 0, .1, .13, .92, .8, .85);
    const tipoCabelo = cfg.variacao % 5;
    if (tipoCabelo === 0) {
      esfera(cabeca, .33, mats.cabelo, 0, .3, -.05, .98, .9, .98);
      esfera(cabeca, .3, mats.pele, 0, .17, .05, .93, 1.05, .94);
      for (const lado of [-1, 1]) {
        const chiquinha = peca(cabeca, new THREE.ConeGeometry(.13, .42, 10),
          mats.cabelo, lado * .42, .42, 0);
        chiquinha.rotation.z = lado * 1.25;
      }
    } else if (tipoCabelo === 1) {
      esfera(cabeca, .33, mats.cabelo, 0, .32, -.06, .98, .85, .98);
      esfera(cabeca, .3, mats.pele, 0, .16, .05, .93, 1.05, .94);
    } else if (tipoCabelo === 2) {
      esfera(cabeca, .3, mats.cabelo, .04, .46, .02, 1.05, .62, 1.0);
      esfera(cabeca, .28, mats.cabelo, 0, .3, -.1, .95, .8, .95);
      esfera(cabeca, .3, mats.pele, 0, .16, .05, .93, 1.05, .94);
    } else if (tipoCabelo === 3) {
      const moicano = peca(cabeca, new THREE.ConeGeometry(.24, .62, 4), mats.cabelo, 0, .68, -.02);
      moicano.rotation.y = Math.PI / 4; moicano.scale.z = .55;
    } else {
      esfera(cabeca, .33, mats.cabelo, 0, .3, -.07, .98, .9, .98);
      esfera(cabeca, .3, mats.pele, 0, .16, .05, .93, 1.05, .94);
      esfera(cabeca, .14, mats.cabelo, 0, .58, -.18);
    }
    esfera(cabeca, .045, new THREE.MeshBasicMaterial({ color: 0xff1a1a }), -.105, .25, .31, 1, 1, .4);
    esfera(cabeca, .045, new THREE.MeshBasicMaterial({ color: 0xff1a1a }), .105, .25, .31, 1, 1, .4);
  }
  if (cfg.estilo === 'heroi' || cfg.estilo === 'rebelde' || cfg.estilo === 'prisioneiro') {
    if (cfg.estilo === 'heroi') {
      const bandana = peca(cabeca, new THREE.TorusGeometry(.31, .075, 12, 32),
        material(0xc23b2e, .75), 0, .34, 0);
      bandana.rotation.x = Math.PI / 2 - .12;
      esfera(cabeca, .32, mats.cabelo, 0, .36, -.07, .96, .78, .96);
      esfera(cabeca, .3, mats.pele, 0, .16, .05, .93, 1.05, .94);
      for (const lado of [-1, 1]) {
        const ponta = capsula(cabeca, .42, .05, material(0xc23b2e, .75), .3, .12, lado * .16);
        ponta.rotation.z = .5; ponta.rotation.x = lado * .35;
      }
    } else if (cfg.estilo === 'rebelde') {
      esfera(cabeca, .36, material(0x5d7350, .6, .25), 0, .3, -.03, 1, .82, 1);
      esfera(cabeca, .3, mats.pele, 0, .14, .05, .93, 1.02, .94);
      const aba = peca(cabeca, new THREE.TorusGeometry(.34, .045, 10, 32),
        material(0x4a5d3f, .65, .2), 0, .24, 0);
      aba.rotation.x = Math.PI / 2;
      esfera(cabeca, .09, material(0xf2d13c, .5, .4), 0, .34, .3, 1, 1, .45);
    } else {
      esfera(cabeca, .33, material(0xd8d3cc, .9), 0, .3, -.08, .97, .9, .97);
      esfera(cabeca, .3, mats.pele, 0, .16, .05, .93, 1.05, .94);
      esfera(cabeca, .27, material(0xd8d3cc, .95), 0, -.22, .12, .9, 1.25, .82);
      esfera(cabeca, .22, mats.pele, 0, .08, .16, .9, .85, .8);
    }
    esfera(cabeca, .042, mats.escuro, -.105, .24, .31, .82, 1.45, .45);
    esfera(cabeca, .042, mats.escuro, .105, .24, .31, .82, 1.45, .45);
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
    const maoMat = cfg.estilo === 'neon' ? mats.escuro :
      cfg.estilo === 'zumbi' ? material(0xa31212, .8) : mats.pele;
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
    membro(joelho, .38, .092, .062, cfg.estilo === 'zumbi' ? mats.pele : mats.calca, 0, -.25, 0);
    if (cfg.estilo === 'neon') capsula(joelho, .32, .016, mats.brilho, lado * .105, -.23, .07);
    const tornozelo = junta(joelho, lado < 0 ? 'TornozeloEsquerdo' : 'TornozeloDireito', 0, -.47, .015);
    esfera(tornozelo, .15, (cfg.estilo === 'professor' || cfg.estilo === 'zumbi') ? mats.sapato : mats.bota, 0, -.045, .1, .9, .56, 1.62);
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
  let acaoManual = null, acaoManualAte = 0;
  return {
    /* Ação momentânea (ex.: mirar ao atirar): vale por `duracao` segundos
       e depois o animador volta a obedecer à velocidade/estado. */
    definirAcao: function (acao, duracao) {
      acaoManual = acao || null;
      acaoManualAte = tempo + (duracao > 0 ? duracao : .45);
    },
    atualizar: function (dt, estado) {
      estado = estado || {};
      const velocidade = estado.velocidade || 0;
      tempo += dt;
      if (acaoManual && tempo > acaoManualAte) acaoManual = null;
      const acao = estado.acao || acaoManual ||
        (velocidade > 4.2 ? 'correr' : velocidade > .15 ? 'andar' : 'parado');
      const noChao = estado.noChao !== false;
      const velocidadeVertical = estado.velocidadeVertical || 0;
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
      if (acao === 'agachar' && noChao) {
        o.quadril.position.y = .58;
        o.pernaE.quadril.rotation.x = -1.85; o.pernaD.quadril.rotation.x = -1.55;
        o.pernaE.joelho.rotation.x = 2.15; o.pernaD.joelho.rotation.x = 1.95;
        o.coluna.rotation.x = .42;
        o.bracoD.ombro.rotation.x = -1.35; o.bracoD.cotovelo.rotation.x = -.25;
        o.bracoE.ombro.rotation.x = -1.1; o.bracoE.cotovelo.rotation.x = -.8;
      }
      if (acao === 'mirarCima' && noChao) {
        o.bracoD.ombro.rotation.x = -2.85; o.bracoD.cotovelo.rotation.x = -.12;
        o.bracoE.ombro.rotation.x = -2.5; o.bracoE.cotovelo.rotation.x = -.55;
        o.cabeca.rotation.x = -.5; o.coluna.rotation.x = -.18;
      }
      if (acao === 'faca' && noChao) {
        const golpe = Math.sin(Math.min(1, tempo * 6 % 1) * Math.PI);
        o.bracoD.ombro.rotation.x = -.4 - golpe * 1.5;
        o.bracoD.cotovelo.rotation.x = -.9 + golpe * .8;
        o.coluna.rotation.y = -.35 + golpe * .6;
      }
      if (acao === 'resgatado' && noChao) {
        o.bracoE.ombro.rotation.z = 2.75; o.bracoD.ombro.rotation.z = -2.75;
        o.bracoE.cotovelo.rotation.x = -.3 + Math.sin(tempo * 8) * .4;
        o.bracoD.cotovelo.rotation.x = -.3 - Math.sin(tempo * 8) * .4;
        o.quadril.position.y = 1.04 + Math.abs(Math.sin(tempo * 6)) * .09;
      }
      if (acao === 'amarrado' && noChao) {
        o.quadril.position.y = .62;
        o.pernaE.quadril.rotation.x = -1.7; o.pernaD.quadril.rotation.x = -1.7;
        o.pernaE.joelho.rotation.x = 2.0; o.pernaD.joelho.rotation.x = 2.0;
        o.bracoE.ombro.rotation.x = .55; o.bracoD.ombro.rotation.x = .55;
        o.bracoE.cotovelo.rotation.x = -.5; o.bracoD.cotovelo.rotation.x = -.5;
        o.coluna.rotation.x = .3 + Math.sin(tempo * 2.2) * .06;
        o.cabeca.rotation.x = .3;
      }
      if (acao === 'morte') {
        o.quadril.position.y = .32;
        o.coluna.rotation.x = -1.35; o.peito.rotation.x = -.3;
        o.bracoE.ombro.rotation.z = 1.35; o.bracoD.ombro.rotation.z = -1.35;
        o.pernaE.quadril.rotation.x = -.15; o.pernaD.quadril.rotation.x = .12;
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

/* ---------- Veículo: caminhão basculante detalhado ---------- */
function criarCaminhaoBasculante(opcoes) {
  const cfg = Object.assign({ cabine: 0xe8e6df, cacamba: 0x9aa0a2, chassi: 0x3c414d }, opcoes || {});
  const mats = {
    cabine: material(cfg.cabine, .38, .18), cacamba: material(cfg.cacamba, .55, .35),
    cacambaEscura: material(0x59665f, .6, .3), chassi: material(cfg.chassi, .65, .3),
    escuro: material(0x22262d, .55, .25), pneu: material(0x17191c, .92),
    metal: material(0xb9bec4, .32, .75), cromado: material(0xd7dde2, .16, .9),
    vidro: new THREE.MeshPhysicalMaterial ? new THREE.MeshPhysicalMaterial({
      color: 0xbfe0ea, roughness: .06, metalness: .1, transparent: true, opacity: .72
    }) : material(0xbfe0ea, .12, .4),
    farol: new THREE.MeshBasicMaterial({ color: 0xfff3c4 }),
    lanterna: new THREE.MeshBasicMaterial({ color: 0xd92b20 }),
    giroflex: new THREE.MeshBasicMaterial({ color: 0xffb400 }),
    placa: material(0x0d7a4d, .5)
  };
  const grupo = new THREE.Group(); grupo.name = 'CaminhaoBasculante';
  function caixa(pai, w, h, d, mat, x, y, z, rz) {
    const m = peca(pai, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
    if (rz) m.rotation.z = rz;
    return m;
  }
  function cilindro(pai, raio, comprimento, mat, x, y, z, eixo) {
    const m = peca(pai, new THREE.CylinderGeometry(raio, raio, comprimento, 32), mat, x, y, z);
    if (eixo === 'z') m.rotation.x = Math.PI / 2;
    if (eixo === 'x') m.rotation.z = Math.PI / 2;
    return m;
  }
  // chassi e tanques
  caixa(grupo, 6.9, .28, 1.5, mats.chassi, .35, .82, 0);
  caixa(grupo, 6.4, .18, 1.15, mats.escuro, .35, .62, 0);
  cilindro(grupo, .34, 1.15, mats.metal, -.55, .62, .82, 'x');
  caixa(grupo, 1.0, .62, .5, mats.chassi, .75, .62, -.82);
  // cabine
  const cabine = new THREE.Group(); cabine.position.set(-2.55, 0, 0); grupo.add(cabine);
  caixa(cabine, 1.85, 1.55, 2.25, mats.cabine, 0, 1.72, 0);
  caixa(cabine, 1.95, .5, 2.3, mats.cabine, -.02, .82, 0);
  caixa(cabine, 1.7, .16, 2.32, mats.escuro, -.05, 2.56, 0); // quebra-sol
  const parabrisa = caixa(cabine, .08, 1.02, 2.02, mats.vidro, -.94, 2.0, 0);
  parabrisa.rotation.z = -.06;
  caixa(cabine, .06, .1, 2.05, mats.escuro, -.97, 1.46, 0);
  for (const lado of [-1, 1]) {
    caixa(cabine, 1.15, .78, .06, mats.vidro, -.18, 2.02, lado * 1.14);
    caixa(cabine, 1.3, .07, .05, mats.escuro, -.1, 1.6, lado * 1.15);
    caixa(cabine, .34, .07, .06, mats.escuro, .38, 1.48, lado * 1.16); // maçaneta
    // espelhos com braço
    cilindro(cabine, .025, .55, mats.escuro, -.82, 2.25, lado * 1.32, 'z');
    caixa(cabine, .09, .52, .3, mats.escuro, -.82, 2.05, lado * 1.58);
    caixa(cabine, .03, .44, .24, mats.cromado, -.87, 2.05, lado * 1.58);
    caixa(cabine, .09, .3, .26, mats.escuro, -.82, 1.58, lado * 1.55);
    // para-lama dianteiro
    const paralamas = peca(cabine, new THREE.TorusGeometry(.68, .13, 14, 28, Math.PI),
      mats.chassi, .05, .72, lado * 1.02);
    paralamas.rotation.y = Math.PI / 2;
    caixa(cabine, .55, .09, .3, mats.escuro, .35, .48, lado * 1.08); // degrau
  }
  // frente: grade, faróis, para-choque, placa
  caixa(cabine, .1, .42, 1.55, mats.escuro, -.98, 1.08, 0);
  for (let i = 0; i < 7; i++)
    caixa(cabine, .04, .34, .09, mats.metal, -1.04, 1.08, -.66 + i * .22);
  caixa(cabine, .16, .42, 2.34, mats.cabine, -.98, .58, 0);
  for (const lado of [-1, 1]) {
    caixa(cabine, .08, .3, .52, mats.escuro, -1.05, .62, lado * .82);
    esfera(cabine, .1, mats.farol, -1.1, .66, lado * .72, .45, 1, 1);
    esfera(cabine, .1, mats.farol, -1.1, .66, lado * .94, .45, 1, 1);
    esfera(cabine, .07, mats.farol, -1.1, .48, lado * .82, .45, 1, 1);
    const limpador = caixa(cabine, .03, .62, .045, mats.escuro, -1.0, 1.72, lado * .48);
    limpador.rotation.x = lado * .5;
  }
  caixa(cabine, .04, .2, .72, mats.placa, -1.08, .58, 0);
  cilindro(cabine, .17, .3, mats.giroflex, .55, 2.82, 0); // giroflex
  cilindro(cabine, .2, .07, mats.escuro, .55, 2.66, 0);

  // caçamba basculante (gira no eixo traseiro)
  const eixoBasculante = new THREE.Group();
  eixoBasculante.position.set(3.55, 1.28, 0); grupo.add(eixoBasculante);
  const cacamba = new THREE.Group(); cacamba.position.set(-2.55, 0, 0); eixoBasculante.add(cacamba);
  caixa(cacamba, 5.1, .18, 2.3, mats.cacamba, 0, .1, 0); // assoalho
  for (const lado of [-1, 1]) {
    caixa(cacamba, 5.1, 1.5, .12, mats.cacamba, 0, .92, lado * 1.1);
    caixa(cacamba, 5.16, .14, .2, mats.cacambaEscura, 0, 1.7, lado * 1.1);
    for (let i = 0; i < 6; i++) // nervuras laterais
      caixa(cacamba, .34, 1.42, .14, mats.cacambaEscura, -2.15 + i * .86, .9, lado * 1.18);
    // grade de proteção lateral
    cilindro(grupo, .035, 2.4, mats.cromado, .55, .78, lado * 1.18, 'x');
    cilindro(grupo, .035, 2.4, mats.cromado, .55, .48, lado * 1.18, 'x');
    for (const x of [-.55, .55, 1.65])
      cilindro(grupo, .03, .42, mats.cromado, x, .63, lado * 1.18);
  }
  caixa(cacamba, .14, 1.72, 2.3, mats.cacamba, -2.52, 1.0, 0); // parede frontal
  const protecao = caixa(cacamba, 1.35, .14, 2.34, mats.cacamba, -3.05, 1.95, 0);
  protecao.rotation.z = .1; // aba sobre a cabine
  // portas traseiras com quadros e dobradiças
  for (const lado of [-1, 1]) {
    caixa(cacamba, .12, 1.5, 1.08, mats.cacambaEscura, 2.58, .92, lado * .56);
    for (const dy of [.45, 1.25]) for (const dz of [.28, .82])
      caixa(cacamba, .05, .62, .42, mats.cacamba, 2.65, dy, lado * dz);
    for (const dy of [.35, .92, 1.5])
      caixa(cacamba, .1, .16, .12, mats.escuro, 2.66, dy, lado * .06);
  }
  // pistão hidráulico
  const pistaoBase = cilindro(grupo, .11, 1.15, mats.escuro, -1.15, 1.15, 0);
  pistaoBase.rotation.z = .5;
  const pistao = cilindro(grupo, .075, 1.25, mats.cromado, -1.32, 1.85, 0);
  pistao.rotation.z = .5;
  // traseira: para-choque, lanternas, para-barros
  caixa(grupo, .18, .22, 2.2, mats.escuro, 3.78, .48, 0);
  for (const lado of [-1, 1]) {
    caixa(grupo, .14, .34, .55, mats.escuro, 3.68, .82, lado * .82);
    caixa(grupo, .05, .2, .42, mats.lanterna, 3.76, .86, lado * .82);
    esfera(grupo, .07, mats.lanterna, 3.88, .48, lado * .95, .5, 1, 1);
    caixa(grupo, .08, .62, .62, mats.escuro, 3.28, .48, lado * 1.02);
  }
  // rodas com pneu, aro e parafusos
  const rodas = [];
  function roda(x, z, dupla) {
    const conjunto = new THREE.Group(); conjunto.position.set(x, .58, z); grupo.add(conjunto);
    const deslocamentos = dupla ? [-.17, .17] : [0];
    for (const dz of deslocamentos) {
      const pneu = cilindro(conjunto, .58, .3, mats.pneu, 0, 0, dz, 'z');
      for (let i = 0; i < 18; i++) { // sulcos
        const angulo = i / 18 * Math.PI * 2;
        caixa(conjunto, .13, .07, .32, mats.escuro,
          Math.cos(angulo) * .57, Math.sin(angulo) * .57, dz).rotation.z = angulo;
      }
      cilindro(conjunto, .31, .32, mats.metal, 0, 0, dz, 'z');
      cilindro(conjunto, .13, .36, mats.chassi, 0, 0, dz, 'z');
      for (let i = 0; i < 8; i++) {
        const angulo = i / 8 * Math.PI * 2;
        esfera(conjunto, .035, mats.escuro,
          Math.cos(angulo) * .2, Math.sin(angulo) * .2, dz + (z > 0 ? .18 : -.18));
      }
    }
    rodas.push(conjunto);
    return conjunto;
  }
  roda(-2.5, 1.02); roda(-2.5, -1.02);
  roda(1.85, 1.0, true); roda(1.85, -1.0, true);
  roda(3.05, 1.0, true); roda(3.05, -1.0, true);

  return {
    grupo, rodas, eixoBasculante,
    bascular: function (fracao) {
      const angulo = Math.max(0, Math.min(1, fracao)) * .62;
      eixoBasculante.rotation.z = angulo;
      pistao.scale.y = 1 + angulo * .85;
      pistao.position.y = 1.85 + angulo * .42;
    },
    girarRodas: function (distancia) {
      for (const rodaAtual of rodas) rodaAtual.rotation.z -= distancia / .58;
    },
    mostrarMalha: function (mostrar) {
      Object.values(mats).forEach(m => { if ('wireframe' in m) m.wireframe = !!mostrar; });
    }
  };
}


/* ---------- Veículo: moto ---------- */
function criarMoto(opcoes) {
  const cfg = Object.assign({ cor: 0xc23b2e }, opcoes || {});
  const mats = {
    cor: material(cfg.cor, .35, .3), escuro: material(0x22262d, .6, .2),
    pneu: material(0x17191c, .92), metal: material(0xb9bec4, .3, .8),
    banco: material(0x2b2b30, .85), farol: new THREE.MeshBasicMaterial({ color: 0xfff3c4 }),
    lanterna: new THREE.MeshBasicMaterial({ color: 0xd92b20 })
  };
  const grupo = new THREE.Group(); grupo.name = 'Moto';
  const rodas = [];
  function rodaMoto(x) {
    const conjunto = new THREE.Group(); conjunto.position.set(x, .42, 0); grupo.add(conjunto);
    const pneu = peca(conjunto, new THREE.TorusGeometry(.34, .1, 14, 32), mats.pneu);
    pneu.rotation.y = Math.PI / 2;
    const aro = peca(conjunto, new THREE.CylinderGeometry(.2, .2, .07, 24), mats.metal);
    aro.rotation.x = Math.PI / 2;
    for (let i = 0; i < 5; i++) {
      const raio = peca(conjunto, new THREE.BoxGeometry(.05, .62, .04), mats.metal);
      raio.rotation.z = i * Math.PI / 5;
    }
    rodas.push(conjunto);
  }
  rodaMoto(-.78); rodaMoto(.82);
  const tanque = esfera(grupo, .34, mats.cor, -.18, .86, 0, 1.5, .78, .72);
  esfera(grupo, .3, mats.cor, .28, .72, 0, 1.35, .8, .68);
  const banco = esfera(grupo, .3, mats.banco, .42, .92, 0, 1.55, .42, .72);
  const garfo = capsula(grupo, .95, .045, mats.metal, -.68, .78, 0);
  garfo.rotation.z = .42;
  const guidom = capsula(grupo, .72, .035, mats.escuro, -.52, 1.22, 0);
  guidom.rotation.x = Math.PI / 2;
  for (const lado of [-1, 1]) {
    esfera(grupo, .07, mats.escuro, -.52, 1.22, lado * .38);
    const espelho = capsula(grupo, .3, .02, mats.metal, -.52, 1.36, lado * .34);
    espelho.rotation.x = lado * .5;
    esfera(grupo, .09, mats.escuro, -.52, 1.5, lado * .42, .5, 1, 1.25);
    const escapamento = capsula(grupo, .85, .07, mats.metal, .42, .42, lado * .18);
    escapamento.rotation.z = Math.PI / 2 - .12;
  }
  esfera(grupo, .14, mats.farol, -.72, 1.02, 0, .55, 1, 1);
  esfera(grupo, .08, mats.lanterna, .88, .82, 0, .5, .8, 1.1);
  const paralama = peca(grupo, new THREE.TorusGeometry(.46, .06, 10, 24, Math.PI), mats.cor, -.78, .46, 0);
  paralama.rotation.y = Math.PI / 2;
  return {
    grupo, rodas,
    girarRodas: function (distancia) {
      for (const rodaAtual of rodas) rodaAtual.rotation.z -= distancia / .42;
    },
    mostrarMalha: function (mostrar) {
      Object.values(mats).forEach(m => { if ('wireframe' in m) m.wireframe = !!mostrar; });
    }
  };
}

/* ---------- Animais ---------- */
function criarAnimal(tipo) {
  const grupo = new THREE.Group(); grupo.name = 'Animal-' + tipo;
  const partes = { pernas: [], cauda: null, cabeca: null, asas: [] };
  function perna(x, z, comprimento, raio, mat) {
    const pivo = new THREE.Group(); pivo.position.set(x, comprimento, z); grupo.add(pivo);
    capsula(pivo, comprimento, raio, mat, 0, -comprimento / 2, 0);
    partes.pernas.push(pivo);
    return pivo;
  }
  if (tipo === 'cachorro') {
    const pelo = material(0xb07a45, .9), claro = material(0xe8d3ae, .9), escuro = material(0x2b2118, .8);
    esfera(grupo, .34, pelo, 0, .52, 0, 1.55, .92, .82);
    const cabeca = new THREE.Group(); cabeca.position.set(-.52, .72, 0); grupo.add(cabeca);
    esfera(cabeca, .24, pelo, 0, 0, 0, 1, .95, .9);
    esfera(cabeca, .15, claro, -.22, -.07, 0, 1.25, .75, .8);
    esfera(cabeca, .055, escuro, -.4, -.03, 0);
    for (const lado of [-1, 1]) {
      esfera(cabeca, .04, escuro, -.16, .08, lado * .14);
      const orelha = esfera(cabeca, .13, pelo, .08, .12, lado * .2, .7, 1.25, .45);
      orelha.rotation.x = lado * .35;
    }
    partes.cabeca = cabeca;
    for (const x of [-.34, .34]) for (const z of [-.17, .17]) perna(x, z, .42, .065, pelo);
    const cauda = capsula(grupo, .42, .05, pelo, .58, .72, 0);
    cauda.rotation.z = -.8; partes.cauda = cauda;
    const coleira = peca(grupo, new THREE.TorusGeometry(.23, .035, 10, 24),
      material(0xc23b2e, .7), -.42, .68, 0);
    coleira.rotation.y = Math.PI / 2;
  } else if (tipo === 'galinha') {
    const pena = material(0xf2ead8, .95), vermelho = material(0xd92b20, .8),
      bico = material(0xf2a13c, .7), escuro = material(0x22262d, .8);
    esfera(grupo, .3, pena, 0, .48, 0, 1.25, 1, .92);
    const cabeca = new THREE.Group(); cabeca.position.set(-.34, .82, 0); grupo.add(cabeca);
    esfera(cabeca, .17, pena);
    const bicoMesh = peca(cabeca, new THREE.ConeGeometry(.09, .24, 12), bico, -.24, -.02, 0);
    bicoMesh.rotation.z = Math.PI / 2;
    for (let i = 0; i < 3; i++) esfera(cabeca, .07, vermelho, -.06 + i * .08, .18, 0, .8, 1.2, .45);
    esfera(cabeca, .08, vermelho, -.12, -.16, 0, .8, 1.3, .5);
    for (const lado of [-1, 1]) esfera(cabeca, .035, escuro, -.1, .05, lado * .14);
    partes.cabeca = cabeca;
    for (const lado of [-1, 1]) {
      const asa = esfera(grupo, .22, pena, .05, .52, lado * .28, 1.35, .95, .32);
      asa.rotation.x = lado * .25; partes.asas.push(asa);
      perna(-.05, lado * .12, .3, .028, bico);
    }
    for (let i = 0; i < 4; i++) {
      const penaCauda = capsula(grupo, .42, .055, pena, .4, .72, (i - 1.5) * .09);
      penaCauda.rotation.z = .85;
    }
  } else if (tipo === 'coelho') {
    const pelo = material(0xd8d3cc, .95), rosa = material(0xf2a7b8, .85), escuro = material(0x22262d, .8);
    esfera(grupo, .3, pelo, 0, .42, 0, 1.35, 1, .9);
    const cabeca = new THREE.Group(); cabeca.position.set(-.42, .62, 0); grupo.add(cabeca);
    esfera(cabeca, .21, pelo);
    esfera(cabeca, .045, rosa, -.2, -.02, 0);
    for (const lado of [-1, 1]) {
      esfera(cabeca, .04, escuro, -.13, .06, lado * .13);
      const orelha = capsula(cabeca, .48, .065, pelo, .05, .42, lado * .11);
      orelha.rotation.z = .18; orelha.scale.z = .55;
      const dentro = capsula(cabeca, .36, .035, rosa, .02, .42, lado * .14);
      dentro.rotation.z = .18; dentro.scale.z = .4;
    }
    partes.cabeca = cabeca;
    for (const x of [-.26, .28]) for (const z of [-.15, .15]) perna(x, z, .3, .06, pelo);
    esfera(grupo, .13, material(0xffffff, .95), .44, .5, 0);
  } else if (tipo === 'javali') {
    const pelo = material(0x5a4632, .95), escuro = material(0x2b2118, .9);
    esfera(grupo, .42, pelo, 0, .58, 0, 1.5, 1, .92);
    const cabeca = new THREE.Group(); cabeca.position.set(-.62, .58, 0); grupo.add(cabeca);
    esfera(cabeca, .3, pelo, 0, 0, 0, 1.15, .9, .85);
    esfera(cabeca, .17, material(0xc98a7a, .85), -.34, -.08, 0, .8, .75, .95);
    for (const lado of [-1, 1]) {
      esfera(cabeca, .045, escuro, -.18, .12, lado * .18);
      const presa = peca(cabeca, new THREE.ConeGeometry(.05, .3, 10),
        material(0xffffff, .6), -.3, -.12, lado * .17);
      presa.rotation.z = -.7;
      esfera(cabeca, .11, pelo, .12, .28, lado * .18, .7, 1, .45);
    }
    partes.cabeca = cabeca;
    for (const x of [-.38, .4]) for (const z of [-.2, .2]) perna(x, z, .42, .075, pelo);
    const cauda = capsula(grupo, .4, .035, escuro, .68, .72, 0);
    cauda.rotation.z = -.7; partes.cauda = cauda;
  } else if (tipo === 'cobra') {
    const pele = material(0x3f7d4e, .75), claro = material(0xa8d86b, .8);
    for (let i = 0; i < 7; i++)
      esfera(grupo, .17 - i * .012, i % 2 ? claro : pele,
        -.55 + i * .2, .16, Math.sin(i * 1.15) * .16, 1.25, .75, 1);
    const cabeca = new THREE.Group(); cabeca.position.set(-.78, .34, 0); grupo.add(cabeca);
    esfera(cabeca, .19, pele, 0, 0, 0, 1.3, .72, .95);
    for (const lado of [-1, 1])
      esfera(cabeca, .04, new THREE.MeshBasicMaterial({ color: 0xffd93c }),
        -.14, .07, lado * .11);
    const lingua = capsula(cabeca, .3, .018, material(0xd92b20, .7), -.34, -.03, 0);
    lingua.rotation.z = Math.PI / 2;
    partes.cabeca = cabeca;
  } else if (tipo === 'passaro') {
    const pena = material(0x5aa9e6, .85), claro = material(0xffffff, .9);
    esfera(grupo, .24, pena, 0, 0, 0, 1.45, .95, .9);
    esfera(grupo, .19, claro, -.08, -.1, 0, 1.25, .8, .8);
    const cabeca = new THREE.Group(); cabeca.position.set(-.36, .14, 0); grupo.add(cabeca);
    esfera(cabeca, .16, pena);
    const bico = peca(cabeca, new THREE.ConeGeometry(.07, .28, 10),
      material(0xf2a13c, .7), -.24, -.02, 0);
    bico.rotation.z = Math.PI / 2;
    for (const lado of [-1, 1])
      esfera(cabeca, .035, material(0x22262d, .8), -.1, .05, lado * .12);
    partes.cabeca = cabeca;
    for (const lado of [-1, 1]) {
      const asa = esfera(grupo, .3, pena, .08, .08, lado * .42, 1.35, .28, 1.55);
      partes.asas.push(asa);
    }
    esfera(grupo, .16, pena, .42, .02, 0, 1.5, .3, 1.1);
  } else if (tipo === 'peixe' || tipo === 'tubarao') {
    const grande = tipo === 'tubarao';
    const pele = material(grande ? 0x7d8a96 : 0xf2a13c, .65, .15),
      claro = material(0xf2f0e8, .8);
    const escala = grande ? 2.5 : 1;
    esfera(grupo, .3 * escala, pele, 0, 0, 0, 1.9, .92, .62);
    esfera(grupo, .26 * escala, claro, -.05, -.13 * escala, 0, 1.75, .72, .55);
    const cabeca = new THREE.Group(); cabeca.position.set(-.52 * escala, 0, 0); grupo.add(cabeca);
    for (const lado of [-1, 1])
      esfera(cabeca, .045 * escala, material(0x111111, .8), -.12 * escala, .08 * escala, lado * .16 * escala);
    if (grande) {
      for (let i = 0; i < 7; i++) {
        const dente = peca(cabeca, new THREE.ConeGeometry(.045, .16, 6),
          material(0xffffff, .5), -.3, -.17, (i - 3) * .09);
        dente.rotation.x = Math.PI;
      }
      const dorsal = peca(grupo, new THREE.ConeGeometry(.34, .85, 4), pele, .1, .62, 0);
      dorsal.scale.z = .28;
    }
    partes.cabeca = cabeca;
    const cauda = esfera(grupo, .3 * escala, pele, .72 * escala, 0, 0, 1.15, 1.35, .18);
    partes.cauda = cauda;
    for (const lado of [-1, 1]) {
      const nadadeira = esfera(grupo, .2 * escala, pele, -.18 * escala, -.18 * escala,
        lado * .3 * escala, 1.3, .28, .8);
      nadadeira.rotation.x = lado * .6;
      partes.asas.push(nadadeira);
    }
  } else if (tipo === 'tartaruga') {
    const casco = material(0x4a6b3a, .8), pele = material(0x7da05e, .85);
    esfera(grupo, .48, casco, 0, .18, 0, 1.25, .58, 1.05);
    esfera(grupo, .4, material(0x6b8a4a, .85), 0, .3, 0, 1.15, .5, .95);
    const cabeca = new THREE.Group(); cabeca.position.set(-.62, .16, 0); grupo.add(cabeca);
    esfera(cabeca, .17, pele, 0, 0, 0, 1.2, .85, .85);
    for (const lado of [-1, 1])
      esfera(cabeca, .035, material(0x111111, .8), -.13, .05, lado * .11);
    partes.cabeca = cabeca;
    for (const x of [-.38, .4]) for (const z of [-.42, .42]) {
      const nadadeira = esfera(grupo, .2, pele, x, .05, z, 1.25, .3, .8);
      partes.asas.push(nadadeira);
    }
  } else { // pombo

    const pena = material(0x9aa5ad, .9), escuro = material(0x4a5560, .9),
      bico = material(0x6b4a2f, .8), olho = new THREE.MeshBasicMaterial({ color: 0xff7a1a });
    esfera(grupo, .26, pena, 0, .42, 0, 1.35, 1, .9);
    esfera(grupo, .18, material(0x3a7d6b, .55, .35), -.24, .56, 0, 1, 1.05, .9);
    const cabeca = new THREE.Group(); cabeca.position.set(-.4, .72, 0); grupo.add(cabeca);
    esfera(cabeca, .15, escuro);
    const bicoMesh = peca(cabeca, new THREE.ConeGeometry(.055, .2, 10), bico, -.2, -.02, 0);
    bicoMesh.rotation.z = Math.PI / 2;
    for (const lado of [-1, 1]) esfera(cabeca, .032, olho, -.09, .04, lado * .12);
    partes.cabeca = cabeca;
    for (const lado of [-1, 1]) {
      const asa = esfera(grupo, .2, escuro, .06, .48, lado * .24, 1.5, .8, .3);
      asa.rotation.x = lado * .2; partes.asas.push(asa);
      perna(-.04, lado * .09, .24, .022, material(0xc23b5e, .8));
    }
    const cauda = esfera(grupo, .18, escuro, .42, .42, 0, 1.5, .35, 1.15);
    cauda.rotation.z = -.25;
  }
  let fase = Math.random() * 10;
  return {
    grupo, tipo,
    atualizar: function (dt, velocidade) {
      fase += dt * (2 + velocidade * 3.2);
      partes.pernas.forEach((pernaAtual, i) => {
        pernaAtual.rotation.z = Math.sin(fase + (i % 2) * Math.PI) *
          Math.min(.75, velocidade * .32);
      });
      if (partes.cauda) partes.cauda.rotation.x = Math.sin(fase * 1.7) * .45;
      if (partes.cabeca) partes.cabeca.position.x +=
        Math.sin(fase * 2) * .0009 * (tipo === 'galinha' || tipo === 'pombo' ? 2.2 : .5);
      partes.asas.forEach((asa, i) => {
        asa.rotation.x = (i === 0 ? -1 : 1) * (.2 + Math.sin(fase * 2.4) * .12);
      });
      grupo.position.y = Math.abs(Math.sin(fase)) *
        (tipo === 'coelho' ? .09 : .025) * Math.min(1, velocidade);
    }
  };
}


/* ---------- Veículo: tanque leve dirigível (desenho original) ---------- */
function criarTanqueLeve(opcoes) {
  const cfg = Object.assign({ cor: 0x5d7350 }, opcoes || {});
  const mats = {
    cor: material(cfg.cor, .55, .35), escuro: material(0x2e332a, .7, .3),
    metal: material(0x8a9284, .4, .7), esteira: material(0x24261f, .95),
    vidro: material(0xbfe0ea, .15, .4), farol: new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
  };
  const grupo = new THREE.Group(); grupo.name = 'TanqueLeve';
  function caixa(w, h, d, mat, x, y, z) {
    return peca(grupo, new THREE.BoxGeometry(w, h, d), mat, x, y, z);
  }
  caixa(2.9, .62, 1.85, mats.cor, 0, .78, 0);
  const frente = caixa(.85, .5, 1.7, mats.cor, -1.72, .68, 0);
  frente.rotation.z = .32;
  caixa(1.7, .34, 1.6, mats.cor, .25, 1.22, 0);
  for (const lado of [-1, 1]) {
    caixa(3.15, .62, .42, mats.esteira, 0, .42, lado * .95);
    for (let i = 0; i < 5; i++) {
      const roda = peca(grupo, new THREE.CylinderGeometry(.27, .27, .46, 20),
        mats.metal, -1.25 + i * .62, .42, lado * .95);
      roda.rotation.x = Math.PI / 2;
    }
    for (let i = 0; i < 12; i++)
      caixa(.16, .1, .46, mats.escuro, -1.45 + i * .26, .1, lado * .95);
    esfera(grupo, .1, mats.farol, -1.98, .86, lado * .62, .5, 1, 1);
  }
  const torre = new THREE.Group(); torre.position.set(.15, 1.38, 0); grupo.add(torre);
  const cupula = esfera(torre, .62, mats.cor, 0, .18, 0, 1.25, .72, 1.05);
  const canhao = capsula(torre, 1.65, .11, mats.escuro, -1.15, .28, 0);
  canhao.rotation.z = Math.PI / 2;
  const boca = capsula(torre, .3, .16, mats.escuro, -1.95, .28, 0);
  boca.rotation.z = Math.PI / 2;
  const metralhadora = capsula(torre, .8, .05, mats.escuro, -.75, .55, .42);
  metralhadora.rotation.z = Math.PI / 2;
  const escotilha = peca(torre, new THREE.CylinderGeometry(.3, .3, .09, 24), mats.escuro, .25, .58, 0);
  const antena = capsula(torre, 1.15, .018, mats.escuro, .62, 1.0, -.42);
  antena.rotation.z = .18;
  esfera(torre, .07, new THREE.MeshBasicMaterial({ color: 0xff2e2e }), .52, 1.58, -.42);
  caixa(.7, .42, .5, mats.escuro, 1.55, .95, -.55);
  caixa(.7, .42, .5, mats.escuro, 1.55, .95, .55);
  return {
    grupo, torre,
    girarRodas: function () {},
    girarTorre: function (angulo) { torre.rotation.y = angulo; },
    mostrarMalha: function (mostrar) {
      Object.values(mats).forEach(m => { if ('wireframe' in m) m.wireframe = !!mostrar; });
    }
  };
}


/* ---------- Armas visíveis na mão ---------- */
function criarArma(tipo) {
  const grupo = new THREE.Group(); grupo.name = 'Arma-' + tipo;
  const escuro = material(0x24262b, .45, .55), metal = material(0x9aa2a8, .3, .85),
    madeira = material(0x7a4a2b, .8), lamina = material(0xd7dde2, .18, .95);
  if (tipo === 'faca' || tipo === 'facao' || tipo === 'espada') {
    const comprimento = tipo === 'faca' ? .42 : tipo === 'facao' ? .72 : .95;
    const cabo = capsula(grupo, .24, .04, madeira, 0, -.1, 0);
    const guarda = peca(grupo, new THREE.BoxGeometry(.2, .045, .07), metal, 0, .04, 0);
    const laminaMesh = peca(grupo,
      new THREE.CylinderGeometry(.008, .055, comprimento, 4), lamina,
      0, .06 + comprimento / 2, 0);
    laminaMesh.scale.z = .32;
    if (tipo === 'facao') laminaMesh.rotation.z = .08;
  } else {
    const corpo = peca(grupo, new THREE.BoxGeometry(.16, .2, 1.05), escuro, 0, 0, -.18);
    const cano = capsula(grupo, .62, .045, metal, 0, .045, -.92);
    cano.rotation.x = Math.PI / 2;
    const boca = capsula(grupo, .14, .07, escuro, 0, .045, -1.24);
    boca.rotation.x = Math.PI / 2;
    const coronha = peca(grupo, new THREE.BoxGeometry(.13, .3, .42), madeira, 0, -.08, .48);
    coronha.rotation.x = .28;
    const carregador = peca(grupo, new THREE.BoxGeometry(.11, .42, .18), escuro, 0, -.3, -.22);
    carregador.rotation.x = .22;
    const mira = peca(grupo, new THREE.TorusGeometry(.085, .028, 10, 24), escuro, 0, .2, -.32);
    const empunhadura = peca(grupo, new THREE.BoxGeometry(.11, .3, .14), madeira, 0, -.24, .14);
    empunhadura.rotation.x = .35;
    const guardaMao = peca(grupo, new THREE.BoxGeometry(.15, .17, .5), madeira, 0, -.03, -.58);
  }
  grupo.userData.boca = new THREE.Vector3(0, .045, -1.34);
  return grupo;
}

/* ---------- Embarcações ---------- */
function criarEmbarcacao(tipo) {
  const grupo = new THREE.Group(); grupo.name = 'Embarcacao-' + tipo;
  const cascoCor = tipo === 'navio' ? 0x46536b : tipo === 'lancha' ? 0xe8e6df :
    tipo === 'jetski' ? 0xc23b2e : tipo === 'prancha' ? 0x5ee0ff : 0x8a6b42;
  const casco = material(cascoCor, .5, .2), escuro = material(0x24262b, .6, .3),
    madeira = material(0x9a6b42, .85), branco = material(0xf2f0e8, .55),
    vidro = material(0xbfe0ea, .15, .4);
  if (tipo === 'prancha') {
    const prancha = esfera(grupo, .5, casco, 0, .08, 0, .72, .16, 4.4);
    esfera(grupo, .42, material(0xffd93c, .6), 0, .14, -.5, .62, .1, 2.6);
    return { grupo, girarRodas: function () {} };
  }
  const escala = tipo === 'navio' ? 3.1 : tipo === 'lancha' ? 1.25 : tipo === 'jetski' ? .72 : 1;
  const corpo = esfera(grupo, 1, casco, 0, .45, 0, 1.05 * escala, .55 * escala, 2.6 * escala);
  const proa = peca(grupo, new THREE.ConeGeometry(.95 * escala, 1.5 * escala, 4),
    casco, 0, .5, -2.85 * escala);
  proa.rotation.x = -Math.PI / 2; proa.rotation.y = Math.PI / 4; proa.scale.y = .62;
  esfera(grupo, .88, madeira, 0, .82 * escala, .25 * escala,
    .92 * escala, .28 * escala, 2.25 * escala);
  if (tipo === 'jetski') {
    esfera(grupo, .55, escuro, 0, .95, .55, .75, .42, 1.7);
    const guidom = capsula(grupo, .85, .05, escuro, 0, 1.25, -.75);
    guidom.rotation.z = Math.PI / 2;
    capsula(grupo, .55, .06, escuro, 0, 1.0, -.68).rotation.x = .5;
  } else if (tipo === 'barco') {
    const mastro = capsula(grupo, 3.4, .06, madeira, 0, 2.4, -.4);
    const vela = peca(grupo, new THREE.ConeGeometry(1.15, 2.7, 3),
      material(0xffffff, .9), .55, 2.45, -.35);
    vela.scale.z = .12; vela.rotation.z = .18;
    for (const z of [-1.2, .2, 1.5])
      peca(grupo, new THREE.BoxGeometry(1.45, .12, .42), madeira, 0, .92, z);
  } else {
    const cabine = peca(grupo, new THREE.BoxGeometry(1.45 * escala, .95 * escala, 1.7 * escala),
      branco, 0, 1.35 * escala, .45 * escala);
    const parabrisa = peca(grupo, new THREE.BoxGeometry(1.3 * escala, .62 * escala, .08),
      vidro, 0, 1.5 * escala, -.45 * escala);
    parabrisa.rotation.x = -.28;
    for (const lado of [-1, 1])
      peca(grupo, new THREE.BoxGeometry(.06, .5 * escala, 1.25 * escala),
        vidro, lado * .75 * escala, 1.45 * escala, .45 * escala);
    if (tipo === 'navio') {
      for (const z of [-4.6, 3.8]) {
        capsula(grupo, 3.2, .09, escuro, 0, 3.4, z);
        esfera(grupo, .22, new THREE.MeshBasicMaterial({ color: 0xff2e2e }), 0, 5.1, z);
      }
      for (let i = 0; i < 6; i++)
        peca(grupo, new THREE.BoxGeometry(1.15, .85, 1.15),
          material([0xc23b2e, 0x1f6fb2, 0x3f7d4e][i % 3], .7),
          (i % 2 ? .75 : -.75), 1.55, -2.6 + Math.floor(i / 2) * 1.35);
      const chamine = capsula(grupo, 1.7, .42, escuro, 0, 3.2, 2.4);
    } else {
      const motor = peca(grupo, new THREE.BoxGeometry(.55, .85, .45), escuro, 0, .75, 2.75);
      esfera(grupo, .16, new THREE.MeshBasicMaterial({ color: 0xfff3c4 }), 0, 1.05, -2.45, 1, 1, .5);
    }
  }
  return { grupo, girarRodas: function () {} };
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
  versao: '3.5.0', PADRAO,
  criarPersonagem, analisarImagem, paletaDaImagem, imagemParaPersonagem,
  imagemParaVoxels, capturarQuadro, reconstruirVolume, voxelsParaObjeto,
  exportarSTL, prepararRenderizador, iluminarCena, criarCaminhaoBasculante, criarMoto, criarAnimal, criarTanqueLeve, criarArma, criarEmbarcacao
};
})(typeof window !== 'undefined' ? window : this);
