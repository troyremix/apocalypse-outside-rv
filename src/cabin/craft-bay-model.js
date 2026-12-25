// The shell shares the loft's X/Z coordinates. Both work units are built
// around their own floor centres so swapping them never bakes in a pose.
function makeCraftBay(){
 const saved=seed;
 seed=744061;
 const shell=new T.Group(),bench=new T.Group(),rack=new T.Group();
 const sides=[-1,1],steel=pbrCastIron,trim=metal(0xb59864,.65,.37);
 const walnut=tex(0xb29a81,wal,.42,.0021),burl=tex(0xf2cf9c,wal,.43,.0028);
 const saddle=tex(0x96654a,hide,.62,.0024),worn=tex(0x67796e,hide,.69,.0027);
 const enamelRed=metal(0x944835,.34,.53),tubeLight=litColor(0xffdc99,1.95,.067);
 const centre=.5,mid=-2.75;
 // Flush decking, brushed runners and stop bolts. The loft floor extends
 // 40 mm past its glass, so this floor starts on the other side of the lip.
 box(shell,centre,-.086,mid,3.70,.108,2.60,steel);
 for(let i=0;i<15;i++)grainBox(shell,centre,-.022,-4.05+(i+.5)*2.56/15,
  3.695,.044,2.56/15-.002,i%3?floorM:walnut,.003,0,1.17);
 for(const s of sides){
  const x=centre+s*1.653;
  box(shell,x,.004,mid,.079,.009,2.51,steel,.003);
  for(const d of sides)box(shell,x+d*.034,.009,mid,.005,.005,2.49,trim);
  for(let j=0;j<22;j++)box(shell,x,.009,-3.89+j*.109,.044,.002,.024,iron);
  for(const z of [-3.943,-1.562])cyl(shell,x,.011,z,.021,.009,trim,.021,6)
 }
 // One continuous gasket per opening. A plate with a cut-out closes the
 // crescent between the rounded glass and the straight posts.
 function glazing(x,z,yaw,w,low){
  const g=group(shell,x,0,z,yaw),h=2.023-low,y=low+h/2,r=.106;
  const plate=rectPath(0,1.09,w,2.18,0);
  plate.holes.push(rectPath(0,y,w-.295,h,r));
  mesh(g,new T.ShapeGeometry(plate,8),steel,0,0,0);
  windowPane(g,0,y,.002,w-.275,h+.02,r+.01);
  rim(g,0,y,.003,w-.207,h+.088,r+.044,.057,.041,steel);
  rim(g,0,y,.041,w-.283,h+.012,r+.006,.017,.014,rubber);
  rim(g,0,y,.043,w-.23,h+.065,r+.032,.012,.013,trim);
  grainBox(g,0,low/2-.012,.042,w-.114,low-.024,.078,walnut,.01);
  grainBox(g,0,low-.018,.059,w-.135,.044,.116,burl,.009);
  grainBox(g,0,2.105,.047,w-.078,.141,.094,walnut,.012);
  box(g,0,2.071,.096,w-.334,.014,.011,tubeLight,.003);
  for(const s of sides){
   const a=s*(w/2-.077);
   grainBox(g,a,1.09,.067,.14,2.18,.134,walnut,.015,1);
   box(g,a,1.09,.132,.063,2.13,.015,steel,.005);
   for(const b of [.115,.64,1.52,2.055])cyl(g,a,b,.142,.009,.008,trim,.009,8,Q);
   for(const b of [low+.009,2.016]){
    const k=s*(w/2-.35);
    box(g,k,b,.067,.143,.033,.02,steel,.006);
    for(const d of sides)cyl(g,k+d*.048,b,.08,.008,.008,trim,.008,8,Q)
   }
  }
  for(let i=0;i<6;i++)box(g,0,.073+i*.018,.083,w-.464,.01,.009,steel);
  box(g,0,low-.066,.086,w-.34,.009,.012,tubeLight)
 }
 glazing(centre,-4.05,0,3.7,.736);
 for(const s of sides)glazing(centre+s*1.85,mid,-s*Q,2.6,.276);
 // A dry, open sightline through the partition lets the loft telescope
 // look out through the workshop's actual weather glass. The reveal has
 // a full-depth oak lining with a narrow brass edge on each side.
 const partition=rectPath(0,1,1.38,2,.009);
 partition.holes.push(rectPath(0,1.385,1.10,1.05,.084));
 mesh(shell,new T.ExtrudeGeometry(partition,{depth:.092,bevelEnabled:false,curveSegments:8}),walnut,-.66,0,-1.59);
 rim(shell,-.66,1.385,-1.605,1.138,1.088,.103,.029,.122,burl);
 for(const z of [-1.609,-1.483])rim(shell,-.66,1.385,z,1.116,1.066,.092,.009,.004,trim);
 grainBox(shell,-.66,.835,-1.544,1.192,.038,.154,burl,.009);
 grainBox(shell,1.71,1,-1.544,1.28,2,.092,walnut,.01,1);
 for(const [x,w,h] of [[-.66,1.38,.694],[1.71,1.28,1.836]]){
  for(let j=-7;j<=7;j++)grainBox(shell,x+j*.075,.117+h/2,-1.593,.064,h,.021,burl,.004,1);
  for(const y of [.13,1.961])box(shell,x,y,-1.61,w-.127,.046,.024,steel,.006);
  for(const y of [.3,x<0?.767:1.81])box(shell,x,y,-1.497,w-.155,.009,.007,trim)
 }
 for(const x of [-.018,1.118]){
  box(shell,x,1,-1.526,.096,2,.152,steel,.009);
  for(const z of [-1.603,-1.454])box(shell,x,1,z,.01,1.956,.008,trim,.003);
  for(const y of [.172,1.825])box(shell,x,y,-1.532,.095,.132,.164,bronze,.007)
 }
 grainBox(shell,centre,2.09,-1.531,3.7,.18,.159,walnut,.01);
 box(shell,.55,2.042,-1.457,.848,.014,.014,tubeLight,.004);
 box(shell,.55,.005,-1.546,1.04,.012,.183,steel,.005);
 for(let i=-2;i<=2;i++)box(shell,.55,.012,-1.546+i*.033,1.012,.004,.008,trim);
 const sign=group(shell,1.364,1.56,-1.49);
 box(sign,0,0,0,.286,.163,.014,trim,.008);
 nameplate(sign,0,0,.0072,.277,.154,inkMap(384,192,'#273833','#ead5a5','07','WORKSHOP'),.005);
 // Recessed service lights in the two oak ceiling ribs.
 box(shell,centre,2.154,mid,3.70,.052,2.6,steel);
 for(let j=-7;j<=7;j++)grainBox(shell,centre+j*.233,2.12,mid,.23,.025,2.465,walnut,.004,2);
 for(const z of [-3.381,-2.108]){
  box(shell,centre,2.082,z,3.47,.056,.138,steel,.012);
  for(const s of sides){
   const x=centre+s*.764;
   cyl(shell,x,2.045,z,.025,1.302,tubeLight,.025,20,0,Q);
   for(const d of sides)cyl(shell,x+d*.65,2.045,z,.032,.048,trim,.032,20,0,Q)
  }
 }
 function pull(g,x,y,z){
  for(const s of sides)cyl(g,x+s*.079,y,z+.012,.011,.026,trim,.011,14,Q);
  rod(g,[x-.086,y,z+.026],[x+.086,y,z+.026],.008,trim)
 }
 // Heavy through-bolted legs and a solid laminated worktop.
 for(const s of sides){
  const x=s*.683;
  for(const z of [-.259,.253]){
   box(bench,x,.436,z,.089,.827,.084,steel,.009);
   box(bench,x,.017,z,.112,.034,.108,rubber,.007);
   for(const y of [.147,.788])cyl(bench,x,y,z+.045,.014,.012,trim,.014,6,Q)
  }
  grainBox(bench,x,.147,-.007,.068,.096,.483,walnut,.007,2);
  grainBox(bench,s*.316,.742,.244,.62,.16,.062,burl,.009,0,.81);
  pull(bench,s*.316,.74,.275)
 }
 box(bench,0,.729,-.033,1.28,.198,.529,steel,.007);
 grainBox(bench,0,.149,-.214,1.307,.102,.063,walnut,.008);
 grainBox(bench,0,.866,-.0015,1.52,.108,.657,burl,.014,0,.98,2);
 box(bench,0,.842,.328,1.426,.009,.003,trim);
 for(let j=-5;j<=5;j++)cyl(bench,j*.126,.875,.328,.007,.004,trim,.007,10,Q);
 // A stitched leather pad with a marked steel rule and ash-handled hammer.
 grainBox(bench,-.069,.923,.032,.705,.006,.417,worn,.003,0,.41);
 roundSeam(bench,-.069,.926,.032,.689,.40,.012,saddle,.0013,-Q);
 const tools=group(bench,-.095,.926,.041,-.257);
 box(tools,0,.002,.105,.424,.004,.038,nickel,.002);
 for(let i=-19;i<=19;i++)box(tools,i*.01,.0042,.094,.001,.0006,i%5?.008:.015,steel);
 const mallet=group(tools,.112,.02,-.036,.06);
 grainBox(mallet,-.128,0,0,.344,.033,.035,burl,.011,0,.36,2);
 box(mallet,-.216,0,0,.157,.039,.04,saddle,.011,2);
 for(const x of [-.28,-.152,-.056])box(mallet,x,0,0,.008,.04,.041,trim,.008);
 box(mallet,0,0,0,.053,.04,.102,steel,.006);
 cyl(mallet,0,0,-.063,.019,.038,nickel,.013,18,Q);
 cyl(mallet,0,0,.066,.013,.037,nickel,.02,18,Q);
 // Cast iron swivel vise, twin milled jaws and a sliding tommy bar.
 const vice=group(bench,.504,.92,.01);
 cyl(vice,0,.016,0,.129,.032,steel,.124,36);
 cyl(vice,0,.04,0,.104,.022,enamelRed,.098,28);
 for(const s of sides)cyl(vice,s*.114,.035,0,.013,.013,nickel,.013,6);
 box(vice,0,.092,0,.117,.097,.281,enamelRed,.025,2);
 box(vice,0,.119,.079,.077,.059,.311,steel,.009);
 for(const z of [-.063,.098]){
  box(vice,0,.162,z,.135,.122,.072,enamelRed,.018,2);
  box(vice,0,.221,z,.198,.048,.08,enamelRed,.007);
  const k=z<0?1:-1;
  box(vice,0,.23,z+k*.043,.199,.042,.009,nickel,.002);
  for(const s of sides)cyl(vice,s*.066,.222,z-k*.039,.007,.009,steel,.007,6,Q)
 }
 cyl(vice,0,.119,.247,.035,.042,nickel,.033,22,Q);
 rod(vice,[-.107,.041,.247],[.159,.235,.247],.009,nickel);
 for(const [x,y] of [[-.107,.041],[.159,.235]])ball(vice,x,y,.247,.017,.017,.017,enamelRed,12);
 // Articulated inspection lamp. The warm diffuser shares the ceiling material.
 const lamp=group(bench,-.607,.92,-.198);
 cyl(lamp,0,.015,0,.096,.03,steel,.079,24);
 rod(lamp,[0,.024,0],[-.043,.212,0],.011,trim);
 rod(lamp,[-.043,.212,0],[.174,.306,0],.011,trim);
 for(const [x,y] of [[0,.035],[-.043,.212],[.174,.306]])cyl(lamp,x,y,0,.022,.038,steel,.022,20,Q);
 cyl(lamp,.174,.26,0,.088,.083,steel,.033,32);
 cyl(lamp,.174,.217,0,.089,.008,trim,.089,32);
 cyl(lamp,.174,.211,0,.082,.006,tubeLight,.082,32);
 // The rack stays fully built when supplies run out. Retaining rails keep
 // loose reels and lengths of angle stock in place during travel.
 for(const s of sides){
  for(const z of [-.233,.233]){
   box(rack,s*.443,.604,z,.055,1.208,.056,steel,.006);
   for(const y of [.132,.449,.766,1.083])cyl(rack,s*.443,y,z+.03,.012,.009,trim,.012,6,Q)
  }
  grainBox(rack,s*.448,.609,0,.029,1.136,.409,walnut,.006,1)
 }
 grainBox(rack,0,.612,-.239,.865,1.148,.026,walnut,.004);
 grainBox(rack,0,1.213,0,.96,.074,.56,burl,.012,0,.82,2);
 const levels=[.199,.516,.833];
 for(const y of levels){
  grainBox(rack,0,y-.021,0,.839,.042,.482,burl,.005);
  box(rack,0,y-.024,.24,.832,.01,.008,trim);
  rod(rack,[-.443,y+.043,.224],[.443,y+.043,.224],.007,trim);
  box(rack,0,y-.05,.149,.732,.009,.017,tubeLight)
 }
 box(rack,0,1.169,.149,.732,.009,.017,tubeLight);
 box(rack,0,.077,0,.855,.107,.431,steel,.011);
 batch(shell);batch(bench);batch(rack);
 // Contact darkening moves with the furniture, including on the low setting.
 function grounding(parent,w,d,legX,legZ){
  const map=canvasMap(384,224,c=>{
   c.translate(192,112);c.scale(384/w,224/d);
   function pool(x,z,rx,rz,a){
    c.save();c.translate(x,z);c.scale(rx,rz);
    const g=c.createRadialGradient(0,0,0,0,0,1);
    g.addColorStop(0,'rgba(17,10,5,'+a+')');g.addColorStop(1,'rgba(17,10,5,0)');
    c.fillStyle=g;c.fillRect(-1,-1,2,2);c.restore()
   }
   pool(0,0,.5*w,.5*d,.66);
   for(const sx of sides)for(const sz of sides)pool(legX*sx,legZ*sz,.123,.116,.94)
  });
  surface(parent,0,.002,0,w,d,basic(0xffffff,{map,transparent:true,depthWrite:false}),0,-Q)
 }
 grounding(bench,1.66,.806,.683,.256);grounding(rack,1.154,.785,.443,.233);
 // Warm, local falloff under the brass task light without a new scene light.
 const spill=canvasMap(256,256,c=>{
  const g=c.createRadialGradient(128,128,0,128,128,128);
  for(const [r,a] of [[0,.38],[.48,.24],[.73,.089],[1,0]])g.addColorStop(r,'rgba(255,205,128,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,256,256)
 });
 surface(bench,-.414,.921,-.112,.44,.39,basic(0xffffff,{map:spill,transparent:true,depthWrite:false,blending:T.AdditiveBlending}),0,-Q);
 // Batch once per type, then change only the instance counts on stock changes.
 const supplies=[];
 function row(key,y,build){
  const unit=new T.Group();
  build(unit);batch(unit);
  for(const part of unit.children){
   const m=new T.InstancedMesh(part.geometry,part.material,3);
   for(const [i,x] of [-.272,0,.272].entries())m.setMatrixAt(i,new T.Matrix4().makeTranslation(x,y,.042));
   m.receiveShadow=m.castShadow=true;m.computeBoundingSphere();m.visible=false;
   rack.add(m);supplies.push({key,m})
  }
 }
 row('steel',levels[0],g=>{
  for(const x of [-.053,.053])for(const y of [.051,.153]){
   // Open ends on the square steel tubes.
   for(const d of sides){
    box(g,x,y+d*.047,0,.102,.008,.30,nickel,.002);
    box(g,x+d*.047,y,0,.008,.086,.30,iron,.002)
   }
  }
  box(g,0,.207,-.035,.211,.007,.052,bronze,.002)
 });
 row('wire',levels[1],g=>{
  const copper=metal(0xc27749,.64,.38);
  cyl(g,0,.015,0,.107,.03,walnut,.107,28);
  cyl(g,0,.12,0,.084,.185,copper,.084,28);
  for(let i=0;i<13;i++)cyl(g,0,.037+i*.014,0,.09,.012,copper,.088,24);
  cyl(g,0,.222,0,.107,.023,walnut,.107,28);
  cyl(g,0,.236,0,.037,.009,trim,.037,20)
 });
 row('cloth',levels[2],g=>{
  for(let j=0;j<3;j++){
   const y=.037+j*.074;
   grainBox(g,0,y,0,.25,.074,.319,[sage,taupe,plaid][j],.025,2,.28,2);
   box(g,0,y,.159,.21,.005,.004,taupe,.002)
  }
 });
 function stock(bag){
  for(const {key,m} of supplies){
   m.count=clamp(Math.floor(bag[key]||0),0,3);
   m.visible=m.count>0
  }
 }
 seed=saved;
 return {shell,bench,rack,stock}
}
