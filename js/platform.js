/* 平台桥：分享、关注、充电、作者名片。游戏只调这里，不直接碰 window.toy。
   平台没有“一键关注 / 一键充电”的接口，这两件事都在作者主页完成，所以是跳转过去。 */
const Platform=(()=>{
/* 发布前填这两项：
   mid  作者的 B站 UID，填了“关注 / 充电”才能直接跳到作者主页；不填就显示文字指引
   slug 发布时用的地址名，网页端复制链接用 */
const SITE={mid:'',slug:'jlpt-firewood',sdk:''/* 官方 SDK 的脚本地址；平台页面若已自带 window.toy 就留空 */};
let appShare=false,author=null,following=false,charging=false;const toy=()=>window.toy;
const ask=async(f,d)=>{try{return await f()}catch(e){return d}};
if(SITE.sdk&&/(^|\.)bilibili(toy)?\.com$/.test(location.hostname)){const s=document.createElement('script');s.src=SITE.sdk;s.async=true;document.head.appendChild(s)}
// 结算面板打开前调用：跳转必须在点击里立刻发生，所以能力和名片要提前问好
async function prepare(){const t=toy();if(!t)return;appShare=!!await ask(()=>t.isSupport('share'),false);
  if(t.getAuthorProfile){const p=await ask(()=>t.getAuthorProfile(),null);if(p&&p.status==='ok'&&p.data)author={name:p.data.nickname||'',face:/^(https?:)?\/\//.test(p.data.avatar||'')?p.data.avatar:''}}
  // 只在 App 里查关系：外部手机浏览器里查会弹出“打开 App”
  if(appShare&&t.getAuthorRelation){const r=await ask(()=>t.getAuthorRelation(),null);if(r&&r.status==='ok'&&r.data){following=!!r.data.isFollowing;charging=!!r.data.isCharging}}}
const link=()=>'https://www.bilibili.com/toy/'+SITE.slug+'/index.html';
async function copy(s){try{await navigator.clipboard.writeText(s);return true}catch(e){const a=document.createElement('textarea');a.value=s;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();let ok=false;try{ok=document.execCommand('copy')}catch(_){}a.remove();return ok}}
// 返回要提示给玩家的话；空串表示已经有系统界面接手
async function share(text){const t=toy();if(t&&t.share&&appShare){try{await t.share({path:'index.html'});return''}catch(e){}}
  return await copy(text+' '+link())?'链接已复制，去粘给朋友吧':'点页面上的分享按钮，就能发给朋友'}
function home(what){const t=toy(),tip=what==='充电'?'点作者头像进主页，就能看到充电':'点页面上的作者头像，就能关注';if(!SITE.mid||!t||!t.navigate)return Promise.resolve(tip);let p;try{p=t.navigate({type:'space',id:SITE.mid})}catch(e){return Promise.resolve(tip)}return Promise.resolve(p).then(()=>'',()=>tip)}
return{prepare,share,follow:()=>home('关注'),charge:()=>home('充电'),info:()=>({author,following,charging}),SITE}})();
