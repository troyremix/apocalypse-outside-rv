// Northport tug N09. Physical objects, camera targets and audio read a single
// harbour clock. Persistent progress belongs only to the save transactions.
const northPier=(()=>{
 const ease=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
 const steel=0x495b62,blue=0x27454e,soot=0x232626,cable=0x38322b,oil=0x634533,oxide=0x8e5136,amber=0xcb934a,
       ivory=0xe0d7c1,white=0xc4c7bc,red=0xa0452d,khaki=0x91855e;
 const homeX=.349,homeZ=-7.037,seconds=24,liftTime=4.65;
 const rigOrigin=V(2.632,.916,-2.733),rest=V(1.994,1.38,-4.189),hold=V(1.489,-.737,-4.05);
 const hooks=[1.078,.812,1.192],centres=[.451,.376,.536];
 const ambient=new WeakMap(),targets=[V(),V(),V()],tip=V(),hook=V(),guy=V(),point=V();
 const wake={value:new T.Vector4(2.15,-11.71,-.214,0)},lamplight={value:0};
 const worklamp={value:new T.Vector4()},drift={value:[new T.Vector4(),new T.Vector4(),new T.Vector4()]};
 const valid=i=>Number.isInteger(i)&&i>=0&&i<3;
 let dock,ship,lines,pack,stencil,glow,gear,loads,rig,tug,gauge;
 let stamp=0,last=null;
 function state(){
  let a=ambient.get(S);
  if(!a){
   a={clock:0,run:S.cove?.home?1:0,playing:false,queue:[],hoist:0,level:.42,find:-1,centering:0,
    offsets:[0,0,0],water:-1.29,frame:false,locked:[null,null,null]};
   ambient.set(S,a)
  }
  return a
 }
 function find(i){
  if(!valid(i)||((S.cove?.nets||0)&1<<i))return false;
  const a=state();a.find=i;a.centering=0;return true
 }
 function collect(i){
  const a=state();
  if(!valid(i)||a.queue.includes(i))return false;
  // Keep the selected parcel in the hook's lane even after a mobile focus
  // request. Only its vertical bob continues while the boom pays out.
  a.locked[i]=last===a&&a.frame?targets[i].clone():null;
  a.queue.push(i);
  return true
 }
 function sail(){
  const a=state();a.playing=true;a.run=0;a.find=-1;a.queue.length=0;a.hoist=0;a.locked.fill(null);
  return true
 }
 function skip(){
  const a=state();if(!a.playing)return false;
  a.run=1;a.playing=false;return true
 }
 function target(i){
  if(!valid(i)||S.site!==1||S.detour||S.travel||S.event||S.cove?.nets&1<<i)return null;
  const a=state();
  if(a.queue.includes(i)||a.playing)return null;
  if(!a.frame||last!==a)return V([-1.81,.34,2.46][i],a.water+centres[i],[-6.35,-6.929,-6.467][i]);
  return targets[i].clone()
 }
 function init(args){
  dock=args.dock;ship=args.ship;pack=args.pack;stencil=args.stencil;glow=args.glow;lines=args.lines
 }
 const pipe=(g,a,b,r,c=steel)=>rod(g,a,b,r,c,8);
 const wrap=(g,p,r,c=oil,n=14)=>tube(g,p,r,c,n);
 const hoop=(g,x,y,z,r,t,c,u=Q)=>ring(g,x,y,z,r,t,c,u,0,tau,24);
 // One bulb and a depth-tested falloff. Dim at noon without a hard transition at dusk.
 function light(g,x,y,z,tint,r=.049,width=1.42){
  const m=basic(tint),halo=new T.SpriteMaterial({map:glow,transparent:true,depthWrite:false,color:tint,blending:T.AdditiveBlending});
  const sprite=new T.Sprite(halo);sprite.position.set(x,y,z+.029);sprite.scale.setScalar(width);g.add(sprite);
  const core=ball(g,x,y,z,r,r*1.065,r,m,9);
  core.castShadow=core.receiveShadow=false;
  const base=m.color.clone();
  return v=>{
   m.color.copy(base).multiplyScalar(.019+v*3.55);
   halo.opacity=Math.min(.88,v*(.67+.23*skyNight()));sprite.visible=halo.opacity>.012
  }
 }
 function striped(g,x,y,z,w,h){
  box(g,x,y,z,w,h,.016,soot);
  for(let j=0;j<5;j++)box(g,x+(j-2)*w*.175,y,z+.011,w*.078,h*.933,.013,amber).rotation.z=-.332
 }
 // A fixed tide gauge by the fairway. The floating mooring caps move with
 // the vessel, so they cannot carry a historical high-water mark.
 function tidePost(){
  const root=group(dock,2.815,0,-5.38,-.57),post=group(root),deposit=group(root);
  const timber=0x52473e,tar=0x302e2a,iron=0x423f37,chalk=0xc5bfa2;
  cyl(post,0,-.964,0,.175,4.826,timber,.165,22);
  cyl(post,0,-.962,0,.178,2.584,tar,.175,22);
  // Weathered timber seams, bolts and a graduated enamel strip.
  for(let i=0;i<26;i++){
   const a=i*2.39996,x=Math.sin(a),z=Math.cos(a),h=.16+.53*(.5+.5*Math.cos(57*i));
   const y=1.395-i%4*.44;
   pipe(post,[.167*x,y,.167*z],[.17*x,y-h,.17*z],.0045,i%3?tar:0x736155)
  }
  for(const y of [-.67,.244,1.352]){
   cyl(post,0,y,0,.183,.094,steel,.182,22);
   for(let i=-2;i<=2;i++)cyl(post,.185*Math.sin(i*.68),y,.185*Math.cos(i*.68),.017,.023,iron,.017,6,Q)
  }
  cyl(post,0,1.452,0,.19,.05,iron,.163,22);
  cyl(post,0,1.482,0,.154,.022,oxide,.143,22);
  box(post,-.045,.415,.176,.097,1.71,.017,ivory,.005);
  for(let i=0;i<=32;i++){
   const w=i%5?.042:.089;
   box(post,-.091+w*.5,1.219-i*.05,.186,w,.018,.004,i%10?soot:red)
  }
  for(const y of [1.003,1.057])hoop(post,0,y,0,.185,.021,oil);
  pipe(post,[.113,1.024,-.032],[.318,1.024,-.032],.031,iron);
  pack(post,.32);
  // Broken crust and a darker band where the salt water soaked into wood.
  // The contour closes around the post, even when viewed from the sky loft.
  const rim=(offset,height,radius,color)=>{
   const geo=new T.CylinderGeometry(radius,radius,1,72,1,true),p=geo.attributes.position;
   for(let i=0;i<p.count;i++){
    const a=tau*(i%73)/72,wave=.012*Math.sin(a*7)+.004*Math.cos(a*19);
    const fringe=.017*(.5+.5*Math.sin(31*a))*Math.sin(5*a)**2;
    p.setY(i,offset+wave+(i<73?0:-height-fringe))
   }
   geo.computeVertexNormals();mesh(deposit,geo,color,0,.966,0)
  };
  rim(.014,.206,.171,0x383732);rim(.012,.078,.173,0x9e9279);
  rim(.019,.041,.177,0xebe6c9);rim(-.104,.016,.174,0x968e78);
  // The same high-water edge continues over the face of the enamel ruler.
  for(let i=0;i<14;i++){
   const h=.016+.006*Math.cos(i*3)+.014*Math.sin(i)**4;
   box(deposit,-.091+.0071*i,.976+.006*Math.cos(i)-h*.5,.19,.0074,h,.002,chalk)
  }
  for(let i=0;i<39;i++){
   const a=i*2.4;
   ball(deposit,.175*Math.sin(a),.918-.112*Math.sin(a*9)**4,.175*Math.cos(a),
    .005+i%4*.002,.007+i%6*.004,.009,i%4?0xbab395:0x7a775e,7)
  }
  // Frayed pot line caught under the cleat, with a faded two-tone net float.
  const flax=0x968567;
  wrap(deposit,[[-.111,1.025,.139],[.064,.96,.181],[.197,1.009,.033],[.26,1.047,-.046],[.295,.983,.016],[.286,.942,.123]],.015,flax);
  wrap(deposit,[[.19,1.034,.014],[.245,.914,-.063],[.41,.688,-.013],[.41,.52,.23],[.354,.43,.218]],.009,flax);
  const bob=group(deposit,.29,.692,.154);bob.rotation.z=-.147;bob.rotation.x=-.113;
  lathe(bob,0,0,0,[[.026,-.19],[.08,-.176],[.14,-.111],[.151,-.044],[.151,.069],[.122,.142],[.052,.181],[.042,.216]],0xb4502d,28);
  cyl(bob,0,.006,0,.153,.074,0xd2c29d,.153,28);
  for(const y of [-.076,.077])hoop(bob,0,y,0,.146,.008,0x803c26);
  cyl(bob,0,.203,0,.048,.046,iron,.045,16);
  hoop(bob,0,.245,0,.034,.012,flax,0);
  pack(bob,.38);
  // Last winter's eelgrass snagged on the same line.
  for(let j=0;j<12;j++){
   const x=.075+j*.013,z=.18-j*.007,h=.17+.33*(.5+.5*Math.cos(j*1.55));
   wrap(deposit,[[x,.982,z-.039],[x-.018,1.031,z],[x+.026,.971,z+.046],
    [x-.02,.939-h*.42,z+.082],[x+.052*Math.sin(j*25),.926-h,z+.091]],.004+j%4*.002,
    [0x434933,0x69663c,0x7f7047,0x514a31][j%4],9)
  }
  pack(deposit,.32);return {root,deposit}
 }
 function prop(i){
  const root=group(gear),body=group(root);let glowAt;
  if(i===0){
   // Enamel navigation float. A heavy waist, top handle, cage, drain and rub rail.
   cyl(body,0,.086,0,.284,.46,red,.32,24);
   cyl(body,0,.197,0,.325,.124,ivory,.329,24);
   for(let k=0;k<12;k++){
    const a=k*tau/12;
    cyl(body,.299*Math.sin(a),.321,.299*Math.cos(a),.014,.038,steel,.014,6)
   }
   for(let y of [.022,.292])hoop(body,0,y,0,.31,.027,soot);
   cyl(body,0,.419,0,.302,.211,red,.141,23);
   cyl(body,0,.566,0,.144,.137,steel,.133,15);
   cyl(body,0,.627,0,.154,.059,white,.15,15);
   for(let k=0;k<4;k++){
    const a=k*Q;
    pipe(body,[.115*Math.cos(a),.626,.115*Math.sin(a)],[.106*Math.cos(a),.878,.106*Math.sin(a)],.013,oil)
   }
   cyl(body,0,.871,0,.155,.061,red,.091,16);
   hoop(body,0,.984,0,.097,.021,oil,0);
   for(let s of [-1,1])wrap(body,[[s*.27,.321,.08],[s*.352,.31,.079],[s*.388,.164,.051],[s*.382,.061,-.17],[s*.303,.147,-.17]],.026,khaki);
   glowAt=light(root,0,.755,0,0xffa343,.082,1.261)
  }else if(i===1){
   // A canvas parcel rides an oilskin-wrapped crate. Lashing grooves are
   // displaced in the fabric itself so the straps stay against the surface.
   box(body,0,.066,0,.993,.249,.616,blue,.069);
   for(let s of [-1,1])box(body,s*.422,.109,0,.073,.206,.674,oxide,.026);
   const geo=new T.SphereGeometry(1,44,20),p=geo.attributes.position;
   for(let j=0;j<p.count;j++){
    const curve=x=>Math.sign(x)*Math.pow(Math.abs(x),.458);
    const x=.467*curve(p.getX(j)),y=.212*curve(p.getY(j)),z=.308*curve(p.getZ(j));
    const bind=Math.exp(-((Math.abs(x)-.228)**2)/.00132);
    const crease=Math.sin(78*x+4*y+3.2*Math.cos(14*z))*.017+.007*Math.cos(62*z+21*y);
    p.setXYZ(j,x,y*(1-.19*bind)+crease,z*(1-.116*bind)+crease)
   }
   geo.computeVertexNormals();mesh(body,geo,ivory,0,.38,0);
   for(let s of [-1,1]){
    const x=.228*s;
    wrap(body,[[x,.156,-.285],[x,.436,-.304],[x,.551,-.18],[x,.566,.017],[x,.55,.211],[x,.44,.296],[x,.131,.316]],.022,oil);
    box(body,x,.367,.327,.079,.103,.029,0xa17f55,.009);
    pipe(body,[x,.554,0],[s*.04,.719,.016],.013,cable)
   }
   hoop(body,0,.739,.021,.069,.021,steel,0);
   box(body,0,.376,.328,.247,.136,.024,0x85644c,.016);
   stencil(root,0,.38,.345,.205,.116,'07','#816749','#eadbc2');
   glowAt=light(root,.389,.201,.327,0xcfffdc,.027,.67)
  }else{
   // The bronze bell hangs between rusted uprights, still tied to its raft.
   for(let s of [-1,1]){
    cyl(body,s*.36,.019,0,.147,.686,0x516669,.148,12,Q);
    for(let z of [-.184,.184])cyl(body,s*.36,.019,z,.162,.054,0x31414a,.162,12,Q);
    box(body,s*.363,.572,.017,.065,.869,.082,steel,.009);
    pipe(body,[s*.367,.142,.287],[s*.363,.573,.017],.018,oxide)
   }
   for(let j=-2;j<=2;j++)box(body,0,.163,j*.131,.949,.092,.115,j%2?0x927155:0x765235,.011);
   box(body,0,.958,0,.832,.088,.108,oil,.017);
   hoop(body,0,1.098,0,.093,.02,steel,0);
   // Flared casting with a thick lip, waist bands and a blackened clapper.
   lathe(body,0,.364,0,[[.217,.041],[.258,.019],[.262,.059],[.202,.108],[.163,.193],[.139,.356],[.109,.407],[.066,.433],[.018,.437]],0xc78a45,28);
   for(const [y,r] of [[.432,.246],[.516,.188],[.703,.149],[.722,.146]])hoop(body,0,y,0,r,.009,0x775126);
   cyl(body,0,.806,0,.052,.165,oil,.046,12);
   hoop(body,0,.86,0,.059,.014,amber,0);ball(body,0,.374,0,.057,.073,.057,oxide,12);
   wrap(body,[[.303,.222,.31],[.32,.105,.376],[.02,.091,.387],[-.272,.166,.36],[-.291,.243,.231]],.018,khaki);
   glowAt=light(root,.357,.997,.029,0xffb469,.038,.73)
  }
  pack(body,.158);
  return {root,glowAt}
 }
 
 function buildRig(){
  const root=group(gear),g=group(root),boom=group(root,...rigOrigin.toArray()),sections=[];
  const x=rigOrigin.x,z=rigOrigin.z;
  // An outboard service platform fixed to the motorhome. The receiving bin
  // sits below the sill when the operator is seated normally.
  for(let s of [-1,1]){
   box(g,x+.314*s,-.553,-2.256,.115,.16,.94,steel);
   pipe(g,[x+.314*s,-.89,-1.904],[x+.314*s,-.482,-2.726],.056);
   box(g,x+.314*s,-.444,z,.179,.086,.737,oxide)
  }
  box(g,x,-.384,z,1.026,.186,.883,steel,.033);
  cyl(g,x,.053,z,.251,.817,blue,.207,14);
  for(let y of [-.23,.291,.452])cyl(g,x,y,z,.284,.091,oil,.284,18);
  cyl(g,x,.591,z,.237,.217,amber,.217,16);
  for(let s of [-1,1])box(g,x+.174*s,.796,z,.086,.431,.307,steel,.026);
  cyl(g,x,.916,z,.193,.475,oil,.193,16,0,Q);
  box(g,hold.x,-.878,hold.z,1.357,.225,.998,steel,.041);
  box(g,hold.x,-.58,hold.z+.454,1.36,.512,.102,blue,.026);
  striped(g,hold.x,-.496,hold.z+.521,1.268,.127);
  for(let s of [-1,1]){
   box(g,hold.x+.642*s,-.582,hold.z,.081,.491,.875,steel);
   pipe(g,[hold.x+s*.59,-.976,hold.z],[x+.353*s,-.447,z],.067);
   pipe(g,[hold.x+s*.59,-.993,hold.z],[x+.354*s,-.838,-1.924],.055)
  }
  pack(g);
  for(let j=0;j<4;j++){
   const extension=group(boom),a=.201-j*.033;
   box(extension,.841,0,0,1.702,a,a,j%2?steel:0xb6894b,.014);
   for(let s of [-1,1])box(extension,1.541,.016,s*a*.512,.193,a*1.074,.034,oil,.007);
   if(j===0){
    striped(extension,.682,0,.108,.87,.112);
    for(let s of [-1,1])pipe(extension,[.16,.123,s*.077],[1.26,.116,s*.077],.023,cable)
   }
   pack(extension);sections.push(extension)
  }
  const pulley=group(root),block=group(root),reel=group(root);
  cyl(pulley,0,0,0,.126,.178,oil,.126,14,Q);
  for(let s of [-1,1])cyl(pulley,0,0,s*.093,.139,.029,steel,.139,14,Q);
  cyl(pulley,0,0,.127,.049,.051,amber,.049,12,Q);
  box(block,0,.113,0,.139,.18,.103,steel,.024);
  box(block,0,.144,.057,.123,.089,.018,amber);
  wrap(block,[[0,.074,0],[-.034,.036,.01],[-.071,-.04,.01],[-.044,-.075,.01],[.031,-.063,.01],[.049,-.008,.01]],.017,oil,16);
  pack(block);pack(pulley);
  cyl(reel,0,0,0,.079,.279,cable,.079,14,0,Q);
  for(let j=-4;j<5;j++)ring(reel,.028*j,0,0,.081,.013,oil,0,Q,tau,15);
  reel.position.set(x,.683,z+.249);pack(reel);
  const lift=pipe(root,[0,0,0],[0,1,0],.012,soot),pulse=light(root,0,0,0,0xffb972,.041,.993);
  const bulb=root.children.slice(-2);
  return {root,boom,sections,block,pulley,reel,lift,pulse,bulb}
 }
 function buildTug(){
  const trim=group(ship),lit=group(ship),ends=group(dock),caps=[],bulbs=[];
  const cabin=basic(0xffcca3),anchor=basic(0xffd8ab);
  // Tighten up the wheelhouse for a close broadside view. Backlights are
  // stepped across the cabin; reflection and the wake use this very hull.
  for(let x of [-.923,.979]){
   pipe(trim,[x,.465,.746],[x,1.291,.746],.023,steel);
   for(let j=0;j<4;j++)box(trim,x,.698+j*.11,.778,.029,.061,.033,oil)
  }
  for(let j=-3;j<=3;j++){
   const x=.07+.239*j;
   box(trim,x,1.52,.691,.194,.018,.024,oil);
   box(trim,x-.098,1.465,.695,.013,.322,.031,steel);
   if(![-3,-2,1,2].includes(j))box(lit,x,1.478,.689,.174,.292,.011,cabin);
   pipe(trim,[x-.086,1.343,.701],[x+.016,1.446,.701],.006,soot)
  }
  for(let j=-1;j<=2;j++){
   const x=j*.303-.39;
   cyl(lit,x,.907,.726,.074,.014,cabin,.074,12,Q);
   for(let k=0;k<6;k++)cyl(trim,x+.108*Math.sin(k*pi/3),.906+.108*Math.cos(k*pi/3),.735,.011,.019,oil,.011,6,Q)
  }
  for(let s of [-1,1]){
   const x=s<0?-1.738:2.255;
   cyl(trim,x,.568,.467,.093,.217,steel,.077,12);
   for(let j=0;j<3;j++)hoop(trim,x,.516+.033*j,.467,.104,.018,khaki);
   box(trim,x,.693,.466,.31,.043,.102,0x2d393c,.014);
   for(let z of [-.55,.17,.683]){
    rod(trim,[x-.22,.44,z],[x-.22,.786,z],.012,steel,6)
   }
   // New berth bollards kept outside the gate buoys and the salvage arc.
   const bx=s<0?-3.364:4.22,bz=s<0?-4.963:-4.948;
   const cap=group(ends,bx,0,bz);
   cyl(cap,0,-1.353,0,.167,4.181,oil,.157,12);
   for(let y of [.107,.174,.637])cyl(cap,0,y,0,.192,.06,steel,.192,12);
   cyl(cap,0,.456,0,.178,.093,white,.178,12);
   box(cap,0,.563,0,.47,.066,.087,soot,.014);
   for(let j=0;j<3;j++)hoop(cap,0,.347+.044*j,0,.192,.019,khaki);
   cyl(cap,0,.751,0,.198,.06,oxide,.197,12);
   pack(cap);caps.push({cap,bx,bz,pulse:light(cap,0,.833,0,s<0?0xffac62:0x84ceb9,.056,1.41)})
  }
  // Lifebelts with painted bands, a handrail and a tiny brass ship's bell.
  for(let x of [-1.549,1.34]){
   const y=.756,z=.939;
   hoop(trim,x,y,z,.183,.044,0xc65b31,0);
   for(let k=0;k<4;k++)mesh(trim,new T.TorusGeometry(.183,.047,7,5,.495),ivory,x,y,z,0,0,k*Q+.411);
   hoop(trim,x,y,z,.243,.009,khaki,0);
   pipe(trim,[x-.145,.47,z-.08],[x-.145,.985,z-.08],.013,steel)
  }
  const bell=group(ship,1.625,1.273,.592);
  pipe(trim,[1.882,.48,.592],[1.882,1.327,.592],.021);
  pipe(trim,[1.878,1.318,.592],[1.616,1.318,.592],.021);
  cyl(bell,0,0,0,.014,.159,oil,.018,9);
  lathe(bell,0,-.319,0,[[.154,.014],[.157,.032],[.117,.069],[.08,.196],[.054,.228],[.013,.247]],0xcf9a4d,20);
  ball(bell,0,-.318,0,.037,.053,.037,steel,9);pack(bell);
  for(let k=0;k<5;k++){
   const x=-1.844+k*.892;
   pipe(trim,[x,.44,.812],[x,1.001,.812],.021,steel);
   cyl(trim,x,1.027,.812,.064,.051,0x2d393c,.054,8);
   cyl(lit,x,1.091,.812,.044,.081,anchor,.043,8)
  }
  for(let j=0;j<2;j++)bulbs.push(light(ship,j?1.707:-1.855,1.114,.862,0xffbd7c,.038,1.48));
  // Window mullions on the bow side are visible on the long approach.
  for(let j=-1;j<=1;j++){
   box(trim,.948,1.466,j*.341,.04,.377,.314,soot,.01);
   box(lit,.976,1.466,j*.341,.017,.282,.259,cabin);
   box(trim,.989,1.532,j*.341,.023,.023,.286,steel)
  }
  for(let j=-1;j<=1;j++)box(trim,2.813,.31,j*.228,.04,.122,.111,0xbebca6,.016);
  pipe(trim,[2.531,.47,0],[2.531,.951,0],.035,steel);
  cyl(trim,2.531,.911,0,.099,.084,0x2d393c,.074,10);
  const lead=light(ship,2.531,1.026,0,0xffd8a8,.058,1.95);
  // Telegraph pennants droop between the aft mast and bow after tying up.
  const string=group(ship);
  for(let s of [-1,1]){
   const ramp=u=>[.069+s*u*(s>0?2.451:2.015),2.681-1.456*u-.352*Math.sin(u*pi),.097+.315*u];
   wrap(string,Array.from({length:9},(_,i)=>ramp(i/8)),.009,cable);
   for(let j=1;j<=8;j++){
    const [x,y,z]=ramp(j/9);
    pipe(string,[x,y,z],[x,y-.047,z],.012,soot);
    ball(lit,x,y-.066,z,.026,.041,.026,anchor,8)
   }
   const [x,y,z]=ramp(1);pipe(string,[x,.487,z],[x,y+.027,z],.021,steel)
  }
  pack(string);pack(trim);
  // Merge incandescent parts by material for mobile GPUs.
  lit.removeFromParent();batch(lit);ship.add(lit);
  const motes=new T.BufferGeometry(),p=new T.BufferAttribute(new Float32Array(110*3),3);
  motes.setAttribute('position',p);
  const air=new T.Points(motes,new T.PointsMaterial({color:0xc2cdd0,size:.034,transparent:true,depthWrite:false,opacity:.53}));
  air.frustumCulled=false;ship.add(air);
  const vapor=Array.from({length:6},()=>{
   const sprite=new T.Sprite(new T.SpriteMaterial({map:glow,color:0x303537,transparent:true,depthWrite:false}));
   ship.add(sprite);return sprite
  });
  return {cabin,anchor,ends,caps,lead,lit,bulbs,bell,air,p,vapor}
 }
 
 function animateRig(a,t,dt,Y,can){
  const data=S.cove||{},first=a.queue[0],moving=first!==undefined;
  const f=moving?a.hoist:0;
  const arm=rig.root;arm.visible=can&&!!data.dock;
  worklamp.value.w=0;
  const pulse=skyNight(),shore=Y+.076;
  let offset=a.find;
  if(offset>=0){
   a.centering=Math.min(1,a.centering+dt/2.3);
   if((data.nets&1<<offset)&&(!a.queue.includes(offset)||offset===first&&f>.602))a.find=offset=-1
  }
  const focus=offset===0?1:offset===2?-1:0;
  for(let k=0;k<3;k++){
   const item=loads[k],root=item.root;
   const attached=k===first;
   drift.value[k].w=0;
   root.visible=can&&(!((data.nets||0)&1<<k)||a.queue.includes(k))&&(!attached||f<.935);
   if(!root.visible)continue;
   const shift=k===1?-focus:k===offset?1:0;
   a.offsets[k]=lerp(a.offsets[k],shift,1.-Math.exp(-1.68*dt));
   const alpha=a.offsets[k];
   const spread=[-2.21,0,2.188][k];
   let x=.34+spread+(.23+.343*a.level)*Math.sin(t*.288+2.16*k);
   let z=[-6.35,-7.039,-6.489][k]+.67*Math.cos(.215*t+k*3.2)+.394*(.5-a.level);
   if(k===1){
    // A wide arc around the focussed object keeps both labels selectable.
    x=lerp(x,.34+2.143*alpha,Math.min(1,Math.abs(alpha)*2.82));
    z=lerp(z,-7.878,Math.sin(Math.abs(alpha)*pi));
   }else{
    x=lerp(x,.34,alpha);z=lerp(z,-5.924,alpha)
   }
   if(k===1&&offset===1){x=lerp(x,.34,a.centering);z=lerp(z,-5.924,a.centering)}
   if(a.locked[k]){x=a.locked[k].x;z=a.locked[k].z}
   const bob=.049*Math.sin(2.9*t+x*2.29+z*.795)+.036*Math.sin(3.18*z-2.49*t+x*.61);
   const y=shore+bob-.035;
   root.position.set(x,y,z);
   let afloat=1;
   if(attached){
    const up=ease(f,.385,.578),across=ease(f,.539,.827),down=ease(f,.813,.93);
    const drift=Math.sin(across*pi);
    root.position.x=lerp(x,hold.x,across)+.064*drift*Math.sin(f*19.1);
    root.position.z=lerp(z,hold.z,across)-.177*drift;
    root.position.y=lerp(lerp(y,.067,up),hold.y,down);
    afloat=1.-up;
    if(f>.418&&f<.76)root.position.y+=.027*Math.sin((f-.418)*28.762)
   }
   root.rotation.set(.132*Math.cos(t*1.261+k)*afloat,.064+.278*Math.sin(.49*t+k*1.72),.172*Math.sin(2*t+k)*afloat-.061*Math.cos(f*31)*(1-afloat));
   item.glowAt((k===0?.783+.167*Math.cos(t*2.852):.52)*(.745+.255*pulse));
   targets[k].copy(root.position);targets[k].y+=centres[k]
   drift.value[k].set(root.position.x,root.position.z,k===0?.334:.475,gear.visible?afloat:0)
  }
  if(!arm.visible)return;
  tip.copy(rest);
  // During the run home, swing the empty grab alongside the service rail.
  const stow=ease(a.run,.027,.159);
  if(stow>0){
   const bearing=lerp(1.982,-.146,stow);
   tip.set(rigOrigin.x+1.617*Math.cos(bearing),rest.y+.309*stow,rigOrigin.z-1.617*Math.sin(bearing))
  }
  hook.set(tip.x,tip.y-.548,tip.z);
  if(moving){
   const obj=loads[first].root;
   const engage=ease(f,0,.241),grip=ease(f,.189,.355)-ease(f,.933,1),release=ease(f,.931,1);
   guy.set(0,hooks[first]-.026,0).applyQuaternion(obj.quaternion).add(obj.position);
   tip.x=lerp(rest.x,guy.x,engage-release);tip.z=lerp(rest.z,guy.z,engage-release);
   tip.y=rest.y+.183*Math.sin(pi*(engage-release))+.178*grip;
   hook.set(tip.x,lerp(tip.y-.499,guy.y,grip),tip.z)
  }
  // The fixed pivot and four nested telescoping elements point at the moving pulley.
  point.subVectors(tip,rigOrigin);
  const length=point.length(),reach=Math.max(0,(length-1.673)/3);
  rig.boom.rotation.order='YXZ';
  rig.boom.rotation.y=Math.atan2(-point.z,point.x);rig.boom.rotation.z=Math.asin(point.y/length);
  for(let k=0;k<4;k++)rig.sections[k].position.x=reach*k;
  rig.pulley.position.copy(tip);rig.block.position.copy(hook);
  worklamp.value.set(tip.x,tip.y,tip.z,gear.visible?(moving?1.54:.444):0);
  rig.lift.scale.y=Math.max(.018,tip.y-hook.y-.199);
  rig.lift.position.set(tip.x,hook.y+.198+rig.lift.scale.y*.5,tip.z);
  rig.reel.rotation.x=rig.lift.scale.y*6;
  rig.bulb[0].position.copy(tip);rig.bulb[0].position.y+=.123;
  rig.bulb[1].position.copy(rig.bulb[0].position);rig.bulb[1].position.z+=.105;
  rig.pulse(moving?.815:.337)
 }
 // Position and heading are interpolated independently. N09 eases through the
 // central cut, swings her bow and backs the last metre against the fenders.
 const course=[
  [0,.113,-28.704,-1.583],[2,.116,-27.423,-1.552],[6,.168,-21.382,-1.571],
  [10,.243,-15.863,-1.534],[12,.469,-12.943,-1.484],[14,.851,-10.491,-1.412],
  [15.6,1.087,-9.151,-1.071],[17,.957,-8.269,-.583],[18.6,.627,-7.484,-.213],
  [20.67,.403,-7.079,-.061],[22.27,homeX,homeZ,-.046],[24,homeX,homeZ,-.046]
 ];
 function value(t,k){
  let m=0;
  while(m<course.length-2&&course[m+1][0]<t)m++;
  const a=course[Math.max(0,m-1)],b=course[m],c=course[m+1],d=course[Math.min(m+2,course.length-1)];
  const span=c[0]-b[0],u=clamp((t-b[0])/span,0,1),v=1-u;
  const m1=(c[k]-a[k])/(c[0]-a[0]),m2=(d[k]-b[k])/(d[0]-b[0]);
  return lerp(b[k],c[k],u*u*(3-2*u))+u*v*span*(m1*v-m2*u)
 }
 const mooringPosts=[-1,1].map(dayPlanMod.pier.bollard);
 function animateShip(a,t,Y,force,active){
  const home=a.playing||a.run>0,run=a.run,r=run*seconds;
  const underway=home?(.22+.78*ease(r,0,4))*(1.-ease(r,13,20.7)):0;
  const moored=home?ease(r,19.1,23.86):0;
  const x=home?value(r,1):2.15,z=home?value(r,2):-11.71,yaw=home?value(r,3):-.214;
  const local=home?.56+.31*underway:1;
  ship.position.set(x+(home?.069:.274)*Math.sin(t*.67)*force,Y+.072*local*Math.sin(t*1.27)*force,z+(home?.059:0)*Math.sin(t*1.089)*force);
  ship.rotation.order='YXZ';
  ship.rotation.set(.049*Math.cos(t*1.472)*force*local-.043*(home?Math.sin(pi*ease(r,14,19)):0),yaw+.018*underway*Math.sin(t*.703),.044*Math.sin(t*1.76)*force*local+.012*underway);
  ship.updateMatrix();
  wake.value.set(ship.position.x,ship.position.z,ship.rotation.y,underway);
  lamplight.value=moored;
  if(fieldAim?.[1])fieldAim[1].set(home?ship.position.x:2.15,home?ship.position.y+1.667:.58,home?ship.position.z:-11.22);
  const night=skyNight();
  const lanterns=ease(r,20.44,23.29);
  tug.lit.visible=home;
  tug.cabin.color.setHex(0xffc480).multiplyScalar((.199+.822*night)*(.318+1.19*ease(r,17.1,21.483)));
  tug.anchor.color.setHex(0xffc777).multiplyScalar(.054+lanterns*(1.09+1.19*night));
  tug.lead(home?.51+underway*.447:0);
  tug.bulbs.forEach((l,i)=>l(home?ease(r,19.319+i*.73,21.669+i*.862)*.94:0));
  tug.bell.visible=home;tug.bell.rotation.z=.041*Math.sin(t*1.98)+underway*.311*Math.sin(t*2.713);
  tug.ends.visible=!!(S.cove?.dock||home)&&active;
  for(let i=0;i<2;i++){
   const cap=tug.caps[i],{s,cable:o}=lines[i];
   cap.cap.position.y=Y-.035;cap.pulse(.196+.65*lanterns);
   const pull=ease(r,19.64+i*.412,22.246+i*.457);
   o.visible=!home||pull>.002;
   if(!o.visible)continue;
   const start=point.set(s*1.712,.514,.726).applyMatrix4(ship.matrix);
   const tie=mooringPosts[+(s>0)];
   const x1=home?cap.bx:tie.x,z1=home?cap.bz:tie.z,y1=home?Y+.342:tie.y;
   const cast=Math.sin(pull*pi),sag=home?lerp(.682,.208,ease(r,21.964,23.922)):.317+.46*force+.07*Math.cos(t*1.379);
   const stroke=lines[i],u=home?pull:1;
   stroke.first.value.copy(start);
   stroke.last.value.set(lerp(start.x,x1,u),lerp(start.y,y1,u)+cast*.93,lerp(start.z,z1,u));
   stroke.slack.value.set(-sag*u,.21*force*Math.sin(t*.975+s)*(home?.21*pull:1),home?.029:.019,+home)
  }
  tug.air.visible=underway>.08;
  if(tug.air.visible){
   const a=tug.p;
   for(let j=0;j<a.count;j++){
    const f=(t*(1.34+.024*(j%11))+.31407*j)%1;
    a.setXYZ(j,2.656-f*1.173,.065+(.126+.023*(j%8))*Math.sin(pi*f)*underway,(j%2?1:-1)*(.569+f*(.485+.071*(j%5))))
   }
   a.needsUpdate=true
  }
  tug.vapor.forEach((v,i)=>{
   const f=(t*.413+i/6)%1,spread=1.426+2.677*f;
   v.visible=underway>.02;
   v.position.set(-1.549-f*(.45+1.91*underway),1.702+f*1.803,.236*Math.sin(1.86*t+i));
   v.scale.set(spread,spread,1);v.material.opacity=underway*Math.sin(f*pi)*.58
  })
 }
 function step(time,dt,Y,force){
  const now=cabinNow(),a=state(),first=last!==a;
  const viewing=typeof coveView!=='undefined'&&coveView.active;
  const enabled=dock.visible&&!S.travel;
  const paused=!enabled||!!S.event||flight.active||document.hidden||(viewing?coveView.paused:terminal);
  // Visibility changes never cause a long catch-up on the next frame.
  const tick=paused?0:first?dt:Math.max(dt,Math.min(.142,(now-stamp)*.001));
  stamp=now;last=a;
  if(!enabled){a.frame=false;return Y}
  if(!gear){
   gear=group(dock);loads=[0,1,2].map(prop);rig=buildRig();tug=buildTug();gauge=tidePost()
  }
  gauge.root.visible=!tour.active;
  gauge.deposit.visible=here().settled.includes('flood');
  a.clock+=tick;
  if(a.playing){
   a.run=Math.min(1,a.run+tick/seconds);
   if(a.run>=1)a.playing=false
  }else a.run=S.cove?.home?1:0;
  if(a.queue.length){
   a.hoist+=tick/liftTime;
   if(a.hoist>=1){a.hoist=0;a.locked[a.queue.shift()]=null}
  }
  const t=a.clock;
  a.level=.5+.5*Math.sin(.17453*t-.16);
  if(!S.event){
   a.water=-1.29+.185*(a.level-.5)+.078*Math.sin(t*.66);
   Y=a.water
  }
  const active=!S.event&&!tour.active;
  gear.visible=active&&here().restored;
  if(!paused||a.force==null)a.force=force;
  else if(active)force=a.force;
  animateShip(a,t,Y,force,active);
  animateRig(a,t,tick,Y,active);
  a.frame=true;
  return Y
 }
 return {init,step,wake,lamplight,worklamp,drift,find,collect,target,arrive:sail,replay:sail,skip,
  get tideGauge(){return gauge?.deposit.visible?gauge.root.position:null},
  get level(){return state().level},get run(){return state().run},get sailing(){return state().playing},
  get hauling(){return !!state().queue.length},get hoist(){return state().hoist},get hook(){return hook},get ship(){return ship?.position||null}}
})();

