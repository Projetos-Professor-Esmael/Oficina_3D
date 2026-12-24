// Passe de arte seguro: só céu, luz, névoa e filtro.
// NÃO clona nem altera materiais (o terreno usa material especial;
// clonar quebrava as texturas e gerava a tela magenta com logo G).
(function(){
  function aplicar(THREE,scene){
    if(!scene||scene.__arteSegura)return;
    scene.__arteSegura=true;
    try{
      const c=document.createElement('canvas');c.width=16;c.height=256;
      const x=c.getContext('2d');const g=x.createLinearGradient(0,0,0,256);
      g.addColorStop(0,'#2e7fd9');g.addColorStop(.55,'#7ec3ee');g.addColorStop(1,'#fde9c8');
      x.fillStyle=g;x.fillRect(0,0,16,256);
      scene.background=new THREE.CanvasTexture(c);
      if(THREE.Fog)scene.fog=new THREE.Fog(0xbfe3f5,220,1100);
      scene.traverse(function(o){
        if(o.isLight){o.color=new THREE.Color(0xfff2d8);
          if(o.isDirectionalLight)o.intensity=Math.max(o.intensity||1,1.5);}
      });
    }catch(e){}
  }
  function instalar(){
    const THREE=window.THREE;
    if(!THREE||!THREE.WebGLRenderer){setTimeout(instalar,300);return;}
    const renderOriginal=THREE.WebGLRenderer.prototype.render;
    THREE.WebGLRenderer.prototype.render=function(scene,camera){
      try{aplicar(THREE,scene);}catch(e){}
      return renderOriginal.call(this,scene,camera);
    };
  }
  instalar();
  const estilo=document.createElement('style');
  estilo.textContent='canvas{filter:saturate(1.25) contrast(1.05)}'+
    'body{background:linear-gradient(#2e7fd9,#fde9c8)}'+
    '#arteVinheta{position:fixed;inset:0;pointer-events:none;z-index:5;'+
    'background:radial-gradient(ellipse at center,transparent 62%,rgba(20,40,80,.25) 100%)}'+
    '#arteSelo{position:fixed;top:10px;left:10px;z-index:6;pointer-events:none;'+
    'background:rgba(10,35,70,.72);color:#ffd93c;border:2px solid #ffd93c;'+
    'border-radius:14px;padding:7px 13px;font:700 15px system-ui,sans-serif}';
  document.head.appendChild(estilo);
  const vinheta=document.createElement('div');vinheta.id='arteVinheta';
  const selo=document.createElement('div');selo.id='arteSelo';
  selo.textContent='🚗 Cidade Aberta — teste GDevelop';
  document.body.appendChild(vinheta);document.body.appendChild(selo);
})();
