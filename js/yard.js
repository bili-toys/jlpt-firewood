/* 院子：场景、斧头、木头动画、天色、篝火。不知道选词和进度。
   Yard.init(canvas) log(词,{r,h}) chop(屏幕x,y,落斧回调) aim(x,y) spin(角) fling(角速度) board(词,读音,意思) gather() dusk(0~1) pose(名) fire(开) */
const Yard=(()=>{
const T=THREE,TOP=.8;let G,S,C,cv,cur=null,stand=[],fallen=[],plank=null,line,vel=0,stop=0,kick=0,piled=[],chips=[],tw=[],axe,axeIn,sun,hemi,glow,flames=[],sparks,hut,grassU={value:0},W=1,HH=1,t=0,last=0,shake=0,still=false,paused=false,fireOn=0,k=0,kTo=0,seed=1,slow=0,bad=0;
const E={out:x=>1-(1-x)**3,in:x=>x*x*x,io:x=>x<.5?4*x**3:1-(2-2*x)**3/2,lin:x=>x,back:x=>1+2.2*(x-1)**3+1.2*(x-1)**2};
const anim=(d,f,e='out',delay=0)=>new Promise(r=>{tw.push({t:-delay,d,f,e:E[e],r})});
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},rr=(a,b)=>a+Math.random()*(b-a);
const std=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:1,...o}),col=(a,b,x)=>new T.Color(a).lerp(new T.Color(b),x);
const add=(g,m,x=0,y=0,z=0,p=S)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
/* ---------- 场景 ---------- */
function ground(){const c=mk(1024,1024),d=c.getContext('2d');d.fillStyle='#5f7a3c';d.fillRect(0,0,1024,1024);for(let i=0;i<2600;i++){d.fillStyle=['#6f8c46','#4f6a33','#7d9650','#58733a','#8a7a4c'][Math.random()*5|0];d.globalAlpha=rr(.1,.35);d.beginPath();d.ellipse(rr(0,1024),rr(0,1024),rr(4,34),rr(3,16),rr(0,3),0,7);d.fill()}
  d.globalAlpha=1;const g=d.createRadialGradient(512,512,10,512,512,92);g.addColorStop(0,'#8a6a45');g.addColorStop(.6,'#8a6a45cc');g.addColorStop(1,'#8a6a4500');d.fillStyle=g;d.fillRect(400,400,224,224);
  for(let i=0;i<200;i++){const a=rr(0,6.3),q=rr(20,100);d.fillStyle=['#d9b27a','#c89a60','#eacb98'][i%3];d.save();d.translate(512+Math.cos(a)*q,512+Math.sin(a)*q);d.rotate(rr(0,3));d.fillRect(0,0,rr(2,8),rr(1,3));d.restore()}
  const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;const m=add(new T.CircleGeometry(16,48),std('#fff',{map:x}));m.rotation.x=-Math.PI/2;m.castShadow=false;
  const far=add(new T.CircleGeometry(70,40),std('#58733a'),0,-.03,0);far.rotation.x=-Math.PI/2;far.castShadow=false}
function grass(){const n=5200,g=new T.ConeGeometry(.03,.3,3,1);g.translate(0,.15,0);const m=new T.MeshLambertMaterial({color:'#fff'});
  m.onBeforeCompile=s=>{s.uniforms.uT=grassU;s.vertexShader='uniform float uT;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n float gx=instanceMatrix[3][0],gz=instanceMatrix[3][2];transformed.x+=sin(uT*1.6+gx*1.3+gz*.8)*.22*position.y;transformed.z+=cos(uT*1.1+gz*1.7)*.12*position.y;')};
  const o=new T.InstancedMesh(g,m,n),d=new T.Object3D();for(let i=0;i<n;i++){let x,z;do{const a=rr(0,6.3),q=1.15+Math.pow(Math.random(),.75)*9;x=Math.cos(a)*q;z=Math.sin(a)*q-1}while(Math.hypot(x,z)<1.25||z>5);d.position.set(x,0,z);d.rotation.set(rr(-.35,.35),rr(0,6),rr(-.35,.35));const s=rr(.5,1.35);d.scale.set(s,s*rr(.7,1.25),s);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.setColorAt(i,col(['#7fa04a','#5d8038','#9bb35a','#4d7034'][i%4],'#8aa050',Math.random()*.5))}o.receiveShadow=true;S.add(o);
  // 小花
  const f=new T.InstancedMesh(new T.SphereGeometry(.045,6,5),new T.MeshLambertMaterial({color:'#fff'}),70);for(let i=0;i<70;i++){const a=rr(0,6.3),q=rr(1.9,7);d.position.set(Math.cos(a)*q,rr(.14,.3),Math.sin(a)*q-1);d.rotation.set(0,0,0);d.scale.setScalar(rr(.7,1.3));d.updateMatrix();f.setMatrixAt(i,d.matrix);f.setColorAt(i,new T.Color(['#fff3d8','#f2c14e','#e98b7a'][i%3]))}S.add(f)}
function pine(x,z,s){const g=new T.Group();add(new T.CylinderGeometry(.14,.2,1.2,7),std('#4b3426'),0,.5,0,g);for(let i=0;i<4;i++){const c=add(new T.ConeGeometry(1.25-i*.26,1.35,9),std(['#2f5a44','#36664b','#3f7253','#4a7f5b'][i],{flatShading:true}),0,1.35+i*.72,0,g);c.rotation.y=i*1.1}g.position.set(x,0,z);g.scale.setScalar(s);g.rotation.y=x;S.add(g)}
function house(){hut=new T.Group();const w=std('#7a5238'),d=std('#4a3124');add(new T.BoxGeometry(4.2,1.9,2.8),std('#d8c19a'),0,.95,0,hut);for(const x of[-2.1,-.7,.7,2.1])add(new T.BoxGeometry(.16,1.95,.16),d,x,.97,1.42,hut);for(const y of[.1,1.85])add(new T.BoxGeometry(4.4,.14,.16),d,0,y,1.42,hut);
  add(new T.BoxGeometry(5.4,.2,1.5),w,0,.02,2,hut);const r=add(new T.ConeGeometry(4.1,2.3,4),std('#8b7350',{flatShading:true}),0,3,0,hut);r.rotation.y=Math.PI/4;r.scale.z=.78;add(new T.BoxGeometry(2.1,.2,.3),d,0,4.1,0,hut);
  const win=new T.MeshStandardMaterial({color:'#f4e2b8',emissive:'#ffb54a',emissiveIntensity:0,roughness:1});hut.userData.win=win;for(const x of[-1.4,0,1.4])add(new T.PlaneGeometry(1.1,1.3),win,x,1.02,1.45,hut);for(const x of[-1.4,0,1.4]){for(let i=-1;i<2;i++)add(new T.BoxGeometry(.04,1.3,.03),d,x+i*.28,1.02,1.47,hut);for(let i=-1;i<2;i++)add(new T.BoxGeometry(1.1,.04,.03),d,x,1.02+i*.33,1.47,hut)}
  hut.position.set(2.6,0,-9.5);hut.rotation.y=-.28;S.add(hut)}
function makeAxe(){axe=new T.Group();axeIn=new T.Group();axe.add(axeIn);const h=add(new T.CylinderGeometry(.045,.06,2.3,10),std('#b9763f',{roughness:.6}),0,0,-1.05,axeIn);h.rotation.x=Math.PI/2;h.scale.x=.75;add(new T.CylinderGeometry(.062,.066,.5,10),std('#9c3b2c'),0,0,-.18,axeIn).rotation.x=Math.PI/2;
  const g=new T.BufferGeometry(),w=.1,v=[[-w,.16,-.13],[w,.16,-.13],[w,.16,.13],[-w,.16,.13],[0,-.36,-.24],[0,-.36,.24]],f=[[0,3,2],[0,2,1],[0,4,5],[0,5,3],[1,2,5],[1,5,4],[0,1,4],[3,5,2]],p=[];for(const a of f)for(const i of a)p.push(...v[i]);g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.computeVertexNormals();const hd=add(g,new T.MeshStandardMaterial({color:'#8d979c',metalness:.35,roughness:.38,side:T.DoubleSide}),0,0,-2.15,axeIn);hd.scale.set(1.15,1.15,1.15);axe.position.set(.05,0,2.15);axe.visible=false;S.add(axe)}
function makeFire(){const c=mk(128,192),d=c.getContext('2d'),g=d.createRadialGradient(64,140,4,64,120,74);g.addColorStop(0,'#fff6cf');g.addColorStop(.25,'#ffd25e');g.addColorStop(.6,'#ff7a1fcc');g.addColorStop(1,'#ff3a0000');d.fillStyle=g;d.beginPath();d.moveTo(64,4);d.quadraticCurveTo(118,90,108,146);d.quadraticCurveTo(64,206,20,146);d.quadraticCurveTo(10,90,64,4);d.fill();const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;
  for(let i=0;i<7;i++){const o=new T.Mesh(new T.PlaneGeometry(.95,1.75),new T.MeshBasicMaterial({map:x,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));o.geometry.translate(0,.5,0);o.position.set((i-3)*.11,.22,.34+(i%3)*.05);S.add(o);flames.push(o)}
  glow=new T.PointLight('#ff8a35',0,14,1.6);glow.position.set(0,1.2,.5);S.add(glow);const n=40,a=new Float32Array(n*3);for(let i=0;i<n;i++)a[i*3+1]=-5;const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(a,3));sparks=new T.Points(b,new T.PointsMaterial({color:'#ffb04a',size:.05,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));S.add(sparks)}
// 夜空的星和月亮只在火边镜头里看得到
let stars;function makeStars(){const n=160,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=rr(-40,40);a[i*3+1]=rr(6,34);a[i*3+2]=-45}const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(a,3));stars=new T.Points(g,new T.PointsMaterial({color:'#fff4d8',size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false}));S.add(stars)}
const DAY=[{s:'#bfe0e4',h:'#e6f4ff',g:'#7c8a55',l:'#fff0d2',i:3.1,hi:1.6,p:[-4,8,4]},{s:'#cfe6dc',h:'#eef6ff',g:'#7c8a55',l:'#fff3dc',i:3.5,hi:1.7,p:[-1.5,9,3.5]},{s:'#f6c98e',h:'#ffe2bd',g:'#7a6a48',l:'#ffb765',i:3.4,hi:1.25,p:[5,4.6,2.5]},{s:'#a0607c',h:'#c9a0c4',g:'#4c4456',l:'#ff8a5c',i:1.9,hi:1.0,p:[6.5,3.2,.5]},{s:'#16203f',h:'#7f93d8',g:'#2b3350',l:'#9db4ff',i:.75,hi:.62,p:[-5,7,-2]}];
function light(x){const f=Math.min(3.999,x*4),i=f|0,q=f-i,a=DAY[i],b=DAY[i+1],m=(u,v)=>u+(v-u)*q,c=col(a.s,b.s,q);S.background.copy(c);S.fog.color.copy(c);hemi.color.copy(col(a.h,b.h,q));hemi.groundColor.copy(col(a.g,b.g,q));hemi.intensity=m(a.hi,b.hi);sun.color.copy(col(a.l,b.l,q));sun.intensity=m(a.i,b.i);sun.position.set(m(a.p[0],b.p[0]),m(a.p[1],b.p[1]),m(a.p[2],b.p[2]));hut.userData.win.emissiveIntensity=Math.max(0,x-.5)*3;stars.material.opacity=Math.max(0,x-.8)*5}
/* ---------- 镜头 ---------- */
const POSE={title:{p:[-.4,2.5,6.6],l:[.2,1.5,-1],w:3.5},work:{p:[0,5.5,4.5],l:[0,.95,-.35],w:3.7},fire:{p:[0,2.7,6.2],l:[0,-1.75,0],w:3.9},fireWide:{p:[1.5,2.3,6.2],l:[1.5,.75,0],w:3.6}/* 横屏：火在左，面板在右 */};
let cam={p:[...POSE.title.p],l:[...POSE.title.l],w:POSE.title.w};
function pose(n,d=1.5){const a=JSON.parse(JSON.stringify(cam)),b=n==='fire'&&W>HH&&W>=700?POSE.fireWide:POSE[n];return anim(d,q=>{const m=(u,v)=>u+(v-u)*q;cam.p=a.p.map((v,i)=>m(v,b.p[i]));cam.l=a.l.map((v,i)=>m(v,b.l[i]));cam.w=m(a.w,b.w);lens()},'io')}
// 镜头保证左右至少能看到 w 米
function lens(){const d=Math.hypot(cam.p[0]-cam.l[0],cam.p[1]-cam.l[1],cam.p[2]-cam.l[2]),a=W/HH,h=Math.max(4.3,cam.w/a);C.aspect=a;C.fov=2*Math.atan(h/2/d)*57.2958;C.updateProjectionMatrix()}
/* ---------- 木头 ----------
   墩子上的每一块：group 的原点在这块的重心，userData={poly(相对重心),h,R,c:裂口}。世界位置 = group 的 x/z 和绕 y 的转角。 */
function capGeo(poly,y,R){const c=Wood.centre(poly),p=[],u=[],n=[],V=q=>{p.push(q.x,y,q.z);n.push(0,1,0);u.push(q.ox/(2.05*R)+.5,.5-q.oz/(2.05*R))};for(let i=0;i<poly.length;i++){V(c);V(poly[(i+1)%poly.length]);V(poly[i])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g}
function free(o){S.remove(o);o.traverse(m=>{if(m.geometry)m.geometry.dispose();const x=m.material;if(x&&!Array.isArray(x)&&x.userData.own){x.map&&x.map.dispose();x.dispose()}})}
// 用世界坐标的多边形造一块，立在墩子上
function part(world,h,R,ink){const c=Wood.centre(world),poly=world.map(q=>({...q,x:q.x-c.x,z:q.z-c.z})),g=new T.Group(),m=Wood.piece(poly,h,R);m.position.y=-h/2;g.add(m);if(ink){const k=new T.Mesh(capGeo(poly,h/2+.003,R),ink);k.receiveShadow=true;g.add(k)}g.position.set(c.x,TOP+h/2,c.z);g.userData={poly,h,R,c:false,px:0,pz:0,prop:true};S.add(g);return g}
const world=g=>Wood.turned(g.userData.poly,g.rotation.y,g.position.x,g.position.z);
async function log(word,{r,h}){const ink=Wood.brand([{text:word,size:word.length>3?130:word.length>2?150:190,y:256,bold:true,fit:440}]);ink.userData.own=true;const poly=Wood.section(r,28,.06,++seed);cur={r,h,ink,whole:Wood.area(poly)};const g=part(poly,h,r,ink);g.userData.ring=true;stand=[g];vel=0;const y=TOP+h/2,z=rr(-.35,.35);
  await anim(.36,q=>{g.position.y=y+(1-q)*2.6;g.rotation.x=(1-q)*.3;g.rotation.z=(1-q)*z},'in');if(!still)shake=Math.max(shake,.03+r*.06);puff(0,TOP,0,4+r*6|0,.6);anim(.2,q=>{const b=Math.sin(q*3.14);g.scale.set(1+b*.03,1-b*.05,1+b*.03)},'lin')}
// 转：墩子连同上面的木头一起转；fling 松手后带惯性
function spin(a){if(!a)return;block.rotation.y+=a;const c=Math.cos(a),n=Math.sin(a);for(const g of stand){const{x,z}=g.position;g.position.x=x*c+z*n;g.position.z=-x*n+z*c;g.rotation.y+=a;const u=g.userData;if(u.px||u.pz){const p=u.px,q=u.pz;u.px=p*c+q*n;u.pz=-p*n+q*c}}}
/* 劈开就不会再合上：每两块之间至少留 GAP 的缝，不够就互相推开。推开量存在 px/pz，由主循环慢慢走完 */
const GAP=.12,settled=g=>Wood.turned(g.userData.poly,g.rotation.y,g.position.x+g.userData.px,g.position.z+g.userData.pz);
function separate(){for(let n=0;n<12;n++){let ok=true;for(let i=0;i<stand.length;i++)for(let j=i+1;j<stand.length;j++){const a=stand[i],b=stand[j],o=Wood.gap(settled(a),settled(b)),m=(GAP-o.d)/2;if(m<.002)continue;ok=false;a.userData.px-=o.x*m;a.userData.pz-=o.z*m;b.userData.px+=o.x*m;b.userData.pz+=o.z*m}if(ok)break}}
function drift(dt){const k=1-Math.exp(-dt*15);for(const g of stand){const u=g.userData;if(!u.px&&!u.pz)continue;g.position.x+=u.px*k;g.position.z+=u.pz*k;u.px*=1-k;u.pz*=1-k;if(Math.hypot(u.px,u.pz)<.0005)u.px=u.pz=0}}
/* ---------- 瞄准：手指/鼠标落在哪块、哪条线 ---------- */
const ray=new T.Raycaster(),pt=new T.Vector2(),plane=new T.Plane(new T.Vector3(0,1,0),0),V3=new T.Vector3();
function target(px,py){if(!stand.length)return null;let g=null,x=0;
  if(px==null){g=stand.reduce((a,b)=>Wood.area(b.userData.poly)>Wood.area(a.userData.poly)?b:a);x=g.position.x}
  else{const r=cv.getBoundingClientRect();pt.set((px-r.left)/r.width*2-1,1-(py-r.top)/r.height*2);C.updateMatrixWorld();ray.setFromCamera(pt,C);const hit=ray.intersectObjects(stand,true)[0];
    if(hit){g=hit.object;while(!stand.includes(g))g=g.parent;x=hit.point.x}else{plane.constant=-(TOP+cur.h);if(!ray.ray.intersectPlane(plane,V3))return null;let best=.25;/* 点在裂缝、两块之间的空隙或边上一点点，也算最近的那块 */for(const o of stand){const d=Wood.distance(world(o),V3.x,V3.z);if(d<best){best=d;g=o;x=V3.x}}if(!g)return null}}
  const w=world(g),xs=w.map(q=>q.x),a=Math.min(...xs),b=Math.max(...xs),e=Math.min(.09,(b-a)*.3);x=Math.min(b-e,Math.max(a+e,x));
  // 已经裂了口的，落点离裂口近就顺着裂口劈
  let snap=false;const c=g.userData.c;if(c){const k=Math.cos(g.rotation.y-c.yaw);if(k>.9&&Math.abs(x-(g.position.x+c.dx))<.2){x=g.position.x+c.dx;snap=true}}
  return{g,w,x,snap,...Wood.chord(w,x)}}
function aim(px,py){const t=px==null?null:target(px,py);line.visible=!!t;if(t){line.position.set(t.x,TOP+cur.h+.012,(t.z0+t.z1)/2);line.scale.z=Math.max(.05,t.len)}return!!t}
function puff(x,y,z,n,v){for(let i=0;i<n;i++){const c=chips.length<90?new T.Mesh(puff.g||(puff.g=new T.BoxGeometry(.11,.025,.045)),puff.m||(puff.m=[std('#e7c38d'),std('#c99558'),std('#6a5340')])[i%3]):chips.shift();c.material=puff.m[i%3];c.castShadow=true;const a=rr(0,6.3),s=rr(.4,1.5)*v;c.position.set(x+Math.cos(a)*.12,y+.05,z+Math.sin(a)*.12);c.scale.setScalar(rr(.5,1.4));c.userData={vx:Math.cos(a)*s,vy:rr(1.2,3.4)*v,vz:Math.sin(a)*s,r:rr(-9,9),q:rr(-9,9),on:true};S.add(c);chips.push(c)}}
/* ---------- 斧头 ---------- */
async function swing(t){axe.visible=true;const y=TOP+cur.h+.36,z=2.15+(t.z0+t.z1)/2,up=1.5;await anim(.085,q=>{axe.position.set(t.x+.05+.25*(1-q),y+.15*(1-q),z);axe.rotation.x=up+q*.28},'out');await anim(.075,q=>{axe.rotation.x=up+.28-(up+.31)*q},'in')}
const lift=(d=.1)=>{const n=++lift.n;return anim(.24,q=>{if(n===lift.n)axe.rotation.x=-.03+q*1.9},'in',d).then(()=>{if(n===lift.n)axe.visible=false})};lift.n=0;
/* 劈一斧。返回 {miss} 或 {through:劈开了, left:墩子上还剩几块, fell:掉下去几块, thick}；onHit 在斧头落下的那一刻调用 */
async function chop(px,py,onHit){const t=target(px,py);line.visible=false;if(!t)return{miss:true};vel=0;lift.n++;const g=t.g,thick=t.len,through=Rules.through(t.len,!!g.userData.c);await swing(t);
  onHit&&onHit({through,thick});stop=through?.035+thick*.02:.06;if(!still){shake=through?.07+thick*.06:.07;kick=through?.1+thick*.08:.06}
  if(!through){puff(t.x,TOP+cur.h,(t.z0+t.z1)/2,6,.8);crack(t);lift(.12);return{through,left:stand.length,fell:0,thick}}
  puff(t.x,TOP+cur.h*.85,(t.z0+t.z1)/2,7+thick*8|0,1.1);const u=g.userData,c=u.c;let ps=Wood.split(t.w,0,1,t.x,0).map((q,i)=>({q,s:i?-1:1}));
  // 之前裂了口、这一斧又劈在别处：旧裂口也跟着裂到底，不会长回去
  if(c&&!t.snap){const a=g.rotation.y-c.yaw,X=g.position.x+c.dx*Math.cos(a),Z=g.position.z-c.dx*Math.sin(a);ps=ps.flatMap(({q,s})=>{const h=Wood.split(q,Math.sin(a),Math.cos(a),X,Z).filter(v=>v.length>2&&Wood.area(v)>.004);return h.length===2?h.map(v=>({q:v,s})):[{q,s}]})}
  stand.splice(stand.indexOf(g),1);free1(g);const down=[];
  for(const{q,s}of ps){const o=part(q,u.h,u.R,cur.ink);o.userData.px=u.px;o.userData.pz=u.pz;if(Rules.small(Wood.area(q),cur.whole)){o.userData.px=o.userData.pz=0;down.push([o,s])}else stand.push(o);
    // 顺着裂口劈开时，从张着口的样子接着分开，中间不并拢
    const y=o.position.y,x=c&&t.snap?s*Math.sin(TILT)*u.h/2:0;o.position.x+=x;if(x){o.rotation.z=-s*TILT;if(stand.includes(o))anim(.2,k=>{o.rotation.z=-s*TILT*(1-k)},'out')}else if(stand.includes(o))anim(.22,k=>{o.rotation.z=-s*.06*Math.sin(k*3.14);o.position.y=y},'out')}
  separate();const fell=down.length;for(const[o,s]of down)topple(o,s);
  lift(.06);return{through,left:stand.length,fell,thick}}
// 只拿掉这一块的网格，烙字材质留给劈出来的两块
function free1(g){S.remove(g);g.traverse(m=>m.geometry&&m.geometry.dispose())}
// 没劈透：上宽下窄裂开一道口子
const TILT=.055;function crack(t){const g=t.g,u=g.userData,w=t.w,dx=t.x-g.position.x;u.c={dx,yaw:g.rotation.y};const yaw=g.rotation.y,two=Wood.split(w,0,1,t.x,0);g.traverse(m=>m.geometry&&m.geometry.dispose());g.clear();
  const hinge=two.map((q,i)=>{const s=i?-1:1,a=new T.Group(),poly=q.map(v=>({...v,x:v.x-t.x,z:v.z-g.position.z})),m=Wood.piece(poly,u.h,u.R),k=new T.Mesh(capGeo(poly,u.h+.003,u.R),cur.ink);k.receiveShadow=true;a.add(m,k);a.position.set(dx,-u.h/2,0);a.userData.s=s;return a});const hold=new T.Group();hold.rotation.y=-yaw;hold.add(...hinge);g.add(hold);
  anim(.2,q=>{for(const a of hinge)a.rotation.z=-a.userData.s*TILT*q},'back')}
// 倒下去：朝外翻 90 度，树皮着地，劈面朝上
const Q1=new T.Quaternion(),Q2=new T.Quaternion(),UP=new T.Vector3(0,1,0),AX=new T.Vector3();
async function topple(o,s){const u=o.userData,x0=o.position.x,z0=o.position.z,y0=o.position.y;let d=0,best=1e9;// 往空的地方倒，不从还立着的柴里穿过去
  for(let i=0;i<24;i++){const a=i/24*6.2832+rr(-.12,.12),cx=Math.cos(a),cz=Math.sin(a);let m=-.35*cx*s-.3*cz+(cz<-.3?.5:0);for(const g of stand){const x=g.position.x+g.userData.px-x0,z=g.position.z+g.userData.pz-z0,l=Math.hypot(x,z)||1;m+=3*Math.max(0,(cx*x+cz*z)/l)}for(const f of fallen){const k=Math.abs(Math.atan2(Math.sin(f.userData.dir-a),Math.cos(f.userData.dir-a)));m+=.8*Math.max(0,1-k/.8)}if(m<best){best=m;d=a}}
  const dx=Math.cos(d),dz=Math.sin(d),rest=Math.max(...u.poly.map(q=>q.x*dx+q.z*dz))*.95,far=1.12+u.h/2+rr(0,.22),yaw=rr(-.3,.3);u.dir=d;u.down=false;fallen.push(o);AX.set(dz,0,-dx);const ax=AX.clone();
  const set=(tip,y,k)=>{Q1.setFromAxisAngle(ax,tip);Q2.setFromAxisAngle(UP,k*yaw);o.quaternion.copy(Q2).multiply(Q1);o.position.set(x0+(dx*far-x0)*k,y,z0+(dz*far-z0)*k)};
  await anim(.46,q=>set(1.5708*Math.min(1,q*1.12),y0+(rest-y0)*q*q+Math.sin(q*3.14)*.16,q),'lin');u.down=true;puff(dx*far,rest*.4,dz*far,3,.45);if(!still)shake=Math.max(shake,.025);dispatchEvent(new CustomEvent('woodland',{detail:Wood.area(u.poly)}));
  await anim(.17,q=>{o.position.y=rest+Math.sin(q*3.14)*.07;},'lin')}
/* ---------- 词板：劈完以后立在墩子上 ---------- */
async function board(word,read,mean){const b=new T.Group(),m=new T.Mesh(new T.BoxGeometry(2.5,1.4,.09),Wood.mats().plank);m.castShadow=m.receiveShadow=true;const same=read===word,k=Wood.brand([{text:word,size:same?220:190,y:same?200:170,bold:true,fit:900},...(same?[]:[{text:read,size:92,y:318,bold:true,fit:900,color:'#a8321f'}]),{text:mean,size:94,y:same?430:456,sans:true,bold:true,fit:930,wrap:mean.length>14}],{w:1024,h:573});k.userData.own=true;const f=new T.Mesh(new T.PlaneGeometry(2.5,1.4),k);f.position.z=.048;b.add(m,f);b.userData.prop=true;S.add(b);plank=b;
  await anim(.42,q=>{b.position.set(0,TOP+.1+.56*q,.12);b.rotation.x=-1.45+.83*q;b.scale.setScalar(.55+.45*q)},'back')}
/* ---------- 收拾：地上的柴码到后面，词板收走 ---------- */
const COL=7,MAX=45,cols=new Array(COL).fill(0);
// 给一块柴找位置：最长的劈面朝下躺平，码到目前最矮的一列上
function berth(poly){let e=0,a=0,k=0;poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length],l=Math.hypot(q.x-p.x,q.z-p.z);if(p.cut&&l>e){e=l;k=i;a=Math.atan2(q.z-p.z,q.x-p.x)}});let t=Wood.turned(poly,a);if(t[k].z<0){a+=Math.PI;t=Wood.turned(poly,a)}
  const X=t.map(p=>p.x),Z=t.map(p=>p.z),w=Math.max(...X)-Math.min(...X),sc=Math.min(.62,.54/w),c=cols.indexOf(Math.min(...cols)),y=cols[c]+Math.max(...Z)*sc;cols[c]+=(Math.max(...Z)-Math.min(...Z))*sc*.94;return{yaw:a+rr(-.05,.05),sc,x:-1.75+c*.57+rr(-.02,.02),y:.02+y,z:-2.7+rr(-.06,.06)}}
async function gather(){const b=plank,ps=fallen;plank=null;fallen=[];const jobs=[];if(b)jobs.push(anim(.3,q=>{b.position.y=TOP+.66+q*.5;b.position.z=.12-q*1.2;b.scale.setScalar(Math.max(.01,1-q))},'in').then(()=>free(b)));
  const n=piled.length,k=new T.Quaternion(),lie=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);piled.push(...ps);
  ps.forEach((o,i)=>{const at=n+i,a=o.position.clone(),q0=o.quaternion.clone(),{yaw,sc,x,y,z}=berth(o.userData.poly),q1=lie.clone().multiply(k.setFromAxisAngle(UP,yaw));
    jobs.push(anim(.55,q=>{o.position.set(a.x+(x-a.x)*q,a.y+(y-a.y)*q+Math.sin(q*3.14)*1.5,a.z+(z-a.z)*q);o.quaternion.slerpQuaternions(q0,q1,q);o.scale.setScalar(at<MAX?1-(1-sc)*q:Math.max(.01,1-q))},'io',i*.045).then(()=>{dispatchEvent(new CustomEvent('woodstack',{detail:i}));if(at>=MAX){piled.splice(piled.indexOf(o),1);free1(o)}}))});
  await Promise.all(jobs)}
/* ---------- 篝火 ---------- */
let block,pit;function fire(on){fireOn=on?1:0;block.visible=!on;for(const c of chips)S.remove(c);chips.length=0;line.visible=false;if(pit){free(pit);pit=null}if(on){pit=new T.Group();for(let i=0;i<6;i++){const a=i/6*6.283,m=piled.pop()||part(Wood.split(Wood.section(.5,20,.05,i+3),0,1)[0],1.1,.5);m.position.set(Math.cos(a)*.34,.34,Math.sin(a)*.34);m.quaternion.identity();m.rotation.order='YXZ';m.rotation.set(.62,-a-Math.PI/2,0);m.scale.setScalar(.6);pit.add(m)}for(let i=0;i<11;i++){const a=i/11*6.283;const s=add(new T.SphereGeometry(.17,7,5),std('#77727a',{flatShading:true}),Math.cos(a)*.86,.06,Math.sin(a)*.86,pit);s.scale.y=.7;s.rotation.y=i}S.add(pit)}}
// 重来：取消所有进行中的动画（它们的后续步骤不再执行），清掉全部木头
function reset(){tw.length=0;for(const o of S.children.slice())if(o.userData.prop)free(o);piled.length=0;cols.fill(0);stand=[];fallen=[];plank=cur=null;axe.visible=false;shake=kick=vel=stop=0;lift.n++;fire(false)}
/* ---------- 主循环 ---------- */
function init(canvas,reduced){cv=canvas;still=reduced;G=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});G.shadowMap.enabled=true;G.toneMapping=T.ACESFilmicToneMapping;G.toneMappingExposure=1.05;S=new T.Scene();S.background=new T.Color('#bfe0e4');S.fog=new T.Fog('#bfe0e4',11,38);C=new T.PerspectiveCamera(45,1,.1,90);
  hemi=new T.HemisphereLight('#fff','#777',1.5);S.add(hemi);sun=new T.DirectionalLight('#fff',3);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.5,far:24});sun.shadow.bias=-.0006;sun.shadow.normalBias=.025;S.add(sun);
  ground();grass();house();for(const[x,z,s]of[[-5.5,-9,1.25],[-8,-12,1.6],[-3.2,-13,1.5],[7.6,-13,1.7],[-11,-8,1.3],[10.5,-10,1.4],[0,-16,1.8],[5,-17,1.9],[-6.5,-5,1],[8,-5.5,1.05]])pine(x,z,s);
  block=Wood.piece(Wood.section(.98,30,.07,4),TOP,.98,true);S.add(block);line=new T.Mesh(new T.BoxGeometry(.028,.006,1),new T.MeshBasicMaterial({color:'#b5402f',transparent:true,opacity:.75}));line.visible=false;S.add(line);makeAxe();makeFire();makeStars();light(0);canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dispatchEvent(new Event('yardlost'))});resize();requestAnimationFrame(frame)}
function resize(){const r=cv.getBoundingClientRect();W=Math.max(1,r.width);HH=Math.max(1,r.height);G.setPixelRatio(Math.min(devicePixelRatio||1,2)*(slow?.7:1));G.setSize(W,HH,false);lens()}
function frame(now){requestAnimationFrame(frame);if(document.hidden||paused){last=now;return}const raw=(now-last)/1000;last=now;let dt=Math.min(.05,raw);t+=dt;if(stop>0){stop-=dt;dt*=.08}if(vel){spin(vel*dt);vel*=Math.pow(.02,dt);if(Math.abs(vel)<.02)vel=0}grassU.value=still?0:t;if(raw<.2){bad=raw>.026?bad+1:Math.max(0,bad-.5);if(bad>70&&!slow){slow=1;resize()}}
  drift(dt);for(const o of tw.slice()){o.t+=dt;if(o.t<0)continue;const q=Math.min(1,o.t/o.d);o.f(o.e(q));if(q>=1){tw.splice(tw.indexOf(o),1);o.r()}}
  if(Math.abs(kTo-k)>.0005){k+=(kTo-k)*Math.min(1,dt*1.1);light(k)}
  for(const c of chips){const u=c.userData;if(!u.on)continue;u.vy-=11*dt;c.position.x+=u.vx*dt;c.position.y+=u.vy*dt;c.position.z+=u.vz*dt;c.rotation.x+=u.r*dt;c.rotation.z+=u.q*dt;const fl=Math.hypot(c.position.x,c.position.z)<.95&&block.visible?TOP+.015:.03;if(c.position.y<fl&&u.vy<0){if(u.vy<-1.4){c.position.y=fl;u.vy*=-.3;u.vx*=.5;u.vz*=.5}else{c.position.y=fl;u.on=false;c.rotation.x=c.rotation.z=0}}}
  flames.forEach((o,i)=>{const a=o.material;a.opacity+=((fireOn?.36:0)-a.opacity)*dt*3;o.visible=a.opacity>.01;const f=1+.22*Math.sin(t*(7+i)+i*2)+.12*Math.sin(t*17+i);o.scale.set(.9+.12*Math.sin(t*5+i),f*(1.25-Math.abs(i-3)*.17),1);o.rotation.z=Math.sin(t*3+i)*.09});
  glow.intensity+=((fireOn?30+Math.sin(t*11)*4+Math.sin(t*23)*3:0)-glow.intensity)*Math.min(1,dt*6);
  const sp=sparks.geometry.attributes.position;sparks.visible=glow.intensity>1;if(sparks.visible){for(let i=0;i<sp.count;i++){let y=sp.getY(i)+dt*(.7+i%5*.25),x=sp.getX(i)+Math.sin(t*2+i)*dt*.25;if(y>3.4||y<0){y=rr(.3,.9);x=rr(-.2,.2);sp.setZ(i,rr(-.2,.2))}sp.setX(i,x);sp.setY(i,y)}sp.needsUpdate=true}
  shake*=Math.pow(.001,dt);kick*=Math.pow(.0005,dt);const b=still?0:1;C.position.set(cam.p[0]+Math.sin(t*.3)*.06*b+rr(-.5,.5)*shake,cam.p[1]+rr(-.5,.5)*shake-kick*.7,cam.p[2]-kick*.7);C.lookAt(cam.l[0],cam.l[1],cam.l[2]);G.render(S,C)}
return{init,resize,log,chop,aim,spin,fling:v=>{vel=Math.max(-9,Math.min(9,v))},board,gather,pose,fire,reset,dusk:x=>kTo=x,duskNow:x=>{k=kTo=x;light(x)},snap(n){const p=POSE[n];cam={p:[...p.p],l:[...p.l],w:p.w};lens()},pause:b=>paused=b,
// 篝火现场照：当场重画一帧再取，返回画布和以火堆为中心的取景框
photo(){G.render(S,C);const at=(x,y)=>{V3.set(x,y,.1).project(C);return[(V3.x+1)/2*cv.width,(1-V3.y)/2*cv.height]},[cx,cy]=at(0,.75),w=Math.min(cv.width,Math.abs(at(2.3,.75)[0]-at(-2.3,.75)[0])),h=w*400/720;return{img:cv,w,x:Math.max(0,Math.min(cv.width-w,cx-w/2)),y:Math.max(0,Math.min(cv.height-h,cy-h*.5))}},stats:()=>({calls:G.info.render.calls,tris:G.info.render.triangles,geo:G.info.memory.geometries,tex:G.info.memory.textures,piled:piled.length,stand:stand.length,fallen:fallen.length}),gaps:()=>{const w=stand.map(world),o=[];w.forEach((a,i)=>w.forEach((b,j)=>{if(j>i)o.push(+Wood.gap(a,b).d.toFixed(3))}));return o},pieces:()=>stand.map(g=>{const p=g.position.clone();p.y=TOP+cur.h;p.project(C);const r=cv.getBoundingClientRect();return{x:r.left+(p.x+1)/2*r.width,y:r.top+(1-p.y)/2*r.height,a:Wood.area(g.userData.poly),c:!!g.userData.c}})}})();
