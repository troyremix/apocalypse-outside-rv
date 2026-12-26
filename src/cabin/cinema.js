// A found short film, drawn from moving geometry on the laptop's own screen.
const picturehouse=(()=>{
 const link=$('pcReel'),play=$('reelPlay'),stage=$('reelCanvas');
 const c=stage.getContext('2d'),tex=display.image.getContext('2d');
 let projection=null,elapsed=0,last=-1,paused=false;
 const hash=k=>{let v=Math.sin(k*17.718+8.31)*23784;return v-Math.floor(v)};
 function block(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function stroke(color,w,x,y,x2,y2){c.lineWidth=w;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
 function circle(color,x,y,r){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
 function title(s,x,y,size,sans=false){c.fillStyle='#fce6c1';c.font=(sans?'500 ':'400 ')+size+'px '+(sans?'Arial, sans-serif':'"Songti SC",SimSun,serif');c.textAlign='center';c.fillText(s,x,y)}
 function drawFrame(t){
  let h=Math.sin(t/48*pi),b=140*h;
  filmBounce.amount=t<6||t>41?.006:.009+.039*h;
  filmBounce.color.setRGB(.56+.41*h,.659+.164*h,.913-.338*h);
  const sky=c.createLinearGradient(0,0,0,354);
  sky.addColorStop(0,'rgb('+(25+.32*b)+','+(39+.36*b)+','+(51+.36*b)+')');
  sky.addColorStop(.79,'rgb('+(65+1.21*b)+','+(79+.78*b)+','+(86+.44*b)+')');sky.addColorStop(1,'#e9c692');
  block(sky,0,0,960,540);
  for(let j=0;j<74;j++){c.globalAlpha=(1-h)*hash(j)*.71;circle('#fff8d1',hash(22+j)*960,8+hash(18-j)*204,.4+hash(j))}
  c.globalAlpha=1;
  circle('#f6ddb3',732-t*4.5,186-78*h,34);
  for(let k=0;k<21;k++){
   const x=(hash(k)*1210-t*(2+k*.19)+1300)%1210-116,y=72+hash(140+k)*197;
   c.fillStyle='rgba(224,209,175,.094)';c.beginPath();c.ellipse(x,y,54+78*hash(k+71),3+hash(k+19)*7,.032,0,tau);c.fill()
  }
  for(let k=0;k<3;k++){
   c.beginPath();c.moveTo(0,354);
   for(let x=0;x<=968;x+=4){
    const a=x+t*(4+5*k)+581*k;
    const y=199+41*k+Math.sin(a*.011)*31+Math.sin(a*.023)*21+Math.sin(a*.0031)*32+Math.sin(a*.043)*8+Math.cos(a*.14)*2.6;
    c.lineTo(x,y)
   }
   c.lineTo(968,357);c.fillStyle=['#58686b','#3f5153','#283d42'][k];c.fill()
  }
  block('#75807a',0,347,960,193);
  for(let j=0;j<295;j++){
   const y=351+hash(j+7)*161,x=(hash(j*3)*1110-t*12+1560)%1110-85;
   block(Math.abs(x-(732-t*4.5))<55+hash(j)*55?'#ecd4a2aa':'#344b515d',x,y,3+hash(j+7.3)*55,.9+hash(j+30))
  }
  // A coastal viaduct and the last night train.
  for(let j=0;j<11;j++){
   let x=j*116-t*19%116;block('#253135',x-6,311,15,85);block('#253135',x-17,310,37,14);
   block('#4b5a59',x-7,396,18,73);stroke('#1e3033',7,x,357,x+48,316);stroke('#1e3033',7,x+116,354,x+65,316)
  }
  block('#223135',0,307,960,10);
  for(let j=0;j<3;j++){
   const x=finalX(t)-j*108,bodyColor=j===0?'#5d4539':'#413d37';
   block(bodyColor,x-107,281,104,25);block('#273436',x-105,277,98,5);
   for(let k=0;k<8;k++){block('#f5c780',x-102+k*12,285,7,9);block('#483729',x-102+k*12,291,4,3)}
   if(!j){
    block('#fff1ac',x-3,295,5,4);c.fillStyle='#f4d19424';c.beginPath();c.moveTo(x,296);c.lineTo(x+120,280);c.lineTo(x+120,319);c.fill()
   }
  }
  for(let i=0;i<16;i++){
   const x=(i*113-t*62%113)-58,y=446+Math.cos((x+t*62)*.01)*29;
   const s=48+hash(Math.floor((x+t*62)/113))*139;
   c.fillStyle='#16262a';c.beginPath();c.moveTo(x-49,540);c.lineTo(x+12,540);c.lineTo(x+2,y);c.lineTo(x-28,y-18);c.fill();
   stroke('#18282a',4,x,y+48,x,y-s);
   for(let n=0;n<11;n++){const r=(n+2)*s*.019,py=y-s+s*n*.071;c.beginPath();c.moveTo(x,py);c.lineTo(x-r,py+s*.268);c.lineTo(x+r,py+s*.268);c.fill()}
  }
  block('#111d21',0,481,960,70);
  if(t<6||t>41){
   c.globalAlpha=t<6?clamp(Math.min(t*1.5,6-t),0,1):clamp(Math.min(t-41,48-t),0,1);
   block('#141f25c9',0,0,960,540);title(t<6?'白 鸟 湾   ·   末 班 车':'明 天 仍 有 车 到 站',480,257,38);
   title(t<6?'LAST TRAIN TO THE BAY    /    8 mm':'FIN',480,304,13,true);c.globalAlpha=1
  }
  block('#111517',0,0,960,36);block('#111517',0,504,960,36);
  const tick=Math.floor(t*14);for(let j=0;j<54;j++)circle('#e8dac22d',hash(j+tick)*960,hash(j-tick)*540,hash(j)*1.4);
  if(tick%39===0)block('#efe7e41f',hash(tick)*940,36,1,468)
 }
 function finalX(t){return (t-4)*36}
 function sync(){
  link.hidden=!recovered(7);$('reelStop').disabled=!projection;
  play.textContent=paused?'继续放映':'暂停';
  if(projection){
   const ratio=has('computer')?.538/.282:.377/.213;
   const w=1120*Math.min(1,(16/9)/ratio),h=653*Math.min(1,ratio/(16/9));
   drawFrame(elapsed%48);tex.fillStyle='#0c1011';tex.fillRect(0,0,1120,653);
   tex.drawImage(stage,(1120-w)/2,(653-h)/2,w,h);display.needsUpdate=true
  }
 }
 function stop(){seat=null;filmTrack(null);filmBounce.amount=0;projection=null;last=-1;elapsed=0;paused=false;redraw();sync()}
 function openReel(){
  if(!recovered(7)||inMotion||S.travel)return;
  closeModal();
  const start=()=>{
   modal('reelRoom');
   if(projection!==S){projection=S;paused=false;elapsed=0;cue('letter')}
   sync()
  };
  if(player==='desk')start();else teleport('desk',start)
 }
 link.onclick=openReel;
 $('reelExit').onclick=closeModal;
 let seat=null;
 function frameSeat(){
  const pro=has('computer'),world=pro?wideMonitor:monitorWorld;
  const wide=T.MathUtils.smoothstep(cam.aspect,.78,1.706);
  const center=V().setFromMatrixPosition(world);
  const eye=V(center.x+.27+.24*wide,1.16,-.617+.317*wide);
  const dir=center.sub(eye);
  const yaw=Math.atan2(-dir.x,-dir.z)-(pro?.323:.345)*wide;
  const pitch=Math.atan2(dir.y,Math.hypot(dir.x,dir.z))+.068;
  // Fit the projected rim of each monitor, including its physical yaw.
  const inv=new T.Quaternion().setFromEuler(new T.Euler(pitch,yaw,0,'YXZ')).invert();
  let half=Math.tan(pro?.375:.387);
  for(const i of [-1,1])for(const j of [-1,1]){
   const p=V((pro?.279:.199)*i,(pro?.154:.124)*j,0).applyMatrix4(world).sub(eye).applyQuaternion(inv);
   half=Math.max(half,Math.abs(p.x)/(-p.z*cam.aspect*.92),Math.abs(p.y)/(-p.z*.86))
  }
  const pose=[eye.x,eye.y,eye.z,yaw,pitch,Math.atan(half)*360/pi];
  seat={pose,aspect:cam.aspect,pro};return pose
 }
 $('reelSeat').onclick=()=>{
  if(projection!==S||!recovered(7)||inMotion)return;
  paused=false;sync();closeModal();
  teleport('desk',()=>msg('窗边放映中　·　按 P 回到午夜放映',2700),frameSeat())
 };
 function resizeSeat(){
  if(!seat||inMotion||terminal||flight.active)return;
  const {pose,aspect,pro}=seat;
  if(player!=='desk'||yaw!==pose[3]||pitch!==pose[4]||normalFov!==pose[5]||pos.z!==pose[2])seat=null;
  else if(cam.aspect!==aspect||pro!==has('computer'))place(frameSeat())
 }
 $('reelStop').onclick=()=>{stop();closeModal();modal('pc')};
 play.onclick=()=>{paused=!paused;if(paused)filmTrack(null);sync()};
 $('reelReturn').onclick=()=>{closeModal();modal('pc')};
 animators.push((t,dt)=>{
  if(!projection)return;
  if(projection!==S||!recovered(7)){stop();return}
  if($('pc').open&&!$('memory').hidden){filmTrack(null);filmBounce.amount=0;return}
  resizeSeat();
  if(!paused){elapsed+=dt;filmTrack(elapsed%48)}
  let f=Math.floor(elapsed*14);
  if(f!==last||display.version!==pictureVersion){last=f;sync();pictureVersion=display.version}
 });
 let pictureVersion=-1;
 sync();return {sync,stop,openReel}
})();
