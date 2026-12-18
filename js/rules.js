/* 选词和劈柴的规则：纯函数，可在 Node 里直接测试。 */
const Rules=(()=>{const SIZE=10,OLD=5,LV=['N5','N4','N3'];
const shuffle=(a,rnd)=>{for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
/* 一捆：N5、N4、N3 各三个，多出来的一个随机归哪级；词后面带上等级 lv。
   最多一半是见过的：隔 1、3、7 捆各回来一次，逾期越久越优先；不够就补新词。
   rec[等级][词]=[见过几次, 上次在第几捆]；旧存档只有 seen 没有 rec，当作上一捆见过一次。no 是这一捆的编号 */
const GAPS=[1,3,7];
function bundle(words,seen,rec={},no=1,rnd=Math.random,n=SIZE){const lv=shuffle(LV.slice(),rnd),want={},out=[],has=new Set(),put=(w,l)=>{if(want[l]<1||has.has(w[0]))return false;want[l]--;has.add(w[0]);out.push(Object.assign(w.slice(),{lv:l}));return true};lv.forEach((l,i)=>want[l]=Math.floor(n/3)+(i<n%3?1:0));
  const due=[],S={};for(const l of lv){S[l]=new Set(seen[l]);const R=rec[l]||{};for(const w of shuffle(words[l].filter(w=>S[l].has(w[0])),rnd)){const[c,last]=R[w[0]]||[1,no-1],g=GAPS[c-1];if(g&&no-last>=g)due.push({w,l,r:(no-last)/g})}}
  due.sort((a,b)=>b.r-a.r);let k=0;for(const d of due){if(k>=OLD)break;if(put(d.w,d.l))k++}
  for(const l of lv){const A=shuffle(words[l].slice(),rnd);for(const old of[false,true])for(const w of A){if(want[l]<1)break;if(S[l].has(w[0])===old)put(w,l)}}return shuffle(out,rnd)}
// 一根柴的粗细和长短：N5 细、N4 中、N3 粗，同级里也有出入；字多的词用粗一点的，免得字太小
const THICK={N5:[.48,.09],N4:[.585,.085],N3:[.7,.1]};
function log(len,lv,rnd=Math.random){const[a,b]=THICK[lv];return{r:Math.min(.8,Math.max(a+rnd()*b,.36+len*.06)),h:.95+rnd()*.35}}
// 一斧能劈开多长的木头：超过就只裂开一道口子，再来一斧才开。从正中下斧最费力，靠边省力
const BITE=1.28,through=(len,cracked)=>cracked||len<=BITE;
// 劈到多小算“劈好了”，会从墩子上掉下去
const small=(area,whole)=>area<Math.max(.44,whole*.285);
// 北京时间的第几周（周一零点换周），排行榜“本周”用。1970-01-01 是周四，+3 天让周一成为分界
const week=ms=>Math.floor((Math.floor((ms+8*3600e3)/864e5)+3)/7);
return{SIZE,bundle,log,through,small,BITE,week}})();
if(typeof module!=='undefined')module.exports=Rules;
