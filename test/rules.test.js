// node test/rules.test.js
const assert=require('assert'),fs=require('fs'),R=require('../js/rules.js'),W=new Function(fs.readFileSync(__dirname+'/../js/words.js','utf8')+';return WORDS')();
for(const l in W){const L=W[l],k=L.map(w=>w[0]),uniq=b=>new Set(b.map(w=>w[0])).size;
  for(let i=0;i<200;i++){const S=new Set(k.slice(0,20)),b=R.bundle(L,[...S]);assert.equal(b.length,10);assert.equal(uniq(b),10);assert.equal(b.filter(w=>S.has(w[0])).length,3,'三个见过的')}
  assert.equal(uniq(R.bundle(L,[])),10,'全新');assert.equal(uniq(R.bundle(L,k)),10,'全部见过也能凑满');assert.equal(uniq(R.bundle(L,k.slice(0,1))),10)}
let lo=9,hi=0;for(let i=0;i<5000;i++){const{r,h}=R.log(1+i%7);lo=Math.min(lo,r);hi=Math.max(hi,r);assert(r>=.48&&r<=.8&&h>=.95&&h<=1.3)}assert(lo<.5&&hi>.78,'粗细要拉得开');
assert(R.through(1,false)&&!R.through(1.5,false)&&R.through(1.5,true));console.log('选词、粗细、力道：通过');
