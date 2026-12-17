// node test/wood.test.js  随便从哪儿、哪个角度劈，都只切成两块，面积守恒；一根柴总能在有限几斧内劈完
const assert=require('assert');global.THREE={};const W=require('../js/wood.js'),R=require('../js/rules.js');
const convex=p=>{let m=1;for(let i=0;i<p.length;i++){const a=p[i],b=p[(i+1)%p.length],c=p[(i+2)%p.length],k=(b.x-a.x)*(c.z-b.z)-(b.z-a.z)*(c.x-b.x);m=Math.min(m,k)}return m>-1e-9};
for(let s=1;s<400;s++){const r=.48+s%33/100;assert(convex(W.section(r,28,.06,s)),'截面必须是凸的 '+s)}
for(let s=1;s<40;s++)for(let a=0;a<6.28;a+=.37)for(const o of[-.9,-.5,0,.3,.8]){const p=W.turned(W.section(.6,28,.06,s),a),x=o*.6*.93,[A,B]=W.split(p,0,1,x,0);
  assert(Math.abs(W.area(A)+W.area(B)-W.area(p))<1e-9);assert.equal(A.filter(q=>q.cut).length,1);assert.equal(B.filter(q=>q.cut).length,1);assert(W.centre(A).x>x&&W.centre(B).x<x,'先返回右半');assert(W.chord(p,x).len>0);
  for(const q of[...A,...B])assert(Math.hypot(q.ox,q.oz)<.66,'原位置跟着走')}
assert.equal(W.chord(W.section(.6),2).len,0);
{const p=W.section(.6,28,.06,5);assert.equal(W.distance(p,0,0),0,'正中间算点中');assert.equal(W.distance(p,.3,-.2),0);assert(Math.abs(W.distance(p,2,0)-1.4)<.08);const[A]=W.split(p,0,1,0,0);assert(Math.abs(W.distance(A,-.1,0)-.1)<1e-9,'缝隙到劈面的距离')}
{const p=W.section(.6,28,.06,5),[A,B]=W.split(p,0,1,.1,0),m=(q,d)=>q.map(v=>({...v,x:v.x+d}));assert(Math.abs(W.gap(A,B).d)<1e-9,'刚劈开时贴着');const g=W.gap(m(A,.1),B);assert(Math.abs(g.d-.1)<1e-9&&g.x<-.99,'推开多少就空多少，方向从 A 指向 B');assert(W.gap(m(A,-.1),B).d<-.05,'重叠算负数')}
// 模拟乱劈：随机落点和角度
const tot=[0,0,0],cnt=[0,0,0];for(let s=1;s<3000;s++){const{r}=R.log(2,['N5','N4','N3'][s%3]),p=W.section(r,28,.06,s),whole=W.area(p),st=[{p,c:false}];let n=0;while(st.length){n++;assert(n<60,'劈不完');const i=Math.random()*st.length|0,q=st[i];q.p=W.turned(q.p,Math.random()*6);const xs=q.p.map(v=>v.x),a=Math.min(...xs),b=Math.max(...xs),x=a+(b-a)*(.2+Math.random()*.6);
  if(!R.through(W.chord(q.p,x).len,q.c)){q.c=true;continue}st.splice(i,1);for(const h of W.split(q.p,0,1,x,0))if(!R.small(W.area(h),whole))st.push({p:h,c:false})}
  const k=s%3;tot[k]+=n;cnt[k]++}
console.log('木头几何：通过；乱劈平均斧数 N5/N4/N3',tot.map((t,i)=>(t/cnt[i]).toFixed(1)).join(' / '));
