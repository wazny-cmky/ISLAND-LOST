import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ISLAND: LOST — etap 2. Wszystkie obiekty świata są generowane proceduralnie.
const $ = id => document.getElementById(id);
const loading=$('loading'), startScreen=$('start-screen'), pauseScreen=$('pause');
const promptEl=$('prompt'), toastEl=$('toast');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9dbac4);
scene.fog=new THREE.FogExp2(0x9dbac4,0.0028);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.08,700);
scene.add(camera); // kamera jest częścią sceny, więc widać też przyczepiony do niej model dłoni i narzędzia
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.8));
renderer.shadowMap.enabled=true;
renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;
renderer.toneMapping=THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure=1.12;
document.body.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xd9efff,0x35402a,1.75));
const sun=new THREE.DirectionalLight(0xffe6c2,3.0);
sun.position.set(-90,125,65);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-190;sun.shadow.camera.right=190;
sun.shadow.camera.top=190;sun.shadow.camera.bottom=-190;
sun.shadow.bias=-0.00015;scene.add(sun);

const rand=(a,b)=>a+Math.random()*(b-a);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const islandRadius=142;
function heightAt(x,z){
  const r=Math.hypot(x,z), edge=Math.max(0,1-r/islandRadius);
  const broad=Math.sin(x*.027)*4.2+Math.cos(z*.031)*3.2+Math.sin((x+z)*.018)*4.4;
  const detail=Math.sin(x*.11+z*.07)*.65+Math.cos(z*.13-x*.05)*.55;
  return Math.max(-2.2,edge*edge*(19+broad)+detail*edge-1.6);
}
function makeNoiseTexture(base,spots,repeat=18){
  const c=document.createElement('canvas');c.width=c.height=256;
  const ctx=c.getContext('2d');ctx.fillStyle=base;ctx.fillRect(0,0,256,256);
  for(let i=0;i<6500;i++){ctx.globalAlpha=Math.random()*.16;ctx.fillStyle=spots[Math.floor(Math.random()*spots.length)];const s=rand(1,5);ctx.fillRect(rand(0,256),rand(0,256),s,s);}
  ctx.globalAlpha=1;const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat,repeat);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const grassTex=makeNoiseTexture('#536b43',['#283f2d','#82915a','#b0a477','#3b5637'],22);
const sandTex=makeNoiseTexture('#bca77d',['#e0c99a','#85795e','#d1b887'],12);
const groundGeo=new THREE.PlaneGeometry(310,310,230,230);groundGeo.rotateX(-Math.PI/2);
const gp=groundGeo.attributes.position;
for(let i=0;i<gp.count;i++){const x=gp.getX(i),z=gp.getZ(i);gp.setY(i,heightAt(x,z));}
groundGeo.computeVertexNormals();
const ground=new THREE.Mesh(groundGeo,new THREE.MeshStandardMaterial({map:grassTex,color:0xffffff,roughness:1}));
ground.receiveShadow=true;scene.add(ground);
const oceanMat=new THREE.MeshStandardMaterial({color:0x276b80,roughness:.22,metalness:.18});
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(1000,1000),oceanMat);
ocean.rotation.x=-Math.PI/2;ocean.position.y=-2.25;scene.add(ocean);

// Sandy irregular shoreline ring.
const sandMat=new THREE.MeshStandardMaterial({map:sandTex,color:0xffffff,roughness:1});
for(let i=0;i<100;i++){
  const a=i/100*Math.PI*2,r=rand(119,132),x=Math.cos(a)*r,z=Math.sin(a)*r;
  const patch=new THREE.Mesh(new THREE.CircleGeometry(rand(5,10),20),sandMat);
  patch.rotation.x=-Math.PI/2;patch.position.set(x,heightAt(x,z)+.035,z);
  patch.scale.set(rand(.8,1.8),rand(.5,1.1),1);scene.add(patch);
}

// Three shallow winding rivers, with darker banks and a reflective water ribbon.
function riverPoint(which,t){
  if(which===0)return new THREE.Vector3(-93+188*t,heightAt(-93+188*t,-28+Math.sin(t*7)*18)+.05,-28+Math.sin(t*7)*18);
  if(which===1)return new THREE.Vector3(-35+Math.sin(t*8)*26,heightAt(-35+Math.sin(t*8)*26,-118+236*t)+.06,-118+236*t);
  return new THREE.Vector3(-115+230*t,heightAt(-115+230*t,55+Math.sin(t*8+1)*16)+.07,55+Math.sin(t*8+1)*16);
}
const riverMat=new THREE.MeshStandardMaterial({color:0x3e91a1,roughness:.2,metalness:.22,transparent:true,opacity:.88});
const bankMat=new THREE.MeshStandardMaterial({color:0x6d7250,roughness:1});
for(let r=0;r<3;r++){
  const pts=[];for(let i=0;i<=50;i++)pts.push(riverPoint(r,i/50));
  const curve=new THREE.CatmullRomCurve3(pts);
  const bank=new THREE.Mesh(new THREE.TubeGeometry(curve,110,2.7,8,false),bankMat);bank.position.y=-.12;scene.add(bank);
  const water=new THREE.Mesh(new THREE.TubeGeometry(curve,110,1.75,8,false),riverMat);water.position.y=.02;scene.add(water);
}

// Foliage and rocks.
const trunkMat=new THREE.MeshStandardMaterial({color:0x60452f,roughness:1});
const barkLight=new THREE.MeshStandardMaterial({color:0x806044,roughness:1});
const leafMats=[0x243e2a,0x2d4d32,0x385b39,0x456942,0x526f45].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
const rockMat=new THREE.MeshStandardMaterial({color:0x777e79,roughness:.96});
const plantMat=new THREE.MeshStandardMaterial({color:0x819653,roughness:1});
const trees=[],resources=[],obstacles=[],logs=[],chickens=[];
const trunkGeo=new THREE.CylinderGeometry(.28,.48,6.6,10,3);
const leafGeo=new THREE.IcosahedronGeometry(2.6,1);
function addTree(x,z,scale=1){
  const y=heightAt(x,z),g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(scale);
  const trunk=new THREE.Mesh(trunkGeo,trunkMat);trunk.position.y=3.3;trunk.castShadow=true;trunk.receiveShadow=true;g.add(trunk);
  const stripe=new THREE.Mesh(new THREE.CylinderGeometry(.29,.46,6.2,8,1,true),barkLight);stripe.position.set(.03,3.3,.02);stripe.rotation.z=.025;g.add(stripe);
  for(let j=0;j<5;j++){const crown=new THREE.Mesh(leafGeo,leafMats[Math.floor(rand(0,leafMats.length))]);crown.position.set(rand(-.8,.8),5.2+j*1.05,rand(-.8,.8));crown.scale.set(rand(.85,1.25),rand(.9,1.35),rand(.85,1.2));crown.castShadow=true;g.add(crown);}
  scene.add(g);
  const tree={mesh:g,x,z,scale,hp:3,active:true,radius:.72*scale,falling:false,fallTime:0,fallDir:new THREE.Vector3(1,0,0)};
  trees.push(tree);obstacles.push({x,z,r:tree.radius+.55,type:'tree',ref:tree});
}
let treeAttempts=0;
while(trees.length<390&&treeAttempts<2500){
  treeAttempts++;const a=rand(0,Math.PI*2),r=Math.sqrt(Math.random())*118;
  const x=Math.cos(a)*r,z=Math.sin(a)*r;
  if(Math.hypot(x,z)<19)continue;
  if(Math.abs(z+28)<5&&x>-100&&x<100)continue;
  if(Math.abs(x+35)<5&&z>-120&&z<120)continue;
  if(Math.abs(z-55)<5&&x>-120&&x<120)continue;
  addTree(x,z,rand(.75,1.55));
}
for(let i=0;i<145;i++){
  const a=rand(0,Math.PI*2),r=rand(12,122),x=Math.cos(a)*r,z=Math.sin(a)*r,y=heightAt(x,z);
  const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(rand(.65,1.7),1),rockMat);
  rock.position.set(x,y+.55,z);rock.scale.set(rand(.8,1.55),rand(.55,1.1),rand(.8,1.4));
  rock.rotation.set(rand(0,1),rand(0,3),rand(0,1));rock.castShadow=true;rock.receiveShadow=true;scene.add(rock);
  resources.push({mesh:rock,type:'stone',name:'Kamień',amount:1,active:true,radius:.85});
  obstacles.push({x,z,r:.9,type:'rock'});
}
for(let i=0;i<180;i++){
  const a=rand(0,Math.PI*2),r=rand(10,125),x=Math.cos(a)*r,z=Math.sin(a)*r,y=heightAt(x,z);
  const g=new THREE.Group();g.position.set(x,y,z);
  for(let j=0;j<4;j++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.14,1.15,5),plantMat);leaf.position.set(rand(-.28,.28),.48,rand(-.28,.28));leaf.rotation.z=rand(-.5,.5);g.add(leaf);}
  scene.add(g);resources.push({mesh:g,type:'plant',name:'Roślina',amount:1,active:true,radius:.3});
}

// A weathered wreck and a few driftwood props.
const wreck=new THREE.Group();wreck.position.set(13,heightAt(13,-18),-18);
const hull=new THREE.Mesh(new THREE.BoxGeometry(7,1,2.3),new THREE.MeshStandardMaterial({color:0x35413d,metalness:.35,roughness:.8}));
hull.position.y=.65;hull.rotation.y=.28;hull.castShadow=true;wreck.add(hull);
const mast=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,5,8),trunkMat);mast.position.set(.7,3,0);wreck.add(mast);scene.add(wreck);

// Rare chickens: only three wanderers on the whole island.
function makeChicken(x,z){
  const g=new THREE.Group();const feather=new THREE.MeshStandardMaterial({color:0xe8e0ca,roughness:1});
  const body=new THREE.Mesh(new THREE.SphereGeometry(.48,12,10),feather);body.scale.set(1.25,.85,.85);body.position.y=.85;body.castShadow=true;g.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.22,12,10),feather);head.position.set(.25,1.25,.12);g.add(head);
  const beak=new THREE.Mesh(new THREE.ConeGeometry(.09,.24,6),new THREE.MeshStandardMaterial({color:0xd38a35}));beak.rotation.z=-Math.PI/2;beak.position.set(.48,1.22,.12);g.add(beak);
  const comb=new THREE.Mesh(new THREE.SphereGeometry(.1,8,8),new THREE.MeshStandardMaterial({color:0xb74435}));comb.position.set(.23,1.48,.12);g.add(comb);
  for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.035,.045,.36,6),new THREE.MeshStandardMaterial({color:0xb97837}));leg.position.set(-.05,.25,side*.18);g.add(leg);}
  g.position.set(x,heightAt(x,z),z);scene.add(g);
  chickens.push({mesh:g,dir:rand(0,Math.PI*2),timer:rand(1,5),speed:rand(.45,.8),phase:rand(0,6)});
}
for(let i=0;i<3;i++){const a=rand(0,Math.PI*2),r=rand(35,100);makeChicken(Math.cos(a)*r,Math.sin(a)*r);}

// First-person player and visible held item rig.
const player={pos:new THREE.Vector3(0,heightAt(0,15)+1.72,15),yaw:Math.PI,pitch:0,speed:7.2,radius:.42};
camera.position.copy(player.pos);
const handRig=new THREE.Group();camera.add(handRig);handRig.position.set(.48,-.48,-.82);
const skinMat=new THREE.MeshStandardMaterial({color:0xb98564,roughness:.85});
const sleeveMat=new THREE.MeshStandardMaterial({color:0x394b43,roughness:1});
const hand=new THREE.Group();
const forearm=new THREE.Mesh(new THREE.CylinderGeometry(.095,.13,.48,10),sleeveMat);forearm.rotation.x=-.8;forearm.position.set(0,-.17,.03);hand.add(forearm);
const palm=new THREE.Mesh(new THREE.BoxGeometry(.19,.18,.12),skinMat);palm.position.set(0,.03,-.08);hand.add(palm);
for(let i=0;i<4;i++){const finger=new THREE.Mesh(new THREE.CapsuleGeometry(.025,.11,3,6),skinMat);finger.position.set(-.065+i*.043,-.055,-.15);finger.rotation.x=-.25;hand.add(finger);}
handRig.add(hand);
const axeRig=new THREE.Group();axeRig.visible=false;
const handle=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,.78,9),new THREE.MeshStandardMaterial({color:0x75502e,roughness:1}));handle.rotation.x=-.9;handle.position.set(0,.02,-.04);axeRig.add(handle);
const axeHead=new THREE.Mesh(new THREE.BoxGeometry(.34,.22,.11),new THREE.MeshStandardMaterial({color:0x8c9696,metalness:.72,roughness:.3}));axeHead.position.set(.13,.28,-.04);axeHead.rotation.z=-.25;axeRig.add(axeHead);
const axeEdge=new THREE.Mesh(new THREE.BoxGeometry(.07,.25,.13),new THREE.MeshStandardMaterial({color:0xb8c0bd,metalness:.8,roughness:.22}));axeEdge.position.set(.31,.28,-.04);axeRig.add(axeEdge);
axeRig.add(hand.clone());handRig.add(axeRig);
const logRig=new THREE.Group();logRig.visible=false;
const logMesh=new THREE.Mesh(new THREE.CylinderGeometry(.16,.18,1.35,10),new THREE.MeshStandardMaterial({color:0x79502f,roughness:1}));
logMesh.rotation.z=Math.PI/2;logRig.add(logMesh);
const cutEnd=new THREE.Mesh(new THREE.CircleGeometry(.16,12),new THREE.MeshStandardMaterial({color:0xc39a68,roughness:1}));cutEnd.position.set(.68,0,0);cutEnd.rotation.y=Math.PI/2;logRig.add(cutEnd);
logRig.position.set(.05,-.28,-.65);handRig.add(logRig);
let equipped='empty',carryingLog=false,swingTime=0,attackCooldown=0;
const inventory={wood:0,stone:0,plant:0};let hunger=100,thirst=100,health=100;
function updateHands(){hand.visible=equipped==='empty'&&!carryingLog;axeRig.visible=equipped==='axe'&&!carryingLog;logRig.visible=carryingLog;$('equipped-label').textContent=carryingLog?'🪵 Kłoda w rękach':equipped==='axe'?'🪓 Siekiera':'✋ Pusta ręka';$('log-count').textContent=carryingLog?'1/1':'0/1';}
function updateHud(){
  $('wood-count').textContent=inventory.wood;$('stone-count').textContent=inventory.stone;$('plant-count').textContent=inventory.plant;
  for(const [k,v] of Object.entries({health,hunger,thirst})){$(k+'-bar').style.width=v+'%';$(k+'-value').textContent=Math.round(v);}
  updateHands();
}
let toastTimer;
function toast(msg){toastEl.textContent=msg;toastEl.style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.style.opacity=0,1700);}
function requestLock(){renderer.domElement.requestPointerLock();}
let locked=false,started=false,paused=false,last=performance.now();
const keys={};
$('start-btn').addEventListener('click',()=>{started=true;startScreen.classList.add('hidden');requestLock();});
$('resume-btn').addEventListener('click',()=>{paused=false;pauseScreen.classList.add('hidden');requestLock();});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(started&&!locked){paused=true;pauseScreen.classList.remove('hidden');}});
document.addEventListener('mousemove',e=>{if(!locked)return;player.yaw-=e.movementX*.00215;player.pitch=clamp(player.pitch-e.movementY*.0018,-1.35,1.35);});
document.addEventListener('keydown',e=>{
  keys[e.code]=true;
  if(e.code==='Digit1'&&!carryingLog){equipped='axe';updateHands();toast('Wyposażono: siekiera');}
  if(e.code==='Digit2'&&!carryingLog){equipped='empty';updateHands();toast('Pusta ręka');}
  if(e.code==='KeyE'&&locked)interact();
  if(e.code==='KeyF'&&locked&&carryingLog)dropLog();
});
document.addEventListener('keyup',e=>keys[e.code]=false);
document.addEventListener('mousedown',e=>{if(e.button===0&&locked&&equipped==='axe'&&!carryingLog)chopTree();});

// Collision: resolve movement in small substeps, sliding around trunks and boulders.
function collides(x,z){
  for(const o of obstacles){if(o.type==='tree'&&!o.ref.active)continue;const dx=x-o.x,dz=z-o.z,min=o.r+player.radius;if(dx*dx+dz*dz<min*min)return true;}
  return false;
}
function moveWithCollision(dx,dz){
  const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.22));const sx=dx/steps,sz=dz/steps;
  for(let i=0;i<steps;i++){
    const nx=player.pos.x+sx,nz=player.pos.z+sz;
    if(!collides(nx,nz)) {player.pos.x=nx;player.pos.z=nz;}
    else {
      if(!collides(player.pos.x+sx,player.pos.z))player.pos.x+=sx;
      if(!collides(player.pos.x,player.pos.z+sz))player.pos.z+=sz;
    }
  }
}
function nearestResource(){
  let best=null,bestD=3.2;
  for(const r of resources){if(!r.active)continue;const d=Math.hypot(r.mesh.position.x-player.pos.x,r.mesh.position.z-player.pos.z);if(d<bestD){bestD=d;best=r;}}
  for(const l of logs){if(l.active){const d=Math.hypot(l.mesh.position.x-player.pos.x,l.mesh.position.z-player.pos.z);if(d<bestD){bestD=d;best=l;}}}
  return best;
}
function interact(){
  if(carryingLog){toast('Masz już jedną kłodę w rękach. Naciśnij F, aby ją odłożyć.');return;}
  const target=nearestResource();
  if(!target){toast('Nie ma nic do podniesienia w pobliżu.');return;}
  if(target.isLog){target.active=false;target.mesh.visible=false;carryingLog=true;updateHud();toast('Podniesiono jedną kłodę. Naciśnij F, aby odłożyć.');return;}
  target.active=false;target.mesh.visible=false;inventory[target.type]+=target.amount;updateHud();toast(`Zebrano: ${target.name} +${target.amount}`);
}
function dropLog(){
  carryingLog=false;const dir=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));
  const x=player.pos.x+dir.x*1.35,z=player.pos.z+dir.z*1.35;
  const mesh=makeLogMesh();mesh.position.set(x,heightAt(x,z)+.25,z);mesh.rotation.z=Math.PI/2;scene.add(mesh);
  logs.push({mesh,active:true,isLog:true});updateHud();toast('Odłożono kłodę.');
}
function makeLogMesh(){
  const g=new THREE.Group();const wood=new THREE.Mesh(new THREE.CylinderGeometry(.17,.18,1.4,10),new THREE.MeshStandardMaterial({color:0x79502f,roughness:1}));wood.rotation.z=Math.PI/2;wood.castShadow=true;g.add(wood);
  const endMat=new THREE.MeshStandardMaterial({color:0xc39a68,roughness:1});
  for(const x of [-.7,.7]){const end=new THREE.Mesh(new THREE.CircleGeometry(.17,12),endMat);end.position.x=x;end.rotation.y=Math.PI/2;g.add(end);}return g;
}
function chopTree(){
  if(attackCooldown>0)return;attackCooldown=.58;swingTime=.32;
  const origin=camera.position.clone(),dir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);
  let target=null,closest=4.2;
  for(const t of trees){if(!t.active)continue;const center=new THREE.Vector3(t.x,heightAt(t.x,t.z)+3,t.z);const to=center.clone().sub(origin);const along=to.dot(dir);if(along<0||along>4.2)continue;const side=to.addScaledVector(dir,-along).length();if(side<1.35&&along<closest){closest=along;target=t;}}
  if(!target){toast('Podejdź bliżej drzewa i wyceluj w pień.');return;}
  target.hp--;toast(target.hp>0?`Uderzenie! Wytrzymałość drzewa: ${target.hp}/3`:'Drzewo ścięte!');
  if(target.hp<=0){
    target.active=false;const idx=obstacles.findIndex(o=>o.ref===target);if(idx>=0)obstacles.splice(idx,1);
    target.falling=true;target.fallTime=0;
    const dx=target.x-player.pos.x,dz=target.z-player.pos.z;target.fallDir.set(dx,0,dz).normalize();
    const log=makeLogMesh();log.position.set(target.x,heightAt(target.x,target.z)+.25,target.z);log.rotation.y=rand(0,Math.PI);scene.add(log);
    logs.push({mesh:log,active:true,isLog:true});
    $('objective').querySelector('p').textContent='Drzewo upadło. Podejdź do kłody i naciśnij E — możesz nieść tylko jedną naraz.';
  }
}
function nearestPrompt(){
  if(carryingLog)return '<b>F</b> — odłóż kłodę (ręce zajęte)';
  const r=nearestResource();
  if(r)return r.isLog?'<b>E</b> — podnieś kłodę (1 sztuka)':'<b>E</b> — zbierz '+r.name;
  if(equipped==='axe')return '<b>LPM</b> — uderz siekierą w pień';
  return '<b>1</b> — wybierz siekierę · <b>2</b> — pusta ręka';
}
function updateWorld(dt,now){
  // Falling trees rotate down over a short, readable animation.
  for(const t of trees){if(!t.falling)continue;t.fallTime+=dt;const p=clamp(t.fallTime/1.35,0,1);t.mesh.rotation.z=t.fallDir.x*p*1.25;t.mesh.rotation.x=-t.fallDir.z*p*1.25;if(p>=1){t.falling=false;t.mesh.visible=false;}}
  // Rare chickens roam gently and turn around near the island edge.
  for(const c of chickens){c.timer-=dt;if(c.timer<=0){c.dir+=rand(-1.7,1.7);c.timer=rand(2,6);}const nx=c.mesh.position.x+Math.cos(c.dir)*c.speed*dt,nz=c.mesh.position.z+Math.sin(c.dir)*c.speed*dt;if(Math.hypot(nx,nz)<120&&!collides(nx,nz)){c.mesh.position.x=nx;c.mesh.position.z=nz;}else c.dir+=Math.PI*.7;c.mesh.position.y=heightAt(c.mesh.position.x,c.mesh.position.z);c.mesh.rotation.y=-c.dir;c.phase+=dt*8;c.mesh.children[0].position.y=.85+Math.sin(c.phase)*.025;}
  if(swingTime>0){swingTime=Math.max(0,swingTime-dt);const p=1-swingTime/.32;axeRig.rotation.x=Math.sin(p*Math.PI)*-.85;axeRig.rotation.z=Math.sin(p*Math.PI)*.35;}else{axeRig.rotation.set(0,0,0);}
  attackCooldown=Math.max(0,attackCooldown-dt);
  ocean.position.y=-2.25+Math.sin(now*.00035)*.09;
}
function tick(dt,now){
  if(!locked)return;
  const forward=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));
  const right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));
  const move=new THREE.Vector3();if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);
  if(move.lengthSq()>0){move.normalize();const running=keys.ShiftLeft||keys.ShiftRight;const speed=running?10.3:player.speed;moveWithCollision(move.x*speed*dt,move.z*speed*dt);}
  const dist=Math.hypot(player.pos.x,player.pos.z);if(dist>137){player.pos.x*=137/dist;player.pos.z*=137/dist;}
  player.pos.y=heightAt(player.pos.x,player.pos.z)+1.72;
  camera.position.copy(player.pos);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
  hunger=Math.max(0,hunger-dt*.035);thirst=Math.max(0,thirst-dt*.055);if(hunger===0||thirst===0)health=Math.max(0,health-dt*.18);
  updateHud();promptEl.innerHTML=nearestPrompt();promptEl.style.opacity=1;
  updateWorld(dt,now);
}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;if(started&&!paused)tick(dt,now);else if(!paused)updateWorld(dt,now);renderer.render(scene,camera);}
requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
updateHud();loading.style.display='none';
