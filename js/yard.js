/* 院子：场景、斧头、木头动画、天色、篝火。不知道选词和进度。
   Yard.init(canvas) log(词,{r,h}) chop(屏幕x,y,落斧回调) aim(x,y) spin(角) fling(角速度) board(词,读音,意思) gather() stock(块数) dusk(0~1) pose(名) fire(开) */
const Yard=(()=>{
const T=THREE,TOP=.8;let G,S,C,cv,cur=null,stand=[],fallen=[],plank=null,line,vel=0,stop=0,fx,tw=[],axe,axeIn,scene,glow,flames=[],sparks,W=1,HH=1,t=0,last=0,pu=0,pv=0,ro=0,rv=0,still=false,paused=false,fireOn=0,k=0,kTo=0,seed=1,slow=0,bad=0;
const E={out:x=>1-(1-x)**3,in:x=>x*x*x,in2:x=>x*x,io:x=>x<.5?4*x**3:1-(2-2*x)**3/2,lin:x=>x,back:x=>1+2.2*(x-1)**3+1.2*(x-1)**2};
const anim=(d,f,e='out',delay=0)=>new Promise(r=>{tw.push({t:-delay,d,f,e:E[e],r})});
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},rr=(a,b)=>a+Math.random()*(b-a);
const std=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:1,...o}),col=(a,b,x)=>new T.Color(a).lerp(new T.Color(b),x);
const add=(g,m,x=0,y=0,z=0,p=S)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
/* ---------- 道具 ---------- */
function makeAxe(){axe=new T.Group();axeIn=new T.Group();axe.add(axeIn);const h=add(new T.CylinderGeometry(.045,.06,2.3,10),std('#b9763f',{roughness:.6}),0,0,-1.05,axeIn);h.rotation.x=Math.PI/2;h.scale.x=.75;add(new T.CylinderGeometry(.062,.066,.5,10),std('#9c3b2c'),0,0,-.18,axeIn).rotation.x=Math.PI/2;
  const g=new T.BufferGeometry(),p=[],c=[],R=[[.2,.085,.115,.2],[.04,.1,.12,.26],[-.2,.056,.165,.4],[-.34,.02,.225,.85],[-.4,.003,.245,1]].map(([y,w,l,k])=>({k,q:[[-w,y,-l],[w,y,-l],[w,y,l],[-w,y,l]]})),V=(a,k)=>{p.push(...a);c.push(k*.92,k*.97,k)},quad=(a,b,c2,d,k,m)=>{V(a,k);V(b,k);V(c2,m);V(a,k);V(c2,m);V(d,m)};for(let i=0;i<4;i++){const A=R[i],B=R[i+1];for(let j=0;j<4;j++){const n=(j+1)%4;quad(A.q[n],A.q[j],B.q[j],B.q[n],A.k,B.k)}}const t0=R[0].q;quad(t0[0],t0[3],t0[2],t0[1],.3,.3);
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();const hd=add(g,new T.MeshStandardMaterial({vertexColors:true,metalness:.3,roughness:.32,side:T.DoubleSide}),0,0,-2.15,axeIn);hd.scale.setScalar(1.12);axe.position.set(.05,0,2.15);axe.visible=false;S.add(axe)}
function makeFire(){const c=mk(128,192),d=c.getContext('2d'),g=d.createRadialGradient(64,140,4,64,120,74);g.addColorStop(0,'#fff6cf');g.addColorStop(.25,'#ffd25e');g.addColorStop(.6,'#ff7a1fcc');g.addColorStop(1,'#ff3a0000');d.fillStyle=g;d.beginPath();d.moveTo(64,4);d.quadraticCurveTo(118,90,108,146);d.quadraticCurveTo(64,206,20,146);d.quadraticCurveTo(10,90,64,4);d.fill();const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;
  for(let i=0;i<7;i++){const o=new T.Mesh(new T.PlaneGeometry(.95,1.75),new T.MeshBasicMaterial({map:x,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:0}));o.geometry.translate(0,.5,0);o.position.set((i-3)*.11,.22,.34+(i%3)*.05);S.add(o);flames.push(o)}
  glow=new T.PointLight('#ff8a35',0,14,1.6);glow.position.set(0,1.2,.5);S.add(glow);const n=40,a=new Float32Array(n*3);for(let i=0;i<n;i++)a[i*3+1]=-5;const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(a,3));sparks=new T.Points(b,new T.PointsMaterial({color:'#ffb04a',size:.05,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));S.add(sparks)}
function light(x){scene.light(x)}
/* ---------- 镜头 ---------- */
const POSE={title:{p:[-.4,2.5,6.6],l:[.2,1.5,-1],w:3.5},work:{p:[0,5.1,4.9],l:[0,1.02,-.45],w:3.75},fire:{p:[0,2.7,6.2],l:[0,-1.75,0],w:3.9},fireWide:{p:[1.5,2.3,6.2],l:[1.5,.75,0],w:3.6}/* 横屏：火在左，面板在右 */};
let cam={p:[...POSE.title.p],l:[...POSE.title.l],w:POSE.title.w};
let working=false;function pose(n,d=1.5){working=n==='work';const a=JSON.parse(JSON.stringify(cam)),b=n==='fire'&&W>HH&&W>=700?POSE.fireWide:POSE[n];return anim(d,q=>{const m=(u,v)=>u+(v-u)*q;cam.p=a.p.map((v,i)=>m(v,b.p[i]));cam.l=a.l.map((v,i)=>m(v,b.l[i]));cam.w=m(a.w,b.w);lens()},'io')}
// 镜头保证左右至少能看到 w 米
function lens(){const d=Math.hypot(cam.p[0]-cam.l[0],cam.p[1]-cam.l[1],cam.p[2]-cam.l[2]),a=W/HH,h=Math.max(4.3,cam.w/a);C.aspect=a;C.fov=2*Math.atan(h/2/d)*57.2958;C.updateProjectionMatrix()}
/* ---------- 木头 ----------
   墩子上的每一块：group 的原点在这块的重心，userData={poly(相对重心),h,R,c:裂口}。世界位置 = group 的 x/z 和绕 y 的转角。 */
function capGeo(poly,y,R){const c=Wood.centre(poly),p=[],u=[],n=[],V=q=>{p.push(q.x,y,q.z);n.push(0,1,0);u.push(q.ox/(2.05*R)+.5,.5-q.oz/(2.05*R))};for(let i=0;i<poly.length;i++){V(c);V(poly[(i+1)%poly.length]);V(poly[i])}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));return g}
function free(o){S.remove(o);o.traverse(m=>{if(m.geometry)m.geometry.dispose();const x=m.material;if(x&&!Array.isArray(x)&&x.userData.own){x.map&&x.map.dispose();x.dispose()}})}
// 用世界坐标的多边形造一块，立在墩子上
function part(world,h,R,ink){const c=Wood.centre(world),poly=world.map(q=>({...q,x:q.x-c.x,z:q.z-c.z})),g=new T.Group(),m=Wood.piece(poly,h,R);m.position.y=-h/2;g.add(m);if(ink){const k=new T.Mesh(capGeo(poly,h/2+.003,R),ink);k.receiveShadow=true;g.add(k)}g.position.set(c.x,TOP+h/2,c.z);g.userData={poly,h,R,y0:TOP+h/2,c:false,px:0,pz:0,prop:true};S.add(g);return g}
const world=g=>Wood.turned(g.userData.poly,g.rotation.y,g.position.x,g.position.z);
async function log(word,{r,h},onLand){const ink=Wood.brand([{text:word,size:word.length>3?130:word.length>2?150:190,y:256,bold:true,fit:440}]);ink.userData.own=true;const poly=Wood.section(r,28,.06,++seed);cur={r,h,ink,whole:Wood.area(poly)};const g=part(poly,h,r,ink);g.userData.ring=true;stand=[g];vel=0;const y=TOP+h/2,z=rr(-.35,.35);
  await anim(.3,q=>{g.position.y=y+(1-q)*3.4;/* 从画面外落下，不在半空凭空出现 */g.rotation.x=(1-q)*.3;g.rotation.z=(1-q)*z},'in2');onLand&&onLand();punch(.5+r*1.2,0);fx.dust(0,TOP+.06,0,5,.35+r*.3,1.3);puff(0,TOP,0,3+r*5|0,.5);anim(.12,q=>{const b=Math.sin(q*3.14);g.scale.set(1+b*.02,1-b*.03,1+b*.02)},'lin')}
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
const AIM=.13;// 落斧线只把两端画实，中间很淡，不穿字
function aim(px,py){const t=px==null?null:target(px,py);line.visible=!!t;if(t){line.position.set(t.x,TOP+cur.h+.012,(t.z0+t.z1)/2);const[a,b,m]=line.children,e=Math.min(AIM,t.len*.4);a.scale.z=b.scale.z=e;a.position.z=-(t.len-e)/2;b.position.z=(t.len-e)/2;m.scale.z=Math.max(.001,t.len-e*2);a.material.color.set(t.snap?'#e99b35':'#c44830')}return!!t}
const puff=(x,y,z,n,v)=>fx.chips(x,y,z,n,v);
// 镜头挨一下：沿视线往下沉再弹回来，带一点侧倾。用弹簧而不是乱抖，连着劈也不晕
const PUNCH=.65,punch=(p,r)=>{if(!still){pv+=p*PUNCH;rv+=r*PUNCH}};
/* ---------- 斧头 ---------- */
async function swing(t){axe.visible=true;const y=TOP+cur.h+.36,z=2.15+(t.z0+t.z1)/2,up=1.12;let tr=0;axe.rotation.z=0;await anim(.065,q=>{axe.position.set(t.x+.02+.2*(1-q),y+.22*(1-q),z);axe.rotation.x=up+q*.42;axe.scale.setScalar(.8+.2*q)},'out');await anim(.075,q=>{if(q>.25&&!tr){tr=1;if(!still)fx.trail(t.x+.02,y,z)}axe.rotation.x=up+.42-(up+.45)*q},'in')}
const lift=(d=.1)=>{const n=++lift.n;lift.a=axe.rotation.x;lift.y=axe.position.y;return anim(.15,q=>{if(n===lift.n){axe.rotation.x=lift.a+q*1.7;axe.rotation.z=0;axe.position.y=lift.y+q*.5}},'in',d).then(()=>{if(n===lift.n)axe.visible=false})};lift.n=0;
/* 劈一斧。返回 {miss} 或 {through:劈开了, left:墩子上还剩几块, fell:掉下去几块, thick}；onHit 在斧头落下的那一刻调用 */
async function chop(px,py,onHit){const t=target(px,py);line.visible=false;if(!t)return{miss:true};vel=0;lift.n++;const g=t.g,thick=t.len,through=Rules.through(t.len,!!g.userData.c);await swing(t);
  const u=g.userData,c=u.c,X0=t.x,ZM=(t.z0+t.z1)/2,YT=TOP+cur.h;
  if(!through){onHit&&onHit({through,thick,last:false});stop=.025;punch(1.5,.1);fx.slit(X0,YT+.02,ZM,t.len*.8,.2);fx.chips(X0,YT,ZM,9,.8,true,t.len*.6);still||scene.wave(.35);crack(t);fx.tick(.04,C,true);// 斧头卡在木头里抖两下再拔出来
    const n=lift.n;anim(.16,q=>{if(n===lift.n-1)axe.rotation.z=Math.sin(q*22)*.035*(1-q)},'lin');lift(.15);return{through,left:stand.length,fell:0,thick}}
  let ps=Wood.split(t.w,0,1,t.x,0).map((q,i)=>({q,s:i?-1:1}));
  // 之前裂了口、这一斧又劈在别处：旧裂口也跟着裂到底，不会长回去
  if(c&&!t.snap){const a=g.rotation.y-c.yaw,X=g.position.x+c.dx*Math.cos(a),Z=g.position.z-c.dx*Math.sin(a);ps=ps.flatMap(({q,s})=>{const h=Wood.split(q,Math.sin(a),Math.cos(a),X,Z).filter(v=>v.length>2&&Wood.area(v)>.004);return h.length===2?h.map(v=>({q:v,s})):[{q,s}]})}
  // 三档力度：裂口 < 劈开 < 清空墩子的最后一斧，最后一斧定格最久
  const last=stand.length===1&&ps.every(({q})=>Rules.small(Wood.area(q),cur.whole)),pw=last?1:Math.min(.8,.45+thick*.22);onHit&&onHit({through,thick,last});stop=last?.055:.04;
  punch(1.7+pw*2.1,(X0>=0?-1:1)*(.08+pw*.16));fx.slit(X0,YT+.02,ZM,t.len,pw);fx.chips(X0,YT-.08,ZM,last?18:10+Math.min(4,thick*3)|0,.95+pw*.35,true,t.len*.8);fx.dust(X0,TOP+.14,ZM+.3,4,.5+pw*.4,1.2+pw);fx.dust(X0,YT,ZM,3,.35+pw*.35,.7);still||scene.wave(.4+pw*.6);
  for(const o of stand)if(o!==g){const y=o.userData.y0;anim(.2,q=>{o.position.y=y+Math.sin(q*3.14)*.07*pw},'lin')}// 旁边的柴被震得一跳
  stand.splice(stand.indexOf(g),1);free1(g);const down=[];
  for(const{q,s}of ps){const o=part(q,u.h,u.R,cur.ink);o.userData.px=u.px;o.userData.pz=u.pz;if(Rules.small(Wood.area(q),cur.whole)){o.userData.px=o.userData.pz=0;down.push([o,s])}else stand.push(o);
    // 顺着裂口劈开时，从张着口的样子接着分开，中间不并拢
    const y=o.position.y,x=c&&t.snap?s*Math.sin(TILT)*u.h/2:0;o.position.x+=x;if(x){o.rotation.z=-s*TILT;if(stand.includes(o))anim(.2,k=>{o.rotation.z=-s*TILT*(1-k)},'out')}else if(stand.includes(o))anim(.22,k=>{o.rotation.z=-s*.06*Math.sin(k*3.14);o.position.y=y},'out')}
  separate();drift(.05);fx.tick(.04,C,true);/* 定格的那一帧就已经炸开，而不是停在没动的样子 */const fell=down.length;for(const[o,s]of down)topple(o,s);
  {const n=lift.n;anim(.045,q=>{if(n===lift.n-1)axe.rotation.x=-.03-.13*q},'out').then(()=>{if(n===lift.n-1){lift.a=axe.rotation.x}})}lift(.065);return{through,left:stand.length,fell,thick}}
// 只拿掉这一块的网格，烙字材质留给劈出来的两块
function free1(g){S.remove(g);g.traverse(m=>m.geometry&&m.geometry.dispose())}
// 没劈透：上宽下窄裂开一道口子
const TILT=.055;function crack(t){const g=t.g,u=g.userData,w=t.w,dx=t.x-g.position.x;u.c={dx,yaw:g.rotation.y};const yaw=g.rotation.y,two=Wood.split(w,0,1,t.x,0);g.traverse(m=>m.geometry&&m.geometry.dispose());g.clear();
  const hinge=two.map((q,i)=>{const s=i?-1:1,a=new T.Group(),poly=q.map(v=>({...v,x:v.x-t.x,z:v.z-g.position.z})),m=Wood.piece(poly,u.h,u.R),k=new T.Mesh(capGeo(poly,u.h+.003,u.R),cur.ink);k.receiveShadow=true;a.add(m,k);a.position.set(dx,-u.h/2,0);a.userData.s=s;return a});const hold=new T.Group();hold.rotation.y=-yaw;hold.add(...hinge);g.add(hold);
  anim(.2,q=>{for(const a of hinge)a.rotation.z=-a.userData.s*TILT*q},'back')}
// 倒下去：朝外翻 90 度，树皮着地，劈面朝上
const Q1=new T.Quaternion(),Q2=new T.Quaternion(),UP=new T.Vector3(0,1,0),AX=new T.Vector3();
const landed=()=>Promise.all(fallen.map(o=>o.userData.land));
function topple(o,s){return o.userData.land=tip(o,s)}
async function tip(o,s){const u=o.userData,x0=o.position.x,z0=o.position.z,y0=o.position.y;let d=0,best=1e9;// 往空的地方倒，不从还立着的柴里穿过去
  for(let i=0;i<24;i++){const a=i/24*6.2832+rr(-.12,.12),cx=Math.cos(a),cz=Math.sin(a);let m=-.35*cx*s-.3*cz+(cz<-.3?.5:0);for(const g of stand){const x=g.position.x+g.userData.px-x0,z=g.position.z+g.userData.pz-z0,l=Math.hypot(x,z)||1;m+=3*Math.max(0,(cx*x+cz*z)/l)}for(const f of fallen){const k=Math.abs(Math.atan2(Math.sin(f.userData.dir-a),Math.cos(f.userData.dir-a)));m+=.8*Math.max(0,1-k/.8)}if(m<best){best=m;d=a}}
  const dx=Math.cos(d),dz=Math.sin(d),rest=Math.max(...u.poly.map(q=>q.x*dx+q.z*dz))*.95,far=1.12+u.h/2+rr(0,.22),yaw=rr(-.3,.3);u.dir=d;u.down=false;fallen.push(o);AX.set(dz,0,-dx);const ax=AX.clone();
  const set=(tip,y,k)=>{Q1.setFromAxisAngle(ax,tip);Q2.setFromAxisAngle(UP,k*yaw);o.quaternion.copy(Q2).multiply(Q1);o.position.set(x0+(dx*far-x0)*k,y,z0+(dz*far-z0)*k)};
  await anim(.38,q=>set(1.5708*Math.min(1,q*1.12),y0+(rest-y0)*q*q+Math.sin(q*3.14)*.3,q),'lin');u.down=true;puff(dx*far,rest*.4,dz*far,5,.5);fx.dust(dx*far,.12,dz*far,3,.5,.8);punch(.5,0);dispatchEvent(new CustomEvent('woodland',{detail:Wood.area(u.poly)}));
  anim(.09,q=>{o.position.y=rest+Math.sin(q*3.14)*.045},'lin')}
/* ---------- 词板：劈完以后立在墩子上 ---------- */
async function board(word,read,mean){fx.land();const b=new T.Group(),m=new T.Mesh(new T.BoxGeometry(2.5,1.4,.09),Wood.mats().plank);m.castShadow=m.receiveShadow=true;const same=read===word,k=Wood.brand([{text:word,size:same?220:190,y:same?200:170,bold:true,fit:900},...(same?[]:[{text:read,size:92,y:318,bold:true,fit:900,color:'#a8321f'}]),{text:mean,size:94,y:same?430:456,sans:true,bold:true,fit:930,wrap:mean.length>14}],{w:1024,h:573});k.userData.own=true;const f=new T.Mesh(new T.PlaneGeometry(2.5,1.4),k);f.position.z=.048;b.add(m,f);b.userData.prop=true;S.add(b);plank=b;
  await anim(.26,q=>{b.position.set(0,TOP+.1+.56*q,.12);b.rotation.x=-1.45+.83*q;b.scale.setScalar(.55+.45*q)},'out')}
/* ---------- 柴堆：全程只有这一套 ----------
   劈下来的每一块都飞到自己的位置，落定时换成同样大小的成品劈柴，之后不再动、不清空。
   左右各一垛，中间留空；一垛前后 3 排，每排 6 列 6 层，先码满前排。第 k 块的位置只由 k 决定，所以存档只记总块数。 */
const ROWS=3,CAP=2*36*ROWS,SX=1.55,SZ=-3.65,DZ=.9,CW=.18,CH=.145;let heap=null,shadows=[],stackN=0;
const hash=k=>{const x=Math.sin(k*12.9898+4.1)*43758.5453;return x-Math.floor(x)};
function slot(k){const s=k%2?1:-1,m=k>>1,r=m/36|0,l=(m%36)/6|0,c=m%6;return{x:s*SX+(c-2.5)*.205,y:.095+l*.165,z:SZ-r*DZ+(hash(k)-.5)*.07,len:.72+hash(k+500)*.12,roll:(hash(k+900)-.5)*.105,kind:hash(k+70)<.5?0:1,flip:hash(k+33)<.5?0:Math.PI}}
// 成品劈柴：四边形截面，一条边是树皮，其余是劈面；长 1，长轴沿 z
function billet(pts,bark){const p=[],c=[],C={f:new T.Color('#dcaa70'),e:new T.Color('#c48c50'),b:new T.Color('#63432c')},tri=(q,k)=>{for(const v of q){p.push(...v);c.push(C[k].r,C[k].g,C[k].b)}},n=pts.length,v=(i,z)=>[pts[i][0],pts[i][1],z];
  for(let i=0;i<n;i++){const j=(i+1)%n,k=i===bark?'b':'f';tri([v(i,-.5),v(j,-.5),v(j,.5),v(i,-.5),v(j,.5),v(i,.5)],k)}for(let i=1;i<n-1;i++){tri([v(0,.5),v(i,.5),v(i+1,.5)],'e');tri([v(0,-.5),v(i+1,-.5),v(i,-.5)],'e')}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return g}
function makeHeap(){const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),a=CW/2,b=CH/2;heap=[billet([[-a,-b],[a,-b*.9],[a*.62,b],[-a*.74,b*.86]],2),billet([[-a,-b*.9],[a*.9,-b],[a,b*.7],[-a*.35,b]],3)].map(g=>{const o=new T.InstancedMesh(g,m,CAP);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;S.add(o);return o});
  const c=mk(128,96),d=c.getContext('2d'),q=d.createRadialGradient(64,64,10,64,64,62);q.addColorStop(0,'#2a1a0eff');q.addColorStop(.62,'#2a1a0ecc');q.addColorStop(1,'#2a1a0e00');d.scale(1,.75);d.fillStyle=q;d.fillRect(0,0,128,128);const x=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,opacity:.24,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),g=new T.PlaneGeometry(1.4,1.05);g.rotateX(-Math.PI/2);
  for(let r=0;r<ROWS;r++)for(const s of[-1,1]){const o=new T.Mesh(g,x);o.position.set(s*SX,.012,SZ-r*DZ);o.userData.from=r*72+(s>0?1:0);S.add(o);shadows.push(o)}}
const HD=new (T.Object3D)();function setBillet(k,on){const s=slot(k),o=heap[s.kind];HD.position.set(s.x,s.y,s.z);HD.rotation.set(0,s.flip,s.roll);HD.scale.set(1,1,on?s.len:0);if(!on)HD.scale.setScalar(0);HD.updateMatrix();o.setMatrixAt(k,HD.matrix);o.instanceMatrix.needsUpdate=true;for(const w of shadows)if(w.userData.from===k)w.visible=on}
// 直接摆成 n 块的样子，没有动画
function stock(n){if(!heap)makeHeap();stackN=Math.min(CAP,Math.max(0,n|0));for(let k=0;k<CAP;k++)setBillet(k,k<stackN)}
/* 收柴：词板先收走，碎柴再左右分流入垛。全部落定才算完。
   SHRINK：飞行的最后多少秒里收成成品的大小 */
const FLY=.36,SHRINK=.1;
async function gather(){const b=plank,ps=fallen;plank=null;fallen=[];const jobs=[];if(b)jobs.push(anim(.18,q=>{b.position.y=TOP+.66-q*.35;b.scale.setScalar(Math.max(.01,1-q))},'in').then(()=>free(b)));
  let ink=null;ps.forEach((o,i)=>{const full=stackN+i>=CAP,k=full?CAP-72+((stackN+i)%72):stackN+i,s=slot(k),{poly,h}=o.userData;
    for(const c of o.children.slice())if(c.material.userData&&c.material.userData.own){ink=c.material;o.remove(c);c.geometry.dispose()}// 残字不带进柴垛
    // 最长的劈面朝下，量出躺平以后的宽和高
    let e=0,a=0,n=0;poly.forEach((p,j)=>{const q=poly[(j+1)%poly.length],l=Math.hypot(q.x-p.x,q.z-p.z);if(p.cut&&l>e){e=l;n=j;a=Math.atan2(q.z-p.z,q.x-p.x)}});let t=Wood.turned(poly,a);if(t[n].z<0){a+=Math.PI;t=Wood.turned(poly,a)}const X=t.map(p=>p.x),Z=t.map(p=>p.z),w=Math.max(...X)-Math.min(...X),d=Math.max(...Z)-Math.min(...Z);
    // 外层管飞行和缩放，里层只管把劈面转到下面，这样可以沿宽、高、长分别缩放
    const g=new T.Group(),q0=o.quaternion.clone().multiply(new T.Quaternion().setFromAxisAngle(UP,-a)),q1=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2),p0=o.position.clone();g.userData.prop=true;S.remove(o);o.position.set(0,0,0);o.quaternion.setFromAxisAngle(UP,a);g.add(o);g.position.copy(p0);g.quaternion.copy(q0);S.add(g);
    const z=full?SZ-ROWS*DZ:s.z,T0=1-SHRINK/FLY;jobs.push(anim(FLY,r=>{const q=E.io(r),v=Math.max(0,(r-T0)/(1-T0));g.position.set(p0.x+(s.x-p0.x)*q,p0.y+(s.y-p0.y)*q+Math.sin(q*Math.PI)*.65,p0.z+(z-p0.z)*q);g.quaternion.slerpQuaternions(q0,q1,q);g.scale.set(1+(CW/w-1)*v,1+(s.len/h-1)*v,1+(CH/d-1)*v)},'lin',.12+i*.025).then(()=>{S.remove(g);o.traverse(m=>m.geometry&&m.geometry.dispose());if(!full)setBillet(k,true);dispatchEvent(new CustomEvent('woodstack',{detail:i}))}))});
  if(ink){ink.map.dispose();ink.dispose()}stackN=Math.min(CAP,stackN+ps.length);await Promise.all(jobs)}
/* ---------- 篝火 ---------- */
let block,pit;function fire(on){if(!!fireOn!==!!on)glow.intensity=0;fireOn=on?1:0;block.visible=!on;fx.clear();line.visible=false;if(pit){free(pit);pit=null}if(on){pit=new T.Group();for(let i=0;i<6;i++){const a=i/6*6.283,m=part(Wood.split(Wood.section(.5,20,.05,i+3),0,1)[0],1.1,.5);m.position.set(Math.cos(a)*.34,.34,Math.sin(a)*.34);m.quaternion.identity();m.rotation.order='YXZ';m.rotation.set(.62,-a-Math.PI/2,0);m.scale.setScalar(.6);pit.add(m)}for(let i=0;i<11;i++){const a=i/11*6.283;const s=add(new T.SphereGeometry(.17,7,5),std('#77727a',{flatShading:true}),Math.cos(a)*.86,.06,Math.sin(a)*.86,pit);s.scale.y=.7;s.rotation.y=i}S.add(pit)}}
// 重来：取消所有进行中的动画（它们的后续步骤不再执行），清掉全部木头
function reset(){tw.length=0;for(const o of S.children.slice())if(o.userData.prop)free(o);stand=[];fallen=[];plank=cur=null;axe.visible=false;vel=stop=pu=pv=ro=rv=0;lift.n++;fire(false)}
/* ---------- 主循环 ---------- */
function init(canvas,reduced){cv=canvas;still=reduced;G=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});G.shadowMap.enabled=true;G.toneMapping=T.ACESFilmicToneMapping;G.toneMappingExposure=1.05;S=new T.Scene();S.fog=new T.Fog('#dcebdc',13,44);C=new T.PerspectiveCamera(45,1,.1,90);
  scene=Scenery.build(S,TOP);
  fx=Fx.build(S,TOP);block=Wood.piece(Wood.section(.98,30,.07,4),TOP,.98,true);S.add(block);line=new T.Group();{const g=new T.BoxGeometry(.022,.006,1),e=new T.MeshBasicMaterial({color:'#c44830'}),m=new T.MeshBasicMaterial({color:'#c44830',transparent:true,opacity:.18,depthWrite:false});line.add(new T.Mesh(g,e),new T.Mesh(g,e),new T.Mesh(g,m))}line.visible=false;S.add(line);makeAxe();makeFire();light(0);canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();dispatchEvent(new Event('yardlost'))});resize();requestAnimationFrame(frame)}
function resize(){const r=cv.getBoundingClientRect();W=Math.max(1,r.width);HH=Math.max(1,r.height);G.setPixelRatio(Math.min(devicePixelRatio||1,2)*(slow?.7:1));G.setSize(W,HH,false);lens()}
function frame(now){requestAnimationFrame(frame);if(document.hidden||paused){last=now;return}const raw=(now-last)/1000;last=now;let dt=Math.min(.05,raw);t+=dt;if(stop>0){stop-=dt;dt*=.06}if(vel){spin(vel*dt);vel*=Math.exp(-dt/.12);if(Math.abs(vel)<.02)vel=0}scene.tick(t,raw<.2?raw:dt,still);if(raw<.2){bad=raw>.026?bad+1:Math.max(0,bad-.5);if(bad>70&&!slow){slow=1;scene.thin();resize()}}
  drift(dt);for(const o of tw.slice()){o.t+=dt;if(o.t<0)continue;const q=Math.min(1,o.t/o.d);o.f(o.e(q));if(q>=1){tw.splice(tw.indexOf(o),1);o.r()}}
  if(Math.abs(kTo-k)>.0005){k+=(kTo-k)*Math.min(1,dt*1.1);light(k)}
  fx.tick(dt,C,block.visible);
  flames.forEach((o,i)=>{const a=o.material;a.opacity+=((fireOn?.23:0)-a.opacity)*dt*3;o.visible=a.opacity>.01;const f=1+.22*Math.sin(t*(7+i)+i*2)+.12*Math.sin(t*17+i);o.scale.set(.9+.12*Math.sin(t*5+i),f*(1.25-Math.abs(i-3)*.17),1);o.rotation.z=Math.sin(t*3+i)*.09});
  const la=scene.lamp;if(fireOn)glow.position.set(0,1.2,.5);else glow.position.set(la.x+.9,la.y+1.9,la.z+2);glow.color.set(fireOn?'#ff8a35':'#ffd9a8');glow.intensity+=((fireOn?16+Math.sin(t*11)*2.6+Math.sin(t*23)*2:scene.glow*(13+Math.sin(t*5)*.5))-glow.intensity)*Math.min(1,dt*6);
  const sp=sparks.geometry.attributes.position;sparks.visible=!!fireOn;if(sparks.visible){for(let i=0;i<sp.count;i++){let y=sp.getY(i)+dt*(.7+i%5*.25),x=sp.getX(i)+Math.sin(t*2+i)*dt*.25;if(y>3.4||y<0){y=rr(.3,.9);x=rr(-.2,.2);sp.setZ(i,rr(-.2,.2))}sp.setX(i,x);sp.setY(i,y)}sp.needsUpdate=true}
  // 镜头弹簧走真实时间：定格的那一瞬镜头仍在往下沉
  for(let i=0,h=Math.min(.05,raw)/3;i<3;i++){pv+=(-pu*420-pv*24)*h;pu+=pv*h;rv+=(-ro*420-rv*24)*h;ro+=rv*h}C.position.set(cam.p[0]+(still||working?0:Math.sin(t*.3)*.06),cam.p[1]-pu*3.2,cam.p[2]-pu*2.6);C.lookAt(cam.l[0],cam.l[1]+pu*1.3,cam.l[2]);if(ro)C.rotateZ(ro);G.render(S,C)}
return{CAP,init,resize,stock,landed,log,chop,aim,spin,fling:v=>{vel=still?0:Math.max(-3.5,Math.min(3.5,v))},board,gather,pose,fire,reset,dusk:x=>kTo=x,duskNow:x=>{k=kTo=x;light(x)},snap(n){const p=POSE[n];cam={p:[...p.p],l:[...p.l],w:p.w};lens()},pause:b=>paused=b,
// 篝火现场照：当场重画一帧再取，返回画布和以火堆为中心的取景框
photo(){G.render(S,C);const at=(x,y)=>{V3.set(x,y,.1).project(C);return[(V3.x+1)/2*cv.width,(1-V3.y)/2*cv.height]},[cx,cy]=at(0,.75),w=Math.min(cv.width,Math.abs(at(2.3,.75)[0]-at(-2.3,.75)[0])),h=w*400/720;return{img:cv,w,x:Math.max(0,Math.min(cv.width-w,cx-w/2)),y:Math.max(0,Math.min(cv.height-h,cy-h*.5))}},stats:()=>({calls:G.info.render.calls,tris:G.info.render.triangles,geo:G.info.memory.geometries,tex:G.info.memory.textures,stack:stackN,stand:stand.length,fallen:fallen.length}),gaps:()=>{const w=stand.map(world),o=[];w.forEach((a,i)=>w.forEach((b,j)=>{if(j>i)o.push(+Wood.gap(a,b).d.toFixed(3))}));return o},pieces:()=>stand.map(g=>{const p=g.position.clone();p.y=TOP+cur.h;p.project(C);const r=cv.getBoundingClientRect();return{x:r.left+(p.x+1)/2*r.width,y:r.top+(1-p.y)/2*r.height,a:Wood.area(g.userData.poly),c:!!g.userData.c}})}})();
