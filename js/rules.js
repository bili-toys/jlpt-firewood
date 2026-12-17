/* 选词和劈柴的规则：纯函数，可在 Node 里直接测试。 */
const Rules=(()=>{const SIZE=10,OLD=3,LV=['N5','N4','N3'];
const shuffle=(a,rnd)=>{for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// 一捆：N5、N4、N3 各三个，多出来的一个随机归哪级；大约三成是见过的，再混一次眼熟，哪边不够就用另一边补。词后面带上等级 lv
function bundle(words,seen,rnd=Math.random,n=SIZE){const out=[],has=new Set(),lv=shuffle(LV.slice(),rnd);
  lv.forEach((l,i)=>{const S=new Set(seen[l]),want=Math.floor(n/3)+(i<n%3?1:0),old=shuffle(words[l].filter(w=>S.has(w[0])),rnd),neu=shuffle(words[l].filter(w=>!S.has(w[0])),rnd);let got=0;
    const put=(a,m)=>{for(const w of a){if(got>=m)break;if(has.has(w[0]))continue;has.add(w[0]);out.push(Object.assign(w.slice(),{lv:l}));got++}};put(old,Math.round(OLD/3));put(neu,want);put(old,want)});return shuffle(out,rnd)}
// 一根柴的粗细和长短：N5 细、N4 中、N3 粗，同级里也有出入；字多的词用粗一点的，免得字太小
const THICK={N5:[.48,.09],N4:[.585,.085],N3:[.7,.1]};
function log(len,lv,rnd=Math.random){const[a,b]=THICK[lv];return{r:Math.min(.8,Math.max(a+rnd()*b,.36+len*.06)),h:.95+rnd()*.35}}
// 一斧能劈开多长的木头：超过就只裂开一道口子，再来一斧才开。从正中下斧最费力，靠边省力
const BITE=1.28,through=(len,cracked)=>cracked||len<=BITE;
// 劈到多小算“劈好了”，会从墩子上掉下去
const small=(area,whole)=>area<Math.max(.44,whole*.285);
return{SIZE,bundle,log,through,small,BITE}})();
if(typeof module!=='undefined')module.exports=Rules;
