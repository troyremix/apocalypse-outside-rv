// 松岭夜班. All lamp contacts, the chairs and aerial rope share the same world
// as the glazing. The one-time result lives on the trip; motion is cosmetic.
const lantern=(()=>{
 const smooth=T.MathUtils.smoothstep,frame=metal(0x3a3c3b,.59,.46),verdigris=metal(0x42544e,.46,.48);
 const sooted=metal(0x2f2924,.72,.4),spun=metal(0xb58a4c,.74,.37),nick=metal(0xdfb974,.65,.28);
 const soft=canvasMap(192,192,(c,w,h)=>{
  const grd=c.createRadialGradient(96,96,0,96,96,96);
  for(let [f,a] of [[0,1],[.09,.81],[.23,.39],[.55,.11],[.78,.038],[1,0]])grd.addColorStop(f,'rgba(255,255,255,'+a+')');
  c.fillStyle=grd;c.fillRect(0,0,w,h)
 });
 function shine(g,x,y,z,s,color=0xffc47d,order=2.5){
  let m=new T.SpriteMaterial({map:soft,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const ob=new T.Sprite(m);ob.position.set(x,y,z);ob.scale.setScalar(s);ob.renderOrder=order;g.add(ob);return m
 }
 function pin(g,x,y,z,width=.064,k=1.6){
  const core=basic(0xffd49a);
  ball(g,x,y,z,width,width,width,core,10);
  const bloom=shine(g,x,y,z+width*1.45,k);
  return v=>{
   core.color.setRGB(.046+v*3.0,.024+v*1.46,.013+v*.5);
   bloom.opacity=v*.84
  }
 }
 // Slotted, turned brass housing, textured ribbed lens, wire guards and bail.
 const base=new T.Group();
 for(const [r,h,y,m] of [[.082,.008,.004,sooted],[.079,.009,.012,spun],[.072,.009,.022,frame],[.074,.005,.028,spun],[.066,.062,.058,verdigris],[.069,.011,.09,spun],[.071,.005,.098,sooted],[.074,.005,.102,nick],[.068,.008,.222,nick],[.069,.009,.231,spun],[.047,.021,.249,frame],[.054,.006,.261,spun],[.018,.012,.269,nick]])cyl(base,0,y,0,r,h,m,r,52);
 lathe(base,0,0,0,[[.073,.221],[.074,.227],[.073,.233],[.06,.239],[.052,.248],[.045,.252]],spun);
 for(let j=0;j<12;j++){
  const a=j*pi/6;
  const p=group(base,0,0,0,a);
  if(j%3===0)rod(p,[0,.095,.064],[0,.224,.062],.0043,spun);
  box(p,0,.249,.046,.011,.009,.0025,sooted,.001);
  if(j%2===0)ball(p,0,.017,.074,.003,.003,.003,nick,8)
 }
 for(const s of [-1,1]){
  const x=.073*s;
  cyl(base,x,.23,0,.008,.021,spun,.008,16,0,Q);
  tube(base,[[x,.049,0],[s*.087,.082,0],[s*.086,.202,0],[x,.23,0]],.006,spun,26);
  tube(base,[[-.047,.104,.046*s],[.017,.174,.066*s],[.054,.221,.037*s]],.0019,sooted,26);
  tube(base,[[.049,.105,.047*s],[-.015,.173,.067*s],[-.053,.222,.04*s]],.0019,sooted,26)
 }
 const arch=[];for(let j=0;j<=20;j++){const a=j*pi/20;arch.push([.079*Math.cos(a),.235+.12*Math.sin(a),-.032*Math.sin(a)])}
 tube(base,arch,.0031,spun,38);
 ring(base,0,.274,0,.016,.0029,nick);
 for(const y of [.041,.079,.122,.201,.058])ring(base,0,y,0,y>.10?.068:.067,.0017,y>.10?sooted:spun,Q);
 const id=inkMap(512,163,'#b49864','#272119','07   /   N','S O N G L I N G');
 box(base,0,.059,.067,.076,.03,.008,sooted,.005);nameplate(base,0,.059,.0713,.068,.024,id);
 const lensSkin=canvasMap(256,256,(c,w,h)=>{
  let g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#9b521d');g.addColorStop(.27,'#e99338');g.addColorStop(.56,'#ffdfa5');g.addColorStop(.76,'#ffb74e');g.addColorStop(1,'#c37227');c.fillStyle=g;c.fillRect(0,0,w,h);
  for(let j=0;j<21;j++){c.fillStyle='#391c0b36';c.fillRect(0,12*j,w,2.8);c.fillStyle='#fff2bd55';c.fillRect(0,12*j+4,w,2)}
  for(let j=0;j<36;j++){c.fillStyle='rgba(255,236,205,'+(.025+.11*Math.cos(j*.72)**8)+')';c.fillRect(j*7,0,3,h)}
 });
 const lens=basic(0xffffff,{map:lensSkin});const profile=[[.053,.102]];
 for(let i=0;i<12;i++)profile.push([.061,.105+i*.0095],[.064,.11+i*.0095]);
 profile.push([.06,.22]);lathe(base,0,0,0,profile,lens);
 batch(base);base.traverse(o=>o.castShadow=false);
 base.position.set(.356,.752,-1.628);base.rotation.y=-.28;decor.add(base);
 const bloomFX=group(vfx);bloomFX.position.copy(base.position);bloomFX.quaternion.copy(base.quaternion);
 const aura=shine(bloomFX,0,.163,.083,.48,0xffad4c,4);
 const pool=surface(bloomFX,0,.0007,0,.62,.29,basic(0x25190f,{map:soft,transparent:true,opacity:.84,depthWrite:false}),0,-Q);
 const halo=surface(bloomFX,0,.001,0,.52,.288,basic(0xfac272,{map:soft,blending:T.AdditiveBlending,transparent:true,depthWrite:false}),0,-Q);halo.renderOrder=3;
 const warm=new T.PointLight(0xffb062,0,.72,1.75);warm.position.set(0,.168,.053);base.add(warm);
 base.visible=false;
 // A receiving hut on the roof and a steel head frame on each bank.
 const track=group(far),rig=new T.Group(),ox=0x74473c,smoke=0x414340,ice=0xbec7c7;
 const span=21.63,roof=-19.8;
 const point=(f,z=0)=>[-7.63+span*f,4.55+.31*f-.77*4*f*(1-f),roof+1.8*f+z];
 const grey=0x54585b;
 for(let s of [-1,1]){
  const a=Array.from({length:26},(_,j)=>point(j/25,.165*s));tube(rig,a,.036,frame,62)
 }
 const receiving=[];
 for(let end of [0,1]){
  const [x,y,z]=point(end),g=group(rig,x,y,z);g.name=end?"eastern terminal":"postal roof";
  if(end){
   box(g,0,-11.44,-1.4,5.7,15.1,6.25,grey);
   box(g,0,-3.99,-1.46,6.07,.42,6.6,smoke);
   for(const sx of [-2.69,-1.359,0,1.359,2.69]){
    box(g,sx,-10.72,1.71,.098,13.38,.15,frame);
    if(sx!==0)box(g,sx,-3.316,1.72,.06,.98,.067,grey)
   }
   for(let k=0;k<3;k++)box(g,0,-3.62+k*.37,1.73,5.53,.034,.041,frame);
   for(let k=0;k<4;k++)box(g,0,-4.601-2.89*k,1.848,5.75,.131,.376,0x787a77);
   for(let k=0;k<4;k++)for(let r=0;r<3;r++)box(g,-2.9,-5.59-2.89*k,-.051-1.62*r,.137,1.74,1.139,0x252a2b);
   for(let k=0;k<5;k++)box(g,-2.863,-4.197-2.89*k,-1.44,.27,.121,6.3,grey);
   for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    box(g,(j-1.5)*1.31,-5.58-i*2.89,1.77,1.11,1.69,.14,frame);
    box(g,(j-1.5)*1.31,-5.58-i*2.89,1.85,.94,1.49,.033,0x1d292e)
   }
  }
  for(let d of [-1,1]){
   const k=d*.93;
   for(let j of [-1,1]){
    rod(g,[k,-3.9,.72*j],[.51*d,.38,.63*j],.086,frame,7);
    rod(g,[k,-3.62,.72*j],[.66*d,-1.57,-.67*j],.047,grey,6);
    rod(g,[k,-1.57,.72*j],[.51*d,.07,-.66*j],.047,grey,6)
   }
   box(g,k,-3.66,0,.39,.48,1.72,frame);
   box(g,0,.332,.66*d,1.83,.198,.192,ox);
   cyl(g,.58*d,.072,0,.236,.84,frame,.23,16,Q);
   cyl(g,.58*d,.072,.42,.14,.048,grey,.14,16,Q)
  }
  box(g,0,.516,0,2.29,.117,1.98,grey);
  box(g,0,.616,0,2.3,.13,1.96,ice);
  const side=end?-1:1;
  box(g,side*1.06,-3.38,0,5.51,.146,1.99,frame);
  for(let s of [-1,1])rod(g,[side*.5,-4.16,s*.73],[side*3.41,-3.398,s*.73],.052,frame);
  for(const step of [-1,1])for(const y of [-3.1,-2.55])box(g,step*1.13,y,.895,.84,.055,.048,0x907455);
  for(const side of [-1.56,-.69,.69,1.56])cyl(g,side,-2.95,.9,.031,.874,frame,.038,7);
  const spot=pin(g,0,.98,0,.084,2.63);receiving.push(spot);cyl(g,0,.77,0,.043,.389,grey)
 }
 const lights=[];
 for(let j=0;j<3;j++){
  const x=-8.3+.643*j;
  box(rig,x,4.878,-19.04,.43,.431,.233,frame);
  lights.push(pin(rig,x,4.873,-18.88,.157,1.9))
 }

 // The abandoned waiting room is behind the line. The sign pivots
 // at its upper edge. Everything except the sign and drift is static.
 {
  const [x,y,z]=point(1),hut=group(rig,x,y,z),glass=0x1d292e;
  // Rear and side skins; broken glazing exposes the dark interior.
  box(hut,.09,-2.45,-4.39,5.23,2.64,.19,smoke);
  box(hut,.09,-2.47,-4.27,4.98,2.34,.09,glass);
  box(hut,.09,-3.303,-3.11,5.25,.95,2.59,grey);
  box(hut,.09,-2.796,-1.767,5.32,.092,.223,ox);
  box(hut,2.61,-2.41,-3.11,.18,2.62,2.57,grey);
  for(let j=0;j<6;j++){
   const u=-2.493+j*1.026;
   box(hut,u,-1.955,-1.789,.093,1.719,.143,frame);
   if(j===5)continue;
   if(j!==1)box(hut,u+.51,-1.948,-1.875,.956,1.598,.062,glass);
   if(j>1)box(hut,u+.51,-1.703,-1.765,1.01,.073,.086,smoke)
  }
  box(hut,-2.49,-1.97,-3.082,.079,1.723,2.43,glass);
  for(const w of [-2.61,-3.462,-4.267])box(hut,-2.57,-1.947,w,.114,1.74,.078,frame);
  box(hut,-2.594,-1.687,-3.11,.092,.069,2.59,grey);
  for(const [u,v,rot] of [[-1.38,-2.367,.291],[-1.13,-2.202,-.65],[1.896,-2.104,.57]]){
   box(hut,u,v,-1.642,1.932,.163,.058,0x907455).rotation.z=rot
  }
  // Torn tin roof, exposed rafters and a lifted seam at the windward end.
  box(hut,0,-1.15,-2.993,5.63,.174,3.123,frame);
  box(hut,0,-1.124,-1.398,5.72,.184,.181,ox);
  for(let j=0;j<7;j++){
   const u=-2.31+.76*j;
   box(hut,u,-1.031,-2.998,.059,.139,3.31,grey);
   if(j%3===0)rod(hut,[u,-1.134,-1.307],[u,-1.732,-1.864],.049,frame,5)
  }
  const tear=group(hut,-2.67,-1.078,-3.407);
  tear.rotation.z=-.296;tear.rotation.x=.23;
  box(tear,-.412,0,0,.968,.067,2.14,smoke);
  for(const u of [-.805,-.506,-.207])box(tear,u,.049,.03,.057,.052,2.075,grey);
  // A bent service aerial, its feeder drooping back to the roof.
  box(hut,-1.781,-.808,-3.142,.612,.41,.612,ox);
  const foot=[-1.787,-.709,-3.142],tip=[-3.416,1.459,-3.694];
  rod(hut,foot,tip,.049,frame,7);
  for(let k=0;k<4;k++){
   const a=.602+.123*k,u=lerp(foot[0],tip[0],a),v=lerp(foot[1],tip[1],a),w=lerp(foot[2],tip[2],a),d=.43-.068*k;
   rod(hut,[u-d,v-.753*d,w-.09],[u+d,v+.753*d,w+.09],.025,grey,5)
  }
  tube(hut,[[-2.717,.531,-3.452],[-2.19,-.286,-3.05],[-1.08,-.911,-2.943],[.28,-.941,-2.942]],.023,frame,9);
  box(hut,1.604,-.699,-3.508,1.33,.708,1.214,smoke);
  box(hut,1.604,-.331,-3.508,1.429,.114,1.287,grey);
  for(let k=0;k<4;k++)box(hut,1.604,-.476-k*.125,-2.88,1.148,.052,.083,frame);
  // Two broken-down service bays on the concrete plinth.
  for(const [u,v,rot] of [[-2.119,-5.473,.585],[-1.68,-5.99,-.24],[1.991,-8.303,-.686]]){
   box(hut,u,v,1.948,1.841,.189,.079,0x907455).rotation.z=rot
  }
  for(const w of [-.37,-1.831,-3.417])box(hut,-3.026,-5.56,w,.073,1.801,.088,frame);
  rod(hut,[-3.016,-4.391,1.242],[-3.077,-6.358,-.77],.076,ox,6);
  tube(hut,[[-3.091,-4.06,-.1],[-3.257,-5.14,-1.76],[-3.184,-5.24,-2.382],[-3.093,-4.08,-3.968]],.033,frame,10);
  // Hand-lettered enamel on two unequal links. No gameplay lights here.
  const enamelMap=canvasMap(512,120,(c,w,h)=>{
   c.fillStyle='#303b40';c.fillRect(0,0,w,h);
   c.strokeStyle='#b7b39d';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12);
   c.fillStyle='#cbc6af';c.font='bold 74px "Microsoft YaHei",sans-serif';c.textAlign='center';
   c.textBaseline='middle';c.fillText('松 岭 东 站',w*.5,h*.51);
   let n=421;
   const r=()=>((n=Math.imul(n,1664525)+1013904223>>>0)/4294967296);
   for(let j=0;j<910;j++){
    c.fillStyle=j%4?'#51433777':'#d4cfc03b';
    c.fillRect(w*r(),h*r(),.3+6*r(),.4+2*r())
   }
   for(let j=0;j<34;j++){c.fillStyle='#50301e65';c.fillRect(w*r(),0,1+4*r(),h*r()**3)}
  });
  const sign=group(track,x-1.357,y-1.578,z-1.624);
  sign.rotation.order='YZX';sign.rotation.y=-.098;sign.rotation.z=-.133;
  surface(sign,0,-.299,0,2.55,.598,new T.MeshStandardMaterial({map:enamelMap,roughness:.89,emissiveMap:enamelMap,emissive:0x67635a}));
  for(const s of [-1,1]){
   const u=-1.357+s*1.045;
   rod(hut,[u,-1.15,-1.424],[u,-1.578-s*.14,-1.624+s*.103],.023,frame,5)
  }
  // One wind-scoured drift. Keep the cladding bare when the snow melts.
  const crust=new T.PlaneGeometry(5.6,3.083,28,9).rotateX(-Q),p=crust.attributes.position;
  for(let j=0;j<p.count;j++){
   const u=p.getX(j),v=p.getZ(j);
   const edge=clamp(4.5*(2.799-Math.abs(u)),0,1)*clamp(4.5*(1.54-Math.abs(v)),0,1);
   const lip=.13+.155*Math.exp(-2.45*(v-.83)**2)+.046*Math.cos(u*3.1+v)+.026*Math.sin(7.71*u-3*v);
   p.setY(j,lip*edge-.017)
  }
  crust.computeVertexNormals();
  const snowcap=mesh(track,crust,ice,x,y-1.075,z-2.966);
  snowcap.castShadow=false;
  animators.push(t=>{
   const s=squall.value.w;
   snowcap.visible=s>.028;snowcap.scale.y=Math.max(.01,s);
   sign.rotation.x=steady.checked?0:(.034+.146*gustForce())*Math.sin(3.83*t+.69*Math.cos(2.02*t))
  })
 }
 batch(rig);track.add(rig);track.visible=false;

 // Four spring bogies, a hanging yoke and a little, backlit, two-person car.
 const hanger=group(track),bogie=group(hanger),rock=group(hanger),car=new T.Group();
 const glazing=basic(0xffffff),inside=basic(0xffda8d),coat=basic(0x473431);
 const enamel=metal(0x894237,.31,.56),iv=0xb6ac94;
 for(const s of [-1,1]){
  for(const dir of [-1,1]){
   cyl(bogie,.29*s,.063,.17*dir,.103,.116,frame,.103,12,Q);
   cyl(bogie,.29*s,.063,.239*dir,.046,.033,grey,.046,9,Q)
  }
  box(bogie,0,.045,.29*s,.894,.129,.07,frame);
  rod(car,[0,-.097,s*.25],[.405*s,-.872,s*.44],.047,frame,7);
  rod(car,[0,-.097,s*.25],[-.405*s,-.872,s*.44],.041,frame,7)
 }
 box(bogie,0,.002,0,.181,.174,.73,grey);
 const cabin=group(car,0,-1.841,0);
 box(cabin,0,-.883,0,2.31,.212,1.47,frame,.058);
 box(cabin,0,-.543,0,2.515,.696,1.604,enamel,.097,2);
 box(cabin,0,-.247,0,2.55,.105,1.635,iv,.038);
 box(cabin,0,.916,0,2.52,.193,1.61,frame,.066);
 box(cabin,0,1.018,0,2.49,.112,1.6,ice,.044);
 box(cabin,0,.276,-.666,2.41,1.12,.087,glazing);
 box(cabin,0,.778,.353,1.62,.056,.214,inside);
 for(const s of [-1,1]){

  box(cabin,0,-.145,.767*s,2.52,.067,.053,frame);
  box(cabin,0,.79,.761*s,2.51,.098,.063,iv);
  for(let x of [-1.21,-.42,.42,1.21])box(cabin,x,.293,s*.748,.066,1.05,.083,frame);
  box(cabin,0,.654,s*.769,2.474,.028,.027,frame);
  for(let x of [-.406,.406])box(cabin,x,-.492,s*.802,.029,.673,.026,frame);
  cyl(cabin,s*.943,-.514,.81,.063,.037,inside,.063,10,Q)
 }
 const decal=inkMap(512,240,'#302f2c','#e1c697','07','N I G H T   L I N E');
 surface(cabin,0,-.524,.811,.555,.261,basic(0xe1e0d8,{map:decal}));
 // The back pane is a warmed, scuffed diffuser. Work in cabin coordinates,
 // with the silhouettes between this pane and a thin layer of frost on the front.
 glazing.map=canvasMap(640,296,(c,w,h)=>{
  const light=c.createRadialGradient(w*.55,h*.18,24,w*.55,h*.28,w*.67);
  light.addColorStop(0,'#fffce9');light.addColorStop(.41,'#e2d8c2');
  light.addColorStop(.82,'#a89382');light.addColorStop(1,'#695b5c');
  c.fillStyle=light;c.fillRect(0,0,w,h);
  for(let j=0;j<2;j++){
   const x=79+j*454;
   c.fillStyle='#382a324a';c.fillRect(x,0,9,h);
   c.fillStyle='#fffbed54';c.fillRect(x+8,0,2,h)
  }
  for(let k=0;k<19;k++){
   c.fillStyle='#2a1d2511';c.fillRect(0,193+4*k,w,1.5)
  }
 });
 const veil=canvasMap(896,322,(c,w,h)=>{
  let seed=337;
  const r=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  for(let j=0;j<3;j++){
   const x=j*w/3,g=c.createLinearGradient(x,0,x+w/3,h);
   g.addColorStop(0,'#9fbed43f');g.addColorStop(.34,'#9db2d011');
   g.addColorStop(.77,'#80828e05');g.addColorStop(1,'#a4b6c438');
   c.fillStyle=g;c.fillRect(x,0,w/3,h);
   for(let i=0;i<1500;i++){
    const u=r(),edge=.7*(1-Math.sin(pi*u))**5;
    const y=h-(r()**3+edge)*(21+58*(1-Math.sin(u*2.8+j)));
    c.fillStyle=i%2?'#c2d1d83b':'#d3e1e83f';
    c.fillRect(x+w/3*u,y,.41+3*r(),1+4*r())
   }
   for(let i=0;i<115;i++){
    c.fillStyle='#d2e2f01e';c.fillRect(x+w/3*r(),-1,.35+r(),5+r()**3*85);
    c.fillStyle='#b1c4da30';c.fillRect(x+w/3*r(),h*r(),.9+r(),2+9*r()**4)
   }
  }
 });
 const glaze=basic(0xffffff,{map:veil,transparent:true,depthWrite:false});
 surface(cabin,0,.297,.785,2.44,.868,glaze).renderOrder=1;
 // Flanged window surrounds, handrail, guide rollers, folded step and rain channels.
 for(const s of [-1,1]){
  const x=s*1.232;
  box(cabin,x,.30,0,.061,.958,1.528,frame);
  box(cabin,x,.324,0,.092,.873,1.34,glazing);

  box(cabin,x,-.106,0,.135,.072,1.56,iv);
  for(let k of [-1,1]){
   box(cabin,x,.33,.744*k,.132,.924,.111,frame,.022);
   box(cabin,x,.309,.797*k,.079,.92,.038,enamel);
   box(cabin,x,-.517,.756*k,.121,.58,.056,frame,.024);
   box(cabin,x,-.514,.807*k,.11,.045,.036,iv)
  }
  for(let k=0;k<3;k++){
   const y=.04+.217*k;
   cyl(cabin,.396*s,y,.792,.015,.015,iv,.015,7,Q)
  }
  box(cabin,.373*s,-.452,.837,.022,.198,.04,frame);
  box(cabin,.373*s,-.459,.869,.022,.135,.021,iv);
  box(cabin,.757*s,-.931,.807,.094,.177,.046,frame);
  box(cabin,.92*s,-.699,.797,.345,.022,.026,ox);
  for(let k=0;k<4;k++)box(cabin,s*(.598+.061*k),-.48,.802,.026,.117,.022,smoke).rotation.z=-.229
 }
 box(cabin,0,-1.043,.796,1.759,.052,.191,frame);
 box(cabin,0,-1.017,.875,1.754,.035,.065,ice);
 box(cabin,0,.954,.846,2.596,.06,.072,smoke);
 box(cabin,0,1.017,.847,2.58,.079,.11,ice,.031);
 for(let i=0;i<14;i++){
  const x=-1.21+.187*i;
  if(i===6||i===7)continue;
  const d=.043+.089*Math.pow(.5+.5*Math.sin(i*52.21),2);
  cyl(cabin,x,.988-d/2,.876,.002,d,ice,.014,6)
 }
 // Strap grips, conductor's bag and the messenger's wool collar.
 rod(cabin,[-1.14,.672,.17],[1.15,.672,.17],.018,frame,8);
 for(let x of [-1.034,-.187,.132,.993]){
  rod(cabin,[x,.677,.17],[x-.025,.568,.17],.013,frame,6);
  ring(cabin,x-.035,.522,.17,.047,.009,frame,0,.18,tau,12)
 }
 box(cabin,-.086,-.065,.305,.351,.269,.165,smoke,.034);
 tube(cabin,[[-.172,.048,.288],[-.149,.116,.288],[-.027,.116,.288],[.002,.048,.288]],.015,frame,9);
 box(cabin,-.103,.033,.388,.391,.055,.028,frame);
 // Silhouettes are seated behind the sill. Rounded coats have separate shoulders,
 // cuffs and hoods. The child waves with a bent elbow at the near window.
 function coatShape(x,z,k){
  const p=group(cabin,x,0,z);
  p.scale.setScalar(k);
  lathe(p,0,0,0,[[.18,-.308],[.196,-.084],[.187,.061],[.213,.135],[.178,.194],[.133,.207],[.08,.219],[.068,.259]],coat,16).scale.z=.714;
  for(let side of [-1,1]){
   ball(p,.144*side,.132,.004,.087,.089,.104,coat,10);
   if(k===1||side<0){
    const v=.193*side;
    rod(p,[.16*side,.136,0],[v,-.041,.047],.067,coat);
    ball(p,v,-.044,.047,.067,.074,.072,coat,10);
    rod(p,[v,-.046,.064],[.105*side,-.077,.215],.053,coat);
    ball(p,.089*side,-.081,.23,.06,.055,.057,coat,10)
   }
  }
  ball(p,-.015,.194,-.066,.177,.084,.162,coat,12);
  ball(p,0,.224,.003,.137,.065,.127,coat,12);
  return p
 }
 const father=coatShape(-.739,.438,1);
 const head=group(father,.025,.355,.019,.687);
 head.rotation.z=-.059;
 ball(head,0,.002,.009,.103,.125,.112,coat,16);
 ball(head,0,-.042,.044,.088,.078,.094,coat,12);
 ball(head,0,-.006,.139,.024,.024,.026,coat,9);
 ball(head,-.082,-.014,.018,.034,.051,.055,coat,10);
 ball(head,0,.083,0,.126,.094,.125,coat,15);
 cyl(head,0,.064,0,.13,.04,coat,.123,16);
 ball(head,.01,.056,.109,.101,.014,.085,coat,12).rotation.x=.084;
 ball(father,-.197,.024,-.089,.103,.206,.145,coat,11);
 const girl=coatShape(.714,.529,.786);girl.position.y=-.081;
 const face2=group(girl,0,.339,.019,-.305);
 ball(face2,0,.017,0,.123,.149,.127,coat,14);
 ball(face2,0,-.045,.026,.104,.092,.122,coat,12);
 ball(face2,0,.081,-.011,.146,.12,.142,coat,12);
 cyl(face2,0,.065,-.01,.156,.054,coat,.15,16);
 ball(face2,.018,.216,-.017,.053,.052,.052,coat,9);
 for(const side of [-1,1]){
  ball(face2,side*.12,.004,.011,.04,.081,.062,coat,10);
  tube(face2,[[.126*side,-.014,.005],[.142*side,-.088,.009],[.106*side,-.158,.068]],.015,coat,7)
 }
 rod(girl,[.141,.114,.007],[.247,.115,.108],.065,coat);
 ball(girl,.248,.115,.106,.071,.069,.072,coat,10);
 batch(car);rock.add(car);
 const mitten=group(rock,.908,-1.832,.614);
 rod(mitten,[0,0,0],[.011,.131,.042],.048,coat,10);
 cyl(mitten,.01,.126,.043,.05,.043,coat,.052,10);
 ball(mitten,.009,.183,.05,.042,.064,.036,coat,12);
 ball(mitten,-.026,.17,.055,.02,.036,.023,coat,8).rotation.z=.391;

 const front=[pin(rock,-1.201,-2.458,.773,.073,2.1),pin(rock,1.201,-2.458,.773,.073,1.48)];
 const fogLamp=shine(rock,0,-1.603,.865,4.3);
 let axle=-1,lastOwner=null,site=-1,ride=0,lastRide=0,sent=-999,duration=0,lit=0;
 function pulse(arg){
  sent=tm.value;duration=arg==='long'?1.27:.48;
  if(S.wayReply===3){ride=.0001;lastRide=0;axle=-1}
 }
 const low=$('lowFlash'),steady=$('steady');
 animators.push((time,dt)=>{
  const owner=lastOwner!==S||site!==S.site;
  if(owner){lastOwner=S;site=S.site;sent=-999;ride=lastRide=0;lit=+S.wayLit}
  bloomFX.visible=base.visible=S.wayLamp;
  const on=!!S.wayLit,soften=low.checked?.36:1;
  const at=time-sent;
  const blink=smooth(at,0,.156)*(1-smooth(at,duration,duration+.194));
  lit=lerp(lit,+on,1-Math.exp(-dt*6.6));
  if(base.visible){
   const heat=lit*(.94+.024*Math.sin(time*2.68)+.011*Math.cos(time*7)+blink*1.31*soften);
   lens.color.setRGB(.105+2.43*heat,.122+1.93*heat,.143+1.066*heat);
   aura.opacity=.285*heat;halo.material.opacity=.29*heat;warm.intensity=.118*heat
  }
  track.visible=!S.travel&&!S.detour&&S.site===0&&!tour.active&&!flight.active&&!journey.active&&!!(S.wayLamp||S.snowTime||!S.wet&&!S.event||S.event?.kind==='ice');
  if(!track.visible)return;
  const done=S.wayReply===3;
  if(!done)ride=0;
  if(ride>0&&ride<18.78&&!S.event&&!document.hidden){
   ride=Math.min(18.78,ride+dt);
   if(lastRide<1.76&&ride>=1.76)note([329.63,246.94],.010);
   if(lastRide<16.48&&ride>=16.48)note([392,329.63,493.88],.014);
   if(lastRide<17.91&&ride>=17.91){
    if($('pc').open)windowDesk.letter();
    else if(!terminal&&!inMotion&&!hiddenUI())msg('松岭夜班到站了。白姨的回信收在旅记里。',4500)
   }
   lastRide=ride
  }
  const u=done?ride>0?smooth(ride,1.58,16.68):1:0;
  const f=.886-.772*u,sway=steady.checked?0:1;
  hanger.position.set(...point(f));
  if(done&&ride>0){
   const section=Math.floor(u*15.99);
   if(axle<section){
    axle=section;
    if(section>0)cableSound(hanger.position.x,hanger.position.z,Math.sin(pi*u))
   }
   if(ride>16.36&&axle===15){axle=16;cableSound(hanger.position.x,hanger.position.z,0,true)}
  }
  bogie.rotation.z=Math.atan((.31-3.08+6.16*f)/span);
  rock.rotation.x=(.028+.053*gustForce())*Math.sin(time*1.82)*sway;
  rock.rotation.z=sway*(.019*Math.sin(time*2.37)+.064*Math.sin(u*tau));
  const hello=smooth(u,.1,.44)*(1-smooth(u,.74,.95));
  mitten.rotation.z=lerp(-2.21,-.26+.443*Math.cos(ride*5.4),hello);
  const n=.83+.52*horizon.night.value+.32*squall.value.y;
  for(let i=0;i<2;i++){
   receiving[i](n*(i===0?.12+.8*u:.32+.35*(1-u)));
   front[i](n*(.46+(i===0?.53:.041)))
  }
  glazing.color.setRGB(1.462,.787,.322).multiplyScalar(n*(.95+.019*Math.sin(time*7.53)));
  inside.color.setRGB(2.74,1.52,.67).multiplyScalar(n);fogLamp.opacity=.184*n;
  const cycle=time%8.3;
  for(let i=0;i<3;i++){
   const phase=cycle-[.22,1.47,3.51][i],end=i===1?1.29:.49;
   const ping=smooth(phase,0,.177)*(1-smooth(phase,end,end+.156));
   const live=i<S.wayReply?1:ping*soften+.03;
   lights[i](n*live)
  }
 });
 // Use the very same rope and travel parameter as the physical hanger.
 // Evaluating the previous frame's location avoids a centre jump on arrival.
 function aimAtCar(v){
  return v.copy(hanger.position).setY(hanger.position.y-1.56)
 }
 return {pulse,aimAtCar}
})();
