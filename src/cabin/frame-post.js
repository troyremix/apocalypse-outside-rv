// A retained load frame spans the rear partition. The indicator is bolted
// to the existing central upright, inside its clearance from the aisle.
const framePost=(()=>{
 const root=group(scene),X=2.966,Z=-1.011,Y=1.456;
 const steel=metal(0x555551,.73,.46),edge=metal(0xc29863,.73,.36);
 const low=metal(0x282b27,.47,.56),keys=['winterroom','skyloft','snowbay','craftbay','rearveranda'];
 for(const s of [-1,1]){
  const z=1.02*s;
  box(root,X,1.151,z,.108,2.261,.039,steel,.006,2);
  for(const dx of [-.038,.038])box(root,X+dx,1.15,z-s*.02,.005,2.22,.005,edge);
  for(const y of [.087,.83,1.98,2.207]){
   box(root,X,y,z,.116,.061,.057,low,.004);
   for(const dx of [-.037,.037]){
    cyl(root,X+dx,y,z-s*.032,.008,.008,edge,.008,6,Q);
    cyl(root,X+dx,y,z-s*.036,.003,.002,iron,.003,6,Q)
   }
  }
  for(const dx of [-.063,.063]){
   const foot=V(X+dx,2.041,s*.995),head=V(X+dx,2.263,s*.745);
   rod(root,foot.toArray(),head.toArray(),.012,steel);
   for(const t of [.046,.882])rod(root,foot.clone().lerp(head,t).toArray(),foot.clone().lerp(head,t+.077).toArray(),.017,edge)
  }
 }
 box(root,X,2.277,0,.141,.049,2.054,steel,.008,2);
 box(root,X,2.251,0,.074,.005,1.9,low);
 for(const x of [-.052,.052])box(root,X+x,2.251,0,.006,.005,1.879,edge);
 const mount=group(root,X,Y,Z);
 box(mount,0,0,.023,.114,.344,.041,low,.009,4);
 box(mount,0,0,.044,.11,.337,.008,edge,.004,3);
 const enamelFace=canvasMap(340,1080,(c,w,h)=>{
  c.fillStyle='#243333';c.fillRect(0,0,w,h);
  for(let j=0;j<1050;j++){c.fillStyle='rgba(223,207,154,'+(.012+.009*Math.cos(j*4.569))+')';c.fillRect(0,j,w,1)}
  c.strokeStyle='#957c55';c.lineWidth=3;c.strokeRect(11,11,w-22,h-22);
  c.font='bold 76px Georgia';c.fillStyle='#e9cb91';c.textAlign='center';c.fillText('07',170,128);
  c.font='34px "Microsoft YaHei",sans-serif';c.fillText('驻车展开',170,191);
  c.fillStyle='#99845e';c.fillRect(38,225,w-76,3);
  c.font='bold 41px "Microsoft YaHei",sans-serif';c.textAlign='left';
  ['冬储舱','星空舱','听雪舱','工  坊','车尾书房'].forEach((txt,i)=>{
   c.fillStyle='#f8e7bf';c.fillText(txt,114,349+126*i);c.fillStyle='#73694d';c.fillRect(43,401+i*126,253,2)
  });
  c.fillStyle='#e0c08c';c.font='29px Georgia';c.fillText('R O V E R   /   0 7',56,997)
 });
 face(mount,0,0,.0485,.102,.325,.006,mat(0xf4edda,{map:enamelFace,roughness:.39,metalness:.17}));
 for(const x of [-.04,.04])for(const y of [-.152,.152]){
  cyl(mount,x,y,.05,.0037,.003,edge,.0037,16,Q);
  box(mount,x,y,.0516,.0048,.00061,.0003,iron).rotation.z=x*14
 }
 const lamps=keys.map((id,i)=>{
  const y=.1625-(333+126*i)*.325/1080,glass=basic(0x373835);
  cyl(mount,-.029,y,.049,.009,.004,low,.009,28,Q);
  ring(mount,-.029,y,.052,.0082,.0011,edge);
  ball(mount,-.029,y,.051,.0067,.0067,.004,glass);
  return glass
 });
 batch(root);root.visible=false;
 let previous=-1;
 animators.push(()=>{
  const rig=activeRig();
  root.visible=rvModsMod.carriesFrame(rig);
  const mask=root.visible?rig.equipped:-1;
  if(previous===mask)return;
  renderer.shadowMap.needsUpdate=true;previous=mask;
  if(root.visible)keys.forEach((id,i)=>lamps[i].color.setHex(rigHas(rig,id)?0xffc06d:0x373835))
 });
 const test=new T.Box3(V(X-.062,Y-.18,Z+.009),V(X+.062,Y+.18,Z+.06)),point=V();
 return {
  hit(ray){
   if(!root.visible||player!=='walk'||ray.origin.z<=Z||!ray.intersectBox(test,point))return null;
   const t=point.distanceTo(ray.origin);
   if(t<1.78)return {t,kind:'framePost',name:rigPreview?'承重架 · 返回试住':'承重架 · 查看驻车展开图'}
  },
  visit(){
   closeModal();
   teleport('walk',()=>msg(root.visible?'亮灯的舱室已展开。轻点铭牌打开驻车展开图。':'卧室门旁的立柱会接入承重架和五盏舱灯。按 2 查看展开图。',4400),
    [2.857,1.52,-.378,-.186,-.112,52])
  }
 }
})();
