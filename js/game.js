(()=>{
const $=i=>document.getElementById(i),wait=ms=>new Promise(r=>setTimeout(r,ms)),KEY='firewood_v1',REDUCED=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const fresh=()=>({seen:{N5:[],N4:[],N3:[]},rec:{N5:{},N4:{},N3:{}},run:0,total:0,stackCount:null,chops:0,snd:true,tips:0,wk:[0,0],onboard:false});let D=fresh();
try{const o=JSON.parse(localStorage.getItem(KEY));if(o&&typeof o==='object'){const f=fresh();D={...f,...o,seen:{...f.seen},rec:{...f.rec}};if(!(D.run>=0))D.run=0;if(!(D.total>=0))D.total=0;for(const l in f.rec){const r=o.rec&&o.rec[l];if(r&&typeof r==='object')for(const k in r)if(Array.isArray(r[k])&&r[k][0]>0&&r[k][1]>=0)D.rec[l][k]=r[k]}for(const l in f.seen)if(o.seen&&Array.isArray(o.seen[l]))D.seen[l]=o.seen[l]}}catch(e){}
// 柴堆里有几块劈柴。旧存档没有这一项，按每根 5 块折算
if(!Number.isInteger(D.stackCount)||D.stackCount<0)D.stackCount=D.total*5;D.stackCount=Math.min(Yard.CAP,D.stackCount);
// 本周劈了几根：[北京时间第几周, 根数]
if(!(Array.isArray(D.wk)&&D.wk[0]>=0&&D.wk[1]>=0))D.wk=[0,0];const thisWeek=()=>D.wk[0]===Rules.week(Date.now())?D.wk[1]:0;
// 本地计数不能小于 B站 上的成绩，否则报上去的数比平台已有的小，榜上就一直不涨
function catchUp(all,wk){let ch=false;if(all!=null&&all>D.total){D.total=all;ch=true}if(wk!=null&&wk>thisWeek()){D.wk=[Rules.week(Date.now()),wk];ch=true}if(ch)save();return ch}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(D))}catch(e){}};
/* ---------- 声音 ---------- */
let AC=null,fireSnd=0;const audio=()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();return AC}catch(e){return null}};
// 总线：压缩器兜住峰值，再加一点院子里的回声。朗读不走这里，不受影响
let BUS=null,WET=null;function bus(a){if(BUS)return BUS;const c=a.createDynamicsCompressor(),o=a.createGain();c.threshold.value=-14;c.ratio.value=5;c.attack.value=.002;c.release.value=.12;o.gain.value=.9;c.connect(o);o.connect(a.destination);BUS=c;
  const n=a.sampleRate*.55|0,b=a.createBuffer(2,n,a.sampleRate);for(let k=0;k<2;k++){const d=b.getChannelData(k);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,3.5)*(i<a.sampleRate*.012?0:1)}const v=a.createConvolver(),f=a.createBiquadFilter(),g=a.createGain();v.buffer=b;f.type='lowpass';f.frequency.value=2400;g.gain.value=.2;WET=a.createGain();WET.connect(v);v.connect(f);f.connect(g);g.connect(c);return BUS}
const out=(a,g,wet)=>{g.connect(bus(a));if(wet)g.connect(WET)};
function tone(f,f2,d,type,vol,at=0,wet=false){if(!D.snd)return;const a=audio();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,f2),t+d);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(vol,t+.002);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);out(a,g,wet);o.start(t);o.stop(t+d+.02)}
function noise(d,vol,freq,at=0,q=.8,wet=false){if(!D.snd)return;const a=audio();if(!a)return;const n=a.sampleRate*d|0,b=a.createBuffer(1,n,a.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.2);const s=a.createBufferSource(),f=a.createBiquadFilter(),g=a.createGain();s.buffer=b;f.type='bandpass';f.frequency.value=freq;f.Q.value=q;g.gain.value=vol;s.connect(f);f.connect(g);out(a,g,wet);s.start(a.currentTime+at)}
// 木头被敲响的余音：几个不成整数倍的泛音，越粗越低
const ring=(f,vol,d)=>[1,2.57,4.23,6.1].forEach((m,i)=>tone(f*m*(1+(Math.random()-.5)*.03),f*m*.97,d/(1+i*.7),'sine',vol/(1+i*1.1),0,true));
const SFX={
 // 斧刃吃进去的脆响 + 木头的余音 + 沉下去的一声 + 纤维撕裂；最后一斧更沉更开
 split(k,last){const v=(1.28-k*.42)*(.95+Math.random()*.1);noise(.012,1,5200*v);noise(.05,.95,2300*v,0,.7,true);noise(.14,.55,800*v,.004);ring(310*v,.3,.16+k*.06);tone(150*v,46,.17+k*.07+(last?.08:0),'sine',last?.8:.6);for(let i=0;i<4+k*4+(last?3:0);i++)noise(.016,.3*(1-i*.06),(2600+Math.random()*2200)*v,.028+i*.017+Math.random()*.008);if(last)for(let i=0;i<5;i++)noise(.02,.1,1800+Math.random()*1600,.22+i*.05+Math.random()*.04)},
 stuck(k){const v=1.15-k*.35;noise(.01,.7,3600*v);tone(128*v,58,.2,'sine',.65,0,true);ring(205*v,.2,.1);noise(.08,.5,460*v);for(let i=0;i<4;i++)noise(.026,.2,1300+Math.random()*900,.06+i*.045)},
 swing(){noise(.16,.16,900,0,1.2);noise(.08,.12,2100,.08,1.4)},land(k=.6){tone(170-k*60,62,.15,'sine',.3+k*.2,0,true);ring(240-k*70,.1,.1);noise(.07,.22,680-k*160)},fall(a){const v=1.35-Math.min(.6,a)*.7;ring(250*v,.14,.1);tone(120*v,62,.11,'sine',.22);noise(.06,.2,620*v);noise(.04,.1,900*v,.17)},
 knock(){ring(380+Math.random()*140,.12,.07);noise(.04,.16,1300)},miss(){noise(.05,.07,600)},board(){tone(392,392,.5,'sine',.05,0,true);tone(587,587,.7,'sine',.045,.09,true)},
 // 锤西瓜：闷响 + 湿的爆开 + 汁水溅落的噼啪 + 几声滴答
 smash(){tone(92,38,.32,'sine',.95);noise(.05,.9,1400,0,.6);noise(.32,.7,520,0,.5,true);for(let i=0;i<14;i++)noise(.02+Math.random()*.03,.28*(1-i/16),900+Math.random()*2600,.04+i*.022+Math.random()*.02,1.2);for(let i=0;i<6;i++){const at=.35+i*.13+Math.random()*.15,f=700+Math.random()*500;tone(f,f*.55,.07,'sine',.07,at,true)}},
 thud(){tone(130,60,.2,'sine',.55,0,true);noise(.08,.3,420)},
 fire(){[294,370,440,587].forEach((f,i)=>tone(f,f,1.1,'sine',.06,i*.16,true));noise(.9,.22,500)},crackle(){noise(.02+Math.random()*.03,.1+Math.random()*.2,1800+Math.random()*2500)}};
let voice=null;const findV=()=>{try{voice=speechSynthesis.getVoices().find(v=>/^ja([-_]|$)/i.test(v.lang))||null}catch(e){}};try{findV();speechSynthesis.addEventListener('voiceschanged',findV)}catch(e){}
function speak(w,vol=1){if(!D.snd)return;/* 先用预先生成的音频，没下载好再用系统朗读 */if(vol&&Voice.play(w[1])){speak.w=w;try{speechSynthesis.cancel()}catch(e){}return}Voice.stop();/* 两种朗读不叠在一起 */try{const u=new SpeechSynthesisUtterance(w[1]);u.lang='ja-JP';u.rate=.88;u.volume=vol;if(voice)u.voice=voice;if(w!==speak.w)speechSynthesis.cancel();speak.w=w;/* 同一个词连着劈就排队读完，换词才打断 */speechSynthesis.speak(u)}catch(e){}}
const sndIcon=()=>{$('snd').innerHTML='<svg viewBox="0 0 24 24"><path d="M4 9.500h3.500L12 6v12l-4.500-3.500H4z"/><path d="'+(D.snd?'M15.500 9.500a3.500 3.500 0 0 1 0 5M18 7a7 7 0 0 1 0 10':'m16 9.500 5 5m0-5-5 5')+'"/></svg>'};
/* ---------- 一捆 ---------- */
let G=null;// {q 待劈, w 当前, st:'tidy'|'busy'|'set'|'log'|'swing'|'show'|'end', done:[w], chops, want:排队的一斧}
const buzz=n=>{try{navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
// 新手提示只用手势图标：点一下、左右拖
const HAND={tap:'<svg viewBox="0 0 24 24" role="img" aria-label="点木头劈开"><path d="M9 11V5.500a1.800 1.800 0 0 1 3.600 0V11l4.600 1c1.500.400 2.300 1.500 2 3l-1 5.500H10.500L6 15.500c-1-1.400.500-2.800 1.800-1.900L9 14.500zM5.500 5.500a5.300 5.300 0 0 1 10.600 0"/></svg>',turn:'<svg viewBox="0 0 24 24" role="img" aria-label="左右拖动转方向"><path d="M3 12h18M7 7.500 2.500 12 7 16.500M17 7.500l4.500 4.500-4.500 4.500"/></svg>'};
function hint(s){$('hint').innerHTML=s||'';$('hint').className=s?'':'off'}
// 第一斧砍中就给出读音和意思，后面几遍朗读都知道在说什么；词板立起来时收走
function gloss(w){const g=$('gloss');if(w)g.innerHTML=(w[0]===w[1]?'':'<b lang="ja">'+esc(w[1])+'</b>')+'<span>'+esc(w[2])+'</span>';g.className=w?'':'off'}
function prog(){$('prog').innerHTML=Array.from({length:G.size},(_,i)=>'<i class="'+(i<G.done.length?'on':i===G.done.length?'now':'')+'"></i>').join('');$('prog').setAttribute('aria-label','已劈 '+G.done.length+' / '+G.size)}
// 先把旧柴收完，再上新柴：两个动作不重叠，才不会像劈完的柴又活过来
async function next(){const run=G,first=!G.done.length;G.st='tidy';G.want=null;await Yard.gather();if(G!==run)return;if(!G.q.length)return finish();if(!first){await wait(60);if(G!==run)return}G.st='busy';G.w=G.q.shift();G.n=0;$('say').textContent='';if(G.w.fruit)await Yard.melon(()=>G===run&&SFX.thud());else{const k=Rules.log(G.w[0].length,G.w.lv);await Yard.log(G.w[0],k,()=>G===run&&SFX.land(k.r))}if(G!==run)return;G.st='set';await wait(50);/* 下落时点的不算，免得连点时一落地就挨劈；落地后点的先记着，站稳了补上 */if(G!==run)return;G.st='log';
  hint(G.w.fruit||D.tips<1?HAND.tap:D.tips<2?HAND.turn:'');flush()}
// 动画还没完时点的那一下先记着，轮到了马上补上
function flush(){const c=G&&G.want;if(c&&G.st==='log'){G.want=null;if(performance.now()-c.t<700)chop(c.x,c.y)}}
async function chop(x,y){if(!G)return;if(G.st==='show')return G.skip&&G.skip();if(G.st==='swing'||G.st==='set'){G.want={x,y,t:performance.now()};return}if(G.st!=='log')return;if(G.w.fruit)return melon();const run=G,w=G.w;G.st='swing';SFX.swing();
  const o=await Yard.chop(x,y,({through,thick,last})=>{if(G!==run)return;G.chops++;if(!G.n++){G.at=performance.now();gloss(w)}D.chops++;speak(w);through?SFX.split(Math.min(1,thick/1.5),last):SFX.stuck(Math.min(1,thick/1.5));buzz(last?[34,24,14]:through?18+thick*8|0:[14,26,10])});
  if(G!==run)return;if(o.miss){SFX.miss();G.st='log';return}
  if(D.tips>=2||G.n>1)hint('');
  if(o.left){G.st='log';flush();return}
  // 墩子空了：词和意思立在墩子上
  G.want=null;hint('');if(!D.seen[w.lv].includes(w[0]))D.seen[w.lv].push(w[0]),D.rec[w.lv][w[0]]=[1,run.no];else{const r=D.rec[w.lv][w[0]];D.rec[w.lv][w[0]]=[(r?r[0]:1)+1,run.no]}D.run=run.no;D.total++;D.wk=[Rules.week(Date.now()),thisWeek()+1];D.stackCount=Math.min(Yard.CAP,D.stackCount+Yard.stats().fallen);D.tips++;G.done.push(w);save();prog();Yard.dusk(G.done.length/G.size*.8);await Yard.landed();if(G!==run)return;gloss();SFX.board();$('say').textContent=w[0]+' '+w[1]+' '+w[2];G.st='show';const from=performance.now();
  await Promise.all([Yard.board(w[0],w[1],w[2]),new Promise(r=>{const id=setTimeout(r,Math.max(1600,2900-(from-run.at)))/* 意思早就看见了，词板可以短一些；一两斧就劈完的词仍多停一会儿 */;G.skip=()=>{if(performance.now()-from>900){clearTimeout(id);r()}}})]);if(G!==run)return;G.skip=null;next()}
/* 彩蛋：锤西瓜。不算进这一捆的十根，也不记进存档，只读一遍名字、立一块词板 */
const MELON=Object.assign(['スイカ','スイカ','西瓜'],{fruit:true,lv:''}),EGG=3/* 每三捆有一次 */;
async function melon(){const run=G,w=G.w;G.st='swing';SFX.swing();hint('');
  await Yard.smash(()=>{if(G!==run)return;SFX.smash();speak(w);gloss(w);buzz([45,25,70]);SP&&SP.hit()});if(G!==run)return;
  G.want=null;G.st='show';const from=performance.now();await wait(900);if(G!==run)return;gloss();SFX.board();$('say').textContent=w[0]+' '+w[2];
  await Promise.all([Yard.board(w[0],w[1],w[2]),new Promise(r=>{const id=setTimeout(r,2000);G.skip=()=>{if(performance.now()-from>1100){clearTimeout(id);r()}}})]);if(G!==run)return;G.skip=null;next()}
// 屏幕上的西瓜汁见 splash.js；画布准备好以后才建
let SP=null;
async function finish(){const run=G;G.st='end';SP&&SP.clear();setTimeout(plan,1200)/* 等篝火点起来再下，不跟火光抢 */;if(D.onboard)Platform.submit(D.total,thisWeek());Platform.prepare().then(()=>G===run&&support());hint('');Yard.dusk(1);Yard.pose('fire',2.1);await wait(900);if(G!==run)return;Yard.fire(true);SFX.fire();await wait(1500);if(G!==run)return;const L=G.done;
  $('end').firstElementChild.innerHTML='<div class="list">'+L.map((d,i)=>'<button class="row" data-i="'+i+'"><b lang="ja">'+esc(d[0])+'</b><span lang="ja">'+(d[0]===d[1]?'':esc(d[1]))+'</span><small>'+esc(d[2])+'</small></button>').join('')+'</div><div id="sup"></div><button class="big again" id="more">再劈一捆</button><p class="credit">朗读 VOICEVOX:東北ずん子</p>';
  $('end').querySelectorAll('.row').forEach(b=>b.onclick=()=>{speak.w=null;speak(L[b.dataset.i])});$('more').onclick=begin;support();$('end').classList.remove('off')}
/* 品牌引导：分享 / 关注 / 充电。不挡“再劈一捆”，也不拿它换东西 */
const ICON={share:'<path d="M14 5.500 20.500 11 14 16.500v-3.600c-5 0-8 1.600-10.500 5C4 12.500 7.500 9 14 8.900z"/>',follow:'<path d="M12 20S4 15.200 4 9.600A4.300 4.300 0 0 1 12 7.400a4.300 4.300 0 0 1 8 2.200C20 15.200 12 20 12 20z"/>',charge:'<path d="M13.500 3 5.500 13.500H11L10 21l8.500-11H13z"/>',rank:'<path d="M4 20h16M6.500 20v-6h3.500v6M10 20V9h4v11M14 20v-8h3.500v8"/>'};
const by=()=>{const a=Platform.author();return'<img alt="" referrerpolicy="no-referrer" src="'+esc(a&&a.face?a.face:'avatar.jpg')+'"><b>'+esc(a&&a.name?a.name:'日常生活tv')+'</b><span>Enjoy JLPT</span>'};
function support(){$('by').innerHTML=by();$('trank').hidden=!Platform.ranks();const el=$('sup');if(!el)return;const a=Platform.author(),B=[['share','分享'],['follow','关注']];if(!a||a.charge)B.push(['charge','充电']);if(Platform.ranks())B.push(['rank','排行']);
  el.innerHTML='<div class="by">'+by()+'</div><div class="acts">'+B.map(([k,n])=>'<button data-k="'+k+'"><svg viewBox="0 0 24 24">'+ICON[k]+'</svg><b>'+n+'</b></button>').join('')+'</div>';
  el.querySelectorAll('button').forEach(b=>b.onclick=()=>{const k=b.dataset.k;if(k==='share')return card();if(k==='rank')return board();Platform[k]().then(s=>s&&toast(s))})}
// 分享图：发图片或发链接
let pic=null,faceImg=null;{const i=new Image();i.onload=()=>faceImg=i;i.src='avatar.jpg'}function card(){if(!G||G.st!=='end')return;const a=Platform.author();pic=Poster.draw({words:G.done,photo:Yard.photo(),qr:Platform.qr(),author:a&&a.name,face:faceImg});$('pic').src=pic.toDataURL('image/jpeg',.9);$('sendurl').textContent=Platform.inApp()?'发链接':'复制链接';$('sendpic').textContent=Platform.inApp()?'发图片':'保存图片';$('card').classList.remove('off')}
const shut=()=>$('card').classList.add('off');$('shut').onclick=shut;$('card').onclick=e=>{if(e.target===$('card'))shut()};
$('sendpic').onclick=()=>pic&&Platform.sharePicture(pic).then(s=>s&&toast(s));$('sendurl').onclick=()=>G&&Platform.shareLink('《我在B站劈柴》Enjoy JLPT').then(s=>s&&toast(s))
/* 排行榜：本周 / 累计。第一次点时才上报（平台会弹资料确认），之后每捆劈完自动报 */
const CROWN='<svg class="cr" viewBox="0 0 24 14" aria-hidden="true"><path d="M2 13 1 3l6 4.500L12 0l5 7.500L23 3l-1 10z"/></svg>';let tab=2;async function board(t){if(t)tab=t;const box=$('rank');box.classList.remove('off');const list=box.querySelector('.rl');
  box.querySelectorAll('[data-t]').forEach(b=>b.classList.toggle('on',+b.dataset.t===tab));list.innerHTML='<p class="rm">…</p>';
  if(!D.onboard&&G&&G.st==='end'){const[a,w]=await Platform.mine();catchUp(a,w);if(await Platform.submit(D.total,thisWeek())){D.onboard=true;save()}}
  const now=tab,r=await Platform.rank(now,now===2?'week':'all');if(now!==tab)return;if(r&&r.me)catchUp(now===1?r.me.score:null,now===2?r.me.score:null);
  if(!r){list.innerHTML='<p class="rm">榜单暂时打不开</p>';box.querySelector('.me').innerHTML='';return}
  list.innerHTML=r.list.length?r.list.map(x=>'<div class="rr'+(x.rank<4?' top r'+x.rank:'')+'"><i>'+(+x.rank||'')+'</i><span class="fa">'+(x.rank<4?CROWN:'')+(/^(https?:)?\/\//.test(x.avatar||'')?'<img alt="" referrerpolicy="no-referrer" src="'+esc(x.avatar)+'">':'<span class="av"></span>')+'</span>'+'<b>'+esc(x.nickname||'')+'</b><em>'+(+x.score|0)+' 根</em></div>').join(''):'<p class="rm">还没有人上榜</p>';
  const mine=now===2?thisWeek():D.total;box.querySelector('.me').innerHTML=(r.me?'第 '+r.me.rank+' 名':D.onboard?'未上榜':'登录后上榜')+'<b>'+mine+' 根</b>'+(r.total?'<small>'+r.total+' 人在劈</small>':'')}
$('rank').onclick=e=>{const t=e.target.closest('[data-t]');if(t)return board(+t.dataset.t);if(e.target===$('rank')||e.target.closest('#rshut'))$('rank').classList.add('off')};
let tt=0;function toast(s){$('toast').textContent=s;$('toast').className='on';clearTimeout(tt);tt=setTimeout(()=>$('toast').className='',2600)}
// 从结尾重开：熄火 → 一闪而过的暗场里换回木墩 → 亮起来
const veil=v=>$('veil').style.opacity=v;
/* 下一捆提前选好：首页时选第一捆，篝火时选下一捆，读音趁这段时间先下载。选词只看存档，劈完之前存档不会再变 */
let NEXT=null;const eggOK=()=>typeof Fruit!=='undefined'/* 顶层 const 不挂在 window 上 */;
function plan(){const no=D.run+1,b=Rules.bundle(WORDS,D.seen,D.rec,no);if(eggOK()&&(no%EGG===0||/[?&]melon\b/.test(location.search)))b.splice(3+Math.random()*5|0,0,MELON);NEXT={no,b};Voice.prefetch(b.map(w=>w[1]),!!AC);return NEXT}
async function begin(){if(G&&G.st!=='end')return;/* 按钮淡出时又点了一下：已经开始了，不重来 */const ended=!!G&&G.st==='end';SP&&SP.clear();const b=NEXT&&NEXT.no===D.run+1?NEXT.b:plan().b;NEXT=null;Voice.prefetch(b.map(w=>w[1]));G={no:D.run+1,q:b,size:b.filter(w=>!w.fruit).length,done:[],chops:0,st:'busy',want:null};const run=G;$('end').classList.add('off');$('title').classList.add('off');$('hud').style.visibility='';hint('');prog();if(ended){Yard.douse();await Yard.anim(.14,veil,'lin',.12);if(G!==run)return}Yard.reset();Yard.stock(D.stackCount);Yard.dusk(0);if(ended)Yard.anim(.18,q=>veil(1-q),'out');await Yard.pose('work',ended?.94:1.2);if(G===run)next()}
function title(){SP&&SP.clear();Voice.stop();NEXT=null;G=null;veil(0);gloss();P=null;shut();$('rank').classList.add('off');Yard.aim();try{speechSynthesis.cancel()}catch(e){}$('end').classList.add('off');hint('');$('hud').style.visibility='hidden';Yard.reset();Yard.stock(D.stackCount);Yard.dusk(0);Yard.pose('title',1.1);$('title').classList.remove('off')}
/* ---------- 输入：左右拖动转，点一下劈。手指按下先显示落斧线 ---------- */
let P=null;// 按下时就认准是哪根柴：新柴还在往下落时按住的，落地后松手不算
const ready=()=>G&&(G.st==='log'||G.st==='set'),mine=()=>ready()||G&&G.st==='swing'?G.w:null;const cv=$('cv'),can=()=>G&&(G.st==='log'||G.st==='swing');
cv.addEventListener('pointerdown',e=>{if(!G||P)return;P={id:e.pointerId,x:e.clientX,y:e.clientY,ax:e.clientX,ay:e.clientY,lx:e.clientX,lt:e.timeStamp,v:0,mv:false,off:false,w:mine()};Yard.fling(0);if(ready())Yard.aim(e.clientX,e.clientY);try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',e=>{if(!P){if(e.pointerType==='mouse')Yard.aim(...(G&&G.st==='log'?[e.clientX,e.clientY]:[]));return}if(e.pointerId!==P.id||!G)return;const dx=Math.abs(e.clientX-P.x),dy=Math.abs(e.clientY-P.y);if(!P.mv&&dx>12&&dx>dy*1.3){P.mv=true;P.lx=e.clientX;P.lt=e.timeStamp;Yard.aim()}
  // 竖着滑走就是不想劈了；小幅挪动则让落斧线跟着手指，松手就劈在线上
  if(!P.mv&&!P.off&&P.w&&P.w===G.w){if(dy>18){P.off=true;Yard.aim()}else if(!ready()||Yard.aim(e.clientX,e.clientY)){P.ax=e.clientX;P.ay=e.clientY}else Yard.aim(P.ax,P.ay)}
  if(P.mv&&G.st==='log'){const a=(e.clientX-P.lx)*.009,dt=Math.max(4,e.timeStamp-P.lt)/1000;Yard.spin(a);P.v=P.v*.6+a/dt*.4;P.lx=e.clientX;P.lt=e.timeStamp}});
const endP=e=>{if(!P||e.pointerId!==P.id)return;const p=P;P=null;Yard.aim();if(p.mv){if(can()&&e.timeStamp-p.lt<70)Yard.fling(p.v)}else if(e.type==='pointerup'&&!p.off&&G&&(G.st==='show'||p.w&&p.w===G.w))chop(p.ax,p.ay)};cv.addEventListener('pointerup',endP);cv.addEventListener('pointercancel',endP);cv.addEventListener('pointerleave',()=>{if(!P)Yard.aim()});
addEventListener('woodland',e=>{if(G)SFX.fall(e.detail)});addEventListener('woodstack',()=>{if(G)SFX.knock()});
$('trank').onclick=()=>board();$('go').onclick=()=>{audio();speak(['','あ'],0);begin()};$('home').onclick=title;$('snd').onclick=()=>{D.snd=!D.snd;sndIcon();save();if(!D.snd)Voice.stop();if(!D.snd)try{speechSynthesis.cancel()}catch(e){}};
addEventListener('keydown',e=>{if(!G||e.target.closest&&e.target.closest('button'))return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(G.st==='log')Yard.spin(e.key==='ArrowLeft'?-.12:.12)}else if(e.key===' '&&!e.repeat){e.preventDefault();chop()}});
setInterval(()=>{if(G&&G.st==='end'&&!document.hidden&&Math.random()<.5)SFX.crackle()},170);
const fail=s=>{$('fail').firstElementChild.innerHTML=s;$('fail').classList.remove('off')};addEventListener('yardlost',()=>fail('画面中断了'));
Voice.init(audio);sndIcon();support();Platform.prepare().then(()=>{support();if(D.onboard)Platform.mine().then(([a,w])=>catchUp(a,w))});$('hud').style.visibility='hidden';requestAnimationFrame(()=>setTimeout(()=>{try{Yard.init(cv,REDUCED);Yard.stock(D.stackCount);}catch(e){console.error(e);$('loading').classList.add('off');fail('这台设备打不开，换个浏览器试试');return}new ResizeObserver(Yard.resize).observe(cv);$('go').disabled=false;$('loading').classList.add('off');idle()},30));
/* 首屏用不到的：西瓜彩蛋的两个脚本、第一捆的读音。按钮能点以后再取 */
function idle(){plan();const add=src=>new Promise(r=>{const e=document.createElement('script');e.src=src;e.onload=e.onerror=r;document.body.appendChild(e)});
  setTimeout(()=>Promise.all([add('js/fruit.js'),add('js/splash.js')]).then(()=>{try{SP=typeof Splash!=='undefined'&&Splash.make($('splat'))}catch(e){/* 没有 WebGL2 就不要屏幕汁水 */}if(NEXT&&!NEXT.b.some(w=>w.fruit)&&(NEXT.no%EGG===0||/[?&]melon\b/.test(location.search)))NEXT.b.splice(3+Math.random()*5|0,0,MELON)/* 选词时西瓜代码还没到：补插进去，词不变、已下载的读音照用 */}),600)}
// 官方脚本异步加载：到了再问平台能力
{const e=$('toysdk');if(e&&!window.toy)e.addEventListener('load',()=>Platform.prepare().then(()=>{support();if(D.onboard)Platform.mine().then(([a,w])=>catchUp(a,w))}))}
if(/[?&]debug\b/.test(location.search))window.__t={get G(){return G},D};
})();
