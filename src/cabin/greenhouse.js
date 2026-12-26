// K07. A telescoping winter garden on the service side. The approach,
// threshold and room share the original cabin camera and world coordinates.
const terrace=(()=>{
 const X=-2.465,Z=1.8;
 const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 const cream=mat(0xd4c8ab,{roughness:.41}),peat=mat(0x40352a,{roughness:.92});
 const lip=metal(0x827052,.63,.35),patina=metal(0x4e5549,.37,.48);
 const beam=litColor(0xffda99,2.36,.08);
 // The door and its retrofit beams must remain separate from batch(A).
 const carriage=group(scene),braceCarrier=group(scene);
 braceCarrier.attach(entryBrace);
 carriage.attach(hatch);
 box(carriage,X,1.113,1.821,.949,2.236,.031,iron,.008);
 batch(carriage);
 const lampHead=new T.PointLight(0xffd298,0,3.67,1.72);
 lampHead.position.set(X-.48,1.953,3.39);scene.add(lampHead);
 const reading=new T.PointLight(0xffc186,0,1.974,1.6);
 reading.position.set(X+1.167,1.413,2.755);scene.add(reading);
 const deck=group(scene),doorframe=group(scene),plants=group(scene),fruit=group(scene);
 const hydroGroup=group(deck),hearthGroup=group(deck),onsenGroup=group(deck);
 const hearthLight=new T.PointLight(0xff7f36,0,4.2,1.65);
 hearthLight.position.set(X-.92,.62,Z+1.48);scene.add(hearthLight);
 const hearthFlames=[],onsenWisps=[];
 const hearthEmberMat=basic(0xff6b22);
 let cedarBath,lastTheme=-1,onsenBoost=0;
 deck.visible=plants.visible=fruit.visible=doorframe.visible=false;
 let installed=false,lastSave=null,previous=-1,amount=0,passed=0,active=false,ready=false,displayMap,temperature=-1,lastNight=-1;
 function finishBatch(g,x=0,y=0,z=0){batch(g);g.position.set(x,y,z)}
 function build(){
  if(ready)return;ready=true;
  let seed=834521;const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const sides=[-1,1],joinery=tex(0xa9957a,wal,.442,.0027),linen=tex(0x958169,lin,.92,.003);
  const pack=group(deck),furn=group(deck);
  // Back-lit landing control with a hand wheel and inlaid runner.
  for(const j of sides){
   box(doorframe,j*.462,1.114,-.043,.032,2.209,.103,iron,.007);
   box(doorframe,j*.456,1.113,-.094,.01,2.164,.01,brass);
   for(let y of [.09,2.11])box(doorframe,j*.46,y,-.099,.038,.164,.018,lip,.003)
  }
  box(doorframe,0,.009,0,.967,.018,.246,iron);
  for(let t=0;t<7;t++)box(doorframe,0,.022,t*.028-.074,.917,.008,.009,lip);
  const switchboard=group(doorframe,-.532,0,-.102,pi);
  box(switchboard,0,1.352,0,.117,.365,.094,enamel,.021,3);
  rim(switchboard,0,1.352,.049,.103,.347,.014,.005,.007,brass);
  for(let y of [1.234,1.342]){
   cyl(switchboard,0,y,.06,.032,.026,bronze,.029,20,Q);
   cyl(switchboard,0,y,.076,.024,.006,y<1.3?iron:beam,.024,20,Q)
  }
  for(let i=0;i<4;i++)box(switchboard,0,1.421+.021*i,.051,.068,.004,.007,brass);
  finishBatch(doorframe,X,0,Z);
  // Each pane samples the same exterior and droplet shaders as the cabin.
  // Positive local Z points into the room. Etched frames overlap the glass.
  function pane(x,y,z,w,h,angle,roof=false){
   const g=group(pack,x,y,z,angle);if(roof)g.rotation.x=Q;
   const r=roof?.115:.149;
   windowPane(g,0,0,0,w+.022,h+.022,r);
   rim(g,0,0,-.017,w+.083,h+.083,r+.036,.063,.057,iron);
   rim(g,0,0,.026,w+.024,h+.024,r+.009,.027,.026,rubber);
   rim(g,0,0,.047,w+.072,h+.072,r+.02,.019,.013,lip);
   rim(g,0,0,.049,w+.115,h+.115,r+.043,.014,.011,wood);
   for(const i of sides){
    for(const j of sides){
     const u=(w*.5-.132)*j,v=h*.5+.01;
     grainBox(g,u,i*v,.056,.156,.066,.028,joinery,.008);
     for(const d of sides)cyl(g,u+d*.046,i*v,.076,.008,.014,brass,.008,8,Q)
    }
   }
  }
  for(let i=0;i<18;i++){
   const z=.081+i*.1655;
   grainBox(pack,0,-.043,z,3.389,.084,.164,joinery,.004,0,1.76)
  }
  box(pack,0,-.123,1.48,3.41,.158,2.991,iron);
  for(const i of sides){
   box(pack,i*1.515,.014,1.566,.137,.026,2.71,patina,.005);
   for(let n=0;n<78;n++)box(pack,i*1.515,.028,.267+.0336*n,.097,.004,.012,iron);
   box(pack,i*1.397,.008,1.566,.013,.012,2.73,brass);
   for(let z of [.119,2.86]){
    grainBox(pack,i*1.578,1.18,z,.208,2.376,.19,dark,.039,1,1.27,3);
    box(pack,i*1.488,1.18,z,.039,2.314,.148,lip,.012);
    box(pack,i*1.459,1.18,z,.014,2.21,.019,beam);
    for(let y of [.364,2.052]){
     grainBox(pack,i*1.559,y,z,.255,.169,.225,joinery,.028,0,1.44,3);
     for(let dy of [-.053,.053])box(pack,i*1.559,y+dy,z,.259,.012,.23,lip,.003)
    }
   }
   const x=1.642*i;
   grainBox(pack,x,.169,1.505,.123,.421,2.928,dark,.012);
   grainBox(pack,x,2.28,1.505,.156,.252,2.928,dark,.026);
   for(let h of [.383,2.166]){
    grainBox(pack,x-i*.039,h,1.523,.197,.052,2.804,oak,.009);
    box(pack,x-i*.133,h+.004,1.523,.016,.014,2.798,lip,.004)
   }
   box(pack,x-i*.087,.081,1.505,.021,.029,2.801,strip);
   pane(x,1.272,1.488,2.523,1.743,i<0?Q:-Q);
   for(let y of [.44,2.104])rod(pack,[1.517*i,y,.261],[1.517*i,y,2.737],.012,bronze);
   // Two independently framed insulated skylights with brass glazing bars.
   pane(i*.742,2.343,1.493,1.367,2.565,0,true);
   grainBox(pack,i*1.506,2.338,1.49,.16,.117,2.942,dark,.021);
   if(i<0)for(let z of [.168,2.816]){
    grainBox(pack,0,2.324,z,3.14,.179,.184,dark,.019);
    box(pack,0,2.226,z,2.991,.019,.021,beam)
   }
   grainBox(pack,i*1.043,1.16,.075,1.136,2.385,.14,wood,.012,1);
   box(pack,i*.502,1.153,.124,.058,2.305,.087,bronze,.016);
   box(pack,i*.536,1.151,.163,.011,2.279,.013,strip);
   for(let v=0;v<13;v++)grainBox(pack,i*(.566+v*.071),1.192,.149,.041,2.296,.037,dark,.006,1);
  }
  grainBox(pack,0,2.331,1.506,.133,.132,2.771,oak,.013);
  box(pack,0,2.255,1.505,.038,.021,2.715,bronze);
  box(pack,0,2.243,1.505,.018,.008,2.694,beam);
  box(pack,0,2.301,.083,1.06,.19,.167,dark);
  grainBox(pack,0,.165,2.909,3.37,.353,.153,dark,.021);
  grainBox(pack,0,.347,2.855,3.122,.057,.227,oak,.016);
  box(pack,0,.357,2.734,3.105,.014,.009,lip);
  box(pack,0,.294,2.77,3.105,.019,.014,strip);
  grainBox(pack,0,2.295,2.899,3.349,.22,.201,dark,.021);
  pane(0,1.279,2.921,2.957,1.823,pi);
  for(let j=0;j<22;j++){
   grainBox(pack,(j-10.5)*.14,.166,2.828,.118,.226,.017,wood,.004,1);
   box(pack,(j-10.5)*.14,.16,2.814,.006,.161,.006,bronze)
  }
  const carpet=group(pack,.027,.015,1.67);
  grainBox(carpet,0,0,0,1.385,.031,2.051,linen,.014,2,.38);
  for(let i of sides){
   for(let k=0;k<3;k++){
    box(carpet,i*(.581+.024*k),.016,0,.013,.003,1.934,k===1?sage:taupe);
    box(carpet,0,.016,i*(.903+.029*k),1.248,.003,.018,k===1?sage:taupe)
   }
   for(let j=0;j<59;j++)box(carpet,(j-29)*.023,-.003,i*1.054,.008,.01,.057+.031*rand(),taupe)
  }
  // Daybed, pocket library, brass reading lamp and an insulated side table.
  const lounge=group(furn,1.012,0,.538);
  grainBox(lounge,0,.275,0,1.033,.335,.697,dark,.043,0,1.05,3);
  grainBox(lounge,0,.427,0,1.083,.211,.723,sage,.079,2,.488,5);
  roundSeam(lounge,0,.441,.003,1.052,.697,.079,taupe,.004,-Q);
  grainBox(lounge,0,.793,-.251,1.034,.641,.184,sage,.081,0,.44,4).rotation.x=-.111;
  grainBox(lounge,.449,.573,.012,.166,.352,.716,leather,.063,0,.39,3);
  grainBox(lounge,-.48,.485,.081,.087,.198,.57,leather,.03,0,.37,3);
  pillow(lounge,.267,.761,-.113,.361,.402,.149,pale,-.27,-.303);
  blanket(lounge,-.227,.54,.067,.388,.287,.294,plaid);
  grainBox(lounge,0,.207,.349,.961,.187,.024,wood,.011);
  box(lounge,0,.238,.373,.173,.013,.019,brass,.005);
  for(let v of [1.401,1.723]){
   grainBox(lounge,.02,v,-.256,.871,.033,.239,oak,.009);
   box(lounge,.02,v-.027,-.156,.87,.013,.012,beam);
   rod(lounge,[-.417,v+.043,-.139],[.456,v+.043,-.139],.006,brass);
   for(let j of [-1,1])rod(lounge,[.423*j,v,-.139],[.423*j,v+.046,-.139],.008,brass)
  }
  books(lounge,-.376,1.417,-.244,8,.79);
  pot(lounge,.281,1.418,-.251,.559);
  for(let i=0;i<4;i++)tin(lounge,-.22+.151*i,1.741,-.243,.145+rand()*.05,.058,[0x68563f,0x586044,0x8d754d,0x706353][i]);
  const table=group(furn,1.252,0,1.492);
  cyl(table,0,.053,0,.211,.083,iron,.229);cyl(table,0,.307,0,.042,.467,bronze,.038);
  cyl(table,0,.567,0,.285,.059,wood,.288,56);ring(table,0,.588,0,.283,.009,brass,Q);
  for(let y of [.11,.478,.504])cyl(table,0,y,0,.061,.012,lip);
  cyl(table,-.071,.609,.066,.09,.017,sage,.095);
  lathe(table,-.071,.616,.066,[[0,0],[.047,0],[.06,.021],[.063,.109],[.061,.111],[.056,.109],[.054,.04],[0,.04]],cream,36);
  cyl(table,-.071,.708,.066,.055,.006,0x4d2a19);ring(table,.002,.676,.062,.032,.008,cream);
  // Kitchen and reading nook share the same warm steam falloff.
  for(let i=0;i<12;i++){
   const wisp=new T.Sprite(new T.SpriteMaterial({map:steamTex,depthWrite:false}));
   vfx.add(wisp);wisp.renderOrder=4;
   animators.push(t=>{
    wisp.visible=active;
    if(!active)return;
    const u=(i/12+t*.403)%1;
    wisp.position.set(X+1.181+.028*Math.sin(7*u+1.61*t)*u+.006*Math.sin(7*i),.711+u*.236,Z+1.559+.018*Math.cos(4*u+i)*u);
    wisp.scale.set(.059+.084*u,.068+.102*u,1);
    wisp.material.opacity=.126*(1-u)*smooth(0,.186,u)
   })
  }
  for(let j=0;j<2;j++){
   const g=group(table,.097,.62+.043*j,-.073,.285-.111*j);
   box(g,0,0,0,.134,.03,.186,cream,.004);
   for(let i of sides)grainBox(g,0,.016*i,0,.148,.005,.194,j?seat:sage,.002);
   box(g,-.073,0,0,.009,.037,.194,j?seat:sage)
  }
  const lamp=group(furn,1.21,0,.671);
  rod(lamp,[0,1.847,0],[0,2.301,0],.005,bronze);
  for(let y of [1.854,2.213])cyl(lamp,0,y,0,.045,.027,brass,.048);
  lathe(lamp,0,1.597,0,[[0,.266],[.036,.266],[.045,.21],[.118,.18],[.142,.139],[.174,.013],[.165,.01],[.125,.141]],patina,54);
  ring(lamp,0,1.613,0,.167,.009,lip,Q);ball(lamp,0,1.606,0,.136,.039,.136,beam,24);
  // Tubes and service manifold on a walnut plinth. Plants share a common
  // crown height so harvest can change their profile without moving the tray.
  const bed=group(hydroGroup,-1.233,0,1.491);
  grainBox(bed,0,.328,0,.646,.554,2.523,wood,.046,1,1.118,3);
  for(let i=0;i<3;i++){
   const z=(i-1)*.815;
   grainBox(bed,.321,.321,z,.046,.468,.781,joinery,.014,1,.88,2);
   box(bed,.351,.491,z,.021,.017,.156,lip,.006)
  }
  box(bed,.319,.079,0,.052,.017,2.394,beam);
  box(bed,0,.638,0,.708,.129,2.548,patina,.039,3);
  box(bed,0,.706,0,.644,.046,2.481,peat,.014);
  for(const i of sides){
   box(bed,i*.326,.73,0,.039,.042,2.522,lip,.008);
   box(bed,0,.73,i*1.236,.644,.042,.042,lip,.011);
   rod(bed,[-.292,.674,i*1.168],[-.292,2.215,i*1.168],.023,bronze);
   rod(bed,[-.294,1.919,i*1.168],[.178,1.919,i*1.168],.015,brass);
   rod(bed,[.18,1.919,i*1.168],[.182,2.278,i*1.168],.009,iron);
   for(let y of [.816,1.269,1.832])cyl(bed,-.291,y,i*1.168,.034,.057,enamel);
   for(let j=0;j<5;j++){
    const z=(j-2)*.464;
    cyl(bed,.134*i,.739,z,.107,.021,iron,.11,20);
    ring(bed,.134*i,.754,z,.115,.009,patina,Q);
    cyl(bed,.134*i,.753,z,.098,.021,peat,.09,24)
   }
   box(bed,.135*i,1.926,0,.11,.057,2.489,enamel,.012);
   box(bed,.135*i,1.889,0,.088,.021,2.45,beam,.005)
  }
  for(let i=0;i<5;i++){
   const z=(i-2)*.464;
   rod(bed,[-.175,.756,z],[-.175,1.906,z],.0031,linen);
   for(let y of [1.051,1.446,1.738])ring(bed,-.175,y,z,.019,.003,brass,Q)
  }
  for(let j=0;j<4;j++)rod(bed,[-.29,.917+.232*j,-1.178],[-.29,.917+.232*j,1.178],.006,brass);
  for(let i=0;i<2;i++){
   const z=-1.165+i*.077;
   tube(bed,[[.353,.21,z],[.394,.209,z],[.4,.281,z],[.4,.601,z],[.378,.634,z],[.288,.64,z]],.016,bronze,12);
   cyl(bed,.4,.293,z,.023,.042,brass)
  }
  const monitor=group(bed,.369,.918,-.961,Q);monitor.rotation.x=-.232;
  box(monitor,0,0,0,.352,.191,.043,enamel,.016);
  displayMap=canvasMap(512,252,()=>{});
  face(monitor,0,0,.024,.323,.163,.012,basic(0xf6edd8,{map:displayMap}));
  for(let i of sides)rod(bed,[.326,.728,-.961+.12*i],[.355,.88,-.961+.12*i],.008,lip);
  for(let s of [-.411,.349,.983]){
   const f=group(bed,.366,.648,s,Q);
   nameplate(f,0,0,0,.183,.05,inkMap(385,104,'#ddc9a1','#443627',s<0?'LETTUCE':s<.8?'MINT':'TOMATO'))
  }
  batch(furn);batch(hydroGroup);batch(pack);
  // Alternate Theme 1: Fireside Glass Tea Lounge (cast-iron panoramic fireplace + tea brazier)
  {
   const slate=pbrSlate,cast=pbrCastIron;
   const hearth=group(hearthGroup,-1.18,0,1.48,Q);
   box(hearth,0,.035,0,2.24,.07,.82,slate,.014);
   // Freestanding cast-iron panoramic hearth facing into the glass room
   for(const sx of [-.26,.26])for(const sz of [-.2,.2])cyl(hearth,sx,.14,sz,.024,.18,cast,.02,10);
   box(hearth,0,.49,0,.64,.56,.48,cast,.028,3);
   box(hearth,0,.79,0,.69,.045,.53,cast,.014);
   rim(hearth,0,.51,.245,.42,.32,.024,.024,.016,brass);
   face(hearth,0,.51,.248,.38,.28,.01,hearthEmberMat);
   cyl(hearth,0,1.56,-.04,.068,1.52,cast,.068,18);
   ring(hearth,0,.83,-.04,.082,.014,brass,Q);
   // Stacked birch/walnut logs & low fireside tea bench
   box(hearth,-.68,.18,0,.48,.03,.42,cast,.006);
   for(let k=0;k<6;k++)cyl(hearth,-.68+(k%3-1)*.13,.24+Math.floor(k/3)*.078,0,.038,.36,wood,.036,10,Q);
   grainBox(hearth,.72,.28,0,.66,.042,.44,oak,.01);
   for(const sx of [-.26,.26])for(const sz of [-.16,.16])cyl(hearth,.72+sx,.14,sz,.022,.28,bronze,.018,10);
   // Cast-iron tea kettle on side bench
   lathe(hearth,.72,.30,0,[[0,.001],[.075,.001],[.095,.05],[.09,.10],[.055,.12],[0,.12]],cast,28);
   ring(hearth,.72,.42,0,.048,.006,brass,Q);
   const flameTex=canvasMap(96,96,(c)=>{
    const g=c.createRadialGradient(48,60,4,48,50,42);
    g.addColorStop(0,'rgba(255,248,210,1)');g.addColorStop(.35,'rgba(255,152,48,.82)');
    g.addColorStop(.75,'rgba(218,58,20,.28)');g.addColorStop(1,'rgba(180,25,10,0)');
    c.fillStyle=g;c.fillRect(0,0,96,96)
   });
   for(let i=0;i<3;i++){
    const sp=new T.Sprite(new T.SpriteMaterial({map:flameTex,transparent:true,opacity:.85,blending:T.AdditiveBlending,depthWrite:false}));
    sp.scale.set(.18+i*.03,.24+i*.03,1);
    hearthGroup.add(sp);hearthFlames.push({sp,ph:i*2.1})
   }
   batch(hearthGroup)
  }
  // Alternate Theme 2: Panoramic Cedar Onsen Bathhouse (steaming hot-spring soaking tub)
  {
   const cedar=pbrHinoki,stone=pbrSlate;
   const onsen=group(onsenGroup,-1.10,0,1.50);
   // Outer Hinoki cedar tub walls + wide deck coping
   grainBox(onsen,0,.28,-1.18,.96,.56,.12,cedar,.016,0,.9,2);
   grainBox(onsen,0,.28,1.18,.96,.56,.12,cedar,.016,0,.9,2);
   grainBox(onsen,-.42,.28,0,.12,.56,2.24,cedar,.016,1,.9,2);
   grainBox(onsen,.42,.28,0,.12,.56,2.24,cedar,.016,1,.9,2);
   box(onsen,0,.05,0,.76,.08,2.24,stone);
   // Rim coping & brass corner straps
   for(const sz of [-1.18,1.18])grainBox(onsen,0,.575,sz,1.02,.045,.16,oak,.01);
   for(const sx of [-.42,.42])grainBox(onsen,sx,.575,0,.16,.045,2.42,oak,.01);
   // Fittings are batched separately, after the tub.
   // Slate stepping bench beside tub
   box(onsen,.58,.11,.15,.26,.22,1.35,stone,.016);
   batch(onsenGroup);
   cedarBath=makeCedarBath(onsenGroup,smooth);
   for(let i=0;i<16;i++){
    const sp=new T.Sprite(new T.SpriteMaterial({map:steamTex,transparent:true,opacity:0,depthWrite:false}));
    sp.renderOrder=4;vfx.add(sp);
    onsenWisps.push({sp,ox:-1.10+((i%4)-1.5)*.16,oz:1.50+((Math.floor(i/4))-1.5)*.48,ph:i/16})
   }
  }
  deck.position.set(X,0,Z);makeGarden(rand);
 }
 // Curved, ribbed leaves. Midribs and broad leaf blades are separate geometry;
 // different profiles grow on the trellis and in the low hydroponic sockets.
 function makeGarden(rand){
  const reds=[0x993e2e,0xab5733,0xc4784a,0x954638].map(c=>mat(c,{roughness:.39}));
  const stem=mat(0x637345),vein=mat(0x97a368);
  const greens=[0x657435,0x41572b,0x4e6330,0x728144,0x879754,0x566833,0x36492a].map(c=>mat(c,{side:T.DoubleSide,roughness:.68}));
  function blade(g,x,y,z,a,L,b,h,r,m,serrate=false){
   const q=group(g,x,y,z,a);
   const geo=new T.PlaneGeometry(1,1,4,9),p=geo.attributes.position,u=geo.attributes.uv;
   const at=(t,s)=>{
    const width=Math.pow(Math.max(.001,Math.sin(t*pi)),.68)*(serrate?.736+.26*Math.sin(t*28):1);
    const lift=r*Math.sin(t*pi)+h*t+.015*Math.sin(t*11)*s;
    return [s*b*width,lift+s*s*b*.42*width,L*t]
   };
   for(let i=0;i<p.count;i++)p.setXYZ(i,...at(u.getY(i),u.getX(i)*2-1));
   geo.computeVertexNormals();mesh(q,geo,m,0,0,0);
   if(b>.037)tube(q,[at(0,0),at(.28,0),at(.64,0),at(.88,0)],.00131,vein,5);
  }
  for(let j=0;j<5;j++){
   const z=.563+.464*j;
   for(let i=0;i<15;i++){
    const a=i*2.399+rand()*.66,v=i/15;
    blade(plants,-1.093,.003,z,a,.086+.128*(1-v)+rand()*.023,.041+rand()*.042,.038+.189*v+.044*rand(),.088,greens[(i+j)%6],j!==2)
   }
   const point=v=>[-1.403+.047*Math.sin(v*10+j),v*(.94+.086*Math.sin(j)),z+.04*Math.sin(v*13-j)];
   tube(plants,[0,.22,.51,.79,1].map(point),.0072,stem,15);
   for(let i=0;i<10;i++){
    const p=point(.09*i+.116);
    const a=2.39*i+rand()*.47,L=.084+.041*rand(),end=[p[0]+Math.sin(a)*L,p[1]+.035,p[2]+Math.cos(a)*L];
    if(end[0]<-1.521)end[0]=-1.51;
    rod(plants,p,end,.0031,stem,5);
    blade(plants,...end,a,.132,.041,.019+rand()*.042,.046,greens[(j+i)%7],true);
    for(let k of [-1,1])blade(plants,...end,a+k*1.06,.094,.029,rand()*.04,.023,greens[(4+i+j)%7])
   }
   for(let n of [0,1]){
    const [x,y,u]=point(.43+n*.39),b=[x+.129,y+.076,u-.028];
    tube(plants,[[x,y,u],[x+.057,y+.097,u-.029],b],.004,stem,7);
    for(let t=0;t<4;t++){
     const a=t*2.39,r=.032+rand()*.014;
     const p=[b[0]+.059*Math.sin(a),b[1]-.088-.051*t,b[2]+.049*Math.cos(a)];
     rod(fruit,b,[p[0],p[1]+r*.95,p[2]],.0019,stem,5);
     ball(fruit,...p,r,r*.985,r,reds[Math.floor(rand()*4)],12);
     for(let d=0;d<3;d++)ball(fruit,p[0],p[1]+r*.923,p[2],.022,.005,.005,stem,7).rotation.y=d*1.04
    }
   }
  }
  // A hanging vine at either end of the glazed roof. Evergreen, separate
  // from the harvestable trays, so a fresh planting never empties the room.
  const vines=group(scene);
  for(let side of [-1,1]){
   const basket=group(vines,1.211*side,1.81,2.505);
   for(let n=0;n<3;n++){
    const x=.117*Math.sin(n*tau/3),z=.117*Math.cos(n*tau/3);
    rod(basket,[x,.09,z],[0,.491,.026],.003,bronze)
   }
   cyl(basket,0,.061,0,.088,.119,patina,.125,24);
   for(let i=0;i<3;i++)ring(basket,0,.077+.016*i,0,.116+.004*i,.006,lip,Q,0,tau,23);
   for(let i=0;i<9;i++){
    const angle=tau*i/9,dx=Math.sin(angle),dz=Math.cos(angle),height=.18+rand()*.38;
    const p=t=>[dx*(.158+.061*t)+Math.cos(t*7)*.019,.123+.031*Math.cos(7*t)-height*t,dz*(.134+.057*t)];
    tube(basket,[[0,.112,0],[.099*dx,.161,dz*.109],p(.14),p(.47),p(.82),p(1)],.0026,stem,11);
    for(let j=0;j<7;j++)blade(basket,...p(j/7),angle+(j%2?.86:-.86),.053,.029,-.039,.013,greens[(i+j)%7])
   }
  }
  batch(vines);deck.add(vines);
  finishBatch(plants,X,.76,Z);finishBatch(fruit,X,.76,Z)
 }
 function status(){
  if(!displayMap||previous===S.crop&&temperature===S.hour&&lastNight===S.wet)return;
  const c=displayMap.image.getContext('2d'),ripe=S.crop>=4;
  previous=S.crop;temperature=S.hour;lastNight=S.wet;
  c.fillStyle='#14211f';c.fillRect(0,0,512,252);
  c.fillStyle='#a99f80';c.font='23px monospace';c.fillText('GLASSHOUSE     /     07',26,44);
  c.fillStyle='#efe0bb';c.font='bold 49px Microsoft YaHei, sans-serif';c.fillText(ripe?'可以采收':'水培生长中',26,120);
  c.textAlign='right';c.font='46px Georgia';c.fillText((S.crop||0)*25+'%',486,121);c.textAlign='left';
  for(let j=0;j<4;j++){c.fillStyle=j<S.crop?'#9db58b':'#3a4c43';c.fillRect(26+116*j,151,107,12)}
  c.fillStyle='#cdc3a8';c.font='24px monospace';c.fillText('23 °C     ·     '+(S.wet?'RAIN':'SNOW')+'   /   '+String(S.hour).padStart(2,'0')+':00',26,221);
  displayMap.needsUpdate=true
 }
 function motion(dt,force=false){
  if(!installed){
   installed=true;destinations.terrace=[X+1.014,1.205,Z+.593,pi-.436,-.115,66];
   exits.terrace=[X+.245,3.187,pi-.213];names.terrace='温室暖座';
   destinations.onsen=[X-1.117,.939,Z+.862,pi-.036,-.251,67];
   exits.onsen=[X-.116,Z+1.52,Q];names.onsen='观雪汤池'
  }
  const usable=S.deck&&!S.travel;
  const want=usable&&S.expanded?1:0;
  const reset=force||lastSave!==S||S.travel||!usable;
  lastSave=S;
  if(usable&&!ready)build();
  const old=amount;
  amount=reset||$('steady').checked?want:clamp(amount+(want?dt:-dt)*.422,0,1);
  if(!reset&&old!==amount&&(amount===0||amount===1))cue('latch');
  if(old!==amount||force)renderer.shadowMap.needsUpdate=true;
  const slide=smooth(.39,.965,amount),stretch=smooth(0,.733,amount);
  active=want===1&&slide===1&&stretch===1;
  passed=slide;
  deckSeal.value=stretch;
  // The pocket is hidden in the service wall behind the refrigerator.
  for(const group of [carriage,braceCarrier]){
   group.position.x=1.057*slide;
   group.position.z=.097*smooth(0,.07,slide);
  }
  carriage.visible=braceCarrier.visible=slide<.999;
  doorframe.visible=!!usable;
  lampHead.intensity=(.084+2.66*level)*slide;
  reading.intensity=1.16*level*slide;
  deck.visible=stretch>.003;
  const theme=activeRig()?.terraceTheme||0;
  if(cedarBath)cedarBath.advance(deck.visible&&theme===2&&active,dt);
  if(!deck.visible){plants.visible=fruit.visible=false;hearthLight.intensity=0;onsenBoost=0;for(const w of onsenWisps)w.sp.visible=false;return}
  if(player==='onsen'&&theme!==2&&!inMotion)approach();
  const growth=clamp(S.crop||0,0,4)/4;
  deck.scale.z=stretch;
  hydroGroup.visible=theme===0;
  hearthGroup.visible=theme===1;
  onsenGroup.visible=theme===2;
  plants.visible=theme===0;plants.scale.set(1,.16+.84*growth,stretch);
  fruit.visible=theme===0&&growth>=.75;fruit.scale.set(1,plants.scale.y,stretch);
  if(theme===1&&stretch>.5){
   const t=awakeTime,flick=.82+.18*Math.sin(t*13.7)+.1*Math.cos(t*22.3);
   hearthLight.color.setHex(0xff7f36);hearthLight.position.set(X-.92,.62,Z+1.48);
   hearthLight.intensity=2.4*flick*slide;
   hearthEmberMat.color.setHex(0xff6b22).multiplyScalar(.85+.4*flick);
   for(const f of hearthFlames){
    f.sp.visible=true;
    f.sp.position.set(-.96,.52+.03*Math.sin(t*11+f.ph),1.48+.06*Math.sin(t*8+f.ph));
    f.sp.material.opacity=.62+.28*Math.sin(t*15+f.ph)
   }
  }else{
   hearthLight.intensity=0;
   for(const f of hearthFlames)f.sp.visible=false
  }
  const showSteam=theme===2&&active;
  if(showSteam){
   hearthLight.position.set(X-1.296,.881,Z+2.588);
   hearthLight.color.setHex(0xffbd79);hearthLight.intensity=.04+.67*level
  }
  onsenBoost=Math.max(0,onsenBoost-(dt||.016)*.12);
  for(const w of onsenWisps){
   w.sp.visible=showSteam;
   if(!showSteam)continue;
   const u=(w.ph+awakeTime*.22)%1;
   w.sp.position.set(X+w.ox+.06*Math.sin(awakeTime*1.3+w.ph*9)*u,.52+u*(.92+.28*onsenBoost),Z+w.oz+.05*Math.cos(awakeTime*1.1+w.ph*7)*u);
   w.sp.scale.set(.26+u*(.42+.18*onsenBoost),.26+u*(.46+.18*onsenBoost),1);
   const near=smooth(.25,.96,w.sp.position.distanceTo(cam.position));
   w.sp.material.rotation=(u*.63+w.ph*4.8)*((w.ph*16)%2?1:-1);
   w.sp.material.opacity=near*(.092+.075*onsenBoost+.014*Math.max(S.bathFlow-1,0))*(1-u)*smooth(0,.22,u)
  }
  if(previous!==S.crop||lastTheme!==theme){lastTheme=theme;renderer.shadowMap.needsUpdate=true}
  status()
 }
 animators.push((time,dt)=>motion(dt,!installed));
 const porch=[X,1.52,.386,pi,-.142,67];
 function approach(){
  clear();fridge=false;fridgeStep=null;player='walk';place(porch);ui()
 }
 function inside(){
  return active&&S.deck&&S.expanded&&!S.travel&&pos.y<2.6&&
   (player==='terrace'||player==='onsen'||player==='walk'&&pos.z>1.446&&pos.x>X-1.72&&pos.x<X+1.72)
 }
 // Commit both switches in one revision, before relocating a seated player,
 // moving either door or playing the actuator. The rooms share no stock copy.
 function park(open,both=false){
  if(!S.deck)return {error:'尚未安装观景温室。'};
  if(S.travel||flight.active||inMotion||tour.active)return {error:'驻车后可以操作侧舱。'};
  if(both&&(rigPreview||!rigOwned(S.rig,'craftbay')||!rigHas(S.rig,'skyloft')))
   return {error:'请先退出试住，装回星空舱和工坊侧舱。'};
  const leave=!open&&inside(),up=both&&!open&&craftBay.inside;
  const before=S.expanded,eq=S.rig.equipped;
  S.expanded=open;
  if(both){
   const bit=rigById('craftbay').bit;
   S.rig.equipped=open?eq|bit:eq&~bit
  }
  if(!storedTrip&&!fieldTrial&&!saveRoad()){
   S.expanded=before;S.rig.equipped=eq;
   return {error:'侧舱未能保存，位置和开合状态已保留。请先到旅记备份。'}
  }
  if(leave)approach();
  if(up)skyLoft.clearWorkshop();
  if(both){lights();ui()}
  if(open!==before)cue('shutter');
  lastUse='@';
  return {line:both?(open?'两侧展开，等门锁松开就能进去。':'两侧已收拢，工作台布置和作物都已保留。'):
   open?'侧舱正在展开。冰箱旁的舱门打开后就能走进去。':'侧舱正在收回，车门会自动锁紧。'}
 }
 function toggle(){const r=park(!S.expanded);return r.error||r.line}
 function visit(){
  if(!S.deck||S.travel||flight.active||inMotion)return;
  if(terminal)closeModal();if(hiddenUI())silent(false);
  release();
  if(!S.expanded){const r=park(true);if(r.error)return msg(r.error,4100)}
  const tIdx=activeRig()?.terraceTheme||0;
  const openMsg=['走进温室，右边是水培架，左边是暖座。','走进雪夜壁炉茶室，右边炉火正旺，左边是暖座。','走进观雪暖雾汤屋，右边是热雾雪松汤池，按 E 泡汤观雪。'][tIdx];
  approach();msg(active?openMsg:'侧舱落地玻璃房正在展开，稍等舱门滑开。',3250)
 }
 // The only path between the original and extended walking areas is the
 // 93 cm door. Match the .222 m player radius on all four edges of its jamb.
 function walk(x,z){
  if(lastSave!==S)motion(0,true);
  if(!active||!S.deck||!S.expanded||S.travel){
   if(pos.z>1.456){place(porch);return true}return false
  }
  // The entry collision box begins at Z=1.57. Take over before it
  // pushes the player's centre back to 1.348.
  if(z<=1.327&&pos.z<=1.327)return false;
  const aperture=.237;
  if(pos.z<=1.455&&Math.abs(pos.x-X)>.29)return false;
  if(pos.z<=1.348&&Math.abs(x-X)>aperture)return false;
  if(pos.z<=2.146){
   if(Math.abs(pos.x-X)>aperture+.017&&pos.z>1.456){z=Math.max(2.147,z)}
   else x=clamp(x,X-aperture,X+aperture);
   if(z<1.327){pos.x=x;pos.z=1.319;return true}
  }else if(z<2.147&&Math.abs(x-X)>aperture)z=2.147;
  if(z<2.147){
   pos.x=clamp(x,X-aperture,X+aperture);pos.z=z;return true
  }
  x=clamp(x,X-.633,X+1.306);z=clamp(z,2.147,4.295);
  // Allow gliding along the upholstered daybed, rather than sticking at the arm.
  for(let n=0;n<3;n++){
   const a=x-clamp(x,X+.47,X+1.604),b=z-clamp(z,1.91,Z+.939),d=Math.sqrt(a*a+b*b);
   if(d<.236&&d>.0001){x+=a*(.236/d-1);z+=b*(.236/d-1)}
   const e=x-X-1.252,f=z-Z-1.492,r=Math.sqrt(e*e+f*f);
   if(r<.517&&r>.0001){x+=e*(.517/r-1);z+=f*(.517/r-1)}
  }
  // The stone step projects 21 cm beyond the coping. Match the rounded
  // corners of the swept .222 m walking radius on both ends of the step.
  x=Math.max(x,X+rvModsMod.terraceEdge(activeRig()?.terraceTheme,z-Z));
  pos.x=clamp(x,X-.633,X+1.306);pos.z=clamp(z,2.147,4.295);return true
 }
 const bounds=(x,y,z,w,h,d)=>new T.Box3().setFromCenterAndSize(V(X+x,y,Z+z),V(w,h,d));
 const points=[
  ['panel',bounds(-.532,1.35,-.139,.165,.402,.159),'收回观景温室'],
  ['gate',bounds(0,1.35,-.14,.815,1.673,.176),'展开观景温室'],
  ['pick',bounds(-1.194,.934,1.487,.837,1.396,2.453),'采收鲜蔬'],
  ['sit',bounds(1,.576,.542,1.024,1.062,.714),'坐进温室暖座'],
  ['sit',bounds(1.273,.41,1.483,.609,.797,.594),'坐进温室暖座']
 ];
 const cross=V(),valveBox=bounds(-1.516,.736,1.96,.205,.188,.194);
 function hit(r){
  if(!S.deck||S.travel||(player!=='walk'&&player!=='onsen'))return null;
  if(player==='onsen'){
   if((activeRig()?.terraceTheme||0)!==2||!active)return null;
   if(S.bathFlow&&r.intersectBox(valveBox,cross))return {kind:'terrace:valve',t:cross.distanceTo(r.origin),name:'转动铜阀 · '+bathRates[S.bathFlow%3+1]};
   if(cedarBath.busy)return null;
   return {kind:'terrace:scoop',t:1,name:'舀一勺热水'+(S.comfortMask&8||S.spirit>=100?'':' · 精力 +'+Math.min(100-S.spirit,bathRest()))}
  }
  let best=null;
  for(const [id,box,label] of points){
   if(id==='gate'&&S.expanded||id==='panel'&&!S.expanded)continue;
   if(id==='pick'||id==='sit'){
    if(!active||r.origin.z<1.809)continue
   }else if(r.origin.z>2.046)continue;
   if(!r.intersectBox(box,cross))continue;
   const t=cross.distanceTo(r.origin);
   if(t<.01||t>2.477||best&&t>=best.t)continue;
   const theme=activeRig()?.terraceTheme||0;
   const name=id==='pick'?(theme===1?'添柴烤火 · 暖身':theme===2?'泡进观雪暖雾汤池':S.crop<4?'查看水培架 · '+(S.crop||0)*25+'%':label):label;
   best={kind:'terrace:'+id,t,name}
  }
  return best
 }
 function soak(){
  if(!S.deck||!S.expanded||S.travel||flight.active||inMotion||activeRig()?.terraceTheme!==2)return;
  if(!active){sayRoad('侧舱正在展开。舱门滑开后就能泡汤。');return}
  if(terminal)closeModal();if(hiddenUI())silent(false);
  recordSeat('onsen');cue('onsenScoop');
  const intro=touch?'轻点舀水'+(S.bathFlow?'，点暖泉调水声':'')+'，点起身离开汤池':'靠在雪松木池边 · E 舀水'+(S.bathFlow?'，Shift + E 调水声':'')+'，C 起身';
  teleport('onsen',()=>msg(intro,3050))
 }
 function use(id){
  const key=id.replace(/^terrace:/,'');
  if(!S.deck||S.travel||inMotion||terminal)return;
  if(key==='panel'||key==='gate'){msg(toggle());return}
  if(!active||!S.expanded)return;
  if(key==='valve'||key==='scoop'){
   if(player!=='onsen'||activeRig()?.terraceTheme!==2)return;
   if(key==='valve'){
    if(S.bathFlow)roadAction('springTurn');else if(!hiddenUI())msg('可以在起居页安装暖泉循环阀。');
    return
   }
   if(cedarBath.busy)return;
   const old=S.spirit,rested=cabinRest('onsen');
   if(rested===null){msg('本次未能保存，精力和休息次数已恢复。',3800);return}
   if(touch)$('toast').classList.remove('live');
   cedarBath.scoop();onsenBoost=1;
   cue('bathDip');
   if(S.spirit>old&&!hiddenUI()&&!touch)msg('在热水里松一松肩膀　·　精力 +'+(S.spirit-old),1900);
   return
  }
  if(key==='pick'){
   const theme=activeRig()?.terraceTheme||0;
   if(theme===1){
    cue('stoke');
    if(cabinRest('hearth')){
     msg('拨旺壁炉里的松木炭火，屋里暖意融融，精力 +5。',3800)
    }else{
     msg('拨旺壁炉里的松木炭火，落地玻璃外大雪纷飞，屋里暖意融融。',3800)
    }
    return
   }
   if(theme===2){soak();return}
   if(S.crop>=4)roadAction('gardenPick');
   else msg('水培架 · 已生长 '+(S.crop||0)*25+'%　成熟后再来采收。')
  }else if(key==='sit'){recordSeat('terrace');teleport('terrace')}
 }
 return {visit,soak,hit,use,toggle,park,walk,get open(){return passed>.01||!!(S.deck&&S.expanded&&!S.travel)},get inside(){return inside()}}
})();
