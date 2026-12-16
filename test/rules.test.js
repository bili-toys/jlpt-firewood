// node test/rules.test.js
const assert=require('assert'),fs=require('fs'),R=require('../js/rules.js'),W=new Function(fs.readFileSync(__dirname+'/../js/words.js','utf8')+';return WORDS')();
for(const l in W){const L=W[l];for(let i=0;i<200;i++){const b=R.bundle(L,[],[L[1][0],L[2][0]]);assert.equal(b.length,10);assert.equal(new Set(b.map(w=>w[0])).size,10);assert(b.some(w=>w[0]===L[1][0]))}
  assert.equal(R.bundle(L,L.map(w=>w[0]),[]).length,10,'全部见过也能凑满');assert(R.bundle(L,[],L.map(w=>w[0])).length>=4)}
assert.deepEqual(R.again([1,2,3,4],9),[1,2,3,9,4]);assert.deepEqual(R.again([],9),[9]);
assert(R.aligned(0)&&R.aligned(Math.PI)&&R.aligned(-6.2)&&!R.aligned(1.5)&&!R.aligned(-.6));console.log('选词与顺序：通过');
