/* 木头：截面多边形 → 网格；按直线劈成两半。纯几何加贴图，不管流程。 */
const Wood=(()=>{
const T=THREE,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
let seed=3;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
const tex=(c,rep)=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;return t};
function bark(){const c=mk(512,512),d=c.getContext('2d');d.fillStyle='#5d4636';d.fillRect(0,0,512,512);
  for(let i=0;i<420;i++){const x=rnd()*512,y=rnd()*512,l=40+rnd()*150,w=3+rnd()*11;d.strokeStyle=['#3b2a20','#7a6049','#4a362a','#8d7359','#6a5340'][rnd()*5|0];d.globalAlpha=.35+rnd()*.5;d.lineWidth=w;d.lineCap='round';const a=rnd()*8-4,b=rnd()*8-4,e=rnd()*6-3;for(const o of[0,-512,512]){d.beginPath();d.moveTo(x+o,y);d.bezierCurveTo(x+o+a,y+l*.3,x+o+b,y+l*.6,x+o+e,y+l);d.stroke()}}
  d.globalAlpha=.5;for(let i=0;i<46;i++){d.fillStyle=rnd()>.5?'#8f9a5e':'#a5a98a';const x=rnd()*480,y=rnd()*480;for(let j=0;j<7;j++){d.beginPath();d.arc(x+rnd()*26,y+rnd()*26,2+rnd()*6,0,7);d.fill()}}return c}
function ends(dark){const c=mk(512,512),d=c.getContext('2d');d.fillStyle=dark?'#b98f66':'#e7c38d';d.fillRect(0,0,512,512);
  for(let r=250;r>4;r-=5+rnd()*7){d.strokeStyle=dark?'#8a6142':rnd()>.7?'#b98049':'#cf9d62';d.globalAlpha=.35+rnd()*.45;d.lineWidth=1+rnd()*2.6;d.beginPath();const p=rnd()*6;for(let a=0;a<=6.3;a+=.12){const q=r*(1+.022*Math.sin(a*3+1)+.014*Math.sin(a*7+p));d.lineTo(262+Math.cos(a)*q,250+Math.sin(a)*q)}d.stroke()}
  d.globalAlpha=.3;for(let i=0;i<(dark?90:36);i++){const a=rnd()*6.3,r=rnd()*120,l=30+rnd()*110;d.strokeStyle='#8b5a33';d.lineWidth=1+rnd()*(dark?3:1);d.beginPath();d.moveTo(262+Math.cos(a)*r,250+Math.sin(a)*r);d.lineTo(262+Math.cos(a+.03)*(r+l),250+Math.sin(a+.03)*(r+l));d.stroke()}
  if(dark){d.globalAlpha=.4;for(let i=0;i<40;i++){const x=110+rnd()*290,y=110+rnd()*290,a=rnd()*6.3,l=20+rnd()*50;d.strokeStyle='#5c3b25';d.lineWidth=2+rnd()*2;d.beginPath();d.moveTo(x,y);d.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l);d.stroke()}}return c}
function inner(){const c=mk(512,512),d=c.getContext('2d');const g=d.createLinearGradient(0,0,512,0);g.addColorStop(0,'#e0b67c');g.addColorStop(.5,'#f3d6a4');g.addColorStop(1,'#e0b67c');d.fillStyle=g;d.fillRect(0,0,512,512);
  for(let i=0;i<150;i++){const x=rnd()*512,w=(rnd()-.5)*14;d.strokeStyle=['#c99558','#b9803f','#fbe6bf','#d9a869'][rnd()*4|0];d.globalAlpha=.2+rnd()*.4;d.lineWidth=.8+rnd()*3;d.beginPath();d.moveTo(x,-5);d.bezierCurveTo(x+w,150,x-w,350,x+w*.4,520);d.stroke()}return c}
// 词板：横纹、颜色浅，字才看得清
function plankTex(){const t=tex(inner(),1);t.rotation=Math.PI/2;t.center.set(.5,.5);return t}
let M;function mats(){return M||(M={bark:new T.MeshStandardMaterial({map:tex(bark(),1),roughness:1}),end:new T.MeshStandardMaterial({map:tex(ends()),roughness:.85}),inner:new T.MeshStandardMaterial({map:tex(inner(),1),roughness:.8}),plank:new T.MeshStandardMaterial({map:plankTex(),roughness:.8}),block:new T.MeshStandardMaterial({map:tex(ends(1)),roughness:.95})})}
// 截面上的点：{x,z,ox,oz,cut}；ox/oz 是在整根木头上的原位置（年轮、烙字靠它对齐），cut 表示“这一点到下一点”的边是劈面
// 起伏的幅度保证截面是凸的，所以任何直线最多只切出两半
function section(r,n=26,wob=.06,s=1){seed=s*7919+13;const a=rnd()*6,b=rnd()*6,o=[];for(let i=0;i<n;i++){const t=i/n*Math.PI*2,q=r*(1+wob*Math.sin(t*2+a)*.6+wob*.33*Math.sin(t*5+b));const x=Math.cos(t)*q,z=Math.sin(t)*q;o.push({x,z,ox:x,oz:z,cut:false})}return o}
// 用过 (px,pz)、方向 (dx,dz) 的直线把多边形分成两半；先返回 x 较大的一侧（当方向为 +z 时）
function split(poly,dx,dz,px=0,pz=0){const side=p=>(p.x-px)*dz-(p.z-pz)*dx,A=[],B=[];for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],a=side(p),b=side(q);const L=a>=0?A:B;L.push({...p});
    if((a>=0)!==(b>=0)){const k=a/(a-b),l=(u,v)=>u+(v-u)*k,m={x:l(p.x,q.x),z:l(p.z,q.z),ox:l(p.ox,q.ox),oz:l(p.oz,q.oz)},O=a>=0?B:A;L.push({...m,cut:true});O.push({...m,cut:p.cut})}}return[A,B]}
const area=p=>Math.abs(p.reduce((s,a,i)=>{const b=p[(i+1)%p.length];return s+a.x*b.z-b.x*a.z},0)/2);
const centre=p=>({x:p.reduce((s,a)=>s+a.x,0)/p.length,z:p.reduce((s,a)=>s+a.z,0)/p.length,ox:p.reduce((s,a)=>s+a.ox,0)/p.length,oz:p.reduce((s,a)=>s+a.oz,0)/p.length});
// 斧头沿 z 方向落在 x 处时，要劈开的长度；落在外面返回 0
function chord(p,x){const z=[];for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length];if((a.x>=x)!==(b.x>=x))z.push(a.z+(b.z-a.z)*(x-a.x)/(b.x-a.x))}return z.length<2?{len:0,z0:0,z1:0}:{len:Math.abs(z[0]-z[1]),z0:Math.min(...z),z1:Math.max(...z)}}
// 点到截面的距离，在里面就是 0（截面是凸的）
function distance(p,x,z){let d=1e9,pos=0,neg=0;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],ux=b.x-a.x,uz=b.z-a.z,l=ux*ux+uz*uz;if(l<1e-12)continue;const c=ux*(z-a.z)-uz*(x-a.x),k=Math.max(0,Math.min(1,((x-a.x)*ux+(z-a.z)*uz)/l));c>0?pos++:neg++;d=Math.min(d,Math.hypot(a.x+ux*k-x,a.z+uz*k-z))}return pos&&neg?d:0}
// 两块凸截面之间的空隙：d<0 表示重叠；(x,z) 是从 A 指向 B 的分离方向
function gap(A,B){let o={d:-1e9,x:1,z:0};for(const[P,Q,s]of[[A,B,1],[B,A,-1]]){const c=centre(P);for(let i=0;i<P.length;i++){const a=P[i],b=P[(i+1)%P.length],l=Math.hypot(b.x-a.x,b.z-a.z);if(l<1e-6)continue;let x=(b.z-a.z)/l,z=-(b.x-a.x)/l;if((a.x-c.x)*x+(a.z-c.z)*z<0){x=-x;z=-z}let d=1e9;for(const q of Q)d=Math.min(d,(q.x-a.x)*x+(q.z-a.z)*z);if(d>o.d)o={d,x:x*s,z:z*s}}}return o}
const turned=(p,a,dx=0,dz=0)=>p.map(q=>({...q,x:q.x*Math.cos(a)+q.z*Math.sin(a)+dx,z:-q.x*Math.sin(a)+q.z*Math.cos(a)+dz}));
function geometry(poly,h,R){const part=[[],[],[]],n=poly.length,g=new T.BufferGeometry();
  for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n],l=Math.hypot(b.x-a.x,b.z-a.z);if(l<1e-6)continue;const ux=(b.x-a.x)/l,uz=(b.z-a.z)/l,nx=uz,nz=-ux,c=a.cut?2:0;const N=p=>{if(c)return[nx,0,nz];return[nx,0,nz]};
    let ua,ub;if(c){ua=(a.x*ux+a.z*uz)/(2*R)+.5;ub=ua+l/(2*R)}else{ua=Math.atan2(a.oz,a.ox)/6.2832*3;ub=Math.atan2(b.oz,b.ox)/6.2832*3;if(ub<ua-1.5)ub+=3;if(ub>ua+1.5)ub-=3}
    const na=N(a),nb=N(b),A=[a.x,0,a.z,...na,ua,0],B=[b.x,0,b.z,...nb,ub,0],C=[b.x,h,b.z,...nb,ub,h],D=[a.x,h,a.z,...na,ua,h];part[c].push(A,D,C,A,C,B)}
  const c=centre(poly);for(const[y,s]of[[h,1],[0,-1]])for(let i=0;i<n;i++){const a=poly[i],b=poly[(i+1)%n],V=p=>[p.x,y,p.z,0,s,0,p.ox/(2.2*R)+.5,.5-p.oz/(2.2*R)];if(s>0)part[1].push(V(c),V(b),V(a));else part[1].push(V(c),V(a),V(b))}
  const pos=[],nor=[],uv=[];let k=0;part.forEach((p,i)=>{for(const v of p){pos.push(v[0],v[1],v[2]);nor.push(v[3],v[4],v[5]);uv.push(v[6],v[7])}g.addGroup(k,p.length,i);k+=p.length});
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return g}
function piece(poly,h,R,block){const m=mats(),o=new T.Mesh(geometry(poly,h,R),[m.bark,block?m.block:m.end,m.inner]);o.castShadow=o.receiveShadow=true;o.userData={poly,h,R};return o}
// 烙字：焦褐色、边缘略晕开
const FONT='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP","Songti SC","Noto Serif SC",serif';
function brand(lines,{w=512,h=512}={}){const c=mk(w,h),d=c.getContext('2d');d.textAlign='center';d.textBaseline='middle';
  for(const l of lines){let s=l.size;const face=x=>(l.bold?'700 ':'500 ')+x+'px '+(l.sans?'"PingFang SC","Noto Sans SC",sans-serif':FONT);d.font=face(s);const fit=l.fit||w*.8;
    let rows=[l.text];if(l.wrap&&d.measureText(l.text).width>fit){const m=Math.ceil(l.text.length/2),p=l.text.slice(0,-1).search(/[，,、；;]/),k=p>0?p+1:m;rows=[l.text.slice(0,k),l.text.slice(k)].filter(Boolean)}
    const mw=Math.max(...rows.map(r=>d.measureText(r).width));if(mw>fit){s*=fit/mw;d.font=face(s)}
    rows.forEach((r,i)=>{const y=l.y+(i-(rows.length-1)/2)*s*1.25;d.fillStyle=l.color||'#3a1b0a';d.shadowColor=l.color||'#7a3d12';d.shadowBlur=s*.12;d.fillText(r,w/2,y);d.shadowBlur=0;d.fillText(r,w/2,y)})}
  return new T.MeshStandardMaterial({map:tex(c),transparent:true,roughness:1,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2})}
return{section,split,chord,distance,gap,turned,area,centre,geometry,piece,brand,mats}})();
if(typeof module!=='undefined')module.exports=Wood;
