/* 选词和劈柴的规则：纯函数，可在 Node 里直接测试。 */
const Rules=(()=>{const SIZE=10,OLD=3;
// 一捆：七个没见过的，三个见过的再混一次眼熟；哪边不够就用另一边补
function bundle(list,seen,rnd=Math.random,n=SIZE){const S=new Set(seen),sh=a=>{for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
  const old=sh(list.filter(w=>S.has(w[0]))),neu=sh(list.filter(w=>!S.has(w[0]))),out=[],has=new Set(),put=(a,m)=>{for(const w of a){if(out.length>=m)break;if(!has.has(w[0])){has.add(w[0]);out.push(w)}}};
  put(old,OLD);put(neu,n);put(old,n);return sh(out)}
// 一根柴的粗细和长短：细、中、粗都有；字多的词用粗一点的，免得字太小
function log(len,rnd=Math.random){const k=rnd(),r=k<.3?.48+rnd()*.07:k<.72?.56+rnd()*.1:.68+rnd()*.12;return{r:Math.min(.8,Math.max(r,.36+len*.06)),h:.95+rnd()*.35}}
// 一斧能劈开多长的木头：超过就只裂开一道口子，再来一斧才开。从正中下斧最费力，靠边省力
const BITE=1.28,through=(len,cracked)=>cracked||len<=BITE;
// 劈到多小算“劈好了”，会从墩子上掉下去
const small=(area,whole)=>area<Math.max(.44,whole*.285);
return{SIZE,bundle,log,through,small,BITE}})();
if(typeof module!=='undefined')module.exports=Rules;
