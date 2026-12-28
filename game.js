import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

// ISLAND: LOST — standalone browser survival prototype.
const $=id=>document.getElementById(id);
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9bb7c0);
scene.fog=new THREE.FogExp2(0x9bb7c0,.00235);
const camera=new THREE.PerspectiveCamera(76,innerWidth/innerHeight,.08,850);
scene.add(camera);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.15;
document.body.prepend(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xd9edff,0x35402a,1.65));
const sun=new THREE.DirectionalLight(0xffdfb5,3.15);sun.position.set(-110,145,80);sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-190,right:190,top:190,bottom:-190});sun.shadow.bias=-.0002;scene.add(sun);
const fill=new THREE.DirectionalLight(0x9ab8c8,.55);fill.position.set(80,40,-90);scene.add(fill);
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const islandR=155;
function terrain(x,z){
 const r=Math.hypot(x,z),edge=clamp(1-r/islandR,0,1);
 const ridge=Math.sin(x*.022+Math.cos(z*.017))*6+Math.cos(z*.028-x*.012)*4+Math.sin((x+z)*.014)*3;
 const hills=Math.max(0,Math.sin(x*.035+z*.019))*8;
 return -2.4+edge*edge*(20+ridge+hills)+Math.sin(x*.12)*.35*edge+Math.cos(z*.1)*.35*edge;
}
function texture(base,palette,repeat){
 const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');x.fillStyle=base;x.fillRect(0,0,256,256);
 for(let i=0;i<8500;i++){x.globalAlpha=Math.random()*.15;x.fillStyle=palette[Math.floor(Math.random()*palette.length)];const s=rnd(1,5);x.fillRect(rnd(0,256),rnd(0,256),s,s);}x.globalAlpha=1;
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(repeat,repeat);t.colorSpace=THREE.SRGBColorSpace;return t;
}
const grass=texture('#526b42',['#263e2b','#81945a','#3e5936','#b0a477'],25);
const sand=texture('#b9a17a',['#e0c99a','#887b61','#d0b889'],14);
const soil=texture('#51483a',['#6c5a43','#302f28','#8b7557'],12);
const geo=new THREE.PlaneGeometry(330,330,250,250);geo.rotateX(-Math.PI/2);
for(let i=0;i<geo.attributes.position.count;i++){const p=geo.attributes.position;p.setY(i,terrain(p.getX(i),p.getZ(i)));}
geo.computeVertexNormals();
const land=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({map:grass,roughness:1}));land.receiveShadow=true;scene.add(land);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(1200,1200),new THREE.MeshStandardMaterial({color:0x286a7e,roughness:.22,metalness:.2}));sea.rotation.x=-Math.PI/2;sea.position.y=-2.5;scene.add(sea);
// Beaches are layered rings of sand patches, blending island into water.
const sandMat=new THREE.MeshStandardMaterial({map:sand,roughness:1});
for(let i=0;i<150;i++){const a=i/150*Math.PI*2,r=rnd(128,142),x=Math.cos(a)*r,z=Math.sin(a)*r;const m=new THREE.Mesh(new THREE.CircleGeometry(rnd(4,9),18),sandMat);m.rotation.x=-Math.PI/2;m.position.set(x,terrain(x,z)+.035,z);m.scale.set(rnd(.9,1.7),rnd(.5,1.1),1);scene.add(m);}
// Three winding river channels with stony banks and animated water.
const waterMat=new THREE.MeshStandardMaterial({color:0x4c9eac,roughness:.18,metalness:.25,transparent:true,opacity:.91});
const bankMat=new THREE.MeshStandardMaterial({map:soil,color:0xaaa18a,roughness:1});
function riverPath(n,t){if(n===0)return new THREE.Vector3(-125+250*t,terrain(-125+250*t,-35+Math.sin(t*7)*22)+.04,-35+Math.sin(t*7)*22);
if(n===1)return new THREE.Vector3(-45+Math.sin(t*8)*31,terrain(-45+Math.sin(t*8)*31,-130+260*t)+.06,-130+260*t);
return new THREE.Vector3(-125+250*t,terrain(-125+250*t,64+Math.sin(t*9+1)*20)+.05,64+Math.sin(t*9+1)*20);}
const rivers=[];
for(let n=0;n<3;n++){const pts=[];for(let i=0;i<=70;i++)pts.push(riverPath(n,i/70));const curve=new THREE.CatmullRomCurve3(pts);const b=new THREE.Mesh(new THREE.TubeGeometry(curve,160,3.4,8,false),bankMat);b.position.y=-.17;scene.add(b);const w=new THREE.Mesh(new THREE.TubeGeometry(curve,160,2.25,8,false),waterMat);w.position.y=.03;scene.add(w);rivers.push(w);}
// Rocks, trees, plants, collision volumes.
const treeTrunk=new THREE.MeshStandardMaterial({color:0x61452e,roughness:1});
const bark=new THREE.MeshStandardMaterial({color:0x806044,roughness:1});
const leafMats=[0x213c29,0x2d4d32,0x385b39,0x476a42,0x58774b].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
const rockMat=new THREE.MeshStandardMaterial({color:0x737b77,roughness:.96});
const trees=[],rocks=[],plants=[],logs=[],colliders=[],chickens=[];
function addTree(x,z,s=1){
 const g=new THREE.Group();g.position.set(x,terrain(x,z),z);g.scale.setScalar(s);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.3,.52,7,10,2),treeTrunk);trunk.position.y=3.5;trunk.castShadow=true;g.add(trunk);
 for(let k=0;k<6;k++){const branch=new THREE.Mesh(new THREE.CylinderGeometry(.07,.12,rnd(1.2,2.2),6),bark);branch.position.set(rnd(-.65,.65),rnd(3.2,5.3),rnd(-.65,.65));branch.rotation.z=rnd(-.8,.8);branch.rotation.x=rnd(-.8,.8);g.add(branch);}
 for(let k=0;k<7;k++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(rnd(1.8,2.8),1),leafMats[Math.floor(rnd(0,leafMats.length))]);crown.position.set(rnd(-1,1),rnd(5.3,8),rnd(-1,1));crown.scale.set(rnd(.8,1.25),rnd(.8,1.35),rnd(.8,1.2));crown.castShadow=true;g.add(crown);}
 scene.add(g);const t={mesh:g,x,z,s,hp:4,active:true,r:.82*s,fall:0,falling:false};trees.push(t);colliders.push({x,z,r:t.r+.5,kind:'tree',ref:t});
}
let tries=0;while(trees.length<330&&tries++<3500){const a=rnd(0,Math.PI*2),r=Math.sqrt(Math.random())*132,x=Math.cos(a)*r,z=Math.sin(a)*r;if(r<22)continue;if(Math.abs(z+35)<7||Math.abs(z-64)<7||Math.abs(x+45)<7)continue;addTree(x,z,rnd(.78,1.5));}
for(let i=0;i<170;i++){const a=rnd(0,Math.PI*2),r=rnd(10,135),x=Math.cos(a)*r,z=Math.sin(a)*r;const m=new THREE.Mesh(new THREE.DodecahedronGeometry(rnd(.55,1.6),1),rockMat);m.position.set(x,terrain(x,z)+.45,z);m.scale.set(rnd(.8,1.5),rnd(.55,1.1),rnd(.8,1.4));m.rotation.set(rnd(0,1),rnd(0,3),rnd(0,1));m.castShadow=true;m.receiveShadow=true;scene.add(m);rocks.push({mesh:m,x,z,active:true});colliders.push({x,z,r:.95,kind:'rock'});}
const plantMat=new THREE.MeshStandardMaterial({color:0x829b54,roughness:1});
for(let i=0;i<200;i++){const a=rnd(0,Math.PI*2),r=rnd(8,137),x=Math.cos(a)*r,z=Math.sin(a)*r,g=new THREE.Group();g.position.set(x,terrain(x,z),z);for(let j=0;j<5;j++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.13,1.15,5),plantMat);leaf.position.set(rnd(-.25,.25),.5,rnd(-.25,.25));leaf.rotation.z=rnd(-.5,.5);g.add(leaf);}scene.add(g);plants.push({mesh:g,x,z,active:true});}
// A wreck landmark and distant mountain silhouettes.
const wreck=new THREE.Group();wreck.position.set(18,terrain(18,-22),-22);const hull=new THREE.Mesh(new THREE.BoxGeometry(8,1.1,2.8),new THREE.MeshStandardMaterial({color:0x34433d,metalness:.25,roughness:.8}));hull.position.y=.65;hull.rotation.y=.35;hull.castShadow=true;wreck.add(hull);const mast=new THREE.Mesh(new THREE.CylinderGeometry(.08,.14,5,8),treeTrunk);mast.position.set(.5,3,0);wreck.add(mast);scene.add(wreck);
const mountainMat=new THREE.MeshStandardMaterial({color:0x58675f,roughness:1});
for(let i=0;i<9;i++){const a=i/9*Math.PI*2,r=205,m=new THREE.Mesh(new THREE.ConeGeometry(rnd(18,32),rnd(35,65),7),mountainMat);m.position.set(Math.cos(a)*r,10,Math.sin(a)*r);m.rotation.y=rnd(0,4);scene.add(m);}
// Rare wandering chickens (three on the entire island).
function chicken(x,z){const g=new THREE.Group(),white=new THREE.MeshStandardMaterial({color:0xe9e1d0,roughness:1}),orange=new THREE.MeshStandardMaterial({color:0xc98638}),red=new THREE.MeshStandardMaterial({color:0xb74435});const body=new THREE.Mesh(new THREE.SphereGeometry(.45,12,10),white);body.scale.set(1.3,.85,.85);body.position.y=.8;g.add(body);const head=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),white);head.position.set(.35,1.2,.08);g.add(head);const beak=new THREE.Mesh(new THREE.ConeGeometry(.08,.22,6),orange);beak.rotation.z=-Math.PI/2;beak.position.set(.53,1.17,.08);g.add(beak);const comb=new THREE.Mesh(new THREE.SphereGeometry(.09,8,8),red);comb.position.set(.34,1.4,.08);g.add(comb);for(const side of [-1,1]){const leg=new THREE.Mesh(new THREE.CylinderGeometry(.03,.04,.3,6),orange);leg.position.set(-.05,.2,side*.17);g.add(leg);}g.position.set(x,terrain(x,z),z);scene.add(g);chickens.push({mesh:g,dir:rnd(0,6.28),timer:rnd(1,5),speed:rnd(.5,.8),phase:rnd(0,6)});}
for(let i=0;i<3;i++){const a=rnd(0,6.28),r=rnd(38,112);chicken(Math.cos(a)*r,Math.sin(a)*r);}
// Player camera and first-person arms/tools.
const player={x:0,z:16,yaw:Math.PI,pitch:0,r:.43,speed:7.2};
camera.position.set(0,terrain(0,16)+1.72,16);
const skin=new THREE.MeshStandardMaterial({color:0xb98160,roughness:.82}),sleeve=new THREE.MeshStandardMaterial({color:0x394b43,roughness:1});
const arms=new THREE.Group();arms.position.set(.48,-.48,-.8);camera.add(arms);
function makeHand(){const g=new THREE.Group();const sleeveMesh=new THREE.Mesh(new THREE.CylinderGeometry(.09,.13,.48,10),sleeve);sleeveMesh.rotation.x=-.8;sleeveMesh.position.set(0,-.17,.04);g.add(sleeveMesh);const palm=new THREE.Mesh(new THREE.BoxGeometry(.19,.17,.12),skin);palm.position.set(0,.04,-.1);g.add(palm);for(let i=0;i<4;i++){const f=new THREE.Mesh(new THREE.CapsuleGeometry(.022,.11,3,6),skin);f.position.set(-.065+i*.043,-.055,-.17);g.add(f);}return g;}
const bareHand=makeHand();arms.add(bareHand);
const axe=new THREE.Group();axe.visible=false;const woodMat=new THREE.MeshStandardMaterial({color:0x76502f,roughness:1}),metalMat=new THREE.MeshStandardMaterial({color:0x899391,metalness:.75,roughness:.28});
const haft=new THREE.Mesh(new THREE.CylinderGeometry(.045,.06,.82,9),woodMat);haft.rotation.x=-.92;haft.position.set(0,.04,-.03);axe.add(haft);
const head=new THREE.Mesh(new THREE.BoxGeometry(.36,.25,.13),metalMat);head.position.set(.15,.31,-.03);head.rotation.z=-.2;axe.add(head);const edge=new THREE.Mesh(new THREE.BoxGeometry(.07,.27,.15),new THREE.MeshStandardMaterial({color:0xc4cbc6,metalness:.85,roughness:.2}));edge.position.set(.34,.31,-.03);axe.add(edge);axe.add(makeHand());arms.add(axe);
const heldLog=new THREE.Group();heldLog.visible=false;const heldWood=new THREE.Mesh(new THREE.CylinderGeometry(.17,.18,1.45,12),woodMat);heldWood.rotation.z=Math.PI/2;heldLog.add(heldWood);heldLog.position.set(.08,-.28,-.7);arms.add(heldLog);
let equipped='axe',carrying=false,swing=0,cooldown=0;
const inventory={wood:0,stone:0,plant:0};let health=100,food=100,water=100;
function updateHands(){bareHand.visible=equipped==='hand'&&!carrying;axe.visible=equipped==='axe'&&!carrying;heldLog.visible=carrying;$('handState').textContent=carrying?'🪵 NIESIESZ JEDNĄ KŁODĘ':equipped==='axe'?'🪓 SIEKIERA W RĘKU':'✋ PUSTA RĘKA';document.querySelectorAll('.slot').forEach((s,i)=>s.classList.toggle('selected',(i===0&&equipped==='axe'&&!carrying)||(i===1&&equipped==='hand'&&!carrying)||(i===2&&carrying)));}
function makeLog(){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.CylinderGeometry(.18,.19,1.55,12),woodMat);m.rotation.z=Math.PI/2;m.castShadow=true;g.add(m);const endmat=new THREE.MeshStandardMaterial({color:0xc29b6c,roughness:1});for(const x of [-.775,.775]){const e=new THREE.Mesh(new THREE.CircleGeometry(.18,12),endmat);e.position.x=x;e.rotation.y=Math.PI/2;g.add(e);}scene.add(g);return g;}
function toast(msg){const el=$('toast');el.textContent=msg;el.style.opacity=1;clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.style.opacity=0,1700);}
function collides(x,z){for(const c of colliders){if(c.kind==='tree'&&!c.ref.active)continue;const dx=x-c.x,dz=z-c.z;if(dx*dx+dz*dz<(c.r+player.r)**2)return true;}return false;}
function move(dx,dz){const steps=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.18)),sx=dx/steps,sz=dz/steps;for(let i=0;i<steps;i++){let nx=player.x+sx,nz=player.z+sz;if(!collides(nx,nz)){player.x=nx;player.z=nz;}else{if(!collides(player.x+sx,player.z))player.x+=sx;if(!collides(player.x,player.z+sz))player.z+=sz;}}}
function nearest(){let found=null,dmin=3.1;for(const list of [logs,rocks.map(r=>({...r,type:'stone'})),plants.map(p=>({...p,type:'plant'}))])for(const o of list){if(!o.active)continue;const x=o.x??o.mesh.position.x,z=o.z??o.mesh.position.z,d=Math.hypot(x-player.x,z-player.z);if(d<dmin){dmin=d;found=o;}}return found;}
function interact(){if(carrying){toast('Masz już jedną kłodę. Odłóż ją klawiszem F.');return;}const o=nearest();if(!o){toast('Podejdź bliżej przedmiotu.');return;}if(o.type==='log'){o.active=false;o.mesh.visible=false;carrying=true;updateHands();toast('Podniosłeś jedną kłodę.');}else{o.active=false;o.mesh.visible=false;inventory[o.type]++;toast(o.type==='stone'?'Zebrano kamień.':'Zebrano roślinę.');}}
function dropLog(){if(!carrying)return;carrying=false;const dir=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));const x=player.x+dir.x*1.35,z=player.z+dir.z*1.35;const mesh=makeLog();mesh.position.set(x,terrain(x,z)+.3,z);mesh.rotation.y=rnd(0,6.28);logs.push({mesh,x,z,active:true,type:'log'});updateHands();toast('Odłożono kłodę.');}
function chop(){if(cooldown>0||equipped!=='axe'||carrying)return;cooldown=.55;swing=.38;const dir=new THREE.Vector3(0,0,-1).applyQuaternion(camera.quaternion);let target=null,best=4.2;for(const t of trees){if(!t.active)continue;const center=new THREE.Vector3(t.x,terrain(t.x,t.z)+3,t.z),v=center.clone().sub(camera.position),along=v.dot(dir);if(along<0||along>4.2)continue;const side=v.addScaledVector(dir,-along).length();if(side<1.3&&along<best){best=along;target=t;}}if(!target){toast('Wyceluj w pień drzewa z bliska.');return;}target.hp--;toast(target.hp>0?`Uderzenie w pień · ${target.hp}/4`:'Drzewo upada!');if(target.hp<=0){target.active=false;target.falling=true;target.fallTime=0;target.fallDir=new THREE.Vector3(target.x-player.x,0,target.z-player.z).normalize();colliders.splice(colliders.findIndex(c=>c.ref===target),1);const log=makeLog();log.position.set(target.x,terrain(target.x,target.z)+.28,target.z);logs.push({mesh:log,x:target.x,z:target.z,active:true,type:'log'});$('objective').textContent='Zdobądź zasoby i przygotuj miejsce na obóz.';}}
function prompt(){if(carrying)return '<strong>F</strong> — odłóż kłodę';const o=nearest();if(o)return o.type==='log'?'<strong>E</strong> — podnieś kłodę (limit 1)':'<strong>E</strong> — zbierz '+(o.type==='stone'?'kamień':'roślinę');return equipped==='axe'?'<strong>LPM</strong> — uderz siekierą w pień':'<strong>1</strong> — siekiera · <strong>2</strong> — pusta ręka';}
function update(dt,time){const f=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw)),r=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw)),v=new THREE.Vector3();if(keys.KeyW)v.add(f);if(keys.KeyS)v.sub(f);if(keys.KeyD)v.add(r);if(keys.KeyA)v.sub(r);if(v.lengthSq()){v.normalize();const sp=(keys.ShiftLeft||keys.ShiftRight)?10.5:player.speed;move(v.x*sp*dt,v.z*sp*dt);}const dist=Math.hypot(player.x,player.z);if(dist>145){player.x*=145/dist;player.z*=145/dist;}camera.position.set(player.x,terrain(player.x,player.z)+1.72,player.z);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
 for(const t of trees){if(!t.falling)continue;t.fallTime+=dt;const p=clamp(t.fallTime/1.45,0,1);t.mesh.rotation.z=t.fallDir.x*p*1.2;t.mesh.rotation.x=-t.fallDir.z*p*1.2;if(p>=1){t.falling=false;t.mesh.visible=false;}}
 for(const c of chickens){c.timer-=dt;if(c.timer<=0){c.dir+=rnd(-1.6,1.6);c.timer=rnd(2,6);}const nx=c.mesh.position.x+Math.cos(c.dir)*c.speed*dt,nz=c.mesh.position.z+Math.sin(c.dir)*c.speed*dt;if(Math.hypot(nx,nz)<132&&!collides(nx,nz)){c.mesh.position.x=nx;c.mesh.position.z=nz;}else c.dir+=Math.PI*.8;c.mesh.position.y=terrain(c.mesh.position.x,c.mesh.position.z);c.mesh.rotation.y=-c.dir;c.phase+=dt*8;c.mesh.children[0].position.y=.8+Math.sin(c.phase)*.025;}
 if(swing>0){swing=Math.max(0,swing-dt);const p=1-swing/.38;axe.rotation.x=Math.sin(p*Math.PI)*-.95;axe.rotation.z=Math.sin(p*Math.PI)*.3;}else axe.rotation.set(0,0,0);cooldown=Math.max(0,cooldown-dt);for(const w of rivers)w.material.opacity=.86+Math.sin(time*.001)*.04;sea.position.y=-2.5+Math.sin(time*.0003)*.08;
 food=Math.max(0,food-dt*.025);water=Math.max(0,water-dt*.04);if(food===0||water===0)health=Math.max(0,health-dt*.1);
 $('healthFill').style.width=health+'%';$('foodFill').style.width=food+'%';$('waterFill').style.width=water+'%';$('interact').innerHTML=prompt();$('interact').style.opacity=1;updateHands();}
const keys={};let started=false,locked=false,paused=false,last=performance.now();
$('play').addEventListener('click',()=>{started=true;$('menu').classList.add('hidden');$('hud').classList.remove('hidden');renderer.domElement.requestPointerLock();});
$('resume').addEventListener('click',()=>{paused=false;$('pause').classList.add('hidden');renderer.domElement.requestPointerLock();});
$('restart').addEventListener('click',()=>location.reload());
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(started&&!locked&&!paused){paused=true;$('pause').classList.remove('hidden');}});
document.addEventListener('mousemove',e=>{if(!locked)return;player.yaw-=e.movementX*.0022;player.pitch=clamp(player.pitch-e.movementY*.0018,-1.35,1.35);});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(e.code==='Digit1'&&!carrying){equipped='axe';updateHands();}if(e.code==='Digit2'&&!carrying){equipped='hand';updateHands();}if(e.code==='KeyE'&&locked)interact();if(e.code==='KeyF'&&locked)dropLog();});
document.addEventListener('keyup',e=>keys[e.code]=false);document.addEventListener('mousedown',e=>{if(e.button===0&&locked)chop();});
function loop(now){requestAnimationFrame(loop);const dt=Math.min((now-last)/1000,.05);last=now;if(locked&&!paused)update(dt,now);renderer.render(scene,camera);}
requestAnimationFrame(loop);
addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
updateHands();$('boot').style.display='none';
