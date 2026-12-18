/* 彩蛋：锤西瓜。墩子上放一个西瓜，斧头翻过来用斧背锤，瓜炸开：
   瓜块带着瓜皮飞出去落地、汁滴四溅落下变成汁迹、一团粉红水雾、墩子上留一个压扁的瓜皮碗。
   Fruit.build(scene, 墩子顶高) → {drop(动画函数), burst(), tick(dt), clear(动画函数), reset(), H}。不知道选词和进度。 */
const Fruit=(()=>{
const T=THREE,rr=(a,b)=>a+Math.random()*(b-a),G=9.8,RIM=.98;// 墩子半径：落在这个圈里就停在墩子顶上
function build(S,TOP){
  const R=.5,SY=.84,H=R*SY*2;// 西瓜横放：略扁、略长
  // 瓜皮：浅绿底上一道道锯齿状深绿条纹，沿经线走
  const tex=(()=>{const c=document.createElement('canvas');c.width=512;c.height=256;const d=c.getContext('2d');d.fillStyle='#7db544';d.fillRect(0,0,512,256);
    for(let i=0;i<256;i++){d.fillStyle='rgba(40,70,20,'+rr(.02,.06)+')';d.fillRect(rr(0,512),rr(0,256),rr(2,8),rr(2,8))}
    d.fillStyle='#24531f';for(let s=0;s<14;s++){const x0=s/14*512+rr(-6,6),w=rr(13,19);d.beginPath();d.moveTo(x0,0);for(let y=0;y<=256;y+=8)d.lineTo(x0-w/2+Math.sin(y*.18+s)*4+rr(-3.5,3.5),y);for(let y=256;y>=0;y-=8)d.lineTo(x0+w/2+Math.sin(y*.18+s)*4+rr(-3.5,3.5),y);d.fill()}
    const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=T.RepeatWrapping;return t})();
  const rind=new T.MeshStandardMaterial({map:tex,roughness:.38,metalness:0}),flesh=new T.MeshStandardMaterial({map:(()=>{/* 压烂的瓜瓤：深浅不一的红、汁水反光、黑籽 */const c=document.createElement('canvas');c.width=c.height=256;const d=c.getContext('2d'),g=d.createRadialGradient(128,128,10,128,128,128);g.addColorStop(0,'#c8102e');g.addColorStop(.8,'#e2304b');g.addColorStop(1,'#f06a78');d.fillStyle=g;d.fillRect(0,0,256,256);
      for(let i=0;i<90;i++){d.fillStyle=Math.random()<.5?'rgba(150,0,25,.35)':'rgba(255,150,165,.3)';d.beginPath();d.ellipse(rr(20,236),rr(20,236),rr(4,16),rr(3,9),rr(0,3),0,7);d.fill()}
      for(let i=0;i<16;i++){const a=rr(0,6.28),l=rr(30,95);d.save();d.translate(128+Math.cos(a)*l,128+Math.sin(a)*l);d.rotate(a);d.fillStyle='#1d0d0a';d.beginPath();d.ellipse(0,0,6,3.4,0,0,7);d.fill();d.restore()}
      const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t})(),roughness:.3,emissive:'#3a030c',emissiveIntensity:.3}),
    pith=new T.MeshStandardMaterial({color:'#f3efd0',roughness:.7}),chunkM=new T.MeshStandardMaterial({vertexColors:true,roughness:.5,flatShading:true});
  let whole=null,bowl=null,chunks=[],live=false;
  // 汁滴：实例化小球，落地就变成一块汁迹
  const N=260,dropG=new T.SphereGeometry(1,6,4),drops=new T.InstancedMesh(dropG,new T.MeshStandardMaterial({color:'#d4183a',roughness:.15,emissive:'#4a0410',emissiveIntensity:.5}),N);drops.frustumCulled=false;S.add(drops);
  const D=Array.from({length:N},()=>({on:false,p:new T.Vector3(),v:new T.Vector3(),s:.02}));
  const M=60,splG=new T.CircleGeometry(1,14);splG.rotateX(-Math.PI/2);const splM=new T.MeshStandardMaterial({color:'#a50f2c',roughness:.25,transparent:true,opacity:.9,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}),
    spl=new T.InstancedMesh(splG,splM,M);spl.frustumCulled=false;spl.receiveShadow=true;S.add(spl);let nS=0;
  // 水雾：软边粉红点，一下子胀开再散掉
  const mist=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const d=c.getContext('2d'),g=d.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ff6d84ff');g.addColorStop(1,'#ff6d8400');d.fillStyle=g;d.fillRect(0,0,64,64);
    const n=36,a=new Float32Array(n*3),b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(b,new T.PointsMaterial({map:new T.CanvasTexture(c),size:.5,transparent:true,opacity:0,depthWrite:false,sizeAttenuation:true}));p.frustumCulled=false;S.add(p);return{p,v:Array.from({length:n},()=>new T.Vector3()),age:9}})();
  const O=new T.Object3D(),ZERO=new T.Object3D().matrix.clone().makeScale(0,0,0)/* 精简版 three 没有导出 Matrix4 */;
  function hideAll(){for(let i=0;i<N;i++){D[i].on=false;drops.setMatrixAt(i,ZERO)}drops.instanceMatrix.needsUpdate=true;for(let i=0;i<M;i++)spl.setMatrixAt(i,ZERO);spl.instanceMatrix.needsUpdate=true;nS=0;splM.opacity=.9;mist.age=9;mist.p.material.opacity=0}
  hideAll();
  function splat(x,y,z,s,vx=0,vz=0){if(nS>=M)return;const a=Math.atan2(vx,vz),k=1+Math.min(1.6,Math.hypot(vx,vz)*.25);O.position.set(x,y+.006+nS*.0002,z);O.rotation.set(0,a+rr(-.2,.2),0);O.scale.set(s,1,s*k);O.updateMatrix();spl.setMatrixAt(nS++,O.matrix);spl.instanceMatrix.needsUpdate=true}
  const free=o=>{S.remove(o);o.traverse(m=>m.geometry&&m.geometry.dispose())};
  function reset(){if(whole)free(whole);if(bowl)free(bowl);for(const c of chunks)free(c.m);whole=bowl=null;chunks=[];live=false;hideAll()}
  // 放上墩子：从画面外落下，落地压扁一下
  async function drop(anim,onLand){reset();whole=new T.Mesh(new T.SphereGeometry(R,40,24),rind);whole.castShadow=whole.receiveShadow=true;const y=TOP+R*SY;S.add(whole);whole.rotation.set(0,rr(-.5,.5),Math.PI/2);/* 横放，条纹顺着长轴 */
    await anim(.34,q=>{whole.position.set(0,y+(1-q)*3.6,0);whole.scale.set(SY,1.12,SY)},'in2');onLand&&onLand();
    await anim(.16,q=>{const b=Math.sin(q*3.14);whole.scale.set(SY*(1-b*.12),1.12*(1+b*.05),SY*(1+b*.05));whole.position.y=y-b*R*SY*.12},'lin')}
  // 一块瓜：不规则多面体，朝外那面着绿皮、中间一层白、里面红瓤
  function chunk(dir,size){const g=new T.SphereGeometry(size,7,5)/* 低面数的球，捏歪了就是一块不规则的瓜 */,p=g.attributes.position,c=[],v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);v.multiply(new T.Vector3(rr(.7,1.3),rr(.6,1.1),rr(.7,1.3)));p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();
    const n=g.attributes.normal,col=new T.Color();for(let i=0;i<p.count;i++){v.fromBufferAttribute(n,i);const k=v.dot(dir);col.set(k>.72?'#2f6b26':k>.6?'#efe9c4':'#e23148');c.push(col.r,col.g,col.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));const m=new T.Mesh(g,chunkM);m.castShadow=true;S.add(m);return m}
  // 锤中：x,z 是斧背落点
  function burst(x=0,z=0){if(!whole)return;const y=TOP+R*SY;free(whole);whole=null;live=true;
    // 墩子上剩一个压扁的瓜皮碗，里面是红瓤
    bowl=new T.Group();const out=new T.Mesh(new T.SphereGeometry(R*1.08,28,10,0,Math.PI*2,Math.PI*.55,Math.PI*.45),rind),inn=new T.Mesh(new T.CircleGeometry(R*1.02,28),flesh);inn.rotation.x=-Math.PI/2;inn.position.y=-R*1.08*Math.cos(Math.PI*.55)*.0;out.castShadow=out.receiveShadow=true;inn.receiveShadow=true;
    const lip=new T.Mesh(new T.CircleGeometry(R*1.07,28),pith);lip.rotation.x=-Math.PI/2;lip.position.y=-.004;/* 白边：比红瓤大一圈、垫在下面 */bowl.add(out,inn,lip);bowl.position.set(0,TOP+R*.33,0);bowl.scale.set(1.05,.55,1.15);S.add(bowl);
    splat(0,TOP,0,R*1.55);for(let i=0;i<10;i++){const a=rr(0,6.28),d=rr(.5,.95);splat(Math.cos(a)*d,TOP,Math.sin(a)*d,rr(.06,.16),Math.cos(a)*2,Math.sin(a)*2)}
    // 瓜块：大多往两边和前面飞，少数往上蹦
    for(let i=0;i<24;i++){const a=i/24*6.283+rr(-.2,.2),up=rr(.15,.8),dir=new T.Vector3(Math.cos(a),up,Math.sin(a)).normalize(),s=rr(.06,.13)*(i<6?1.4:1),m=chunk(dir,s),sp=rr(2.2,4.8)*(1.2-s*1.5);
      m.position.set(x+dir.x*R*.6,y+dir.y*R*.4,z+dir.z*R*.6);chunks.push({m,v:new T.Vector3(dir.x*sp,rr(2.2,5.2),dir.z*sp+.6),w:new T.Vector3(rr(-14,14),rr(-14,14),rr(-14,14)),r:s*.75,rest:false})}
    // 汁滴：先快后慢，大的少小的多；带一点往镜头方向
    for(let i=0;i<N;i++){const o=D[i],a=rr(0,6.283),h=rr(.1,1),sp=rr(1.5,7.5)*(i<40?1.2:1);o.on=true;o.s=rr(.012,.04)*(Math.random()<.12?1.8:1);o.p.set(x+Math.cos(a)*R*.5,y+rr(-.1,.25),z+Math.sin(a)*R*.5);o.v.set(Math.cos(a)*sp*(1-h*.4),rr(1.5,6.5)*h+1,Math.sin(a)*sp*(1-h*.4)+rr(0,1.4))}
    const P=mist.p.geometry.attributes.position;for(let i=0;i<P.count;i++){const a=rr(0,6.283),u=rr(-.2,1);P.setXYZ(i,x+rr(-.2,.2),y+rr(-.1,.3),z+rr(-.2,.2));mist.v[i].set(Math.cos(a)*rr(.8,3),u*2.4,Math.sin(a)*rr(.8,3)+.5)}P.needsUpdate=true;mist.age=0}
  // 落在墩子顶上还是地上
  const floor=(x,z)=>Math.hypot(x,z)<RIM?TOP:0;
  function tick(dt){if(!live)return;let any=false;
    for(const c of chunks){if(c.rest)continue;any=true;const m=c.m;c.v.y-=G*dt;m.position.addScaledVector(c.v,dt);m.rotation.x+=c.w.x*dt;m.rotation.y+=c.w.y*dt;m.rotation.z+=c.w.z*dt;const f=floor(m.position.x,m.position.z)+c.r*.55;
      if(m.position.y<f){m.position.y=f;if(Math.abs(c.v.y)<1.2){c.rest=true;continue}c.v.y*=-.28;c.v.x*=.55;c.v.z*=.55;c.w.multiplyScalar(.5);if(nS<M-4)splat(m.position.x,f-c.r*.55,m.position.z,rr(.05,.11),c.v.x,c.v.z)}}
    let moved=false;for(let i=0;i<N;i++){const o=D[i];if(!o.on)continue;any=moved=true;o.v.y-=G*dt;o.v.multiplyScalar(1-dt*.6);o.p.addScaledVector(o.v,dt);const f=floor(o.p.x,o.p.z);
      if(o.p.y<f){o.on=false;drops.setMatrixAt(i,ZERO);if(o.s>.022||Math.random()<.25)splat(o.p.x,f,o.p.z,o.s*rr(2.2,3.6),o.v.x,o.v.z);continue}
      const sp=o.v.length(),k=1+Math.min(2.5,sp*.12);O.position.copy(o.p);O.quaternion.setFromUnitVectors(Y,V.copy(o.v).normalize());O.scale.set(o.s,o.s*k,o.s);O.updateMatrix();drops.setMatrixAt(i,O.matrix)}
    if(moved)drops.instanceMatrix.needsUpdate=true;
    if(mist.age<1.2){mist.age+=dt;const P=mist.p.geometry.attributes.position;for(let i=0;i<P.count;i++){const v=mist.v[i];v.multiplyScalar(1-dt*3.2);v.y-=dt*.8;P.setXYZ(i,P.getX(i)+v.x*dt,P.getY(i)+v.y*dt,P.getZ(i)+v.z*dt)}P.needsUpdate=true;const a=mist.age;mist.p.material.opacity=a<.06?a/.06*.55:.55*Math.max(0,1-(a-.06)/1.1);mist.p.material.size=.35+a*.9;any=true}
    if(!any)live=false}
  const Y=new T.Vector3(0,1,0),V=new T.Vector3();
  // 收拾：瓜块和瓜皮碗缩没，汁迹淡掉
  async function clear(anim){if(!bowl&&!chunks.length&&!whole){hideAll();return}const cs=chunks.slice(),b=bowl,w=whole;await anim(.3,q=>{for(const c of cs)c.m.scale.setScalar(Math.max(.01,1-q));if(b)b.scale.set(1.05*(1-q)+.01,.55*(1-q)+.01,1.15*(1-q)+.01);if(w)w.scale.setScalar(Math.max(.01,1-q));splM.opacity=.9*(1-q)},'in');reset()}
  return{drop,burst,tick,clear,reset,H,on:()=>!!whole}}
return{build}})();
if(typeof module!=='undefined')module.exports=Fruit;
