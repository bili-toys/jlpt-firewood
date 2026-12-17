/* 布景和光线：天空、远山、树林、小屋、石灯笼、草地、光斑、萤火。只管“看起来怎样”，不知道木头和流程。
   const s=Scenery.build(场景,木墩顶高)  s.light(0~1 从早到晚)  s.tick(t,dt)  s.wave(力度) 草浪  s.lamp 石灯笼的位置  s.thin() 省电 */
const Scenery=(()=>{
const T=THREE,mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},rr=(a,b)=>a+Math.random()*(b-a);
const std=(c,o)=>new T.MeshStandardMaterial({color:c,roughness:1,...o}),mix=(a,b,x)=>new T.Color(a).lerp(new T.Color(b),x);
const tex=c=>{const x=new T.CanvasTexture(c);x.colorSpace=T.SRGBColorSpace;x.anisotropy=8;return x};
// 一天的五个时刻：t 天顶 s 天边 m 远山 | h/g/hi 天光 | l/i/p 太阳 | r/ri 逆光 | la 灯笼 | mo 浮尘/萤火颜色
const DAY=[
 {t:'#6fb2d6',s:'#e4f2e2',m:'#7fa9a6',h:'#dff0ff',g:'#7d8a4e',hi:1.35,l:'#ffe9bd',i:3.5,p:[-5,6.4,1.6],r:'#cfe8ff',ri:.7,la:0,mo:'#fff1c4'},
 {t:'#5aa6d8',s:'#e8f3df',m:'#79a59c',h:'#e6f3ff',g:'#83904f',hi:1.4,l:'#fff0cf',i:3.7,p:[-3,8,2],r:'#d8ecff',ri:.7,la:0,mo:'#fff1c4'},
 {t:'#7fb0c6',s:'#ffdf9f',m:'#a79a7c',h:'#ffeccb',g:'#8a7a48',hi:1.25,l:'#ffc777',i:3.9,p:[5.4,5,.4],r:'#ffd9a0',ri:1.1,la:.15,mo:'#ffd98a'},
 {t:'#5d5c9c',s:'#ffa877',m:'#7a5f86',h:'#d9cdf2',g:'#857284',hi:1.55,l:'#ffc39a',i:2.5,p:[5.4,5.2,.2],r:'#ffa683',ri:1.1,la:.85,mo:'#ffe08a'},
 {t:'#0d1433',s:'#2b3a66',m:'#18213f',h:'#8f9ee6',g:'#333c5c',hi:.95,l:'#a9bcff',i:.9,p:[-5,7,-2],r:'#7f9bff',ri:.5,la:1,mo:'#e6ff8a'}];
function build(S,TOP){
const add=(g,m,x=0,y=0,z=0,p=S,cast=true)=>{const o=new T.Mesh(g,m);o.position.set(x,y,z);o.castShadow=cast;o.receiveShadow=true;p.add(o);return o},D=new T.Object3D();
const many=(g,m,list,cast)=>{const o=new T.InstancedMesh(g,m,list.length);list.forEach((a,i)=>{D.position.set(...a.p);D.rotation.set(...(a.r||[0,0,0]));Array.isArray(a.s)?D.scale.set(...a.s):D.scale.setScalar(a.s||1);D.updateMatrix();o.setMatrixAt(i,D.matrix);if(a.c)o.setColorAt(i,a.c)});o.castShadow=!!cast;o.receiveShadow=true;S.add(o);return o};
/* 天空：渐变球，颜色随时刻走；三层远山越远越接近天边的颜色 */
const flat=o=>new T.MeshBasicMaterial({fog:false,toneMapped:false,...o}),skyG=new T.SphereGeometry(64,20,18),n=skyG.attributes.position.count;skyG.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(n*3),3));
const sky=new T.Mesh(skyG,flat({vertexColors:true,side:T.BackSide,depthWrite:false}));sky.renderOrder=-10;S.add(sky);
const hills=[[56,11,.25,1],[49,7.5,.5,4],[42,4.6,.78,9]].map(([r,h,k,s],j)=>{const p=[],N=72,y=a=>h*(.45+.3*Math.sin(a*3+s)+.18*Math.sin(a*7+s*2)+.09*Math.sin(a*17+s));for(let i=0;i<N;i++){const a=i/N*6.2832,b=(i+1)/N*6.2832,A=[Math.cos(a)*r,-2,Math.sin(a)*r],B=[Math.cos(b)*r,-2,Math.sin(b)*r],C=[B[0],y(b),B[2]],E=[A[0],y(a),A[2]];p.push(...A,...B,...C,...A,...C,...E)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));const m=new T.Mesh(g,flat({side:T.DoubleSide,depthWrite:false}));m.renderOrder=-8+j;m.userData.k=k;S.add(m);return m});
const cc=mk(256,96),cd=cc.getContext('2d');for(const[x,y,r]of[[60,62,28],[98,46,38],[140,52,34],[178,60,30],[208,68,20],[34,70,18]]){const g=cd.createRadialGradient(x,y,2,x,y,r);g.addColorStop(0,'#fff');g.addColorStop(.6,'#ffffffb0');g.addColorStop(1,'#fff0');cd.fillStyle=g;cd.fillRect(0,0,256,96)}
const cm=flat({map:tex(cc),transparent:true,depthWrite:false}),clouds=[[-15,17,-45,13],[12,21,-48,17],[27,14,-42,10],[-31,13,-38,11]].map(([x,y,z,w])=>{const o=new T.Mesh(new T.PlaneGeometry(w,w*.36),cm);o.position.set(x,y,z);o.lookAt(0,3,0);o.renderOrder=-7;S.add(o);return o});
const sa=new Float32Array(480);for(let i=0;i<160;i++){sa[i*3]=rr(-40,40);sa[i*3+1]=rr(8,36);sa[i*3+2]=-40}const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(sa,3));const stars=new T.Points(sg,new T.PointsMaterial({color:'#fff4d8',size:2,sizeAttenuation:false,transparent:true,opacity:0,fog:false,depthWrite:false}));S.add(stars);
/* 地面：大块柔和的色斑，不要噪点；木墩周围一圈踩实的泥地 */
const gc=mk(512,512),gd=gc.getContext('2d');gd.fillStyle='#64813c';gd.fillRect(0,0,512,512);for(let i=0;i<90;i++){const x=rr(0,512),y=rr(0,512),r=rr(20,70),g=gd.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,['#7c9a4a66','#4f6f3566','#8ea55055'][i%3]);g.addColorStop(1,'#64813c00');gd.fillStyle=g;gd.fillRect(0,0,512,512)}
const gr=add(new T.CircleGeometry(17,48),std('#fff',{map:tex(gc)}),0,0,0,S,false);gr.rotation.x=-Math.PI/2;const far=add(new T.CircleGeometry(70,40),std('#5f7c3c'),0,-.03,0,S,false);far.rotation.x=-Math.PI/2;
const edge=a=>1.95+.17*Math.sin(a*3+.6)+.11*Math.sin(a*5+2)+.07*Math.sin(a*11);
const yc=mk(1024,1024),yd=yc.getContext('2d'),PX=1024/5.4,blob=(k,c)=>{yd.fillStyle=c;yd.beginPath();for(let i=0;i<=120;i++){const a=i/120*6.2832,r=edge(a)*k*PX;yd.lineTo(512+Math.cos(a)*r,512+Math.sin(a)*r)}yd.fill()};
for(let i=0;i<16;i++)blob(1.13-i*.016,'#8c6b4524');for(let i=0;i<22;i++)blob(.96-i*.021,'#b08a5c1c');
for(let i=0;i<46;i++){const a=rr(0,6.3),q=rr(.9,1.8)*PX;yd.fillStyle=['#7d5f3e55','#c39b6a55'][i%2];yd.beginPath();yd.ellipse(512+Math.cos(a)*q,512+Math.sin(a)*q,rr(6,26),rr(4,12),a+1.57,0,7);yd.fill()}
const ao=yd.createRadialGradient(512,512,.9*PX,512,512,1.42*PX);ao.addColorStop(0,'#3a2818cc');ao.addColorStop(.45,'#3a281855');ao.addColorStop(1,'#3a281800');yd.fillStyle=ao;yd.beginPath();yd.arc(512,512,1.42*PX,0,7);yd.fill();
const yard=add(new T.PlaneGeometry(5.4,5.4),std('#fff',{map:tex(yc),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}),0,.006,0,S,false);yard.rotation.x=-Math.PI/2;
/* 草：根深尖浅，成片变色；风是一阵一阵的，落斧时有一圈草浪 */
const U={uT:{value:0},uH:{value:9},uP:{value:0}},blade=new T.ConeGeometry(.034,.34,3,2,true);blade.translate(0,.17,0);{const q=blade.attributes.position,m=blade.attributes.normal;for(let i=0;i<q.count;i++){const y=q.getY(i);q.setX(i,q.getX(i)+y*y*.55);m.setXYZ(i,m.getX(i)*.25,1,m.getZ(i)*.25)}}
const gm=new T.MeshLambertMaterial({color:'#fff'});gm.onBeforeCompile=s=>{Object.assign(s.uniforms,U);s.vertexShader='uniform float uT,uH,uP;\n'+s.vertexShader.replace('#include <color_vertex>','#include <color_vertex>\n vColor.rgb*=mix(.5,1.12,clamp(position.y/.34,0.,1.));').replace('#include <project_vertex>',`vec4 wp=instanceMatrix*vec4(transformed,1.);float gust=.5+.5*sin(uT*.7+wp.x*.35+wp.z*.5);float b=max(wp.y,0.);
 wp.x+=b*(.1+.34*gust)*sin(uT*1.9+wp.x*1.1+wp.z*.8)+b*gust*.18;wp.z+=b*.12*cos(uT*1.3+wp.z*1.7);float gd=length(wp.xz)+.001,ring=(gd-1.1-uH*8.5)*1.5;float w=uP*exp(-ring*ring)*exp(-uH*2.2)*b;wp.xz+=wp.xz/gd*w*2.6;wp.y-=w*.7;
 vec4 mvPosition=modelViewMatrix*wp;gl_Position=projectionMatrix*mvPosition;`)};
// 柴垛脚下不长草，也不开花
const clear=(x,z)=>Math.abs(Math.abs(x)-1.55)<.74&&z<-3.1&&z>-6.1;
const gl=[];while(gl.length<5200){const a=rr(0,6.2832),q=1.6+Math.pow(Math.random(),.7)*9.5,x=Math.cos(a)*q,z=Math.sin(a)*q-.9,d=Math.hypot(x,z),e=edge(Math.atan2(z,x));if(d<e*.97||z>5||clear(x,z)||(d<e*1.12&&Math.random()<.5))continue;const pa=.5+.5*Math.sin(x*.9+1)*Math.sin(z*.8+x*.3),s=rr(.6,1.25)*(d<e*1.2?.7:1);gl.push({p:[x,0,z],r:[rr(-.3,.3),rr(0,6.3),rr(-.3,.3)],s:[s,s*rr(.75,1.35),s],c:mix(mix('#5c8438','#86a845',pa),'#b3bd5c',Math.random()*.4)})}
const grass=many(blade,gm,gl);
// 花三五成丛，不撒芝麻
const fl=[];for(let i=0;i<13;i++){const a=rr(0,6.3),q=rr(2.6,7),cx=Math.cos(a)*q,cz=Math.sin(a)*q-1.2,c=['#fff6e0','#f4c552','#ee8f86','#c9a6e8'][i%4];if(Math.hypot(cx,cz)<2.5)continue;for(let j=0;j<6;j++)fl.push({p:[cx+rr(-.32,.32),rr(.24,.4),cz+rr(-.32,.32)],s:[rr(.8,1.3),.6,rr(.8,1.3)],c:new T.Color(c)})}many(new T.SphereGeometry(.05,7,5),new T.MeshLambertMaterial({color:'#fff'}),fl.filter(f=>!clear(f.p[0],f.p[2])));
/* 树林：全部合批 */
const pines=[[-5.5,-9,1.25],[-8,-12,1.6],[-3.2,-13,1.5],[7.6,-13,1.7],[-11,-8,1.3],[10.5,-10,1.4],[0,-16,1.8],[5,-17,1.9],[8,-5.5,1.05]];for(let i=0;i<34;i++){const a=rr(-2.9,-.25),q=rr(19,30);pines.push([Math.cos(a)*q,Math.sin(a)*q,rr(1.2,2.1)])}
many(new T.CylinderGeometry(.14,.2,1.2,7),std('#4b3426'),pines.map(([x,z,s])=>({p:[x,.5*s,z],s})));const tiers=[];pines.forEach(([x,z,s],j)=>{for(let i=0;i<5;i++)tiers.push({p:[x,(1.2+i*.62)*s,z],r:[0,i*1.1+j,0],s:[s*(1.06-i*.2),s*(1-i*.07),s*(1.06-i*.2)],c:mix('#2b5746','#6f9a5c',i/4*.8+rr(0,.15))})});many(new T.ConeGeometry(1.25,1.35,9),std('#fff',{flatShading:true}),tiers);
// 一棵红枫压住左边，给满眼的绿一点对比
const mx=-3.7,mz=-5;for(const[x,y,rz,h,r]of[[0,1.1,.06,2.3,.15],[.4,2.1,-.7,1.3,.08],[-.45,2.1,.75,1.3,.08]]){const o=add(new T.CylinderGeometry(r*.6,r,h,7),std('#51372a'),mx+x,y,mz,S,false);o.rotation.z=rz}
const lf=[];for(let i=0;i<30;i++){const a=rr(0,6.3),q=Math.sqrt(Math.random())*1.5;lf.push({p:[mx+Math.cos(a)*q,rr(2.3,3.9)-q*.35,mz+Math.sin(a)*q*.9],r:[rr(0,3),rr(0,3),0],s:[rr(.7,1.2),rr(.45,.7),rr(.7,1.2)],c:mix('#c2452c','#f0a03c',Math.random())})}many(new T.SphereGeometry(.62,7,5),std('#fff',{flatShading:true}),lf);
const drop=[];for(let i=0;i<46;i++){const a=rr(0,6.3),q=Math.sqrt(Math.random())*2.3;drop.push({p:[mx+Math.cos(a)*q+.3,.07,mz+Math.sin(a)*q+.5],r:[-1.57+rr(-.4,.4),0,rr(0,6)],s:rr(.6,1.2),c:mix('#c2452c','#f0a03c',Math.random())})}many(new T.CircleGeometry(.07,5),std('#fff',{side:T.DoubleSide}),drop);
/* 小屋 */
const hut=new T.Group(),w=std('#8a5d3e'),d=std('#4a3124');add(new T.BoxGeometry(4.2,1.9,2.8),std('#e0cba6'),0,.95,0,hut,false);for(const x of[-2.1,-.7,.7,2.1])add(new T.BoxGeometry(.16,1.95,.16),d,x,.97,1.42,hut,false);for(const y of[.1,1.85])add(new T.BoxGeometry(4.4,.14,.16),d,0,y,1.42,hut,false);
for(let i=0;i<6;i++)add(new T.BoxGeometry(5.4,.1,.235),i%2?w:std('#7d5337'),0,.2,1.5+i*.25,hut,false);for(const x of[-2.5,0,2.5])add(new T.BoxGeometry(.16,.2,.16),d,x,.08,2.65,hut,false);add(new T.BoxGeometry(1.1,.14,.5),std('#8d8a80'),-.6,.07,3.15,hut,false);
const roof=new T.Group();roof.position.y=3;hut.add(roof);for(const[r,y,h,c]of[[4.15,-.75,.8,'#7d6644'],[3.75,-.25,.9,'#937a52'],[3.1,.45,1.5,'#a68b5e']]){const o=add(new T.ConeGeometry(r,h+r*.22,4),std(c,{flatShading:true}),0,y,0,roof,false);o.rotation.y=Math.PI/4;o.scale.z=.78}add(new T.BoxGeometry(2.1,.2,.3),d,0,4.25,0,hut,false);
const win=new T.MeshStandardMaterial({color:'#f4e8cc',emissive:'#ffb54a',emissiveIntensity:0,roughness:1});const bars=[];for(const x of[-1.4,0,1.4]){add(new T.PlaneGeometry(1.1,1.3),win,x,1.02,1.45,hut,false);for(let i=-1;i<2;i++){bars.push([x+i*.28,1.02,.035,1.3]);bars.push([x,1.02+i*.33,1.1,.035])}}for(const[x,y,a,b]of bars)add(new T.BoxGeometry(a,b,.03),d,x,y,1.47,hut,false);hut.position.set(2.6,0,-9.5);hut.rotation.y=-.28;S.add(hut);
// 从屋前引到空地的踏脚石、几块石头和灌木
const st=std('#9a978c',{flatShading:true});many(new T.CylinderGeometry(.34,.38,.1,8),st,[[2.35,-2.1,.9],[2.7,-3,1.05],[2.55,-3.95,.95],[2.85,-4.85,1.1],[2.6,-5.7,1]].map(([x,z,s],i)=>({p:[x,.03,z],r:[0,i*1.3,0],s:[s,1,s*.82]})));
many(new T.SphereGeometry(.3,7,5),st,[[-2.75,-1.35,1,.7],[-2.4,-1.05,.55,.6],[3.1,-1.2,.8,.65],[-1.9,-6.6,1.3,.8]].map(([x,z,s,y],i)=>({p:[x,.08*s,z],r:[0,i*2,0],s:[s,s*y,s*.85]})),true);
const bu=[];for(const[x,z,s]of[[.1,-7.3,1],[-1,-7.7,.85],[4.6,-6.1,1],[-3.1,-2.9,.7],[3.6,-2.7,.65]])for(let i=0;i<6;i++)bu.push({p:[x+rr(-.45,.45)*s,(.2+rr(0,.3))*s,z+rr(-.35,.35)*s],r:[rr(0,3),rr(0,3),0],s:s*rr(.75,1.15),c:mix('#3f6d3c','#7d9f4c',Math.random())});many(new T.SphereGeometry(.42,7,5),std('#fff',{flatShading:true}),bu);
/* 石灯笼：傍晚亮起来，也让木头上的字一直看得清 */
const L=new T.Group(),lamp={x:.05,y:1.05,z:-6.3}/* 两垛柴中间：收柴的路线从墩子两侧过，放旁边会被穿过去 */;for(const[a,b,h,y,k]of[[.3,.36,.14,.07,6],[.1,.13,.62,.42,8],[.27,.16,.14,.78,6],[.1,.46,.24,1.33,6],[.03,.09,.16,1.5,6]])add(new T.CylinderGeometry(a,b,h,k),st,0,y,0,L);const paper=new T.MeshStandardMaterial({color:'#cfc4a9',emissive:'#ffc27d',emissiveIntensity:0});add(new T.CylinderGeometry(.17,.17,.34,6),paper,0,1.03,0,L,false);for(let i=0;i<6;i++){const a=i/6*6.2832;add(new T.BoxGeometry(.045,.36,.045),st,Math.sin(a)*.19,1.03,Math.cos(a)*.19,L,false)}L.position.set(lamp.x,0,lamp.z);L.scale.setScalar(.76);/* 小一点、暗一点，别跟木头上的字抢眼 */S.add(L);
/* 灯光：一盏带影子的太阳、一盏不带影子的逆光、天光 */
const hemi=new T.HemisphereLight('#fff','#777',1.4),sun=new T.DirectionalLight('#fff',3),rim=new T.DirectionalLight('#fff',.7);rim.position.set(1.5,3.2,-6);sun.castShadow=true;sun.shadow.mapSize.set(1536,1536);Object.assign(sun.shadow.camera,{left:-4.4,right:4.4,top:4.4,bottom:-4.4,near:.5,far:18});sun.shadow.bias=-.0006;sun.shadow.normalBias=.025;sun.shadow.radius=4;S.add(hemi,sun,rim);
// 树影：太阳方向上一圈看不见的叶子，只投影。正中留空，不挡字
const dap=[];for(let k=0;k<26;k++){const a=rr(0,6.3),q=rr(2,4.4),cx=Math.cos(a)*q,cy=Math.sin(a)*q;for(let i=0;i<17;i++){const x=cx+rr(-.62,.62),y=cy+rr(-.5,.5);if(Math.hypot(x,y)>1.75)dap.push({p:[x,y,0],r:[rr(-.9,.9),rr(-.9,.9),rr(0,6)],s:[rr(.7,1.5),rr(.3,.6),1]})}}const shade=many(new T.CircleGeometry(.1,6),new T.MeshBasicMaterial({colorWrite:false,depthWrite:false,side:T.DoubleSide}),dap,true);shade.frustumCulled=false;shade.receiveShadow=false;
// 斜射进来的光束、空气里的浮尘（晚上变成萤火）
const bc=mk(64,256),bx=bc.getContext('2d'),b1=bx.createLinearGradient(0,0,64,0);b1.addColorStop(0,'#fff0');b1.addColorStop(.5,'#fff');b1.addColorStop(1,'#fff0');bx.fillStyle=b1;bx.fillRect(0,0,64,256);bx.globalCompositeOperation='destination-in';const b2=bx.createLinearGradient(0,0,0,256);b2.addColorStop(0,'#000');b2.addColorStop(1,'#0000');bx.fillStyle=b2;bx.fillRect(0,0,64,256);
const beamM=new T.MeshBasicMaterial({map:tex(bc),transparent:true,opacity:.1,blending:T.AdditiveBlending,depthWrite:false,fog:false,side:T.DoubleSide}),beams=[[-2.6,-3.4,1.1],[-.9,-4.3,1.7],[1.3,-3.8,.9]].map(([x,z,k])=>{const o=new T.Mesh(new T.PlaneGeometry(k,7.5),beamM);o.position.set(x,3,z);S.add(o);return o});
const dc=mk(32,32),dx=dc.getContext('2d'),dg=dx.createRadialGradient(16,16,0,16,16,16);dg.addColorStop(0,'#fff');dg.addColorStop(.35,'#ffffffaa');dg.addColorStop(1,'#fff0');dx.fillStyle=dg;dx.fillRect(0,0,32,32);const MN=44,ma=new Float32Array(MN*3),mp=[];for(let i=0;i<MN;i++)mp.push([rr(-3.4,3.4),rr(.3,3),rr(-5.5,2.2),rr(0,6.3)]);const mg=new T.BufferGeometry();mg.setAttribute('position',new T.BufferAttribute(ma,3));const motes=new T.Points(mg,new T.PointsMaterial({map:tex(dc),size:.05,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false}));motes.frustumCulled=false;S.add(motes);
let X=0;
function light(x){X=x;const f=Math.min(3.999,Math.max(0,x)*4),i=f|0,q=f-i,a=DAY[i],b=DAY[i+1],m=k=>a[k]+(b[k]-a[k])*q,c=k=>mix(a[k],b[k],q),s=c('s'),t=c('t'),hm=c('m');
  S.fog.color.copy(s).multiplyScalar(.92);const ca=skyG.attributes.color,P=skyG.attributes.position,v=new T.Color();for(let j=0;j<n;j++){v.copy(s).lerp(t,Math.pow(Math.min(1,Math.max(0,P.getY(j)/46)),.62));ca.setXYZ(j,v.r,v.g,v.b)}ca.needsUpdate=true;
  for(const h of hills)h.material.color.copy(s).lerp(hm,h.userData.k);cm.color.copy(s).lerp(new T.Color('#fff'),.45*(1-x));cm.opacity=x>.8?.25:.85;stars.material.opacity=Math.max(0,x-.75)*4;
  hemi.color.copy(c('h'));hemi.groundColor.copy(c('g'));hemi.intensity=m('hi');sun.color.copy(c('l'));sun.intensity=m('i');sun.position.set(...[0,1,2].map(j=>a.p[j]+(b.p[j]-a.p[j])*q));rim.color.copy(c('r'));rim.intensity=m('ri');
  shade.position.copy(sun.position).normalize().multiplyScalar(5.2);shade.lookAt(sun.position);const sx=sun.position.x/Math.max(1,sun.position.y);for(const o of beams)o.rotation.z=-sx*.75;beamM.color.copy(sun.color);beamM.opacity=Math.max(0,.15*(1-Math.max(0,x-.55)*2.6));
  win.emissiveIntensity=Math.max(0,x-.45)*2.2;paper.emissiveIntensity=m('la')*.75;motes.material.color.copy(c('mo'));motes.material.size=.045+.05*Math.max(0,x-.6)*2.5}
return{light,lamp,get glow(){const f=Math.min(3.999,X*4),i=f|0;return DAY[i].la+(DAY[i+1].la-DAY[i].la)*(f-i)},
tick(t,dt,still){U.uT.value=still?0:t;U.uH.value+=dt;if(!still)shade.rotateZ(Math.sin(t*.8)*.0005);clouds.forEach((o,i)=>o.position.x+=still?0:dt*(.1+i*.03));const p=mg.attributes.position,k=still?0:t;for(let i=0;i<MN;i++){const m=mp[i];p.setXYZ(i,m[0]+Math.sin(k*.35+m[3])*.5,m[1]+Math.sin(k*.5+m[3]*2)*.3,m[2]+Math.cos(k*.3+m[3])*.4)}p.needsUpdate=true;motes.material.opacity=still?.5:.55+.2*Math.sin(t*1.7)},
wave(p){U.uH.value=0;U.uP.value=p},thin(){grass.count=3000;motes.visible=false}}}
return{build}})();
