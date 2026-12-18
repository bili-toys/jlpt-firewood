// node test/rules.test.js
const assert=require('assert'),fs=require('fs'),R=require('../js/rules.js'),W=new Function(fs.readFileSync(__dirname+'/../js/words.js','utf8')+';return WORDS')();
const LV=['N5','N4','N3'],key=l=>W[l].map(w=>w[0]),uniq=b=>new Set(b.map(w=>w[0])).size,none={N5:[],N4:[],N3:[]},all=Object.fromEntries(LV.map(l=>[l,key(l)]));
const extra={N5:0,N4:0,N3:0};for(let i=0;i<1500;i++)for(const seen of[none,all,{N5:key('N5').slice(0,40),N4:[],N3:key('N3').slice(0,1)}]){const b=R.bundle(W,seen);assert.equal(b.length,10);assert.equal(uniq(b),10,'跨等级也不重复');
  for(const l of LV){const n=b.filter(w=>w.lv===l).length;assert(n===3||n===4,'每级三四个');if(n===4)extra[l]++}for(const w of b)assert(W[w.lv].some(v=>v[0]===w[0]&&v[2]===w[2]),'等级要对得上')}
for(const l of LV)assert(extra[l]>1200,'多出来的一个三级都有份');assert(!('lv' in W.N5[0]),'不改动词库');
{const s={...none,N5:key('N5').slice(0,40)},b=R.bundle(W,s);const k=b.filter(w=>w.lv==='N5'&&s.N5.includes(w[0])).length;assert(k===3||k===4,'旧存档里见过的词会回来')}
// 隔 1、3、7 捆各回来一次，之后不再占位；逾期久的优先；旧词最多一半
{const w=key('N4')[0],s={...none,N4:[w]},has=(c,last,no)=>R.bundle(W,s,{N4:{[w]:[c,last]}},no).some(v=>v[0]===w);for(let i=0;i<40;i++){assert(has(1,4,5));assert(!has(2,4,6)&&has(2,4,7));assert(!has(3,4,10)&&has(3,4,11));assert(!has(4,4,90),'见过四次就不再占位')}}
{const a=all;for(let i=0;i<40;i++){const rec={N5:{},N4:{},N3:{}},seen={N5:key('N5').slice(0,50),N4:key('N4').slice(0,50),N3:key('N3').slice(0,50)};for(const l of LV)for(const k of seen[l])rec[l][k]=[1,9];const late=seen.N3[7];rec.N3[late]=[1,2];const b=R.bundle(W,seen,rec,10),o=b.filter(w=>seen[w.lv].includes(w[0]));assert.equal(o.length,5);assert(o.some(w=>w[0]===late),'逾期最久的先回来')}}
const avg=l=>{let t=0;for(let i=0;i<3000;i++){const{r,h}=R.log(2,l);assert(r>=.48&&r<=.8&&h>=.95&&h<=1.3);t+=r}return t/3000};assert(avg('N5')<.54&&avg('N4')>.6&&avg('N4')<.65&&avg('N3')>.73,'N5 细、N4 中、N3 粗');assert(R.log(9,'N5').r>.79,'长词用粗柴');
assert(R.through(1,false)&&!R.through(1.5,false)&&R.through(1.5,true));// 换周：北京时间周一零点
{const bj=(d,h)=>Date.UTC(2026,11,d,h-8);assert.equal(R.week(bj(20,23)),R.week(bj(14,0)),'周一到周日同一周');assert.equal(R.week(bj(21,0)),R.week(bj(20,23))+1,'周一零点换周');assert.equal(R.week(bj(21,7)),R.week(bj(21,9)),'不按 UTC 换周')}
console.log('选词、粗细、力道、换周：通过');
