/* 朗读：每个读音一个预先生成的音频（VOICEVOX:東北ずん子，见 tools/voice.py），放在 voice/ 下。
   每捆开始时只下载这一捆的十来个词；没下载好、下载失败时由调用方退回系统朗读。
   Voice.init(取 AudioContext 的函数) prefetch(读音[]) play(读音) → 是否已经放出声音 stop() */
const Voice=(()=>{
const name=r=>[...r].map(c=>c.codePointAt(0).toString(16)).join('_')+'.mp3';// 与 tools/voice.py 一致
let ctx=null,cur=null,curR=null,queued=false;const buf=new Map()/* 读音 → AudioBuffer 或 Promise */;
function init(getCtx){ctx=getCtx}
function load(r){if(buf.has(r))return buf.get(r);const a=ctx&&ctx();if(!a)return null;
  const p=fetch('voice/'+name(r)).then(x=>{if(!x.ok)throw 0;return x.arrayBuffer()}).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no)))/* 旧 Safari 只认回调写法 */.then(b=>{buf.set(r,b);return b},()=>{buf.delete(r);return null});buf.set(r,p);return p}
// 太多就丢掉最早的，免得越玩越占内存
function prefetch(rs){for(const r of rs)load(r);if(buf.size>120)for(const k of[...buf.keys()].slice(0,buf.size-120))if(!rs.includes(k))buf.delete(k)}
function start(b,r){const a=ctx();const s=a.createBufferSource();s.buffer=b;s.connect(a.destination);s.onended=()=>{if(cur!==s)return;cur=null;if(queued){queued=false;start(b,r)}};cur=s;curR=r;s.start()}
/* 同一个词连着劈：正在读就排一遍，读完再读；换了词就打断 */
function play(r){const b=buf.get(r);if(!(b instanceof AudioBuffer))return false;const a=ctx&&ctx();if(!a||a.state!=='running')return false;
  if(cur&&curR===r){queued=true;return true}stop();start(b,r);return true}
function stop(){queued=false;if(cur){const s=cur;cur=null;try{s.stop()}catch(e){}}}
return{init,prefetch,play,stop,name}})();
if(typeof module!=='undefined')module.exports=Voice;
