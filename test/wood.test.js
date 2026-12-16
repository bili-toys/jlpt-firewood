// node test/wood.test.js  劈开前后截面积守恒，每半恰好一条劈面
const assert=require('assert');global.THREE={};const W=require('../js/wood.js');
for(let s=1;s<40;s++)for(let a=0;a<6.28;a+=.37){const p=W.section(.6,26,.06,s),[A,B]=W.split(p,Math.cos(a),Math.sin(a));
  assert(Math.abs(W.area(A)+W.area(B)-W.area(p))<1e-9);assert.equal(A.filter(q=>q.cut).length,1);assert.equal(B.filter(q=>q.cut).length,1);assert(W.area(A)/W.area(p)>.4);
  const c=W.centre(A),[C,D]=W.split(A,-Math.sin(a),Math.cos(a),c.x,c.z);assert(Math.abs(W.area(C)+W.area(D)-W.area(A))<1e-9)}
assert(W.centre(W.split(W.section(.6),0,1)[0]).x>0,'方向 +z 时先返回右半');console.log('木头几何：通过');
