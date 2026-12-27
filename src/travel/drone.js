// Short-range survey drone. Geometry and GPU buffers belong exclusively to a
// single sortie. The cabin scene, camera, material cache and composer stay live.
const flight=(()=>{
 const api={active:false,start,draw,thrust:0,roll:0,cable:false,aftermath:''};
 let motions=[],pass=null,tide='';
 const lane={left:-3.6,right:3.6,near:13,far:-4.3,min:3.1,max:4.8};
 const reach=()=>tide?1.45:2.71;
 const flyX=x=>tide?clamp(x,lane.left,lane.right):clamp(x,-W,W);
 const flyZ=z=>tide?clamp(z,lane.far,lane.near):clamp(z,-D,D);
 const flyY=y=>tide?clamp(y,lane.min,lane.max):clamp(y,8.69,16.75);
 let localSpot,localBox,examining=false,orbit=.47;
 let place,sitePlace,siteTitle,aftermathTitle,questSpot,salvageSpot,expedition=false,salvage=false,claw,prongs;
 let cockpit=false,flyPitch=-.53,flyYaw=0,dragEye=null,altitude=8.69,altGoal=8.69,skipTap=0,leveling=false;
 const pane=document.createElement('div');pane.id='aerial';pane.hidden=true;
 pane.innerHTML=`<style>
 #aerial{position:fixed;inset:0;z-index:7;overflow:hidden;touch-action:none;cursor:crosshair;background:radial-gradient(ellipse 80% 82% at 50% 49%,transparent 45%,#0815163d 94%,#09111453),linear-gradient(#071314ae,transparent 19%,transparent 78%,#071314c2);text-shadow:0 2px 5px #090b0bea;color:#fff9e9;--gap:clamp(16px,2.8vw,44px)}
 #aerial button{cursor:pointer;touch-action:none}
 #airHead,#airFoot{position:absolute;left:var(--gap);right:var(--gap);display:flex;align-items:center;gap:15px;pointer-events:none}
 #airHead{top:var(--gap);align-items:flex-start}
 #airFoot{bottom:var(--gap);align-items:flex-end}
 #airHead button,#airFoot button,#airFoot canvas{pointer-events:auto}
 #airHead small,#airFoot small{letter-spacing:.12em;opacity:.89;font-size:12px;white-space:nowrap}
 #airHead small i{display:inline-block;background:#cae9d4;width:7px;height:7px;border-radius:50%;box-shadow:0 0 9px #99d0aa95;margin-right:7px}
 #airHead h2{letter-spacing:.12em;font-size:clamp(18px,1.5vw,28px);margin-bottom:1px}
 #airHead .bag{margin-left:auto;text-align:right;font-size:15px;max-width:48%}
 #airCargo{display:block;font-size:13px;color:#f4e3bf}
 #airHere{margin-left:auto;min-height:45px;color:#ecd0a0}
 #airHere:disabled{opacity:.73;color:#fff5d9;cursor:default}
 #airHead .btn,#airFoot .btn{background:#101915b9}
 #airHead .btn:hover,#airFoot .btn:enabled:hover{background:#20271fee}
 #airFoot .hint{font-size:13px;display:grid;gap:6px;line-height:1.6}
 #airMap{border-radius:14px;border:1px solid #eee4c74f;width:clamp(145px,13vw,232px);box-shadow:0 4px 18px #050a0a26;cursor:pointer}
 #airLabel{position:absolute;bottom:18%;left:50%;transform:translateX(-50%);font-size:14px;letter-spacing:.03em;background:#151c1ae3;border:1px solid #ead8b22d;border-radius:9px;padding:9px 17px;pointer-events:none;white-space:nowrap;transition:opacity .18s}
 #aerial .pin{position:absolute;transform:translate(-50%,-100%);padding:8px 10px 29px;display:block;text-shadow:0 1px 5px #101310c7;font-size:12px;color:#fffbea}
 #aerial .pin span{padding:5px 9px;border:1px solid #fef9cc33;border-radius:6px;background:#15201cd4;display:block;line-height:1.36}
 #aerial .pin:before{content:"";position:absolute;left:50%;bottom:8px;height:22px;border-left:1px solid #fce5b6ad}
 #aerial .pin:after{content:"";position:absolute;left:50%;bottom:1px;transform:translateX(-50%) rotate(45deg);border:2px solid #ffdfa4;box-shadow:0 0 0 1px #3c362fd0,0 0 9px #ffca8045;width:7px;height:7px;background:#493623bb}
 #aerial .pin.focus span,#aerial .pin:hover span{background:#fae4ba;color:#27221c;border-color:#fff5d1;text-shadow:none}
 #aerial .pin.focus:after{background:#ffe8bb;box-shadow:0 0 15px #ffdda3}
 #airTouch{display:none;width:92px;height:92px;border-radius:50%;border:1px solid #ffefce75;background:radial-gradient(#121d20a9,#14201c5e);position:absolute;bottom:var(--gap);left:var(--gap);pointer-events:auto}
 #airTouch i{display:block;border:1px solid #ffe9c190;border-radius:50%;width:40px;height:40px;background:#f7e6c766;margin:25px}
 @media(pointer:coarse){#airTouch{display:block}#airFoot .hint,#aerial kbd{display:none}#airMap{position:absolute;bottom:109px;width:132px}}
 @media(max-width:820px),(max-height:540px){#airHead,#airFoot{gap:8px}#airHead .bag{font-size:13px}#airCargo{font-size:11px}#airHead small,#airFoot small{font-size:10px}#airFoot .hint,#aerial kbd{display:none}#airMap{width:121px}#aerial .btn{padding:0 9px;font-size:12px;height:37px;min-height:34px}#airLabel{font-size:12px;bottom:24%}#aerial .pin{font-size:11px}}
 @media(max-width:530px){#airHead h2{font-size:16px}#airHead .bag{max-width:33%}#airCargo{line-height:1.55}#airHead small{letter-spacing:0}#airMap{width:108px}#airLabel{bottom:30%}}
 @media(max-height:430px) and (pointer:coarse){#airMap{bottom:88px;width:96px}#airTouch{transform-origin:bottom left;scale:.83}}
 #airTask{position:absolute;top:calc(var(--gap) + 67px);left:var(--gap);display:grid;gap:6px;justify-items:start;pointer-events:none}
 #airTask button{font-size:13px;display:flex;gap:9px;padding:7px 11px;background:#132020c9;backdrop-filter:blur(8px);border:1px solid #c5b2a845;border-radius:7px;pointer-events:auto;line-height:1.56}
 #airTask button:hover,#airTask button:focus-visible{border-color:#f2e6c1;background:#132221ef}
 #airTask button:disabled{pointer-events:none;opacity:.84}
 #airTask em{font-size:11px;letter-spacing:.02em;font-style:normal;color:#e2c181;font-variant-numeric:tabular-nums}
 #airTask b{font-size:12px;font-weight:400;letter-spacing:.05em}
 #airTask button:before{content:"";width:8px;height:8px;border:1px solid #ffd6b8;transform:rotate(45deg);background:#aa5543}
 #airTask button#airSalvage:before{border-color:#8dd0c5;background:#3b706c;border-radius:8px}
 #airTask button.mark{border-color:#dfb185ad;background:#462f26dd}
 #airTask .done:before{background:none;transform:rotate(45deg) translateY(-2px);border:none;border-right:2px solid #a4d2be;border-bottom:2px solid #a4d2be;width:5px;height:9px}
 #airTask button.done{background:#213027bc;border-color:#9fbfac63}
 #airTask button.done em{color:#b9d9bf}
 #aerial .pin.quest span{background:#5e3128ec;border-color:#e7ba91;color:#ffe9cd}
 #aerial .pin.salvage span{background:#17413aeb;border-color:#9fccbe;color:#e7fff0}
 #aerial .pin.quest:after{background:#bd4935;box-shadow:0 0 13px #ff8d4e}
 #aerial .pin.salvage:after{background:#529f8e;border-radius:9px;border-color:#b9ece3}
 #aerial .pin.quest.mark span{background:#ebcda5;color:#2d241f;text-shadow:none}
 #aerial .pin.quest.mark:after{animation:airBeacon 1.7s infinite}
 @keyframes airBeacon{0%,100%{box-shadow:0 0 0 2px #fcc7948a}60%{box-shadow:0 0 0 11px #fcc7940f}}
 #airSight{position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);pointer-events:none;color:#fffbe6b8;text-align:center;font-size:20px}
 #airNav{position:absolute;top:var(--gap);left:50%;transform:translateX(-50%);pointer-events:none;display:grid;gap:4px;justify-items:center;color:#f5eedf;font-size:11.5px;font-variant-numeric:tabular-nums;letter-spacing:.12em;text-shadow:0 1px 4px #0a1213}
 #airNav:before{content:"";height:8px;width:141px;opacity:.72;background:repeating-linear-gradient(90deg,#fee8c0,#fee8c0 1px,transparent 1px,transparent 14px);border-top:1px solid #fee8c04d}
 #airNav:after{content:"";position:absolute;left:50%;top:-4px;border:4px solid transparent;border-bottom:none;border-top:7px solid #ffe1ae;transform:translateX(-50%)}
 #airActions{display:flex;align-items:flex-end;gap:8px;margin-left:auto}
 #airActions button{min-height:41px}#airActions #airView{color:#eae7da;font-size:13px}
 #airActions #airView[aria-pressed=true]{background:#253934eb;color:#cbebdf;border-color:#bed4c848}
 @media(max-width:1060px){#airFoot .hint small{display:none}#airNav{font-size:10px}#airNav:before{width:71px}}
 @media(max-width:840px),(max-height:560px){
  #airTask{top:calc(var(--gap) + 49px);gap:4px}
  #airTask button{gap:6px;padding:5px 8px}#airTask b,#airTask em{font-size:11px}
  #airActions{gap:5px}#airActions button{min-height:35px}
  #airTask button:before{width:7px;height:7px}
 }
 @media(max-width:570px){
  #airActions{flex-direction:column;gap:4px}#airActions button{min-height:37px}
  #airNav{top:auto;bottom:calc(var(--gap) + 97px);left:66%}
  #airHead .bag{max-width:38%}#airCargo{max-height:49px;overflow:hidden;white-space:normal}
  #airInfo{letter-spacing:0}#airTask{top:calc(var(--gap) + 49px)}
 }
 @media(max-height:400px){#airTask{top:calc(var(--gap) + 49px)}#airNav{display:none}#airLabel{bottom:19%}}
 @media(max-height:356px) and (pointer:coarse){#airMap{bottom:79px;width:83px}#airTask button{padding:2px 8px}}
 @media(prefers-reduced-motion:reduce){#aerial .pin.quest.mark:after{animation:none}}
 #aerial.lower #airMap{display:none}
 #aerial.lower #airLabel{width:max-content;max-width:90%;white-space:normal;text-align:center}
 #aerial.lower #airView{align-self:stretch}
 #aerial.lower.scenic>*:not(#airFoot),#aerial.lower.scenic #airFoot .hint,#aerial.lower.scenic #airHere{visibility:hidden}
 #aerial.lower.scenic #airView{opacity:.24}
 #aerial.lower.scenic #airView:hover,#aerial.lower.scenic #airView:focus-visible{opacity:1}
 @media(max-width:570px){#aerial.lower #airHead .bag{display:none}#aerial.lower #airHead{justify-content:space-between}
 #aerial.lower #airNav{display:none}#aerial.lower #airLabel{bottom:23%;font-size:12px}}
 #airTask #airLocal:before{background:#6f98a7;border-color:#a6d9ed;border-radius:2px}
 #aerial .pin.freight span{background:#213c48f0;color:#e1f2fc;border-color:#9dccdc}
 #aerial .pin.freight:after{background:#8eccdf}
 #airList{position:absolute;top:calc(var(--gap) + 68px);right:var(--gap);display:flex;flex-direction:column;align-items:flex-end;gap:6px;z-index:2}
 #airList button{border:1px solid #c4d2cb75;border-radius:7px;background:#151f20d9;color:#f7edd4;font-size:13px;padding:8px 12px}
 #airList button:hover{background:#343e3e;border-color:#f3d295}
 #airList button:disabled{opacity:.57;color:#bdd4c9}
 #airPicks{display:grid;grid-template-columns:1fr 1fr;gap:7px;background:#152223f7;border-radius:11px;border:1px solid #c7d7db59;padding:12px;box-shadow:0 12px 32px #120c095e;max-height:calc(100dvh - 158px);overflow:auto;touch-action:pan-y}
 #airPicks small{grid-column:1/-1;font-size:12px;color:#dec9aa}
 #airPicks button{background:#f5deab0d;padding:9px;min-width:98px;text-align:left}
 #airPicks button:first-of-type{grid-column:1/-1;background:#2d464d;color:#d7eef8}
 #airPicks button[data-on=true]:after{content:' ✓'}
 #airPicks #airLook{grid-column:1/-1;color:#eac489;font-size:13px;text-align:center}
 #aerial.examining :is(#airSight,#airPins,#airFoot,#airTouch,#airList,#airNav,#airTask,#airLabel){display:none}
 #airCheck{position:absolute;bottom:var(--gap);left:50%;transform:translateX(-50%);border-radius:12px;border:1px solid #d2b89055;background:#13201fe8;text-align:center;box-shadow:0 9px 32px #080b0f66;padding:14px 21px;min-width:min(345px,94vw);cursor:default}
 #airCheck[hidden]{display:none}
 #airCheck small{font-size:13px;letter-spacing:.06em;color:#c5d8d1;display:block;margin:6px 0 12px}
 #airCheck button{padding:9px 14px;font-size:14px}
 #airCheck #airTake{color:#31251a;background:#f0d3a4;text-shadow:none;margin-left:9px}
 @media(max-height:490px){#airCheck{padding:6px 15px}#airCheck small{display:none}#airCheck b{margin-right:14px;font-size:14px}}
 #airPicks[hidden],#airList[hidden],#airTask [hidden]{display:none}
 @media(max-width:840px),(max-height:560px){
  #airList{top:calc(var(--gap) + 52px)}
  #airList button,#airPicks button{font-size:12px;padding:6px 9px}
  #airPicks{padding:9px;gap:4px;max-height:calc(100dvh - 121px)}
 }
 @media(max-width:420px){#airHead .bag{max-width:23%}#airHead #airCargo{display:none}#airHead{gap:7px}}
 </style><div id="airPins"></div>
 <div id="airList" hidden><button id="airOrder" aria-expanded="false" aria-controls="airPicks">货单</button><div id="airPicks" hidden></div></div>
 <div id="airCheck" hidden><b id="airPart"></b><small id="airItems"></small><button class="btn" id="airBack">返回视野</button><button class="btn" id="airTake">回收这箱　E</button></div>
 <div id="airTask">
 <button id="airQuest" hidden></button>
 <button id="airSalvage" hidden></button>
 <button id="airLocal" hidden></button>
 </div><div id="airNav" hidden></div><div id="airSight" hidden>＋</div>
 <div id="airHead"><div><h2 id="airName"></h2><small><i></i>07 号机　·　<span id="airInfo"></span></small></div>
 <div class="bag"><div id="airCount"></div><span id="airCargo"></span></div>
 <button class="btn" id="airHome">返航 <kbd>Esc</kbd></button></div>
 <div id="airLabel" role="status"></div><div id="airFoot"><canvas id="airMap" width="480" height="360" aria-label="飞行地图，点标记回收物资。红色为地标货箱，绿色为灾后物资。"></canvas>
 <div class="hint"><div><kbd>W A S D</kbd>　飞行　 <kbd>E</kbd>　收取</div><small id="airHint">点物资标签或地图标记自动回收</small></div>
 <div id="airActions"><button class="btn" id="airView" aria-pressed="false">机载视角 <kbd>V</kbd></button><button class="btn" id="airHere">正在连接</button></div></div><div id="airTouch"><i></i></div>`;
 document.body.append(pane);
 const inspect=document.createElement('button');inspect.id='airLook';inspect.textContent='近看本地专货';
 function examine(active){
  if(active&&(tide||!api.active||!localSpot||localSpot.found||crane||count>=cap))return;
  examining=active;orbit=.47;
  $('airCheck').hidden=!active;pane.classList.toggle('examining',active);
  if(!active)return;
  const p=workshopMod.freight[S.site];
  $('airPart').textContent=p.name;
  $('airItems').textContent=joinGoods(p.goods)+'　/　拖动环视';
  clearKeys();aim=null;vx=vz=0;list(false);
  cue('caseMove',.14)
 }
 inspect.onclick=()=>examine(true);
 $('airBack').onclick=()=>examine(false);
 $('airTake').onclick=()=>{if(examining){examine(false);select(localSpot)}};
 const radar=$('airMap'),ink=radar.getContext('2d'),stick=$('airTouch');
 let world,eye,vehicle,weatherMesh,rotors,stamp,aim,closeBy,loot,spots,night,harbor,dam,snow,
     count,cap,lastLabel,toastEnd,lastDraw,pivot,winch,crane,screenLight,homeTimer;
 let cx=0,cz=0,vx=0,vz=0,joyX=0,joyZ=0,joyId=null,key={};
 const rand=(a,b)=>a+Math.random()*(b-a),choose=a=>a[Math.floor(Math.random()*a.length)];
 const advancePoint=V(),hitPoint=V(),ray=new T.Raycaster(),plane=new T.Plane(V(0,1,0),0);
 const W=33,D=25;
 // This is the local weathering library, generated on demand for the sortie.
 // Each texture tile carries several scales of age, from coarse tide marks
 // and patches of spalling down to fine streaks underneath the window sills.
 function grunge(type,scale=512){
  return canvasMap(scale,scale,(c,w,h)=>{
   const rust=type==='metal',roof=type==='roof';
   c.fillStyle=rust?'#cabfb3':roof?'#e9e6df':'#d8d4cd';c.fillRect(0,0,w,h);
   for(let j=0;j<175;j++){
    const x=rand(0,w),y=rand(0,h),r=rand(9,116);
    const cx=Math.round(x),cy=Math.round(y),g=c.createRadialGradient(cx,cy,0,cx,cy,r);
    const tone=choose(['#1c292939','#ffffff32','#3a311f2a','#111a282c']);
    g.addColorStop(0,tone);g.addColorStop(1,tone.slice(0,7)+'00');
    c.fillStyle=g;c.fillRect(cx-r,cy-r,2*r,2*r)
   }
   for(let j=0;j<(rust?48:25);j++){
    const x=rand(0,w),y=rand(0,h),r=rand(4,31);
    c.fillStyle=rust?'#622e1a5e':'#2530322e';
    for(let k=0;k<24;k++){
     c.beginPath();c.ellipse(x+rand(-r,r),y+rand(-r,r),rand(.3,r*.45),rand(2,r*.57),rand(0,3),0,tau);c.fill()
    }
    if(!roof)for(let k=0;k<10;k++){
     const l=rand(13,193),g=c.createLinearGradient(x,y,x,y+l);
     g.addColorStop(0,rust?'#813d1790':'#26282055');g.addColorStop(1,'#34291600');
     c.fillStyle=g;c.fillRect(x+rand(-r,r),y,rand(.42,3.37),l)
    }
   }
   if(roof){
    c.strokeStyle='#2c323422';c.lineWidth=1.1;
    for(let j=0;j<8;j++){
     c.beginPath();c.moveTo(0,j*64);c.lineTo(w,j*64);c.stroke();
     for(let k=0;k<5;k++){c.beginPath();c.moveTo(128*k+j%2*64,j*64);c.lineTo(128*k+j%2*64,j*64+64);c.stroke()}
    }
   }
   if(!roof){
    c.strokeStyle='#28261e4f';c.lineWidth=2;
    for(let j=0;j<5;j++){c.beginPath();c.moveTo(j*128,0);c.lineTo(j*128,h);c.stroke()}
   }
   const edges=[0,Math.round(.5*h),h];
   for(const y of edges){
    const g=c.createLinearGradient(0,y-60,0,y+71);
    g.addColorStop(0,'#1c180c00');g.addColorStop(.46,'#171f2477');g.addColorStop(.51,'#14140f88');g.addColorStop(1,'#352c1400');
    c.fillStyle=g;c.fillRect(0,y-60,w,131)
   }
   const d=c.getImageData(0,0,w,h),a=d.data;
   for(let i=0;i<a.length;i+=4){
    const v=rand(-23,27);a[i]+=v;a[i+1]+=v;a[i+2]+=v
   }
   c.putImageData(d,0,0)
  })
 }
 function stampRoad(c,w){
  // Road paint is interrupted by snow, old tyres and patched pavement.
  const step=w/8;
  for(let r=0;r<2;r++){
   c.save();if(r){c.translate(0,w);c.rotate(-Q)}
   for(let j=1;j<8;j++)for(let i=1;i<8;i++){
    c.save();c.translate(j*step,i*step);
    c.fillStyle=snow?'#c4cbd0':'#555d61';c.fillRect(-47,-47,94,94);
    c.fillStyle=snow?'#37414875':'#262f35aa';
    c.fillRect(49,-104,3,76);c.fillRect(-52,70,3,94);
    if((i+j)%2===1){
     c.fillStyle=snow?'#e6eeefa1':'#d3c9abb3';
     for(let a=0;a<7;a++)c.fillRect(-40+12*a,51,6,19);
     c.fillRect(-42,74,41,3);
     c.fillStyle='#d4b57e8b';c.fillRect(15,91,5,21);
     c.beginPath();c.moveTo(9,95);c.lineTo(17.5,82);c.lineTo(26,95);c.fill()
    }
    c.restore()
   }
   for(let i=1;i<8;i++){
    const x=i*step;
    for(let d of [-33,-13,14,36]){
     const dx=rand(-13,8),phase=rand(0,6.2);
     for(let j=0;j<w;j+=2){
      c.fillStyle=snow?'#222a2e35':'#151e244f';
      c.fillRect(x+d+dx+Math.sin(j*.011+phase)*5,j,rand(2.5,5),1.4)
     }
    }
   }
   c.restore()
  }
  for(let i=0;i<361;i++){
   let x=rand(0,w),y=rand(0,w);
   c.strokeStyle=choose(['#0c131762','#0f181a86','#39302468']);c.lineWidth=rand(.5,2.3);c.beginPath();c.moveTo(x,y);
   for(let j=0;j<11;j++){x+=rand(-9,14);y+=rand(-3,11);c.lineTo(x,y)}c.stroke()
  }
  for(let i=0;i<950;i++){
   const x=rand(0,w),y=rand(0,w),r=rand(9,70);
   const g=c.createRadialGradient(x,y,0,x,y,r);
   g.addColorStop(0,choose(['#121c2260','#1d171a88','#4e3a2c67','#2839366c']));g.addColorStop(1,'#21212100');
   c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
  }
 }
 function signMap(title,code,main='#343d3b'){
  return canvasMap(768,252,(c,w,h)=>{
   c.fillStyle=main;c.fillRect(0,0,w,h);c.fillStyle='#c7b58a';c.fillRect(0,0,22,h);
   c.strokeStyle='#dfd1ae';c.lineWidth=5;c.strokeRect(38,14,w-54,h-27);
   c.textAlign='center';c.fillStyle='#e3d9bf';c.font='bold 107px SimSun,serif';c.fillText(title,w*.51,136,662);
   c.font='bold 35px Georgia';c.fillText(code,w*.51,195,673);
   for(let i=0;i<1634;i++){
    c.fillStyle=choose(['#44332292','#42332660','#8a441978','#a6987453','#17212162']);
    c.fillRect(rand(0,w),rand(0,h),rand(.31,9),rand(2,22))
   }
   for(let i=0;i<23;i++){
    const x=rand(0,w),y=rand(0,h);
    c.fillStyle='#60341baf';c.fillRect(x,y,rand(1,4),rand(11,91))
   }
  })
 }
 function mistMap(){
  return canvasMap(256,256,(c,w,h)=>{
   for(let i=0;i<148;i++){
    const x=128+rand(-61,61),y=128+rand(-61,61),r=rand(8,61);
    const g=c.createRadialGradient(x,y,0,x,y,r);
    g.addColorStop(0,'#ffffff5e');g.addColorStop(1,'#ffffff00');c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r)
   }
  })
 }
 function buildWater(y){
  const mat=new T.ShaderMaterial({
   uniforms:{elapsed:{value:0},shade:{value:night},cold:{value:+snow}},
   vertexShader:`varying vec3 surface;void main(){surface=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
   fragmentShader:`varying vec3 surface;uniform float elapsed,shade,cold;
    float hash21(vec2 v){v=fract(v*vec2(87.71,124.33));v+=dot(v,v+5.374);return fract(v.x*v.y);}
    float noise(vec2 p){
     vec2 f=fract(p);vec2 i=floor(p);f=f*f*(3.-2.*f);
     return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),f.x),mix(hash21(i+vec2(0.,1.)),hash21(i+1.),f.x),f.y);
    }
    void main(){
     float t=elapsed*.57;
     vec2 v=surface.xy;
     float large=noise(v*.64+vec2(.17*t,t*.09));
     float ripple=noise(v*vec2(2.4,9.3)+vec2(t,large*2.-t));
     float swell=noise(v*vec2(1.,3.1)+vec2(large+t,.2*t));
     float col=mix(large,ripple,.41)+.15*swell;
     vec3 sky=mix(vec3(.043,.059,.062),vec3(.19,.229,.235),col*col);
     sky+=vec3(.16,.19,.18)*smoothstep(.71,.93,ripple)*swell;
     sky*=mix(1.,.23,shade);
     sky+=vec3(.7,.41,.17)*pow(max(0.,1.-abs(sin((v.x+.13*large)*.392699))),14.)*ripple*.18;
     gl_FragColor=vec4(sky,1.);
     #include <colorspace_fragment>
    }`
  });
  const sheet=new T.Mesh(new T.PlaneGeometry(128,128),mat);sheet.rotation.x=-Q;sheet.position.y=y;world.add(sheet);
  motions.push(t=>mat.uniforms.elapsed.value=t)
 }
 // Aerial colour pass uses its own small render target and eye-space depths.
 // Occlusion remains sub-metre even if the monitor or flight height changes.
 function surveyPass(){
  const size=new T.Vector2();
  const target=new T.WebGLRenderTarget(4,4,{
   type:renderer.extensions.has('EXT_color_buffer_float')?T.HalfFloatType:T.UnsignedByteType,
   depthTexture:new T.DepthTexture(4,4,T.UnsignedIntType)
  });
  const post=new T.Scene(),lens=new T.OrthographicCamera(-1,1,1,-1,0,2);
  const m=new T.ShaderMaterial({
   depthTest:false,depthWrite:false,
   uniforms:{field:{value:target.texture},depthMap:{value:target.depthTexture},px:{value:new T.Vector2()},night:{value:night},ash:{value:+(api.aftermath==='ash')}},
   vertexShader:`varying vec2 coord;void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
   fragmentShader:`varying vec2 coord;uniform sampler2D field,depthMap;uniform vec2 px;uniform float night,ash;
    float dist(vec2 at){return (.15*143.)/(143.-texture2D(depthMap,at).r*142.85);}
    float occ(float d){return smoothstep(.027,.23,d)*(1.-smoothstep(.44,1.5,d));}
    float shade(float z,vec2 off){
     float a=z-dist(coord+off*px);float b=z-dist(coord-off*px);
     return (occ(a)+occ(b))*(.1+.9*smoothstep(.012,.28,a+b));
    }
    vec3 film(vec3 v){
     return (v*(2.39*v+.072))/(v*(2.17*v+.73)+.183);
    }
    void main(){
     vec2 p=coord-.5;
     vec3 original=texture2D(field,coord).rgb;
     vec3 avg=vec3(0.),halo=vec3(0.);
     for(int i=0;i<4;i++){
      float a=.712+float(i)*1.570796;
      vec2 delta=vec2(cos(a),sin(a))*px;
      avg+=texture2D(field,coord+delta*.71).rgb*.25;
      halo+=max(texture2D(field,coord+delta*4.).rgb-.73,0.)*.25;
     }
     float z=dist(coord);
     float contact=shade(z,vec2(3.,.67))+shade(z,vec2(-.74,3.4))+shade(z,vec2(6.1,5.6))+shade(z,vec2(-5.4,6.8));
     vec3 c=mix(original,avg,.25)*max(.52,1.-contact*.153);
     c+=halo*.083;
     c*=mix(1.12,1.34,night);
     c*=vec3(.91,.98,1.02)+vec3(.19,.044,-.12)*ash;
     c=film(max(vec3(0.),c-.009));
     float lum=dot(c,vec3(.238,.659,.103));
     c=mix(vec3(lum),c,.847);
     c=pow(max(c,0.),vec3(.467));
     c=mix(c,c*vec3(1.045,1.011,.972),smoothstep(.4,.96,lum));
     c=c*(.997-.26*dot(p,p))+.024;
     c+=(fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00583))))-.5)*.027;
     gl_FragColor=vec4(c,1.);
    }`
  });
  const panel=new T.Mesh(new T.PlaneGeometry(2,2),m);panel.frustumCulled=false;post.add(panel);
  return {
   render(){
    renderer.getDrawingBufferSize(size);
    const ratio=Math.min(1,Math.sqrt(2120000/(size.x*size.y)));
    const w=Math.max(2,Math.round(ratio*size.x)),h=Math.max(2,Math.round(ratio*size.y));
    if(target.width!==w||target.height!==h){target.setSize(w,h);m.uniforms.px.value.set(1/w,1/h)}
    renderer.setRenderTarget(target);renderer.render(world,eye);
    renderer.setRenderTarget(null);renderer.render(post,lens)
   },
   dispose(){
    panel.geometry.dispose();m.dispose();target.dispose()
   }
  }
 }
 function launchWorld(){
  world=new T.Scene();eye=new T.PerspectiveCamera(50,innerWidth/innerHeight,.15,143);
  const aftermath=api.aftermath;
  const color=new T.Color(aftermath==='ash'?0x967965:snow?0xc0c7cc:0x78888c).lerp(new T.Color(0x152331),night);
  const farDepth=aftermath==='ash'||aftermath==='ice'?.028:night>.5?.029:snow?.017:.019;
  world.background=color;world.fog=new T.FogExp2(color,farDepth);
  // The wide lens can see several kilometres past the blockade. Keep a
  // seamless, low-contrast horizon behind the last 3D power pylons.
  let ridge;
  motions.push(t=>{
   if(!cockpit){if(ridge)ridge.visible=false;return}
   if(!ridge){
    const map=canvasMap(2048,768,(c,w,h)=>{
     const haze=color.getStyle(),cloud=color.clone().multiplyScalar(.34).getStyle();
     const gradient=c.createLinearGradient(0,0,0,h);
     for(const [a,b] of [[0,cloud],[.32,cloud],[.491,haze],[.71,haze],[1,cloud]])gradient.addColorStop(a,b);
     c.fillStyle=gradient;c.fillRect(0,0,w,h);
     // Overlapping translucent glazes, copied over the equirectangular seam.
     for(let j=0;j<262;j++){
      const x=rand(0,w),y=rand(h*.211,h*.485),width=rand(46,245),height=rand(6,39);
      for(const u of [x,x-w,x+w]){
       if(u+width<0||u-width>w)continue;
       c.save();c.translate(u,y);c.scale(width,height);
       const g=c.createRadialGradient(0,0,0,0,0,1);
       g.addColorStop(0,j%3?haze:cloud);g.addColorStop(1,'transparent');
       c.globalAlpha=rand(.052,.159);c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
      }
     }
     for(let i=0;i<3;i++){
      c.beginPath();c.moveTo(0,h);
      for(let j=0;j<=w;j++){
       const u=j*tau/w,wrinkle=Math.sin(6*u+i)+.51*Math.cos(17*u+i)+.19*Math.sin(56*u-i)+.06*Math.sin(148*u);
       const row=harbor?387+i*7+wrinkle*6:350+i*17+wrinkle*(dam?20:14);
       c.lineTo(j,row+rand(-1.53,1.53))
      }
      c.lineTo(w,h);c.closePath();c.globalAlpha=.146+i*.049;c.fillStyle=cloud;c.fill()
     }
    });
    ridge=new T.Mesh(new T.SphereGeometry(111,48,32),new T.MeshBasicMaterial({side:T.BackSide,map,fog:false,depthWrite:false}));
    ridge.renderOrder=-20;world.add(ridge)
   }
   ridge.visible=true;ridge.position.copy(eye.position)
  });
  const hemi=new T.HemisphereLight(0xd8e4f1,0x918b83,lerp(1.54,.48,night));
  const sun=new T.DirectionalLight(snow?0xffefd7:0xc9d9df,lerp(snow?1.71:1.37,.55,night));
  sun.position.set(-31,52,-22);
  sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-51,right:51,top:49,bottom:-49,near:.2,far:142});
  sun.shadow.mapSize.set(high?2048:1024,high?2048:1024);sun.shadow.bias=-.00031;sun.shadow.normalBias=.025;
  world.add(hemi,sun);
  screenLight=new T.PointLight(0xffe7be,night*124+9,16,1.7);world.add(screenLight);
  const steel=new T.MeshStandardMaterial({color:0x4a5250,roughness:.52}),
        graphite=new T.MeshStandardMaterial({color:0x181e20}),shell=new T.MeshStandardMaterial({color:0xc6c4b3}),
        amber=new T.MeshStandardMaterial({color:0xc17b3d}),signal=new T.MeshBasicMaterial({color:0xffcd84}),
        pilotLight=new T.MeshBasicMaterial({color:0xaef7d0});
  function piece(g,x,y,z,w,h,d,m,r=0){
   const geo=r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d);
   const q=new T.Mesh(geo,m);q.position.set(x,y,z);q.receiveShadow=true;g.add(q);return q
  }
  function groupAt(x,y,z){const q=new T.Group();q.position.set(x,y,z);world.add(q);return q}

  const ash=api.aftermath==='ash';
  // Only build one district per flight. The bridge is a separate low
  // approach under the deck, with no rooftop crates or milestone rewards.
  if(tide){
   screenLight.intensity=2.7+night*5.6;
   const {box,height}=buildLowerPier({world,night,snow,high,motions,water:tide==='ebb'?0:.62,claimed:S.pierTaken});
   if(!S.pierTaken){
    const pin=document.createElement('button');
    pin.className='pin salvage';pin.dataset.target='pier';pin.ariaLabel='飞往'+siteTitle;
    pin.innerHTML='<span>'+siteTitle+'</span>';
    const {x,y,z}=box.position;
    questSpot={x,y,z,q:box,height,pin,text:siteTitle,special:'pier',found:false};
    spots.push(questSpot);$('airPins').appendChild(pin);pin.onclick=()=>select(questSpot)
   }
  }else buildDistrict();
  function buildDistrict(){
  // One vertex-coloured instance pass per shape. The same fine grain holds
  // the colours together across rusty sheet steel, concrete and snow.
  const fleck=canvasMap(256,256,(c,w,h)=>{
   const data=c.createImageData(w,h);
   for(let i=0;i<w*h;i++){
    let n=rand(196,255)+12*Math.sin(i*.00032)+7*Math.cos(i*.002);
    data.data.set([n,n,n,255],4*i)
   }
   c.putImageData(data,0,0);
   for(let i=0;i<225;i++){
    c.fillStyle='rgba(42,44,39,'+rand(.02,.11)+')';c.fillRect(rand(0,w),rand(0,h),rand(.5,6),rand(3,35))
   }
  });
  const litMat=new T.MeshStandardMaterial({map:fleck,roughness:.82}),lightMat=new T.MeshBasicMaterial();
  const buckets={},model=new T.Object3D(),shapes={box:new T.BoxGeometry(),pipe:new T.CylinderGeometry(.5,.5,1,12),leaf:new T.PlaneGeometry(),shadow:new T.PlaneGeometry(),halo:new T.PlaneGeometry()};
  // Interleaved branches hide the crossed silhouettes at low altitudes.
  const foliage=canvasMap(384,652,(c,w,h)=>{
   c.translate(w/2,0);
   function line(x,y,X,Y,width,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=width;c.strokeStyle=color;c.stroke()
   }
   line(0,12,0,h,9,'#3a342d');
   for(let i=0;i<110;i++){
    const f=(110-i)/110,y=10+f*h*.78;
    for(let s of [-1,1]){
     const dx=s*(3+rand(62,171)*f**.74),dy=rand(24,76)*f+14;
     line(0,y,dx,y+dy,2.73,'#434a3f');
     for(let j=0;j<25;j++){
      const t=j/25,x=dx*t,Y=y+dy*t;
      const xx=x+s*rand(5,37)*(1-.37*t),yy=Y+rand(-15,27);
      const m=choose(['#314239','#586255','#496052','#384c3e','#263e33']);
      line(x,Y,xx,yy,rand(3,8),m);
      for(let n=0;n<4;n++){
       const a=n/4,p=lerp(x,xx,a),q=lerp(Y,yy,a);
       line(p,q,p+rand(-7,8),q+rand(-10,15),2,m)
      }
      if(snow&&i%4===0&&Math.random()>.15)line(x,Y-5,xx,yy-4,rand(3,8),choose(['#bccccc','#dbe3e4','#9daead']))
     }
    }
   }
  });
  const leaf=new T.MeshStandardMaterial({map:foliage,alphaTest:.46,side:T.DoubleSide,roughness:1});
  const bloom=canvasMap(128,128,c=>{
   const g=c.createRadialGradient(64,64,0,64,64,64);
   g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.25,'rgba(255,255,255,.61)');g.addColorStop(.61,'rgba(255,255,255,.19)');g.addColorStop(1,'rgba(255,255,255,0)');
   c.fillStyle=g;c.fillRect(0,0,128,128)
  });
  const shadow=new T.MeshBasicMaterial({map:bloom,transparent:true,opacity:.78,depthWrite:false,fog:false});
  const halo=new T.MeshBasicMaterial({map:bloom,transparent:true,opacity:.18+.32*night,depthWrite:false,blending:T.AdditiveBlending});
  function put(x,y,z,w,h,d,c,rx=0,ry=0,rz=0,type='box'){
   const list=buckets[type]??=[];
   model.position.set(x,y,z);model.rotation.set(rx,ry,rz);model.scale.set(w,h,d);model.updateMatrix();
   list.push([model.matrix.clone(),new T.Color(c)])
  }
  function pipe(x,y,z,w,h,c,rx=0,rz=0){put(x,y,z,w,h,w,c,rx,0,rz,'pipe')}
  function glow(x,y,z,w,h,d,c=0xf9cb85){
   put(x,y,z,w,h,d,c,0,0,0,'glow');
   if(w>.36)put(x,y,z+.2,w*2.46,1.48+h,1,c,-.39,0,0,'halo')
  }
  function shade(x,y,z,w,d){put(x,y,z,w,d,1,0x0c1314,-Q,0,0,'shadow')}
  function beam(x,y,z,x2,y2,z2,r,c){
   const a=V(x,y,z),b=V(x2,y2,z2),len=a.distanceTo(b);
   model.position.copy(a).lerp(b,.5);model.quaternion.setFromUnitVectors(V(0,1,0),b.sub(a).normalize());
   model.scale.set(r,len,r);model.updateMatrix();(buckets.box??=[]).push([model.matrix.clone(),new T.Color(c)])
  }
  const smog=0x566062,black=0x262f30,metal=0x939896,rust=0x9c6340,white=snow?0xe3e8e8:0x626b67;
  const cast=(kind,color=0xffffff)=>new T.MeshStandardMaterial({color,map:grunge(kind),roughness:kind==='metal'?.692:.93});
  const concrete=cast('wall'),agedSteel=cast('metal'),tar=cast('roof');
  const signs=[
   ['松岭邮局','POST  07     /     NORTH  RIDGE','#3c4e48'],
   ['北港灯船','BEACON   09     /     NORTH  BAY','#693826'],
   ['检修车库','HYDRO  04     /     SERVICE','#405057']
  ];
  const symbols=[...signs,[ '临时安置','SHELTER    80 M    →','#6e412b'],['高水位','FLOOD  LINE   /   14.2 M','#793627'],['已封闭','ACCESS   CLOSED    ×','#7e412b']];
  const notices=new Map();
  function notice(n,x,y,z,w,rx=0,ry=0,rz=0){
   if(!notices.has(n))notices.set(n,new T.MeshStandardMaterial({map:signMap(...symbols[n]),roughness:.86,side:T.DoubleSide}));
   const m=new T.Mesh(new T.PlaneGeometry(w,w*.328),notices.get(n));
   m.position.set(x,y,z);m.rotation.set(rx,ry,rz);world.add(m)
  }
  const soot=mistMap(),steamMat=new T.SpriteMaterial({map:soot,color:0x889497,transparent:true,depthWrite:false});
  function plume(x,y,z,size,hot){
   const p=[];
   for(let i=0;i<(high?11:6);i++){
    const material=steamMat.clone();material.color.set(hot?0x312e2a:0xbaccd1);
    const s=new T.Sprite(material);world.add(s);p.push(s)
   }
   motions.push(t=>{
    p.forEach((s,i)=>{
     const a=(t*(hot?.154:.236)+i/p.length)%1;
     s.position.set(x-(.26+1.49*a)*size*a,y+size*(.13+1.54*a),z+.36*Math.sin(i+t*.47)*a);
     const r=(.51+1.8*a)*size;
     s.scale.set(r,r*1.16,1);s.material.rotation=i*.87+.29*t;
     s.material.opacity=(hot?.43:.29)*(1.-a)*Math.min(1,a*9)
    })
   })
  }
  function fire(x,y,z,size=1){
   plume(x,y+.24,z,2.91*size,true);
   const flame=[];
   for(let i=0;i<5;i++){
    const mat=new T.SpriteMaterial({map:bloom,transparent:true,blending:T.AdditiveBlending,depthWrite:false,color:i%2?0xfb852a:0xffc875});
    const q=new T.Sprite(mat);q.position.set(x+(i-2)*.193*size,y,z);world.add(q);flame.push(q)
   }
   const pool=new T.Mesh(new T.PlaneGeometry(6.2*size,4.73*size),new T.MeshBasicMaterial({map:bloom,color:0xff7c25,transparent:true,blending:T.AdditiveBlending,depthWrite:false}));
   pool.rotation.x=-Q;pool.position.set(x,y+.11,z);world.add(pool);
   motions.push(t=>{
    for(let i=0;i<flame.length;i++){
     const a=1+.32*Math.sin(t*11.3+i*2.084)+.31*Math.cos(t*4.1+i);
     const q=flame[i];q.scale.set(size*.81,size*1.71*a,1);q.position.y=y+a*.43*size;q.material.rotation=.23+.16*Math.sin(t*5.2+i*.74);
     q.material.opacity=.69+.17*Math.sin(i*4.7+t*9.2)
    }
    pool.material.opacity=.39+.09*Math.sin(t*19.124)+.082*Math.cos(t*6.13)
   })
  }
  function rubble(x,y,z,k=26,depth=1.1,spread=1.66){
   shade(x,y+.028,z,spread*3.11,depth*2.67);
   for(let j=0;j<k;j++){
    const s=rand(.081,.69)*(1-j/k*.73),a=rand(-spread,spread),b=rand(-depth,depth);
    put(x+a,y+s*.16,z+b,s*rand(.91,1.7),s*.49,s*.91,choose([0x5d584e,0x8f7e69,0x424847,0x59514b,0x827872,0x968d7b]),rand(-.51,.49),rand(0,pi),rand(-.71,.67))
   }
   for(let j=0;j<6;j++){
    const offset=rand(-spread,spread),b=rand(-depth,depth);
    beam(x+offset,y+.15,z+b,x+offset+rand(-1.16,1.44),y+rand(.16,.75),z+b+.554,rand(.032,.089),rand(0,1)>.58?0x7d5339:0x343639)
   }
  }
  function roadblock(x,y,z,angle=0){
   const a=Math.cos(angle),b=Math.sin(angle);
   const part=(dx,dy,w,h,d,c,rz=0)=>put(x+dx*a,y+dy,z-b*dx,w,h,d,c,0,angle,rz);
   for(let i of [-1.52,1.52]){
    part(i,.61,.128,1.16,.134,0x4c5149);
    part(i,.1,.411,.197,.83,0x343839)
   }
   part(0,.91,3.99,.419,.104,0x282625);
   for(let i=-5;i<=5;i++)part(.341*i,.92,.174,.382,.133,0xe2a94f,-.452);
   part(0,.45,3.44,.12,.079,0x776956)
  }
  function lifebuoy(x,y,z){
   pipe(x,y,z,.94,.117,0x252523);pipe(x,y+.073,z,.561,.029,0x3b494a);
   for(let r=0;r<6;r++)put(x+.368*Math.cos(r*Q/1.5),y+.074,z+.368*Math.sin(r*Q/1.5),.041,.041,.139,0x3f402f,0,-r*Q/1.5)
  }
  // Soot-black structural frame, sheared slabs and fallen ductwork, kept
  // clear of the flight ceiling and the accessible hoist locations.
  function skeleton(x,z,full=true){
   const h=full?5.14:3.55;
   put(x,.189,z,9.8,.39,9.6,0x706f66,0,0,0,'wall');
   for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const ht=h*rand(.57,1.22);
    put(x+i*4,.5*ht,z+j*4,.42,ht,.42,0x625e56,0,0,0,'wall');
    for(let k=0;k<3;k++){
     const xx=x+i*4+rand(-.19,.19),zz=z+j*4+rand(-.19,.19);
     beam(xx,ht,zz,xx+rand(-.21,.41),ht+rand(.27,.88),zz+.17,.043,0x563f33)
    }
   }
   for(let j of [-1,0]){
    put(x,h*.82,z+j*4,9.33,.37,.38,0x504334,0,0,-.04, 'metal');
    put(x+j*4,h*.66,z,.34,.56,8.5,0x534d44,.1,0,0,'metal')
   }
   put(x-2.83,h*.54,z+.12,3.36,.312,8.18,0x8e8981,.08,.08,.27,'wall');
   put(x+.89,h*.39,z+1.41,5.12,.31,4.72,0x837c6d,.24,.16,-.46,'wall');
   for(let j=0;j<7;j++){
    const xx=x+j*.57-2.24;
    beam(xx,h*.93,z-4,xx+rand(-.64,1.36),h*rand(.13,.78),z+rand(-1.7,1.21),rand(.052,.115),0x4b433b)
   }
   rubble(x+1.26,.41,z+3.49,44,1.61,3.96);
   shade(x,.411,z,13.5,13.1)
  }
  function lampPool(x,y,z,scale=1){
   put(x,y+.095,z,4.53*scale,4.9*scale,1,0xffb567,-Q,0,0,'halo');
   put(x,y+.097,z,2.63*scale,2.9*scale,1,0xffce87,-Q,0,0,'halo')
  }
  // A slowly swaying warning lamp. The glow is separate from its fixtures.
  function alertLamp(x,y,z,c=0xed5628){
   const mat=new T.SpriteMaterial({map:bloom,transparent:true,color:c,depthWrite:false,blending:T.AdditiveBlending});
   const o=new T.Sprite(mat);o.position.set(x,y,z);world.add(o);o.scale.set(1.31,1.31,1);
   const phase=rand(0,6);
   motions.push(t=>{mat.opacity=.13+.82*Math.pow(.5+.5*Math.sin(phase+t*3.21),5)})
  }
  function splitRoof(x,z,w,d,h){
   // Break a corner away from the slab. The lower floors are exposed on
   // two sides instead of painting a dark hole on an intact wall.
   const y=h*.53;
   put(x,y*.5,z,w,y,d,0x847a6e,0,0,0,'wall');
   put(x,y,z,w+.25,.19,d+.25,0x675f53,0,0,0,'wall');
   put(x-1.47,(h+y)/2,z,w-2.94,h-y,d,0x7f796e,0,0,0,'wall');
   put(x+w*.5-1.47,(h+y)/2,z-1.67,2.94,h-y,d-3.34,0x695e4f,0,0,0,'wall');
   put(x-1.39,h,z,w-2.52,.26,d+.28,0x464747,0,0,0,'metal');put(x-1.39,h+.17,z,w-2.64,.14,d,white,0,0,0,'roof');
   put(x+w*.5-1.21,h,z-1.61,2.62,.26,d-3.28,0x60594f,0,0,0,'metal');
   const xx=x+w*.5-1.4,zz=z+d*.5-1.27;
   put(xx,h-.82,zz,2.74,.24,3.39,0x776f66,.32,.073,-.394,'wall');
   for(let i=0;i<7;i++){
    const a=xx+rand(-1.4,1.24);
    beam(a,y,zz+1.18,a+.27,h+rand(-1.12,.88),zz+.7,.079,0x715342)
   }
   rubble(xx,y+.14,zz+.48,22,.78,1.22);rubble(xx,.058,zz+1.59,33,1.11,1.59)
  }
  const groundMap=canvasMap(2048,2048,(c,w,h)=>{
   const grid=16/128*w;
   c.fillStyle=harbor?'#354547':snow?'#9ea6a9':'#505658';c.fillRect(0,0,w,h);
   for(let n=0;n<2;n++){
    c.save();if(n){c.translate(0,h);c.rotate(-Q)}
    for(let j=0;j<9;j++){
     const x=j*grid;
     if(harbor&&n&&j%2===1)continue;
     c.fillStyle=harbor?'#747674':snow?'#a8afb1':'#42494b';c.fillRect(x-51,0,102,h);
     if(!harbor){
      for(let k of [-1,1]){
       c.fillStyle=snow?'#7e87898a':'#2c343a70';c.fillRect(x+k*23-15,0,30,h);
       for(let d of [0,1]){c.fillStyle=snow?'#58626a55':'#1c222757';c.fillRect(x+k*(10+d*22)-3,0,6,h)}
      }
     }
     c.fillStyle='#d9c69788';
     for(let y=0;y<h;y+=48)c.fillRect(x-1,y,2,23);
     for(let k of [-1,1]){c.fillStyle='#eff1e372';c.fillRect(x+k*42,0,1.7,h)}
    }
    c.restore()
   }
   if(!harbor)stampRoad(c,w);
   for(let i=0;i<4200;i++){
    c.fillStyle=Math.random()<.5?'rgba(13,23,27,.068)':'rgba(200,198,186,.068)';
    c.beginPath();c.ellipse(rand(0,w),rand(0,h),rand(2,44),rand(1,17),rand(0,3),0,tau);c.fill()
   }
   let q=c.getImageData(0,0,w,h),a=q.data;
   for(let i=0;i<a.length;i+=4){let n=rand(-16,16);a[i]+=n;a[i+1]+=n;a[i+2]+=n}c.putImageData(q,0,0)
  });
  const yard=new T.Mesh(new T.PlaneGeometry(128,128),new T.MeshStandardMaterial({map:groundMap,roughness:snow?.86:.54}));
  yard.rotation.x=-Q;yard.receiveShadow=true;world.add(yard);
  function spruce(x,z,h){
   pipe(x,h*.26,z,.18,h*.57,black);
   for(let i=0;i<3;i++){
    put(x,h*.5,z,h*rand(.52,.71),h,1,choose([0xe4e8eb,0xe6e6e1,0xcfd4d3]),-.14,i*1.043+.51,0,'leaf')
   }
   shade(x,.021,z,h*.78,h*.74)
  }
  function car(x,z,ang){
   const s=Math.sin(ang),c=Math.cos(ang),m=choose([0x756457,0x596966,0x713f39,0xaca99b,0x474d51]);
   const part=(a,y,b,w,h,d,col)=>put(x+a*c+b*s,y,z-a*s+b*c,w,h,d,col,0,ang);
   shade(x,.017,z,4.43,7.15);
   part(0,.54,0,1.77,.66,4.15,m);part(0,1.18,.17,1.49,.62,2.06,0x252e31);
   part(0,1.54,.17,1.56,.13,2.12,snow?white:m);part(0,.89,-1.52,1.69,.085,1.03,snow?white:m);
   for(let side of [-1,1]){
    part(side*.62,.65,-2.08,.36,.15,.044,0xe7d6ac);
    part(side*.62,.61,2.08,.41,.18,.05,0x813d32);
    part(side*.762,1.17,.18,.064,.59,.125,m);
    for(let a of [-1.31,1.29])part(side*.842,.31,a,.22,.52,.63,black)
   }
  }
  function wornOffice(x,z,h,broken){
   const style=choose([0x9d8e7e,0x82847f,0x786e65,0x9b9386]);
   const w=rand(8.77,9.46),d=rand(8.79,9.2);
   if(broken)splitRoof(x,z,w,d,h);
   else{
    put(x,h/2,z,w,h,d,style,0,0,0,'wall');
    put(x,h,z,w+.31,.24,d+.31,black,0,0,0,'metal');
    put(x,h+.17,z,w,.14,d,white,0,0,0,'roof')
   }
   for(let side of [-1,1]){
    put(x-(broken&&side>0?1.43:0),h+.34,z+side*d*.5,w+.18-(broken&&side>0?2.96:0),.34,.16,metal,0,0,0,'metal');
    put(x+side*w*.5,h+.34,z-(broken&&side>0?1.67:0),.17,.34,d-(broken&&side>0?3.34:0),metal,0,0,0,'metal');
    for(let y=1.4;y<h-.33;y+=2.3){
     for(let j=-2;j<=2;j++){
      const dx=x+j*1.72;
      if(broken&&side===1&&j>=1&&y>2.2)continue;
      put(dx,y,z+side*(d/2+.02),1.089,1.43,.091,choose([0x1a221f,0x2c3638,0x191c1a,0x273336]));
      const posZ=z+side*(d/2+.132);
      if((!dam&&live&&x===8&&z===8&&side===1&&j<1)||Math.random()<(night?.123:.039)){
       glow(dx,y,z+side*(d/2+.084),.93,1.25,.04);
       put(dx-.21,y,posZ,.077,1.334,.038,smog)
      }else if(Math.random()<.16){
       for(let k=-1;k<=1;k++)put(dx,y+k*.327,posZ,1.22,.159,.075,choose([0x695238,0x806344,0x645347]),0,0,rand(-.37,.29))
      }else if(Math.random()<.3){
       put(dx,y+.22,posZ,1.13,.062,.037,smog)
      }
      put(dx,y-.69,z+side*(d/2+.116),1.33,.097,.21,metal);
      put(dx,y,z+side*(d/2+.105),.072,1.45,.055,smog);
      put(x+side*(w/2+.06),y,z+j*1.59,.138,1.24,.94,black)
     }
    }
   }
   put(x-2.42,h+1.04,z-2.12,3.01,1.86,2.69,style,0,0,0,'wall');
   put(x-2.42,h+2.03,z-2.12,3.34,.21,3,snow?white:smog,0,0,0,'roof');
   put(x-2.42,h+.98,z-.749,.96,1.52,.1,black);
   put(x-2.42,h+.962,z-.67,.813,1.45,.061,0x424847,0,0,0,'metal');
   put(x-2.03,h+.93,z-.609,.09,.139,.079,metal);
   put(x-2.42,h+1.81,z-.567,1.46,.11,.43,smog);
   if(Math.random()<.5||x===-8&&z===8){
    glow(x-2.42,h+1.75,z-.56,.49,.11,.17);lampPool(x-2.42,h+.229,z-.19,.49)
   }
   shade(x-2.4,h+.247,z-2.06,8.6,7.62);
   shade(x+1.69,h+.246,z-2.14,7.91,4.69);
   for(let j of [0,1]){
    const dz=z-1.26+j*.19;
    pipe(x+.834,h+.389,dz,.103,5.84,smog,0,Q);
    if(!broken)pipe(x+3.78-j*.137,h+.411,z+.55,.104,3.98,smog,Q);
   }
   if(!broken){
    for(let i of [-1,1])put(x+2.42+i*.33,h*.52,z+d*.5+.159,.062,h+.77,.09,0x575452);
    for(let i=0;i<h+.86;i+=.391)put(x+2.42,i,z+d*.5+.144,.644,.054,.057,0x565352);
    for(let i=0;i<5;i++){
     const xx=x+rand(1.811,3.68);
     put(xx,h+.31,z+rand(2.48,3.86),rand(.32,1.27),.087,rand(.22,.51),0x554537,.024,rand(-.32,1.39),rand(-.1,.09))
    }
   }
   for(let j=0;j<3;j++)put(x-3.67+j*.076,h+1.07,z-.701,.041,1.57,.058,metal);
   for(let i=0;i<2;i++){
    const dx=x+1.21+i*1.68;
    put(dx,h+.68,z-2.14,1.55,.93,1.31,metal,0,0,0,'metal');
    pipe(dx,h+1.16,z-2.14,.98,.097,black);
    for(let k=-3;k<=3;k++){
     put(dx+k*.148,h+1.22,z-2.14,.058,.038,.83,smog);
     put(dx,h+.68+k*.077,z-1.477,1.21,.043,.035,black)
    }
   }
   if(x===-8&&z===8||Math.random()<.16)plume(x+1.21,h+1.29,z-2.14,.98,false);
   pipe(x-3.8,h+1.32,z+2.67,.108,2.47,smog);glow(x-3.8,h+2.54,z+2.67,.147,.158,.147,0xec874f);
   for(let dy of [1.81,2.35])put(x-3.8,h+dy,z+2.67,1.85,.067,.067,smog);
   if(Math.random()<.7)rubble(x-2.96,h+.24,z+1.75,12,.91,.79);
   return h+.24
  }

  // The three story sites occupy a real block in the same survey grid.
  // Their signals and equipment are rebuilt from this stop's saved record.
  const live=!!place.restored;
  function lighthouse(x,y,z,color,steady=false,size=1.54){
   const s=new T.Sprite(new T.SpriteMaterial({map:bloom,transparent:true,color,depthWrite:false,blending:T.AdditiveBlending}));
   s.position.set(x,y,z);s.scale.set(size,size,1);world.add(s);
   motions.push(t=>{
    const phase=(t+.23)%6.4,code=phase<1.8&&phase%.6<.27;
    const calm=typeof tour!=='undefined'&&tour.lowFlash;
    s.material.opacity=live||steady||calm?.67+.076*Math.sin(t*1.14):code?.98:.061
   })
  }
  function narrowFlag(x,y,z,materialColor){
   const geo=new T.PlaneGeometry(1.77,.69,15,4),v=geo.attributes.position,rest=Float32Array.from(v.array);
   const flag=new T.Mesh(geo,new T.MeshStandardMaterial({color:materialColor,side:T.DoubleSide,roughness:.88}));
   flag.position.set(x-.88,y,z);world.add(flag);
   motions.push(t=>{
    for(let j=0;j<v.count;j++){
     const px=rest[j*3],a=.5-px/1.77;
     v.setXYZ(j,px,rest[j*3+1]+a*(-.27+.099*Math.sin(a*5.66-t*4.19)),a*(.24*Math.sin(a*6.74-t*5.86)+.046*Math.cos(a*16.6+t*7.71)))
    }
    v.needsUpdate=true;geo.computeVertexNormals()
   })
  }
  function postalRoof(x,z,y){
   // Oxidised green mail chute, insulated cable trunk and roof receiver.
   const copper=0xac7750,varnish=0x48625b;
   shade(x-.26,y+.011,z+1.31,3.89,3.52);
   put(x+.073,y+.077,z+1.39,2.74,.14,2.09,varnish,0,0,0,'metal');
   for(let side of [-1,1]){
    put(x+.073,y+.164,z+1.39+side*.91,2.74,.047,.118,0xcdb688);
    put(x+.073+side*1.27,y+.158,z+1.39,.142,.05,1.85,0xb39969)
   }
   put(x-2.71,y+.632,z+.42,.991,1.251,.814,varnish,0,0,0,'metal');
   put(x-2.71,y+1.287,z+.42,1.1,.132,.916,copper);
   put(x-2.71,y+.824,z+.842,.704,.15,.04,0x151e1e);
   put(x-2.71,y+.612,z+.842,.491,.15,.04,0xdcc59c);
   for(let j=0;j<5;j++)put(x-2.71,y+.339-j*.04,z+.85,.54,.016,.026,0x2c342e);
   pipe(x+2.69,y+1.61,z+.523,.12,3.12,metal);
   pipe(x+2.69,y+3.18,z+.523,.17,.14,copper);
   for(let a of [-.12,.12])beam(x+2.69,y+2.21,z+.523,x+2.69+a*7,y+.18,z+1.11,.058,smog);
   narrowFlag(x+2.68,y+2.69,z+.523,live?0x627969:0x924638);
   lighthouse(x+2.69,y+3.29,z+.523,live?0xb2ffcd:0xffa35d,false,1.58);
   glow(x+2.69,y+3.26,z+.523,.139,.139,.139,live?0xa0edbd:0xff8246);
   // The apartment opposite the depot uses the same three short calls as
   // the window in the RV. After repairs, the entire stairwell stays lit.
   for(let n=0;n<(live?4:1);n++)lighthouse(8-3.44+n*1.72,1.39,12.8,0xffcf83,false,2.38);
   if(live){
    lampPool(x+.24,y+.164,z+1.28,.89);
    lampPool(x-2.76,y,z+.63,.72);
    for(let a=0;a<4;a++)glow(x+1.92+a*.227,y+.78,z-1.472,.071,.09,.048,0x94efc4)
   }
   return [x+.073,y+.178,z+1.39]
  }
  function ship(x,z){
   // The lightship moors between two pontoons. A swept bow and curved stern
   // leave the promenade and forward cargo hatch clear of the wheelhouse.
   const navy=0x3a4544,red=0x99432d,cream=0xc9bba1;
   const outline=[[-4.57,-1.46],[-4.23,-1.94],[-3.2,-2.14],[1.9,-2.14],[3.38,-1.47],[4.43,-.57],[4.73,0],[4.43,.57],[3.38,1.47],[1.9,2.14],[-3.2,2.14],[-4.23,1.94],[-4.57,1.46]];
   const shape=new T.Shape(outline.map(([a,b])=>new T.Vector2(a,-b)));
   for(let [y,h,w,c] of [[.09,.61,.93,navy],[.604,.96,.986,red],[1.449,.27,1.028,black],[1.689,.12,1.044,cream],[1.795,.087,1,0x827361]]){
    const geo=new T.ExtrudeGeometry(shape,{depth:h,bevelEnabled:true,bevelSegments:2,bevelSize:.041,bevelThickness:.025});
    const hull=new T.Mesh(geo,new T.MeshStandardMaterial({color:c,roughness:.7,map:fleck}));
    hull.position.set(x,y,z);hull.rotation.x=-Q;hull.scale.set(w,w,1);hull.castShadow=true;hull.receiveShadow=true;world.add(hull)
   }
   for(let j=0;j<outline.length;j++){
    const [a,b]=outline[j],[d,e]=outline[(j+1)%outline.length];
    pipe(x+a,2.19,z+b,.065,.726,cream);
    for(const h of [2.21,2.53])beam(x+a,h,z+b,x+d,h,z+e,.053,cream)
   }
   // Deck lights and hull fittings. The lamp in the lantern room receives
   // power from the permanent shoreline link.
   for(let side of [-1,1]){
    for(let k=-3;k<=1;k++){
     pipe(x+k,1.1,z+side*2.136,.32,.091,0xb0a481,Q);
     pipe(x+k,1.1,z+side*2.182,.249,.089,black,Q);
     if(live&&k%2!==0)glow(x+k,1.1,z+side*2.24,.184,.164,.065,0xffd887)
    }
    for(let j of [-3.61,-.53,1.54]){
     beam(x+j,2.54,z+side*2.13,x+j,1.29,z+side*2.36,.058,black);
     pipe(x+j,1.18,z+side*2.31,.37,.81,black)
    }
    beam(x-4.41,2,z+side*1.29,x-5.38,1.24,z+side*4.46,.077,0x8e8068)
   }
   put(x-2.07,2.51,z,3.37,1.17,2.86,cream,0,0,0,'wall');
   put(x-2.07,3.13,z,3.53,.22,3.03,navy);
   put(x-2.07,3.71,z,3.26,1.1,2.71,0x334041);
   for(let i=-2;i<=2;i++){
    const px=x-2.07+i*.614;
    put(px,3.79,z+1.368,.533,.596,.039,live?0x987856:0x17252b);
    if(live)glow(px,3.79,z+1.41,.503,.564,.067);
    put(px-.284,3.69,z+1.41,.079,1.03,.079,cream)
   }
   put(x-2.07,4.31,z,3.69,.237,3.09,cream,0,0,0,'metal');
   put(x-2.07,4.52,z,2.94,.127,2.56,navy);
   for(let i of [-1,1]){
    put(x-2.07+i*1.57,3.73,z,.347,.72,2.21,0x1e2d33);
    if(live)glow(x-2.07+i*1.72,3.77,z,.083,.54,1.97,0xffca7d)
   }
   const mx=x-1.94;
   pipe(mx,5.295,z,1.094,1.437,red);
   pipe(mx,6.033,z,1.617,.199,cream);pipe(mx,6.607,z,1.06,.985,0x9d926f);
   pipe(mx,7.132,z,1.438,.15,red);pipe(mx,7.38,z,.756,.431,navy);
   for(let i=0;i<8;i++){
    const a=i*pi/4,dx=mx+.526*Math.cos(a),dz=z+.526*Math.sin(a);
    pipe(dx,6.607,dz,.078,1.075,black)
   }
   const lampMat=new T.MeshBasicMaterial({color:live?0xffe3ad:0x8e5134});
   const lamp=new T.Mesh(new T.CylinderGeometry(.528,.528,.85,24),lampMat);lamp.position.set(mx,6.61,z);world.add(lamp);
   const gleam=new T.Sprite(new T.SpriteMaterial({map:bloom,color:0xffc173,blending:T.AdditiveBlending,transparent:true,depthWrite:false}));
   gleam.position.set(mx,6.62,z+.573);gleam.scale.set(4.15,4.15,1);world.add(gleam);
   motions.push(t=>{
    const f=Math.pow(.5+.5*Math.sin(t*1.66),8);
    gleam.material.opacity=live?.43+.57*f:.04+.22*f;lampMat.color.setHex(live?0xffd796:0xbb6d3f).multiplyScalar(live?1+f*2.31:.33+.34*f)
   });
   pipe(x-3.51,5.64,z+1.2,.097,2.51,black);
   narrowFlag(x-3.48,6.34,z+1.2,0x8b3b32);
   put(x+1.6,1.992,z+.27,2.47,.187,2.19,navy,0,0,0,'metal');
   for(let i of [-1,1])put(x+1.59,2.089,z+.27+i*.947,2.35,.06,.114,cream);
   notice(1,x-2.03,2.57,z+1.445,2.97,-.09,0,0);
   if(live){lampPool(x+1.64,2,z+.31,.68);lighthouse(mx,5.19,z+.54,0xffe1a2,true)}
   return [x+1.61,2.094,z+.27]
  }
  function generatorBay(x,z){
   const red=0xa4583a,tan=0xb39368,teal=0x48625d;
   put(x,.16,z,10,.39,10,white,0,0,0,'wall');
   for(let j=0;j<19;j++)put(x-4.7+j*.519,.377,z+.21,.31,.031,.292,j%2?0xdaa74c:0x383736,0,.52);
   for(let s of [-1,1]){
    const x0=x+2.273*s,z0=z-2.19;
    pipe(x0,.598,z0,3.689,.474,black);pipe(x0,1.58,z0,3.365,1.53,teal);
    pipe(x0,2.312,z0,3.474,.241,tan);pipe(x0,2.482,z0,3.191,.16,black);
    for(let i=0;i<20;i++){
     const a=i*tau/20,xf=x0+1.674*Math.cos(a),zf=z0+1.674*Math.sin(a);
     put(xf,1.58,zf,.154,1.287,.188,red,0,-a);
     pipe(x0+1.587*Math.cos(a),2.483,z0+1.587*Math.sin(a),.119,.146,metal)
    }
    const rotor=new T.Group();rotor.position.set(x0,2.61,z0);world.add(rotor);
    for(let n=0;n<6;n++){
     const a=n*tau/6;
     const blade=new T.Mesh(new T.BoxGeometry(1.07,.094,.26),agedSteel);
     blade.rotation.set(.17,-a-.279,.039);blade.position.set(.826*Math.cos(a),0,.826*Math.sin(a));rotor.add(blade)
    }
    pipe(x0,2.76,z0,.88,.4,red);pipe(x0,3.046,z0,.52,.18,tan);
    if(live)motions.push(t=>{rotor.rotation.y=t*s*2.34});
    pipe(x+3.6*s,1.173,z+2.09,1.19,5.39,teal,Q);
    for(let j of [0,1,2,3])pipe(x+3.6*s,1.18,z+.184+j*1.397,1.336,.188,metal,Q);
    put(x+2.127*s,1.18,z+1.77,.775,1.71,.78,teal,0,0,0,'metal');
    for(let j=0;j<3;j++){
     const c=live?0xafedba:0xea9343;
     if(j===0||live)glow(x+2.127*s-.224+j*.215,1.632,z+2.185,.097,.109,.063,c);
     else put(x+2.127*s-.224+j*.215,1.632,z+2.185,.097,.109,.063,black)
    }
    for(let j=0;j<4;j++)put(x+2.127*s,.779+j*.129,z+2.172,.536,.064,.059,smog);
    put(x+4.5*s,3.086,z-2.94,.29,5.49,.28,smog,0,0,0,'metal');
    beam(x+4.48*s,4.29,z-2.94,x+2.99*s,5.74,z-2.94,.194,smog)
   }
   put(x,5.77,z-2.94,9.53,.26,.389,smog,0,0,0,'metal');
   put(x,.511,z+2.375,2.61,.292,2.23,teal,0,0,0,'metal');
   notice(2,x,5.744,z-2.633,4.932,-.08);
   for(let n=0;n<3;n++)lighthouse(x-1+n,4.76,z-2.62,live?0xaadcb3:0xda9a4a,false,1.51);
   if(live)lampPool(x,.594,z+2.34,.92);
   return [x,.675,z+2.375]
  }
  function dock(x,z){
   put(x,.34,z,10.28,.79,10.28,smog,0,0,0,'wall');put(x,.76,z,10.26,.09,10.26,snow?0xb5bdbc:0x969a99,0,0,0,'roof');
   for(let n=0;n<24;n++)put(x-4.7+n*.411,.838,z+4.71,.206,.052,.474,n%2?0xffcc88:0x2c322f,0,.62);
   for(let j of [-1,1]){
    pipe(x+j*4.72,1.05,z+3.98,.24,.69,0x513b2f);pipe(x+j*4.72,1.37,z+3.98,.37,.159,0xd1a45f)
   }
   if(Math.random()<.48)rubble(x-1.24,.84,z+3.61,18,.43,.97);
   for(let i=0;i<2;i++){
    const dx=x-2.95+i*5.89,c=choose([0x86513d,0x535e5b,0x50606c,0x706553]);
    put(dx,2.08,z-.35,2.59,2.58,6.31,c,0,0,0,'metal');put(dx,3.41,z-.35,2.61,.098,6.42,snow?white:c,0,0,0,'metal');
    shade(dx,.819,z-.21,7.12,11.57);
    put(dx+.42,2.33,z+2.83,.61,.27,.028,0xbaa781);
    for(let j=0;j<5;j++)put(dx+.222+j*.085,2.33,z+2.863,.042,.19,.015,0x474a46);
    for(let j=-6;j<=6;j++){
     put(dx,3.48,z-.35+j*.456,2.41,.06,.078,snow?0xb3bec1:smog);
     for(let side of [-1,1])put(dx+side*1.31,2.06,z-.35+j*.456,.053,2.37,.08,c)
    }
    for(let k of [-1,1])put(dx+k*.58,2.03,z+2.847,.076,2.32,.069,metal)
   }
   return .82
  }
  function turbine(x,z){
   put(x,.16,z,10,.39,10,white,0,0,0,'wall');
   for(let n=0;n<19;n++)put(x-4.7+n*.519,.374,z-.36,.31,.031,.292,n%2?0xdaa74c:0x383736,0,.52);
   for(let j=0;j<3;j++){
    put(x,1.24,z-3.4+j*1.33,9.65,.98,1,black,0,0,0,'metal');
    for(let side of [-1,1])for(let k=0;k<7;k++)put(x+side*4.24,1.22+k*.15,z-2.9+j*1.33,.91,.066,.037,smog);
    for(let k=-2;k<=2;k++)pipe(x+k*1.68,2.13,z-3.4+j*1.33,.41,1.29,metal)
   }
   for(let s of [-1,1]){
    for(let f of [-1,1])pipe(x+4*s,2.48,z+f*4,.19,4.71,smog);
    put(x+s*4,4.68,z,.26,.23,8.57,smog);
    pipe(x+2.98*s,1.19,z+2.1,1.24,5.26,smog,Q);
    for(let j of [0,1,2,3])pipe(x+2.98*s,1.19,z+.19+j*1.39,1.37,.157,metal,Q)
   }
   return .36
  }
  let landmarkPoint=null;
  const routes=[];
  for(let iz=-3;iz<=2;iz++)for(let ix=-3;ix<=2;ix++){
   const x=ix*16+8,z=iz*16+8,home=Math.abs(x)<31&&Math.abs(z)<24;
   let y;
   if(harbor){
    if(x===-8&&z===8){landmarkPoint=ship(x,z);routes.push(landmarkPoint);continue}
    y=dock(x,z);
    if((ix+iz)%3===0){
     const dx=x-3.66,dz=z+3.83;
     pipe(dx,2.91,dz,.72,4.91,rust);
     beam(dx,5.21,dz,dx+7.35,7.39,dz,.37,rust);
     beam(dx,4.63,dz,dx+7.35,6.81,dz,.21,0x6c503b);
     for(let j=0;j<13;j++){
      const a=dx+j*.561,b=5.22+.167*j;
      beam(a,b-.36+(j%2?.31:-.22),dz,a+.562,b+.167-.36+(j%2?-.223:.323),dz,.118,0x926445)
     }
     put(dx,4.77,dz,1.71,1.45,1.28,0xb48758,0,0,0,'metal');
     put(dx,4.93,dz+.67,1.55,.71,.11,0x242e30);
     beam(dx,5.25,dz,dx,7.67,dz,.22,rust);
     beam(dx,7.67,dz,dx+7.35,7.39,dz,.076,black);
     pipe(dx+7.35,5.73,dz,.054,3.41,black);put(dx+7.35,4.02,dz,.41,.52,.32,rust)
    }
   }else if(dam&&x===8&&z===8){landmarkPoint=generatorBay(x,z);routes.push(landmarkPoint);continue
   }else if(!home&&(iz===-2||iz===1)&&Math.abs(x)<25&&(!dam||x<0)){
    skeleton(x,z,(ix%2)===0);continue
   }else if(dam&&(ix+iz)%2===0)y=turbine(x,z);
   else if(!home&&(dam||Math.random()<.47)){
    for(let i=0;i<11;i++)spruce(x+rand(-6.1,6.1),z+rand(-6.1,6.1),rand(4,7.32));
    continue
   }else {
    const broken=(x!==-8||z!==8)&&(x===8&&z===8||Math.random()<.37);
    y=wornOffice(x,z,broken?5.04:x===-8&&z===8?4.13:choose([2.87,4.63,5.12]),broken)
   }
   if(!harbor&&!dam&&x===-8&&z===8)landmarkPoint=postalRoof(x,z,y);
   if(home)routes.push([x+rand(-.64,.64),y,z+1.4]);
   if(!harbor){
    for(let k=0;k<(dam?6:2);k++)spruce(x+choose([-1,1])*5.3,z+rand(-5,5),rand(2.31,5.23));
    if(Math.random()>.39)car(x+6.04,z+(x===-8&&z===8?rand(-3.7,-1.8):rand(-3,3)),rand(-.13,.13))
   }
   const dx=x+5.24,dz=z+5.16;
   pipe(dx,2.74,dz,.117,5.48,black);
   put(dx,5.46,dz,1.77,.09,.12,black);glow(dx+.73,5.36,dz,.58,.14,.29);if(night>.32)lampPool(dx+.56,harbor?.602:.043,dz,.98)
  }
  if(harbor){
   for(let j=-3;j<=3;j++){
    put(j*16,.24,0,5.96,.57,104,0x5f6867);
    for(let i=-38;i<=38;i++)put(j*16,.556,i,5.86,.052,.89,i%4===0?0x747c78:0x8a877b)
   }
   for(let i=-3;i<=3;i++)for(let k=-3;k<3;k++){
    put(k*16+8,.23,i*16,10.59,.55,5.96,0x797c76)
   }
  }else{
   for(let i=-2;i<=2;i++){
    const x=i*16-2.9;
    for(let z=-31;z<39;z+=13){
     pipe(x,2.76,z,.21,5.52,0x443c33);
     put(x,5.38,z,2.51,.097,.091,smog);
     for(let offset of [-1,0,1]){
      const xp=x+offset;
      beam(xp,5.58,z,xp,4.81,z+6.5,.038,black);
      beam(xp,4.81,z+6.5,xp,5.58,z+13,.038,black)
     }
    }
   }
  }
  // A few quiet human-sized silhouettes provide scale and motion in the
  // deserted intersections. All figures share one instanced draw call.
  function stragglers(){
   const horde=api.aftermath==='horde';
   const rows=[],map=[[1,15],[-6,16],[8,-.87],[4,-16],[-12,.67],[13,15.73]];
   for(let j=0;j<(horde?18:7);j++){
    const [x,z]=map[j%map.length];
    rows.push({x:x+(j>=6?rand(-3.6,3.6):0),z:z+rand(-1.22,1.22),speed:rand(.18,.44),phase:rand(0,tau),sign:choose([-1,1]),coat:choose([0x272522,0x393e39,0x48443d,0x645242,0x343637])})
   }
   const mesh=new T.InstancedMesh(new RoundedBoxGeometry(1,1,1,1,.19),new T.MeshStandardMaterial({roughness:1}),rows.length*10);
   const dummy=new T.Object3D();
   function update(t,initial=false){
    let j=0;
    for(const row of rows){
     const s=row.sign,u=row.phase+t*row.speed*5.23,x=row.x+Math.sin(t*row.speed*.29+row.phase)*3.28,z=row.z+.12*Math.sin(t*.34+row.phase);
     const height=harbor?.59:(api.aftermath==='flood'?.105:0),p=.041*Math.cos(u*2.1);
     const part=(a,y,b,w,h,d,m,rz=0)=>{
      dummy.position.set(x+s*a,y+height,z+b);dummy.rotation.set(0,0,rz*s);dummy.scale.set(w,h,d);dummy.updateMatrix();
      mesh.setMatrixAt(j,dummy.matrix);if(initial)mesh.setColorAt(j,new T.Color(m));j++
     };
     part(.09,1.117+p,0,.34,.73,.46,row.coat,-.31);
     part(.259,1.59+p,0,.24,.308,.248,0x7c6856,-.32);
     for(let a of [-1,1]){
      const q=a*Math.sin(u);
      part(.154+.12*q,1.206+p,a*.261,.144,.47,.139,row.coat,.38+q*.47);
      part(.313+.17*q,1.014+p,a*.262,.115,.367,.118,row.coat,.99+q*.58);
      part(-.052-.11*q,.64,a*.119,.167,.484,.158,black,-.185-.51*q);
      part(-.13-.19*q,.224,a*.122,.133,.479,.127,black,-.377-.31*q)
     }
    }
    mesh.instanceMatrix.needsUpdate=true
   }
   update(0,true);mesh.frustumCulled=false;world.add(mesh);motions.push(t=>update(t))
  }
  stragglers();
  if(!harbor){
   roadblock(-3.38,.062,15.61,.12);roadblock(4.23,.067,16.61,-.13);
   rubble(4.37,.078,15.26,24,.84,2.08);
   roadblock(-9.47,.094,-.74,.22);roadblock(8.51,.053,.56,-.14);
   rubble(-7.69,.088,.29,37,1.22,3.58);
   notice(5,-3.14,1.43,15.78,2.4,-.12,.11,-.061);
   const xx=-1.72;
   pipe(xx,2.96,-3.64,.281,5.84,0x655d51);
   beam(xx,5.81,-3.64,-1.04,6.37,-3.66,.167,0x62544b);
   beam(-1.04,6.37,-3.66,1.88,6.37,-3.68,.158,0x62544b);
   notice(3,.097,5.83,-3.57,2.71,-.098,0,.073);
   const where=dam?2:0;
   if(!dam){
    notice(where,-8,2.63,13.11,5.41,-.206,.03,-.03);
    for(let x of [-10.27,-5.74])put(x,2.35,12.94,.125,2.51,.19,0x4e4a41,0,0,0,'metal')
   }else{
    plume(11.06,1.77,9.87,1.94,false);
    for(let i=-2;i<4;i++)for(let j=0;j<3;j++){
     const xx=i*5.2+j*1.42;
     if(live){glow(xx,.97,-.34,.27,.16,.16);lampPool(xx,.052,-.35,.36)}
     pipe(xx,.477,-.34,.102,.94,metal)
    }
   }
   alertLamp(-2.73,5.54,13.11);
   lampPool(-2.28,.073,13.1,.92);
   if(!dam)fire(12.161,.093,12.88,.83);
   else fire(-5.45,.083,15.04,.85);
   fire(-7.46,.109,.43,1.14);
   for(let j=0;j<5;j++){
    const a=-14.3+j*6.88,b=rand(-1.3,1.1);
    if(Math.abs(a)<3.1)continue;
    car(a,b,rand(.98,1.75))
   }
   if(api.aftermath==='flood'){buildWater(.148);notice(4,2.24,1.37,13.34,2.67,-.23,-.18,.16)}
  }else{
   buildWater(.286);
   lampPool(-2.13,.606,13.11,.96);
   for(const s of [-1,1])for(let i=-4;i<=4;i++){
    const x=s*2.64,z=i*4.88+1.58;
    pipe(x,.834,z,.091,.57,black);
    if(live){glow(x,1.132,z,.184,.153,.151,s>0?0xf5b368:0x8cd5b1);lighthouse(x,1.146,z,s>0?0xffbf6e:0x87dfb3,true,1.145)}
   }
   for(let j=0;j<3;j++){
    roadblock(-4.34+rand(-.69,.43),.61,-16+j*16,-.19);
    for(let n=-2;n<=2;n++){
     const a=n*16-2.71,z=-16+j*16;
     pipe(a,1.33,z,.31,1.72,0x503d34);pipe(a,2.029,z,.32,.189,0xb49155)
    }
   }
   alertLamp(4.42,7.67,11.8);fire(-6.33,.859,-4.76,.67);
   for(let i=0;i<17;i++){
    const z=rand(-16.81,17.4);lifebuoy(-2.36,.662,z)
   }
  }
  if(ash)fire(-2.16,harbor?.66:.15,9.34,.71);
  if(api.aftermath==='storm'){
   // A live insulator still arcs occasionally on the downed line.
   const sample=new T.Sprite(new T.SpriteMaterial({map:bloom,transparent:true,blending:T.AdditiveBlending,color:0xc2e5ff,depthWrite:false}));
   sample.position.set(-2.84,5.37,8.12);sample.scale.set(2.28,2.28,1);world.add(sample);
   let pulse=.36;
   motions.push((t,dt)=>{
    if(t>pulse){pulse=t+rand(3.1,6.21);sample.material.opacity=1;if(Math.hypot(cx+2.84,cz-8.12)<18)cue('droneArc')}
    else sample.material.opacity*=Math.exp(-dt*7.51)
   })
  }
  // Patches of moving ground fog cross roads and quays, with much denser
  // wind-carried fringes at a recent ash fall or an ice front.
  const wisps=[];
  for(let j=0;j<27;j++){
   const q=new T.Sprite(new T.SpriteMaterial({map:soot,transparent:true,color:ash?0x85735c:snow?0xdde3e3:0xa6b7bb,depthWrite:false,opacity:(night>.5?.093:.143)*(ash?1.54:1)}));
   q.scale.set(rand(13.5,24.3),rand(2.6,6.8),1);world.add(q);
   wisps.push({q,x:rand(-32,32),z:rand(-29,22),y:rand(1.17,8.04),v:rand(.57,2.46)})
  }
  motions.push(t=>{
   for(const {q,x,z,y,v} of wisps)q.position.set(cx+((x+32-t*v)%64+64)%64-32,y+.26*Math.sin(t+v),cz+z)
  });
  // A disused office skyline outside the playable district.
  for(let i=0;i<59;i++){
   const x=rand(-81,81),z=rand(-71,-52),h=rand(7,34);
   put(x,h/2,z,rand(6,11),h,rand(6,11),choose([0x636e73,0x798185,0x838384]))
  }
  for(const [type,list] of Object.entries(buckets)){
   const mesh=new T.InstancedMesh(shapes[type]||shapes.box,({glow:lightMat,leaf,shadow,halo,wall:concrete,metal:agedSteel,roof:tar})[type]||litMat,list.length);
   mesh.castShadow=mesh.receiveShadow=!['glow','halo','shadow','leaf'].includes(type);
   list.forEach(([matrix,col],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,col)});
   world.add(mesh)
  }
  // Snapshot all sorting decisions on launch. Approaching a marker never
  // changes its contents, so the player can plan what to bring home.
  // The carrier and tie-downs share a pick-up point, but the contents,
  // loading frame and district colours are visible even with the pins off.
  function regionalPallet(q){
   const wear=grunge('metal',512);
   const coat=new T.MeshStandardMaterial({color:[0xab795f,0x7298a7,0xb18648][S.site],roughness:.55,metalness:.29,map:wear,bumpMap:wear,bumpScale:.0014});
   const canvas=canvasMap(512,512,(c,w,h)=>{
    c.drawImage(fleck.image,0,0,w,h);
    for(let j=0;j<w;j+=4){
     c.fillStyle=j%8?'#38280c4d':'#40271128';c.fillRect(j,0,2,h);
     c.fillStyle=j%8?'#38280c31':'#4027114a';c.fillRect(0,j,w,1)
    }
   });
   const skin=harbor||dam?fleck:canvas;
   const matte=new T.MeshStandardMaterial({color:[0xd6c5a0,0xadbfbe,0xcb814a][S.site],map:skin,bumpMap:skin,bumpScale:.003,roughness:dam?.4:.61,metalness:harbor?.58:dam?.47:.08});
   const band=new T.MeshStandardMaterial({color:0x584d39,map:canvas,bumpMap:canvas,bumpScale:.003,roughness:.84});
   const buckle=new T.MeshStandardMaterial({color:0xc0ad89,map:fleck,roughness:.39,metalness:.54});
   const stripe=new T.MeshStandardMaterial({color:0x8cc2c4,emissive:0x3d575e,map:fleck,roughness:.54});
   function drum(x,y,z,r,h,m){
    const roll=new T.Mesh(new T.CylinderGeometry(r,r,h,32),m);
    roll.position.set(x,y,z);roll.rotation.z=Q;roll.castShadow=roll.receiveShadow=true;q.add(roll);return roll
   }
   for(const d of [-1,1]){
    piece(q,d*.55,.065,0,.155,.127,1.28,graphite,.014);
    piece(q,d*.792,.56,0,.05,.88,1.24,coat,.022);
    for(const side of [-1,1])piece(q,d*.77,.56,side*.62,.096,.898,.064,steel,.009)
   }
   piece(q,0,.158,0,1.655,.087,1.3,steel,.014);
   if(harbor){
    for(const x of [-.42,0,.42]){
     for(const y of [.25,.562,.878])piece(q,x,y,0,.389,.074,1.23,matte,.009);
     piece(q,x,.56,0,.059,.63,1.159,steel,.01)
    }
   }else if(dam){
    for(const x of [-.36,.36]){
     drum(x,.558,0,.263,.53,band);
     for(let j=0;j<12;j++)drum(x-.225+j*.041,.56,0,.328,.036,matte);
     for(const side of [-1,1])drum(x+side*.277,.558,0,.354,.05,coat)
    }
   }else{
    for(const s of [-1,1]){
     drum(0,.44,s*.34,.235,1.52,matte);
     for(const d of [-1,1])drum(.43*d,.44,s*.34,.247,.092,band)
    }
    drum(0,.703,0,.23,1.516,coat);
    for(const d of [-1,1])drum(.43*d,.703,0,.24,.09,band)
   }
   piece(q,0,.973,0,1.73,.085,1.32,coat,.025);
   for(const d of [-1,1]){
    for(const s of [-1,1]){
     const tx=s*.567;
     piece(q,tx,.586,d*.677,.08,.909,.031,band,.006);
     piece(q,tx,.584,d*.699,.116,.148,.036,buckle,.009);
     piece(q,tx,.583,d*.72,.083,.098,.015,steel,.004);
     piece(q,tx,.606,d*.733,.101,.021,.013,buckle,.003);
     piece(q,s*.289,1.021,d*.552,.392,.01,.048,stripe,.004);
     piece(q,s*.284,.958,d*.662,.374,.036,.017,stripe,.004);
     piece(q,s*.824,.49,d*.404,.036,.572,.047,buckle,.012);
     piece(q,tx,1.036,d*.623,.124,.046,.097,buckle,.007)
    }
    piece(q,d*.567,1.033,0,.082,.028,1.371,band,.006);
    piece(q,d*.823,.614,0,.033,.394,.628,steel,.014);
    for(let i=-2;i<=2;i++)piece(q,d*.85,.605+i*.063,0,.024,.028,.448,coat,.007);
    piece(q,d*.77,.993,0,.066,.089,1.343,steel,.012);
    piece(q,d*.45,.28,.656,.23,.065,.033,coat,.004)
   }
   const plate=canvasMap(448,256,c=>{
    c.fillStyle='#d2caa9';c.fillRect(0,0,448,256);
    c.fillStyle=c.strokeStyle='#303c3c';c.lineWidth=5;c.strokeRect(11,11,426,234);
    c.fillRect(14,14,420,53);c.textAlign='center';c.font='bold 31px monospace';c.fillStyle='#e6dbc3';c.fillText('CARGO   /   07',224,51);
    c.fillStyle='#2b3735';c.font='bold 70px monospace';c.fillText(['SL 07','BH 09','CL 11'][S.site],149,151);
    c.font='bold 49px sans-serif';c.fillText(['绒毡','船材','铜线'][S.site],342,147);
    for(let i=44;i<405;i+=7)c.fillRect(i,176,1+(i*3)%6,41);
    c.globalCompositeOperation='multiply';c.globalAlpha=.54;c.drawImage(wear.image,0,0,448,256)
   });
   const tag=new T.MeshStandardMaterial({map:plate,roughness:.65,metalness:.08});
   // Support the enamel tag on a steel rail attached to both corners.
   piece(q,0,.55,.64,1.577,.13,.043,steel,.006);
   piece(q,0,.55,.674,.62,.353,.036,buckle,.016);
   piece(q,0,.55,.697,.581,.32,.012,tag);
   piece(q,0,1.02,-.275,.535,.012,.266,tag);
   for(const d of [-1,1]){
    piece(q,.174*d,1.077,0,.055,.124,.077,steel,.009);
    for(const s of [-1,1]){
     const rivet=new T.Mesh(new T.CylinderGeometry(.011,.011,.013,10),graphite);
     rivet.rotation.x=Q;rivet.position.set(.27*d,.55+.139*s,.706);q.add(rivet)
    }
   }
   piece(q,0,1.134,0,.403,.052,.077,buckle,.012);
   q.traverse(o=>{if(o.isMesh)o.castShadow=true})
  }
  const choices=workshopMod.crates.slice();
  for(let i=choices.length-1;i>0;i--){let k=rand(0,i+1)|0;[choices[i],choices[k]]=[choices[k],choices[i]]}
  choices.unshift(['local',1]);
  // Reserve one roof for the landmark even after its unique chest is gone.
  // The eight ordinary crates stay available on every flight.
  const order=[0,1,2,3,4,5,6,7].filter(i=>i!==(dam?6:5));
  order.splice(choose([0,1,2,3]),1);
  const locations=[[0,harbor?.61:api.aftermath==='flood'?.168:.01,10.25],...order.map(i=>routes[i]),[rand(-.8,.8),harbor?.61:api.aftermath==='flood'?.17:.014,-15.86]];
  locations.forEach(([x,y,z],i)=>{
   const [kind,n]=choices[i],q=groupAt(x,y,z);
   q.rotation.y=rand(-.38,.38);
   const footShadow=new T.Mesh(new T.PlaneGeometry(3.94,3.17),new T.MeshBasicMaterial({map:bloom,color:0x101617,transparent:true,opacity:.83,fog:false,depthWrite:false}));
   footShadow.position.y=.013;footShadow.rotation.x=-Q;q.add(footShadow);
   const local=kind==='local';
   if(local)regionalPallet(q);
   else{
   piece(q,0,.46,0,1.63,.87,1.24,amber,.064);
   piece(q,0,.927,0,1.7,.17,1.29,steel,.03);
   for(let dx of [-.51,.51])piece(q,dx,.52,0,.135,1.049,1.35,graphite);
   piece(q,0,1.047,0,.61,.069,.24,signal);
   piece(q,0,.53,.642,.61,.27,.039,shell);
   }
   const pin=document.createElement('button');pin.className='pin';
   const text=local?workshopMod.freight[S.site].name:stores[kind]+' ×'+n;
   pin.innerHTML='<span>'+text+'</span>';pin.ariaLabel='自动回收'+text;
   const data={x,y,z,q,pin,text,kind,n,found:false};
   if(local){localSpot=data;data.height=1.16;pin.classList.add('freight')}
   spots.push(data);$('airPins').appendChild(pin);
   pin.onclick=()=>select(data)
  });
  function specialCase(point,isSalvage){
   const [x,y,z]=point,q=groupAt(x,y,z);
   const name=isSalvage?'salvage':'quest';
   const theme=isSalvage?0x3a7772:harbor?0x447480:dam?0xb27535:0xae3428;
   const base=new T.MeshStandardMaterial({color:theme,roughness:.48,map:fleck});
   const hardware=new T.MeshStandardMaterial({color:0xb8ac91,metalness:.37,roughness:.46});
   const paint=new T.MeshStandardMaterial({color:0xe4d2a1,roughness:.56});
   const floor=new T.Mesh(new T.PlaneGeometry(3.21,2.81),new T.MeshBasicMaterial({color:0x101715,map:bloom,transparent:true,fog:false,opacity:.82,depthWrite:false}));
   floor.rotation.x=-Q;floor.position.set(x,y+.005,z);world.add(floor);
   piece(q,0,.483,0,1.633,.847,1.167,base,.076);
   piece(q,0,.127,0,1.686,.143,1.216,steel,.035);
   piece(q,0,.873,0,1.664,.089,1.216,graphite,.03);
   piece(q,0,1.001,0,1.734,.213,1.254,base,.042);
   for(let a of [-1,1]){
    piece(q,.644*a,.481,0,.105,.751,1.21,hardware,.021);
    piece(q,.681*a,.909,.66,.153,.231,.091,hardware,.019);
    piece(q,.681*a,.924,.708,.076,.131,.026,graphite,.007);
    piece(q,.647*a,1.115,0,.138,.048,1.142,paint,.012);
    for(let side of [-1,1]){
     piece(q,.806*a,.482,.52*side,.074,.683,.163,steel,.017);
     piece(q,.806*a,1.003,.542*side,.109,.169,.203,hardware,.022)
    }
   }
   const typ=isSalvage?'RECOVERY':harbor?'NORTH HARBOUR':dam?'TURBINE ROOM':'NORTH POST';
   const panelTex=canvasMap(384,192,(c,w,h)=>{
    c.fillStyle=isSalvage?'#345851':harbor?'#1c404e':dam?'#704422':'#982c21';c.fillRect(0,0,w,h);
    c.strokeStyle=c.fillStyle='#f5e5b8';c.lineWidth=6;c.strokeRect(5,5,w-10,h-10);
    c.beginPath();
    if(isSalvage){
     c.arc(192,77,50,0,tau);c.stroke();c.fillRect(137,68,110,18);c.fillRect(183,22,18,110)
    }else if(harbor){
     c.arc(192,43,14,0,tau);c.moveTo(192,57);c.lineTo(192,126);
     c.moveTo(153,65);c.lineTo(231,65);c.moveTo(136,81);c.bezierCurveTo(141,135,243,135,248,81);c.lineWidth=9;c.stroke()
    }else if(dam){
     c.moveTo(212,23);c.lineTo(148,85);c.lineTo(186,85);c.lineTo(168,136);c.lineTo(236,68);c.lineTo(197,68);c.closePath();c.fill()
    }else{
     c.strokeRect(111,32,162,94);c.moveTo(113,35);c.lineTo(192,88);c.lineTo(271,35);c.moveTo(113,124);c.lineTo(163,76);c.moveTo(271,124);c.lineTo(222,76);c.stroke()
    }
    c.font='bold 28px Georgia';c.textAlign='center';c.fillText(typ,w/2,169,329)
   });
   const label=new T.MeshStandardMaterial({map:panelTex,roughness:.65});
   const orna=new T.Mesh(new T.PlaneGeometry(.967,.482),label);orna.rotation.x=-Q;orna.position.set(0,1.116,.21);q.add(orna);
   const front=orna.clone();front.rotation.x=0;front.position.set(0,.519,.589);q.add(front);
   for(let a of [-1,1])piece(q,.191*a,1.174,-.253,.048,.139,.059,hardware,.012);
   piece(q,0,1.237,-.253,.421,.058,.059,steel,.019);
   piece(q,0,1.003,.646,.22,.067,.038,isSalvage?pilotLight:signal,.012);
   const pin=document.createElement('button'),text=isSalvage?aftermathTitle:siteTitle;
   pin.className='pin '+name+(!isSalvage&&place.marked?' mark':'');
   pin.dataset.target=name;pin.ariaLabel='自动回收'+text;
   const nameSpan=document.createElement('span');nameSpan.textContent=text;pin.append(nameSpan);
   const a={x,y,z,q,pin,text,special:name,found:false,floor};
   if(isSalvage)salvageSpot=a;else questSpot=a;
   spots.push(a);$('airPins').appendChild(pin);pin.onclick=()=>select(a);
   const ring=new T.Mesh(new T.RingGeometry(1.376,1.415,52),new T.MeshBasicMaterial({color:isSalvage?0x8fd6bd:0xffbc83,transparent:true,side:T.DoubleSide,depthWrite:false}));
   ring.rotation.x=-Q;ring.position.set(x,y+.019,z);world.add(ring);
   motions.push(t=>{
    ring.visible=!a.found&&crane?.item!==a;
    ring.material.opacity=(place.marked?.64:.413)+.218*Math.sin(t*3.68);
    if(api.aftermath==='flood'&&isSalvage&&!harbor&&a===salvageSpot&&crane?.item!==a&&!a.found){
     q.position.y=y+.029*Math.cos(2.46*t);q.rotation.z=.041*Math.sin(t*1.78)
    }
   })
  }
  const dry=harbor?.593:api.aftermath==='flood'?.192:.018;
  if(!place.found)specialCase(landmarkPoint,false);
  if(place.salvage)specialCase([harbor?1.41:dam?-.21:.91,dry,-5.19],true);
  }
  claw=groupAt(0,0,0);claw.visible=false;
  piece(claw,0,.072,0,.42,.173,.343,steel,.039);
  piece(claw,0,.188,0,.17,.127,.22,amber,.029);
  piece(claw,0,.063,.18,.216,.063,.029,pilotLight);
  prongs=[];
  for(let s of [-1,1]){
   const finger=new T.Group();finger.position.set(.141*s,.06,0);claw.add(finger);prongs.push(finger);
   piece(finger,.023*s,-.108,0,.078,.223,.139,steel,.016);
   piece(finger,-.024*s,-.211,0,.149,.069,.123,amber,.011)
  }
  vehicle=groupAt(0,8.52,0);rotors=[];
  piece(vehicle,0,0,0,1.21,.476,1.66,graphite,.142);
  piece(vehicle,0,.205,-.087,1.139,.34,1.58,shell,.147);
  piece(vehicle,0,.394,.08,.699,.068,.86,steel,.036);
  piece(vehicle,0,.439,.26,.386,.034,.084,pilotLight);
  piece(vehicle,0,-.267,-.73,.51,.44,.467,graphite,.099);
  for(let i=0;i<6;i++)piece(vehicle,0,.433,-.261+i*.071,.54,.038,.031,graphite);
  const disc=new T.MeshBasicMaterial({color:0x293134,opacity:.223,side:T.DoubleSide,transparent:true,depthWrite:false});
  for(let a of [-1,1]){
   piece(vehicle,.49*a,-.382,0,.093,.48,.117,graphite);
   piece(vehicle,.49*a,-.611,0,.109,.124,1.226,graphite,.047);
   for(let b of [-1,1]){
    const x=a*1.33,z=b*1.13;
    piece(vehicle,x*.59,.028,z*.62,1.42,.182,.193,steel,.054).rotation.y=-a*b*.69;
    piece(vehicle,x,.124,z,.36,.36,.36,graphite,.12);
    piece(vehicle,x,-.039,z,.175,.104,.395,b>0?signal:pilotLight,.023);
    const rotor=new T.Mesh(new T.CircleGeometry(.865,28),disc);rotor.rotation.x=-Q;rotor.position.set(x,.422,z);vehicle.add(rotor);
    const blade=piece(vehicle,x,.43,z,1.727,.041,.113,disc);rotors.push(blade);
    piece(vehicle,x,.433,z,.126,.082,.129,shell,.03)
   }
  }
  // Tracking pool and winch line are projected at the current cargo level.
  pivot=new T.Mesh(new T.RingGeometry(.76,.806,48),new T.MeshBasicMaterial({color:0xffde93,side:T.DoubleSide,transparent:true,opacity:.75}));
  pivot.rotation.x=-Q;world.add(pivot);
  winch=piece(world,0,0,0,.04,1,.04,steel);winch.visible=false;
  const samples=high?3680:1990,p=new Float32Array(samples*3);
  for(let i=0;i<p.length;i+=3){p[i]=rand(-19,19);p[i+1]=rand(0,24);p[i+2]=rand(-27,15)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(p,3));
  const flakes=canvasMap(64,64,(c,w,h)=>{
   if(snow){
    const g=c.createRadialGradient(32,32,0,32,32,32);
    g.addColorStop(0,'white');g.addColorStop(.35,'white');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w,h)
   }else{c.beginPath();c.moveTo(33,0);c.lineTo(27,64);c.strokeStyle='white';c.lineWidth=4;c.stroke()}
  });
  const mat=new T.PointsMaterial({map:flakes,color:ash?0xe6c591:0xe4edf2,transparent:true,opacity:snow?.8:.51,size:snow?.128:.52,depthWrite:false});
  weatherMesh=new T.Points(geo,mat);weatherMesh.frustumCulled=false;world.add(weatherMesh);
  pass=high?surveyPass():null;
  renderer.shadowMap.needsUpdate=true
 }
 function setView(yes){
  cockpit=!!yes;leveling=false;
  const b=$('airView');
  b.setAttribute('aria-pressed',String(cockpit));
  b.innerHTML=(cockpit?'跟随视角':'机载视角')+' <kbd>V</kbd>';
  $('airNav').hidden=$('airSight').hidden=!cockpit;
  $('airHint').textContent=cockpit?'拖动转向 · 滚轮或 Q / R 升降':'点物资标签或地图标记自动回收';
  if(!cockpit){flyYaw=0;flyPitch=-.53;altGoal=8.69;dragEye=null}
  else{
   const focus=aim||(!questSpot?.found&&questSpot?questSpot:!salvageSpot?.found?salvageSpot:null);
   if(focus){
    flyYaw=Math.atan2(cx-focus.x,cz-focus.z);
    flyPitch=clamp(-Math.atan2(altitude-focus.y-1.19,Math.hypot(cx-focus.x,cz-focus.z)),-1.18,-.233)
   }
  }
  if(tide){
   flyYaw=0;flyPitch=-.117;
   $('airHint').textContent='拖动环视 · Q / R 升降 · Esc 返航';
   scenic(false)
  }
  vehicle.visible=!cockpit
 }
 function scenic(on){
  pane.classList.toggle('scenic',on);
  $('airView').setAttribute('aria-pressed',String(on));
  $('airView').innerHTML=(on?'显示界面':'净景')+' <kbd>V</kbd>'
 }
 function updateCamera(dt,t){
  const aspect=innerWidth/innerHeight;
  eye.aspect=aspect;
  if(examining){
   const at=localSpot.q.position,a=localSpot.q.rotation.y+orbit;
   const r=3.14,low=innerHeight<490;
   eye.position.set(at.x+Math.sin(a)*r,at.y+1.695,at.z+Math.cos(a)*r);
   eye.lookAt(at.x,at.y+(low?.278:.35),at.z);
   eye.fov=2*Math.atan(Math.max(low?2.78:2.42,2.67/aspect)/6.29)*180/pi;
   eye.updateProjectionMatrix();eye.updateMatrixWorld();return
  }
  if(cockpit){
   // A gimbal inside the forward lip of the airframe. Looking around never
   // rolls the horizon. The hook remains visible below the lens on approach.
   const turn=(key.ArrowLeft?1:0)-(key.ArrowRight?1:0);
   const tilt=(key.ArrowUp?1:0)-(key.ArrowDown?1:0);
   if(turn||tilt){flyYaw+=turn*dt*1.63;flyPitch=clamp(flyPitch+tilt*dt*1.27,-1.537,.073)}
   const focus=crane?.item||aim;
   if(turn||tilt||dragEye||focus)leveling=false;
   if(leveling){
    flyPitch=lerp(flyPitch,tide?-.14:-.53,1-Math.exp(-dt*3.73));
    if(Math.abs(flyPitch+.53)<.003)leveling=false
   }
   if(!dragEye&&!turn&&!tilt&&focus?.pin){
    const d=Math.hypot(focus.x-cx,focus.z-cz),f=1-Math.exp(-dt*8.1);
    if(d>.89){
     const offset=Math.atan2(cx-focus.x,cz-focus.z)-flyYaw;
     flyYaw+=Math.atan2(Math.sin(offset),Math.cos(offset))*f
    }
    const down=-Math.atan2(altitude-focus.y-(tide?.83:1.08),d);
    flyPitch=lerp(flyPitch,clamp(down,-1.516,-.08),f)
   }
   eye.fov=aspect<1?83:68;
   eye.position.set(cx+.207*Math.sin(flyYaw),vehicle.position.y-.372,cz+.207*Math.cos(flyYaw));
   eye.rotation.set(flyPitch,flyYaw,0,'YXZ');
   const degree=(Math.round(-flyYaw*180/pi)%360+360)%360;
   $('airNav').textContent=['北','东北','东','东南','南','西南','西','西北'][Math.round(degree/45)%8]+' '+String(degree).padStart(3,'0')+'°　'+altitude.toFixed(1)+' m';
  }else{
   const zoom=aspect<1?1.26:1;
   eye.fov=aspect<1?58:50;
   eye.position.set(cx,5+13.2*zoom,cz+13.6*zoom);
   eye.lookAt(cx,5,cz)
  }
  eye.updateProjectionMatrix();eye.updateMatrixWorld()
 }
 function showTasks(){
  const mark=$('airQuest'),after=$('airSalvage');
  mark.hidden=!questSpot;after.hidden=!salvageSpot;
  $('airLocal').hidden=!localSpot;$('airList').hidden=!!tide;
  $('airPicks').replaceChildren();list(false);
  if(localSpot){
   const district=workshopMod.freight[S.site];
   $('airLocal').innerHTML='<b>'+district.name+'</b><em></em>';
   const head=document.createElement('small');
   head.textContent=cap+' 格货舱　·　返航用 6 电 / 2 小时';
   $('airPicks').append(head);
   for(const [key] of [['local'],...workshopMod.crates]){
    const item=spots.find(a=>a.kind===key),button=document.createElement('button');
    button.dataset.box=key;button.textContent=key==='local'?district.name+'　'+joinGoods(district.goods):item.text;
    item.option=button;button.onclick=()=>{list(false);select(item)};$('airPicks').append(button)
   }
   const note=document.createElement('small');
   note.textContent=S.freight&(1<<S.site)?'已留样 · 本线每趟多带 1 '+district.stock:'首箱留样 · 本线每趟多带 1 '+district.stock;
   $('airPicks').append(inspect,note)
  }
  if(questSpot){
   mark.className=place.marked?'mark':'';
   mark.innerHTML='<b>'+sitePlace+'</b><em></em>';mark.ariaLabel='回收'+siteTitle
  }
  if(salvageSpot){
   after.className='';
   const label=document.createElement('b');label.textContent=aftermathTitle;
   after.replaceChildren(label,document.createElement('em'));after.ariaLabel='回收'+aftermathTitle
  }
  refreshTasks()
 }
 function refreshTasks(){
  function task(a,id){
   if(!a)return;
   const b=$(id),d=Math.hypot(a.x-cx,a.z-cz);
   const status=a.found?'已入舱':crane?.item===a?'吊运中':d<reach()?'可收取':(aim===a?'飞往 ':place.marked&&a===questSpot?'已标记 ':'')+Math.ceil(d)+' m';
   const tag=b.lastElementChild;
   if(tag.textContent!==status)tag.textContent=status;
   b.disabled=a.found||!!crane||count>=cap;
   b.classList.toggle('done',a.found)
  }
  task(questSpot,'airQuest');task(salvageSpot,'airSalvage');task(localSpot,'airLocal');
  if(localSpot)inspect.disabled=!!crane||localSpot.found||count>=cap;
  if(!$('airPicks').hidden)for(const a of spots)if(a.option){
   a.option.disabled=a.found||!!crane||count>=cap;
   if(a.found&&a.option.dataset.on!=='true')a.option.dataset.on='true'
  }
 }
 function lift(dt,t){
  const m=crane.item,special=!!m.special;
  const r=crane.t=Math.min(1,crane.t+dt*(special?.713:1.128)),h=vehicle.position.y-.56;
  const smooth=a=>{a=clamp(a,0,1);return a*a*(3-2*a)};
  const drop=smooth(r/.306),winchUp=smooth((r-.398)/.602),grip=smooth((r-.266)/.118);
  const shrink=smooth((r-.77)/.23);
  const top=m.height??(special?1.277:1.072);
  const liftHeight=h-top*.51;
  const sx=(special?.109:.053)*Math.sin(r*9.3)*Math.sin(pi*winchUp);
  const x=lerp(m.x,cx,winchUp)+sx,z=lerp(m.z,cz,winchUp)-.08*Math.sin(winchUp*pi);
  const y=lerp(m.y,liftHeight,winchUp);
  m.q.position.set(x,y,z);m.q.scale.setScalar(1-.54*shrink);
  m.q.rotation.z=sx*.72;
  m.q.rotation.x=.048*Math.sin(winchUp*pi*2.2);
  if(m.floor)m.floor.material.opacity=(1-winchUp)*.82;
  if(!crane.latched&&grip>.55){crane.latched=true;if(special)cue('latch')}
  claw.visible=true;
  const tip=hitPoint.set(x,y+top*m.q.scale.y,z-(special&&!tide?.253:0)*m.q.scale.y);
  const base=advancePoint.set(cx,h,cz);tip.lerp(base,1-drop);
  claw.position.copy(tip);
  claw.scale.setScalar(1-.53*shrink);
  for(let i=0;i<2;i++)prongs[i].rotation.z=(i?1:-1)*(.82-.93*grip);
  winch.visible=true;winch.position.copy(base).lerp(tip,.5);winch.scale.y=Math.max(.013,tip.distanceTo(base));
  winch.quaternion.setFromUnitVectors(V(0,1,0),base.sub(tip).normalize());
  if(r>=1)stow()
 }
 function alertText(s,n=2100){
  const box=$('airLabel');box.style.opacity=1;box.textContent=s;toastEnd=performance.now()+n
 }
 function updateBag(){
  if(tide){
   $('airCount').textContent=S.pierTaken?'重访 · 不耗电':count?'维修箱已入舱':'回收 1 箱 · 6 电量';
   $('airCargo').textContent=S.pierTaken?'随时返航':count?'返航后入库':'空返免费 · 带回用 2 小时';
   return
  }
  $('airCount').textContent='货舱　'+count+' / '+cap;
  $('airOrder').textContent='货单　'+count+'/'+cap;
  const content=[localBox&&workshopMod.freight[S.site].name,expedition&&siteTitle,salvage&&aftermathTitle,...Object.entries(loot).map(([k,v])=>stores[k]+' '+v)].filter(Boolean);
  $('airCargo').textContent=content.join(' · ')||(firstRide.quiet?'尚未装载':'等已入舱再返航');$('airCargo').title=content.join(' · ')
 }
 function select(item){
  if(!api.active||crane||!item||item.found||count>=cap)return;
  if(Math.hypot(item.x-cx,item.z-cz)<reach())return pickup(item);
  aim=item;note([392],.016);alertText('自动飞往 '+item.text+'　·　手动飞行可接管',1700)
 }
 function pickup(item){
  if(!item||crane||count>=cap||item.found)return;
  aim=null;crane={item,t:0,latched:false};vx=vz=0;item.pin.hidden=true;
  cue('winch')
 }
 function stow(){
  const a=crane.item;a.q.visible=false;a.found=true;
  if(a.special==='quest')expedition=true;
  else if(a.special==='salvage')salvage=true;
  else if(a===localSpot)localBox=true;
  else if(!tide)loot[a.kind]=(loot[a.kind]||0)+a.n;
  if(a.floor)a.floor.visible=false;
  claw.visible=false;
  leveling=cockpit&&flyPitch<-.82;
  count++;updateBag();cue('retrieve');crane=null;winch.visible=false;closeBy=null;
  if(count>=cap){
   alertText('货舱已满，正在返航');
   homeTimer=setTimeout(returnHome,1630)
  }else if(a===questSpot&&typeof landmarks!=='undefined'){
   const l=landmarks[S.site];alertText(l.part+'已入舱　·　返航后按 B 接通'+l.work,3900)
  }else alertText('已收取　'+a.text,1450)
 }
 function returnHome(){
  if(!api.active)return;
  // Esc can abort an unfinished bridge lift. A fully stowed crate is
  // delivered exactly once, even if the player beats the auto-return timer.
  // Only committed lifts count. An early return cannot teleport an
  // unlatched pallet, nor discard anything already in the hold.
  if(crane?.latched&&!tide)stow();
  clearTimeout(homeTimer);examine(false);
  api.active=false;cue('land');api.thrust=api.roll=0;api.cable=false;pane.hidden=true;$('airPins').replaceChildren();
  clearKeys();
  // Explicitly release all temporary geometries, maps, shadow maps and
  // instance attributes. Shared RV materials and render targets are untouched.
  const clean=new Set();
  world.traverse(o=>{
   if(o.isLight||o.isInstancedMesh)clean.add(o);
   if(o.geometry)clean.add(o.geometry);
   if(o.material){clean.add(o.material);if(o.material.map)clean.add(o.material.map)}
  });
  for(let o of clean)o.dispose?.();
  pass?.dispose();pass=null;motions=[];
  world=eye=vehicle=weatherMesh=rotors=crane=winch=pivot=aim=closeBy=screenLight=null;
  spots=[];renderer.setRenderTarget(null);renderer.shadowMap.needsUpdate=true;
  claw=prongs=questSpot=salvageSpot=localSpot=place=null;
  $('airPicks').replaceChildren();
  const recovered=!!tide&&count===1;
  tide='';pane.classList.remove('lower','scenic');
  finishFlight(count?{...loot}:null,expedition,salvage,recovered,localBox)
 }
 function start(route=''){
  if(api.active)return;
  tide=route==='ebb'||route==='half'?route:'';
  pane.classList.toggle('lower',!!tide);
  cx=0;cz=12.23;vx=vz=0;aim=closeBy=crane=null;count=0;cap=has('cargo')?5:3;loot={};spots=[];lastLabel='';
  place=S.places?.[S.site]||{};
  night=dusk();snow=!rain;harbor=S.site===1;dam=S.site===2;api.aftermath=place.trace||S.aftermath||'';
  localSpot=questSpot=salvageSpot=null;localBox=expedition=salvage=false;altitude=altGoal=8.69;skipTap=0;
  siteTitle=['旧邮局红箱','灯船密封箱','机组工具箱'][S.site];
  sitePlace=['旧邮局 · 红箱','灯船 · 密封箱','机组 · 工具箱'][S.site];
  aftermathTitle=({horde:'疏散遗留箱',flood:'漂流回收箱',storm:'风暴回收箱',ice:'冰封补给箱',ash:'灰烬回收箱',infection:'支援站物资箱',virus:'疏散车行李箱',radiation:'旧厂配件箱'})[place.salvage]||'灾后回收箱';
  if(tide){
   siteTitle='09 号维修箱';sitePlace='值班室 · 维修箱';
   cap=1;cz=12.6;altitude=altGoal=4.12;api.aftermath=''
  }
  clearKeys();launchWorld();api.active=true;pane.hidden=false;
  $('airName').textContent=tide?'北港 · 下层栈桥':regions[S.site][2];
  setView(!!tide);showTasks();
  const residual=({flood:'积水',ice:'冰封',ash:'余烬',storm:'风灾',horde:'游荡者',infection:'隔离站',virus:'疏散点',radiation:'工业区'})[api.aftermath];
  $('airInfo').textContent=(snow?'风雪':'阵雨')+' / '+(night>.49?'夜航':'日航')+(residual?' · '+residual:'');
  updateBag();
  const goal=landmarks[S.site];
  if(tide){
   $('airInfo').textContent=(tide==='ebb'?'低潮':'半潮')+' · 九号码头';
   alertText(S.pierTaken?'机位已就绪 · 沿栈桥看看潮水':touch?'左手飞行，拖动画面环视 · 点击维修箱可自动靠近':'沿灯下的航道往前飞 · 可按 E 自动靠近',3600)
  }else alertText(questSpot?'点左侧「'+sitePlace+'」取回'+goal.part+'，接通'+goal.work:place.restored?['对楼已经恢复供电','引航灯已接通','机组正在运转'][S.site]:'点物资标签回收 · V 切换机载视角',4200);
  stamp=performance.now();lastDraw=stamp-16;cue('launch');draw()
 }
 function paintMap(){
  const c=ink;c.clearRect(0,0,480,360);c.fillStyle='#111b1adb';c.fillRect(0,0,480,360);
  c.save();c.translate(240,180);c.scale(6.5,6.5);
  c.fillStyle='#d1dbce1b';
  for(let x=-24;x<=24;x+=16)for(let z=-24;z<=24;z+=16)c.fillRect(x-5.1,z-5.1,10.2,10.2);
  const guide=aim||(place.marked&&questSpot&&!questSpot.found?questSpot:null);
  if(guide){
   c.beginPath();c.moveTo(cx,cz);c.lineTo(guide.x,guide.z);c.strokeStyle='#ffdf9b';c.lineWidth=.57;c.setLineDash([1.3,1.3]);c.stroke()
  }
  for(let a of spots){
   if(a.found)continue;
   c.save();c.translate(a.x,a.z);c.rotate(.785);c.fillStyle=a===aim||a===closeBy?'#fff9ea':'#dfb87e';
   if(a.special||a===localSpot){
    c.fillStyle=a===localSpot?'#99dff7':a===questSpot?'#f48267':'#92cebf';c.fillRect(-1.89,-1.89,3.78,3.78);
    c.strokeStyle='#ffefc9';c.lineWidth=.42;c.setLineDash([]);c.strokeRect(-1.89,-1.89,3.78,3.78);
    if(a===guide){c.beginPath();c.arc(0,0,3.93+.36*Math.cos(performance.now()*.0037),0,tau);c.stroke()}
   }else c.fillRect(-1.23,-1.23,2.46,2.46);c.restore()
  }
  c.save();c.translate(cx,cz);c.rotate(-flyYaw);c.translate(-cx,-cz);
  c.beginPath();c.moveTo(cx,cz-2);c.lineTo(cx+1.69,cz+1.75);c.lineTo(cx,cz+1.21);c.lineTo(cx-1.69,cz+1.75);c.closePath();
  c.fillStyle='#8ceacf';c.fill();c.restore();c.restore()
 }
 function updatePins(){
  const w=innerWidth,h=innerHeight;
  for(let a of spots){
   if(a.found||a===crane?.item)continue;
   const p=advancePoint.set(a.x,a.y+1.14,a.z).project(eye);
   const x=(p.x+1)*.5*w,y=(1-p.y)*.5*h;
   const atHeader=x<248||x>w-365;
   const taskLimit=x<258?100+39*(!!questSpot+!!salvageSpot+!!localSpot):0;
   const off=p.z>1||p.z<0||x<26||x>w-26||y<Math.max(taskLimit,atHeader?Math.min(h*.32,Math.max(130,w*.028+118)):73)||y>h-5;
   a.pin.hidden=off;
   if(off)continue;
   a.pin.style.left=Math.max(49,Math.min(w-49,x))+'px';a.pin.style.top=y+'px';
   a.pin.classList.toggle('focus',a===aim||a===closeBy)
  }
  refreshTasks();
  const label=tide&&S.pierTaken?'回到车内':count>=cap?'返航中':crane?(crane.latched?'正在吊运':'放下吊钩'):aim?'取消自动飞行':closeBy?'收取 '+closeBy.text:tide?'飞向维修箱':'搜寻最近物资';
  if(lastLabel!==label){
   lastLabel=label;$('airHere').textContent=label;$('airHere').disabled=!!crane||count>=cap
  }
  if(performance.now()>toastEnd)$('airLabel').style.opacity=0;
  if(!tide)paintMap()
 }
 function drive(dt,t){
  if(examining){pivot.visible=false;api.thrust=api.roll=0;return}
  const active=(a,b)=>key[a]||key[b]?1:0;
  let x=active('KeyD',cockpit?'KeyD':'ArrowRight')-active('KeyA',cockpit?'KeyA':'ArrowLeft')+joyX,
      z=active('KeyS',cockpit?'KeyS':'ArrowDown')-active('KeyW',cockpit?'KeyW':'ArrowUp')+joyZ;
  if(cockpit){
   const c=Math.cos(flyYaw),s=Math.sin(flyYaw);
   [x,z]=[c*x+s*z,c*z-s*x];
   if(!crane)altGoal=flyY(altGoal+((key.KeyR?1:0)-(key.KeyQ?1:0))*dt*(tide?1.4:4.23))
  }
  altitude=lerp(altitude,altGoal,1-Math.exp(-dt*5.1));
  if(x||z)aim=null;
  if(aim){
   const dx=aim.x-cx,dz=aim.z-cz,n=Math.hypot(dx,dz);
   if(n<.51){if(aim.pin)pickup(aim);else aim=null}
   else{x=dx/Math.max(2.91,n);z=dz/Math.max(2.91,n)}
  }
  if(crane||count>=cap)x=z=0;
  const speed=(tide?3.95:cockpit&&!aim?7.5:12.4)/Math.max(1,Math.hypot(x,z)),decay=1-Math.exp(-dt*10.3);
  vx=lerp(vx,x*speed,decay);vz=lerp(vz,z*speed,decay);
  cx=flyX(cx+dt*vx);cz=flyZ(cz+dt*vz);
  vehicle.position.set(cx,altitude+.067*Math.sin(t*2.91),cz);
  vehicle.rotation.set(vz*.014,.04*Math.sin(t*1.69),-vx*.014);
  for(let i=0;i<rotors.length;i++)rotors[i].rotation.y=t*(i%2?-31:34);
  // Offset the pier searchlight from the winch so a rising case never passes through it.
  if(tide)screenLight.position.set(cx-1.03,altitude+.28,cz+.8);
  else screenLight.position.set(cx,altitude-.74,cz);
  closeBy=null;let near=reach();
  for(let a of spots){
   if(a.found)continue;
   const d=Math.hypot(a.x-cx,a.z-cz);
   if(d<near){closeBy=a;near=d}
  }
  pivot.visible=!tide&&!!closeBy&&!crane;
  if(pivot.visible){pivot.position.set(closeBy.x,closeBy.y+.17,closeBy.z);pivot.scale.setScalar(1.62+.17*Math.sin(3*t))}
  if(crane)lift(dt,t)
 }
 function zInsideDeck(z,x){return z>-1.5&&z<9.6&&Math.abs(x)<6.35}
 function draw(){
  if(!api.active)return;
  const ms=performance.now(),dt=Math.min(.065,(ms-lastDraw)/1000),t=(ms-stamp)/1000;
  lastDraw=ms;drive(dt,t);
  updateCamera(dt,t);
  weatherMesh.position.set(cx,0,cz);
  const p=weatherMesh.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   let x=p.getX(i)-dt*(snow?2.23:.91),y=p.getY(i)-dt*(snow?2.89:17.1);
   if(x< -19)x+=38;if(y<0)y+=24;
   if(tide&&y<7.55&&zInsideDeck(p.getZ(i)+cz,x+cx))y=14;
   p.setX(i,x);p.setY(i,y)
  }
  p.needsUpdate=true;
  api.thrust=Math.min(1,Math.hypot(vx,vz)/12.4);api.roll=vx*.021;api.cable=!!crane;
  for(const motion of motions)motion(t,dt);
  if(pass)pass.render();else{renderer.setRenderTarget(null);renderer.render(world,eye)}
  updatePins()
 }
 function getClosest(){
  if(tide&&pane.classList.contains('scenic')){scenic(false);return}
  if(tide&&S.pierTaken)return returnHome();
  if(crane||count>=cap)return;
  if(aim)aim=null;
  else if(closeBy)pickup(closeBy);
  else {
   const options=spots.filter(s=>!s.found),distance=a=>Math.hypot(a.x-cx,a.z-cz);
   if(options.length)select(options.sort((a,b)=>distance(a)-distance(b))[0])
  }
 }
 function clearKeys(){key={};dragEye=null;joyId=null;joyX=joyZ=0;stick.firstChild.style.transform=''}
 function list(show){
  $('airPicks').hidden=!show;$('airOrder').setAttribute('aria-expanded',String(show));
  if(show)refreshTasks()
 }
 $('airLocal').onclick=()=>select(localSpot);
 $('airOrder').onclick=()=>list($('airPicks').hidden);
 $('airHome').onclick=returnHome;
 $('airHere').onclick=getClosest;
 $('airQuest').onclick=()=>select(questSpot);$('airSalvage').onclick=()=>select(salvageSpot);
 $('airView').onclick=()=>{if(tide)return scenic(!pane.classList.contains('scenic'));setView(!cockpit);note([329.63,392],.015);if(cockpit)alertText('拖动镜头转向 · WASD 飞行',1950)};
 pane.addEventListener('wheel',e=>{
  if(!api.active||!cockpit||crane)return;
  e.preventDefault();altGoal=flyY(altGoal-Math.sign(e.deltaY)*(tide?.43:1.21))
 },{passive:false});
 pane.addEventListener('pointerdown',e=>{
  if(!api.active||!cockpit&&!examining||e.target!==pane||crane)return;
  dragEye={x:e.clientX,y:e.clientY,id:e.pointerId,dist:0};pane.setPointerCapture(e.pointerId)
 });
 pane.addEventListener('pointermove',e=>{
  if(!dragEye||e.pointerId!==dragEye.id)return;
  const dx=e.clientX-dragEye.x,dy=e.clientY-dragEye.y;dragEye.dist+=Math.hypot(dx,dy);
  if(dragEye.dist>5){
   if(examining)orbit-=dx*3.92/Math.max(512,innerHeight);
   else {flyYaw-=dx*3.32/Math.max(512,innerHeight);flyPitch=clamp(flyPitch-dy*2.42/Math.max(512,innerHeight),-1.537,.073)}
  }
  dragEye.x=e.clientX;dragEye.y=e.clientY
 });
 function endPan(e){
  if(!dragEye||e.pointerId!==dragEye.id)return;
  if(dragEye.dist>5)skipTap=performance.now()+218;dragEye=null
 }
 pane.addEventListener('pointerup',endPan);pane.addEventListener('pointercancel',endPan);
 addEventListener('blur',clearKeys);
 addEventListener('keydown',e=>{
  if(!api.active||e.ctrlKey||e.metaKey||e.altKey)return;
  e.stopImmediatePropagation();e.preventDefault();
  if(e.repeat)return;
  if(examining){
   if(e.code==='KeyE'||e.code==='Space')$('airTake').click();
   else if(e.code==='Escape'||e.code==='KeyV')examine(false);
   else if(e.code==='ArrowLeft'||e.code==='ArrowRight')orbit+=e.code==='ArrowLeft'?.48:-.48;
   return
  }
  if(e.code==='Escape'){returnHome();return}
  if(e.code==='KeyE'||e.code==='Space'){getClosest();return}
  if(e.code==='KeyM'){soundToggle();return}
  if(e.code==='KeyV'||tide&&e.code==='KeyH'){ $('airView').click();return}
  key[e.code]=true
 },true);
 addEventListener('keyup',e=>{delete key[e.code]},true);
 function moveStick(e){
  if(e.pointerId!==joyId)return;
  const rect=stick.getBoundingClientRect(),x=e.clientX-rect.left-rect.width*.5,z=e.clientY-rect.top-rect.height*.5,k=Math.max(25,Math.hypot(x,z));
  joyX=x/k;joyZ=z/k;stick.firstChild.style.transform='translate('+(joyX*24)+'px,'+(joyZ*24)+'px)'
 }
 stick.onpointerdown=e=>{joyId=e.pointerId;stick.setPointerCapture(joyId);moveStick(e)};
 stick.onpointermove=moveStick;
 stick.onpointerup=stick.onpointercancel=clearKeys;
 pane.onclick=e=>{
  if(!api.active||crane||examining||count>=cap)return;
  if(e.target===radar){
   const r=radar.getBoundingClientRect();
   hitPoint.set(((e.clientX-r.left)*480/r.width-240)/6.5,0,((e.clientY-r.top)*360/r.height-180)/6.5)
  }else if(e.target===pane){
   if(performance.now()<skipTap)return;
   if(tide&&pane.classList.contains('scenic')){scenic(false);return}
   ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},eye);
   let found=null;
   for(let a of spots){
    if(a.found)continue;
    const p=advancePoint.set(a.x,a.y+.52,a.z).project(eye);
    if(p.z>0&&p.z<1&&Math.hypot((1+p.x)*.5*innerWidth-e.clientX,(1-p.y)*.5*innerHeight-e.clientY)<35){found=a;break}
   }
   if(found){select(found);return}
   if(tide)return;
   plane.constant=-3.5;
   if(!ray.ray.intersectPlane(plane,hitPoint))return
  }else return;
  const candidates=spots.filter(a=>!a.found),d=a=>Math.hypot(a.x-hitPoint.x,a.z-hitPoint.z);
  const a=candidates.sort((a,b)=>d(a)-d(b))[0];
  if(a&&d(a)<(e.target===radar?5.9:3.1))select(a);
  else aim={x:clamp(hitPoint.x,-W,W),z:clamp(hitPoint.z,-D,D)}
 };
 return api
})();
