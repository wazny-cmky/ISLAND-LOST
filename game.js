import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js';

const loading=document.getElementById('loading');
const startScreen=document.getElementById('start-screen');
const pauseScreen=document.getElementById('pause');
const promptEl=document.getElementById('prompt');
const toastEl=document.getElementById('toast');
const scene=new THREE.Scene();
scene.background=new THREE.Color(0x9db7c0);
scene.fog=new THREE.FogExp2(0x9db7c0,0.0085);
const camera=new THREE.PerspectiveCamera(74,innerWidth/innerHeight,.1,450);
camera.position.set(0,2,12);
const renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
document.body.prepend(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xc9e5ed,0x35402a,2.0));
const sun=new THREE.DirectionalLight(0xffe1b4,3.0);sun.position.set(-45,65,20);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-90;sun.shadow.camera.right=90;sun.shadow.camera.top=90;sun.shadow.camera.bottom=-90;scene.add(sun);

const rand=(a,b)=>a+Math.random()*(b-a);
const terrainGeo=new THREE.PlaneGeometry(190,190,150,150);
terrainGeo.rotateX(-Math.PI/2);
const pos=terrainGeo.attributes.position;
function heightAt(x,z){const r=Math.sqrt(x*x+z*z);const edge=Math.max(0,1-r/88);const hills=Math.sin(x*.075)*2.1+Math.cos(z*.09)*1.8+Math.sin((x+z)*.045)*2.5;return Math.max(-1.5,edge*edge*15+hills*edge-1.1);}
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,heightAt(x,z));}
terrainGeo.computeVertexNormals();
const ground=new THREE.Mesh(terrainGeo,new THREE.MeshStandardMaterial({color:0x536d43,roughness:1}));ground.receiveShadow=true;scene.add(ground);
const ocean=new THREE.Mesh(new THREE.PlaneGeometry(700,700),new THREE.MeshStandardMaterial({color:0x286a7b,roughness:.34,metalness:.12}));ocean.rotation.x=-Math.PI/2;ocean.position.y=-1.9;scene.add(ocean);
const sandMat=new THREE.MeshStandardMaterial({color:0xc2aa7c,roughness:1});
for(let i=0;i<36;i++){const a=i/36*Math.PI*2;const r=rand(65,77);const x=Math.cos(a)*r,z=Math.sin(a)*r;const patch=new THREE.Mesh(new THREE.CircleGeometry(rand(5,9),18),sandMat);patch.rotation.x=-Math.PI/2;patch.position.set(x,heightAt(x,z)+.04,z);patch.scale.set(1,rand(.55,1),1);scene.add(patch);}

const trunkMat=new THREE.MeshStandardMaterial({color:0x55402b,roughness:1});
const leafMats=[0x263f2a,0x315338,0x3d6040,0x4b6944].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:1}));
const rockMat=new THREE.MeshStandardMaterial({color:0x747b76,roughness:1});
const resources=[];
function addTree(x,z,scale=1){const y=heightAt(x,z);const group=new THREE.Group();group.position.set(x,y,z);group.scale.setScalar(scale);const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.38,4.2,7),trunkMat);trunk.position.y=2.1;trunk.castShadow=true;group.add(trunk);for(let j=0;j<3;j++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(rand(2.0,2.8),1),leafMats[Math.floor(rand(0,leafMats.length))]);crown.position.set(rand(-.55,.55),3.7+j*1.25,rand(-.55,.55));crown.scale.set(1,1.05,.95);crown.castShadow=true;group.add(crown);}scene.add(group);resources.push({mesh:group,type:'wood',name:'Drzewo',amount:rand(2,4)|0,active:true});}
for(let i=0;i<155;i++){const a=rand(0,Math.PI*2),r=Math.sqrt(Math.random())*67;const x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x,z)<13)continue;addTree(x,z,rand(.7,1.35));}
for(let i=0;i<65;i++){const a=rand(0,Math.PI*2),r=rand(9,68),x=Math.cos(a)*r,z=Math.sin(a)*r,y=heightAt(x,z);const rock=new THREE.Mesh(new THREE.DodecahedronGeometry(rand(.55,1.5),1),rockMat);rock.position.set(x,y+.45,z);rock.scale.set(rand(.8,1.5),rand(.5,1.1),rand(.8,1.3));rock.rotation.set(rand(0,1),rand(0,3),rand(0,1));rock.castShadow=true;rock.receiveShadow=true;scene.add(rock);resources.push({mesh:rock,type:'stone',name:'Kamień',amount:1,active:true});}
const plantMat=new THREE.MeshStandardMaterial({color:0x78914d,roughness:1});
for(let i=0;i<80;i++){const a=rand(0,Math.PI*2),r=rand(8,67),x=Math.cos(a)*r,z=Math.sin(a)*r,y=heightAt(x,z);const g=new THREE.Group();g.position.set(x,y,z);for(let j=0;j<4;j++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.12,1.1,5),plantMat);leaf.position.set(rand(-.25,.25),.48,rand(-.25,.25));leaf.rotation.z=rand(-.5,.5);g.add(leaf);}scene.add(g);resources.push({mesh:g,type:'plant',name:'Roślina',amount:1,active:true});}
// A few distant rocky ridges and a simple wreck silhouette
const mountainMat=new THREE.MeshStandardMaterial({color:0x59665b,roughness:1});
for(let i=0;i<9;i++){const a=rand(0,6.28),r=rand(48,63),x=Math.cos(a)*r,z=Math.sin(a)*r;const m=new THREE.Mesh(new THREE.ConeGeometry(rand(5,10),rand(8,16),7),mountainMat);m.position.set(x,heightAt(x,z)+4,z);m.castShadow=true;scene.add(m);}
const wreck=new THREE.Group();wreck.position.set(8,heightAt(8, -8),-8);const hull=new THREE.Mesh(new THREE.BoxGeometry(5,.8,1.6),new THREE.MeshStandardMaterial({color:0x333d3a,metalness:.45,roughness:.7}));hull.position.y=.6;hull.rotation.y=.3;wreck.add(hull);const mast=new THREE.Mesh(new THREE.CylinderGeometry(.08,.1,4,8),trunkMat);mast.position.set(.5,2.5,0);wreck.add(mast);scene.add(wreck);

const player={pos:new THREE.Vector3(0,heightAt(0,12)+1.7,12),yaw:Math.PI,pitch:0,velocity:new THREE.Vector3(),speed:7.5};
camera.position.copy(player.pos);
const keys={};let locked=false,started=false,paused=false;let last=performance.now();let toastTimer;
const inventory={wood:0,stone:0,plant:0};let hunger=100,thirst=100,health=100;
function updateHud(){for(const [k,v] of Object.entries(inventory))document.getElementById(k+'-count').textContent=v;for(const [k,v] of Object.entries({health,hunger,thirst})){document.getElementById(k+'-bar').style.width=v+'%';document.getElementById(k+'-value').textContent=Math.round(v);}}
function toast(msg){toastEl.textContent=msg;toastEl.style.opacity=1;clearTimeout(toastTimer);toastTimer=setTimeout(()=>toastEl.style.opacity=0,1700);}
function lock(){renderer.domElement.requestPointerLock();}
document.getElementById('start-btn').addEventListener('click',()=>{started=true;startScreen.classList.add('hidden');lock();});
document.getElementById('resume-btn').addEventListener('click',()=>{paused=false;pauseScreen.classList.add('hidden');lock();});
document.addEventListener('pointerlockchange',()=>{locked=document.pointerLockElement===renderer.domElement;if(started&&!locked){paused=true;pauseScreen.classList.remove('hidden');}});
document.addEventListener('mousemove',e=>{if(!locked)return;player.yaw-=e.movementX*.0022;player.pitch-=e.movementY*.0018;player.pitch=THREE.MathUtils.clamp(player.pitch,-1.35,1.35);});
document.addEventListener('keydown',e=>{keys[e.code]=true;if(['Space','ArrowUp','ArrowDown'].includes(e.code))e.preventDefault();if(e.code==='KeyE'&&locked)gather();});
document.addEventListener('keyup',e=>keys[e.code]=false);
function gather(){let best=null,bestD=3.25;for(const r of resources){if(!r.active)continue;const d=r.mesh.position.distanceTo(player.pos);if(d<bestD){bestD=d;best=r;}}if(!best){toast('Podejdź bliżej do zasobu.');return;}best.active=false;best.mesh.visible=false;inventory[best.type]+=best.amount;updateHud();toast(`Zebrano: ${best.name} +${best.amount}`);const total=inventory.wood+inventory.stone+inventory.plant;if(total>=5)document.querySelector('#objective p').textContent='Dobra robota. Zbadaj linię brzegową i wypatruj kolejnych zasobów.';}
function nearest(){let best=null,dmin=3.25;for(const r of resources){if(!r.active)continue;const d=r.mesh.position.distanceTo(player.pos);if(d<dmin){dmin=d;best=r;}}return best;}
function tick(dt){if(!locked)return;const forward=new THREE.Vector3(-Math.sin(player.yaw),0,-Math.cos(player.yaw));const right=new THREE.Vector3(Math.cos(player.yaw),0,-Math.sin(player.yaw));const move=new THREE.Vector3();if(keys.KeyW)move.add(forward);if(keys.KeyS)move.sub(forward);if(keys.KeyD)move.add(right);if(keys.KeyA)move.sub(right);if(move.lengthSq()>0){move.normalize();const speed=keys.ShiftLeft||keys.ShiftRight?11:player.speed;player.pos.addScaledVector(move,speed*dt);}const dist=Math.hypot(player.pos.x,player.pos.z);if(dist>82){player.pos.x*=82/dist;player.pos.z*=82/dist;toast('Ocean jest zbyt głęboki.');}player.pos.y=heightAt(player.pos.x,player.pos.z)+1.7;camera.position.copy(player.pos);camera.rotation.order='YXZ';camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;hunger=Math.max(0,hunger-dt*.055);thirst=Math.max(0,thirst-dt*.085);if(hunger===0||thirst===0)health=Math.max(0,health-dt*.25);updateHud();const n=nearest();if(n){promptEl.innerHTML=`Naciśnij <b>E</b>, aby zebrać: ${n.name}`;promptEl.style.opacity=1;}else promptEl.style.opacity=0;}
function animate(now){requestAnimationFrame(animate);const dt=Math.min((now-last)/1000,.05);last=now;if(started&&!paused)tick(dt);ocean.position.y=-1.9+Math.sin(now*.0004)*.08;renderer.render(scene,camera);}
requestAnimationFrame(animate);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});
updateHud();loading.style.display='none';
