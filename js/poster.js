/* 分享图：篝火现场 + 这一捆单词 + 二维码。只管画，不管发。 */
const Poster=(()=>{const W=720,H=1180,MIN='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP","Songti SC","Noto Serif SC",serif',SANS='-apple-system,"PingFang SC","Noto Sans SC",sans-serif';
function draw({words,chops,photo,qr,author}){const c=document.createElement('canvas');c.width=W;c.height=H;const d=c.getContext('2d');d.fillStyle='#1b1418';d.fillRect(0,0,W,H);const P=400;
  if(photo){const{img,x,y,w}=photo,h=w*P/W;d.drawImage(img,x,y,w,h,0,0,W,P)}
  const g=d.createLinearGradient(0,0,0,P);g.addColorStop(0,'#1b1418b0');g.addColorStop(.35,'#1b141800');g.addColorStop(.72,'#1b141800');g.addColorStop(1,'#1b1418');d.fillStyle=g;d.fillRect(0,0,W,P+1);
  const t=(s,x,y,f,col,al='left',mw)=>{d.font=f;d.fillStyle=col;d.textAlign=al;d.textBaseline='alphabetic';if(mw)while(d.measureText(s).width>mw&&s.length>2)s=s.slice(0,-2)+'…';d.fillText(s,x,y);return d.measureText(s).width};
  t('一柴一会',40,78,'800 50px '+MIN,'#fffaf0');t('劈了 '+chops+' 斧，混熟 '+words.length+' 个词',W-40,74,'500 23px '+SANS,'#ffd9a0','right');
  words.slice(0,10).forEach((w,i)=>{const y=P+6+i*54;d.fillStyle=i%2?'#fff3dc0c':'#fff3dc1c';d.beginPath();d.rect(40,y,W-80,50);d.fill();const a=t(w[0],58,y+35,'700 27px '+MIN,'#fbeeda','left',270);if(w[1]!==w[0])t(w[1],58+a+14,y+34,'500 20px '+MIN,'#ffc38a','left',400-a);t(w[2],W-58,y+34,'500 20px '+SANS,'#fbeeda','right',230)});
  const y=P+6+10*54+20;d.fillStyle='#f7eeda';d.fillRect(40,y,W-80,170);if(qr){d.fillStyle='#fff';d.fillRect(54,y+14,142,142);d.drawImage(qr,61,y+21,128,128)}const x=qr?222:68;
  t('每个单词一块柴',x,y+66,'700 33px '+MIN,'#33241a');t(qr?'扫码来劈一捆，不用背，混个眼熟':'来 B站 劈一捆，不用背，混个眼熟',x,y+104,'500 21px '+SANS,'#7d6654');t((author?author+' 的 ':'')+'JLPT 单词小玩具',x,y+138,'600 20px '+SANS,'#b5402f','left',400);return c}
return{draw}})();
