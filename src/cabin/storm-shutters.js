// All seven motors share a travel clock. The saved switch is the destination,
// not the current mechanical position. Boarding another RV snaps to its switch.
const stormShutters=(()=>{
 const tracks=[],speed=.687;
 let owner=S,extent=has('shutter')&&S.blinds?1:0,coverage=extent,drive=null;
 const target=()=>has('shutter')&&windowBlinds()&&!S.travel?1:0;
 const brush=canvasMap(1024,256,(c,w,h)=>{
  let seed=2671;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  c.fillStyle='#d3d3d1';c.fillRect(0,0,w,h);
  for(let i=0;i<5300;i++){
   const x=rand()*w,y=rand()*h;
   c.fillStyle=i%4?'#f7f5ed25':'#4437311a';
   c.fillRect(x,y,2+rand()**2*147,.3+rand()*.63)
  }
  for(let i=0;i<33;i++){
   const x=rand()*w,y=rand()*h;
   c.strokeStyle='#fff4dc6b';c.lineWidth=.45;
   c.beginPath();c.moveTo(x,y);c.lineTo(x+rand()*16,y+rand()*2-1);c.stroke()
  }
 });
 const alloy=new T.MeshStandardMaterial({color:0x777a71,map:brush,metalness:.48,roughness:.46});
 // Folded return at the bottom and a rolled catch on top. The ends ride
 // inside the two guide channels. Texture coordinates span the whole sheet.
 function blade(span,pitch,i,total){
  const g=new T.BufferGeometry(),pos=[],uv=[],indices=[];
  const profile=[[-.43,.033],[-.419,.041],[-.389,.044],[-.355,.044],[-.337,.042],
   [-.245,.044],[.04,.047],[.26,.0475],[.355,.0465],[.37,.049],[.405,.049],
   [.43,.046],[.43,.038],[.39,.035],[.285,.036],[-.31,.031],[-.41,.03],[-.43,.033]];
  for(let j=0;j<profile.length;j++){
   const [y,z]=profile[j],a=j*2,v=(i+.5+y)/total;
   pos.push(-span,y*pitch,z,span,y*pitch,z);uv.push(0,v,1,v);
   if(j)indices.push(a-2,a-1,a,a,a-1,a+1)
  }
  g.setIndex(indices);g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.computeVertexNormals();return g
 }
 function add(x,z,b,t,w,yaw){
  const length=t-b-.128,origin=t-.074,count=Math.ceil(length/.094),pitch=length/count;
  const pack=group(scene,x,origin,z,yaw),rows=new T.Group(),rail=new T.Group();
  const span=w/2-.057;
  for(let i=0;i<count;i++){
   const y=(i+.5)*pitch;
   mesh(rows,blade(span,pitch,i,count),alloy,0,y,0);
   for(const side of [-1,1])cyl(rows,side*(span-.068),y,.047,.0042,.0026,iron,.0042,12,Q)
  }
  // Merge bottom first, then reveal whole rows inside the motor casing.
  // Independent rigid parts avoid stretching the fittings on short windows.
  batch(rows);
  const surfaces=rows.children.map(m=>({geo:m.geometry,stride:m.geometry.attributes.position.count/count}));
  box(rail,0,0,.046,w-.112,.046,.032,ebony,.005,2);
  box(rail,0,-.022,.046,w-.123,.009,.022,rubber,.003);
  box(rail,0,.014,.062,w-.149,.003,.002,iron);
  box(rail,0,0,.063,.167,.019,.003,bronze,.001);
  box(rail,0,0,.065,.094,.002,.001,brass);
  for(const side of [-1,1]){
   cyl(rail,side*.07,0,.065,.004,.002,brass,.004,16,Q);
   box(rail,side*.07,0,.0662,.005,.001,.0006,iron).rotation.z=.7*side
  }
  batch(rail);pack.add(rows,rail);
  const track={x,z,count,pitch,length,origin,pack,surfaces};
  tracks.push(track);pose(track)
 }
 function pose({length,pack,origin,pitch,surfaces}){
  const fall=coverage*length,n=Math.max(0,Math.ceil((fall-.022)/pitch));
  pack.visible=fall>.0001;pack.position.y=origin-fall;
  for(const {geo,stride} of surfaces)geo.setDrawRange(0,n*stride)
 }
 function arm(){
  const to=target();
  drive?.fade?.();drive=null;
  if(to===extent||S!==owner)return null;
  const dist=p=>Math.hypot(cam.position.x-p.x,cam.position.z-p.z);
  const {x,z,count}=tracks.reduce((a,b)=>dist(a)<dist(b)?a:b);
  drive={x,z,to,count,duration:Math.abs(to-extent)/speed};
  return drive
 }
 function step(dt){
  const want=target(),before=extent,old=coverage;
  if(owner!==S||!has('shutter')){owner=S;extent=want;drive?.fade?.();drive=null}
  else if(before!==want)extent=clamp(before+(want?dt:-dt)*speed,0,1);
  if(drive&&drive.to!==want){drive.fade?.();drive=null}
  if(before===extent)return false;
  coverage=extent*extent*(3-2*extent);
  for(const p of tracks)pose(p);
  if(drive){
   if(extent===want){drive.fade?.();cue('shutterStop',drive);drive=null}
   else if(Math.round(old*drive.count)!==Math.round(coverage*drive.count))cue('shutterRow',drive)
  }
  return extent===want||Math.floor(old*14)!==Math.floor(coverage*14)
 }
 function prepare(list){
  renderer.initTexture(brush);
  tracks[0].pack.traverse(a=>{if(a.isMesh)list.children.push(a)})
 }
 return {add,step,arm,prepare,get extent(){return extent},get coverage(){return coverage}}
})();
