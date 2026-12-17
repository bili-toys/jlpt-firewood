/* 劈中那一下的特效：木屑、扬尘、劈口的亮线、斧头划过的弧光。全部预先建好、循环使用，劈多少下都不增加显存。
   const f=Fx.build(场景,木墩顶高)  f.chips(x,y,z,数量,力度,顺着劈口两侧飞?)  f.dust(...)  f.slit(...)  f.trail(...)  f.tick(dt,镜头)  f.clear() */
const Fx=(()=>{
const T=THREE,rr=(a,b)=>a+Math.random()*(b-a),mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const tex=(w,h,f)=>{const c=mk(w,h);f(c.getContext('2d'));const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t};
function build(S,TOP){const N=64,LONG=.18,D=new T.Object3D(),C=['#f0cf9a','#e2b878','#d39c5c','#7a5a42'].map(c=>new T.Color(c));
const cg=new T.BoxGeometry(.125,.028,.05),cm=new T.InstancedMesh(cg,new T.MeshLambertMaterial({color:'#fff'}),N);cm.frustumCulled=false;cm.castShadow=cm.receiveShadow=true;S.add(cm);
const P=Array.from({length:N},()=>({on:false,rest:0,s0:0,x:0,y:-9,z:0,s:0,k:1,a:0,b:0,c:0}));let at=0;const put=i=>{const p=P[i];D.position.set(p.x,p.y,p.z);D.rotation.set(p.a,p.b,p.c);D.scale.set(p.s*p.k,p.s,p.s);D.updateMatrix();cm.setMatrixAt(i,D.matrix)};for(let i=0;i<N;i++){cm.setColorAt(i,C[0]);put(i)}
const soft=tex(64,64,d=>{const g=d.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.5,'#ffffff80');g.addColorStop(1,'#fff0');d.fillStyle=g;d.fillRect(0,0,64,64)}),pg=new T.PlaneGeometry(1,1);
const puffs=Array.from({length:16},()=>{const o=new T.Mesh(pg,new T.MeshLambertMaterial({map:soft,color:'#f6e6c6',emissive:'#6a5a44',transparent:true,depthWrite:false,opacity:0}));o.visible=false;o.renderOrder=3;S.add(o);return{o,t:1,d:1}});let pi=0;
const glowM=o=>new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,side:T.DoubleSide,opacity:0,...o});
// 劈口亮线：贴在木头顶面，中间亮两头尖
const slitO=new T.Mesh(pg,glowM({color:'#ffe2a8',map:tex(32,128,d=>{const g=d.createRadialGradient(0,0,0,0,0,16);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffffffa0');g.addColorStop(1,'#fff0');d.translate(16,64);d.scale(1,4);d.fillStyle=g;d.fillRect(-16,-16,32,32)})}));slitO.rotation.x=-Math.PI/2;slitO.visible=false;slitO.renderOrder=4;S.add(slitO);let st=1,sl=1;
// 弧光：斧头走过的一条带子，正对镜头，越靠近落点越亮越宽
const A0=.02,A1=1.35,M=18,tp=[],tc=[],ix=(i,x)=>{const a=A0+(A1-A0)*i/M,r=2.28;return[x*.17*(1-i/M*.75),Math.sin(a)*r,-Math.cos(a)*r]},f=k=>Math.pow(1-k/M,1.5);for(let i=0;i<M;i++)for(const e of[-1,1])for(const[k,x]of[[i,0],[i,e],[i+1,e],[i,0],[i+1,e],[i+1,0]]){tp.push(...ix(k,x));const v=x?0:f(k);tc.push(v,v*.86,v*.66)}
const tg=new T.BufferGeometry();tg.setAttribute('position',new T.Float32BufferAttribute(tp,3));tg.setAttribute('color',new T.Float32BufferAttribute(tc,3));const arc=new T.Mesh(tg,glowM({vertexColors:true}));arc.visible=false;arc.frustumCulled=false;S.add(arc);let at2=1;
return{
 // side=true 时往劈口左右两边喷，像被斧刃挤出来的
 chips(x,y,z,n,v,side=false,len=0){for(let i=0;i<n;i++){const p=P[at];const a=side?(Math.random()<.5?0:Math.PI)+rr(-.75,.75):rr(0,6.3),s=rr(.5,1.9)*v;Object.assign(p,{on:true,x:x+Math.cos(a)*.06,y:y+.04,z:z+rr(-.5,.5)*len,vx:Math.cos(a)*s,vy:rr(1.5,4.4)*v,vz:Math.sin(a)*s+(side?rr(-.2,.7)*v:0),a:rr(0,6),b:rr(0,6),c:rr(0,6),ra:rr(-16,16),rc:rr(-16,16),s:rr(.5,1.5),k:Math.random()<.3?rr(1.6,2.8):1,rest:0});p.k=Math.min(p.k,LONG/.125/p.s);p.s0=p.s;cm.setColorAt(at,C[Math.random()*4|0]);at=(at+1)%N}cm.instanceColor.needsUpdate=true},
 dust(x,y,z,n,size,out=1){for(let i=0;i<n;i++){const p=puffs[pi++%puffs.length],a=i/n*6.283+rr(-.4,.4);Object.assign(p,{t:0,d:rr(.4,.7),vx:Math.cos(a)*out,vz:Math.sin(a)*out,s:size*rr(.7,1.2)});p.o.position.set(x+Math.cos(a)*.1,y,z+Math.sin(a)*.1);p.o.rotation.z=rr(0,6)}},
 slit(x,y,z,len,k){slitO.position.set(x,y,z);slitO.scale.set(.26+.2*k,len*1.35,1);sl=.55+.45*k;st=0},
 trail(x,y,z){arc.position.set(x,y,z);at2=0},
 tick(dt,cam,block){let dirty=false;for(let i=0;i<N;i++){const p=P[i];if(p.rest>0){/* 落地后歇一会儿就缩没，地上不越积越满 */p.rest-=dt;if(p.rest<.3){p.s=p.s0*Math.max(0,p.rest/.3);put(i);dirty=true}continue}if(!p.on)continue;dirty=true;p.vy-=12*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.a+=p.ra*dt;p.c+=p.rc*dt;const fl=block&&Math.hypot(p.x,p.z)<.95?TOP+.013:.025;if(p.y<fl&&p.vy<0&&p.y>fl-.3){p.y=fl;if(p.vy<-1.5){p.vy*=-.32;p.vx*=.5;p.vz*=.5;p.ra*=.5}else{p.on=false;p.rest=.9;p.a=p.c=0}}else if(p.y<.02){p.y=.025;p.on=false;p.rest=.9;p.a=p.c=0}put(i)}if(dirty)cm.instanceMatrix.needsUpdate=true;
  for(const p of puffs){if(p.t>=1){p.o.visible=false;continue}p.t+=dt/p.d;const q=Math.min(1,p.t),k=Math.exp(-dt*4);p.vx*=k;p.vz*=k;p.o.position.x+=p.vx*dt;p.o.position.z+=p.vz*dt;p.o.position.y+=dt*.22;p.o.quaternion.copy(cam.quaternion);p.o.scale.setScalar(p.s*(.5+1.1*Math.sqrt(q)));p.o.material.opacity=.62*(1-q)*Math.min(1,q*9);p.o.visible=true}
  st+=dt/.15;slitO.visible=st<1;slitO.material.opacity=sl*Math.max(0,1-st)**1.5;at2+=dt/.15;arc.visible=at2<1;arc.material.opacity=.42*Math.max(0,1-at2)},
 // 词板立起来时，把还在空中的木屑收掉，不穿过字
 land(){for(let i=0;i<N;i++)if(P[i].on){P[i].on=false;P[i].y=-9;P[i].s=0;put(i)}cm.instanceMatrix.needsUpdate=true},
 clear(){for(let i=0;i<N;i++){P[i].on=false;P[i].rest=0;P[i].y=-9;P[i].s=0;put(i)}cm.instanceMatrix.needsUpdate=true;for(const p of puffs)p.t=1;st=at2=1}}}
return{build}})();
