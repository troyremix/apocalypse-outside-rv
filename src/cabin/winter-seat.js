// A second place setting for the same meal. The tray is moved by supper.js;
// removing the seat or changing floors never creates or consumes a dish.
const winterSeat=(()=>{
 const root=group(scene),cx=-2.973,base=2.60,tableZ=-1.046;
 const serving=V(cx,base+.755,tableZ),padX=.367,padZ=-.936;
 const cupPoint=V(cx+padX,base+.7555,padZ);
 const cupBox=new T.Box3().setFromCenterAndSize(cupPoint.clone().add(V(.022,.072,0)),V(.19,.148,.144));
 const seatView=[cx+.04,base+1.144,-.262,.045,-.247,69];
 const stand=[cx+.26,base+1.48,.403,.32,-.54,68];
 const booth=new T.Box3(V(cx-.666,base+.16,-1.338),V(cx+.666,base+.945,-.025));
 const placeMat=new T.Box3(V(cx-.254,base+.735,-1.233),V(cx+.254,base+.77,-.84)),pt=V();
 const enabled=()=>winterRoom.enabled&&rigHas(activeRig(),'winterseat');
 const dining=()=>player==='winterSeat'&&enabled()&&rigHas(S.rig,'winterseat');
 root.visible=false;
 let ready=false,placed=null,lamp,cond;
 function build(){
  ready=true;const savedSeed=seed,g=group(root);
  const leatherBack=tex(0x996f54,hide,.67,.002),suede=tex(0x867459,lin,.91,.002);
  const edge=mat(0xb59169,{roughness:.86}),light=litColor(0xffddaa,1.12,.085);
  // Align every highlight to its physical fold. Darker hems stay visible at noon.
  light.map=canvasMap(960,256,(ctx,w,h)=>{
   const fade=ctx.createLinearGradient(0,0,0,h);
   for(const [t,c] of [[0,'#96724b'],[.038,'#dcba87'],[.28,'#fff1cd'],[.58,'#fffcf0'],[.93,'#f4d9ab'],[1,'#96754b']])fade.addColorStop(t,c);
   ctx.fillStyle=fade;ctx.fillRect(0,0,w,h);
   for(let i=0;i<w;i++){
    const f=Math.abs((i%20)/10-1);
    ctx.fillStyle='rgba(92,49,23,'+(.24*f*f+.076*(i%2))+')';ctx.fillRect(i,0,1,h)
   }
   ctx.fillStyle='#97512210';
   for(let j=1;j<h;j+=3)ctx.fillRect(0,j,w,1)
  });
  // Bolted pedestal and curved banquette, with piped cushions and a stitched back.
  grainBox(g,0,.176,-.297,1.263,.319,.484,dark,.027,0,.69,3);
  grainBox(g,0,.395,-.307,1.323,.157,.55,leatherBack,.069,2,.65,5);
  roundSeam(g,0,.423,-.307,1.304,.524,.065,edge,.0026,-Q);
  grainBox(g,0,.568,-.068,1.336,.688,.145,wood,.044,0,.75,4);
  grainBox(g,0,.674,-.136,1.27,.472,.14,leatherBack,.062,0,.64,5);
  for(let i=0;i<7;i++)grainBox(g,(i-3)*.168,.691,-.19,.174,.407,.089,leatherBack,.043,1,.47,4);
  for(const s of [-1,1]){
   grainBox(g,s*.623,.481,-.293,.112,.242,.53,leatherBack,.046,0,.49,4);
   box(g,s*.622,.327,-.294,.109,.009,.523,brass,.003);
   cyl(g,s*.486,.15,-1.183,.033,.295,bronze,.028,14);
   rod(g,[s*.486,.276,-1.18],[s*.486,.727,-.921],.026,bronze)
  }
  grainBox(g,0,.716,tableZ,1.355,.065,.593,oak,.032,0,.92,4);
  grainBox(g,0,.687,tableZ,1.328,.025,.566,dark,.012);
  roundSeam(g,0,.712,tableZ,1.352,.592,.035,brass,.0031,-Q);
  grainBox(g,0,.751,tableZ,.518,.008,.381,suede,.004,0,.24,2);
  roundSeam(g,0,.755,tableZ,.489,.354,.014,pale,.00085,-Q);
  // A small fluted brass table light with a pleated parchment shade.
  // Batch movable items at the origin so their local geometry stays reusable.
  lamp=new T.Group();
  lathe(lamp,0,0,0,[[.078,0],[.079,.016],[.072,.024],[.049,.028],[.023,.047],[.012,.066],[.012,.24]],brass,40);
  for(const y of [.011,.039,.194,.237])goldBand(lamp,0,y,0,y<.02?.078:y<.05?.032:.015,.0024,bronze);
  const shade=new T.CylinderGeometry(.081,.126,.149,96,1,true),p=shade.attributes.position;
  for(let i=0;i<p.count;i++){
   const s=i%97%2?.963:1;
   p.setX(i,p.getX(i)*s);p.setZ(i,p.getZ(i)*s)
  }
  shade.computeVertexNormals();light.side=T.DoubleSide;mesh(lamp,shade,light,0,.278,0);
  for(const [y,r] of [[.203,.126],[.352,.081]])goldBand(lamp,0,y,0,r,.0031,brass);
  // The overhead view sees the frosted top of the shade. Keep its light
  // independent of the vertical folds on the cloth around it.
  const opal=litColor(0xffe9bd,1.05,.098);
  opal.map=canvasMap(192,192,c=>{
   const shine=c.createRadialGradient(96,96,8,96,96,96);
   shine.addColorStop(0,'#fffdf4');shine.addColorStop(.79,'#f8efd7');shine.addColorStop(1,'#b38b60');
   c.fillStyle=shine;c.fillRect(0,0,192,192)
  });
  cyl(lamp,0,.35,0,.081,.003,opal,.081,64);
  goldBand(lamp,0,.352,0,.067,.0009,bronze);
  cyl(lamp,0,.353,0,.014,.004,brass,.012,28);
  ball(lamp,0,.36,0,.007,.007,.007,bronze,16);
  ball(lamp,0,.29,0,.043,.049,.043,opal,14);
  // Stoneware cruet, pepper mill, salt cellar and a pair of cloth napkins.
  cond=new T.Group();
  grainBox(cond,0,.011,0,.288,.022,.173,wood,.01);
  roundSeam(cond,0,.022,0,.273,.16,.012,brass,.0016,-Q);
  lathe(cond,.065,.022,-.01,[[0,0],[.037,0],[.039,.02],[.028,.061],[.027,.098],[.039,.142],[.034,.154],[.021,.155]],dark,32);
  ball(cond,.065,.197,-.01,.043,.036,.043,wood,22);
  cyl(cond,.065,.235,-.01,.011,.012,brass,.012,16);
  for(const y of [.043,.16])goldBand(cond,.065,y,-.01,.039,.0016,bronze);
  lathe(cond,-.06,.022,.012,[[0,0],[.042,0],[.046,.063],[.04,.069],[0,.069]],ivory,32);
  cyl(cond,-.06,.096,.012,.044,.014,wood,.042,30);
  ball(cond,-.06,.108,.012,.011,.009,.011,brass,10);
  for(let i=0;i<2;i++){
   const napkin=group(g,-.452,.756+i*.013,-.903,i?-.13:-.08);
   grainBox(napkin,0,0,0,.19,.013,.138,taupe,.005,0,.17);
   for(const z of [-.058,.058])box(napkin,0,.0069,z,.179,.0007,.002,pale)
  }
  // The shared mug rests on its foot ring, 2 mm above its local origin.
  const pad=group(g,padX,.749,padZ);
  cyl(pad,0,.003,0,.092,.006,bronze,.092,56);
  cyl(pad,0,.006,0,.089,.005,leatherBack,.089,64);
  goldBand(pad,0,.008,0,.089,.0015,brass);
  for(let i=0;i<60;i++){
   const a=tau*i/60;
   box(pad,.081*Math.sin(a),.00865,.081*Math.cos(a),.0044,.00045,.00068,edge).rotation.y=a
  }
  batch(g);batch(lamp);batch(cond);cond.rotation.y=Q;
  root.add(lamp,cond);root.position.set(cx,base,0);seed=savedSeed
 }
 function position(plan){
  if(!ready||placed===plan)return;
  placed=plan;
  const [x,z]=plan.lamp,[a,b]=plan.tray;
  lamp.position.set(x/1000,.749,z/1000);cond.position.set(a/1000,.749,b/1000);
  bulb.set(cx+lamp.position.x,base+1.022,lamp.position.z);
  root.updateWorldMatrix(true,true);renderer.shadowMap.needsUpdate=true
 }
 const cast=new T.Raycaster(),hits=[],bounds=new T.Box3(),half=V();
 function findPiece(ray){
  if(!ready||!root.visible)return null;
  cast.ray.copy(ray);cast.far=3;hits.length=0;
  // Only test triangles when the ray actually crosses the object's envelope.
  for(const item of [lamp,cond]){
   const tall=item===lamp;
   half.set(tall?.131:.088,tall?.184:.122,tall?.131:.145);
   bounds.min.copy(item.position).add(root.position).sub(half);bounds.min.y=base+.749;
   bounds.max.copy(item.position).add(root.position).add(half);bounds.max.y+=half.y;
   if(ray.intersectsBox(bounds))cast.intersectObject(item,true,hits)
  }
  if(hits.length)return {key:hits[0].object.parent===lamp?'lamp':'tray',at:hits[0].point}
  return null
 }
 function step(upstairs){
  const show=upstairs&&enabled();
  if(show&&!ready)build();
  root.visible=show;
  if(show)position(diningEditor.preview||S.diningLayout)
 }
 function sit(){
  if(!enabled()||inMotion||flight.active||S.travel)return;
  if(terminal)closeModal();if(hiddenUI())silent(false);
  teleport('winterSeat',()=>{
   cue('clothTrack');
   msg(dining()?(S.dish?'已把'+pantry[S.dish][0]+'带上楼，按 J 享用，T 喝一口。':'按 J 选一道菜，按 T 喝一口。'):'免费试坐　·　按 2 回到工坊安装。',3100)
  },seatView)
 }
 function leave(){if(!inMotion)teleport('walk',null,stand)}
 function meal(){
  if(!dining())return msg('正在试坐。按 2 安装餐座后就能在这里用餐。');
  if(S.dish)roadAction('eat');else if(!supperHit.repeat())showBook('home')
 }
 function hit(ray){
  if(player==='winterSeat'){
   if(!dining())return null;
   const piece=findPiece(ray);
   if(piece)return {kind:'skyloft:'+piece.key,name:piece.key==='lamp'?'挪动餐灯':'挪动调味盘'};
   if(ray.intersectBox(cupBox,pt))return {kind:'tea',name:cupAction(),t:ray.origin.distanceTo(pt)};
   if(S.dish&&supperHit(ray)<1.7)return {kind:'skyloft:meal',name:'享用'+pantry[S.dish][0]};
   if(!S.dish&&!supperHit.tasting()&&!supperHit.repeat()&&ray.intersectBox(placeMat,pt))return {kind:'skyloft:meal',name:'选一道菜'};
   return null
  }
  if(player!=='walk'||!ray.intersectBox(booth,pt))return null;
  const t=ray.origin.distanceTo(pt);
  if(t<2.15)return {kind:'skyloft:dine',name:'在窗边餐座坐下',t}
 }
 const bulb=V(cx-.576,base+1.022,-1.156);
 return {bulb,serving,cupPoint,findPiece,position,sit,leave,meal,hit,step,get enabled(){return enabled()},get dining(){return dining()}}
})();
