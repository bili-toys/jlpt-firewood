// node test/rules.test.js
const assert=require('assert'),fs=require('fs'),R=require('../js/rules.js'),W=new Function(fs.readFileSync(__dirname+'/../js/words.js','utf8')+';return WORDS')();
const LV=['N5','N4','N3'],key=l=>W[l].map(w=>w[0]),uniq=b=>new Set(b.map(w=>w[0])).size,none={N5:[],N4:[],N3:[]},all=Object.fromEntries(LV.map(l=>[l,key(l)]));
const extra={N5:0,N4:0,N3:0};for(let i=0;i<1500;i++)for(const seen of[none,all,{N5:key('N5').slice(0,40),N4:[],N3:key('N3').slice(0,1)}]){const b=R.bundle(W,seen);assert.equal(b.length,10);assert.equal(uniq(b),10,'跨等级也不重复');
  for(const l of LV){const n=b.filter(w=>w.lv===l).length;assert(n===3||n===4,'每级三四个');if(n===4)extra[l]++}for(const w of b)assert(W[w.lv].some(v=>v[0]===w[0]&&v[2]===w[2]),'等级要对得上')}
for(const l of LV)assert(extra[l]>1200,'多出来的一个三级都有份');assert(!('lv' in W.N5[0]),'不改动词库');
{const s={...none,N5:key('N5').slice(0,40)},b=R.bundle(W,s);assert.equal(b.filter(w=>w.lv==='N5'&&s.N5.includes(w[0])).length,1,'见过的再来一次')}
const avg=l=>{let t=0;for(let i=0;i<3000;i++){const{r,h}=R.log(2,l);assert(r>=.48&&r<=.8&&h>=.95&&h<=1.3);t+=r}return t/3000};assert(avg('N5')<.54&&avg('N4')>.6&&avg('N4')<.65&&avg('N3')>.73,'N5 细、N4 中、N3 粗');assert(R.log(9,'N5').r>.79,'长词用粗柴');
assert(R.through(1,false)&&!R.through(1.5,false)&&R.through(1.5,true));console.log('选词、粗细、力道：通过');
