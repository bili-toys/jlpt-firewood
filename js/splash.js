/* 镜头上的西瓜汁。坐标和长度以屏幕短边为 1，时间单位为秒。 */
const Splash=(()=>{
const K={
  life:6.2,       // 总时长，5～7 s
  fade:3.7,       // 整体开始淡出，3～4.5 s
  spread:.075,    // 撞上玻璃后的铺展时间，.05～.11 s
  res:.82,        // 每 CSS 像素的绘制分辨率，.6～1
  pixels:260000,  // 最大绘制像素数，160000～400000
  radius:.14,    // 最大汁摊半径，短边的 .085～.14
  speed:.22,      // 流动速度基准，短边/s，.15～.3
  loss:.034,      // 每流过一短边消耗的半径，.025～.05
  spacing:.004,   // 留痕采样间距，短边的 .003～.006
  dry:2.5,        // 流痕变淡时间，1.8～3.5 s
  alpha:.96,      // 总体不透明度，.7～1
  cap:1400        // 最大元球数，1000～2000
};
const R=Math.random,rr=(a,b)=>a+(b-a)*R();
const sat=x=>Math.max(0,Math.min(1,x));
const VS=`#version 300 es
precision highp float;
layout(location=0) in vec4 shape;
layout(location=1) in vec3 prop;
uniform vec2 extent;
out vec2 p;
out float weight;
void main(){
  p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1))*2.-1.;
  mat2 rot=mat2(prop.x,prop.y,-prop.y,prop.x);
  vec2 xy=shape.xy+rot*(p*shape.zw);
  gl_Position=vec4(xy/extent*vec2(2.,-2.)+vec2(-1.,1.),0.,1.);
  weight=prop.z;
}`;
const FIELD=`#version 300 es
precision mediump float;
in vec2 p;
in float weight;
out vec4 color;
void main(){
  float q=max(0.,1.-dot(p,p));
  color=vec4(weight*q*q,0.,0.,0.);
}`;
const QUAD=`#version 300 es
void main(){
  vec2 p=vec2(float(gl_VertexID&1),float(gl_VertexID>>1));
  gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const WET=`#version 300 es
precision highp float;
uniform sampler2D field;
uniform vec2 px;
uniform float fade;
out vec4 color;
float h(vec2 uv){return texture(field,uv).r;}
void main(){
  vec2 uv=gl_FragCoord.xy*px;
  float v=h(uv);
  if(v<.026){color=vec4(0.);return;}
  vec2 dx=vec2(px.x,0.),dy=vec2(0.,px.y);
  vec2 g=vec2(h(uv+dx)-h(uv-dx),h(uv+dy)-h(uv-dy));
  float m=length(g);
  vec2 n=-g/max(m,.002);
  float cover=smoothstep(.032,.145,v);
  float thick=smoothstep(.10,.82,v);
  float rim=1.-smoothstep(.13,.32,v);
  float slope=smoothstep(.018,.13,m);
  float l=dot(n,vec2(-.60,.80));
  float shine=pow(max(l,0.),14.)*slope*smoothstep(.045,.18,v);
  float bounce=pow(max(-l,0.),5.)*slope;
  vec3 juice=mix(vec3(.94,.095,.19),vec3(.76,.018,.105),thick);
  juice=mix(juice,vec3(.48,.008,.065),rim*.65);
  juice+=vec3(.17,.035,.02)*bounce;
  juice=mix(juice,vec3(1.,.91,.88),shine*.88);
  float a=cover*(.62+.2*thick+.16*rim+.2*shine)*fade;
  color=vec4(juice*a,a);
}`;
function make(cv){
  const mq=matchMedia('(prefers-reduced-motion: reduce)');
  let gl=null,A,B,buf,tex,fb,extent,px,fade,ready=false;
  let W=0,H=0,w=0,h=0,raf=0,start=0,time=0,count=0;
  let spots=[],heads=[],trail=[];
  const data=new Float32Array(K.cap*7);
  function program(v,f){
    const p=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
      const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(p));
    return p;
  }
  function init(){
    if(ready)return true;
    gl=cv.getContext('webgl2',{alpha:true,antialias:false,depth:false,
      stencil:false,premultipliedAlpha:true,preserveDrawingBuffer:false});
    if(!gl||gl.isContextLost())return false;
    A=program(VS,FIELD);B=program(QUAD,WET);
    extent=gl.getUniformLocation(A,'extent');
    px=gl.getUniformLocation(B,'px');fade=gl.getUniformLocation(B,'fade');
    buf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
    for(let i=0;i<2;i++){
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i,i?3:4,gl.FLOAT,false,28,i?16:0);
      gl.vertexAttribDivisor(i,1);
    }
    tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
    for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])
      gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR);
    for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
    fb=gl.createFramebuffer();gl.clearColor(0,0,0,0);
    ready=true;w=h=0;return true;
  }
  function size(){
    const b=cv.getBoundingClientRect(),u=Math.min(b.width,b.height);
    if(u<2)return false;
    W=b.width/u;H=b.height/u;
    const k=Math.min(K.res,Math.sqrt(K.pixels/(b.width*b.height)));
    const x=Math.max(2,Math.round(b.width*k)),y=Math.max(2,Math.round(b.height*k));
    if(w===x&&h===y)return true;
    cv.width=w=x;cv.height=h=y;gl.viewport(0,0,w,h);
    gl.bindTexture(gl.TEXTURE_2D,tex);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
    const ok=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    if(!ok)w=h=0;return ok;
  }
  function dot(x,y,r,s=1,a=0,k=.48){
    if(count>=K.cap||r<=0||k<.008)return;
    let i=count++*7;
    data[i++]=x;data[i++]=y;data[i++]=r*s;data[i++]=r;
    data[i++]=Math.cos(a);data[i++]=Math.sin(a);data[i]=k;
  }
  function blot(x,y,r,at,flow){
    const parts=[[0,0,r,1,0,.52]];
    const axis=Math.atan2(y-H*.53,x-W*.5);
    for(let i=0;i<6;i++){
      const a=rr(0,6.283),l=r*rr(.35,.83);
      parts.push([Math.cos(a)*l,Math.sin(a)*l,r*rr(.34,.72),1,a,.35]);
    }
    for(let i=0;i<17;i++){
      const a=axis+rr(-2.3,2.3),l=r*rr(1.05,3.55);
      parts.push([Math.cos(a)*l,Math.sin(a)*l,rr(.004,.012),1,a,.49]);
    }
    for(let i=0;i<5;i++){
      const a=axis+rr(-1.45,1.45),l=r*rr(.8,1.65);
      parts.push([Math.cos(a)*l,Math.sin(a)*l,r*rr(.075,.15),rr(2.5,5),a,.43]);
    }
    spots.push({x,y,at,parts});
    if(flow)heads.push({x,y:y+r*.49,r:r*rr(.24,.33),v:0,
      go:at+rr(.24,.72),next:rr(.09,.22),left:0,phase:rr(0,6.28),dead:false});
  }
  function step(dt,t){
    for(const d of heads){
      if(d.dead||t<d.go||d.r<.006)continue;
      d.v+=(K.speed*Math.min(1.45,d.r/.023)-d.v)*(1-Math.exp(-7*dt));
      const dy=d.v*dt,dx=dy*(.075*Math.sin(d.y*35+d.phase)+.035*Math.sin(t*9));
      d.x+=dx;d.y+=dy;d.r-=dy*K.loss;d.next-=dy;d.left+=dy;
      if(d.left>=K.spacing&&trail.length<K.cap-300){
        d.left-=K.spacing;
        trail.push({x:d.x,y:d.y,r:Math.max(.005,d.r*rr(.32,.44)),t});
      }
      if(d.next<=0){d.go=t+rr(.13,.48);d.v=0;d.next=rr(.065,.22)}
      if(d.y>H+.06)d.dead=true;
    }
    for(let i=0;i<heads.length;i++)for(let j=i+1;j<heads.length;j++){
      const a=heads[i],b=heads[j];
      if(a.dead||b.dead||Math.hypot(a.x-b.x,a.y-b.y)>.93*(a.r+b.r))continue;
      const q=a.r*a.r,z=b.r*b.r;
      a.x=(a.x*q+b.x*z)/(q+z);a.y=Math.max(a.y,b.y);
      a.r=Math.min(.048,Math.sqrt(q+z));a.v=Math.max(a.v,b.v);
      a.go=t;b.dead=true;
    }
  }
  function draw(t){
    count=0;
    for(const o of spots){
      const p=sat((t-o.at)/K.spread);if(!p)continue;
      const e=1-(1-p)**3,drain=1-.32*sat((t-.4)/3.3);
      for(const [x,y,r,s,a,k] of o.parts)
        dot(o.x+x*e,o.y+y*e,r*e,s,a,k*drain);
    }
    for(const d of heads)if(!d.dead&&t>.16){
      dot(d.x,d.y,d.r,1.15+Math.min(.58,d.v*2),1.571,.69);
      dot(d.x,d.y-d.r*.72,d.r*.72,1.65,1.571,.34);
    }
    for(const b of trail){
      const age=sat((t-b.t)/K.dry);
      dot(b.x,b.y,b.r*(1-.25*age),1.25,1.571,.19*(1-.89*age));
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    if(count)gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,count*7);
    gl.bindTexture(gl.TEXTURE_2D,null);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(A);gl.uniform2f(extent,W,H);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,count);
    gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.bindTexture(gl.TEXTURE_2D,tex);gl.useProgram(B);
    gl.uniform2f(px,1/w,1/h);
    const f=sat((t-K.fade)/(K.life-K.fade));
    gl.uniform1f(fade,K.alpha*(1-f*f*(3-2*f)));
    gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  }
  function frame(now){
    raf=0;const t=Math.max(0,(now-start)/1000);
    if(t>=K.life||mq.matches||!ready)return clear();
    time=Math.max(time,t-.1);
    while(time<t){const dt=Math.min(1/120,t-time);time+=dt;step(dt,time)}
    draw(t);raf=requestAnimationFrame(frame);
  }
  function clear(){
    cancelAnimationFrame(raf);raf=0;cv.style.opacity='0';
    spots=[];heads=[];trail=[];time=0;
    if(ready){gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clear(gl.COLOR_BUFFER_BIT)}
  }
  function hit(){
    clear();if(mq.matches)return;
    try{if(!init()||!size())return}catch(e){console.warn('Splash',e);return}
    const x=rr(.12,.21)*W,y=rr(.15,.27)*H;
    blot(x,y,K.radius,0,true);
    blot(W*rr(.78,.89),H*rr(.24,.39),K.radius*.89,.022,true);
    blot(x+rr(-.012,.012),y+.245,.045,.035,true);
    blot(W*rr(.08,.23),H*rr(.61,.75),.065,.05,true);
    blot(W*rr(.74,.94),H*rr(.57,.73),.056,.065,false);
    blot(W*rr(.31,.66),H*rr(.10,.18),.043,.084,false);
    start=performance.now();cv.style.opacity='1';draw(.018);
    raf=requestAnimationFrame(frame);
  }
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();ready=false;clear()});
  cv.addEventListener('webglcontextrestored',()=>{ready=false});
  mq.addEventListener('change',()=>{if(mq.matches)clear()});
  addEventListener('resize',()=>{if(raf)clear()});
  if(!mq.matches)try{if(init()&&size())draw(0)}catch(e){console.warn('Splash',e)}
  return{hit,clear};
}
return{make};
})();
