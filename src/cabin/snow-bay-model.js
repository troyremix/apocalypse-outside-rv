// Snow bay and its one freestanding furnishing. Build at the origin before
// batching so the chair, ceiling and floor always have separate transforms.
function snowBayModel(){
 const saved=seed;
 seed=765204;
 const shell=new T.Group(),roof=new T.Group(),chair=new T.Group();
 const frame=pbrCastIron,trim=metal(0xb59864,.65,.37);
 const walnut=tex(0xb29a81,wal,.42,.0021),burl=tex(0xf2cf9c,wal,.43,.0028);
 const base=tex(0x706155,wal,.52,.0021);
 const light=litColor(0xffcb81,1.88,.038),milk=litColor(0xffdfa4,1.48,.09);
 const H=2.18;
 // Flush sliding threshold, long quarter-sawn planks, and a thin inlaid border.
 box(shell,.90,-.09,2.825,2.96,.135,2.61,frame);
 box(shell,.90,-.026,2.81,2.90,.035,2.65,base);
 for(let i=0;i<17;i++){
  const x=-.55+(i+.5)*2.90/17;
  const cut=1.96+rng()*1.65;
  for(const [a,b] of [[1.49,cut],[cut,4.15]])
   grainBox(shell,x,-.0205,(a+b)/2,2.90/17-.0027,.041,b-a-.0028,i%5===1?wood:oak,.002,2,1.73)
 }
 for(const x of [-.356,2.156])for(const dx of [0,.013])box(shell,x+dx,.0009,2.835,.004,.0014,2.258,trim);
 for(const z of [1.705,3.962])for(const dz of [0,.013])box(shell,.907,.0009,z+dz,2.521,.0014,.004,trim);
 box(shell,.1,.005,1.448,1.09,.011,.12,bronze,.004);
 for(const z of [1.413,1.448,1.483])box(shell,.1,.011,z,1.067,.003,.006,trim);
 function pane(parent,x,y,z,w,h,yaw,top=false){
  const g=group(parent,x,y,z,yaw);
  if(top)g.rotation.x=Q;
  windowPane(g,0,0,0,w+.01,h+.01,.096);
  rim(g,0,0,-.043,w+.116,h+.116,.144,.072,.065,frame);
  rim(g,0,0,.019,w+.024,h+.024,.10,.023,.021,rubber);
  rim(g,0,0,.038,w+.069,h+.069,.114,.009,.008,trim);
  rim(g,0,0,.028,w+.147,h+.147,.159,.039,.043,walnut)
 }
 // The remaining short end of the original star loft window looks outside.
 pane(shell,-.888,1.146,1.45,.598,1.792,pi);
 for(const [y,h] of [[.092,.184],[2.089,.133]])grainBox(shell,-.88,y,1.421,.772,h,.13,base,.009);
 grainBox(shell,-.88,.199,1.40,.772,.049,.165,oak,.01);
 // True opening between the two heated spaces. The interior pass-through
 // above the daybed shows the actual stove and sky, without another shader.
 for(const [x,w] of [[-.49,.12],[.722,.184],[2.188,.255]]){
  grainBox(shell,x,1.025,1.465,w,2.05,.145,walnut,.013,1);
  for(const z of [1.385,1.55])box(shell,x,1.068,z,.008,1.86,.014,trim,.003)
 }
 for(const [y,h] of [[.415,.83],[1.975,.22]]){
  grainBox(shell,1.434,y,1.46,1.283,h,.088,walnut,.008);
  if(y<1){
   for(let i=0;i<20;i++)grainBox(shell,.839+i*.0625,.422,1.515,.051,.758,.021,burl,.004,1,.72);
   grainBox(shell,1.434,.833,1.49,1.306,.057,.198,oak,.012)
  }
 }
 for(const x of [.833,2.044])grainBox(shell,x,1.365,1.498,.061,1.028,.122,burl,.009,1,.75);
 grainBox(shell,1.441,1.852,1.488,1.27,.068,.163,burl,.012);
 box(shell,1.435,1.812,1.523,1.18,.01,.012,light);
 grainBox(shell,.9,2.094,1.521,2.894,.137,.114,base,.015);
 box(shell,.1,2.02,1.517,1.023,.016,.052,milk,.006);
 const plate=group(shell,.72,1.542,1.385,pi);
 box(plate,0,0,0,.147,.225,.016,trim,.01);
 nameplate(plate,0,0,.009,.137,.209,inkMap(300,426,'#303e37','#f6d49e','07','SNOW  BAY'),.008);
 // Three low ventilated sills, a padded draught strip and bronze catches.
 for(const [x,z,yaw,w] of [[.90,4.15,pi,2.90],[-.55,2.80,Q,2.70],[2.35,2.80,-Q,2.70]]){
  const g=group(shell,x,0,z,yaw);
  pane(g,0,1.205,0,w-.292,1.637,0);
  grainBox(g,0,.161,.024,w-.076,.322,.12,base,.012);
  grainBox(g,0,.17,.089,w-.229,.19,.031,walnut,.012);
  grainBox(g,0,.328,.047,w-.112,.051,.177,oak,.01);
  box(g,0,.284,.103,w-.36,.011,.014,light);
  for(let j=0;j<8;j++)box(g,0,.121+j*.013,.107,w-.42,.005,.009,frame);
  for(const s of [-1,1]){
   const dx=s*(w*.5-.252);
   grainBox(g,dx,.361,.082,.129,.014,.071,trim,.006);
   cyl(g,dx,.376,.082,.017,.026,frame,.017,14);
   rod(g,[dx,.391,.082],[dx-s*.084,.391,.082],.010,trim)
  }
  grainBox(g,0,2.117,.041,w-.055,.139,.145,walnut,.014);
  box(g,0,2.06,.123,w-.25,.017,.009,light,.004)
 }
 for(const x of [-.495,2.295])for(const z of [1.545,4.099]){
  grainBox(shell,x,H*.5,z,.155,H,.162,base,.019,1);
  const inside=x<0?1:-1;
  const lamp=group(shell,x+inside*.077,1.356,z+(z<2?.069:-.073),inside*(z<2?.78:2.36));
  grainBox(lamp,0,0,.007,.116,.416,.041,walnut,.012,1,.59);
  cyl(lamp,0,0,.08,.039,.312,milk,.039,28);
  for(const dy of [-.157,.157]){
   cyl(lamp,0,dy,.08,.047,.047,trim,.047,24);
   rod(lamp,[0,dy,.005],[0,dy,.068],.024,bronze)
  }
  for(const a of [-1.4,0,1.4])cyl(lamp,.042*Math.sin(a),0,.08+.042*Math.cos(a),.0026,.283,trim,.0026,8)
 }
 // The roof is its own batch so the plan view never clips the skylight.
 for(const dx of [-.662,.662])pane(roof,.9+dx,H,2.805,1.205,2.39,0,true);
 for(const x of [-.477,.9,2.277]){
  grainBox(roof,x,H-.021,2.805,.136,.101,2.606,walnut,.014,2);
  box(roof,x,H-.076,2.805,.026,.011,2.31,light)
 }
 // Steam-bent runners. The circular lower edge rolls without sliding.
 const radius=1.32,leatherSeat=tex(0xd1ac8b,hide,.61,.0029);
 const piping=tex(0x8e6347,hide,.65,.0022);
 for(const s of [-1,1]){
  const x=.303*s,arc=new T.Shape();
  const edge=(z,r)=>radius-Math.sqrt(r*r-z*z);
  const ys=t=>edge(t,radius-.004);
  arc.moveTo(-.575,ys(-.575));
  for(let i=1;i<=40;i++){
   const z=-.575+i*.02875;arc.lineTo(z,ys(z))
  }
  for(let i=40;i>=0;i--){
   const z=-.575+i*.02875;arc.lineTo(z,edge(z,radius-.054))
  }
  arc.closePath();
  const runner=mesh(chair,new T.ExtrudeGeometry(arc,{depth:.036,bevelEnabled:true,bevelSegments:3,bevelSize:.004,bevelThickness:.005}),walnut,x+.018,0,0,0,-Q);
  const uv=runner.geometry.attributes.uv,p=runner.geometry.attributes.position;
  for(let i=0;i<p.count;i++)uv.setXY(i,p.getX(i)*1.26,p.getY(i)*1.26);
  tube(chair,Array.from({length:17},(_,i)=>{
   const z=-.552+i*.069;return [x+s*.0235,ys(z)+.021,z]
  }),.0021,trim,36);
  for(const z of [-.226,.236]){
   const post=group(chair,x,.054,z);
   post.rotation.x=z<0?-.093:.029;
   lathe(post,0,0,0,[[.018,0],[.021,.014],[.021,.035],[.017,.068],[.024,.215],[.029,.256],[.025,.275],[.023,.332],[.019,.391],[.019,.57],[.023,.59],[.021,.623]],burl,20);
   for(const y of [.05,.224,.389,.57])cyl(post,0,y,0,.024,.009,trim,.024,16)
  }
  // Curved crest and rounded arm with a leather elbow pad.
  tube(chair,[[x,.309,.298],[x,.324,-.074],[x,.372,-.253],[x,.618,-.341],[x,.987,-.432],[x,1.13,-.421]],.026,walnut,32);
  const arm=group(chair,x,.659,.014);arm.rotation.x=.048;
  grainBox(arm,0,0,0,.094,.052,.722,burl,.025,2,.8,4);
  grainBox(arm,0,.033,-.015,.085,.038,.486,leatherSeat,.019,2,.38,4);
  roundSeam(arm,0,.039,-.015,.083,.477,.031,piping,.0021,-Q);
  for(const z of [-.289,.282])cyl(arm,0,.027,z,.012,.004,trim,.012,20);
  for(const z of [-.18,-.071,.038,.147])rod(chair,[x,.337,z],[x,.654,z-.035],.013,walnut);
  for(const z of [-.253,.246]){
   cyl(chair,x+s*.024,.356,z,.015,.01,trim,.015,18,0,Q)
  }
 }
 for(const z of [-.204,.203])rod(chair,[-.305,.17,z],[.305,.17,z],.017,walnut);
 grainBox(chair,0,.348,.012,.646,.069,.611,walnut,.029,2,.79,4);
 grainBox(chair,0,.429,.034,.572,.131,.589,leatherSeat,.061,2,.61,6);
 for(const y of [.399,.452])roundSeam(chair,0,y,.034,.568,.581,.061,piping,.0031,-Q);
 const back=group(chair,0,.773,-.333);back.rotation.x=-.252;
 grainBox(back,0,.343,0,.664,.102,.061,burl,.029,0,.8,4);
 grainBox(back,0,-.295,0,.623,.08,.043,walnut,.019);
 for(let i=-3;i<=3;i++)grainBox(back,i*.076,0,-.017,.042,.639,.032,walnut,.013,1,.75,2);
 grainBox(back,0,.016,.026,.576,.637,.054,piping,.024,1,.6,4);
 pillow(back,0,.021,.082,.582,.637,.145,leatherSeat,0,0,true);
 pillow(chair,-.028,.599,-.107,.422,.242,.149,plaid,-.232,.063);
 // A small folded wool wrap hangs over the near arm. Sample the same
 // twill as the passenger blanket without touching its style or heat timer.
 const wool=new T.MeshStandardMaterial({map:lapThrow.weave(2),roughness:.98,vertexColors:true,
  normalMap:microSurface.get(lin).normalMap,normalScale:new T.Vector2(.44,.44),side:T.DoubleSide});
 const cloth=new T.PlaneGeometry(1,1,56,64),{position:p,uv}=cloth.attributes;
 const tone=new Float32Array(p.count*3);
 const path=new T.CatmullRomCurve3([
  V(-.218,.487,0),V(-.235,.539,0),V(-.245,.646,0),V(-.255,.704,0),V(-.281,.729,0),
  V(-.331,.731,0),V(-.357,.705,0),V(-.367,.609,0),V(-.371,.484,0),V(-.38,.338,0)
 ]);
 function wrap(u,t){
  const a=path.getPointAt(t),normal=path.getTangentAt(t);
  const roll=.009*Math.sin(16*u+3*t)+.005*Math.cos(37*u-2*t)+.005*Math.sin(28*u+4*t);
  const h=.004+roll*(.27+.69*Math.abs(normal.y));
  a.x+=normal.y*h;a.y-=normal.x*h;
  a.y-=.048*(-.042+.302*(u-.5))+.018*t*t*(u-.45)+.006*Math.cos(12*u+3*t)*t*t;
  a.z=-.042+.302*(u-.5)+.008*Math.cos(8*t)+.012*(u-.5)*Math.cos(5*t);
  // Project inward folds off the padded rail in its tilted cross-section.
  // The 4 mm margin also protects the straight edges between mesh samples.
  const x=a.x+.303,y=(a.y-.659)*Math.cos(.048)+(a.z-.014)*Math.sin(.048);
  const dx=x-clamp(x,-.029,.029),dy=y-clamp(y,-.009,.036);
  const d=Math.hypot(dx,dy);
  if(d<.022&&d>0){
   a.x+=dx*(.022/d-1);a.y+=dy*(.022/d-1)/Math.cos(.048)
  }
  return a.toArray()
 }
 for(let i=0;i<p.count;i++){
  const u=uv.getX(i),t=1-uv.getY(i);
  p.setXYZ(i,...wrap(u,t));
  const shade=(.63+.44*T.MathUtils.smoothstep(t,0,.36))*(.96+.067*Math.sin(16*u+3*t));
  tone.fill(shade,3*i,3*i+3)
 }
 cloth.setAttribute('color',new T.BufferAttribute(tone,3));cloth.computeVertexNormals();
 const fringe=new T.Group();
 for(const u of [0,1])tube(fringe,Array.from({length:49},(_,i)=>wrap(u,i/48)),.0024,taupe,48);
 for(let j=0;j<31;j++){
  const [x,y,z]=wrap((j+.5)/31,1),drop=.029+.017*rng();
  tube(fringe,[[x,y,z],[x-.002,y-.012,z],[x-.005*rng(),y-drop,z+.005*Math.sin(j)]],.00155,taupe,4)
 }
 batch(chair);batch(shell);batch(roof);
 const blanket=makeRockerThrow(chair,cloth,wool,fringe);
 // A soft occlusion footprint keeps the runner contacts legible in fast mode.
 const ao=canvasMap(256,256,c=>{
  const shadow=c.createRadialGradient(128,128,0,128,128,128);
  shadow.addColorStop(0,'#0d0907a8');shadow.addColorStop(.56,'#120c096c');shadow.addColorStop(1,'#130d0b00');
  c.fillStyle=shadow;c.fillRect(0,0,256,256)
 });
 const foot=new T.Group(),shade=basic(0xffffff,{map:ao,transparent:true,depthWrite:false});
 surface(foot,0,.0025,0,1.043,1.198,shade,0,-Q);
 for(const s of [-1,1])surface(foot,.303*s,.0028,0,.109,.502,shade,0,-Q);
 seed=saved;
 return {shell,chair,roof,foot,radius,blanket}
}
