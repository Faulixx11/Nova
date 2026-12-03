'use strict';

const DistrictScene = (() => {
 const layout=[[-5,-4],[0,-4],[5,-4],[-5,0],[0,0],[5,0],[-5,4],[0,4]];
 const reduced=()=>document.documentElement.dataset.motion==='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const cameraState={angle:.73,zoom:1,view:'auto'};
 let dispose=null, updateSelection=null;
 function mount(stage,world,selection,select) {
  dispose?.();
  dispose=null;
  updateSelection=null;
  if(!stage)return;
  const surface=stage.querySelector('.district-terrain');
  const status=stage.querySelector('.district-status');
  const T=globalThis.THREE;
  if(!T){status.textContent='Grundstücksplan';return;}
  let renderer;
  try {
   renderer=new T.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
  } catch {
   status.textContent='Grundstücksplan · 3D auf diesem Gerät nicht verfügbar';
   return;
  }
  renderer.shadowMap.enabled=true;
  renderer.shadowMap.type=T.PCFSoftShadowMap;
  renderer.outputColorSpace=T.SRGBColorSpace;
  renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.toneMappingExposure=1.35;
  renderer.domElement.setAttribute('aria-hidden','true');
  renderer.domElement.dataset.render='webgl';
  surface.append(renderer.domElement);
  stage.classList.add('has-webgl');

  const scene=new T.Scene();
  scene.fog=new T.FogExp2(0x99a3cc,.013);
  const camera=new T.PerspectiveCamera(33,1,.1,220);
  const ambient=new T.HemisphereLight(0xc9dfff,0x697b66,2.1);
  scene.add(ambient);
  const sun=new T.DirectionalLight(0xffd0a6,3.2);
  sun.position.set(-11,20,7);
  sun.castShadow=true;
  sun.shadow.mapSize.set(1536,1536);
  Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14,near:1,far:50});
  sun.shadow.normalBias=.025;
  scene.add(sun);
  const rim=new T.DirectionalLight(0x86b9ff,1.9);
  rim.position.set(13,6,-14);
  scene.add(rim);

  const palette=new Map();
  function paint(color,extra={}){
   const key=JSON.stringify([color,extra]);
   if(!palette.has(key))palette.set(key,new T.MeshStandardMaterial({color,roughness:.71,...extra}));
   return palette.get(key);
  }
  const stone=paint(0xb9b0a2),cream=paint(0xffddaf);
  const wood=paint(0x8e503f),metal=paint(0x41607b,{metalness:.45}),glass=paint(0x77dedb,{roughness:.23,metalness:.2});
  const gold=paint(0xffc074,{metalness:.48,roughness:.33});
  const glow=paint(0x84f5ed,{emissive:0x48ade9,emissiveIntensity:1.75});
  const leaf=paint(0x537947),leafLight=paint(0x7baa5f),grass=paint(0x759c63),meadow=paint(0xa2b978),path=paint(0xc5ac78);
  const flame=paint(0xfdd682,{emissive:0xffa454,emissiveIntensity:1.7});
  const roofs=[0x4c5d85,0x444c78,0x5c7091].map(x=>paint(x));
  const shapes={
   cube:new T.BoxGeometry(1,1,1),
   stone:new T.DodecahedronGeometry(1,0),
   gem:new T.OctahedronGeometry(1,0),
   ball:new T.SphereGeometry(1,20,12),
   hex:new T.CylinderGeometry(1,1,1,6),
   cylinder:new T.CylinderGeometry(1,1,1,16),
   dome:new T.SphereGeometry(1,24,12,0,Math.PI*2,0,Math.PI/2),
   roof:new T.ConeGeometry(1,1,4),
   moss:new T.IcosahedronGeometry(1,1)
  };
  function mesh(parent,shape,mat,x,y,z,sx=1,sy=sx,sz=sx,shadows=true){
   const result=new T.Mesh(shape,mat);
   result.position.set(x,y,z);
   result.scale.set(sx,sy,sz);
   result.castShadow=shadows;
   result.receiveShadow=true;
   parent.add(result);
   return result;
  }
  const box=(p,m,x,y,z,w,h,d)=>mesh(p,shapes.cube,m,x,y,z,w,h,d);
  const post=(p,m,x,y,z,r,h)=>mesh(p,shapes.cylinder,m,x,y,z,r,h,r);
  const gem=(p,m,x,y,z,r,h=r)=>mesh(p,shapes.gem,m,x,y,z,r,h,r);
  const roof=(p,m,x,y,z,w,h,d)=>{
   const top=mesh(p,shapes.roof,m,x,y,z,w,h,d);
   top.rotation.y=Math.PI/4;
   return top;
  };
  function beam(p,m,x1,y1,z1,x2,y2,z2,width){
   const a=new T.Vector3(x1,y1,z1),b=new T.Vector3(x2,y2,z2);
   const midpoint=a.clone().add(b).multiplyScalar(.5);
   const result=box(p,m,midpoint.x,midpoint.y,midpoint.z,width,a.distanceTo(b),width);
   result.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.sub(a).normalize());
   return result;
  }
  let seed=41411;
  const rng=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  function island(parent,x,y,z,w,d,depth){
   const topShape=new T.Shape();
   const edge=[];
   for(let i=0;i<32;i++){
    const t=i/32*Math.PI*2,roughness=.91+rng()*.16;
    const px=Math.cos(t)*w*roughness,pz=Math.sin(t)*d*roughness;
    edge.push(new T.Vector2(px,pz));
    if(i===0)topShape.moveTo(px,pz);else topShape.lineTo(px,pz);
   }
   topShape.closePath();
   const ground=mesh(parent,new T.ShapeGeometry(topShape),grass,x,y,z);
   ground.rotation.x=-Math.PI/2;
   const layers=[[1,0],[.94,-depth*.19],[.62,-depth*.59],[.28,-depth]];
   const positions=[],indices=[];
   for(const [scale,height] of layers){
    for(const point of edge)positions.push(x+point.x*scale,y+height,z-point.y*scale);
   }
   for(let row=0;row<layers.length-1;row++){
    for(let i=0;i<edge.length;i++){
     const a=row*edge.length+i,b=row*edge.length+(i+1)%edge.length,c=a+edge.length,d2=b+edge.length;
     indices.push(a,b,c,b,d2,c);
    }
   }
   const cliff=new T.BufferGeometry();
   cliff.setAttribute('position',new T.Float32BufferAttribute(positions,3));
   cliff.setIndex(indices);
   const flat=cliff.toNonIndexed();
   cliff.dispose();
   flat.computeVertexNormals();
   const colors=[];
   for(let i=0;i<indices.length/3;i++){
    const color=new T.Color(i<64?0x65686a:0x504760).multiplyScalar(.77+rng()*.43);
    for(let k=0;k<3;k++)colors.push(color.r,color.g,color.b);
   }
   flat.setAttribute('color',new T.Float32BufferAttribute(colors,3));
   mesh(parent,flat,paint(0xffffff,{vertexColors:true,side:T.DoubleSide}),0,0,0);
  }
  island(scene,0,0,0,11.3,8.7,5.1);
  const floaters=[[-16,-3.3,4,3.5,2.4],[-13,.9,-10,3.8,2.8],[13,-1.7,-9,4.7,3.1],[16,-4,5,4,3.6],[5,-3.9,-17,2.8,2.2]];
  const trees=[];
  function tree(parent,x,y,z,size){
   post(parent,wood,x,y+size*.46,z,size*.09,size*.92);
   for(let i=0;i<3;i++){
    const bush=mesh(parent,shapes.moss,i===0?leaf:leafLight,x+(i-1)*size*.24,y+size*(.84+i*.12),z+(i%2)*size*.18,size*.39,size*.46,size*.38);
    bush.rotation.y=rng()*4;
   }
  }
  for(const [x,y,z,w,d] of floaters){
   island(scene,x,y,z,w,d,w*.7);
   for(let i=0;i<5;i++)tree(scene,x+(rng()-.5)*w*1.35,y,z+(rng()-.5)*d*1.6,.65+rng()*.65);
  }
  for(let i=0;i<37;i++){
   const a=rng()*Math.PI*2,r=.79+rng()*.12;
   trees.push([Math.cos(a)*10.7*r,Math.sin(a)*8.55*r,.47+rng()*.9]);
  }
  for(const [x,z,size] of trees)tree(scene,x,0,z,size);
  for(let i=0;i<130;i++){
   const x=(rng()-.5)*17,z=(rng()-.5)*13;
   if(layout.some(([px,pz])=>Math.hypot(x-px,z-pz)<1.9)||Math.abs(z-2)<.8||Math.abs(x+2.5)<.5)continue;
   const pebble=mesh(scene,shapes.stone,i%4===0?cream:i%3===0?stone:meadow,x,.07,z,.06+rng()*.15,.06,.12);
   pebble.rotation.y=rng()*5;
  }
  for(const z of [-2,2])box(scene,path,0,.012,z,15,.025,.62);
  for(const x of [-7.4,-2.5,2.5,7.4])box(scene,path,x,.013,0,.55,.026,10);
  for(let i=0;i<15;i++){
   const x=i-7;
   for(const z of [-2,2])box(scene,meadow,x,.03,z+.12,.7,.027,.09);
  }
  const lake=mesh(scene,shapes.ball,glass,7.66,.018,4.91,.73,.11,.68,false);
  lake.castShadow=false;
  for(let i=0;i<9;i++){
   const angle=i/9*Math.PI*2;
   mesh(scene,shapes.stone,stone,7.66+Math.cos(angle)*.76,.11,4.91+Math.sin(angle)*.69,.13,.16,.13);
  }
  for(const [x,z] of [[-7.9,1.8],[-2.8,-1.7],[2.65,2.1],[7.6,-2.15]]){
   post(scene,stone,x,.1,z,.17,.22);
   post(scene,metal,x,.48,z,.055,.69);
   box(scene,metal,x,.86,z,.24,.14,.24);
   gem(scene,flame,x,.96,z,.13,.16);
  }
  function person(x,z,coat,rotation){
   const actor=new T.Group();
   actor.position.set(x,.04,z);
   actor.rotation.y=rotation;
   scene.add(actor);
   for(const px of [-.08,.08])box(actor,metal,px,.11,0,.10,.26,.12);
   mesh(actor,shapes.hex,paint(coat),0,.37,0,.18,.36,.15);
   mesh(actor,shapes.ball,cream,0,.66,0,.13,.14,.13);
   post(actor,wood,0,.75,0,.16,.06);
   for(const px of [-.19,.19])mesh(actor,shapes.ball,cream,px,.36,0,.063);
  }
  person(-3.2,-2.04,0xbd596d,-.25);
  person(-2.87,-1.94,0x617cba,1.8);

  function bridge(x,z,length,rotation){
   const bridge=new T.Group();
   bridge.position.set(x,-.1,z);
   bridge.rotation.y=rotation;
   scene.add(bridge);
   for(let i=0;i<length*3;i++){
    const at=i/3-length/2;
    box(bridge,wood,at,-Math.sin(i/(length*3)*Math.PI)*.38,0,.28,.13,1.2);
    if(i%3===0)for(const edge of [-.57,.57])post(bridge,stone,at,.29,edge,.045,.58);
   }
   for(const edge of [-.58,.58])beam(bridge,metal,-length/2,.48,edge,length/2,.48,edge,.04);
  }
  if(world.level.harbor)bridge(9.9,-1.5,4.6,-.38);
  if(world.chapter>=4)bridge(-9.8,-5.7,4.5,-.65);

  const animated=[];
  const selectedColor=paint(0x8cfff3,{emissive:0x51b9c9,emissiveIntensity:.75});
  function facade(parent,y,width,depth,level){
   for(const z of [-depth/2-.012,depth/2+.012]){
    for(let i=0;i<Math.min(level+1,4);i++){
     const x=(i-level/2)*width/(level+1);
     box(parent,metal,x,y,z,.27,.54,.07);
     box(parent,glow,x,y,z+(z>0?.048:-.048),.16,.33,.06);
    }
   }
  }
  function tower(parent,level,m){
   const h=1.5+level*.46;
   mesh(parent,shapes.hex,m,0,h/2,0,.87,h,.87);
   mesh(parent,shapes.hex,stone,0,h,0,.96,.16,.96);
   box(parent,glow,0,h-.45,.79,.19,.59,.05);
   return h;
  }
  function building(parent,key,l){
   const scale=1+(l-1)*.12;
   const hub=new T.Group();
   hub.scale.setScalar(scale);
   parent.add(hub);
   const accent=paint(NovaDistrict.byBuilding.get(key).color);
   const h=1.04+l*.24;
   if(key==='archive'){
    box(hub,stone,0,h/2,0,2.16,h,1.9);
    facade(hub,h*.67,1.9,1.9,l);
    roof(hub,roofs[0],0,h+.5,0,1.75,1,1.56);
    box(hub,wood,0,.41,.979,.48,.8,.08);
    for(const x of [-.91,.91])post(hub,cream,x,h/2,.91,.095,h);
    gem(hub,flame,0,h+1.12,0,.1,.18);
   }else if(key==='mill'){
    const t=tower(hub,l,cream);
    roof(hub,roofs[2],0,t+.34,0,1.12,.64,1.08);
    const rotor=new T.Group();
    rotor.position.set(0,t-.11,.96);
    hub.add(rotor);
    for(let i=0;i<4;i++){
     const arm=new T.Group();
     arm.rotation.z=i*Math.PI/2;
     rotor.add(arm);
     box(arm,wood,0,.64,0,.09,1.4,.11);
     box(arm,accent,.19,.85,0,.38,.77,.08);
    }
    mesh(rotor,shapes.ball,gold,0,0,.06,.16);
    animated.push([rotor,'z',.43]);
   }else if(key==='garden'){
    box(hub,cream,0,.34,0,2.4,.64,1.85);
    for(const x of [-.76,0,.76]){
     mesh(hub,shapes.dome,glass,x,.65,0,.45,.78,.85);
     post(hub,wood,x,.52,.78,.07,.8);
     gem(hub,accent,x,.83,.88,.13,.18);
    }
    for(const x of [-1.12,1.12])box(hub,accent,x,.2,.08,.28,.4,1.52);
   }else if(key==='workshop'){
    box(hub,wood,0,h/2,0,1.94,h,1.58);
    roof(hub,accent,0,h+.38,0,1.62,.75,1.40);
    facade(hub,.78,1.8,1.58,l);
    post(hub,stone,-.75,1.56,-.56,.23,1.96);
    post(hub,metal,-.75,2.56,-.56,.31,.16);
    box(hub,metal,.65,.23,1.09,.72,.44,.55);
    gem(hub,glow,.65,.52,1.09,.24,.21);
   }else if(key==='observatory'){
    const t=tower(hub,l,stone);
    mesh(hub,shapes.dome,accent,0,t,0,.95,.66,.95);
    const scope=new T.Group();
    scope.position.set(0,t+.54,0);
    scope.rotation.y=.62;
    hub.add(scope);
    beam(scope,metal,0,0,0,0,.62,.97,.35);
    mesh(scope,shapes.ball,glass,0,.62,.99,.23,.17,.13);
    animated.push([scope,'y',.15]);
   }else if(key==='harbor'){
    box(hub,stone,0,.34,0,2.5,.65,1.84);
    box(hub,wood,0,.73,.02,2.7,.17,2.1);
    for(const x of [-1.08,1.08])post(hub,metal,x,1.07,-.76,.10,.9);
    beam(hub,gold,-1.07,1.53,-.76,1.07,1.53,-.76,.11);
    const airship=new T.Group();
    airship.position.set(0,1.9,.26);
    hub.add(airship);
    mesh(airship,shapes.ball,accent,0,0,0,1.27,.41,.47);
    mesh(airship,shapes.ball,cream,-.17,.085,.02,.94,.33,.39);
    box(airship,wood,0,-.52,0,.78,.24,.37);
    for(const x of [-.3,.3])beam(airship,metal,x,-.49,0,x,-.23,0,.035);
    animated.push([airship,'y',.32]);
   }else if(key==='houses'){
    for(let i=0;i<3;i++){
     const x=(i-1)*.83,z=i===1?-.43:.28,hh=.65+i*.23;
     box(hub,cream,x,hh/2,z,.79,hh,.75);
     roof(hub,i===1?accent:roofs[1],x,hh+.3,z,.63,.6,.62);
     box(hub,flame,x,hh*.62,z+.39,.26,.23,.045);
    }
   }else{
    const t=tower(hub,l,cream);
    mesh(hub,shapes.hex,accent,0,t+.16,0,.68,.39,.68);
    gem(hub,flame,0,t+.63,0,.38,.68);
    const halo=mesh(hub,new T.TorusGeometry(.61,.022,6,56),glow,0,t+.57,0);
    halo.rotation.x=Math.PI/2;
    for(const x of [-.9,.9])post(hub,stone,x,.42,0,.18,.84);
   }
   if(l>1){
    for(const x of [-.93,.93])gem(hub,l===3?flame:glow,x,.35,.94,.09,.16);
    mesh(hub,shapes.hex,gold,0,.035,0,1.49,.07,1.49);
   }
  }
  const hits=[], rings=new Map();
  for(let i=0;i<layout.length;i++){
   const id=world.positions[i],b=NovaDistrict.byBuilding.get(id),l=world.level[id],[x,z]=layout[i];
   const p=new T.Group();
   p.position.set(x,0,z);
   scene.add(p);
   mesh(p,shapes.hex,stone,0,.105,0,1.76,.21,1.65);
   mesh(p,shapes.hex,meadow,0,.22,0,1.64,.06,1.53);
   if(l) {
    const structure=new T.Group();
    structure.position.y=.26;p.add(structure);building(structure,id,l);
   }else{
    const marker=post(p,metal,0,.43,0,.15,.46);
    marker.rotation.z=.14;
    gem(p,paint(b.color),0,.76,0,.24,.36);
    for(const dx of [-1.13,1.13])box(p,cream,dx,.25,0,.21,.08,.21);
   }
   const ring=mesh(p,new T.TorusGeometry(1.48,.043,8,66),selectedColor,0,.275,0);
   ring.rotation.x=Math.PI/2;
   ring.visible=id===selection;
   rings.set(id,ring);
   const target=mesh(p,shapes.cube,new T.MeshBasicMaterial({visible:false}),0,1,0,3.4,2.2,3.2,false);
   target.userData.id=id;
   hits.push(target);
  }

  const clouds=[0xfad3c5,0xd3c6e8,0xb7c2ef].map(color=>new T.MeshBasicMaterial({color,transparent:true,opacity:.30,depthWrite:false}));
  for(let i=0;i<36;i++){
   const x=(rng()-.5)*72,z=(rng()-.5)*66,y=-5.4-rng()*3;
   const puff=mesh(scene,shapes.ball,clouds[i%3],x,y,z,1.9+rng()*5,.31+rng()*1.3,1.1+rng()*3.8,false);
   puff.rotation.y=rng()*3;
  }
  const waterfall=new T.MeshBasicMaterial({color:0x9be2fc,transparent:true,opacity:.53,depthWrite:false});
  for(let i=0;i<7;i++){
   const jet=mesh(scene,shapes.cube,waterfall,7.65+i*.06,-1.99,4.91+i*.085,.15+rng()*.08,4.5,.10,false);
   jet.rotation.z=.083;
  }
  const sparkPositions=[];
  for(let i=0;i<180;i++)sparkPositions.push((rng()-.5)*47,rng()*8-1,(rng()-.5)*32);
  const spark=new T.BufferGeometry();
  spark.setAttribute('position',new T.Float32BufferAttribute(sparkPositions,3));
  scene.add(new T.Points(spark,new T.PointsMaterial({color:0xffd0a6,size:.065,opacity:.8,transparent:true})));

  const controls=stage.querySelector('.district-camera');
  function placeCamera(){
   const distance=29/cameraState.zoom,angle=cameraState.angle;
   camera.position.set(Math.sin(angle)*distance, 18/cameraState.zoom,Math.cos(angle)*distance);
   camera.lookAt(0,-.45,0);
  }
  function draw(){placeCamera();renderer.render(scene,camera);}
  updateSelection=id=>{
   for(const [key,ring] of rings)ring.visible=(id===key);
   draw();
  };
  function resize(){
   const {clientWidth:w,clientHeight:h}=surface;
   if(!w||!h)return;
   const max=renderer.capabilities.maxTextureSize;
   const cap=Math.min(3840/w,2160/h,max/Math.max(w,h));
   const ratio=cameraState.view==='4k'?cap:Math.min(cap,globalThis.devicePixelRatio||1,1.65);
   renderer.setPixelRatio(ratio);
   renderer.setSize(w,h,false);
   camera.aspect=w/h;
   camera.fov=w/h<1.1?48:33;
   camera.updateProjectionMatrix();
   const pixels=renderer.getDrawingBufferSize(new T.Vector2());
   status.textContent=`3D · ${pixels.x} × ${pixels.y} Pixel`;
   const quality=stage.querySelector('[data-camera="4k"]');
   quality.setAttribute('aria-pressed',String(cameraState.view==='4k'));
   draw();
  }
  const observer=new ResizeObserver(resize);
  observer.observe(surface);
  let frame=0,last=0,visible=true;
  const visibility=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;});
  visibility.observe(surface);
  function tick(time){
   frame=requestAnimationFrame(tick);
   if(time-last<32||document.hidden||!visible||reduced())return;
   const delta=Math.min((time-last)/1000,.06);
   last=time;
   for(const [obj,axis,speed] of animated)obj.rotation[axis]+=delta*speed;
   draw();
  }
  if(animated.length)frame=requestAnimationFrame(tick);
  const ray=new T.Raycaster(), point=new T.Vector2();
  let pointer=null;
  function setZoom(f){cameraState.zoom=Math.max(.65,Math.min(1.5,cameraState.zoom*f));draw();}
  function press(event){
   const action=event.target.closest('button[data-camera]')?.dataset.camera;
   if(action==='left'||action==='right'){cameraState.angle+=action==='left'?-.34:.34;draw();}
   if(action==='plus'||action==='minus')setZoom(action==='plus'?1.16:.86);
   if(action==='4k'){cameraState.view=cameraState.view==='4k'?'auto':'4k';resize();}
   if(action==='fullscreen'&&stage.requestFullscreen){
    (document.fullscreenElement?document.exitFullscreen():stage.requestFullscreen()).catch(()=>{});
   }
  }
  function down(event){
   if(event.button!==0)return;
   pointer={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
   surface.setPointerCapture(event.pointerId);
  }
  function move(event){
   if(pointer?.id!==event.pointerId)return;
   const dx=event.clientX-pointer.x;
   if(Math.abs(dx)<4&&!pointer.moved)return;
   pointer.moved=true;
   cameraState.angle-=dx*.009;
   pointer.x=event.clientX;
   draw();
  }
  function up(event){
   if(pointer?.id!==event.pointerId)return;
   if(!pointer.moved&&Math.abs(event.clientY-pointer.y)<8){
    const bounds=surface.getBoundingClientRect();
    point.set((event.clientX-bounds.left)/bounds.width*2-1,-((event.clientY-bounds.top)/bounds.height)*2+1);
    ray.setFromCamera(point,camera);
    const hit=ray.intersectObjects(hits)[0];
    if(hit)select(hit.object.userData.id);
   }
   pointer=null;
  }
  const abort=new AbortController();
  const opts={signal:abort.signal};
  surface.addEventListener('pointerdown',down,opts);
  surface.addEventListener('pointermove',move,opts);
  surface.addEventListener('pointerup',up,opts);
  surface.addEventListener('pointercancel',()=>{pointer=null},opts);
  controls.addEventListener('click',press,opts);
  renderer.domElement.addEventListener('webglcontextlost',event=>{
   event.preventDefault();
   stage.classList.remove('has-webgl');
   status.textContent='Grundstücksplan · 3D-Verbindung unterbrochen';
  },opts);
  renderer.domElement.addEventListener('webglcontextrestored',()=>{
   stage.classList.add('has-webgl');
   resize();
  },opts);
  resize();
  dispose=()=>{
   cancelAnimationFrame(frame);
   observer.disconnect();
   visibility.disconnect();
   abort.abort();
   const geometries=new Set(Object.values(shapes)),materials=new Set(palette.values());
   scene.traverse(obj=>{
    if(obj.geometry)geometries.add(obj.geometry);
    if(obj.material)materials.add(obj.material);
   });
   for(const geometry of geometries)geometry.dispose();
   for(const material of materials)material.dispose();
   sun.shadow.map?.dispose();
   renderer.dispose();
   renderer.forceContextLoss();
  };
 }
 return {mount,setSelection:id=>updateSelection?.(id)};
})();
