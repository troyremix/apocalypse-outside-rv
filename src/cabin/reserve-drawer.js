// The fronts below the kitchen sink fold flat into a serving ledge. The
// runners, dividers and sealed packs move together in the same cabinet bay.
const reserveRack=(()=>{
 const {RESERVE_WIDTH:width}=drinkMod;
 const lampHome=counterLamp.position.clone(),underCounter=V(-.77,.839,1.247);
 const center=.8225,root=group(decor,center,0,1.082,pi);
 const front=new T.Group(),tray=new T.Group(),rails=[],covers=[];
 const felt=tex(0x485a50,lin,.91,.0018),lining=tex(0x4e4034,hide,.74,.001);
 const binding=metal(0xc4a169,.46,.34),edge=metal(0x72604c,.57,.47);
 const trim=basic(0xe6ca95),pad=tex(0x536256,hide,.77,.001);
 const xAt=n=>(n-5.5)*.104,zAt=j=>-.092-j*.133,yAt=j=>.177+.018*j;
 // A continuous panel, two catches, a recessed grip and a leather lining.
 grainBox(front,0,.234,0,1.323,.482,.042,wood,.008);
 rim(front,0,.23,.021,1.264,.424,.014,.003,.002,bronze);
 face(front,0,.346,.022,.419,.056,.021,ebony);
 for(const s of [-1,1]){
  cyl(front,s*.165,.347,.039,.012,.041,binding,.012,24,Q);
  cyl(front,s*.166,.347,.061,.012,.052,brass,.012,24,0,Q);
  for(const x of [.414,.548])cyl(front,s*x,.002,0,.012,.067,bronze,.012,24,0,Q)
 }
 cyl(front,0,.347,.061,.011,.29,lining,.011,40,0,Q);
 nameplate(front,0,.194,.022,.25,.081,inkMap(768,244,'#24332e','#eddbb9','饮 品 储 备','G A L L E Y    /    0 7'));
 rim(front,0,.194,.0223,.255,.086,.003,.003,.001,binding);
 grainBox(front,0,.228,-.022,1.29,.428,.009,lining,.004,0,.29);
 rim(front,0,.228,-.027,1.245,.39,.014,.0014,.001,edge);
 batch(front);front.position.y=.114;root.add(front);

 // Hidden while closed, including the three embossed inserts and all stock.
 grainBox(tray,0,.137,-.229,1.292,.032,.415,dark,.006);
 grainBox(tray,0,.17,-.035,1.29,.048,.022,oak,.004);
 box(tray,0,.191,-.031,1.284,.004,.005,binding);
 grainBox(tray,0,.235,-.435,1.288,.204,.019,wood,.005);
 box(tray,0,.333,-.424,1.262,.006,.006,bronze,.002);
 box(tray,0,.325,-.424,1.238,.003,.005,trim);
 for(const side of [-1,1]){
  grainBox(tray,side*.636,.192,-.231,.021,.117,.412,oak,.005,2);
  box(tray,side*.638,.248,-.23,.008,.006,.401,binding,.002);
  box(tray,side*.651,.151,-.317,.012,.034,.583,iron,.003);
  for(const z of [-.074,-.394])cyl(tray,side*.636,.252,z,.004,.003,bronze,.004,12)
 }
 batch(tray);root.add(tray);
 for(let j=0;j<3;j++){
  const g=new T.Group(),y=yAt(j),z=zAt(j);
  grainBox(g,0,y-.021,z,1.25,.034,.128,felt,.004,0,.21);
  for(let n=0;n<width;n++){
   const x=xAt(n);
   cyl(g,x,y-.002,z,.049,.004,pad,.049,40);
   goldBand(g,x,y,z,.047,.00086,edge);
   if(n>0)box(g,x-.052,y+.005,z,.003,.022,.105,bronze,.001)
  }
  grainBox(g,0,y+.002,z-.063,1.246,.041,.008,dark,.003);
  rod(g,[-.624,y+.023,z-.062],[.624,y+.023,z-.062],.002,binding);
  batch(g);tray.add(g);rails.push(g);
  if(j===0)continue;
  const board=new T.Group();
  grainBox(board,0,y-.008,z,1.24,.028,.129,dark,.004);
  for(const s of [-1,1]){
   box(board,s*.518,y+.006,z,.089,.003,.018,bronze,.001);
   box(board,s*.518,y+.008,z,.069,.002,.009,rubber,.001)
  }
  for(const side of [-1,1]){
   grainBox(board,side*.403,y+.012,z,.036,.011,.102,lining,.005,0,.07);
   for(const tilt of [-1,1])cyl(board,side*.403,y+.018,z+tilt*.04,.004,.002,binding,.004,16)
  }
  surface(board,0,y+.0064,z,.181,.046,
   new T.MeshStandardMaterial({map:inkMap(576,148,'#44392f','#d2b988',j===1?'Ⅱ　/　待安装':'Ⅲ　/　待安装'),roughness:.42}),0,-Q);
  rim(board,0,y+.007,z,.186,.05,.004,.002,.001,brass).rotation.x=-Q;
  batch(board);tray.add(board);covers[j]=board
 }
 const shade=basic(0xffffff,{transparent:true,depthWrite:false,map:canvasMap(64,64,c=>{
  const g=c.createRadialGradient(32,32,1,32,32,32);
  g.addColorStop(0,'#100805f0');g.addColorStop(.62,'#100805bd');g.addColorStop(1,'#10080500');
  c.fillStyle=g;c.fillRect(0,0,64,64)
 })});
 // Sealed packs of one kind share geometry and print textures. Instance
 // transforms are uploaded on stock changes only, including the short drop.
 const capacity=width*3,models=[],matrix=new T.Matrix4(),product=new T.Matrix4(),scratch=V();
 const order=[2,4,5,3,0,1]; // short cans at the front, tall bottles at the back
 let contents=[],started=0,extension=-1;
 function prepare(i){
  const pack=drinkModels.make(i),parts=[];
  pack.update(1,false,23);
  const seat=surface(pack.root,0,.0005,0,pack.radius*3.12,pack.radius*3.12,shade,0,-Q);
  seat.renderOrder=1;
  pack.root.updateMatrixWorld();
  pack.root.traverseVisible(m=>{
   if(!m.isMesh)return;
   const copies=new T.InstancedMesh(m.geometry,m.material,capacity);
   copies.renderOrder=m.renderOrder;copies.receiveShadow=true;
   copies.frustumCulled=false;copies.count=0;
   tray.add(copies);parts.push({copies,local:m.matrixWorld.clone()})
  });
  return {parts,h:pack.height,r:pack.radius}
 }
 function load(before){
  contents=[];let seq=0;
  started=performance.now();
  extension=before&&before.rows<S.reserve.rows?before.rows:-1;
  for(const [j,g] of rails.entries()){
   g.visible=j<S.reserve.rows;
   if(j)covers[j].visible=!g.visible
  }
  for(const i of order){
   const count=S.reserve.counts[i];
   if(!count)continue;
   const m=models[i]??=prepare(i);
   for(let k=0;k<count;k++){
    const n=contents.length,j=Math.floor(n/width),x=xAt(n%width),y=yAt(j),z=zAt(j);
    const arrival=before&&k>=before.counts[i]?seq++*48:-1;
    const bounds=new T.Box3(V(x-m.r,y,z-m.r),V(x+m.r,y+m.h,z+m.r));
    contents.push({i,x,y,z,k:count-1-k,arrival,bounds})
   }
  }
  arrange(0);
  if(!seq&&extension<0)started=0
 }
 function arrange(t){
  for(const {i,x,y,z,k,arrival} of contents){
   const f=arrival<0?1:T.MathUtils.smoothstep(t-arrival,0,310);
   const lift=.073*(1-f)+.005*Math.sin(f*pi*4)*(1-f);
   matrix.makeRotationY(.065*Math.sin(137*x+29*z)+.085*(1-f));
   matrix.setPosition(x,y+lift,z);
   for(const {copies,local} of models[i].parts)copies.setMatrixAt(k,product.multiplyMatrices(matrix,local))
  }
  models.forEach(({parts},i)=>{
   for(const {copies} of parts){
    copies.count=S.reserve.counts[i];copies.visible=copies.count>0;
    copies.instanceMatrix.needsUpdate=true
   }
  });
  for(const [j,g] of rails.entries())g.position.y=j===extension?.055*(1-T.MathUtils.smoothstep(t,0,380)):0
 }
 const probe=new T.Raycaster(),localRay=new T.Ray(),inverse=new T.Matrix4();
 function pick(x,y){
  probe.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},cam);
  localRay.copy(probe.ray).applyMatrix4(inverse.copy(tray.matrixWorld).invert());
  let nearest=Infinity,found=-1;
  for(const item of contents){
   if(!localRay.intersectBox(item.bounds,scratch))continue;
   const d=scratch.distanceToSquared(localRay.origin);
   if(d<nearest){nearest=d;found=item.i}
  }
  return found
 }
 function frame(amount){
  root.position.z=1.082-.49*T.MathUtils.smoothstep(amount,0,1);
  front.rotation.x=Q*T.MathUtils.smoothstep(amount,.06,.97);
  tray.visible=amount>0;
  // Switch the galley practical to the pull-out. Reuse its budget, dimmer
  // and colour temperature, without creating a new scene-wide light.
  const light=T.MathUtils.smoothstep(amount,.15,.91);
  counterLamp.position.lerpVectors(lampHome,underCounter,light);
  counterLamp.intensity*=1+.38*light;
  trim.color.setHex(0xffdeb1).multiplyScalar(.10+counterLamp.intensity*.39);
  if(started&&tray.visible){
   const t=performance.now()-started;arrange(t);if(t>560)started=0
  }
 }
 frame(0);
 return {load,pick,frame,center}
})();
