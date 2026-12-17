/* 入垛：真实碎块飞进柴垛，路上就变成成品劈柴，落定时只是换个渲染方式，看不出跳变。
   算法参考 Consultant（CONSULT-340aa775）：沿截面周长配对、飞行前 70% 变完形、提前换成标准材质。
   Stow.slot(k) 第 k 块的位置和形状（只由 k 决定，存档只记总数就能还原）
   Stow.geometry(kind) / Stow.material() 成品的几何和材质，实例和飞行终态共用
   Stow.place(slot, 物体) 把成品摆到槽位   Stow.flight(碎块, slot, 树皮/端面/劈面材质) → {object, update(0~1), dispose()}
   Stow.run(碎块们, 起始k, {scene, mats, anim, onLand}) → {done, cancel()} */
const Stow=(()=>{
const T=THREE;
/* ---------- 尺寸和时间（秒） ---------- */
const CW=.18,CH=.145,COL=6,LAYER=6,ROWS=3,CAP=2*COL*LAYER*ROWS,X=1.55,Z=-3.65,DZ=.94;
const FLY=.42,FIRST=.08,GAP=.02,ARC=.58,SHAPE=[.06,.7],PAINT=[.18,.74],READY=.8;
const COLOR={cut:'#dfbd88',end:'#d1a36b',bark:'#583e2c'},ROUGH=.95;
// 两种截面，逆时针；bark 是树皮那条边的编号
const a=CW/2,b=CH/2,KIND=[{pts:[[-a,-b],[a,-b*.9],[a*.62,b],[-a*.74,b*.86]],bark:2},{pts:[[-a,-b*.9],[a*.9,-b],[a,b*.7],[-a*.35,b]],bark:3}];
const clamp=u=>Math.min(1,Math.max(0,u)),S=u=>{u=clamp(u);return u*u*(3-2*u)},span=(t,[p,q])=>S((t-p)/(q-p));
const hash=k=>{const x=Math.sin(k*12.9898+4.1)*43758.5453;return x-Math.floor(x)};
/* ---------- 槽位 ---------- */
// 左右交替；每边先码满前排（由下往上），再码后排。超出 CAP 的飞到最后排后面，被前面的垛挡住
function slot(k){const over=k>=CAP,j=over?CAP-72+k%72:k,m=j>>1,r=over?ROWS:m/(COL*LAYER)|0,kind=hash(j+70)<.5?0:1;
  return{k,over,kind,side:j%2?1:-1,x:(j%2?1:-1)*X+(m%COL-(COL-1)/2)*.205,y:.095+((m%(COL*LAYER))/COL|0)*.165,z:Z-r*DZ+(hash(j)-.5)*.07,len:.72+hash(j+500)*.12,roll:(hash(j+900)-.5)*.105,flip:hash(j+33)<.5?0:Math.PI}}
const YY=new T.Vector3(0,1,0),ZZ=new T.Vector3(0,0,1),Q=new T.Quaternion(),rest=(s,q)=>q.setFromAxisAngle(YY,s.flip).multiply(Q.setFromAxisAngle(ZZ,s.roll));/* 先滚转，再掉头 */
function place(s,o){o.position.set(s.x,s.y,s.z);rest(s,o.quaternion);o.scale.set(1,1,s.len);return o}
/* ---------- 成品：长 1，长轴沿 z ---------- */
const geos=[];let mat=null;
function geometry(kind){if(geos[kind])return geos[kind];const{pts,bark}=KIND[kind],p=[],c=[],n=pts.length,C={cut:new T.Color(COLOR.cut),end:new T.Color(COLOR.end),bark:new T.Color(COLOR.bark)};
  const tri=(q,k)=>{for(const v of q){p.push(...v);c.push(C[k].r,C[k].g,C[k].b)}},v=(i,z)=>[...pts[i%n],z];
  for(let i=0;i<n;i++){const k=i===bark?'bark':'cut';tri([v(i,-.5),v(i+1,-.5),v(i+1,.5),v(i,-.5),v(i+1,.5),v(i,.5)],k)}
  for(let i=1;i<n-1;i++){tri([v(0,.5),v(i,.5),v(i+1,.5)],'end');tri([v(0,-.5),v(i+1,-.5),v(i,-.5)],'end')}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.computeVertexNormals();return geos[kind]=g}
const material=()=>mat||(mat=new T.MeshStandardMaterial({vertexColors:true,roughness:ROUGH}));
/* ---------- 轮廓配对 ---------- */
const dist=(p,q)=>Math.hypot(q.x-p.x,q.y-p.y),mix=(p,q,k)=>{const o={};for(const n in p)if(typeof p[n]==='number')o[n]=p[n]+(q[n]-p[n])*k;return o};
// 把轮廓改成从边 e 上 k 处出发，返回每段 {a,b,u0,u1,tag}，u 是走过的周长比例
function ring(pts,e,k){const n=pts.length,s=mix(pts[e],pts[(e+1)%n],k),L=[{p:s,tag:pts[e].tag}];for(let i=1;i<=n;i++){const q=pts[(e+i)%n];L.push({p:q,tag:q.tag})}L.push({p:s});let t=0;const g=[];
  for(let i=0;i<L.length-1;i++){const l=dist(L[i].p,L[i+1].p);if(l<1e-7)continue;g.push({a:L[i].p,b:L[i+1].p,u0:t,u1:t+=l,tag:L[i].tag})}for(const x of g){x.u0/=t;x.u1/=t}return g}
// 对准用的基准：最长一段连续树皮的中点；没有树皮就取最长劈面的正对面
function base(pts){const n=pts.length,len=i=>dist(pts[i],pts[(i+1)%n]),bark=i=>pts[(i+n)%n].tag==='bark';let best=null;
  if(pts.every((_,i)=>bark(i)))return{e:0,k:.5};
  for(let i=0;i<n;i++)if(bark(i)&&!bark(i-1)){let l=0,j=i;while(bark(j)&&j<i+n)l+=len(j++%n);if(!best||l>best.l)best={l,i}}
  if(best){let r=best.l/2,j=best.i;while(r>len(j%n)){r-=len(j%n);j++}return{e:j%n,k:r/Math.max(1e-9,len(j%n))}}
  let m=0;for(let i=1;i<n;i++)if(len(i)>len(m))m=i;const A=pts[m],B=pts[(m+1)%n],dx=-(B.y-A.y)/len(m),dy=(B.x-A.x)/len(m);/* 逆时针多边形的内法线 */const c=pts.reduce((s,p)=>({x:s.x+p.x/n,y:s.y+p.y/n}),{x:0,y:0});
  for(let i=0;i<n;i++){if(i===m)continue;const p=pts[i],q=pts[(i+1)%n],ex=q.x-p.x,ey=q.y-p.y,d=dx*ey-dy*ex;if(Math.abs(d)<1e-9)continue;const t=((p.x-c.x)*ey-(p.y-c.y)*ex)/d,k=((p.x-c.x)*dy-(p.y-c.y)*dx)/d;if(t>0&&k>=0&&k<=1)return{e:i,k}}return{e:(m+(n>>1))%n,k:.5}}
/* 两条轮廓从各自的基准出发，按走过的周长比例合并断点：起点保留碎块的每个角，终点保留成品的四个角 */
function pair(A,B){const us=[...A,...B].map(s=>s.u0).concat(1).sort((p,q)=>p-q).filter((u,i,L)=>!i||u-L[i-1]>1e-5);us[us.length-1]=1;const out=[];
  for(let i=0;i<us.length-1;i++){const u=us[i],v=us[i+1],m=(u+v)/2,f=R=>{const s=R.find(s=>m>=s.u0&&m<=s.u1)||R[R.length-1],k=w=>clamp((w-s.u0)/(s.u1-s.u0));return{a:mix(s.a,s.b,k(u)),b:mix(s.a,s.b,k(v)),tag:s.tag}};out.push([f(A),f(B)])}return out}
/* ---------- 飞行中的材质：贴图颜色渐渐变成成品颜色，在打光之前混合，所以白天夜里都接得上 ---------- */
let flyMats=null;function blend(src){return flyMats||(flyMats=src.map(m=>{const c=m.clone();c.onBeforeCompile=s=>{s.vertexShader='attribute vec4 aTo;varying vec4 vTo;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vTo=aTo;');s.fragmentShader='varying vec4 vTo;\n'+s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb=mix(diffuseColor.rgb,vTo.rgb,vTo.a);').replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,${ROUGH},vTo.a);`)};c.customProgramCacheKey=()=>'stow';return c}))}
/* ---------- 一块的飞行 ---------- */
/* 不从墩子上方飞过：那样看着像劈完的柴又聚回墩子上。路线往一侧鼓出去，离墩心至少 CLEAR，两侧里取绕得少的 */
const CLEAR=1.3;function route(p0,s){const at=(p,w)=>[p0.x+(s.x-p0.x)*p+s.side*w*4*p*(1-p),p0.z+(s.z-p0.z)*p],need=Math.min(CLEAR,Math.hypot(p0.x,p0.z));for(let k=0;k<=60;k++){const w=(k+1>>1)*.1*(k%2?1:-1);let ok=true;for(let i=1;i<24&&ok;i++){const[x,z]=at(i/24,w);ok=Math.hypot(x,z)>=need-.02}if(ok)return w}return 0}
// 左边的碎块去左垛，右边的去右垛：返回按槽位顺序排好的碎块
// 满垛以后多出来的不占位置，直接去自己那一侧，免得横穿两垛中间的灯笼
const near=(s,o)=>s.over&&o.position.x*s.side<0?{...s,side:-s.side,x:-s.x}:s;
function assign(pieces,from){const L=pieces.slice().sort((a,b)=>a.position.x-b.position.x),n=pieces.filter((_,i)=>slot(from+i).side<0).length,left=L.slice(0,n),right=L.slice(n);return pieces.map((_,i)=>slot(from+i).side<0?left.shift():right.pop())}
const RX=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),-Math.PI/2);
function flight(o,s,mats){const{poly,h,R}=o.userData,n0=poly.length,K=KIND[s.kind];
  // 碎块的截面换到成品的坐标里（长轴 y → z）：(x,z) → (x,-z)，并统一成逆时针
  let src=poly.map((p,i)=>{const q=poly[(i+1)%n0],l=Math.hypot(q.x-p.x,q.z-p.z)||1,ux=(q.x-p.x)/l,uz=(q.z-p.z)/l;let ua,ub;
    if(p.cut){ua=(p.x*ux+p.z*uz)/(2*R)+.5;ub=ua+l/(2*R)}else{ua=Math.atan2(p.oz,p.ox)/6.2832*3;ub=Math.atan2(q.oz,q.ox)/6.2832*3;if(ub<ua-1.5)ub+=3;if(ub>ua+1.5)ub-=3}return{x:p.x,y:-p.z,ox:p.ox,oz:p.oz,tag:p.cut?'cut':'bark',ua,ub}});
  if(src.reduce((t,p,i)=>{const q=src[(i+1)%n0];return t+p.x*q.y-q.x*p.y},0)<0)src=src.map((_,i)=>{const p=src[(n0-i)%n0],e=src[(n0-i-1+n0)%n0];return{...p,tag:e.tag,ua:e.ub,ub:e.ua}});
  const dst=K.pts.map(([x,y],i)=>({x,y,tag:i===K.bark?'bark':'cut'})),bs=base(src),sp=mix(src[bs.e],src[(bs.e+1)%n0],bs.k),D0=dst[K.bark],D1=dst[(K.bark+1)%4];
  // 树皮对树皮：先把截面转到成品的方向，物体反着转回去，起飞那一帧看不出变化
  const turn=Math.atan2((D0.y+D1.y)/2,(D0.x+D1.x)/2)-Math.atan2(sp.y,sp.x),c=Math.cos(turn),n=Math.sin(turn);src=src.map(p=>({...p,x:p.x*c-p.y*n,y:p.x*n+p.y*c}));
  const box=k=>{const v=src.map(p=>p[k]);return Math.max(1e-4,Math.max(...v)-Math.min(...v))},w0=box('x'),h0=box('y');
  const segs=pair(ring(src,bs.e,bs.k),ring(dst,K.bark,.5)),N=segs.length;
  // 合并后的每一小段都落在原来的某条边上，贴图坐标沿那条边插值
  const edgeAt=(p,tag)=>{let best=0,bd=1e9;src.forEach((q,i)=>{if(q.tag!==tag)return;const r=src[(i+1)%n0],ex=r.x-q.x,ey=r.y-q.y,l=ex*ex+ey*ey;if(l<1e-12)return;const k=clamp(((p.x-q.x)*ex+(p.y-q.y)*ey)/l),d=Math.hypot(q.x+ex*k-p.x,q.y+ey*k-p.y);if(d<bd){bd=d;best=i}});return best};
  const V=[],part=[[],[],[]];/* 树皮 / 端面 / 劈面，顺序同 Wood.piece */const nm=p=>[p.x/w0,p.y/h0],nt=p=>[p.x/CW,p.y/CH],col={cut:new T.Color(COLOR.cut),end:new T.Color(COLOR.end),bark:new T.Color(COLOR.bark)};
  const vert=(p,q,z,u,v,k)=>({s:nm(p),t:nt(q),z,u,v,k});const zero={x:0,y:0,ox:0,oz:0};{const m=src.length;for(const p of src){zero.x+=p.x/m;zero.y+=p.y/m;zero.ox+=p.ox/m;zero.oz+=p.oz/m}}const o0={x:0,y:0};
  for(const[p,q]of segs){const mid=mix(p.a,p.b,.5),e=edgeAt(mid,p.tag),E=src[e],F=src[(e+1)%n0],l=dist(E,F)||1,u=w=>E.ua+(E.ub-E.ua)*dist(E,w)/l,ua=u(p.a),ub=u(p.b),g=part[p.tag==='cut'?2:0],f=(P,T2,z,uu)=>vert(P,T2,z,uu,z>0?h:0,q.tag);
    g.push(f(p.a,q.a,-.5,ua),f(p.b,q.b,-.5,ub),f(p.b,q.b,.5,ub),f(p.a,q.a,-.5,ua),f(p.b,q.b,.5,ub),f(p.a,q.a,.5,ua));
    const cap=(P,T2,z)=>vert(P,T2,z,P.ox/(2.2*R)+.5,.5-P.oz/(2.2*R),'end');part[1].push(cap(zero,o0,.5),cap(p.a,q.a,.5),cap(p.b,q.b,.5),cap(zero,o0,-.5),cap(p.b,q.b,-.5),cap(p.a,q.a,-.5))}
  const g=new T.BufferGeometry();part.forEach((L,i)=>{g.addGroup(V.length,L.length,i);V.push(...L)});const M=V.length,pos=new Float32Array(M*3),nor=new Float32Array(M*3),uv=new Float32Array(M*2),to=new Float32Array(M*4);V.forEach((v,i)=>{uv[i*2]=v.u;uv[i*2+1]=v.v;const k=col[v.k];to[i*4]=k.r;to[i*4+1]=k.g;to[i*4+2]=k.b});
  const at=(n,d)=>new T.BufferAttribute(n,d),aP=at(pos,3),aN=at(nor,3),aT=at(to,4);g.setAttribute('position',aP);g.setAttribute('normal',aN);g.setAttribute('uv',at(uv,2));g.setAttribute('aTo',aT);
  function shape(m,paint){const W=w0*Math.pow(CW/w0,m),H=h0*Math.pow(CH/h0,m),L=h*Math.pow(s.len/h,m);for(let i=0;i<M;i++){const v=V[i];pos[i*3]=(v.s[0]+(v.t[0]-v.s[0])*m)*W;pos[i*3+1]=(v.s[1]+(v.t[1]-v.s[1])*m)*H;pos[i*3+2]=v.z*L;to[i*4+3]=paint}
    for(let i=0;i<M*3;i+=9){const ax=pos[i+3]-pos[i],ay=pos[i+4]-pos[i+1],az=pos[i+5]-pos[i+2],bx=pos[i+6]-pos[i],by=pos[i+7]-pos[i+1],bz=pos[i+8]-pos[i+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const l=Math.hypot(x,y,z)||1;x/=l;y/=l;z/=l;for(let j=0;j<9;j+=3){nor[i+j]=x;nor[i+j+1]=y;nor[i+j+2]=z}}
    aP.needsUpdate=aN.needsUpdate=aT.needsUpdate=true}
  const root=new T.Group(),body=new T.Mesh(g,mats?blend(mats):material()),std=new T.Mesh(geometry(s.kind),material());body.frustumCulled=false;for(const x of[body,std])x.castShadow=x.receiveShadow=true;std.scale.z=s.len;std.visible=false;root.add(body,std);
  const p0=o.position.clone(),q0=o.quaternion.clone().multiply(RX).multiply(Q.setFromAxisAngle(ZZ,-turn)),q1=rest(s,new T.Quaternion());
  const bow=route(p0,s);
  function update(t){const p=S(t),ready=t>=READY;root.position.set(p0.x+(s.x-p0.x)*p+s.side*bow*4*p*(1-p),p0.y+(s.y-p0.y)*p+ARC*4*p*(1-p),p0.z+(s.z-p0.z)*p);root.quaternion.slerpQuaternions(q0,q1,S(t/.82));body.visible=!ready;std.visible=ready;if(!ready)shape(span(t,SHAPE),span(t,PAINT))}
  update(0);return{object:root,body,update,shape,dispose(){root.parent&&root.parent.remove(root);g.dispose()}}}
/* ---------- 一批 ----------
   anim 的承诺在院子重置时永远不会完成，所以这里自己管完成和取消 */
function run(pieces,from,{scene,mats,anim,onLand}){let live=true,end,left=pieces.length;const done=new Promise(r=>end=r),fs=assign(pieces,from).map((o,i)=>{const f=flight(o,near(slot(from+i),o),mats);scene.add(f.object);return f});
  if(!left)end(true);fs.forEach((f,i)=>anim(FLY,t=>{if(live)f.update(t)},'lin',FIRST+i*GAP).then(()=>{if(!live)return;f.dispose();onLand(slot(from+i),i);if(!--left){live=false;end(true)}}));
  return{done,cancel(){if(!live)return;live=false;fs.forEach(f=>f.dispose());end(false)}}}
return{assign,near,CAP,ROWS,X,Z,DZ,slot,place,geometry,material,flight,run,KIND}})();
if(typeof module!=='undefined')module.exports=Stow;
