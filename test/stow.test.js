// node test/stow.test.js  入垛：起飞时和碎块一模一样，路上变成成品，落定时和实例一模一样
const assert=require('assert'),fs=require('fs'),vm=require('vm');global.self=global;vm.runInThisContext(fs.readFileSync(__dirname+'/../js/three.min.js','utf8')+';globalThis.THREE=THREE');const T=THREE,W=require('../js/wood.js'),S=require('../js/stow.js');
/* 槽位：固定、互不重叠 */
const box=k=>{const s=S.slot(k),m=new T.Object3D();S.place(s,m);m.updateMatrix();const p=S.geometry(s.kind).attributes.position,v=[];for(let i=0;i<p.count;i++)v.push(new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(m.matrix));return v};
const B=[];for(let k=0;k<S.CAP;k++){assert.deepEqual(S.slot(k),S.slot(k));B.push(box(k))}
const hull=v=>{const z=v.map(p=>p.z),u=[];for(const p of v)if(!u.some(q=>Math.hypot(q.x-p.x,q.z-p.y)<1e-6))u.push({x:p.x,z:p.y});const c=W.centre(u);u.sort((a,b)=>Math.atan2(a.z-c.z,a.x-c.x)-Math.atan2(b.z-c.z,b.x-c.x));return{u,a:Math.min(...z),b:Math.max(...z),y:Math.min(...v.map(p=>p.y))}},H=B.map(hull);
for(let i=0;i<H.length;i++){assert(H[i].y>0,'不埋进地里 '+i);for(let j=i+1;j<H.length;j++){if(H[i].a>=H[j].b||H[j].a>=H[i].b)continue;assert(W.gap(H[i].u,H[j].u).d>0,`第 ${i} 块和第 ${j} 块重叠`)}}
/* 飞行：各种碎块 */
const pieces=[];for(let s=1;s<60;s++){let L=[W.section(.45+s%30/100,28,.06,s)];for(let i=0;i<1+s%4;i++){const q=W.turned(L.shift(),s*1.7+i*2.1),c=W.centre(q);L.push(...W.split(q,0,1,c.x+(s%5-2)*.05,c.z))}for(const p of L){const c=W.centre(p);pieces.push(p.map(v=>({...v,x:v.x-c.x,z:v.z-c.z})))}}
const thin=[{x:-.5,z:-.02,ox:-.5,oz:-.02,cut:true},{x:.5,z:-.02,ox:.5,oz:-.02,cut:true},{x:.5,z:.02,ox:.5,oz:.02,cut:true},{x:-.5,z:.02,ox:-.5,oz:.02,cut:true}];pieces.push(thin);
let mx=0;pieces.forEach((poly,n)=>{const o=new T.Group(),h=.95+n%30/100,R=.6;o.userData={poly,h,R};o.position.set(1,.3,.7);o.quaternion.setFromAxisAngle(new T.Vector3(1,2,-1).normalize(),1+n*.3);o.updateMatrix();const s=S.slot(n%S.CAP),f=S.flight(o,s,null);f.object.updateMatrix();const P=f.body.geometry.attributes.position,N=f.body.geometry.attributes.normal,v=new T.Vector3(),inv=o.matrix.clone().invert();
  // 起飞帧：每个顶点都在原碎块的表面上，原碎块的每个角都还在
  const at=[];for(let i=0;i<P.count;i++){v.fromBufferAttribute(P,i);assert(Number.isFinite(v.x+v.y+v.z));v.applyMatrix4(f.object.matrix).applyMatrix4(inv);at.push({x:v.x,y:v.y,z:v.z});assert(Math.abs(Math.abs(v.y)-h/2)<1e-4);assert(W.distance(poly,v.x,v.z)<1e-4,'起飞就变形了 '+n)}
  for(const q of poly)assert(at.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<1e-3),'丢了一个角 '+n);
  // 变形过程：法线朝外，宽度只减不增
  for(const m of[0,.3,.6,1]){f.shape(m,m);for(let i=0;i<P.count;i++)if(Math.abs(N.getZ(i))<.5)assert(P.getX(i)*N.getX(i)+P.getY(i)*N.getY(i)>-.02,'翻面了 '+n+' '+m)}
  // 变完：顶点全在成品轮廓上，四个角都在
  const K=S.KIND[s.kind].pts.map(([x,z])=>({x,z}));const e=[];for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i);e.push({x,y});mx=Math.max(mx,W.distance(K,x,y));assert(Math.abs(Math.abs(P.getZ(i))-s.len/2)<1e-5)}for(const q of K)assert(e.some(p=>Math.hypot(p.x-q.x,p.y-q.z)<1e-3),'成品缺角 '+n);
  // 80% 以后就是标准成品；落定的位置和实例一致
  f.update(.8);assert(!f.body.visible);f.update(1);f.object.updateMatrixWorld(true);const g=f.object.children[1],want=new T.Object3D();S.place(s,want);want.updateMatrix();want.matrix.elements.forEach((x,i)=>assert(Math.abs(x-g.matrixWorld.elements[i])<1e-6,'落定姿态不一致'));assert.equal(g.geometry,S.geometry(s.kind));f.dispose()});
assert(mx<1e-3,'成品轮廓误差 '+mx);
/* 路线：从墩子四周任何地方起飞，都不从墩子上方过；左右各去各的 */
for(let n=0;n<60;n++){const ps=Array.from({length:2+n%7},(_,i)=>{const a=n*.7+i*1.3,o=new T.Group();o.userData={poly:pieces[(n+i)%200],h:1.1,R:.6};o.position.set(Math.cos(a)*1.75,.3,Math.sin(a)*1.75);return o}),from=n*3,q=S.assign(ps,from);assert.equal(new Set(q).size,ps.length);
  const xs=d=>q.filter((_,i)=>S.slot(from+i).side===d).map(o=>o.position.x);assert(Math.max(...xs(-1))<=Math.min(...xs(1))+1e-9,'左右交叉');
  q.forEach((o,i)=>{const f=S.flight(o,S.slot(from+i),null);let m=9;for(let t=0;t<=1;t+=.02){f.update(t);m=Math.min(m,Math.hypot(f.object.position.x,f.object.position.z))}assert(m>1.2,'擦过墩子 '+m.toFixed(2)+' '+n);f.dispose()})}
/* 灯笼立在两垛中间：任何垛高、任何倒法都不穿过它 */
{const src=require('fs').readFileSync(__dirname+'/../js/scenery.js','utf8').match(/lamp=\{x:([-.\d]+),y:[-.\d]+,z:([-.\d]+)/),lx=+src[1],lz=+src[2];let m=9;for(let from=0;from<S.CAP+30;from+=3)for(let v=0;v<6;v++){const ps=Array.from({length:2+v},(_,i)=>{const a=v*1.1+i*.8+from,o=new T.Group();o.userData={poly:pieces[(from+i)%200],h:1.1,R:.6};o.position.set(Math.cos(a)*1.75,.3,Math.sin(a)*1.75);return o});
  S.assign(ps,from).forEach((o,i)=>{const f=S.flight(o,S.near(S.slot(from+i),o),null);for(let t=0;t<=1;t+=.04){f.update(t);m=Math.min(m,Math.hypot(f.object.position.x-lx,f.object.position.z-lz))}f.dispose()})}console.log('离灯笼最近',m.toFixed(2));assert(m>.5,'穿过灯笼')}
/* 一批：时长、次数、取消 */
(async()=>{for(const stop of[0,250]){let tw=[],t=0,hit=0,end=null;const anim=(d,f,e,delay)=>new Promise(r=>tw.push({d:d*1000,f,t:-delay*1000,r})),scene=new T.Scene(),ps=pieces.slice(0,8).map(poly=>{const o=new T.Group();o.userData={poly,h:1,R:.6};return o}),b=S.run(ps,212,{scene,mats:null,anim,onLand:s=>{hit++}});b.done.then(x=>end=[x,t]);
  while(t<1300){t+=16;for(const o of tw.slice()){o.t+=16;if(o.t<0)continue;const q=Math.min(1,o.t/o.d);o.f(q);if(q>=1){tw.splice(tw.indexOf(o),1);o.r()}}if(stop&&t>=stop&&!end)b.cancel();await 0;await 0;await 0}
  assert.equal(scene.children.length,0,'有残留');if(stop){assert.deepEqual([hit,end[0]],[0,false])}else{assert.equal(hit,8);assert(end[0]&&end[1]<=656,'太久 '+end)}}
 assert(S.slot(S.CAP).over&&!S.slot(S.CAP-1).over);console.log('入垛：通过；碎块',pieces.length,'种，成品轮廓最大误差',mx.toExponential(1))})().catch(e=>{console.error(e);process.exit(1)});
