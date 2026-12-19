// Local axes are those of the ceramic mug. +x points through the handle,
// +z points back to the seated player. The hand closes around the handle,
// while the sleeve is free to turn at the wrist as the cup tips.
const cupGrip=(()=>{
 const hand=group(decor),fingers=[],palm=group(hand),arm=group(hand);
 hand.visible=false;
 // Use a private generator so material work never changes weather or the deck.
 let seed=9175;
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const grainHide=canvasMap(512,512,(c,w,h)=>{
  const image=c.createImageData(w,h);
  for(let j=0;j<w*h;j++){
   const x=j%w,y=j/w|0;
   const shade=211+36*(noise()-.5)+6*Math.sin(x*.141+y*.072)+5*Math.cos(y*.39)+2*Math.sin(y*.061+x*.081);
   image.data.set([shade,shade,shade,255],j*4)
  }
  c.putImageData(image,0,0);
  for(let j=0;j<11000;j++){
   const x=noise()*w,y=noise()*h;
   c.strokeStyle=j%5?'#43311829':'#ffefca42';c.lineWidth=noise()+.42;c.beginPath();
   c.moveTo(x,y);c.quadraticCurveTo(x+1.5,y+1,x+1+noise()*4,y-1.5);c.stroke()
  }
 });
 grainHide.wrapS=grainHide.wrapT=T.RepeatWrapping;
 const knit=canvasMap(512,512,(c,w,h)=>{
  c.fillStyle='#595956';c.fillRect(0,0,w,h);c.lineCap='round';
  for(let i=-1;i<65;i++)for(let j=-1;j<33;j++)for(let side of [-1,1]){
   const x=i*8,y=j*16;
   c.strokeStyle=side<0?'#acada8':'#d2d1ca';c.lineWidth=3.4;
   c.beginPath();c.moveTo(x+4+side*3.7,y);c.quadraticCurveTo(x+4+side*2.6,y+8,x+4,y+15);c.stroke();
   c.strokeStyle='#ffffff52';c.lineWidth=.82;c.stroke()
  }
 });
 knit.wrapS=knit.wrapT=T.RepeatWrapping;
 renderer.initTexture(grainHide);renderer.initTexture(knit);
 function hide(color,roughness=.67){return new T.MeshStandardMaterial({color,roughness,map:grainHide,bumpMap:grainHide,bumpScale:.00026,side:T.FrontSide})}
 const buck=hide(0xa1744e),side=hide(0x805032),edge=hide(0x68412a,.77),cord=mat(0xb29a77),welt=mat(0x4f3728);
 const wool=new T.MeshStandardMaterial({color:0x585954,map:knit,bumpMap:knit,bumpScale:.00045,roughness:.92,side:T.FrontSide});
 const wax=hide(0x474c46,.86);
 // Smooth tapered oval sections along a centre line. Curvature, flex creases,
 // stitching and the padded seams follow the same surface in local space.
 function form(parent,rows,m,axis=[0,1,0],u=36,n=18,crush=()=>1){
  const up=V(...axis),centres=new T.CatmullRomCurve3(rows.map(r=>V(...r.slice(0,3)).multiplyScalar(.001)));
  const widths=new T.CatmullRomCurve3(rows.map((r,i)=>V(r[3],r[4],i)));
  const points=[],uv=[],ids=[];
  function skin(t,a,d=0){
   const p=centres.getPoint(t),f=centres.getTangent(t),w=widths.getPoint(t);
   const across=V().crossVectors(up,f).normalize(),along=V().crossVectors(f,across);
   const r=crush(t,a);
   return p.addScaledVector(across,(d+w.x*r)*.001*Math.cos(a)).addScaledVector(along,(d+w.y*r)*.001*Math.sin(a))
  }
  for(let j=0;j<=u;j++){
   const t=j/u;
   for(let i=0;i<=n;i++){
    const a=i*tau/n,p=skin(t,a);points.push(p.x,p.y,p.z);uv.push(i/n,t);
    if(i&&j){const k=j*(n+1)+i;ids.push(k-n-2,k-n-1,k, k-n-2,k,k-1)}
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ids);g.computeVertexNormals();
  const normal=g.attributes.normal;
  for(let j=0;j<=u;j++){
   const l=j*(n+1),p=V().fromBufferAttribute(normal,l).add(V().fromBufferAttribute(normal,l+n)).normalize();
   normal.setXYZ(l,p.x,p.y,p.z);normal.setXYZ(l+n,p.x,p.y,p.z)
  }
  mesh(parent,g,m,0,0,0);
  return (a0,a1,t0,t1,r,col,stitched=false,count=23,d=.02)=>{
   const get=t=>skin(lerp(t0,t1,t),lerp(a0,a1,t),d).toArray();
   if(stitched){for(let j=0;j<count;j++)rod(parent,get(j/count),get((j+.56)/count),r,col,5)}
   else tube(parent,Array.from({length:count+1},(_,i)=>get(i/count)),r,col,count*2)
  }
 }
 const pleat=(t,p,s)=>Math.exp(-(((p-t)/s)**2));
 const cuffLine=form(arm,[[0,0,-8,22,28],[0,0,0,27,33],[0,0,6,29,35],[0,-1,13,29,35],[0,-2,24,31,36],[0,-3,42,32,38],[0,-4,51,33,38],[0,-4,54,31,38]],wool,[0,1,0],29,84,(t,a)=>1+.026*Math.cos(35*a)+.018*Math.cos(t*13+a));
 cuffLine(0,tau,.29,.29,.00085,side);cuffLine(0,tau,.35,.35,.0004,cord);
 const hem=form(arm,[[0,-3,37,30,35],[0,-3,41,38,42],[0,-4,47,41,44],[0,-5,59,41,44],[0,-6,69,39,43],[0,-7,77,46,48],[0,-8,95,51,54],[0,-11,114,47,50],[0,-13,126,52,55],[0,-10,163,56,58],[0,-9,207,61,57],[0,-8,268,62,64],[0,-6,350,61,64],[0,-2,480,62,66]],wax,[0,1,0],56,36,
 (t,a)=>1+.033*Math.sin(6*a+11*t)+.043*Math.sin(21*t+3*a)+.021*Math.sin(13*a-5*t)-.064*pleat(t+.043*Math.sin(a),.42,.025));
 hem(0,tau,.13,.13,.0012,welt);hem(0,tau,.168,.168,.00042,cord,true,48);
 hem(1.6,1.46,.24,.97,.001,welt);hem(1.54,1.41,.24,.97,.00042,cord,true,72);
 const ridge=form(palm,[[137,71,125,2,3],[137,71,113,24,31],[137,71,88,25,34],[135,73,63,27,40],[133,74,35,25,44],[130,75,18,19,44],[126,75,6,15,40],[123,76,-5,9,34],[122,76,-8,1,3]],buck,[0,1,0],44,34,
  (t,a)=>1+.024*Math.sin(a*6+t*5)+.046*Math.sin(26*t+2*a)*pleat(t,.45,.25)-.045*pleat(t,.27,.021));
 for(const y of [2.52,2.96,3.36]){
  ridge(y+.02,y-.14,.37,.82,.00076,side);
  ridge(y-.012,y-.17,.379,.817,.00029,cord,true,19)
 }
 ridge(.14,6.42,.28,.28,.00095,edge);
 ridge(.14,6.42,.303,.303,.0004,cord,true,47);
 // Thumb pad on top, two fingers inside the loop. Lower fingers cradle its foot.
 const thumb=group(hand);
 const thumbEdge=form(thumb,[[124,86,72,6,6],[122,94,61,17,17],[116,102,45,19,18],[111,111,32,16.8,15],[104,121,21,13.8,12.8],[96,129,12,13.4,11.8],[86,131,4,12.4,11.7],[79,129,-2,10.5,10.1],[74,129,-5,7.2,6.9],[71,128,-6,.55,.55]],buck,[0,1,0],44,28,
  (t,a)=>1-.046*pleat(t+.017*Math.sin(a),.56,.021)-.025*pleat(t,.52,.014)+.01*Math.sin(t*52+a*2));
 thumbEdge(3.05,2.91,.15,.975,.00074,edge);
 thumbEdge(2.94,2.8,.21,.94,.00038,cord,true,23);
 thumbEdge(.04,.11,.24,.96,.00074,edge);
 for(let i=0;i<4;i++){
  const finger=group(hand);fingers.push(finger);
  const y=[97,75.8,53,36.2][i],x=i===3?117:126;
  const r=[10.8,10.5,10.2,9.1][i],end=[81,80,78,76][i];
  const shape=[[x+6,y,34,6,8],[x+2,y,18,13,r+1.4],[x,y,3,11.8,r+.5],
   [x-5,y,-15,11.2,r],[106-i*3,y-.7,-22,r,r],[91-i*2,y-1,-20,r,r-.25],[end+1,y-(i===2?4:2),-13,r*.85,r-.84],
   [end,y-(i>1?7:2),-2,r*.85,r-1.2],[end+1,y-(i>1?7:2),9,r*.77,r-1.6],[end+3,y-(i>1?7:3),14,r*.5,r*.54],[end+4,y-(i>1?7:3),16,.3,.3]];
  if(i>=2)for(let k=3;k<shape.length;k++){shape[k][1]-=(i===2?4:1);if(i===2)shape[k][2]-=k>=6?16:0;if(i===3&&k>=6){shape[k][0]+=12;shape[k][2]-=8}}
  const joint=form(finger,shape,i===0?buck:side,[0,1,0],43,25,
   (t,a)=>1+.021*Math.sin(38*t+a)-.056*pleat(t+.018*Math.sin(a),.27,.019)-.042*pleat(t,.49,.018));
  joint(2.23,2.57,.12,.953,.00053,edge);
  joint(2.14,2.45,.15,.89,.0003,cord,true,19)
 }
 // Combine only siblings that move together. Keep the cup rig in local coordinates.
 for(const part of [arm,palm,thumb,...fingers])batch(part);
 arm.position.set(.137,.071,.096);
 const wrist=V(),axis=V(0,0,1),v=V(),goal=V(),q=new T.Quaternion();
 function frame(t){
  const meet=T.MathUtils.smoothstep(t,.018,.246)*(1-T.MathUtils.smoothstep(t,2.128,2.406));
  hand.visible=meet>.001;
  if(!hand.visible)return;
  const loose=1-meet;
  hand.position.set(.21*loose,.046*Math.sin(pi*loose)-.055*loose,.29*loose).applyQuaternion(drinkCup.quaternion).add(drinkCup.position);
  hand.quaternion.copy(drinkCup.quaternion);
  thumb.position.set(.009*loose,.026*loose,.003*loose);
  thumb.rotation.z=.08*loose;
  for(let i=0;i<4;i++){
   const opening=clamp(loose*3.8,0,1);
   fingers[i].position.set(.019*opening,opening*.003*(1-i),-.017*opening);
   fingers[i].rotation.y=.17*opening;
  }
  // Bend the sleeve toward the player's elbow as the ceramic handle approaches.
  wrist.copy(arm.position).applyQuaternion(hand.quaternion).add(hand.position);
  goal.set(.326,-.312,-.012).applyQuaternion(cam.quaternion).add(cam.position);
  v.subVectors(goal,wrist).applyQuaternion(q.copy(hand.quaternion).invert());
  const span=v.length();
  v.normalize();
  v.z=Math.max(.15,v.z);v.x=clamp(v.x,-.33,.87);v.y=clamp(v.y,-.72,.22);v.normalize();
  arm.quaternion.setFromUnitVectors(axis,v);
  // At standing distance the end of the forearm can be inside the frame.
  // Extend only the coat behind the elbow, keeping the cuff and grip rigid.
  sleeve.visible=span>.448;
  if(sleeve.visible)sleeve.scale.z=clamp((span-.335)/.4,.3,6);
 }
 // Open glove and folded terry cloth are only shown at arm's reach.
 // These use the same leather and the same forearm as the handle grip.
 const dab=group(decor),pad=group(dab),rub=group(dab);
 dab.visible=false;
 const ragWool=wool.clone();ragWool.color.setHex(0x9e9f8e);
 const foldWool=wool.clone();foldWool.color.setHex(0x787d6e);
 const piping=mat(0x505847),thread=mat(0xb5a78f);
 function fold(sx,sy,j){
  const n=36,geo=new T.PlaneGeometry(sx,sy,n,n),pos=geo.attributes.position;
  for(let i=0;i<pos.count;i++){
   let x=pos.getX(i),y=pos.getY(i),u=2*x/sx,v=2*y/sy;
   const bevel=Math.pow(u*v,6);
   const rumple=.0028*Math.sin(12*u+1.2*v+3*j)+.0021*Math.cos(11*v-u+2.2*u*v);
   const depth=.0062+.008*j+rumple+(.002+.005*j)*(v**6+u**6)+.002*bevel;
   x*=1-.079*bevel+.02*Math.sin(v*5.6+u*1.75);
   y*=1-.102*bevel+.019*Math.sin(u*7.1+1.92*v+3*j);
   pos.setXYZ(i,x+.003*j,y-.006*j,depth)
  }
  geo.computeVertexNormals();
  const layer=mesh(pad,geo,j?ragWool:foldWool,0,0,0);
  const outline=(inset,z)=>{
   const loop=[];
   const add=(i,k)=>{const p=V().fromBufferAttribute(pos,k*(n+1)+i);p.z+=z;loop.push(p.toArray())};
   for(let i=inset;i<n-inset;i++)add(i,inset);
   for(let k=inset;k<n-inset;k++)add(n-inset,k);
   for(let i=n-inset;i>inset;i--)add(i,n-inset);
   for(let k=n-inset;k>inset;k--)add(inset,k);
   loop.push(loop[0]);
   return loop
  };
  tube(pad,outline(0,0),.0033,j?foldWool:piping,148);
  if(j){
   const seam=outline(1,.00057);tube(pad,seam,.00086,piping,148);
   const sew=outline(2,.00062);for(let i=0;i<sew.length-1;i+=2)rod(pad,sew[i],sew[i+1],.00048,thread,5)
  }
 }
 fold(.197,.161,0);fold(.18,.15,1);
 const towelGrip=form(rub,[[14,-114,55,4,3],[14,-104,51,29,21],[8,-82,45,34,24],[3,-61,39,39,25],[2,-38,37,43,23],[1,-14,34,42,20],[0,-4,32,32,13],[0,1,30,8,3]],buck,[0,0,1],36,31,
  (t,a)=>1+.022*Math.sin(t*15+a*5)+.022*Math.cos(t*20+a*2)-.05*pleat(t,.281,.021));
 for(const a of [.99,1.39,1.8]){
  towelGrip(a,a-.103,.37,.803,.0009,side);towelGrip(a-.03,a-.14,.385,.781,.00031,cord,true,17)
 }
 towelGrip(0,tau,.297,.297,.0013,side);towelGrip(0,tau,.326,.326,.00039,cord,true,50);
 for(let i=0;i<4;i++){
  const x=[-30,-10,10,29][i],y=[64,70,64,47][i],r=[10.4,10.6,10.2,9.1][i],d=(i-1.5)*3.3;
  const s=form(rub,[[x,-29,32,7,10],[x,-16,32,r+1,r+.98],[x,-6,32,r+1,r+1.63],[x+d*.45,y*.26,28,r,r+1],[x+d*.6,y*.48,27,r-.28,r],[x+d*.92,y*.69,25,r-1,r-.96],[x+d,y-9,24,r-.7,r-.87],[x+d,y-3,23,r-2,r-2],[x+d,y,23,1,1]],buck,[0,0,1],34,21,(t,a)=>1-.044*pleat(t,.47,.027)-.045*pleat(t,.68,.022)+.021*Math.cos(39*t+3*a));
  s(.414,.47,.17,.972,.00059,edge);s(2.741,2.74,.17,.972,.00053,side);
  s(.533,.59,.28,.89,.00025,cord,true,18)
 }
 const th=form(rub,[[-21,-62,33,7,7],[-29,-53,34,18,15],[-42,-37,29,16,14],[-52,-21,26,13,12],[-58,-7,25,12,11],[-61,4,23,10,10],[-62,9,23,.6,.6]],buck,[0,0,1],25,22);
 th(.71,.59,.14,.974,.00069,edge);th(.82,.73,.19,.915,.00034,cord,true,18);
 batch(pad);batch(rub);
 const reach=arm.clone(true),contact=V(),hold=V(),reachAxis=V(0,0,1),reachQ=new T.Quaternion();
 dab.add(reach);reach.position.set(.013,-.088,.048);
 // Leave the independent window-wiping rig untouched.
 const sleeve=group(arm,0,-.003,.375);
 form(sleeve,[[0,0,0,52,54],[0,0,35,65,66],[0,1,61,71,69],[0,1,80,68,68],
  [0,0,114,73,76],[0,0,192,75,76],[0,0,301,78,81],[0,0,400,84,84]],
  wax,[0,1,0],28,32,(t,a)=>1+.026*Math.cos(7*a+17*t)+.033*Math.sin(27*t+2*a)-.038*pleat(t,.42,.055));
 let down=false,priorX=0,previousTime=-10,turn=0,offAt=-10;
 function press(x,y){
  const gap=awakeTime-previousTime;
  if(down&&gap<.13)turn=lerp(turn,clamp((x-priorX)*3.8,-.16,.16),.34);else turn=0;
  priorX=x;previousTime=awakeTime;offAt=-10;
  contact.set(x,y,-1.788);
  down=cam.position.distanceTo(contact)<1.12&&cam.position.z-contact.z>.42&&y>1.01&&x>-1.49&&x<2.49;
 }
 function releasePad(withdraw=false){
  offAt=withdraw&&down&&dab.visible&&!$('steady').checked?awakeTime:-10;
  down=false;if(offAt<0)dab.visible=false
 }
 animators.push((time,dt)=>{
  if((!down&&time-offAt>.184)||hand.visible||windowBlinds()||inMotion||S.travel||flight.active||tour.active||document.hidden){releasePad();return}
  dab.visible=true;
  turn*=Math.exp(-4*dt);
  const dx=contact.x-cam.position.x,dy=contact.y-cam.position.y;
  dab.position.copy(contact);
  const retreat=down?0:T.MathUtils.smoothstep(time-offAt,0,.215);
  if(retreat>0){
   hold.set(.315,-.694,-.31).applyQuaternion(cam.quaternion).add(cam.position);
   dab.position.lerp(hold,retreat);
   dab.position.z+=.061*Math.sin(retreat*pi);
  }
  dab.rotation.set(retreat*.28,retreat*.18,clamp(.39-.44*dx+.11*dy+turn,-.24,.96)-.36*retreat);
  pad.scale.set(1+Math.abs(turn)*.07,1-.05*Math.abs(turn),1);
  rub.rotation.z=-turn*.28;
  hold.set(.234,-.357,-.092).applyQuaternion(cam.quaternion).add(cam.position);
  wrist.copy(reach.position).applyQuaternion(dab.quaternion).add(dab.position);
  v.subVectors(hold,wrist).applyQuaternion(reachQ.copy(dab.quaternion).invert());
  reach.scale.z=clamp((v.length()+.11)/.48,1,3);
  reach.quaternion.setFromUnitVectors(reachAxis,v.normalize())
 });
 // The bottle can turn inside the glove. Its label rotation must never twist
 // the wrist. Build just two finger curls, for ordinary and wide bottles.
 const curls=new Map(),tipAxis=V(1,0,0);
 let bottleHand,bottleArm,bottleCuff;
 function bottleGlove(r){
  const g=new T.Group();
  // Millimetres relative to the centre of the grip, knuckles on the far side.
  const back=form(g,[
   [r+53,-17,86,3,4],[r+48,-15,73,24,29],[r+42,-10,55,26,33],
   [r+32,-5,36,26,39],[r+23,-1,18,23,43],[r+18,0,3,19,42],
   [r+15,0,-9,15,38],[r+12,0,-16,5,32],[r+11,0,-17,1,3]
  ],buck,[0,1,0],35,28,(t,a)=>1+.023*Math.sin(23*t+2*a)-.048*pleat(t,.29,.024));
  back(0,tau,.266,.266,.00094,edge);
  back(0,tau,.295,.295,.00035,cord,true,38);
  for(const a of [2.58,3.04,3.5]){
   back(a,a-.09,.37,.78,.00075,side);
   back(a-.04,a-.13,.38,.77,.00031,cord,true,15)
  }
  for(let i=0;i<4;i++){
   const y=[30,9.5,-11,-29.5][i],w=[10.3,10.6,9.9,8.9][i],d=r+w-.8;
   const rows=[[r+22,y*.84,12,5,6],[r+15,y*.93,0,13,w+1]];
   // Preserve the lengths of the fingers as the opening of the grip changes.
   for(const t of [0,.22,.46,.7,.85,.93,.98,1]){
    const a=.24+t*[99,106,98,79][i]/d;
    const k=1-.13*t-.84*T.MathUtils.smoothstep(t,.88,1);
    rows.push([d*Math.cos(a),y-3*t,-d*Math.sin(a),w*k,w*k])
   }
   const seam=form(g,rows,i===0?buck:side,[0,1,0],29,18,
    (t,a)=>1-.054*pleat(t,.44,.025)-.042*pleat(t,.66,.019)+.014*Math.cos(31*t+a));
   seam(2.42,2.63,.17,.95,.00055,edge)
  }
  // The thumb rests at the near right edge, leaving the print unobstructed.
  const padLine=form(g,[
   [r+43,-8,58,7,9],[r+32,-4,48,18,18],[r+21,2,41,18,16],
   [r+11,11,r*.47+14,15,14],[r+1,16,r*.68+9,13,13],
   [r-7,17,r*.88+6,12,12],[r-12,16,r+4,10,10],
   [r-16,15,r+6,7,7],[r-19,14,r+7,.5,.5]
  ],buck,[0,1,0],34,22,(t,a)=>1-.055*pleat(t+.017*Math.sin(a),.55,.02));
  padLine(3.23,3.01,.17,.97,.00065,edge);
  padLine(3.12,2.9,.22,.94,.00033,cord,true,20);
  batch(g);
  g.children.forEach(a=>a.castShadow=false);
  curls.set(r,g);bottleHand.add(g);
  return g
 }
 function holdBottle(root,radius,height,tilt=0){
  if(!root){if(bottleHand)bottleHand.visible=false;return}
  if(!bottleHand){
   bottleHand=group(scene);bottleArm=arm.clone(true);
   bottleArm.traverse(a=>a.castShadow=false);
   bottleHand.add(bottleArm)
  }
  const r=radius>.042?46:34;
  if(bottleCuff)bottleCuff.visible=false;
  bottleCuff=curls.get(r)||bottleGlove(r);
  bottleHand.visible=bottleCuff.visible=true;
  const fit=clamp((radius*1000+10)/(r+10),.94,1.04);
  bottleCuff.scale.set(fit,1,fit);
  bottleHand.quaternion.copy(cam.quaternion).multiply(q.setFromAxisAngle(tipAxis,tilt));
  bottleHand.position.set(0,clamp(height*.304,.047,.084),0)
   .applyQuaternion(bottleHand.quaternion).add(root.position);
  bottleArm.position.set((r+42)*fit*.001,-.011,.058*fit);
  wrist.copy(bottleArm.position).applyQuaternion(bottleHand.quaternion).add(bottleHand.position);
  goal.set(.32,-.31,-.02).applyQuaternion(cam.quaternion).add(cam.position);
  v.subVectors(goal,wrist).applyQuaternion(q.copy(bottleHand.quaternion).invert());
  bottleArm.quaternion.setFromUnitVectors(axis,v.normalize());
  const extension=bottleArm.children[arm.children.indexOf(sleeve)];
  extension.visible=wrist.distanceTo(goal)>.44;
  extension.scale.z=1
 }
 return {frame,press,releasePad,holdBottle,rest(){hand.visible=false}}
})();
