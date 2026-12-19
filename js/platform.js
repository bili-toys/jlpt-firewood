/* 平台桥：分享、关注、充电、作者名片、二维码、安全区。游戏只调这里，不直接碰 window.toy。
   接口以官方文档为准：https://www.bilibili.com/toy/publish/sdk
   注意：不在 B站 页面里时，官方脚本的一部分接口不报错、一直不返回，所以凡是要等结果的都限时。 */
const Platform=(()=>{
/* 发布前填：
   mid    作者的 B站 UID，“关注”会跳到这个主页（平台没有一键关注）；留空就只显示文字指引
   slug   发布时用的地址名，复制链接用
   charge 充电面板默认选中的档位，单位是分（600 = 6 元） */
const SITE={mid:'7751104',slug:'jlpt-firewood',charge:600};
let app=false,rk=false,author=null,qr=null,asked=null;const toy=()=>window.toy;
const ask=(f,ms=4000)=>Promise.race([new Promise(r=>r(f())).catch(()=>null),new Promise(r=>setTimeout(r,ms,null))]);
// 提前问好能力、名片和二维码：跳转和充电必须在点击里立刻调用，不能等。每次打开页面只问一遍
function prepare(){const t=toy();if(!t)return Promise.resolve();hook();return asked||(asked=Promise.all([
  ask(()=>t.isSupport('share')).then(v=>{app=!!v}),
  ask(()=>t.isSupport('submitScore')).then(v=>{rk=!!v}),
  ask(()=>t.getAuthorProfile()).then(p=>{if(p&&p.status==='ok'&&p.data)author={name:p.data.nickname||'',face:/^(https?:)?\/\//.test(p.data.avatar||'')?p.data.avatar:'',charge:!!p.data.charging}}),
  ask(()=>t.getQrCode({path:'index.html',size:320})).then(q=>{if(!q||!q.base64)return;return new Promise(r=>{const i=new Image();i.onload=()=>{qr={img:i,url:q.url};r()};i.onerror=r;i.src=q.base64})})]))}
const link=()=>qr&&qr.url||'https://www.bilibili.com/toy/'+SITE.slug+'/index.html';
async function copy(s){try{await navigator.clipboard.writeText(s);return true}catch(e){const a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}}
/* 下面几个都返回要提示给玩家的话；空串表示系统界面已经接手 */
async function shareLink(text){if(app)try{await toy().share({path:'index.html'});return''}catch(e){}
  return await copy(text+' '+link())?'链接已复制':'复制失败'}
// 图片：App 里拉起分享面板，网页里下载
async function sharePicture(canvas){const d=canvas.toDataURL('image/jpeg',.88);if(app)try{await toy().sharePicture({base64Data:d});return''}catch(e){return'图片发送失败'}
  const a=document.createElement('a');a.href=d;a.download='我在B站劈柴.jpg';document.body.appendChild(a);a.click();a.remove();return'图片已保存'}
const now=(f,tip)=>{const t=toy();if(!t)return Promise.resolve(tip);let p;try{p=f(t)}catch(e){return Promise.resolve(tip)}return Promise.race([Promise.resolve(p).then(()=>'',()=>tip),new Promise(r=>setTimeout(r,5000,tip))])};
const follow=()=>SITE.mid?now(t=>t.navigate({type:'space',id:SITE.mid}),'点作者头像关注'):Promise.resolve('点作者头像关注');
const charge=()=>now(t=>t.openChargePanel({minPrice:SITE.charge}),'去作者主页充电');
/* 排行榜：榜 1 累计劈了多少根（总榜），榜 2 本周劈了多少根（周榜）。平台只留最高分，两个数都只增不减（换周时榜 2 由平台按周清零）。
   第一次上报会弹平台的资料确认，所以第一次只在玩家点“排行”时报；没登录、拒绝都只是上不了榜，榜照样能看 */
async function submit(total,week){const t=toy();if(!t||!rk)return false;const a=await ask(()=>t.submitScore({board:1,score:total}),8000);if(!a)return false;await ask(()=>t.submitScore({board:2,score:week}),8000);return true}
async function rank(board,period){const t=toy();if(!t||!rk)return null;let r=await ask(()=>t.getRankInfo({board,period,limit:100}),6000);
  if(!r){const l=await ask(()=>t.getRankList({board,period,limit:100}),6000);r=Array.isArray(l)&&{list:l}}/* 旧客户端没有 getRankInfo */
  if(!r)return null;const me=await ask(()=>t.getMyRank({board,period}),6000);return{total:r.total,list:Array.isArray(r.list)?r.list:[],me:me&&me.ranked?me:null}}
// 我在 B站 上的成绩（累计、本周）；拿不到的是 null。换手机、换页面玩过时，平台上的会比本地的大
async function mine(){const t=toy();if(!t||!rk)return[null,null];const q=(board,period)=>ask(()=>t.getMyRank({board,period}),6000).then(m=>m&&m.ranked?+m.score||0:null);return Promise.all([q(1,'all'),q(2,'week')])}
/* 安全区：App 里以容器给的为准，其他环境用浏览器自带的 */
function inset(s){if(!s||!s.safeArea)return;for(const k of['top','bottom'])document.documentElement.style.setProperty('--s'+k[0],(+s.safeArea[k]||0)+'px')}
let hooked=false;function hook(){if(hooked||!toy())return;hooked=true;try{toy().onContainerChange(inset)}catch(e){}/* 网页端没有容器，会直接抛错 */}
return{prepare,submit,rank,mine,ranks:()=>rk,shareLink,sharePicture,follow,charge,author:()=>author,qr:()=>qr&&qr.img,inApp:()=>app,SITE}})();
