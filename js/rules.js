/* 一捆柴的顺序：纯函数，可在 Node 里直接测试。 */
const Rules=(()=>{const SIZE=10,ALIGN=.24;
// 一捆：先放以前忘过的（最多 4 个），再放没见过的，不够时用见过的补
function bundle(list,seen,miss,rnd=Math.random,n=SIZE){const S=new Set(seen),M=new Set(miss),sh=a=>{for(let i=a.length-1;i>0;i--){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},old=sh(list.filter(w=>M.has(w[0]))).slice(0,4),neu=sh(list.filter(w=>!S.has(w[0])&&!M.has(w[0]))),rest=sh(list.filter(w=>S.has(w[0])&&!M.has(w[0])));
  const out=[],has=new Set();for(const w of[...old,...neu,...rest]){if(out.length>=n)break;if(!has.has(w[0])){has.add(w[0]);out.push(w)}}return sh(out)}
// 忘了的隔三根再来；剩得少就排到最后
function again(q,w){q.splice(Math.min(3,q.length),0,w);return q}
// 字的上下两个方向都算顺木纹
const off=a=>{const m=((a%Math.PI)+Math.PI)%Math.PI;return Math.min(m,Math.PI-m)};
return{SIZE,bundle,again,aligned:a=>off(a)<ALIGN,off}})();
if(typeof module!=='undefined')module.exports=Rules;
