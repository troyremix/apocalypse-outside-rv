// Reusable spreads, never stored as bitmaps in the journey. The woodcuts
// have fixed seeds so flicking back to a previous chapter reveals the same print.
function printBedPage(map,chapter,right){
 const c=map.image.getContext('2d'),w=960,h=1280,ink='#232e29',rust='#9a4a31';
 let seed=177+chapter*117;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
 const oval=(x,y,w,h,color,a=0)=>{
  c.beginPath();c.ellipse(x,y,w,h,a,0,tau);c.fillStyle=color;c.fill()
 };
 const stroke=(pts,line,n=1,fill)=>{
  c.beginPath();pts.forEach(([x,y],i)=>i?c.lineTo(x,y):c.moveTo(x,y));
  if(fill){c.fillStyle=fill;c.fill()}
  if(line){c.strokeStyle=line;c.lineWidth=n;c.stroke()}
 };
 const text=(str,x,y,font,color=ink,align='left')=>{
  c.textAlign=align;c.fillStyle=color;c.font=font;c.fillText(str,x,y)
 };
 const serif='"Songti SC",SimSun,"Microsoft YaHei",serif';
 const mono='Georgia,serif',ivory='#efe6ca',warm='#d1925a';
 c.save();rect(0,0,w,h,ivory);
 // The paper stock and the speckle of the ink are shared. Submitting
 // tens of thousands of separate fibre draws on a page turn stalls WebGL.
 if(!printBedPage.stock){
  printBedPage.stock=[0,1].map(grain=>{
   const tile=document.createElement('canvas');tile.width=211;tile.height=199;
   const ctx=tile.getContext('2d');let r=584;
   const rand=()=>((r=Math.imul(r,48271)>>>0)/4294967296);
   for(let i=0;i<(grain?986:560);i++){
    ctx.fillStyle=grain?i%3?'#f2e7bb35':'#202d272e':i%4?'#72523611':'#fffcec55';
    ctx.fillRect(211*rand(),199*rand(),grain?rand()*7:1+rand()*4,grain?1.5:1+rand()*2)
   }
   return tile
  })
 }
 rect(0,0,w,h,c.createPattern(printBedPage.stock[0],'repeat'));
 const fade=c.createLinearGradient(0,0,w,0);
 for(const [u,k] of [[0,'#3d281588'],[.024,'#603f2533'],[.12,'#eddbac11'],[.26,'#fffbf03a'],[.77,'#f6f3df15'],[1,'#794b2433']])
  fade.addColorStop(right?u:1-u,k);
 rect(0,0,w,h,fade);
 const [title,...paragraphs]=roadTales[chapter];
 if(right){
  text('窗 外 是 末 日',98,128,'bold 30px '+serif,'#5d5545');
  text('07   /   '+String(2+chapter*2).padStart(2,'0'),855,128,'34px '+mono,rust,'right');
  rect(94,163,766,2,'#6c563c83');
  // Keep a closing quote and its full stop on the previous line. The text
  // column has room for 14 square characters plus one hanging punctuation.
  const size=52,step=78;let y=300;
  for(const story of paragraphs){
   const chars=Array.from(story);
   while(chars.length){
    let n=Math.min(chars.length,14);
    if(chars[n-1]==='“')n--;
    if(/[，。！？”]/.test(chars[n]))n++;
    if(chars[n]==='”')n++;
    text(chars.splice(0,n).join(''),98,y,'bold '+size+'px '+serif,'#242820');y+=step
   }
   y+=37
  }
  rect(775,1109,74,75,rust);rect(780,1114,64,65,ivory);rect(783,1117,58,59,rust);
  text('山',812,1164,'bold 46px '+serif,ivory,'center');
  for(const s of [-1,1])oval(490+s*14,1146,16,6,'#7d6d4a',-s*.38)
 }else{
  text('山 路 短 篇',94,128,'bold 31px '+serif,'#645841');
  text('Nº   0'+(chapter+1),858,128,'italic 37px '+mono,rust,'right');
  rect(94,163,766,2,'#6c563c83');
  text(title,480,320,'bold 87px '+serif,ink,'center');
  c.save();c.translate(96,418);
  c.beginPath();c.rect(0,0,768,630);c.clip();
  const pine=(x,y,hue,d)=>{
   rect(x-d*.009,y-d,d*.018,d,hue);
   for(let j=0;j<20;j++){
    const yy=y-d+j*d*.046,ww=(.02+j*.009)*d;
    for(let s of [-1,1]){
     const ex=x+s*ww*(.63+rnd()*.45),ey=yy+(.045+.035*rnd())*d;
     stroke([[x,yy],[ex,ey],[x+(ex-x)*.52,ey-.003*d],[ex+s*.019*d,ey+.037*d],[x,ey-.019*d]],null,0,hue)
    }
   }
  };
  const sea=chapter===1,room=chapter===2||chapter===4,night=chapter===5||chapter===2;
  const sky=c.createLinearGradient(0,0,0,465);
  sky.addColorStop(0,night?'#283a45':sea?'#668685':'#7b9698');
  sky.addColorStop(1,night?'#85918b':'#eddbb3');rect(0,0,768,630,sky);
  oval(chapter%2?225:551,133,67,67,night?'#f4db9e':'#f4e1b7');
  for(let k=0;k<4;k++){
   const ridge=[];
   for(let x=-10;x<790;x+=5){
    const y=228+k*51+49*Math.sin(x*.008+k*2)+15*Math.cos(x*.029+k)+rnd()*11;
    ridge.push([x,y]);if(k===2&&rnd()<.63)pine(x,y,'#47655f',27+36*rnd())
   }
   stroke([...ridge,[790,665],[-10,665]],null,0,['#a0a99a','#738a84','#47655f','#2e4847'][k])
  }
  if(sea||chapter===5){
   rect(0,393,768,239,'#517578');
   for(let j=0;j<614;j++){
    const x=rnd()*768,y=393+rnd()*237;
    rect(x,y,rnd()*93,rnd()*3,Math.abs(x-180)<65*rnd()?'#f5dfa6aa':j%2?'#e4dfc855':'#354f525c')
   }
   if(sea){
    stroke([[470,433],[501,129],[557,129],[589,433]],null,0,'#f0e2bc');
    stroke([[536,150],[557,147],[589,433],[538,433]],null,0,'#bdaf93');
    rect(470,160,118,18,ink);rect(490,99,78,63,ink);rect(501,109,43,40,'#edb053');
    stroke([[474,101],[529,61],[586,101]],null,0,rust);
    stroke([[502,113],[-30,108],[-30,263],[502,150]],null,0,'#f6dc9166');
    for(let j=0;j<3;j++)rect(510,212+j*71,16,32,ink);
    stroke([[734,360],[624,401],[523,394],[404,440],[294,488],[810,484],[810,403]],null,0,ink);
    for(let i=0;i<4;i++){
     const x=105+i*56,y=279-(i%3)*18;
     stroke([[x,y],[x+12,y+5],[x+16,y+11],[x+27,y+5],[x+39,y+4]],ink,4)
    }
   }else{
    for(let n=0;n<5;n++){
     const x=40+n*169;rect(x,316,16,131,ink);rect(x+2,245,4,71,ink);
     rect(x-17,244,26,4,ink);oval(x-14,249,9,5,n===2?ink:'#ffe0a0');
     if(n!==2){oval(x-14,249,31,28,'#f4d18c31');rect(x-17,494,9,27,'#f2ca8c66')}
    }
    rect(0,311,303,12,ink);rect(423,311,345,12,ink);
    stroke([[301,316],[345,361]],ink,10);stroke([[423,316],[398,339]],ink,10);
    for(let i=0;i<8;i++)pine(682+i*21,721,ink,167+rnd()*328)
   }
  }else{
   stroke([[-5,500],[122,462],[393,411],[520,412],[773,473],[773,640],[-5,640]],null,0,'#e6dabb');
   if(chapter===0){
    stroke([[266,650],[516,491],[450,464],[357,449],[434,413],[389,446],[580,485],[444,650]],null,0,'#8b8970');
    for(let j=0;j<14;j++)pine(j*23,538+rnd()*95,j<9?ink:'#3b5249',142+rnd()*409*(1-j/15));
    for(let j=0;j<7;j++)pine(622+j*27,549+rnd()*78,ink,148+rnd()*239)
   }
   if(room){
    rect(0,0,35,630,ink);rect(733,0,35,630,ink);
    for(const x of [195,555])rect(x,0,14,461,ink);
    rect(0,436,768,222,'#604839');rect(0,439,768,14,'#ba8c57');
    if(chapter===2){
     rect(379,0,7,154,ink);oval(383,174,84,34,'#e2bb77');
     stroke([[290,174],[355,116],[407,116],[481,174]],null,0,ink);
     for(const x of [228,548]){
      oval(x,518,84,16,'#2b312b');oval(x,486,66,33,'#c3ad82');oval(x,466,68,16,'#f2dcad');oval(x,465,57,10,rust);
      for(let k=0;k<3;k++)stroke(Array.from({length:32},(_,j)=>[x-19+17*k+7*Math.cos(j*.24+k),449-j*3]),'#f7eac591',4)
     }
    }else{
     stroke([[46,523],[173,272],[306,230],[611,254],[694,574]],null,0,'#c47d5b');
     stroke([[46,522],[173,272],[306,230],[204,542]],null,0,'#783d32');
     for(let j=0;j<7;j++)stroke([[299+j*53,249],[215+j*80,562]],'#dfa87e',6);
     for(let j=0;j<5;j++)stroke([[278-j*16,302+j*47],[626+j*15,316+j*52]],'#dfa87e',6);
     stroke([[451,0],[577,0],[321,630],[30,630]],null,0,'#f9dc864a')
    }
   }
   if(chapter===3){
    rect(0,530,768,100,'#624d38');
    oval(452,552,100,26,ink);rect(356,431,191,116,'#ede1c0');oval(451,433,96,24,ink);
    c.beginPath();c.arc(554,486,39,-2,2);c.lineWidth=16;c.strokeStyle=ivory;c.stroke();
    stroke([[-4,45],[94,138],[224,165],[441,244]],ink,18);
    for(let i=0;i<112;i++){
     const x=48+i*3.3,y=x*.4+69;
     stroke([[x,y],[x+12+rnd()*94,y+(i%2?1:-1)*(37+rnd()*85)]],'#264338',6)
    }
    for(let k=0;k<22;k++)oval(66+k*16,63+k*6.8,39,14,ivory,.36);
    oval(456,379,9,19,'#eae5cb')
   }
  }
  rect(0,0,768,630,c.createPattern(printBedPage.stock[1],'repeat'));
  for(let j=0;j<244;j++){
   const x=rnd()*768,y=rnd()*(room?401:620);
   if(!room||x<180||x>591)oval(x,y,1+2*rnd(),2+rnd()*2,'#f7eacb91')
  }
  c.restore();
  rect(430,1139,102,2,'#594934a3');
  text('卷　 一　 /　 旧 公 路',470,1212,'bold 29px '+serif,'#75614b','center')
 }
 c.restore();map.needsUpdate=true
}
