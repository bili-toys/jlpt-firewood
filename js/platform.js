/* 平台桥：分享、关注、充电、作者名片、二维码、安全区。游戏只调这里，不直接碰 window.toy。
   接口以官方文档为准：https://www.bilibili.com/toy/publish/sdk
   注意：不在 B站 页面里时，官方脚本的一部分接口不报错、一直不返回，所以凡是要等结果的都限时。 */
const Platform=(()=>{
/* 发布前填：
   mid    作者的 B站 UID，“关注”会跳到这个主页（平台没有一键关注）；留空就只显示文字指引
   slug   发布时用的地址名，复制链接用
   charge 充电面板默认选中的档位，单位是分（600 = 6 元） */
const SITE={mid:'7751104',slug:'jlpt-firewood',charge:600};
let app=false,author=null,qr=null,asked=null;const toy=()=>window.toy;
const ask=(f,ms=4000)=>Promise.race([new Promise(r=>r(f())).catch(()=>null),new Promise(r=>setTimeout(r,ms,null))]);
// 提前问好能力、名片和二维码：跳转和充电必须在点击里立刻调用，不能等。每次打开页面只问一遍
function prepare(){const t=toy();if(!t)return Promise.resolve();return asked||(asked=Promise.all([
  ask(()=>t.isSupport('share')).then(v=>{app=!!v}),
  ask(()=>t.getAuthorProfile()).then(p=>{if(p&&p.status==='ok'&&p.data)author={name:p.data.nickname||'',face:/^(https?:)?\/\//.test(p.data.avatar||'')?p.data.avatar:'',charge:!!p.data.charging}}),
  ask(()=>t.getQrCode({path:'index.html',size:320})).then(q=>{if(!q||!q.base64)return;return new Promise(r=>{const i=new Image();i.onload=()=>{qr={img:i,url:q.url};r()};i.onerror=r;i.src=q.base64})})]))}
const link=()=>qr&&qr.url||'https://www.bilibili.com/toy/'+SITE.slug+'/index.html';
async function copy(s){try{await navigator.clipboard.writeText(s);return true}catch(e){const a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}}
/* 下面几个都返回要提示给玩家的话；空串表示系统界面已经接手 */
async function shareLink(text){if(app)try{await toy().share({path:'index.html'});return''}catch(e){}
  return await copy(text+' '+link())?'链接已复制，去粘给朋友吧':'没能复制，长按地址栏的链接发给朋友吧'}
// 图片：App 里拉起分享面板，网页里下载
async function sharePicture(canvas){const d=canvas.toDataURL('image/jpeg',.88);if(app)try{await toy().sharePicture({base64Data:d});return''}catch(e){return'图片没发出去，试试发链接'}
  const a=document.createElement('a');a.href=d;a.download='一柴一会.jpg';document.body.appendChild(a);a.click();a.remove();return'图片已保存'}
const now=(f,tip)=>{const t=toy();if(!t)return Promise.resolve(tip);let p;try{p=f(t)}catch(e){return Promise.resolve(tip)}return Promise.race([Promise.resolve(p).then(()=>'',()=>tip),new Promise(r=>setTimeout(r,5000,tip))])};
const follow=()=>SITE.mid?now(t=>t.navigate({type:'space',id:SITE.mid}),'点页面上的作者头像，就能关注'):Promise.resolve('点页面上的作者头像，就能关注');
const charge=()=>author&&!author.charge?Promise.resolve('作者还没开通充电，点个关注也很暖'):now(t=>t.openChargePanel({minPrice:SITE.charge}),'充电面板没打开，去作者主页也能充电');
/* 安全区：App 里以容器给的为准，其他环境用浏览器自带的 */
function inset(s){if(!s||!s.safeArea)return;for(const k of['top','bottom'])document.documentElement.style.setProperty('--s'+k[0],(+s.safeArea[k]||0)+'px')}
if(toy()){try{toy().onContainerChange(inset)}catch(e){}/* 网页端没有容器，会直接抛错 */}
return{prepare,shareLink,sharePicture,follow,charge,author:()=>author,qr:()=>qr&&qr.img,inApp:()=>app,SITE}})();
