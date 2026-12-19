/* 朗读：每个读音一个预先生成的音频（VOICEVOX:東北ずん子，见 tools/voice.py），放在 voice/ 下。
   每捆开始时只下载这一捆的十来个词；没下载好、下载失败时由调用方退回系统朗读。
   Voice.init(取 AudioContext 的函数) prefetch(读音[]) play(读音) → 是否已经放出声音 stop() */
const Voice=(()=>{
const name=r=>[...r].map(c=>c.codePointAt(0).toString(16)).join('_')+'.mp3';// 与 tools/voice.py 一致
let ctx=null,cur=null,curR=null,queued=false;const raw=new Map()/* 读音 → 下载中的 Promise<ArrayBuffer> */,buf=new Map()/* 读音 → AudioBuffer 或解码中的 Promise */;
function init(getCtx){ctx=getCtx;/* iPhone 的网页声音默认跟着静音开关走；原来的系统朗读不受开关影响，这里保持一致 */try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}}
// 下载不需要声音环境：首页时就能先把第一捆下好；有了声音环境（玩家点过一下）再解码
function fetchRaw(r){if(!raw.has(r))raw.set(r,fetch('voice/'+name(r)).then(x=>{if(!x.ok)throw 0;return x.arrayBuffer()}).catch(()=>{raw.delete(r);return null}));return raw.get(r)}
function decode(r){if(buf.has(r))return buf.get(r);const a=ctx&&ctx();if(!a)return null;
  const p=fetchRaw(r).then(b=>b&&new Promise((ok,no)=>a.decodeAudioData(b.slice(0),ok,no)))/* 旧 Safari 只认回调写法 */.then(b=>{if(b)buf.set(r,b);else buf.delete(r);return b},()=>{buf.delete(r);return null});buf.set(r,p);return p}
const load=r=>{fetchRaw(r);return decode(r)};
// 太多就丢掉最早的，免得越玩越占内存
function prefetch(rs,decodeNow=true){for(const r of rs){fetchRaw(r);if(decodeNow)decode(r)}for(const m of[raw,buf])if(m.size>120)for(const k of[...m.keys()].slice(0,m.size-120))if(!rs.includes(k))m.delete(k)}
function start(b,r){const a=ctx();const s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.onended=()=>{if(cur!==s)return;cur=null;if(queued){queued=false;start(b,r)}};cur=s;curR=r;s.start()}
/* 同一个词连着劈：正在读就排一遍，读完再读；换了词就打断 */
function play(r){const b=buf.get(r);if(!(b instanceof AudioBuffer))return false;const a=ctx&&ctx();if(!a||a.state==='closed')return false;/* 切后台回来时还是 suspended，ctx() 已经在 resume，照样排上，恢复后就出声 */
  if(cur&&curR===r){queued=true;return true}stop();start(b,r);return true}
function stop(){queued=false;if(cur){const s=cur;cur=null;try{s.stop()}catch(e){}}}
return{init,prefetch,play,stop,name}})();
if(typeof module!=='undefined')module.exports=Voice;
