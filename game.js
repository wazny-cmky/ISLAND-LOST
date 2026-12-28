import * as THREE from "three";

const $ = id => document.getElementById(id);
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x9a8572);
scene.fog = new THREE.FogExp2(0x8e8879, 0.0065);
const camera = new THREE.PerspectiveCamera(76, innerWidth/innerHeight, .1, 650);
camera.position.set(0,2,12);
const renderer = new THREE.WebGLRenderer({antialias:true, powerPreference:"high-performance"});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,1.7));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.28;
renderer.physicallyCorrectLights = true;
$("game").appendChild(renderer.domElement);

scene.add(new THREE.HemisphereLight(0xdce9e7,0x29351f,1.15));
const sun = new THREE.DirectionalLight(0xffc27a,3.2);
sun.position.set(-75,42,55); sun.castShadow=true;
sun.shadow.mapSize.set(2048,2048);
sun.shadow.camera.left=-100; sun.shadow.camera.right=100; sun.shadow.camera.top=100; sun.shadow.camera.bottom=-100;
sun.shadow.bias=-.0002; sun.shadow.normalBias=.035; sun.shadow.radius=4; scene.add(sun);
const sunBall = new THREE.Mesh(new THREE.SphereGeometry(5,24,16), new THREE.MeshBasicMaterial({color:0xffd18a}));
sunBall.position.set(-125,42,-160); scene.add(sunBall);
const sunGlow = new THREE.Mesh(new THREE.SphereGeometry(11,24,16), new THREE.MeshBasicMaterial({color:0xffa45a,transparent:true,opacity:.13,depthWrite:false}));
sunGlow.position.copy(sunBall.position); scene.add(sunGlow);
const floorTexture = new THREE.TextureLoader().load('assets/forest-floor.png');
floorTexture.wrapS=floorTexture.wrapT=THREE.RepeatWrapping; floorTexture.repeat.set(18,18); floorTexture.colorSpace=THREE.SRGBColorSpace;
const barkCanvas=document.createElement('canvas'); barkCanvas.width=256; barkCanvas.height=512;
const bc=barkCanvas.getContext('2d'); bc.fillStyle='#59402c';bc.fillRect(0,0,256,512);
for(let i=0;i<190;i++){const x=Math.random()*256,w=1+Math.random()*5;bc.fillStyle=`rgba(${45+Math.random()*50|0},${25+Math.random()*35|0},${12+Math.random()*22|0},${.15+Math.random()*.35})`;bc.fillRect(x,0,w,512);}
const barkTexture=new THREE.CanvasTexture(barkCanvas);barkTexture.wrapS=barkTexture.wrapT=THREE.RepeatWrapping;barkTexture.repeat.set(1,2);
const mats = {
  grass:new THREE.MeshStandardMaterial({map:floorTexture,color:0xb6c59c,roughness:1}),
  sand:new THREE.MeshStandardMaterial({color:0xc2a675,roughness:1}),
  bark:new THREE.MeshStandardMaterial({map:barkTexture,color:0xb99b7c,roughness:1}),
  leaf:new THREE.MeshStandardMaterial({color:0x284d32,roughness:.95}),
  leaf2:new THREE.MeshStandardMaterial({color:0x3e6338,roughness:.95}),
  rock:new THREE.MeshStandardMaterial({color:0x777b70,roughness:1}),
  wood:new THREE.MeshStandardMaterial({color:0x956b3e,roughness:.9}),
  water:new THREE.MeshPhysicalMaterial({color:0x4a9da0,roughness:.16,metalness:.05,transparent:true,opacity:.84,clearcoat:.9,clearcoatRoughness:.12}),
  white:new THREE.MeshStandardMaterial({color:0xe9e3ce,roughness:.85})
};
const islandRadius=105, obstacles=[], trees=[], logs=[], buildings=[], pickups=[];
function seeded(n){let x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)}
function terrainHeight(x,z){
  const d=Math.sqrt(x*x+z*z);
  const hills=Math.sin(x*.047)*2.8+Math.cos(z*.052)*2.2+Math.sin((x+z)*.03)*2.6;
  const center=Math.max(0,1-d/110);
  return Math.max(-1.3, hills*center + Math.sin(x*.12+z*.04)*.35 - Math.max(0,d-82)*.15);
}
const groundGeo=new THREE.PlaneGeometry(230,230,150,150);
groundGeo.rotateX(-Math.PI/2);
const pos=groundGeo.attributes.position;
for(let i=0;i<pos.count;i++){const x=pos.getX(i),z=pos.getZ(i);pos.setY(i,terrainHeight(x,z));}
groundGeo.computeVertexNormals();
const ground=new THREE.Mesh(groundGeo,mats.grass);ground.receiveShadow=true;scene.add(ground);
const sea=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.MeshStandardMaterial({color:0x347e89,roughness:.25,metalness:.15}));
sea.rotation.x=-Math.PI/2;sea.position.y=-1.8;scene.add(sea);
const shore=new THREE.Mesh(new THREE.RingGeometry(79,94,100),mats.sand);shore.rotation.x=-Math.PI/2;shore.position.y=-.85;scene.add(shore);

// Distant rocky silhouettes
for(let i=0;i<18;i++){
 const a=i/18*Math.PI*2,r=155+seeded(i+5)*35,h=18+seeded(i+44)*38;
 const m=new THREE.Mesh(new THREE.ConeGeometry(12+seeded(i+80)*15,h,7),new THREE.MeshStandardMaterial({color:0x52615b,roughness:1}));
 m.position.set(Math.cos(a)*r,h/2-2,Math.sin(a)*r);m.rotation.z=(seeded(i+10)-.5)*.3;m.castShadow=true;scene.add(m);
}
// River ribbons
for(let r=0;r<3;r++){
 const pts=[];
 for(let i=0;i<34;i++){const t=i/33;let x=(r-1)*23+Math.sin(t*7+r)*8,z=-76+t*150;pts.push(new THREE.Vector3(x,terrainHeight(x,z)+.08,z));}
 const curve=new THREE.CatmullRomCurve3(pts);
 const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,100,1.35,8,false),mats.water);scene.add(mesh);
}

function makeTree(x,z,scale=1){
 const y=terrainHeight(x,z),g=new THREE.Group();g.position.set(x,y,z);g.scale.setScalar(scale);
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.32,.62,6.2,12,5),mats.bark);trunk.position.y=3.1;trunk.castShadow=true;trunk.receiveShadow=true;g.add(trunk);
 for(let j=0;j<5;j++){const b=new THREE.Mesh(new THREE.CylinderGeometry(.075,.17,3.1,8),mats.bark);b.position.set((j%2?1:-1)*.85,4.35,(j<2?1:-1)*.65);b.rotation.z=(j%2?-.75:.75);b.rotation.x=(j<2?.55:-.55);b.castShadow=true;g.add(b);}
 for(let j=0;j<8;j++){const crown=new THREE.Mesh(new THREE.IcosahedronGeometry(1.35+seeded(j+31)*1.15,2),j%3===0?mats.leaf2:mats.leaf);crown.position.set((seeded(x+j*3)-.5)*5,5.2+seeded(j+91)*3.2,(seeded(z+j*7)-.5)*5);crown.scale.set(1.15,.72+seeded(j+4)*.35,1.05);crown.castShadow=true;g.add(crown);}
 for(let j=0;j<4;j++){const root=new THREE.Mesh(new THREE.CylinderGeometry(.04,.23,1.8,7),mats.bark);root.position.set((j%2?1:-1)*.5,.25,(j<2?1:-1)*.5);root.rotation.z=(j%2?-.45:.45);root.castShadow=true;g.add(root);}
 scene.add(g);
 const t={x,z,group:g,hp:100,max:100,scale,alive:true,fall:0,logMade:false,felling:false,fallStart:0};trees.push(t);obstacles.push({x,z,r:1.05*scale,tree:t});return t;
}
let treeCount=0;
for(let i=0;i<175;i++){const a=seeded(i+2)*Math.PI*2,r=13+seeded(i+500)*69,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x,z)<76){makeTree(x,z,.72+seeded(i+80)*.65);treeCount++;}}
function makeRock(x,z,s=1){const m=new THREE.Mesh(new THREE.DodecahedronGeometry(s,1),mats.rock);m.position.set(x,terrainHeight(x,z)+s*.45,z);m.scale.set(1,.7,.85);m.rotation.set(seeded(x)*1.5,seeded(z)*3,0);m.castShadow=true;m.receiveShadow=true;scene.add(m);obstacles.push({x,z,r:s*.85,rock:m});}
for(let i=0;i<115;i++){const a=seeded(i+900)*Math.PI*2,r=8+seeded(i+1200)*75,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x,z)<80)makeRock(x,z,.35+seeded(i+44)*.85);}
for(let i=0;i<125;i++){const a=seeded(i+2000)*Math.PI*2,r=8+seeded(i+3000)*72,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x,z)>80)continue;const plant=new THREE.Group();plant.position.set(x,terrainHeight(x,z),z);for(let k=0;k<4;k++){const leaf=new THREE.Mesh(new THREE.ConeGeometry(.12,.95+seeded(i+k)*.65,5),mats.leaf2);leaf.position.set(Math.cos(k*Math.PI/2)*.35,.35,Math.sin(k*Math.PI/2)*.35);leaf.rotation.z=Math.cos(k*Math.PI/2)*.85;leaf.rotation.x=Math.sin(k*Math.PI/2)*.55;leaf.castShadow=true;plant.add(leaf);}scene.add(plant);}

function makeLog(x,z,amount=1){
 const g=new THREE.Group();const body=new THREE.Mesh(new THREE.CylinderGeometry(.22,.22,2.5,10),mats.wood);body.rotation.z=Math.PI/2;body.position.y=.23;body.castShadow=true;g.add(body);
 for(const xx of [-1.25,1.25]){const cap=new THREE.Mesh(new THREE.CircleGeometry(.21,12),new THREE.MeshStandardMaterial({color:0xc39a65}));cap.position.set(xx,.23,0);cap.rotation.y=xx>0?Math.PI/2:-Math.PI/2;g.add(cap);}
 g.position.set(x,terrainHeight(x,z)+.1,z);scene.add(g);const item={group:g,x,z,amount};logs.push(item);return item;
}
function makePickup(x,z,type){const mesh=new THREE.Mesh(new THREE.DodecahedronGeometry(.25,0),type==="stone"?mats.rock:new THREE.MeshStandardMaterial({color:0x6d9a43}));mesh.position.set(x,terrainHeight(x,z)+.35,z);mesh.castShadow=true;scene.add(mesh);pickups.push({mesh,x,z,type});}
for(let i=0;i<70;i++){const a=seeded(i+77)*Math.PI*2,r=10+seeded(i+400)*72,x=Math.cos(a)*r,z=Math.sin(a)*r;if(Math.hypot(x,z)<78)makePickup(x,z,i%3===0?"fiber":"stone");}

// Hand and tool models
const hand=new THREE.Group();camera.add(hand);hand.position.set(.48,-.48,-.85);
const skin=new THREE.MeshStandardMaterial({color:0xb98460,roughness:.9}),metal=new THREE.MeshStandardMaterial({color:0x4c4b43,metalness:.55,roughness:.5});
const arm=new THREE.Mesh(new THREE.CylinderGeometry(.105,.16,.68,12),skin);arm.rotation.z=-.32;arm.position.set(-.02,-.18,.1);hand.add(arm);
const palm=new THREE.Mesh(new THREE.BoxGeometry(.24,.22,.13),skin);palm.position.set(.07,.08,-.03);palm.rotation.z=-.18;hand.add(palm);
for(let f=0;f<4;f++){const finger=new THREE.Mesh(new THREE.CapsuleGeometry(.035,.12,4,8),skin);finger.position.set(.15+f*.025,.015,-.09+f*.045);finger.rotation.z=-.35;hand.add(finger);}
const thumb=new THREE.Mesh(new THREE.CapsuleGeometry(.04,.12,4,8),skin);thumb.position.set(-.04,.04,-.04);thumb.rotation.z=1.05;hand.add(thumb);
const axe=new THREE.Group();const handle=new THREE.Mesh(new THREE.CylinderGeometry(.035,.052,.82,12),mats.wood);handle.rotation.z=-.15;handle.position.y=.26;axe.add(handle);const grip=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.2,10),new THREE.MeshStandardMaterial({color:0x292a25,roughness:.85}));grip.rotation.z=-.15;grip.position.y=-.04;axe.add(grip);const head=new THREE.Mesh(new THREE.BoxGeometry(.34,.22,.15),metal);head.position.set(.1,.63,0);axe.add(head);const blade=new THREE.Mesh(new THREE.ConeGeometry(.2,.34,4),new THREE.MeshStandardMaterial({color:0xaeb8b6,metalness:.8,roughness:.25}));blade.position.set(.27,.63,0);blade.rotation.z=Math.PI/2;axe.add(blade);const poll=new THREE.Mesh(new THREE.BoxGeometry(.16,.18,.17),metal);poll.position.set(-.12,.63,0);axe.add(poll);hand.add(axe);
const emptyHand=new THREE.Group();const fist=new THREE.Mesh(new THREE.SphereGeometry(.13,16,12),skin);fist.position.set(.06,.1,0);emptyHand.add(fist);for(let f=0;f<4;f++){const knuckle=new THREE.Mesh(new THREE.SphereGeometry(.045,8,8),skin);knuckle.position.set(.02+f*.065,.18,-.07);emptyHand.add(knuckle);}hand.add(emptyHand);emptyHand.visible=false;
const toolNames=["Siekiera","Pusta dłoń","Drewno"];
let selected=1,inventory={wood:0,stone:0,fiber:0,axe:1,wall:0,floor:0,campfire:0},carried=null;
const player={x:0,z:12,y:0,vy:0,yaw:0,pitch:0,speed:5.2,stamina:100,health:100,hunger:100,thirst:100,grounded:true};
camera.position.set(player.x,terrainHeight(player.x,player.z)+1.7,player.z);
const keys={};let locked=false,paused=true,craftOpen=false,buildMode=false,buildType="wall",chopTarget=null,chopProgress=0,toastTimer=0,dayTime=0;
const raycaster=new THREE.Raycaster();

function notify(s){$("toast").textContent=s;$("toast").classList.add("show");toastTimer=2.2;}
function updateInventory(){const total=inventory.wood+inventory.stone+inventory.fiber; $("weight").textContent=(total*0.7).toFixed(1)+" / 30 kg";$("inventory-mini").innerHTML=`<span>🪵 ${inventory.wood}</span><span>◈ ${inventory.stone}</span><span>🌿 ${inventory.fiber}</span>`;}
function updateBars(){$("health-bar").style.width=player.health+"%";$("hunger-bar").style.width=player.hunger+"%";$("thirst-bar").style.width=player.thirst+"%";$("stamina-bar").style.width=player.stamina+"%";}
function selectSlot(n){selected=n;document.querySelectorAll(".slot").forEach(s=>s.classList.toggle("active",Number(s.dataset.slot)===n));axe.visible=n===1;emptyHand.visible=n===2;}
function openPanel(id){paused=true;document.exitPointerLock?.();$(id).classList.remove("hidden");}
function closePanels(){["craft-panel","build-panel","pause-panel"].forEach(id=>$(id).classList.add("hidden"));craftOpen=false;buildMode=false;paused=false;}
const recipes=[
 {id:"axe",name:"Kamienna siekiera",desc:"Narzędzie do ścinania drzew.",cost:{wood:2,stone:3,fiber:1}},
 {id:"campfire",name:"Ognisko",desc:"Miejsce na odpoczynek i gotowanie (dekoracyjny obiekt).",cost:{wood:4,stone:4}},
 {id:"wall",name:"Drewniana ściana",desc:"Element konstrukcyjny do schronienia.",cost:{wood:5}},
 {id:"floor",name:"Drewniana podłoga",desc:"Podstawa małej bazy.",cost:{wood:4}}
];
function canPay(cost){return Object.entries(cost).every(([k,v])=>inventory[k]>=v);}
function pay(cost){Object.entries(cost).forEach(([k,v])=>inventory[k]-=v);updateInventory();}
function costText(cost){return Object.entries(cost).map(([k,v])=>`${v} ${k==="wood"?"drewna":k==="stone"?"kamienia":"włókna"}`).join(" · ");}
function renderRecipes(){$("recipes").innerHTML="";recipes.forEach(r=>{const el=document.createElement("div");el.className="recipe";el.innerHTML=`<div><strong>${r.name}</strong><small>${r.desc}<br>${costText(r.cost)}</small></div><button ${canPay(r.cost)?"":"disabled"}>WYTWÓRZ</button>`;el.querySelector("button").onclick=()=>{if(!canPay(r.cost))return;pay(r.cost);if(r.id==="axe"){inventory.axe=1;selectSlot(1)}else if(r.id==="wall"||r.id==="floor"){inventory[r.id]++;}else placeStructure("campfire",player.x+Math.sin(player.yaw)*2,player.z-Math.cos(player.yaw)*2);notify(r.name+" — gotowe!");renderRecipes();renderBuildOptions();};$("recipes").appendChild(el);});}
function renderBuildOptions(){$("build-options").innerHTML="";[["wall","Drewniana ściana","W ekwipunku: "+inventory.wall],["floor","Drewniana podłoga","W ekwipunku: "+inventory.floor]].forEach(([id,n,c])=>{const el=document.createElement("div");el.className="recipe";el.innerHTML=`<div><strong>${n}</strong><small>${c} · Wytwórz element w craftingu.</small></div><button ${inventory[id]>0?"":"disabled"}>WYBIERZ</button>`;el.querySelector("button").onclick=()=>{if(inventory[id]<1){notify("Najpierw wytwórz ten element w craftingu.");return;}buildType=id;buildMode=true;notify("Ustaw element przed sobą. E — postaw, Q — anuluj.");$("build-panel").classList.add("hidden");paused=false;};$("build-options").appendChild(el);});}
function placeStructure(type,x,z){const y=terrainHeight(x,z);let mesh;if(type==="wall"){mesh=new THREE.Mesh(new THREE.BoxGeometry(3,.18,1.9),mats.wood);mesh.position.set(x,y+1,z);mesh.rotation.y=player.yaw;}else if(type==="floor"){mesh=new THREE.Mesh(new THREE.BoxGeometry(3,.18,3),mats.wood);mesh.position.set(x,y+.12,z);}else{mesh=new THREE.Group();const base=new THREE.Mesh(new THREE.CylinderGeometry(.55,.65,.25,9),mats.rock);base.position.y=.15;mesh.add(base);const flame=new THREE.Mesh(new THREE.ConeGeometry(.22,.8,7),new THREE.MeshStandardMaterial({color:0xff8a32,emissive:0xff4a00,emissiveIntensity:1.4}));flame.position.y=.65;mesh.add(flame);mesh.position.set(x,y,z);}mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);buildings.push(mesh);if(type==="wall")inventory.wall++;if(type==="floor")inventory.floor++;notify("Element postawiony.");}
function startBuild(){renderBuildOptions();openPanel("build-panel");}
function getForward(){return new THREE.Vector3(Math.sin(player.yaw),0,-Math.cos(player.yaw));}
function closestTarget(){let best=null,dist=4.2;for(const t of trees){if(!t.alive)continue;const d=Math.hypot(t.x-player.x,t.z-player.z);if(d<dist){dist=d;best={kind:"tree",obj:t,d};}}for(const l of logs){const d=Math.hypot(l.x-player.x,l.z-player.z);if(d<dist){dist=d;best={kind:"log",obj:l,d};}}for(const p of pickups){const d=Math.hypot(p.x-player.x,p.z-player.z);if(d<dist){dist=d;best={kind:"pickup",obj:p,d};}}return best;}
function interact(){const target=closestTarget();if(!target)return;if(target.kind==="log"){if(carried){notify("Masz już jeden niesiony kloc.");return;}carried=target.obj;scene.remove(carried.group);logs.splice(logs.indexOf(carried),1);notify("Podniesiono kloc. F — upuść.");return;}if(target.kind==="pickup"){inventory[target.obj.type]++;scene.remove(target.obj.mesh);pickups.splice(pickups.indexOf(target.obj),1);updateInventory();notify(target.obj.type==="stone"?"Zebrano kamień.":"Zebrano włókno.");return;}}
function dropLog(){if(!carried)return;makeLog(player.x+Math.sin(player.yaw)*1.5,player.z-Math.cos(player.yaw)*1.5);carried=null;notify("Odłożono kloc.");}
function chop(){const t=closestTarget();if(!t||t.kind!=="tree"){notify("Podejdź bliżej drzewa.");return;}if(selected!==1){notify("Wybierz siekierę (1).");return;}chopTarget=t.obj;chopProgress+=27;chopTarget.hp=Math.max(0,100-chopProgress);$("hit-progress").classList.remove("hidden");$("chop-bar").style.width=chopProgress+"%";chopTarget.group.rotation.z=(chopProgress/100)*.055;if(chopProgress>=100){const tree=chopTarget;tree.felling=true;tree.fallStart=dayTime;tree.alive=false;obstacles.splice(obstacles.findIndex(o=>o.tree===tree),1);notify("Drzewo zaczyna upadać!");chopTarget=null;chopProgress=0;$("hit-progress").classList.add("hidden");}else notify("Uderzenie! "+Math.round(chopProgress)+"%");}
function setPointer(){renderer.domElement.requestPointerLock?.();}
$("start-btn").onclick=()=>{$("title-screen").classList.add("hidden");$("hud").classList.remove("hidden");paused=false;setPointer();};
$("resume-btn").onclick=()=>{closePanels();setPointer();};
document.querySelectorAll("[data-close]").forEach(b=>b.onclick=()=>{closePanels();setPointer();});
renderer.domElement.addEventListener("click",()=>{if(!paused&&!locked)setPointer();});
document.addEventListener("pointerlockchange",()=>{locked=document.pointerLockElement===renderer.domElement;if(!locked&&!paused&&!$("title-screen").classList.contains("hidden"))return;if(!locked&&!paused){$("pause-panel").classList.remove("hidden");paused=true;}});
document.addEventListener("mousemove",e=>{if(!locked||paused)return;player.yaw-=e.movementX*.0022;player.pitch=Math.max(-1.35,Math.min(1.35,player.pitch-e.movementY*.0018));});
document.addEventListener("keydown",e=>{keys[e.code]=true;if(e.repeat)return;if(e.code==="Digit1")selectSlot(1);if(e.code==="Digit2")selectSlot(2);if(e.code==="Digit3")selectSlot(3);if(e.code==="KeyE"){if(buildMode){if(inventory[buildType]<1){notify("Brak gotowego elementu. Otwórz crafting (C).");buildMode=false;return;}const f=getForward();placeStructure(buildType,player.x+f.x*4,player.z+f.z*4);inventory[buildType]--;updateInventory();buildMode=false;}else interact();}if(e.code==="KeyC"&&!paused){renderRecipes();openPanel("craft-panel");}if(e.code==="KeyB"&&!paused)startBuild();if(e.code==="KeyF")dropLog();if(e.code==="KeyQ"&&buildMode){buildMode=false;notify("Anulowano budowanie.");}if(e.code==="Space"&&player.grounded&&!paused){player.vy=7.5;player.grounded=false;}});
document.addEventListener("keyup",e=>keys[e.code]=false);
document.addEventListener("mousedown",e=>{if(e.button===0&&!paused&&locked){if(selected===1)chop();else notify("Pusta dłoń — wybierz siekierę.");}});
window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);});

const clock=new THREE.Clock();
function collide(x,z){for(const o of obstacles){if(o.tree&&!o.tree.alive)continue;const dx=x-o.x,dz=z-o.z,d=Math.hypot(dx,dz),min=o.r+.42;if(d<min&&d>.001){const push=(min-d);x+=dx/d*push;z+=dz/d*push;}}return{x,z};}
function update(dt){
 if(paused)return;
 dayTime+=dt;
 player.hunger=Math.max(0,player.hunger-dt*.035);player.thirst=Math.max(0,player.thirst-dt*.055);
 if(player.hunger<=0||player.thirst<=0)player.health=Math.max(0,player.health-dt*.5);
 const running=(keys.ShiftLeft||keys.ShiftRight)&&player.stamina>1;
 const moving=keys.KeyW||keys.KeyS||keys.KeyA||keys.KeyD;
 if(running&&moving)player.stamina=Math.max(0,player.stamina-dt*20);else player.stamina=Math.min(100,player.stamina+dt*13);
 let f=(keys.KeyW?1:0)-(keys.KeyS?1:0),s=(keys.KeyD?1:0)-(keys.KeyA?1:0),len=Math.hypot(f,s)||1;
 const speed=running?8.3:5.2,fx=Math.sin(player.yaw),fz=-Math.cos(player.yaw),rx=Math.cos(player.yaw),rz=Math.sin(player.yaw);
 const dx=(fx*f+rx*s)/len*speed*dt,dz=(fz*f+rz*s)/len*speed*dt;
 const c=collide(player.x+dx,player.z+dz);player.x=c.x;player.z=c.z;
 player.vy-=18*dt;player.y+=player.vy*dt;const floor=terrainHeight(player.x,player.z);if(player.y<0){player.y=0;player.vy=0;player.grounded=true;}
 const eye=floor+1.68+player.y;
 camera.position.set(player.x,eye,player.z);camera.rotation.order="YXZ";camera.rotation.y=player.yaw;camera.rotation.x=player.pitch;
 // Slight first-person movement sway and axe animation
 hand.position.y=-.48+(moving?Math.sin(dayTime*10)*.018:0);
 if(carried){hand.visible=true;axe.visible=false;emptyHand.visible=false;}
 for(const t of trees){if(t.felling){const k=Math.min(1,(dayTime-t.fallStart)/1.35);t.group.rotation.z=-k*1.35;if(k>=1&&!t.logMade){t.logMade=true;scene.remove(t.group);makeLog(t.x,t.z);makeLog(t.x+1.1,t.z+.4);notify("Drzewo ścięte — zdobyto 2 kłody.");}}}
 if(chopTarget){chopTarget.group.rotation.x=Math.sin(dayTime*18)*.012;}
 if(toastTimer>0){toastTimer-=dt;if(toastTimer<=0)$("toast").classList.remove("show");}
 const target=closestTarget();$("prompt").textContent=target?(target.kind==="tree"?"LPM — uderz w drzewo":target.kind==="log"?"E — podnieś kloc":"E — zbierz surowiec"):"";
 $("hit-progress").classList.toggle("hidden",!chopTarget);
 updateBars();
 const cycle=(Math.sin(dayTime*.018)+1)/2;sun.intensity=.9+cycle*2.2;sun.color.setHSL(.08+cycle*.04,.62,.62);scene.fog.color.setHSL(.1+cycle*.04,.18,.42+cycle*.13);scene.background.copy(scene.fog.color);sunBall.position.set(-125+Math.sin(dayTime*.018)*28,18+cycle*38,-160);sunGlow.position.copy(sunBall.position);
}
function animate(){requestAnimationFrame(animate);const dt=Math.min(clock.getDelta(),.04);update(dt);renderer.render(scene,camera);}
selectSlot(1);updateInventory();renderBuildOptions();animate();
