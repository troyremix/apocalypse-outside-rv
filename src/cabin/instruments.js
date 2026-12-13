// Three field modules on one narrow rail above the keepsakes. Only installed
// cartridges own hit regions. Metal covers protect the other connectors.
const watchKit=(()=>{
 const ids=['infection','virus','radiation'];
 const titles=['隔离线呼叫器','失联广播转发台','辐尘指示器'];
 const activeLabels=['帐篷呼叫','收到留言','尘暴预警'];
 const ink=mat(0x28302f,{roughness:.357,metalness:.356});
 const gunmetal=metal(0x464947,.661,.329);
 const tray=group(decor,.662,1.132,-1.652,-.08);
 const mount=group(tray);
 const milled=metal(0xad946c,.67,.412);
 const screws=(g,w,h,z)=>{
  for(let a of [-1,1])for(let b of [-1,1]){
   cyl(g,a*w,b*h,z,.0034,.0035,milled,.0034,9,Q);
   box(g,a*w,b*h,z+.0019,.0047,.00072,.0003,ink).rotation.z=a*b*.41
  }
 };
 for(let s of [-1,1]){
  const x=.222*s;
  box(mount,x,-.204,-.035,.023,.263,.024,ink,.006);
  box(mount,x,-.199,-.021,.006,.219,.004,milled,.001);
  box(mount,x,-.328,-.038,.049,.025,.052,gunmetal,.003);
  cyl(mount,x,-.33,-.008,.006,.006,milled,.006,12,Q);
  box(mount,x,-.089,-.03,.042,.031,.04,gunmetal,.006)
 }
 // Crossbar and rounded walnut cheeks.
 box(mount,0,0,-.012,.553,.181,.082,ink,.012,2);
 box(mount,0,.077,-.01,.542,.004,.086,milled);
 box(mount,0,-.083,.03,.517,.002,.002,milled);
 for(let s of [-1,1]){
  grainBox(mount,s*.272,0,-.003,.021,.178,.096,wood,.007,1,.21,2);
  for(let y of [-.059,.059])cyl(mount,s*.272,y,.046,.005,.004,milled,.005,11,Q)
 }
 const slots=[],displays=[],leds=[];
 function grainBatch(g){
   const base=g.position.clone(),parent=g.parent;
   g.removeFromParent();g.position.set(0,0,0);batch(g);parent.add(g);g.position.copy(base)
 }
 grainBatch(mount);
 function gauge(c,w,h){
   c.fillStyle='#d1c098';c.fillRect(0,0,w,h);c.save();c.translate(w/2,h-39);
   for(let j=0;j<=50;j++){
    const r=(j/50-.5)*1.892;
    c.save();c.rotate(r);
    c.fillStyle=j>35?'#923626':'#36322a';
    c.fillRect(-2,-254,j%5===0?6:3,j%5===0?28:16);
    if(j%10===0){
     c.font='bold 25px Georgia';c.textAlign='center';c.fillText(j/10,0,-189)
    }
    c.restore()
   }
   c.lineCap='round';c.lineWidth=10;
   c.strokeStyle='#9d4631';c.beginPath();c.arc(0,0,268,-.96,-.62);c.stroke();
   c.strokeStyle='#6e806d';c.beginPath();c.arc(0,0,268,-2.51,-1.57);c.stroke();
   c.restore();c.fillStyle='#3c372c';c.font='bold 37px SimSun';c.textAlign='center';c.fillText('辐 尘',w/2,208)
 }
 const pointer=group(tray,.172,-.006,.056);
 box(pointer,0,.027,0,.0023,.063,.002,mat(0x9b3323,{emissive:0x471908}),.00081);
 cyl(pointer,0,0,.001,.0065,.004,ink,.0065,24,Q);
 cyl(pointer,0,0,.004,.004,.003,milled,.004,19,Q);
 for(let i=0;i<3;i++){
   const x=(i-1)*.172,g=group(tray,x,0,0),blank=group(tray,x,0,0);
   box(blank,0,0,.029,.168,.156,.008,gunmetal,.006);
   for(let y of [-.048,-.037,.042,.053])box(blank,0,y,.034,.123,.003,.002,ink,.001);
   nameplate(blank,0,0,.034,.072,.025,inkMap(320,109,'#303735','#a8a392',['CALL','RELAY','DUST'][i]));
   screws(blank,.073,.068,.034);
   box(g,0,0,.03,.168,.157,.018,[paint,enamel,gunmetal][i],.007,2);
   screws(g,.074,.069,.039);
   box(g,0,.026,.041,.143,.089,.012,ebony,.006);
   rim(g,0,.026,.047,.142,.088,.005,.002,.003,milled);
   const screen=canvasMap(512,316,i===2?gauge:()=>{});
   const glass=basic(i===2?0xafa994:0xd0cbbb,{map:screen});
   face(g,0,.026,.05,.133,.081,.004,glass);
   displays.push({screen,glass,frame:-3});
   const line=inkMap(568,123,'#282e2c','#e3d7be',['01  隔离线','02  广播','03  辐尘'][i]);
   nameplate(g,-.02,-.037,.04,.093,.02,line,.0014);
   cyl(g,.051,-.039,.042,.015,.008,milled,.015,28,Q);
   cyl(g,.051,-.039,.048,.012,.007,rubber,.012,22,Q);
   const light=basic(0x8da391);leds.push(light);
   ball(g,.051,-.039,.052,.009,.009,.005,light,17);
   for(let k=0;k<10;k++)box(g,-.061+k*.0085,-.059,.0398,.005,.012,.002,ink,.001);
   for(let s of [-1,1]){
    box(g,s*.061,.081,.009,.009,.006,.03,milled,.001);
    for(let j=0;j<5;j++)box(g,s*(.009+j*.009),.091,-.008,.003,.002,.046,rubber,.001)
   }
   grainBatch(blank);grainBatch(g);
   slots.push({g,blank,box:new T.Box3(V(x-.085,-.082,-.058),V(x+.085,.082,.063))})
 }
 function refresh(i,t,alert){
   const p=displays[i],step=alert?Math.floor(t*8):-1;
   if(step===p.frame)return;
   p.frame=step;
   const c=p.screen.image.getContext('2d'),hue=alert?(i?'#f2c892':'#ffac80'):'#9ec8b6';
   c.fillStyle=i?'#101c1c':'#142221';c.fillRect(0,0,512,316);
   c.fillStyle=hue;c.strokeStyle=hue;c.lineWidth=8;c.textAlign='left';
   c.font='bold 31px monospace';c.fillText(i?'RELAY   /   07':'CALL   /   07',28,47);
   for(let j=0;j<5;j++){
    c.fillStyle=j<(alert?5:2)?hue:'#47504c';c.fillRect(390+j*19,53-7*j-8,12,8+7*j)
   }
   c.fillStyle=hue;c.textAlign='center';
   if(!i){
    const r=alert?63+16*Math.sin(4*t):72;
    c.beginPath();c.arc(119,171,r,0,tau);c.stroke();
    c.fillRect(77,163,84,16);c.fillRect(111,129,16,84);
    c.font='bold 68px SimSun';c.fillText(alert?'呼 叫':'值 守',347,191,248);
    c.font='bold 30px monospace';c.fillText(alert?'REQUEST   01':'STANDBY',347,241);
    for(let j=0;j<39;j++){
      c.fillStyle=alert&&j<(step%39)?hue:'#556763';
      c.fillRect(26+12*j,283,8,9)
    }
   }else{
    c.fillStyle='#33413c';
    for(let j=0;j<12;j++)c.fillRect(27+41*j,75,2,150);
    for(let j=0;j<5;j++)c.fillRect(27,75+36*j,452,2);
    for(let j=0;j<45;j++){
     let h=alert?6+57*Math.abs(Math.sin(j*.613+3.41*t)*Math.cos(j*.239-5.06*t)):5+5*Math.sin(j*.63);
     c.fillStyle=hue;c.fillRect(34+10*j,145-h,6,2*h)
    }
    c.font='bold 41px SimSun';c.fillText(alert?'接收中    ·    撤离车':'守听中    ·    频道 07',256,283,450)
   }
   p.screen.needsUpdate=true
 }
 tray.updateWorldMatrix(true,false);
 const inverse=tray.matrixWorld.clone().invert(),test=new T.Ray(),cursor=V();
 let previous=-1,needle=.82;
 function advance(t,dt){
   const bits=S.beacons||0;
   if(previous!==bits){
    tray.visible=!!bits;
    for(let i=0;i<3;i++){
     const active=!!(bits&(1<<i));
     slots[i].g.visible=active;slots[i].blank.visible=!active
    }
    pointer.visible=!!(bits&4);previous=bits;renderer.shadowMap.needsUpdate=true
   }
   tray.visible=!!bits&&!document.body.classList.contains("coving");
   if(!bits)return;
   for(let i=0;i<3;i++)if(bits&(1<<i)){
    const active=S.event?.kind===ids[i],pulse=active?.71+.25*Math.sin(t*3.774):.39;
    leds[i].color.setHex(active?0xff9864:0x96c6ab).multiplyScalar(active?pulse*3.87:pulse);
    displays[i].glass.color.setHex(active?0xfff6d9:i===2?0xbbb6ab:0xbabbb2).multiplyScalar(active?1.17:1);
    if(i===2){
     const level=active?-.735+.089*Math.sin(t*6.13)+.041*Math.sin(t*15.48):.802+.009*Math.cos(t*2.122);
     needle=lerp(needle,level,1-Math.exp(-dt*6.816));
     pointer.rotation.z=needle
    }else refresh(i,t,active)
   }
 }
 function hit(ray){
   if(!S.beacons||!['walk','desk','sofa'].includes(player))return null;
   test.copy(ray).applyMatrix4(inverse);
   for(let i=0;i<3;i++){
    if(!(S.beacons&(1<<i))||!test.intersectBox(slots[i].box,cursor))continue;
    const t=cursor.distanceTo(test.origin);if(t<.01||t>2.79)continue;
    return {kind:'watchKit',name:titles[i]+' · '+(S.event?.kind===ids[i]?activeLabels[i]:'查看险情'),t}
   }
   return null
 }
 advance(0,0);animators.push(advance);
 return {hit}
})();
