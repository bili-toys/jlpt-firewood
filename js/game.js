(()=>{
const $=i=>document.getElementById(i),wait=ms=>new Promise(r=>setTimeout(r,ms)),KEY='firewood_v1',REDUCED=matchMedia('(prefers-reduced-motion:reduce)').matches,LV=['N5','N4','N3'];
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fresh=()=>({lv:'N5',seen:{N5:[],N4:[],N3:[]},total:0,chops:0,snd:true,tips:0});let D=fresh();
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&WORDS[o.lv]){const f=fresh();D={...f,...o,seen:{...f.seen,...o.seen}}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
/* ---------- 声音 ---------- */
let AC=null,fireSnd=0;const audio=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}};
function tone(f,f2,d,type,vol,at=0){if(!D.snd)return;const a=audio();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.003);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02)}
function noise(d,vol,freq,at=0,q=.8){if(!D.snd)return;const a=audio();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.2);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=vol;s.connect(f);f.connect(g);g.connect(a.destination);s.start(a.currentTime+at)}
const SFX={
 // 越粗声音越沉，劈开的瞬间有纤维撕裂的细碎声
 split(k){const v=1.25-k*.42;noise(.045,.95,2500*v);noise(.17,.62,850*v);tone(185*v,64*v,.2+k*.05,'sine',.55);tone(860*v,620*v,.11,'triangle',.17);for(let i=0;i<4+k*3;i++)noise(.018,.34,(2900+Math.random()*1700)*v,.025+i*.02)},
 stuck(k){const v=1.2-k*.35;tone(135*v,68*v,.18,'sine',.5);noise(.08,.5,480*v);for(let i=0;i<3;i++)noise(.03,.16,1500+Math.random()*600,.07+i*.05)},
 swing(){noise(.11,.11,1100,0,1.6)},land(k=.6){tone(175-k*55,78,.13,'sine',.24+k*.16);noise(.07,.2,680-k*160)},fall(a){const v=1.35-Math.min(.6,a)*.7;tone(330*v,210*v,.08,'triangle',.15);tone(120*v,70,.1,'sine',.16);noise(.06,.17,620*v)},
 knock(){tone(430+Math.random()*160,330,.07,'triangle',.13);noise(.04,.18,1300)},miss(){noise(.05,.07,600)},board(){tone(392,392,.5,'sine',.05);tone(587,587,.7,'sine',.045,.09)},
 fire(){[294,370,440,587].forEach((f,i)=>tone(f,f,1.1,'sine',.06,i*.16));noise(.9,.22,500)},crackle(){noise(.02+Math.random()*.03,.1+Math.random()*.2,1800+Math.random()*2500)}};
let voice=null;const findV=()=>{try{voice=speechSynthesis.getVoices().find(v=>/^ja([-_]|$)/i.test(v.lang))||null}catch(e){}};try{findV();speechSynthesis.addEventListener('voiceschanged',findV)}catch(e){}
function speak(w,vol=1){if(!D.snd)return;try{const u=new SpeechSynthesisUtterance(w[1]);u.lang='ja-JP';u.rate=.88;u.volume=vol;if(voice)u.voice=voice;if(w!==speak.w)speechSynthesis.cancel();speak.w=w;/* 同一个词连着劈就排队读完，换词才打断 */speechSynthesis.speak(u)}catch(e){}}
const sndIcon=()=>{$('snd').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9.500h3.500L12 6v12l-4.500-3.500H4z"/><path d="'+(D.snd?'M15.500 9.500a3.500 3.500 0 0 1 0 5M18 7a7 7 0 0 1 0 10':'m16 9.500 5 5m0-5-5 5')+'"/></svg>'};
/* ---------- 一捆 ---------- */
let G=null;// {q 待劈, w 当前, st:'busy'|'log'|'swing'|'show'|'end', done:[w], chops, want:排队的一斧}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
// 新手提示只用手势图标：点一下、左右拖
const HAND={tap:'<svg viewBox="0 0 24 24" role="img" aria-label="点木头劈开"><path d="M9 11V5.500a1.800 1.800 0 0 1 3.600 0V11l4.600 1c1.500.400 2.300 1.500 2 3l-1 5.500H10.500L6 15.500c-1-1.400.500-2.800 1.800-1.900L9 14.500zM5.500 5.500a5.300 5.300 0 0 1 10.600 0"/></svg>',turn:'<svg viewBox="0 0 24 24" role="img" aria-label="左右拖动转方向"><path d="M3 12h18M7 7.500 2.500 12 7 16.500M17 7.500l4.500 4.500-4.500 4.500"/></svg>'};
function hint(s){$('hint').innerHTML=s||'';$('hint').className=s?'':'off'}
function prog(){$('prog').innerHTML=Array.from({length:G.size},(_,i)=>'<i class="'+(i<G.done.length?'on':i===G.done.length?'now':'')+'"></i>').join('');$('prog').setAttribute('aria-label','已劈 '+G.done.length+' / '+G.size)}
async function next(){const run=G;G.st='busy';G.want=null;Yard.gather();if(!G.q.length)return finish();G.w=G.q.shift();const k=Rules.log(G.w[0].length);G.n=0;$('say').textContent='';setTimeout(()=>G===run&&SFX.land(k.r),340);await Yard.log(G.w[0],k);if(G!==run)return;G.st='log';
  hint(D.tips<1?HAND.tap:D.tips<2?HAND.turn:'');flush()}
// 动画还没完时点的那一下先记着，轮到了马上补上
function flush(){const c=G&&G.want;if(c&&G.st==='log'){G.want=null;if(performance.now()-c.t<700)chop(c.x,c.y)}}
async function chop(x,y){if(!G)return;if(G.st==='show')return G.skip&&G.skip();if(G.st==='swing'||G.st==='busy'){G.want={x,y,t:performance.now()};return}if(G.st!=='log')return;const run=G,w=G.w;G.st='swing';SFX.swing();
  const o=await Yard.chop(x,y,({through,thick})=>{if(G!==run)return;G.chops++;G.n++;D.chops++;speak(w);through?SFX.split(Math.min(1,thick/1.5)):SFX.stuck(Math.min(1,thick/1.5));buzz(through?22:[12,30,12])});
  if(G!==run)return;if(o.miss){SFX.miss();G.st='log';return}
  if(D.tips>=2||G.n>1)hint('');
  if(o.left){G.st='log';flush();return}
  // 墩子空了：词和意思立在墩子上
  G.want=null;hint('');if(!D.seen[run.lv].includes(w[0]))D.seen[run.lv].push(w[0]);D.total++;D.tips++;G.done.push(w);save();prog();Yard.dusk(G.done.length/G.size*.8);await wait(140);if(G!==run)return;SFX.board();$('say').textContent=w[0]+' '+w[1]+' '+w[2];G.st='show';const from=performance.now();
  await Promise.all([Yard.board(w[0],w[1],w[2]),new Promise(r=>{const id=setTimeout(r,2500);G.skip=()=>{if(performance.now()-from>900){clearTimeout(id);r()}}})]);if(G!==run)return;G.skip=null;next()}
async function finish(){const run=G;G.st='end';Platform.prepare().then(()=>G===run&&support());hint('');Yard.dusk(1);await wait(800);if(G!==run)return;Yard.pose('fire',2.1);await wait(900);if(G!==run)return;Yard.fire(true);SFX.fire();await wait(1500);if(G!==run)return;const L=G.done;
  $('end').firstElementChild.innerHTML='<div class="list">'+L.map((d,i)=>'<button class="row" data-i="'+i+'"><b lang="ja">'+esc(d[0])+'</b><span lang="ja">'+(d[0]===d[1]?'':esc(d[1]))+'</span><small>'+esc(d[2])+'</small></button>').join('')+'</div><div id="sup"></div><button class="big again" id="more">再劈一捆</button>';
  $('end').querySelectorAll('.row').forEach(b=>b.onclick=()=>{speak.w=null;speak(L[b.dataset.i])});$('more').onclick=begin;support();$('end').classList.remove('off')}
/* 品牌引导：分享 / 关注 / 充电。不挡“再劈一捆”，也不拿它换东西 */
const ICON={share:'<path d="M14 5.500 20.500 11 14 16.500v-3.600c-5 0-8 1.600-10.500 5C4 12.500 7.500 9 14 8.900z"/>',follow:'<path d="M12 20S4 15.200 4 9.600A4.300 4.300 0 0 1 12 7.400a4.300 4.300 0 0 1 8 2.200C20 15.200 12 20 12 20z"/>',charge:'<path d="M13.500 3 5.500 13.500H11L10 21l8.500-11H13z"/>'};
const by=()=>{const a=Platform.author();return(a&&a.face?'<img alt="" referrerpolicy="no-referrer" src="'+esc(a.face)+'">':'')+(a&&a.name?'<b>'+esc(a.name)+'</b>':'')+'<span>JLPT 单词小玩具</span>'};
function support(){$('by').innerHTML=by();const el=$('sup');if(!el)return;const a=Platform.author(),B=[['share','分享'],['follow','关注']];if(!a||a.charge)B.push(['charge','充电']);
  el.innerHTML='<div class="by">'+by()+'</div><div class="acts">'+B.map(([k,n])=>'<button data-k="'+k+'"><svg viewBox="0 0 24 24">'+ICON[k]+'</svg><b>'+n+'</b></button>').join('')+'</div>';
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='share')return card();Platform[k]().then(s=>s&&toast(s))})}
// 分享图：发图片或发链接
let pic=null;function card(){if(!G||G.st!=='end')return;const a=Platform.author();pic=Poster.draw({words:G.done,photo:Yard.photo(),qr:Platform.qr(),author:a&&a.name});$('pic').src=pic.toDataURL('image/jpeg',.9);$('sendurl').textContent=Platform.inApp()?'发链接':'复制链接';$('sendpic').textContent=Platform.inApp()?'发图片':'保存图片';$('card').classList.remove('off')}
const shut=()=>$('card').classList.add('off');$('shut').onclick=shut;$('card').onclick=e=>{if(e.target===$('card'))shut()};
$('sendpic').onclick=()=>pic&&Platform.sharePicture(pic).then(s=>s&&toast(s));$('sendurl').onclick=()=>G&&Platform.shareLink('《一柴一会》JLPT 单词小玩具').then(s=>s&&toast(s))
let tt=0;function toast(s){$('toast').textContent=s;$('toast').className='on';clearTimeout(tt);tt=setTimeout(()=>$('toast').className='',2600)}
async function begin(){const b=Rules.bundle(WORDS[D.lv],D.seen[D.lv]);G={lv:D.lv,q:b,size:b.length,done:[],chops:0,st:'busy',want:null};const run=G;$('end').classList.add('off');$('title').classList.add('off');$('hud').style.visibility='';hint('');Yard.reset();Yard.dusk(0);prog();await Yard.pose('work',1.2);if(G===run)next()}
function title(){G=null;P=null;shut();Yard.aim();try{speechSynthesis.cancel()}catch(e){}$('end').classList.add('off');hint('');$('hud').style.visibility='hidden';Yard.reset();Yard.dusk(0);Yard.pose('title',1.1);$('title').classList.remove('off');lvs()}
function lvs(){$('lvs').innerHTML=LV.map(l=>'<button data-l="'+l+'" class="'+(l===D.lv?'on':'')+'" aria-pressed="'+(l===D.lv)+'">'+l+'</button>').join('');[...$('lvs').children].forEach(b=>b.onclick=()=>{D.lv=b.dataset.l;save();lvs()})}
/* ---------- 输入：左右拖动转，点一下劈。手指按下先显示落斧线 ---------- */
let P=null;const cv=$('cv'),can=()=>G&&(G.st==='log'||G.st==='swing');
cv.addEventListener('pointerdown',e=>{if(!G||P)return;P={id:e.pointerId,x:e.clientX,y:e.clientY,lx:e.clientX,lt:e.timeStamp,v:0,mv:false};Yard.fling(0);if(G.st==='log')Yard.aim(e.clientX,e.clientY);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!P){if(e.pointerType==='mouse')Yard.aim(...(G&&G.st==='log'?[e.clientX,e.clientY]:[]));return}if(e.pointerId!==P.id||!G)return;if(!P.mv&&Math.hypot(e.clientX-P.x,e.clientY-P.y)>10){P.mv=true;P.lx=e.clientX;P.lt=e.timeStamp;Yard.aim()}
  if(P.mv&&G.st==='log'){const a=(e.clientX-P.lx)*.0105,dt=Math.max(4,e.timeStamp-P.lt)/1000;Yard.spin(a);P.v=P.v*.6+a/dt*.4;P.lx=e.clientX;P.lt=e.timeStamp}});
const endP=e=>{if(!P||e.pointerId!==P.id)return;const p=P;P=null;Yard.aim();if(p.mv){if(can()&&e.timeStamp-p.lt<70)Yard.fling(p.v)}else if(e.type==='pointerup')chop(p.x,p.y)};cv.addEventListener('pointerup',endP);cv.addEventListener('pointercancel',endP);cv.addEventListener('pointerleave',()=>{if(!P)Yard.aim()});
addEventListener('woodland',e=>{if(G)SFX.fall(e.detail)});addEventListener('woodstack',()=>{if(G)SFX.knock()});
$('go').onclick=()=>{audio();speak(['','あ'],0);begin()};$('home').onclick=title;$('snd').onclick=()=>{D.snd=!D.snd;sndIcon();save();if(!D.snd)try{speechSynthesis.cancel()}catch(e){}};
addEventListener('keydown',e=>{if(!G||e.target.closest&&e.target.closest('button'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(G.st==='log')Yard.spin(e.key==='ArrowLeft'?-.12:.12)}else if(e.key===' '&&!e.repeat){e.preventDefault();chop()}});
setInterval(()=>{if(G&&G.st==='end'&&!document.hidden&&Math.random()<.5)SFX.crackle()},170);
const fail=s=>{$('fail').firstElementChild.innerHTML=s;$('fail').classList.remove('off')};addEventListener('yardlost',()=>fail('画面中断了'));
sndIcon();lvs();support();Platform.prepare().then(support);$('hud').style.visibility='hidden';requestAnimationFrame(()=>setTimeout(()=>{try{Yard.init(cv,REDUCED)}catch(e){console.error(e);fail('这台设备打不开，换个浏览器试试');return}new ResizeObserver(Yard.resize).observe(cv);$('go').disabled=false},30));
if(/[?&]debug\b/.test(location.search))window.__t={get G(){return G},D};
})();
