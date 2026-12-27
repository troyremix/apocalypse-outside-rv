// Objects on three small surfaces are anchored in coach coordinates. Moving them
// never allocates a replacement mesh or spends inventory.
const living=(()=>{
 const names=['旅行手账','胶片相机','白帆船模','黄铜提灯','座钟','芦苇香薰'];
 const spots=['书桌','窗台','沙发边柜'],defaultPlan=[1,2,4,5,7,8];
 const at=n=>Math.floor((n-1)/3),placeName=n=>n?spots[at(n)]+' · '+((n-1)%3+1):'已收纳';
 const slot=[null];
 for(let i=0;i<3;i++)slot.push([.482+i*.151,top,-1.514,-.09]);
 for(let i=0;i<3;i++)slot.push([1.396+i*.165,1.04,-1.61,0]);
 for(let i=0;i<3;i++)slot.push([.995,.767,-1.042-i*.162,Q]);
 const fixtures=group(scene);
 function moulding(x,y,z,yaw,w,d){
  const g=group(fixtures,x,y,z,yaw);
  grainBox(g,0,-.019,0,w,.037,d,oak,.011,0,.57,2);
  grainBox(g,0,-.041,0,w-.035,.011,d-.024,dark,.005);
  box(g,0,-.021,d*.5,w-.02,.0025,.0025,inlay);
  grainBox(g,0,.001,0,w-.028,.002,d-.023,leather,.0008,0,.27);
  roundSeam(g,0,.0021,0,w-.046,d-.037,.006,stitch,.00064,-Q);
  for(let s of [-1,1]){
   cyl(g,s*(w*.5-.025),.0025,0,.004,.003,brass,.004,12);
   box(g,s*(w*.5-.025),.0041,0,.006,.0005,.0009,bronze)
  }
  return g
 }
 const sill=moulding(1.561,1.04,-1.61,0,.573,.185);
 for(let x of [-.218,.218]){
  rod(sill,[x,-.213,-.054],[x,-.037,-.054],.009,bronze);
  rod(sill,[x,-.136,-.054],[x,-.04,.06],.0065,brass);
  cyl(sill,x,-.054,-.054,.013,.016,brass)
 }
 const sideTable=moulding(.995,.767,-1.204,Q,.559,.187);
 grainBox(sideTable,0,-.053,0,.507,.021,.097,dark,.005);
 for(let side of [-1,1]){
  grainBox(sideTable,0,-.182,side*.082,.514,.283,.034,wood,.011);
  box(sideTable,0,-.33,side*.082,.499,.02,.031,bronze,.004)
 }
 grainBox(sideTable,-.269,-.18,0,.02,.296,.184,wood,.008);
 grainBox(sideTable,-.282,-.16,0,.012,.181,.136,dark,.005);
 rim(sideTable,-.29,-.16,0,.13,.171,.006,.0018,.002,brass).rotation.y=-Q;
 cyl(sideTable,-.304,-.146,0,.012,.028,brass,.009,20,0,Q);
 batch(fixtures);

 const props=[travelNotes,...Array.from({length:5},()=>group(decor))];
 // A rangefinder with knurled dials, recessed ground glass and a leather grip.
 const compact=props[1];
 grainBox(compact,0,.036,-.008,.119,.067,.049,seat,.006,0,.088,2);
 for(const y of [.006,.066]){
  box(compact,0,y,-.008,.122,.011,.051,nickel,.004,2);
  box(compact,0,y===.006?.011:.061,.017,.113,.001,.002,bronze)
 }
 for(let s of [-1,1]){
  const x=.041*s;
  ring(compact,s*.061,.051,-.007,.006,.001,brass,0,Q);
  cyl(compact,x,.077,-.011,.012,.012,iron);
  for(let i=0;i<16;i++)cyl(compact,x+Math.cos(i*pi/8)*.012,.077,-.011+Math.sin(i*pi/8)*.012,.00055,.01,nickel,.00055,6);
  cyl(compact,x,.083,-.011,.011,.002,nickel);
  goldBand(compact,x,.084,-.011,.007,.0006,bronze)
 }
 box(compact,0,.075,-.01,.039,.013,.028,iron,.003);
 box(compact,0,.081,-.01,.026,.004,.025,nickel,.001);
 box(compact,-.042,.056,.018,.023,.013,.004,nickel,.001);
 face(compact,-.042,.056,.0201,.019,.01,.001,mat(0x283732,{roughness:.15}));
 nameplate(compact,.043,.053,.017,.024,.009,inkMap(256,108,'#282522','#ede0bf','F  07'),.0007);
 const lens=group(compact,-.005,.033,.015);
 for(const [z,r,m] of [[.003,.028,nickel],[.01,.026,ebony],[.017,.025,iron],[.023,.024,ebony],[.028,.025,bronze],[.031,.024,ebony]]){
  cyl(lens,0,0,z,r,.007,m,r,34,Q);
  ring(lens,0,0,z+.003,r,.00067,m===iron?brass:nickel,0,0,tau,32)
 }
 ball(lens,0,0,.033,.018,.018,.004,mat(0x1c302d,{roughness:.09,metalness:.32}));
 ring(lens,0,0,.035,.018,.0011,iron);
 ball(lens,-.006,.007,.0367,.0023,.0014,.0005,clay,12);
 for(let i=0;i<8;i++)box(compact,.036+i*.0024,.03,.017,.001,.031,.002,bronze);

 // Half-hulls taper towards the bow. Both sails are curved sheets with stitched edges.
 const skiff=props[2];
 grainBox(skiff,0,.006,0,.116,.012,.055,dark,.003,0,.14,2);
 for(let x of [-.032,.032])cyl(skiff,x,.019,0,.0037,.017,brass);
 nameplate(skiff,0,.006,.028,.051,.009,inkMap(391,70,'#ad905a','#2c2d26','NORTH   07'),.0006);
 for(let i=0;i<5;i++){
  const r=i*.002;
  ball(skiff,0,.026+i*.0046,0,.052+r*2,.005,.017+r,[iron,paint,paint,ivory,oak][i],24);
 }
 grainBox(skiff,-.012,.051,0,.047,.015,.028,wood,.003,0,.096);
 box(skiff,-.012,.058,0,.051,.003,.034,clay,.001);
 for(let j=-1;j<=1;j++)cyl(skiff,-.012+.013*j,.052,.0145,.003,.001,iron,.003,14,Q);
 rod(skiff,[.008,.044,0],[.008,.17,0],.0016,brass);
 rod(skiff,[-.061,.061,0],[.019,.066,0],.0012,bronze);
 for(let s of [-1,1]){
  const x=.008+s*.003,a=s<0?.058:.045,base=s<0?.065:.054,h=s<0?.096:.084;
  const panel=new T.PlaneGeometry(1,1,13,18),u=panel.attributes.uv,p=panel.attributes.position;
  for(let i=0;i<u.count;i++){
   const k=u.getX(i),v=u.getY(i),wk=1-v*.986;
   p.setXYZ(i,x+s*(wk*k*a+.004*v),base+h*v-.004*wk*k,wk*Math.sin(k*pi)*.012);
   u.setXY(i,k*.39,v*.63)
  }
  panel.computeVertexNormals();
  const silk=(s<0?pale:taupe).clone();silk.side=T.DoubleSide;
  mesh(skiff,panel,silk,0,0,0);
  rod(skiff,[x+s*.004,h+base,0],[x+s*a,base-.004,0],.00052,bronze);
  rod(skiff,[.008,.168,-.002],[s*.057,.044,-.003],.00052,bronze)
 }
 box(skiff,-.005,.164,0,.025,.009,.001,0x8e4934);

 const lantern=props[3];
 lathe(lantern,0,0,0,[[0,0],[.037,0],[.041,.006],[.04,.018],[.032,.029],[.018,.032],[0,.032]],enamel,44);
 for(let y of [.008,.016,.029])goldBand(lantern,0,y,0,y>.02?.032:.041,.0013);
 const wick=litColor(0xf8c583,1.96,.119);
 lathe(lantern,0,0,0,[[.019,.029],[.031,.036],[.033,.049],[.028,.083],[.025,.099],[.02,.102]],wick,44);
 for(let s of [-1,1]){
  tube(lantern,[[s*.023,.021,0],[s*.042,.035,0],[s*.042,.091,0],[s*.027,.108,0]],.0038,brass,13);
  cyl(lantern,s*.041,.094,0,.006,.01,bronze,.006,20,0,Q);
  for(let k of [-1,1])tube(lantern,[[-.042,.092,0],[0,.065,s*k*.033],[.04,.038,0]].map(([x,y,z])=>[s*x,y,z]),.0009,bronze,14)
 }
 lathe(lantern,0,0,0,[[.035,.096],[.036,.101],[.025,.108],[.024,.121],[.019,.125],[.01,.129],[0,.129]],enamel,43);
 for(let i=0;i<18;i++)cyl(lantern,.024*Math.sin(i*tau/18),.114,.024*Math.cos(i*tau/18),.0016,.006,brass,.0016,8);
 goldBand(lantern,0,.101,0,.036,.0014);
 tube(lantern,[[-.042,.094,0],[-.045,.131,0],[-.032,.157,0],[0,.17,0],[.032,.157,0],[.045,.131,0],[.042,.094,0]],.00159,bronze,34);
 cyl(lantern,.014,.015,.039,.006,.009,brass,.006,22,Q);

 const watch=props[4];
 grainBox(watch,0,.006,0,.12,.012,.064,wood,.004,0,.16);
 for(let s of [-1,1])box(watch,s*.032,.018,0,.022,.014,.04,bronze,.004);
 cyl(watch,0,.07,0,.056,.042,enamel,.056,48,Q);
 for(let z of [-.02,.02])ring(watch,0,.07,z,.055,.002,brass);
 face(watch,0,.07,.0217,.102,.102,.051,new T.MeshStandardMaterial({map:clockMap,roughness:.48}));
 ring(watch,0,.07,.022,.051,.0024,inlay);
 cyl(watch,0,.07,.023,.003,.006,bronze,.003,16,Q);
 cyl(watch,0,.13,0,.01,.009,bronze);
 goldBand(watch,0,.133,0,.01,.0015);
 const vase=props[5];
 const jade=mat(0x617269,{roughness:.235,metalness:.09});
 lathe(vase,0,0,0,[[0,.001],[.031,.001],[.038,.006],[.041,.033],[.038,.066],[.026,.074],[.019,.082],[.019,.096],[.014,.097],[.013,.069]],jade);
 for(let i=0;i<8;i++)goldBand(vase,0,.012+i*.005,0,.039+.002*Math.sin(i*.358),.00077,jade);
 cyl(vase,0,.083,0,.014,.005,ebony);goldBand(vase,0,.092,0,.019,.0015);
 for(let j=-3;j<=3;j++){
  const x=j*.015,z=.028*Math.cos(j*3),y=.188+.014*Math.sin(j*4);
  rod(vase,[0,.071,0],[x,y,z],.00123,j%2?inlay:dark,7);
  if(j%2)for(let k=0;k<7;k++)ball(vase,x*(1-k*.033),y-k*.0032,z*(1-k*.033),.004,.004,.004,k%2?taupe:stitch,8)
 }
 nameplate(vase,0,.054,.041,.034,.018,inkMap(314,148,'#dacbb5','#504c40','CEDAR','NO. 03'),.002);
 // Local batches preserve one transform per movable object. Use the live clock dial.
 for(let g of props)batch(g);
 travelNotes.scale.setScalar(.56);
 const bounds=props.map(g=>{
  const local=new T.Box3().setFromObject(g);
  return local.applyMatrix4(g.matrixWorld.clone().invert())
 }),hotspots=props.map(()=>new T.Box3());
 const baseShadow=canvasMap(96,96,c=>{
   const grad=c.createRadialGradient(48,48,6,48,48,47);
   grad.addColorStop(0,'#180c05a8');grad.addColorStop(.56,'#13090147');grad.addColorStop(1,'#13090100');
   c.fillStyle=grad;c.fillRect(0,0,96,96)
 });
 const marks=props.map(()=>surface(decor,0,0,0,.148,.127,basic(0xffffff,{map:baseShadow,transparent:true,depthWrite:false}),0,-Q));
 let previous=null,selected=0,zone=0,history=[],snapshot=null;
 const layout=()=>S.layout||defaultPlan;
 const defaults=settlementsMod.zeroDesk(),desk=()=>S.deskPose||defaults;
 let lastPose=null,fine=false,drag=null,draft=null;
 function positionObjects(){
   const plan=layout();
   const offsets=draft||desk();
   if(plan===previous&&offsets===lastPose)return;previous=plan;lastPose=offsets;
   for(let i=0;i<props.length;i++){
    const g=props[i],mark=marks[i],s=slot[plan[i]];
    g.visible=mark.visible=!!s;
    if(!s)continue;
    const y=s[1]+(plan[i]<4?.0002:.0023);
    const [x,z,yaw]=i<2&&plan[i]<4?settlementsMod.deskPoint(plan[i],offsets[i]):[s[0],s[2],s[3]];
    g.position.set(x,y,z);g.rotation.y=yaw;
    mark.position.copy(g.position);mark.position.y+=.00047;mark.rotation.set(-Q,yaw,0,'YXZ');
    g.updateMatrix();hotspots[i].copy(bounds[i]).applyMatrix4(g.matrix).expandByScalar(touch?.012:.004)
   }
   renderer.shadowMap.needsUpdate=true
 }
 positionObjects();
 const home=drinkCup.position.clone(),deskHome=home.clone(),destination=V();
 const atFront=()=>player==='passenger'&&!!S.warmSeat&&!S.travel;
 const ease=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
 const leftInCup=()=>clamp(1-drinkMod.cupSips(S)/4,0,1);
 let sipTimer=null,fillTimer=null;
 // Both changes have already been saved before the pour begins.
 function refill(){
   sipTimer=null;body.classList.remove('drinking');fillTimer={save:S,time:0,hearth:terrace.serving,start:brew.visible?clamp((brew.position.y-.026)/.098,0,1):0};
   tea=2;if(!terrace.serving)cue('cupPour',drinkCup.position)
 }
 function sip(beforeLift,report){
   if(sipTimer||fillTimer)return false;
   if(drinkMod.cupSips(S)>=4){
    if(S.blend?.served){
     if(!drinkEdit(()=>drinkMod.swapCup(S),report))return false;
     ui();
     msg('换回了原来的'+S.drink+'。'+(S.sips>=4?'再按 T 续杯。':'还剩 '+(4-S.sips)+' 口。'));return 'swapped'
    }
    if(!drinkEdit(()=>{S.sips=0},report))return false;
    refill();msg('重新倒满了'+S.drink+'。杯沿有一点烫。');ui();return 'refilled'
   }
   const start=leftInCup();
   if(!drinkEdit(()=>{
    drinkMod.sipCup(S);
    if(!S.blend?.served&&S.stamp!==S.turn+1){
     S.stamp=S.turn+1;S.spirit=Math.min(100,S.spirit+4)
    }
   },report))return false;
   beforeLift?.();
   sipTimer={save:S,time:0,start,seat:player,heading:snowBay.serving?snowBay.yaw:atFront()||terrace.serving?pi/2:0};cue('cuff');
   body.classList.add('drinking');ui();
   return true
 }
 function animateCup(dt){
   const rocker=snowBay.serving,front=!paneTrial&&atFront();
   const fireside=terrace.serving;
   const restYaw=rocker?snowBay.yaw:front||fireside?pi/2:0,restPitch=rocker?snowBay.pitch:0;
   deskHome.y=top+.011+(S.cupHeat?.031:0);
   const upstairs=player==='winterSeat'&&winterSeat.dining&&!S.travel;
   home.copy(rocker?snowBay.coaster:fireside?terrace.cupPoint:upstairs?winterSeat.cupPoint:front?passengerTray.cupPoint:deskHome);
   let fraction=leftInCup(),tilt=0,actionTime=-1;
   cupGrip.rest();
   if(fillTimer){
    fillTimer.time+=dt;
    const pouring=fireside&&fillTimer.hearth;
    fraction=lerp(fillTimer.start,1,ease(pouring?(fillTimer.time-.64)/.84:fillTimer.time/1.06));
    if(fillTimer.time>(pouring?2.06:1.06)||fillTimer.save!==S){fillTimer=null;fraction=leftInCup()}
   }
   if(sipTimer&&(sipTimer.save!==S||sipTimer.seat!==player||(player==='rocker'&&!rocker)||inMotion||S.travel||dialog.open)){
    sipTimer=null;body.classList.remove('drinking');renderer.shadowMap.needsUpdate=true
   }
   if(sipTimer){
    const t=sipTimer.time+=dt,raise=ease((t-.238)/.621)*(1-ease((t-1.395)/.728));
    if(!sipTimer.lifted&&t>.234){sipTimer.lifted=true;cue('cupLift',home)}
    if(!sipTimer.heard&&t>.925){sipTimer.heard=true;cue('cupSip')}
    const roll=ease((t-.624)/.428)*(1-ease((t-1.204)/.36));
    const near=ease((t-.541)/.554)*(1-ease((t-1.185)/.492));
    fraction=lerp(sipTimer.start,fraction,ease((t-.931)/.431));
    const gripOffset=upstairs||rocker||fireside?.024*clamp((.75-cam.aspect)/.25,0,1):0;
    destination.set(.011-.016*near-gripOffset,-.153-.013*near,-.368+.112*near).applyQuaternion(cam.quaternion).add(cam.position);
    drinkCup.position.lerpVectors(home,destination,raise);
    drinkCup.position.y+=.132*Math.sin(pi*raise);
    const arc=.082*Math.sin(pi*raise);
    // The upstairs coaster is already near the right edge. Lift inward
    // here so the handle stays in the portrait view throughout the sip.
    if(rocker){
     drinkCup.position.x+=.56*arc*Math.cos(restYaw);
     drinkCup.position.z-=.56*arc*Math.sin(restYaw)
    }else if(front||fireside)drinkCup.position.z-=arc;else drinkCup.position.x+=upstairs?-.52*arc:arc;
    const nod=.192*raise+roll*(.187+.312*(1-sipTimer.start));
    // Walking accumulates whole turns. Follow the nearest equivalent yaw
    // across the ±pi seam, then rebase at full lift so a turn made while
    // drinking does not unwind through the wrist on the way down.
    const base=raise===1?restYaw:sipTimer.heading,delta=cam.rotation.y-base;
    sipTimer.heading=base+Math.atan2(Math.sin(delta),Math.cos(delta));
    drinkCup.rotation.set(lerp(restPitch,cam.rotation.x+.026,raise)+nod,lerp(restYaw,sipTimer.heading,raise),0,'YXZ');
    // Keep the tea level with gravity. The residual wave decays after lifting
    // or touching the coaster. Stop at the rolled lip and the base.
    const wave=(s,f)=>s<0?0:Math.exp(-5.4*s)*Math.sin(26*s)*f;
    tilt=drinkCup.rotation.x+wave(t-.32,.051)+wave(t-.855,-.047)+wave(t-1.47,.032)+wave(t-2.117,.061);
    actionTime=t;cupGrip.frame(t);
    if(!sipTimer.landed&&t>=2.122){sipTimer.landed=true;cue('cupDown',home);renderer.shadowMap.needsUpdate=true}
    if(t>=2.413){
     sipTimer=null;body.classList.remove('drinking');cupGrip.rest();
     if(drinkMod.cupSips(S)>=4)msg(S.blend?.served?'特调喝完了。按 T 换回原杯，或按 Shift + T 再做一杯。':'空杯了。点杯子续满，或到咖啡机换个口味。',2920)
    }
   }else{
    drinkCup.position.copy(home);drinkCup.rotation.set(restPitch,restYaw,0,'YXZ');tilt=restPitch
   }
   // Free surface tips back inside the moving vessel. The changing radius follows
   // the inner wall, from a narrow foot to the fine rolled rim.
   brew.visible=fraction>.008;
   brew.position.y=.026+.098*fraction;
   // Only the tilted liquid surface moves, never the porcelain.
   tilt=clamp(tilt,-Math.atan((.138-brew.position.y)/.058),Math.atan((.138-brew.position.y)/.058));
   const shock=paneTrial?paneTrial.pulse:S.event?.kind==='flood'&&paneStrike.kind==='flood'?tm.value-tapWindow.value.w:poleSequence.impulse();
   if(brew.visible)setTeaSurface(brew.position.y,tilt,actionTime,actionTime<0&&!$('steady').checked?shock:-1,paneTrial?.strength);
 }
 function cupboard(){
   const leafs=pantryLeaves;
   let n=0,goal=false,lastFood=-1;
   const bodyBox=new T.Box3().setFromCenterAndSize(V(-binX,2.079,1.407),V(.66,.544,.128));
   const wingBoxes=leafs.map(()=>new T.Box3());
   return {
    tick(dt){
     if(pantryLook==='dry')goal=true;
     else if(goal&&(pantryLook||player!=='walk'||S.travel||inMotion||pos.distanceToSquared(bodyBox.min)>8.2)){
      goal=false;cue('latch')
     }
     const prev=n;
     n=clamp(n+(goal?1:-1)*dt*1.83,0,1);
     if(n!==prev){
      for(let i=0;i<2;i++){
       let {hinge,side}=leafs[i];
       hinge.rotation.y=pi+side*ease(n)*1.49;
       wingBoxes[i].setFromObject(hinge)
      }
      if(n===0||n===1)renderer.shadowMap.needsUpdate=true
     }
     const count=shelfStock().dry.food;
     if(n!==prev||lastFood!==count){
      lastFood=count;
      dryStock.forEach((g,i)=>{g.visible=n>.001&&(i*7)%10<lastFood})
     }
    },
    get isOpen(){return goal},
    reset(restore){goal=restore},
    toggle(){
     goal=!goal;
     if(goal){
      cue('unseal');tap(205,.192,.23,.04);
      msg('食品柜　·　食材 '+shelfStock().dry.food+' 份　/　全车 '+S.bag.food+' 份　　按 J 理货或做饭。')
     }else cue('latch')
    },
    hit(test){
     if(player!=='walk')return;
     const name=goal?'合上储物柜':'打开储物柜';
     test('cabinet',name,bodyBox,2.48);
     if(n>0)for(const box of wingBoxes)test('cabinet',name,box,2.48)
    }
   }
 }
 const cabinet=cupboard(),cursor=V();
 function hit(ray){
  let best=null;
  const test=(id,name,shape,range)=>{
   if(!ray.intersectBox(shape,cursor))return;
   const t=cursor.distanceTo(ray.origin);
   if(t<.016||t>range||best&&best.t<=t)return;
   best={kind:'living:'+id,name,t}
  };
  cabinet.hit(test);
  for(let i=0;i<props.length;i++)if(props[i].visible)test(i,'布置'+names[i],hotspots[i],2.35);
  return best
 }
 function use(id){
   if(id==='cabinet')cabinet.toggle();
   else if(props[+id]?.visible)edit(+id)
 }
 // The editor uses the actual lit scene, not thumbnails. Anchor buttons are
 // projected from the same surface positions as the movable objects.
 const dialog=document.createElement('dialog'),style=document.createElement('style');
 dialog.id='arrange';dialog.setAttribute('aria-label','布置车内');
 style.textContent=`
 body:has(#arrange[open]) #hud{visibility:hidden}
 body.drinking #toast{bottom:63%}
 body.drinking #use,body.drinking #dot{visibility:hidden}
 #arrange{inset:0;width:100vw;height:100dvh;max-width:none;max-height:none;margin:0;padding:0;border:none;border-radius:0;backdrop-filter:none;background:transparent;box-shadow:none;overflow:hidden;--edge:1px solid #dfd5bd36;--soft:#c4c4b7}
 #arrange::backdrop{background:transparent}
 #arrange[open]{display:grid;grid-template-columns:1fr clamp(282px,26vw,364px)}
 #arrange .alcove{align-self:center;margin:14px 14px 14px 0;max-height:calc(100dvh - 28px);overflow:auto;touch-action:pan-y;scrollbar-width:thin;display:grid;gap:15px;background:linear-gradient(147deg,#26312dfc,#131916f7);padding:22px 20px 17px;border-radius:15px;border:var(--edge);box-shadow:0 10px 55px #0006}
 #arrange h2{font:23px/1.5 var(--serif);letter-spacing:.12em}
 #arrange button{font-size:13px;min-height:39px;padding:6px 9px;gap:7px;line-height:1.45;border:var(--edge);border-radius:7px}
 #arrange button:disabled{opacity:.39;cursor:default}
 #arrange button:not(:disabled):hover{background-color:#e9d4bc1d;border-color:#d6c092a6}
 #arrange button[aria-pressed=true]{background:#e4c2891c;color:var(--copper);border-color:#e1bd817e}
 #arrange button.finish{background:#e3c99e;color:#28271e;border:0;font-weight:bold}
 #arrange button.finish:hover{background:#f2dbaf}
 #arrange .trayTools{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}
 #arrange .trayTools:first-child{grid-template-columns:1fr auto;align-items:center}
 #arrange .trayTools:first-child button{border:none;min-width:32px}
 #arrange .trayTools button{padding:6px 4px}
 #arrange .chooser{display:grid;grid-template-columns:1fr 1fr;gap:7px;margin:0;padding:0}
 #arrange .chooser button{padding:11px 7px;justify-content:flex-start;gap:8px;text-align:left}
 #arrange .chooser span{display:grid;gap:2px}
 #arrange .chooser small{font-size:11px;color:var(--soft)}
 #arrange .chooser svg{width:23px;height:23px;stroke-width:1.3;color:#d1be97}
 #arrange .chooser button[aria-pressed=true] svg{color:#f7d394}
 #arrange .explainer{border-top:var(--edge);padding-top:13px}
 #arrange .explainer p{min-height:3.4em;font-size:13px;color:#e1e3d7;line-height:1.7;white-space:normal}
 #arrange .place{display:flex;gap:8px}
 #arrange .place button{flex:1;padding-inline:4px}
 #arrange .adjust,#arrange button[hidden],#arrange.fine .pin{display:none}
 #arrange.fine .focusView{cursor:grab}
 #arrange.fine .focusView:active{cursor:grabbing}
 #arrange.fine .viewHint{bottom:61px}
 #arrange.fine .adjust{position:absolute;bottom:12px;left:50%;transform:translateX(-50%);display:flex;gap:6px}
 #arrange .adjust button{background:#19231df5;color:#f5e7cf;white-space:nowrap;padding-inline:13px;border:1px solid #edd6a965}
 #arrange .adjust button:hover{background:#374537}
 #arrange .focusView{position:relative;min-height:0;overflow:hidden;touch-action:none}
 #arrange .viewTitle{position:absolute;top:24px;left:32px;text-shadow:0 1px 11px #080b08;pointer-events:none;font:25px/1.45 var(--serif);letter-spacing:.13em}
 #arrange .viewTitle small{display:block;font:11px/2 monospace;letter-spacing:.25em;color:#f4dfba}
 #arrange .pin{position:absolute;transform:translate(-50%,0);background:#171e19e8;border:1px solid #edd6a96b;color:#f6ebd7;box-shadow:0 5px 17px #0005;min-width:75px;min-height:38px;flex-direction:column;gap:2px;font-size:13px;border-radius:8px}
 #arrange .pin:not(:disabled):hover{background-color:#2f4439}
 #arrange .pin span{font-size:10px;color:#ddcfb4;letter-spacing:.1em}
 #arrange .pin:before{content:'';position:absolute;bottom:100%;left:50%;height:19px;border-left:1px solid #fae6bdcf}
 #arrange .pin:after{content:'';position:absolute;bottom:calc(100% + 15px);left:calc(50% - 3px);border-radius:50%;background:#f5e2bf;width:7px;height:7px;box-shadow:0 1px 9px #211b12}
 #arrange .pin[aria-pressed=true]{background:#ead3ac;color:#251f14;border-color:#ffe3a3}
 #arrange .pin[aria-pressed=true] span{color:#54452e}
 #arrange .pin[aria-pressed=true]:hover{background:#f0dbb3}
 #arrange .viewHint.retry{color:#ffce96;background:#221a14ee}
 #arrange .viewHint{position:absolute;bottom:24px;left:50%;transform:translateX(-50%);background:#151a16c9;box-shadow:0 5px 17px #0002;color:#e5d9c4;border-radius:8px;font-size:13px;padding:9px 15px;width:max-content;max-width:92%;text-align:center;pointer-events:none}
 @media(max-height:630px),(max-width:760px){
 #arrange[open]{grid-template-columns:1fr 246px}
 #arrange .alcove{margin:6px 6px 6px 0;max-height:calc(100dvh - 12px);gap:8px;padding:11px;border-radius:11px}
 #arrange h2{font-size:19px}
 #arrange .chooser{gap:5px}
 #arrange .chooser button{padding:5px 6px;gap:5px;font-size:12px}
 #arrange .chooser svg{width:17px;height:17px}
 #arrange button{min-height:31px;font-size:12px}
 #arrange .explainer{padding-top:5px}
 #arrange .explainer p{font-size:12px}
 #arrange .viewTitle{font-size:18px;top:10px;left:14px}
 #arrange .viewTitle small{font-size:10px}
 #arrange .viewHint{font-size:12px;bottom:9px}
 #arrange .pin{font-size:12px;min-width:62px}
 }
 @media(max-width:610px) and (orientation:portrait),(max-width:495px){
 #arrange[open]{grid-template-columns:1fr;grid-template-rows:1fr auto}
 #arrange .alcove{margin:4px 8px 8px;max-height:52dvh;gap:9px}
 #arrange .chooser{grid-template-columns:1fr 1fr 1fr}
 #arrange .explainer{display:none}
 #arrange .chooser button{justify-content:center}
 #arrange .viewHint{font-size:11px;bottom:5px}
 }
 @media(max-width:365px),(max-height:445px){#arrange .chooser svg,#arrange .explainer{display:none}}
 `;
 document.head.append(style);body.append(dialog);
 dialog.innerHTML=`
 <div class="focusView">
  <div class="viewTitle"><small>ROVER 07　/　INTERIOR</small><span></span></div>
  <button class="pin" data-slot="0"></button><button class="pin" data-slot="1"></button><button class="pin" data-slot="2"></button>
  <div class="adjust"><button data-op="ccw">↶ 左转</button><button data-op="resetPose">归位</button><button data-op="cw">右转 ↷</button></div>
  <div class="viewHint" role="status" aria-live="polite"></div>
 </div>
 <div class="alcove">
  <div class="trayTools"><h2>布置车内</h2><button data-op="done" aria-label="返回房车">${svg('close')}</button></div>
  <div class="chooser"></div>
  <div class="explainer"><p></p></div>
  <div class="trayTools">${spots.map((s,i)=>'<button data-zone="'+i+'">'+s+'</button>').join('')}</div>
  <div class="place"><button data-op="use"></button><button data-op="fine">微调</button><button data-op="store">收纳</button></div>
  <div class="place"><button data-op="undo">撤销上一步</button><button class="finish" data-op="done">布置完成</button></div>
 </div>`;
 const find=k=>dialog.querySelector(k),all=k=>[...dialog.querySelectorAll(k)];
 const windowArea=find('.focusView'),pins=all('.pin');
 const signs=['diary','camera','sailboat','lamp','clock','leaf'];
 paths.sailboat='M3 15h18l-4 5H7l-4-5zm8-12v10H4L11 3zm3 2v8h6L14 5z';
 paths.clock='M21 12a9 9 0 1 0-18 0 9 9 0 0 0 18 0M12 6v6l4 2';
 const details=[
  '沿途写下的字，慢慢积攒成三本手账。把它留在手边，翻翻来时的路。',
  '镜头旁还留着一小道磕痕。相册里有这一路从车窗拍下的风景。',
  '北港渔民做的小船，用旧帆布和捡来的木头，在掌心里升起白帆。',
  '拧开黄铜提灯，车里的灯也会一起亮起来。',
  '和床头那只是一对。把它摆在窗台上，就知道离晚饭还有多久。',
  '雪松和干草的气息。收起界面，安静地看窗外一会儿。'
 ];
 let viewport=null;
 function render(hint){
   const plan=layout();
   const toggle=find('[data-op=fine]');
   toggle.hidden=selected>1||zone!==0||at(plan[selected])!==0;
   if(toggle.hidden)fine=false;
   toggle.textContent=fine?'回到槽位':'微调';
   dialog.classList.toggle('fine',fine);
   find('.viewTitle span').textContent=fine?names[selected]:spots[zone];
   if(fine&&!hint)hint=adjustHint();
   find('.viewHint').classList.remove('retry');
   find('.viewHint').textContent=hint||'选一件小物，再点画面中的位置。占用时自动交换。';
   for(const [i,b] of all('[data-zone]').entries())b.setAttribute('aria-pressed',String(zone===i));
   if(!find('.chooser').childElementCount){
    find('.chooser').innerHTML=names.map((x,i)=>'<button data-prop="'+i+'">'+svg(signs[i])+'<span>'+x+'<small></small></span></button>').join('')
   }
   for(const [i,b] of all('[data-prop]').entries()){
    b.setAttribute('aria-pressed',String(i===selected));b.querySelector('small').textContent=placeName(plan[i])+(desk()[i]?.some(Boolean)?' · 已微调':'')
   }
   find('.explainer p').textContent=details[selected];
   find('[data-op=store]').disabled=!plan[selected];
   find('[data-op=undo]').disabled=!history.length;
   find('[data-op=use]').textContent=['翻看旅记','查看相册','沿途地图',lit?'熄灯':'开灯','休息片刻','静静观景'][selected];
   for(const [i,b] of pins.entries()){
    const n=zone*3+i+1,owner=plan.indexOf(n),action=owner<0?'放在这里':owner===selected?'当前位置':plan[selected]?'交换':'替换并收纳';
    b.innerHTML=(owner<0?'＋ 空位':names[owner])+'<span>'+action+'</span>';
    b.setAttribute('aria-pressed',String(owner===selected));b.setAttribute('aria-label',names[selected]+' · '+placeName(n)+' · '+action)
   }
   viewport=null
 }
 function edit(id){
   if(inMotion||S.travel||flight.active)return;
   fine=false;cancelDrag();
   if(snapshot!==S){history=[];selected=0;snapshot=S}
   if(terminal)closeModal();
   if(hiddenUI())silent(false);
   if(Number.isInteger(id)&&props[id])selected=id;
   zone=layout()[selected]?at(layout()[selected]):zone;
   render();modal('arrange');preview()
 }
 function leave(){
   if(dialog.open)return;
   fine=false;cancelDrag();cam.clearViewOffset();viewport=null
 }
 function done(){
   closeModal();leave()
 }
 // A drag is visual until release. Publish the new layout and its
 // centimetre offsets together. Never hand mutable history to rollback.
 function saveLayout(plan,pose,undoing=false){
   const old=layout()[selected],before=undoing?null:{
    plan:layout().slice(),pose:desk().map(p=>p.slice()),id:selected,zone:old?at(old):zone
   };
   const edit=applyRoadEdit(()=>{
    S.layout=plan.slice();S.deskPose=pose.map(p=>p.slice())
   });
   draft=null;previous=lastPose=null;positionObjects();
   if(!edit.ok){
    render(edit.error||roadWriteNotice('保存失败，已保留原来的摆放和撤销记录。'));
    find('.viewHint').classList.add('retry');
    return false
   }
   if(undoing)history.pop();
   else{history.push(before);if(history.length>36)history.shift()}
   return true
 }
 function adjustHint(){
   return '拖动或按方向键 · 每格 1 厘米 · 每次转动 15°'
 }
 function adjust(dx,dz,turn=0,reset=false){
   find('.viewHint').classList.remove('retry');
   const [x,z,r]=desk()[selected],p=desk().slice();
   p[selected]=reset?[0,0,0]:[x+dx,z+dz,(r+turn+24)%24];
   if(!settlementsMod.deskFits(layout(),p)){
    find('.viewHint').textContent='这里放不下，试试往旁边挪一点。';return
   }
   draft=p;positionObjects();
   const [a,b,t]=p[selected];
   const parts=[a&&(a<0?'左':'右')+Math.abs(a)+' 厘米',b&&(b<0?'后':'前')+Math.abs(b)+' 厘米',t&&t*15+'°'].filter(Boolean);
   find('.viewHint').textContent=names[selected]+'　·　'+(parts.join('　')||'已归位');
   if(!drag)commitPose()
 }
 function commitPose(){
   if(!draft)return;
   if(draft[selected].some((n,i)=>desk()[selected][i]!==n)){
    if(!saveLayout(layout(),draft))return;
    note([440,554],.01)
   }
   draft=null;positionObjects();render(find('.viewHint').textContent)
 }
 const plane=new T.Plane(V(0,1,0),-top);
 function planeHit(e){
   ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);
   return ray.ray.intersectPlane(plane,V())
 }
 function cancelDrag(){drag=null;draft=null;positionObjects()}
 windowArea.addEventListener('pointerdown',e=>{
   if(!fine||drag||e.button!==0||e.target!==windowArea)return;
   const start=planeHit(e);if(!start)return;
   windowArea.setPointerCapture(e.pointerId);
   drag={start,id:e.pointerId}
 });
 windowArea.addEventListener('pointermove',e=>{
   if(drag?.id!==e.pointerId)return;
   const pos=planeHit(e);if(!pos)return;
   const delta=pos.sub(drag.start).multiplyScalar(100);
   adjust(Math.round(delta.x),Math.round(delta.z))
 });
 windowArea.addEventListener('pointerup',e=>{
   if(drag?.id!==e.pointerId)return;
   drag=null;commitPose()
 });
 windowArea.addEventListener('lostpointercapture',e=>{if(e.pointerId===drag?.id)cancelDrag()});
 function moveTo(n){
   const before=layout(),p=before.slice(),old=p[selected];
   if(old===n){find('.viewHint').textContent=names[selected]+'已经在这里。';return}
   const other=n?p.indexOf(n):-1;
   if(other>=0)p[other]=old;
   p[selected]=n;
   // Changing anchors returns the pieces involved to their new slot centres.
   const offsets=desk().map((v,i)=>before[i]===p[i]?v:defaults[i]);
   if(!saveLayout(p,settlementsMod.restoreDesk(p,offsets)))return;
   note([370,554],.013);
   const desc=n?names[selected]+' 放在 '+placeName(n):'已收好'+names[selected]+'，随时可以再摆出来。';
   render(desc+(other>=0?'　·　'+names[other]+' '+placeName(old):''))
 }
 function undo(){
   const step=history.at(-1);
   if(!step||!saveLayout(step.plan,step.pose,true))return;
   selected=step.id;zone=step.zone;
   note([440,330],.014);render('已撤销　·　'+names[selected]+' '+placeName(S.layout[selected]))
 }
 function quickUse(){
   if(selected===3){
    if(toggleL()===false){
     render(roadWriteNotice('保存失败，保留原来的车内照明。'));find('.viewHint').classList.add('retry')
    }else render(lit?'车内照明已开启。':'车内照明已关闭。');
    return
   }
   done();
   if(selected===5)silent(true);
   else showBook(['notes','album','stops','','home'][selected])
 }
 dialog.addEventListener('click',e=>{
   const b=e.target.closest('button');
   if(!b){
    if(fine||e.target!==windowArea)return;
    ray.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},cam);
    const h=hit(ray.ray),i=h?+h.kind.slice(7):-1;
    if(i>=0&&at(layout()[i])===zone){selected=i;render('选中了'+names[i]+'。点击另一处位置，或选择收纳。')}
    return
   }
   const d=b.dataset;
   if(drag)cancelDrag();
   if(d.op==='fine'){fine=!fine;render();preview();return}
   if(fine&&['cw','ccw','resetPose'].includes(d.op)){
    adjust(0,0,d.op==='cw'?1:-1,d.op==='resetPose');return
   }
   if(d.prop!==undefined||d.zone!==undefined||d.op==='store')fine=false;
   if(d.prop!==undefined){
    selected=+d.prop;const n=layout()[selected];if(n)zone=at(n);
    render(names[selected]+'　·　选择区域，再点画面里的位置。')
   }else if(d.zone!==undefined){zone=+d.zone;render('把'+names[selected]+'摆到'+spots[zone]+'的哪个位置？')}
   else if(d.slot!==undefined)moveTo(zone*3+(+d.slot)+1);
   else ({store:()=>moveTo(0),undo,done,use:quickUse})[d.op]?.()
 });
 dialog.addEventListener('cancel',e=>{e.preventDefault();done()});
 dialog.addEventListener('close',leave);
 addEventListener('keydown',e=>{
   if(!dialog.open||e.repeat||e.altKey||e.metaKey||e.ctrlKey)return;
   if(fine&&!drag&&e.code.startsWith('Arrow')){
    e.preventDefault();e.stopPropagation();
    adjust((e.code==='ArrowRight')-(e.code==='ArrowLeft'),(e.code==='ArrowDown')-(e.code==='ArrowUp'));return
   }
   if(e.code==='KeyZ'){e.preventDefault();e.stopPropagation();done()}
 });
 const poses=[
  [[.633,1.254,-1.079],[.633,.816,-1.514]],
  [[1.561,1.316,-1.051],[1.561,1.096,-1.61]],
  [[1.478,1.187,-1.204],[.995,.824,-1.204]]
 ];
 const overhead=[[.626,1.345,-1.426],[.626,top,-1.493]];
 function preview(){
   const w=innerWidth,h=innerHeight,view=fine?overhead:poses[zone];
   if(!viewport||viewport.w!==w||viewport.h!==h){
    const box=windowArea.getBoundingClientRect();
    const dist=V(...view[0]).distanceTo(V(...view[1]));
    const size=Math.max(.417*h/box.height,.676*h/box.width);
    const fov=2*Math.atan(size/(2*dist))*180/pi;
    viewport={w,h,fov,box}
   }
   const {fov,box}=viewport;
   cam.position.set(...view[0]);cam.lookAt(...view[1]);
   cam.fov=fov;cam.setViewOffset(w,h,(w-box.width)*.5,(h-box.height)*.5,w,h);cam.updateMatrixWorld();
   for(const [i,pin] of pins.entries()){
    const s=slot[zone*3+i+1],projected=cursor.set(s[0],s[1],s[2]).project(cam);
    const y=Math.min((1-projected.y)*h*.5+box.height*.099,box.height-105);
    pin.style.left=((projected.x+1)*w*.5)+'px';pin.style.top=y+'px'
   }
 }
 animators.push((t,dt)=>{
   positionObjects();cabinet.tick(dt);
   if(dialog.open)preview();
   else if(viewport)leave()
 });
 return {open:edit,use,hit,sip,refill,cabinet,get firePour(){return fillTimer?.save===S&&fillTimer.hearth?fillTimer.time:-1},updateCup(dt){animateCup(dt);syncCupSteam()},get busy(){return !!(sipTimer||fillTimer)}};
})();
