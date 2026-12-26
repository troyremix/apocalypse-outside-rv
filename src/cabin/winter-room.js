// The upper floor uses one continuous world-space corridor. X = -1.35 is
// the partition shared with the sky loft. All shelves reflect the galley bag.
const winterRoom=(()=>{
 const floor=2.60,join=-1.35,centre=-3,wall=-4.65;
 const root=group(scene),end=group(root),hatch=group(decor),ranges=[];
 root.visible=hatch.visible=false;
 const warm=litColor(0xffd8a0,1.95,.04);
 const enabled=()=>rigHas(activeRig(),'winterroom')&&!S.travel;
 const entry=[-1.864,floor+1.48,.54,Q-.22,-.132,66];
 const cross=V(),volume=(x,y,z,w,h,d)=>new T.Box3().setFromCenterAndSize(V(x,y,z),V(w,h,d));
 const shelfBox=volume(-4.414,3.79,0,.49,1.71,2.72);
 const upper=volume(-2.13,floor+.038,.55,.73,.09,.74);
 const lower=volume(-2.13,2.346,.55,.73,.095,.74);
 let made=false,ledger,stamp='';
 function pots(){
  const {food,water}=pantry.stew[1];
  return Math.min(Math.floor(S.bag.food/food),Math.floor(S.bag.water/water))
 }
 function stock(){
  const {food,water,green}=S.bag,s=shelfStock().winter;
  const code=food+'/'+water+'/'+green+'/'+s.food+'/'+s.water+'/'+s.green;
  if(code===stamp)return;
  stamp=code;
  for(const {key,meshes,ranks} of ranges){
   const count=ranks.filter(i=>i<s[key]).length;
   for(const m of meshes){m.count=count;m.visible=count>0}
  }
  const c=ledger.image.getContext('2d');
  c.fillStyle='#1e302c';c.fillRect(0,0,640,676);
  c.strokeStyle='#bdab86';c.lineWidth=2;c.strokeRect(14,14,612,648);
  c.fillStyle='#edd7a8';c.textAlign='center';c.font='28px Georgia';
  c.fillText('07    /    冬储舱　·　本架 / 全车',320,80);
  c.textAlign='left';
  for(const [i,[name,n]] of [['食材',food],['净水',water],['鲜蔬',green]].entries()){
   const y=192+i*94;
   c.fillStyle='#e2ddd0';c.font='44px serif';c.fillText(name,68,y);
   c.textAlign='right';c.font='52px Georgia';c.fillText(s[rvModsMod.provisions.foods[i]]+' / '+n,568,y,330);
   c.textAlign='left';c.fillStyle='#81775f';c.fillRect(68,y+20,500,2)
  }
  c.fillStyle='#ffdda2';c.textAlign='center';c.font='bold 52px serif';c.fillText('可炖 '+pots()+' 锅汤',320,522,532);
  c.font='30px serif';c.fillStyle='#ddd0af';c.fillText('每锅  ·  2 食材  /  1 净水',320,596);
  ledger.needsUpdate=true
 }
 // Batch one sample per variety, then expose its instances in stock order.
 // No label uploads, mesh allocations or material changes while walking.
 function rows(parent,key,items,draw){
  const sample=new T.Group();draw(sample);batch(sample);
  const ranks=items.map(a=>a[0]),meshes=[];
  for(const part of sample.children){
   const m=new T.InstancedMesh(part.geometry,part.material,items.length);
   const pose=new T.Object3D();
   for(const [i,[rank,x,y,z,scale]] of items.entries()){
    pose.position.set(x,y,z);pose.rotation.y=.12*Math.sin(rank*2.4);
    pose.scale.setScalar(scale);pose.updateMatrix();m.setMatrixAt(i,pose.matrix)
   }
   m.receiveShadow=true;m.computeBoundingSphere();parent.add(m);meshes.push(m)
  }
  ranges.push({key,ranks,meshes})
 }
 function latch(g,x,y,z,w=.134){
  for(const s of [-1,1])cyl(g,x+s*w*.46,y,z+.014,.009,.029,bronze,.009,12,Q);
  rod(g,[x-w*.5,y,z+.026],[x+w*.5,y,z+.026],.008,brass)
 }
 function drawer(g,x,y,z,w,h){
  grainBox(g,x,y,z,w-.007,h-.006,.036,wood,.008);
  rim(g,x,y,z+.017,w-.066,h-.055,.009,.009,.008,dark);
  latch(g,x,y+h*.19,z+.02)
 }
 function buildStores(g){
  const back=group(g,wall+.06,0,0,Q);
  grainBox(back,0,1.088,0,2.88,2.19,.116,dark,.015,1);
  for(let i=0;i<27;i++)grainBox(back,-1.30+.10*i,1.136,.059,.096,1.33,.021,wood,.003,1);
  for(const x of [-1.356,.422,1.356]){
   grainBox(back,x,1.054,.228,.063,2.008,.385,wood,.01,1);
   box(back,x,1.13,.424,.004,1.27,.004,brass)
  }
  grainBox(back,0,2.09,.227,2.795,.062,.415,wood,.009);
  for(const y of [.513,.936,1.352,1.716]){
   const width=y===.513||y===1.716?2.80:1.77,x=width>2?0:-.467;
   grainBox(back,x,y,.227,width,.048,.388,oak,.008);
   box(back,x,y-.013,.422,width-.064,.003,.004,brass);
   if(y>.52)box(back,x,y-.027,.327,width-.135,.009,.016,warm);
   if(y<1.716){
    for(const dx of [-.817,0,.817])cyl(back,-.467+dx,y+.073,.382,.007,.105,bronze,.008,12);
    rod(back,[-1.286,y+.114,.382],[.35,y+.114,.382],.006,brass)
   }
  }
  for(let i=0;i<6;i++){
   const x=(i-2.5)*.45;
   drawer(back,x,.281,.377,.447,.407);drawer(back,x,1.91,.377,.447,.318)
  }
  box(back,0,.053,.19,2.77,.102,.343,ebony);
  // Printed stock counts stay legible when a shelf is full.
  ledger=canvasMap(640,676,()=>{});
  grainBox(back,.893,1.284,.155,.775,.79,.08,dark,.017);
  box(back,.893,1.284,.206,.72,.745,.02,brass,.008);
  nameplate(back,.893,1.284,.22,.707,.73,ledger);
  box(back,.897,.851,.215,.87,.032,.287,wood,.009);
  box(back,.897,.832,.302,.71,.008,.014,warm);
  for(let i=0;i<2;i++){
   const x=.684+i*.418;
   grainBox(back,x,.663,.236,.378,.245,.287,sage,.022,0,.29,2);
   roundSeam(back,x,.663,.382,.346,.208,.015,taupe,.0016);
   box(back,x,.683,.388,.129,.061,.009,bronze,.004);
   nameplate(back,x,.683,.394,.12,.051,inkMap(256,108,'#d7c59e','#37332a',i?'LINEN':'TOOLS'),.001)
  }
  const rack=group(root,wall+.06,0,0,Q);
  for(const type of [0,1]){
   const data=[];
   for(let i=type;i<22;i+=2){
    const col=i%11,depth=Math.floor(i/11);
    data.push([i,-1.21+col*.148,1.376,.278-.14*depth,1+.078*Math.sin(i*4.2)])
   }
   rows(rack,'food',data,q=>tin(q,0,0,0,type?.214:.232,.061,type?0x52634e:0x9e633e,nickel,type))
  }
  const water=[],veg=[];
  for(let i=0;i<20;i++)water.push([i,-1.188+(i%10)*.16,.96,.278-.135*Math.floor(i/10),1]);
  // Fill the visible middle bin first, then the flanking bins.
  for(const [i,x] of [-.475,.084,-1.034].entries()){
   veg.push([i*2,x-.112,.674,.222,1.29],[i*2+1,x+.112,.674,.222,1.52])
  }
  rows(rack,'water',water,q=>bottle(q,0,0,0,.332,.055,0x435249,6));
  rows(rack,'green',veg.filter(([i])=>!(i%2)),q=>freshVeg(q,0,0,0,1));
  rows(rack,'green',veg.filter(([i])=>i%2),q=>freshVeg(q,0,0,0,0));
  // Empty wooden bins deliberately remain when the last vegetables are used.
  for(let j=0;j<3;j++){
   const x=-1.034+j*.559;
   grainBox(back,x,.662,.222,.533,.024,.268,dark,.004);
   for(const dx of [-.266,.266])grainBox(back,x+dx,.662,.222,.016,.24,.276,oak,.003);
   for(const y of [.582,.664])grainBox(back,x,y,.358,.54,.068,.014,oak,.003);
   box(back,x,.665,.369,.103,.026,.006,iron,.003)
  }
 }
 function build(){
  const original=seed;made=true;
  const g=group(root),partition=group(root),frame=metal(0x6d5d49,.67,.36);
  for(let i=0;i<16;i++)grainBox(g,centre,-.041,-1.36+i*.181,3.295,.082,.178,floorM,.004);
  box(g,centre,-.081,0,3.30,.018,2.9,ebony);
  grainBox(g,centre,2.18,0,3.315,.124,2.90,tex(0x928982,wal,.79,.002),.013);
  for(const s of [-1,1]){
   const low=s<0?.24:.92,h=2.014-low;
   const window=group(g,-2.84,low+h*.5,s*1.41,s<0?0:pi);
   windowPane(window,0,0,0,2.635,h,.1);
   rim(window,0,0,0,2.69,h+.06,.134,.061,.07,iron);
   rim(window,0,0,.04,2.66,h+.02,.119,.014,.012,brass);
   for(const x of [-4.27,-1.437])grainBox(g,x,1.075,s*1.389,.18,2.16,.137,wood,.015,1);
   grainBox(g,-2.83,low*.5-.01,s*1.397,2.81,low,.119,dark,.011);
   grainBox(g,-2.83,low-.017,s*1.359,2.832,.048,.176,oak,.008);
   grainBox(g,-2.83,2.088,s*1.39,2.807,.15,.154,wood,.009);
   grainBox(g,-2.89,2.075,s*1.192,2.975,.1,.36,wood,.014);
   box(g,-2.89,2.02,s*1.19,2.819,.011,.025,warm);
   box(g,-2.89,2.046,s*1.01,2.888,.005,.003,brass)
  }
  // An open passage if the second upper room is fitted, a solid end otherwise.
  grainBox(partition,join,1.087,-.71,.096,2.177,1.48,wood,.01,1);
  grainBox(partition,join,1.087,1.325,.096,2.177,.25,wood,.01,1);
  grainBox(partition,join,2.097,.615,.096,.17,1.176,wood,.008);
  for(const z of [.043,1.188]){
   grainBox(partition,join,1.01,z,.168,2.026,.065,dark,.008,1);
   box(partition,join-.086,1.01,z,.009,1.965,.009,warm)
  }
  box(partition,join,.006,.615,.189,.012,1.137,bronze,.004);
  grainBox(end,join,1.01,.615,.068,2.02,1.131,wood,.005,1);
  const sign=group(end,join-.041,1.47,.615,-Q);
  nameplate(sign,0,0,0,.48,.207,inkMap(520,226,'#28322d','#e7cc94','07   /   B','WINTER   STORES'));
  buildStores(g);
  // A shallow stone worktop. The aisle next to the hatch stays clear.
  const counter=group(g,-3.394,0,1.423,pi);
  grainBox(counter,0,.423,.208,1.42,.843,.416,dark,.016);
  for(const x of [-.349,.349])for(const y of [.275,.642])drawer(counter,x,y,.428,.692,.352);
  grainBox(counter,0,.868,.236,1.48,.054,.5,pbrSlate,.009);
  box(counter,0,.819,.427,1.35,.008,.013,warm);
  grainBox(counter,.305,.911,.253,.552,.032,.29,oak,.015);
  for(let j=0;j<4;j++)lathe(counter,.314,.925+j*.026,.258,[[0,0],[.048,0],[.103,.049],[.101,.056],[.092,.052],[.043,.015],[0,.015]],j%2?clay:ivory,30);
  pot(counter,-.45,.896,.199,.91);mug(counter,-.106,.896,.306,.89,clay);
  grainBox(g,-3.24,.009,0,1.69,.018,1.012,sage,.008,0,.57);
  for(const z of [-.45,.45])for(const dz of [-.014,.014])box(g,-3.24,.0185,z+dz,1.63,.001,.009,taupe);
  for(const x of [-3.832,-2.635]){
   cyl(g,x,2.10,0,.134,.036,brass,.145,32);
   cyl(g,x,2.08,0,.106,.017,warm,.102,32)
  }
  for(const [obj,y] of [[g,.014],[hatch,2.34]]){
   grainBox(obj,-2.13,y,.55,.725,.028,.751,dark,.007);
   rim(obj,-2.13,y+(obj===g?.016:-.016),.55,.706,.72,.029,.015,.013,brass).rotation.x=Q;
   cyl(obj,-2.37,y,.55,.036,.047,brass,.036,16)
  }
  batch(g);batch(end);batch(partition);batch(hatch);
  root.position.y=floor;seed=original
 }
 function step(on,connected,upstairs){
  if(on&&!made)build();
  root.visible=on&&(upstairs||pantryLook==='winter');hatch.visible=on&&!upstairs;
  end.visible=!connected;
  if(root.visible)stock()
 }
 function hit(r,upstairs){
  const candidates=upstairs?[[upper,'down','回到一楼车厢'],[shelfBox,'stock','查看库存与补货 · 可炖 '+pots()+' 锅']]:[[lower,'winter','登上二层冬储舱']];
  let best=null;
  for(const [area,id,name] of candidates){
   if(!r.intersectBox(area,cross))continue;
   const t=r.origin.distanceTo(cross);
   if(t>.04&&t<3.18&&(!best||t<best.t))best={kind:'skyloft:'+id,name,t}
  }
  return best
 }
 function inspect(){
  winterOrder.open(pots())
 }
 function walk(x,z,connected){
  // Stop on either side of the jamb. The opening spans z=.076..1.155.
  if(connected&&x>=join+.32)return false;
  if(!connected||z<.30||z>.93){
   if(connected&&pos.x>=join+.32)return false;
   if(connected&&pos.x>join-.28&&pos.z>=.30&&pos.z<=.93)z=clamp(z,.30,.93);
   else x=Math.min(x,join-.28)
  }
  // Solid end faces stop a sideways approach. Clipping only the depth would
  // pull the camera across the full width of the booth or worktop in one step.
  const booth=winterSeat.enabled;
  if(booth&&pos.z<.234){
   if(pos.x>=-2.126)x=Math.max(x,-2.126);
   if(pos.x<=-3.846)x=Math.min(x,-3.846)
  }
  // This berth backs onto the sill and right partition. Slide along the
  // left face, then resolve the front after the booth and counter clamp X.
  const cabinet=snowBay.winterPlace();
  const box=cabinet?rvModsMod.bay.cabinetBounds(cabinet,22):null;
  if(box&&pos.z<box[3]&&pos.x<=box[0])x=Math.min(x,box[0]);
  if(pos.z>.703&&pos.x>=-2.463)x=Math.max(x,-2.463);
  pos.x=clamp(x,-3.90,join+.32);
  const edge=booth&&pos.x>-3.846&&pos.x<-2.126?.234:box&&pos.x>box[0]?box[3]:-1.115;
  pos.z=clamp(z,edge,pos.x<-2.463?.703:1.115);
  pos.y=floor+1.48;return true
 }
 return {entry,step,hit,walk,inspect,pots,get enabled(){return enabled()}}
})();
