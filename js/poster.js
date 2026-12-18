/* 分享图：篝火现场 + 这一捆单词 + 二维码。只管画，不管发。 */
const Poster=(()=>{const W=720,H=1180,MIN='"Hiragino Mincho ProN","Yu Mincho","Noto Serif CJK JP","Songti SC","Noto Serif SC",serif',SANS='-apple-system,"PingFang SC","Noto Sans SC",sans-serif';
function draw({words,photo,qr,author,face}){const c=document.createElement('canvas');c.width=W;c.height=H;const d=c.getContext('2d');d.fillStyle='#1b1418';d.fillRect(0,0,W,H);const P=400;
  if(photo){const{img,x,y,w}=photo,h=w*P/W;d.drawImage(img,x,y,w,h,0,0,W,P)}
  const g=d.createLinearGradient(0,0,0,P);g.addColorStop(0,'#1b1418b0');g.addColorStop(.35,'#1b141800');g.addColorStop(.72,'#1b141800');g.addColorStop(1,'#1b1418');d.fillStyle=g;d.fillRect(0,0,W,P+1);
  const t=(s,x,y,f,col,al='left',mw)=>{d.font=f;d.fillStyle=col;d.textAlign=al;d.textBaseline='alphabetic';if(mw)while(d.measureText(s).width>mw&&s.length>2)s=s.slice(0,-2)+'…';d.fillText(s,x,y);return d.measureText(s).width};
  t('我在B站劈柴',40,78,'800 50px '+MIN,'#fffaf0');
  words.slice(0,10).forEach((w,i)=>{const y=P+6+i*54;d.fillStyle=i%2?'#fff3dc0c':'#fff3dc1c';d.beginPath();d.rect(40,y,W-80,50);d.fill();const a=t(w[0],58,y+35,'700 27px '+MIN,'#fbeeda','left',270);if(w[1]!==w[0])t(w[1],58+a+14,y+34,'500 20px '+MIN,'#ffc38a','left',400-a);t(w[2],W-58,y+34,'500 20px '+SANS,'#fbeeda','right',230)});
  const y=P+6+10*54+20;d.fillStyle='#f7eeda';d.fillRect(40,y,W-80,170);if(qr){d.fillStyle='#fff';d.fillRect(54,y+14,142,142);d.drawImage(qr,61,y+21,128,128)}const x=qr?222:68;
  let tx=x;if(face){d.save();d.beginPath();d.arc(x+42,y+85,42,0,7);d.clip();d.drawImage(face,x,y+43,84,84);d.restore();tx=x+104}
  t(author||'日常生活tv',tx,y+78,'700 40px '+SANS,'#33241a','left',W-60-tx);t('Enjoy JLPT',tx,y+126,'600 27px '+SANS,'#b5402f');return c}
return{draw}})();
