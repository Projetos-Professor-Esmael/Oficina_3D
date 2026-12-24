// Passe de arte: aventura estilizada ensolarada (paleta 60/30/10)
(function(){
  const PALETA=[0xf6d8a8,0xf2b8a0,0xa8d8ea,0xb8e0b0,0xf9e79f,0xe8b4d8,0xa0c8f0,0xf5cba7];
  const VIVOS=[0xe74c3c,0x2980d9,0xf39c12,0x27ae60,0x8e44ad,0x16a085];
  function texturaCeu(THREE){
    const c=document.createElement('canvas');c.width=16;c.height=256;
    const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);
    g.addColorStop(0,'#2e7fd9');g.addColorStop(.55,'#7ec3ee');g.addColorStop(1,'#fde9c8');
    x.fillStyle=g;x.fillRect(0,0,16,256);
    const t=new THREE.CanvasTexture(c);return t;
  }
  function aplicar(THREE,scene){
    if(!scene||scene.__arteAplicada)return;
    scene.__arteAplicada=true;
    scene.background=texturaCeu(THREE);
    if(THREE.Fog)scene.fog=new THREE.Fog(0xbfe3f5,180,900);
    scene.traverse(function(o){
      if(o.isLight){o.color=new THREE.Color(0xfff2d8);
        if(o.isDirectionalLight){o.intensity=Math.max(o.intensity||1,1.6);o.castShadow=true;}}
      if(!o.isMesh||!o.material)return;
      const nome=(o.name||'').toLowerCase();
      const pai=o.parent?(o.parent.name||'').toLowerCase():'';
      const id=nome+' '+pai;
      const pos=new THREE.Vector3();o.getWorldPosition(pos);
      const hash=Math.abs(Math.round(pos.x*7+pos.z*13))%PALETA.length;
      let cor=null;
      if(/terrain|ground|grass|chao|terreno/.test(id))cor=0x5da85c;
      else if(/road|street|asphalt|rua/.test(id))cor=0x4a4a52;
      else if(/building|skyscraper|predio/.test(id))cor=PALETA[hash];
      else if(/house|casa/.test(id))cor=PALETA[(hash+3)%PALETA.length];
      else if(/car|vehicle|carro/.test(id))cor=VIVOS[hash%VIVOS.length];
      else if(/tree|bush|pine|arvore/.test(id))cor=0x3e8e4f;
      else if(/cone|barrier|barreira/.test(id))cor=0xd93a2b;
      else if(/tunnel|tunel|rock|pedra/.test(id))cor=0x9a8f85;
      if(cor!==null&&o.material.color){
        o.material=o.material.clone();
        // mistura com a cor original para não apagar textura/detalhe
        o.material.color.lerp(new THREE.Color(cor),.55);
        if('roughness' in o.material)o.material.roughness=.85;
        if('metalness' in o.material)o.material.metalness=Math.min(o.material.metalness||0,.15);
      }
    });
  }
  function instalar(){
    const THREE=window.THREE;
    if(!THREE||!THREE.WebGLRenderer){setTimeout(instalar,300);return;}
    const renderOriginal=THREE.WebGLRenderer.prototype.render;
    let ultimo=0;
    THREE.WebGLRenderer.prototype.render=function(scene,camera){
      const agora=performance.now();
      if(agora-ultimo>1500){ultimo=agora;
        if(scene)scene.__arteAplicada=false;
        try{aplicar(THREE,scene);}catch(e){}}
      return renderOriginal.call(this,scene,camera);
    };
  }
  instalar();
  const estilo=document.createElement('style');
  estilo.textContent='canvas{filter:saturate(1.22) contrast(1.06)}'+
    'body{background:linear-gradient(#2e7fd9,#fde9c8)}'+
    '#arteVinheta{position:fixed;inset:0;pointer-events:none;z-index:5;'+
    'background:radial-gradient(ellipse at center,transparent 62%,rgba(20,40,80,.28) 100%)}'+
    '#arteSelo{position:fixed;top:10px;left:10px;z-index:6;pointer-events:none;'+
    'background:rgba(10,35,70,.72);color:#ffd93c;border:2px solid #ffd93c;'+
    'border-radius:14px;padding:7px 13px;font:700 15px system-ui,sans-serif}';
  document.head.appendChild(estilo);
  const vinheta=document.createElement('div');vinheta.id='arteVinheta';
  const selo=document.createElement('div');selo.id='arteSelo';
  selo.textContent='🚗 Cidade Aberta — teste GDevelop';
  document.body.appendChild(vinheta);document.body.appendChild(selo);
})();
