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
    pith=new T.MeshStandardMaterial({color:'#f3efd0',roughness:.7}),chunkM=new T.MeshStandardMaterial({vertexColors:true,roughness:.42,side:T.DoubleSide});
  let whole=null,bowl=null,chunks=[],live=false;
  // 汁滴：实例化小球，落地就变成一块汁迹
  const N=210,dropG=new T.SphereGeometry(1,6,4),drops=new T.InstancedMesh(dropG,new T.MeshStandardMaterial({color:'#d4183a',roughness:.27,emissive:'#4a0410',emissiveIntensity:.1}),N);drops.frustumCulled=false;S.add(drops);
  const D=Array.from({length:N},()=>({on:false,p:new T.Vector3(),v:new T.Vector3(),s:.02}));
  /* 汁迹分两组：墩面上的（透出木纹，下一根柴上来后还隐约可见，约 6 秒淡完）和草地上的（更暗，留约 12 秒）。
     软边贴图让汁迹不是一张硬圆片 */
  const M=60,splG=new T.CircleGeometry(1,18);splG.rotateX(-Math.PI/2);const soft=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const d=c.getContext('2d');for(let i=0;i<9;i++){const x=64+rr(-18,18),y=64+rr(-18,18),r=rr(26,46),g=d.createRadialGradient(x,y,r*.3,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.7,'#fffc');g.addColorStop(1,'#fff0');d.fillStyle=g;d.fillRect(0,0,128,128)}return new T.CanvasTexture(c)})();
  const ST={top:{op:.62,keep:3,gone:6,col:'#a50f2c'},grass:{op:.45,keep:9,gone:12,col:'#7d0a22'}};
  for(const k in ST){const o=ST[k];o.m=new T.MeshStandardMaterial({color:o.col,roughness:.3,transparent:true,opacity:o.op,alphaMap:soft,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});o.mesh=new T.InstancedMesh(splG,o.m,M);o.mesh.frustumCulled=false;o.mesh.receiveShadow=true;S.add(o.mesh);o.n=0}
  let age=99;// 锤中后过了几秒，残迹按它老化
  // 水雾：软边粉红点，一下子胀开再散掉
  const mist=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const d=c.getContext('2d'),g=d.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#ff6d84ff');g.addColorStop(1,'#ff6d8400');d.fillStyle=g;d.fillRect(0,0,64,64);
    const n=36,a=new Float32Array(n*3),b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(a,3));const p=new T.Points(b,new T.PointsMaterial({map:new T.CanvasTexture(c),size:.5,transparent:true,opacity:0,depthWrite:false,sizeAttenuation:true}));p.frustumCulled=false;S.add(p);return{p,v:Array.from({length:n},()=>new T.Vector3()),age:9}})();
  const O=new T.Object3D(),ZERO=new T.Object3D().matrix.clone().makeScale(0,0,0)/* 精简版 three 没有导出 Matrix4 */;
  function hideAll(){for(let i=0;i<N;i++){D[i].on=false;drops.setMatrixAt(i,ZERO)}drops.instanceMatrix.needsUpdate=true;for(const k in ST){const o=ST[k];for(let i=0;i<M;i++)o.mesh.setMatrixAt(i,ZERO);o.mesh.instanceMatrix.needsUpdate=true;o.n=0;o.m.opacity=o.op}age=99;mist.age=9;mist.p.material.opacity=0}
  hideAll();
  function splat(x,y,z,s,vx=0,vz=0){const o=y>TOP-.05?ST.top:ST.grass;if(o.n>=M)return;if(o===ST.top){const d=Math.hypot(x,z),lim=RIM-.04;if(d+s>lim)s=Math.max(.02,lim-d)/* 不伸出墩子边悬空 */}const a=Math.atan2(vx,vz),k=1+Math.min(1.8,Math.hypot(vx,vz)*.3);O.position.set(x,y+.006,z);O.rotation.set(0,a+rr(-.2,.2),0);O.scale.set(s,1,s*k);O.updateMatrix();o.mesh.setMatrixAt(o.n++,O.matrix);o.mesh.instanceMatrix.needsUpdate=true}
  const free=o=>{S.remove(o);o.traverse(m=>m.geometry&&m.geometry.dispose())};
  function reset(){if(whole)free(whole);if(bowl)free(bowl);for(const c of chunks)free(c.m);whole=bowl=null;chunks=[];live=false;hideAll()}
  // 放上墩子：从画面外落下，落地压扁一下
  async function drop(anim,onLand){reset();whole=new T.Mesh(new T.SphereGeometry(R,40,24),rind);whole.castShadow=whole.receiveShadow=true;const y=TOP+R*SY;S.add(whole);whole.rotation.set(0,rr(-.5,.5),Math.PI/2);/* 横放，条纹顺着长轴 */
    await anim(.34,q=>{whole.position.set(0,y+(1-q)*3.6,0);whole.scale.set(SY,1.12,SY)},'in2');onLand&&onLand();
    await anim(.16,q=>{const b=Math.sin(q*3.14);whole.scale.set(SY*(1-b*.12),1.12*(1+b*.05),SY*(1+b*.05));whole.position.y=y-b*R*SY*.12},'lin')}
  /* 手工搭网格：两组三角形，第 0 组用瓜皮贴图（法线朝外、平滑），第 1 组用顶点色（白皮、红瓤，各面平的，像掰断的断面） */
  function builder(){const P=[[],[]],U=[[],[]],Nn=[[],[]],C=[[],[]],a=new T.Vector3(),b=new T.Vector3(),n=new T.Vector3(),col=new T.Color();
    return{tri(g,v0,v1,v2,c,uv,nm){a.subVectors(v1,v0);b.subVectors(v2,v0);n.crossVectors(a,b).normalize();[v0,v1,v2].forEach((v,k)=>{P[g].push(v.x,v.y,v.z);const q=nm?nm[k]:n;Nn[g].push(q.x,q.y,q.z);U[g].push(...(uv?uv[k]:[0,0]));col.set(c||'#ffffff');C[g].push(col.r,col.g,col.b)})},
      quad(g,v0,v1,v2,v3,c,uv,nm){this.tri(g,v0,v1,v2,c,uv&&[uv[0],uv[1],uv[2]],nm&&[nm[0],nm[1],nm[2]]);this.tri(g,v0,v2,v3,c,uv&&[uv[0],uv[2],uv[3]],nm&&[nm[0],nm[2],nm[3]])},
      done(){const g=new T.BufferGeometry(),cat=k=>[...k[0],...k[1]];g.setAttribute('position',new T.Float32BufferAttribute(cat(P),3));g.setAttribute('normal',new T.Float32BufferAttribute(cat(Nn),3));g.setAttribute('uv',new T.Float32BufferAttribute(cat(U),2));g.setAttribute('color',new T.Float32BufferAttribute(cat(C),3));
        g.addGroup(0,P[0].length/3,0);g.addGroup(P[0].length/3,P[1].length/3,1);return g}}}
  const sph=(th,ph,r)=>new T.Vector3(r*Math.sin(ph)*Math.cos(th),r*Math.cos(ph),r*Math.sin(ph)*Math.sin(th));
  const RED=['#d81f3c','#c9162f','#e0344c','#b8102a'],red=()=>RED[Math.random()*4|0];
  // 带皮的瓜块：从瓜上掰下来的一角。外面是弧形瓜皮，一圈白皮，断面是参差的红瓤
  function wedge(){const b=builder(),dt=rr(.45,.85),dp=rr(.4,.75),t0=rr(0,6.28),p0=rr(.5,2.2),n=3,thick=rr(.32,.55),W=[];
    for(let i=0;i<=n;i++){W[i]=[];for(let j=0;j<=n;j++){const th=t0+dt*i/n,ph=p0+dp*j/n,cut=1-thick*(1+rr(-.25,.25));W[i][j]={o:sph(th,ph,R),w:sph(th,ph,R*.9),k:sph(th,ph,R*cut),uv:[th/6.283,ph/3.1416]}}}
    for(let i=0;i<n;i++)for(let j=0;j<n;j++){const A=W[i][j],B=W[i+1][j],C=W[i+1][j+1],D=W[i][j+1];
      b.quad(0,A.o,D.o,C.o,B.o,null,[A.uv,D.uv,C.uv,B.uv],[A.o,D.o,C.o,B.o].map(v=>v.clone().normalize()));b.quad(1,A.k,B.k,C.k,D.k,red())}
    const edge=[];for(let i=0;i<n;i++)edge.push([W[i][0],W[i+1][0]]);for(let j=0;j<n;j++)edge.push([W[n][j],W[n][j+1]]);for(let i=n;i>0;i--)edge.push([W[i][n],W[i-1][n]]);for(let j=n;j>0;j--)edge.push([W[0][j],W[0][j-1]]);
    for(const[a,c]of edge){b.quad(1,a.o,c.o,c.w,a.w,'#9ab85a');b.quad(1,a.w,c.w,c.k,a.k,red())}/* 断面：靠皮一窄条泛绿的白，往里是红瓤 */
    const g=b.done();g.computeBoundingSphere();const m=g.boundingSphere.center.clone();g.translate(-m.x,-m.y,-m.z);g.scale(.62,.62,.62);g.computeBoundingSphere();
    const o=new T.Mesh(g,[rind,chunkM]);o.castShadow=true;S.add(o);return{m:o,r:g.boundingSphere.radius*.5}}
  // 碎瓤：扁、软、表面坑洼，一摔就趴下
  const pulpM=new T.MeshStandardMaterial({color:'#d3203d',roughness:.36,emissive:'#3a030c',emissiveIntensity:.25});
  function pulp(){const s=rr(.045,.11),g=new T.SphereGeometry(s,8,6),p=g.attributes.position,v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=1+rr(-.22,.22);p.setXYZ(i,v.x*k*rr(1,1.4),v.y*k*.55,v.z*k)}g.computeVertexNormals();const o=new T.Mesh(g,pulpM);o.castShadow=true;S.add(o);return{m:o,r:s*.5}}
  /* 压扁的瓜皮碗：下半个瓜被锤裂。碗口高低不平、有几个缺口，碗沿一圈白皮，里面是塌下去的碎瓤 */
  function shell(){const b=builder(),J=36,K=6,Rb=R*1.05,notch=Array.from({length:4},()=>[rr(0,6.28),rr(.18,.4),rr(.1,.22)]),wob=[rr(0,6),rr(0,6)];
    const rimPh=th=>{let p=Math.PI*.56+.05*Math.sin(th*3+wob[0])+.03*Math.sin(th*7+wob[1]);for(const[c,w,d]of notch){const e=Math.atan2(Math.sin(th-c),Math.cos(th-c));if(Math.abs(e)<w)p+=d*(1-Math.abs(e)/w)}return p},rad=th=>Rb*(1+.06*Math.sin(th*2+wob[1])+.03*Math.sin(th*5));
    const O=[],I=[],F=[];for(let j=0;j<=J;j++){const th=j/J*6.283,pr=rimPh(th),r=rad(th);O[j]=[];for(let k=0;k<=K;k++){const ph=Math.PI-(Math.PI-pr)*k/K;O[j][k]={v:sph(th,ph,r),uv:[j/J,ph/3.1416]}}
      const rim=O[j][K].v;I[j]=rim.clone().multiplyScalar(.95);I[j].y-=.015;F[j]=I[j].clone();F[j].y-=.03}
    const UPN=new T.Vector3(0,1,0),C0=new T.Vector3(0,-Rb*.55,0),M=4,FL=[];for(let j=0;j<=J;j++){FL[j]=[];for(let m=0;m<=M;m++){const q=m/M,v=C0.clone().lerp(F[j],q);v.y+=(1-q*q)*rr(-.035,.035)-(1-q)*rr(0,.04);FL[j][m]=v}}for(let m=0;m<=M;m++)FL[J][m]=FL[0][m];/* 首尾接上，不留缝 */
    for(let j=0;j<J;j++){for(let k=0;k<K;k++){const a=O[j][k],c=O[j+1][k],d=O[j+1][k+1],e=O[j][k+1];b.quad(0,a.v,e.v,d.v,c.v,null,[a.uv,e.uv,d.uv,c.uv],[a.v,e.v,d.v,c.v].map(v=>v.clone().normalize()))}
      b.quad(1,O[j][K].v,O[j+1][K].v,I[j+1],I[j],'#dfe3b0');b.quad(1,I[j],I[j+1],F[j+1],F[j],'#ef8f98')/* 白皮往里渐红 */;
      for(let m=0;m<M;m++)b.quad(1,FL[j][m],FL[j+1][m],FL[j+1][m+1],FL[j][m+1],'#cc1b37',null,[UPN,UPN,UPN,UPN])/* 瓤面统一朝上打光，不出扇形折面 */}
    const g=b.done();const o=new T.Mesh(g,[rind,chunkM]);o.castShadow=o.receiveShadow=true;const grp=new T.Group();grp.add(o);
    // 黑籽：贴在碎瓤上
    const sd=new T.MeshStandardMaterial({color:'#1d0d0a',roughness:.3});for(let i=0;i<9;i++){const j=Math.random()*J|0,m=1+Math.random()*(M-1)|0,v=FL[j][m],e=new T.Mesh(new T.SphereGeometry(.018,6,4),sd);e.scale.set(1,.45,.6);e.position.copy(v);e.position.y+=.008;e.rotation.y=rr(0,6);grp.add(e)}
    for(let i=0;i<6;i++){const j=Math.random()*J|0,m=1+Math.random()*(M-1)|0,v=FL[j][m],sz=rr(.05,.1),q=new T.Mesh(new T.SphereGeometry(sz,8,6),pulpM);q.scale.set(rr(1,1.5),.4,rr(.8,1.2));q.position.copy(v);q.rotation.y=rr(0,6);grp.add(q)}/* 几坨压烂的瓤 */
    return grp}
  // 斧背碰到瓜：先压扁一下再炸
  const squish=anim=>whole?anim(.05,q=>{whole.scale.set(SY*(1+q*.22),1.12*(1+q*.12),SY*(1-q*.38));whole.position.y=TOP+R*SY*(1-q*.38)},'in2'):Promise.resolve();
  // 锤中：x,z 是斧背落点
  function burst(x=0,z=0){if(!whole)return;const y=TOP+R*SY;free(whole);whole=null;live=true;
    // 墩子上剩一个压扁的瓜皮碗，里面是红瓤
    bowl=shell();bowl.position.set(0,TOP+R*1.05*.5,0);bowl.scale.set(1.08,.5,1.15);S.add(bowl);/* 碗底贴着墩面 */
    for(let i=0;i<7;i++){const a=rr(0,6.28),d=rr(0,.3);splat(Math.cos(a)*d,TOP,Math.sin(a)*d,rr(.14,.32))}age=0;for(let i=0;i<10;i++){const a=rr(0,6.28),d=rr(.5,.95);splat(Math.cos(a)*d,TOP,Math.sin(a)*d,rr(.06,.16),Math.cos(a)*2,Math.sin(a)*2)}
    // 瓜块：大多往两边和前面飞，少数往上蹦
    for(let i=0;i<17;i++){const big=i<6,a=i/17*6.283+rr(-.2,.2),up=rr(.15,.8),dir=new T.Vector3(Math.cos(a),up,Math.sin(a)).normalize(),c=big?wedge():pulp(),sp=big?rr(1.8,3.3):rr(2.4,4.2);
      c.m.position.set(x+dir.x*R*.6,y+dir.y*R*.3,z+dir.z*R*.6);c.m.rotation.set(rr(0,6),rr(0,6),rr(0,6));const k=big?rr(4,9):rr(6,12);chunks.push({m:c.m,v:new T.Vector3(dir.x*sp,rr(2,4.6),dir.z*sp+.5),w:new T.Vector3(rr(-k,k),rr(-k,k),rr(-k,k)),r:c.r,rest:false,soft:!big})}
    // 汁滴：先快后慢，大的少小的多；带一点往镜头方向
    for(let i=0;i<N;i++){const o=D[i],u=Math.random(),a=u<.65?(Math.random()<.5?0:Math.PI)+rr(-.6,.6)/* 斧背两侧扇形 */:u<.85?Math.PI/2+rr(-.5,.5)/* 朝镜头 */:rr(0,6.283),h=rr(.1,1),sp=rr(1.5,7.5)*(i<40?1.2:1);o.on=true;o.s=Math.random()<.07?rr(.022,.035):rr(.005,.019);o.p.set(x+Math.cos(a)*R*.5,y+rr(-.1,.25),z+Math.sin(a)*R*.5);o.v.set(Math.cos(a)*sp*(1-h*.4),rr(1.5,6.5)*h+1,Math.sin(a)*sp*(1-h*.4)+rr(0,1.4))}
    const P=mist.p.geometry.attributes.position;for(let i=0;i<P.count;i++){const a=rr(0,6.283),u=rr(-.2,1);P.setXYZ(i,x+rr(-.2,.2),y+rr(-.1,.3),z+rr(-.2,.2));mist.v[i].set(Math.cos(a)*rr(.8,3),u*2.4,Math.sin(a)*rr(.8,3)+.5)}P.needsUpdate=true;mist.age=0}
  // 落在墩子顶上还是地上
  const floor=(x,z)=>Math.hypot(x,z)<RIM?TOP:0;
  function tick(dt){if(age<20)aging(dt);if(!live)return;let any=false;
    for(const c of chunks){if(c.rest)continue;any=true;const m=c.m;c.v.y-=G*dt;m.position.addScaledVector(c.v,dt);m.rotation.x+=c.w.x*dt;m.rotation.y+=c.w.y*dt;m.rotation.z+=c.w.z*dt;const f=floor(m.position.x,m.position.z)+c.r*.55;
      if(m.position.y<f){m.position.y=f;if(Math.abs(c.v.y)<1.2){c.rest=true;continue}c.v.y*=c.soft?-.05:-rr(.12,.22);if(c.soft){c.m.rotation.x*=.3;c.m.rotation.z*=.3}/* 碎瓤一摔就趴下 */c.v.x*=.55;c.v.z*=.55;c.w.multiplyScalar(.5);splat(m.position.x,f-c.r*.55,m.position.z,rr(.05,.11),c.v.x,c.v.z)}}
    let moved=false;for(let i=0;i<N;i++){const o=D[i];if(!o.on)continue;any=moved=true;o.v.y-=G*dt;o.v.multiplyScalar(1-dt*(.3+.012/o.s*.6))/* 小滴阻力大 */;o.p.addScaledVector(o.v,dt);const f=floor(o.p.x,o.p.z);
      if(o.p.y<f){o.on=false;drops.setMatrixAt(i,ZERO);if(o.s>.012||Math.random()<.3)splat(o.p.x,f,o.p.z,o.s*rr(2.6,4.2),o.v.x,o.v.z);continue}
      const sp=o.v.length(),k=1+Math.min(2.5,sp*.12);O.position.copy(o.p);O.quaternion.setFromUnitVectors(Y,V.copy(o.v).normalize());O.scale.set(o.s/Math.sqrt(k),o.s*k,o.s/Math.sqrt(k));O.updateMatrix();drops.setMatrixAt(i,O.matrix)}
    if(moved)drops.instanceMatrix.needsUpdate=true;
    if(mist.age<.65){mist.age+=dt;const P=mist.p.geometry.attributes.position;for(let i=0;i<P.count;i++){const v=mist.v[i];v.multiplyScalar(1-dt*3.2);v.y-=dt*.8;P.setXYZ(i,P.getX(i)+v.x*dt,P.getY(i)+v.y*dt,P.getZ(i)+v.z*dt)}P.needsUpdate=true;const a=mist.age;mist.p.material.opacity=a<.05?a/.05*.3:.3*Math.max(0,1-(a-.05)/.6);mist.p.material.size=.35+a*.9;any=true}
    if(!any)live=false}
  const Y=new T.Vector3(0,1,0),V=new T.Vector3();
  /* 下一根柴上来前只收墩子上的：瓜皮碗和落在墩面上的瓜块。草地上的瓜块和全部汁迹留着，由 aging() 按时间老化 */
  async function clear(anim){const cs=chunks.filter(c=>Math.hypot(c.m.position.x,c.m.position.z)<RIM+.1),b=bowl,w=whole;if(!cs.length&&!b&&!w)return;chunks=chunks.filter(c=>!cs.includes(c));bowl=whole=null;
    await anim(.3,q=>{for(const c of cs)c.m.scale.setScalar(Math.max(.01,1-q));if(b)b.scale.set(1.08*(1-q)+.01,.5*(1-q)+.01,1.15*(1-q)+.01);if(w)w.scale.setScalar(Math.max(.01,1-q))},'in');for(const c of cs)free(c.m);if(b)free(b);if(w)free(w)}
  // 残迹老化：汁迹先留着再淡掉；草地上的瓜块留 6～9 秒，最后 1.2 秒缩没
  function aging(dt){age+=dt;for(const k in ST){const o=ST[k];o.m.opacity=o.op*(age<o.keep?1:Math.max(0,1-(age-o.keep)/(o.gone-o.keep)));o.m.roughness=Math.min(.75,.12+age*.09)/* 刚溅上湿亮，慢慢变干发哑 */}
    for(const c of chunks.slice()){if(!c.end)c.end=rr(6,9);const left=c.end-age;if(left<1.2)c.m.scale.setScalar(Math.max(.01,left/1.2));if(left<=0){free(c.m);chunks.splice(chunks.indexOf(c),1)}}
    if(age>=20)hideAll()}
  return{drop,burst,squish,tick,clear,reset,H,on:()=>!!whole}}
return{build}})();
if(typeof module!=='undefined')module.exports=Fruit;
