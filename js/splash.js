/* 汁水喷到屏幕上：先啪地糊上几摊、四周甩出细点和拉长的溅痕，然后有几道往下淌（走走停停，越淌越细，留下汁痕），最后淡掉。
   画法是“元球”：所有液滴先画成一张模糊的浓度图，再按浓度阈值上色——挨得近的液滴会自然连成一片，边缘深、中间透、朝光的一侧有反光。
   浓度图只按屏幕的一半分辨率算，再拉伸显示。Splash.make(canvas) → {hit(), clear()} */
const Splash=(()=>{
const R=Math.random,rr=(a,b)=>a+R()*(b-a);
function make(cv){
  const ctx=cv.getContext('2d'),F=document.createElement('canvas'),fx=F.getContext('2d',{willReadFrequently:true});
  // 一颗液滴的浓度：中间满、边缘软
  const dot=document.createElement('canvas');dot.width=dot.height=64;{const d=dot.getContext('2d'),g=d.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.5,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');d.fillStyle=g;d.fillRect(0,0,64,64)}
  let W=0,H=0,S=[],run=0,t0=0,out=null;
  const size=()=>{const r=cv.getBoundingClientRect();W=Math.max(2,Math.round(r.width/2));H=Math.max(2,Math.round(r.height/2));cv.width=F.width=W;cv.height=F.height=H;out=ctx.createImageData(W,H)};
  // 一摊：主体 + 甩出去的细点 + 拉长的溅痕；其中一部分会往下淌
  function blot(x,y,r,at){const o={x,y,r,at,parts:[],drip:null};
    for(let i=0;i<5;i++){const a=rr(0,6.28),l=r*rr(0,.45);o.parts.push([Math.cos(a)*l,Math.sin(a)*l,r*rr(.55,.9),1,0])}
    for(let i=0;i<10+R()*10|0;i++){const a=rr(0,6.28),l=r*rr(1.2,3.2);o.parts.push([Math.cos(a)*l,Math.sin(a)*l,r*rr(.07,.2),1,0])}
    for(let i=0;i<4+R()*4|0;i++){const a=rr(0,6.28),l=r*rr(.9,1.6);o.parts.push([Math.cos(a)*l,Math.sin(a)*l,r*rr(.18,.3),rr(2.2,3.6),a])}/* 溅痕：顺着甩出去的方向拉长 */
    if(R()<.75)o.drip={y:0,v:0,m:r*rr(.42,.6),trail:[],go:rr(.35,1.1),stall:0};return o}
  function hit(){if(!W)size();else{const r=cv.getBoundingClientRect();if(Math.round(r.width/2)!==W||Math.round(r.height/2)!==H)size()}
    const u=Math.min(W,H),n=6+R()*4|0;S=[];for(let i=0;i<n;i++){const big=i<2;S.push(blot(rr(.08,.92)*W,rr(.08,.75)*H,u*(big?rr(.09,.13):rr(.035,.075)),i*.025+rr(0,.04)))}
    for(let i=0;i<26;i++)S.push(Object.assign(blot(rr(0,1)*W,rr(0,.9)*H,u*rr(.008,.02),rr(0,.12)),{drip:null}));/* 零星的小点 */
    t0=performance.now();cv.style.opacity=1;if(!run){run=1;requestAnimationFrame(frame)}}
  let last=0;function frame(now){if(!run)return;const a=(now-t0)/1000,dt=Math.min(.05,(now-(last||now))/1000);last=now;
    // 往下淌：重的先走；走一段会挂住停一下；边走边留痕，越走越轻，轻到一定程度就停住
    for(const o of S){const d=o.drip;if(!d||a<o.at+d.go||d.m<o.r*.16)continue;if(d.stall>0){d.stall-=dt;continue}
      d.v+=(d.m/o.r*120-d.v*1.8)*dt;const dy=d.v*dt;d.y+=dy;if(R()<dt*.9)d.stall=rr(.15,.6);
      const k=d.trail.length?d.y-d.trail[d.trail.length-1][0]:9;if(k>1.2){d.trail.push([d.y,d.m*rr(.3,.42)]);d.m-=dy*.006*o.r/ Math.max(1,o.r*.06)}if(o.y+o.r+d.y>H+20)d.m=0}
    fx.clearRect(0,0,W,H);fx.globalCompositeOperation='lighter';
    for(const o of S){const g=Math.min(1,Math.max(0,(a-o.at)/.07));if(!g)continue;const e=g<1?1-(1-g)**3:1;/* 喷上去的一瞬：从小胀到满 */
      for(const[px,py,pr,st,ang]of o.parts){const s=pr*e*2;if(st===1)fx.drawImage(dot,o.x+px*e-s/2,o.y+py*e-s/2,s,s);else{fx.save();fx.translate(o.x+px*e,o.y+py*e);fx.rotate(ang);fx.drawImage(dot,-s*st/2,-s/2,s*st,s);fx.restore()}}
      const d=o.drip;if(d){const by=o.y+o.r*.55;for(const[ty,tr]of d.trail){const s=tr*2.2;fx.drawImage(dot,o.x-s/2,by+ty-s/2,s,s)}if(d.y>0){const s=d.m*2.3;fx.drawImage(dot,o.x-s/2,by+d.y-s/2,s,s)}}}
    fx.globalCompositeOperation='source-over';
    // 阈值上色：浓度够的才是液体；越靠边越深，越厚越透；浓度往左上升高的地方是反光
    const src=fx.getImageData(0,0,W,H).data,dst=out.data,fade=a<3.6?1:Math.max(0,1-(a-3.6)/2.2);
    for(let y=0,i=0;y<H;y++)for(let x=0;x<W;x++,i+=4){const v=src[i+3];if(v<92){dst[i+3]=0;continue}
      const gx=x>0&&x<W-1?src[i+7]-src[i-1]:0,gy=y>0&&y<H-1?src[i+3+W*4]-src[i+3-W*4]:0,edge=v<120,spec=gx+gy>70;
      if(spec){dst[i]=255;dst[i+1]=222;dst[i+2]=228;dst[i+3]=225*fade}else if(edge){dst[i]=128;dst[i+1]=6;dst[i+2]=30;dst[i+3]=235*fade}else{const k=Math.min(1,(v-120)/135);dst[i]=226-k*30;dst[i+1]=34-k*20;dst[i+2]=66-k*24;dst[i+3]=(205-k*25)*fade}}
    ctx.putImageData(out,0,0);if(fade<=0){run=0;last=0;ctx.clearRect(0,0,W,H);cv.style.opacity=0;return}requestAnimationFrame(frame)}
  function clear(){run=0;last=0;S=[];if(W)ctx.clearRect(0,0,W,H);cv.style.opacity=0}
  return{hit,clear}}
return{make}})();
