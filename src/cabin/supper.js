// The same place setting alternates between a book and the latest freshly cooked meal.
// Keep the book out of batch(A) so that hiding it also removes its directional shadow.
const supperHit=(()=>{
 decor.attach(spread);
 const x=-.278,z=-1.167,board=group(decor),meals={},dishHeight={stew:.119,bun:.104,salad:.124,pie:.094};
 const tray=group(board,x+.023,top,z,-.018);
 let seed=51762;
 const next=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const cream=mat(0xf3e7cf,{roughness:.41}),brown=mat(0x634538,{roughness:.51}),
  steel=metal(0xd1c6ae,.82,.22),trim=metal(0xcbab71,.71,.32);
 // Carved tray with a raised quarter-round lip, stitched napkin and a hammered spoon.
 grainBox(tray,0,.007,0,.381,.014,.301,wood,.007,0,.58,3);
 const lip=rim(tray,0,.016,0,.381,.301,.017,.008,.01,oak);
 lip.rotation.x=-Q;
 const bead=rim(tray,0,.0261,0,.375,.295,.014,.0016,.0007,trim);
 bead.rotation.x=-Q;
 for(const s of [-1,1]){
  const y=.024,p=s*.19;
  tube(tray,[[p,y,-.053],[p+.007*s,y+.006,-.036],[p+.007*s,y+.006,.036],[p,y,.053]],.0021,trim,19)
 }
 const linen=group(tray,.14,.0142,0,.026);
 for(let f=0;f<3;f++)grainBox(linen,.0008*f,.0016+f*.0036,-.001*f,.071,.0036,.224,taupe,.0016,1,.168,2);
 for(const s of [-1,1]){
  for(let i=0;i<2;i++)box(linen,s*(.028+.0031*i),.0109,-.002,.0012,.00025,.221,ivory);
  for(let j=0;j<24;j++)cyl(linen,(j-11.5)*.0028,.002,s*.113,.00041,.007+next()*.008,0xc5b399,.00041,4,Q)
 }
 const spoon=group(linen,.001,.011,-.047,-.096);
 const dip=lathe(spoon,0,.001,0,[[0,.001],[.007,.0014],[.014,.0036],[.018,.0068],[.02,.011],[.0194,.0117],[.017,.0074],[.012,.004],[.006,.0026],[0,.0024]],steel,38);
 dip.scale.z=1.48;
 tube(spoon,[[0,.011,.026],[0,.016,.047],[0,.011,.085],[0,.009,.129]],.0027,steel,28);
 box(spoon,0,.009,.115,.013,.006,.081,dark,.0027,3).rotation.x=.018;
 for(const w of [.084,.14])cyl(spoon,0,.0126,w,.0016,.0017,trim,.0016,12);
 const restP=spoon.getWorldPosition(V()),restQ=spoon.getWorldQuaternion(new T.Quaternion());
 spoon.removeFromParent();spoon.position.set(0,0,0);spoon.quaternion.identity();
 batch(spoon);decor.add(spoon);batch(board);
 const stipple=canvasMap(256,256,(ctx,w,h)=>{
  const data=ctx.createImageData(w,h);
  for(let i=0;i<w*h;i++){
   let v=221+next()*33;
   if(next()<.064)v*=.59+next()*.28;
   data.data.set([v,v,v,255],i*4)
  }
  ctx.putImageData(data,0,0)
 });
 stipple.wrapS=stipple.wrapT=T.RepeatWrapping;
 const ingredient=(color,roughness=.56,bump=.00013)=>new T.MeshStandardMaterial({color,roughness,map:stipple,bumpMap:stipple,bumpScale:bump});
 const glaze=ingredient(0xefe6d5,.37,.000037),edge=ingredient(0x38514d,.41,.00003),
  baked=ingredient(0xd2934e,.64,.00027),crumb=ingredient(0xf0bd77,.76,.00023),burnt=ingredient(0x925021,.63,.00024),
  butter=mat(0xffdd85,{roughness:.38}),pea=ingredient(0x749342,.36),herb=ingredient(0x405e27,.48),carrot=ingredient(0xe47b37,.56),
  root=ingredient(0xe6ca8f,.52),poultry=ingredient(0x984f27,.61),onion=ingredient(0x923f58,.37),
  leaves=[0x43662d,0x96ad43,0x647f36,0xa5b859,0x345d32].map(k=>ingredient(k,.48,.00018));
 for(const a of leaves)a.side=T.DoubleSide;
 // The spoon pushes the broth twice, on entry and on lifting the scoop.
 // The batched positions are in desk coordinates, even in the upstairs copy.
 const broth={value:new T.Vector2(-1,0)};
 function waterline(shader){
  shader.uniforms.broth=broth;
  shader.vertexShader='varying vec2 inBowl;\n'+shader.vertexShader.replace('#include <begin_vertex>',
   '#include <begin_vertex>\ninBowl=position.xz-vec2('+x+','+z+');');
  shader.fragmentShader=`
   varying vec2 inBowl;
   uniform vec2 broth;
   vec2 swell(vec2 delta,float age){
    float r=length(delta);
    float travel=r-.24*age;
    float band=(1.-smoothstep(.008,.055,abs(travel)))*smoothstep(0.,.064,age)*(1.-smoothstep(.19,.69,age));
    return delta/max(.005,r)*cos(246.*travel)*band;
   }
  `+shader.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   if(broth.x>0.){
    vec2 slope=.186*swell(inBowl-vec2(-.042,.012),broth.x)+.132*swell(inBowl-vec2(.007,.012),broth.x-.157);
    slope*=1.-smoothstep(.096,.112,length(inBowl));
    normal=normalize(normal-mat3(viewMatrix)*vec3(slope.x,0.,slope.y));
   }
  `).replace('#include <opaque_fragment>',`
   // The rim shadows the low sky. Narrow wave crests catch the actual window.
   vec3 eyeSoup=normalize(vViewPosition);
   vec3 raySoup=inverseTransformDirection(reflect(-eyeSoup,normal),viewMatrix);
   if(broth.y>0. && raySoup.z<-.05 && raySoup.y>.05){
    vec3 pSoup=cameraPosition-inverseTransformDirection(vViewPosition,viewMatrix);
    vec2 hit=pSoup.xy+raySoup.xy*((-1.791-pSoup.z)/raySoup.z);
    vec2 pane=1.-smoothstep(vec2(1.96,.612),vec2(2.08,.699),abs(hit-vec2(.52,1.518)));
    float lip=1.-smoothstep(.103,.113,length(inBowl+raySoup.xz*(.009/raySoup.y)));
    float gloss=.017+.72*pow(1.-clamp(dot(eyeSoup,normal),0.,1.),5.);
    outgoingLight+=vec3(.71,.835,.961)*broth.y*pane.x*pane.y*lip*gloss;
   }
   #include <opaque_fragment>
  `)
 }
 function vessel(kind,depth){
  const base=group(decor);meals[kind]=base;
  const o=group(base,x,top+.014,z);
  // Foot ring, glazed interior, banded rim and unglazed base.
  const bowl=depth>.05;
  const profile=bowl?
    [[0,.001],[.057,.001],[.06,.006],[.073,.01],[.092,.023],[.11,.051],[.119,depth-.004],[.12,depth],[.118,depth+.001],[.116,depth],[.107,.052],[.087,.027],[.069,.015],[0,.012]]:
    [[0,.001],[.079,.001],[.082,.004],[.101,.008],[.118,.016],[.125,depth-.003],[.125,depth],[.121,depth+.001],[.1,.012],[.081,.008],[0,.008]];
  const radius=bowl?.12:.125;
  lathe(o,0,0,0,profile,glaze,72);
  ring(o,0,depth,0,radius-.0011,.00155,edge,Q,0,tau,72);
  ring(o,0,depth-.006,0,radius-.003,.00081,brown,Q,0,tau,72);
  ring(o,0,.002,0,bowl?.058:.078,.002,edge,Q,0,tau,60);
  return o
 }
 function leaf(g,X,Y,Z,w,d,angle,rise,m,curled=false){
  const geom=new T.PlaneGeometry(1,1,curled?12:5,curled?18:8),p=geom.attributes.position,uv=geom.attributes.uv;
  const a=next()*pi;
  for(let i=0;i<p.count;i++){
   const u=uv.getX(i)*2-1,v=uv.getY(i),e=Math.sin(v*pi);
   const bend=curled?Math.sin(v*19+u*2+a)*.12+Math.cos(u*12+v*18)*.064:.015*Math.cos(v*9.+u*3+a);
   p.setXYZ(i,w*u*.5*Math.pow(Math.max(.001,e),.51)*(1+bend),rise*v+w*(.13*Math.abs(u)+.14*e+bend),d*(v-.5)+w*bend*.23)
  }
  geom.computeVertexNormals();
  mesh(g,geom,m,X,Y,Z,0,angle)
 }
 function sprig(g,X,Y,Z,angle,size){
  const a=group(g,X,Y,Z,angle);a.scale.setScalar(size);
  rod(a,[0,0,-.025],[0,.003,.026],.00094,pea,6);
  for(let j=-2;j<=2;j++)for(const s of [-1,1]){
   leaf(a,s*.006,.001,j*.008,.0085,.016,.897*s,.0025,j%2===0?herb:leaves[2])
  }
 }
 function scatter(g,r,y,n){
  for(let j=0;j<n;j++){
   const a=next()*tau,b=Math.sqrt(next())*r;
   ball(g,Math.cos(a)*b,y,Math.sin(a)*b,.001+next()*.0013,.00073,.00165,j%3?herb:brown,7).rotation.y=next()*pi
  }
 }
 function rumple(o,amplitude){
  const p=o.geometry.attributes.position;
  for(let i=0;i<p.count;i++){
   const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
   const a=Math.cos(x*373+y*296+z*391)*amplitude,b=Math.cos(z*317-y*593)*amplitude;
   p.setXYZ(i,x+a,y+b,z-a*.43)
  }
  o.geometry.computeVertexNormals()
 }
 {
  const o=vessel('stew',.078),sauce=ingredient(0xb75523,.261,.000091),creamLine=ingredient(0xffdb9d,.29);
  sauce.onBeforeCompile=waterline;
  const y=.0703;
  cyl(o,0,y-.003,0,.107,.006,sauce,.112,72);
  ring(o,0,y,0,.111,.0012,0xc66d33,Q);
  // A loop of cream, a handful of carrot, braised meat and tiny beads of oil.
  const ribbon=[];
  for(let i=0;i<51;i++){
   const angle=i*.246,r=.021+.00125*i;
   ribbon.push([Math.cos(angle)*r,y-.00042,Math.sin(angle)*r*.88])
  }
  tube(o,ribbon,.00162,creamLine,78);
  for(let j=0;j<27;j++){
   const a=2.4*j,d=.023+.069*Math.sqrt(j/28),X=Math.sin(a)*d,Z=Math.cos(a)*d;
   let cut;
   if(j%4===0)cut=cyl(o,X,y-.004,Z,.0115,.013,carrot,.013,19);
   else if(j%4===1)cut=box(o,X,y-.004,Z,.022,.018,.019,root,.005,3);
   else if(j%4===2)cut=box(o,X,y-.005,Z,.028,.023,.023,poultry,.008,4);
   else {
    cut=ball(o,X,y+.0008,Z,.006,.0056,.006,pea,12);
    ring(o,X,y+.00014,Z,.0066,.00072,sauce,Q,0,tau,18)
   }
   if(j%4!==3)rumple(cut,j%4===2?.00133:.00057);
   cut.rotation.set(next()*.61,next()*tau,next()*.47)
  }
  for(let i=0;i<38;i++){
   const a=next()*tau,d=.108*Math.sqrt(next()),r=.001+.0038*next();
   ball(o,Math.cos(a)*d,y+.00005,Math.sin(a)*d,r,.00033,r,0xd89939,9)
  }
  scatter(o,.101,y+.00031,94);
  for(let j=0;j<20;j++){
   const t=next()*tau,r=.088*Math.sqrt(next());
   leaf(o,Math.cos(t)*r,y+.00013,Math.sin(t)*r,.0032,.0088,j*.46,.00025,leaves[j%3]);
  }
  sprig(o,0,y+.004,.004,.81,1.49);sprig(o,-.013,y+.004,-.007,-.84,1.137);
 }
 {
  const o=vessel('bun',.021);
  const seeds=ingredient(0xf3d69d);
  // Individually scored dinner rolls. Bias the crown upward, flatten the base,
  // and push each proofed seam down into the warm brown crust.
  function roll(X,Z,rotation,scale){
   const g=group(o,X,.009,Z,rotation);g.scale.setScalar(scale);
   const shape=new T.SphereGeometry(1,66,41),p=shape.attributes.position;
   for(let i=0;i<p.count;i++){
    let u=p.getX(i),v=p.getY(i),w=p.getZ(i),cut=0;
    for(const c of [-.442,0,.442])cut+=Math.exp(-Math.pow((u-c-w*.126)*11,2));
    const ridge=.0014*Math.sin(u*17+w*8)*Math.cos(v*15+w*4);
    p.setXYZ(i,u*.082+ridge,.022+Math.max(-.021,v*(v<0?.037:.042)-cut*.008*Math.max(v,0))+ridge,w*.043+ridge)
   }
   shape.computeVertexNormals();mesh(g,shape,baked,0,0,0);
   for(const c of [-.442,0,.442]){
    const ridge=[];
    for(let k=0;k<=18;k++){
     let w=(k/18-.5)*1.22,u=c+w*.126,v=Math.sqrt(Math.max(.01,1-u*u-w*w));
     ridge.push([u*.082,.022+v*.034,w*.043])
    }
    tube(g,ridge,.0037,crumb,22)
   }
   for(let k=0;k<34;k++){
    const u=(next()-.5)*1.72,w=(next()-.5)*1.43,v=Math.sqrt(Math.max(0,1-u*u-w*w));
    if(v<.44)continue;
    ball(g,u*.082,.022+v*.042,w*.043,.00124,.0012,.0032,seeds,8).rotation.set(w,next()*pi,-u*.41)
   }
  }
  roll(.002,-.039,.148,1.024);roll(-.033,.039,-.28,.879);
  ball(o,-.025,.0602,.036,.021,.0026,.015,butter,16);
  box(o,-.024,.064,.035,.036,.011,.025,butter,.004,3).rotation.y=-.39;
  for(let j=0;j<19;j++)ball(o,-.025+next()*.09,.0106,.079+.014*next(),.0014,.0011,.0016,j%3?crumb:burnt,7);
  const dish=group(o,.067,.009,.042);
  lathe(dish,0,0,0,[[0,0],[.025,.002],[.027,.024],[.024,.024],[.022,.006],[0,.005]],edge,32);
  cyl(dish,0,.019,0,.024,.006,ingredient(0x9f4327,.17),.024,32);
  for(let i=0;i<6;i++)ball(dish,.011*Math.sin(i),.022,.01*Math.cos(i),.005,.004,.006,i%2?0xaf3830:0x6a2626,10);
  sprig(o,.074,.014,-.006,.15,.78)
 }

 {
  const o=vessel('salad',.078),tomato=ingredient(0xb53223,.31),ripe=ingredient(0xe05935,.39),
    paleGreen=ingredient(0xc4ce82,.41),darkGreen=ingredient(0x4f702e);
  ball(o,0,.044,0,.093,.022,.094,herb,30);
  for(let i=0;i<34;i++){
   const t=i*2.4;
   leaf(o,.082*Math.sin(t),.047+.008*next(),.082*Math.cos(t),.042,.058,t+.3*next(),.024+.012*next(),leaves[i%4],true);
  }
  for(let band=0;band<3;band++)for(let j=0;j<22;j++){
   const a=j*2.4+band,rad=next()*.024+.012+.0265*band;
   const X=rad*Math.sin(a),Z=rad*Math.cos(a),Y=.071+next()*.011-.003*band;
   leaf(o,X,Y,Z,.029+.019*next(),.052+.022*next(),a+next()*.92,.011+.026*next(),leaves[j%5],true)
  }
  for(let j=0;j<8;j++){
   const angle=2.4*j+.34,r=.052+.028*Math.sin(j*.95);
   const X=Math.cos(angle)*r,Z=Math.sin(angle)*r;
   const piece=group(o,X,.101+next()*.004,Z,angle);
   piece.rotation.z=.37*next();piece.rotation.x=.2+next()*.48;
   if(j%3===0){
    cyl(piece,0,0,0,.021,.009,darkGreen,.021,23);
    cyl(piece,0,.0048,0,.019,.001,paleGreen,.019,23);
    for(let k=0;k<7;k++)ball(piece,Math.cos(k)*.009,.0055,Math.sin(k)*.009,.0016,.00066,.004,cream,6).rotation.y=-k;
   }else{
    ball(piece,0,0,0,.0175,.013,.017,tomato,17);
    cyl(piece,0,.008,0,.0137,.0075,tomato,.014,22);
    cyl(piece,0,.012,0,.0125,.001,ripe,.0125,20);
    for(let k=0;k<5;k++)ball(piece,.008*Math.sin(k*1.27),.0125,.008*Math.cos(k*1.27),.00156,.00069,.0023,root,7)
   }
  }
  for(let j=0;j<13;j++){
   const a=j*2.4+.84,d=.027+next()*.064,X=Math.cos(a)*d,Z=Math.sin(a)*d;
   if(j%3===0)ring(o,X,.107,Z,.021,.0023,onion,Q+.136,0,pi*1.46,20).rotation.z=a;
   else box(o,X,.102,Z,.013,.012,.015,j%2?cream:crumb,.0022).rotation.set(.33,next()*pi,.19)
  }
  sprig(o,-.014,.105,.024,-.31,1.036)
 }
 {
  const o=vessel('pie',.021);
  const r=.091;
  const crust=lathe(o,0,0,0,[[0,.008],[.079,.009],[.083,.013],[.093,.045],[.094,.053],[.09,.057],[.082,.051],[.079,.024],[0,.024]],baked,240);
  const p=crust.geometry.attributes.position;
  for(let j=0;j<p.count;j++){
   let x=p.getX(j),y=p.getY(j),z=p.getZ(j),k=Math.sin(Math.atan2(x,z)*33);
   p.setXYZ(j,x*(1+.025*k),y+.0014*k,z*(1+.025*k))
  }
  crust.geometry.computeVertexNormals();
  ring(o,0,.046,0,.089,.0025,burnt,Q,0,tau,87);
  cyl(o,0,.038,0,.081,.018,root,.084,54);
  for(let k=0;k<48;k++){
   const angle=2.4*k,d=.076*Math.sqrt(k/48),X=d*Math.cos(angle),Z=d*Math.sin(angle);
   if(k%4===0)box(o,X,.048,Z,.014,.013,.011,carrot,.0034).rotation.y=angle;
   else if(k%4===1)box(o,X,.046,Z,.014,.012,.011,cream,.0031).rotation.set(.1,angle,.414);
   else ball(o,X,.049,Z,.006,.006,.006,k%4===2?pea:herb,9)
  }
  const top=group(o,0,0,0,-.19);
  for(const side of [0,1])for(let row=-2;row<=2;row++){
   const strip=group(top,0,0,0,side*Q);
   const at=.029*row,L=Math.sqrt(r*r-at*at);
   const geo=new T.PlaneGeometry(.015,L*2,7,42),uv=geo.attributes.uv,p=geo.attributes.position;
   for(let j=0;j<p.count;j++){
    const x=uv.getX(j)-.5,z=(uv.getY(j)*2-1)*L;
    const y=.056+.005*(1.-Math.pow(z/r,2)-Math.pow(at/r,2))+.003*Math.cos(z/.029*pi+pi*(row+side));
    p.setXYZ(j,at+x*.015,y-x*x*.017,z)
   }
   geo.computeVertexNormals();crumb.side=T.DoubleSide;mesh(strip,geo,crumb,0,0,0)
  }
  for(let j=0;j<33;j++){
   const a=j*tau/33;
   ball(o,r*Math.sin(a),.054,r*Math.cos(a),.0112,.0062,.0074,j%3===2?crumb:baked,12).rotation.y=a+.31
  }
  sprig(o,.008,.065,.006,.45,.801);sprig(o,-.007,.066,.006,-1.24,.68);
  scatter(o,.077,.059,15)
 }
 for(const one of Object.values(meals))batch(one);
 const heat=group(vfx,x,top,z);
 const steam=Array.from({length:18},(_,i)=>{
  const object=new T.Sprite(new T.SpriteMaterial({map:steamTex,transparent:true,depthWrite:false,color:0xfff5dd}));
  object.renderOrder=4;heat.add(object);return object
 });
 const trayBounds=new T.Box3(V(x-.178,top,z-.15),V(x+.218,top+.042,z+.15));
 const bowlBounds=new T.Box3(V(x-.121,top+.013,z-.121),V(x+.121,top+.12,z+.121));
 let last,upstairs=false;
 const offset=V(),desk=V(x,top,z),localRay=new T.Ray();
 // The meal is already paid for when the gesture starts. The last
 // plate stays on the table through the scoop, with no second hit target.
 let tasting=null,grip,lastBite;
 const mouth=V(),shoulder=V(),wrist=V(),axis=V(0,0,1);
 const bites={};
 for(const kind of Object.keys(meals)){
  const g=group(spoon,0,.008,0);bites[kind]=g;g.visible=false;
  if(kind==='stew'){
   ball(g,0,-.001,0,.016,.003,.023,ingredient(0xbf642f,.28));
   cyl(g,.006,.003,.002,.006,.005,carrot);ball(g,-.005,.004,.007,.004,.004,.004,pea)
  }else if(kind==='salad'){
   leaf(g,-.002,.003,0,.022,.034,.16,.007,herb,true);
   ball(g,.006,.008,-.003,.007,.006,.007,ingredient(0xb73320))
  }else{
   box(g,0,.008,0,.022,.018,.026,crumb,.004,3);
   box(g,0,.018,0,.023,.005,.027,baked,.002,3);
   if(kind==='pie')ball(g,-.008,.012,.011,.004,.004,.005,pea)
  }
 }
 function prepare(list){
  if(!grip){
   grip=cupGrip.utensil();grip.hand.visible=grip.sleeve.visible=false;
   spoon.add(grip.hand);decor.add(grip.sleeve)
  }
  for(const part of [grip.hand,grip.sleeve,...Object.values(bites)]){
   part.traverse(node=>{if(node.isMesh)list.children.push(node)})
  }
 }
 function aim(kind){
  if(!winterSeat.dining&&player!=='desk')return;
  lastBite={owner:S,until:cabinNow()+380};
  if($('steady').checked||!board.visible||living.busy||!grip)return;
  tasting={owner:S,kind,start:cabinNow(),up:winterSeat.dining,sounded:false,scooped:false};
  document.body.classList.add('tasting');return true
 }
 function poseBite(){
  const t=tasting?(cabinNow()-tasting.start)/1900:1;
  if(t>=1||terminal||S.travel||inMotion||tasting.owner!==S||tasting.up!==upstairs||S.dish||living.busy){
   if(tasting){
    document.body.classList.remove('tasting');broth.value.x=-1;
    bites[tasting.kind].visible=false;tasting=null;grip.hand.visible=grip.sleeve.visible=false
   }
   spoon.visible=!!S.dish;spoon.position.copy(restP).add(offset);spoon.quaternion.copy(restQ);
   return
  }
  const {kind}=tasting,f=(a,b)=>T.MathUtils.smootherstep(t,a,b);
  const reach=1-f(0,.136)+f(.879,1),lift=f(.118,.275)-f(.296,.436)+f(.448,.58)-f(.76,.903);
  const dip=f(.17,.38)-f(.746,.91),taste=f(.473,.671)-f(.7,.858);
  const depth=({stew:.075,salad:.107,bun:.089,pie:.068})[kind];
  spoon.position.copy(restP).add(offset);
  spoon.position.x-=(.204-.062*f(.37,.52))*dip;
  spoon.position.z+=.059*dip;
  spoon.position.y+=.021*f(.11,.18)*(1-f(.85,.91))+.123*lift+(depth-.048)*dip;
  // Clear the lip on the way back and lower the last centimetre of the
  // lift on a tall screen so the spoon really leaves the field of view.
  spoon.position.y+=.016*(f(.8,.838)-f(.865,.90));
  cam.localToWorld(mouth.set(.007,cam.aspect<.67?-.129:-.116,-.091));
  spoon.position.lerp(mouth,taste);
  spoon.rotation.set(-.49*dip+.19*taste,-.088+.785*dip,-.28*(f(.292,.38)-f(.397,.509)),'YXZ');
  spoon.visible=true;
  bites[kind].visible=t>.405&&t<.67;
  if(kind==='stew'){
   broth.value.x=(t-.396)*1.9;
   if(t>.396&&t<.54&&!tasting.scooped){tasting.scooped=true;cue('brothDip')}
  }
  if(t>.65&&!tasting.sounded){tasting.sounded=true;cue('bite',kind)}
  const {hand,sleeve}=grip;
  // Turn the palm edgewise around the grip until the handle is off the tray.
  hand.rotation.z=1.36*(1-f(.144,.225)+f(.805,.875));
  hand.position.set(.143*reach,.01+.096*reach,.096+.195*reach);
  hand.visible=sleeve.visible=true;
  grip.hand.localToWorld(wrist.set(.017,-.007,.078));
  cam.localToWorld(shoulder.set(.28,-.291,.053));
  sleeve.position.copy(wrist);sleeve.quaternion.setFromUnitVectors(axis,shoulder.sub(wrist).normalize());
  return kind
 }
 function serve(time,dining=false){
  if(upstairs!==dining){
   upstairs=dining;
   offset.copy(dining?winterSeat.serving:desk).sub(desk);
   board.position.copy(offset);heat.position.copy(desk).add(offset);
   for(const obj of Object.values(meals))obj.position.copy(offset);
   spread.visible=dining||!S.dish;
   renderer.shadowMap.needsUpdate=true
  }
  const dish=poseBite()||(Object.hasOwn(meals,S.dish)?S.dish:'');
  if(last!==dish){
   last=dish;board.visible=!!dish;spread.visible=dining||!dish;
   for(const [name,o] of Object.entries(meals))o.visible=name===dish;
   heat.visible=!!dish&&dish!=='salad';
   bowlBounds.max.y=top+(dishHeight[dish]||.1);
   renderer.shadowMap.needsUpdate=true
  }
  if(!heat.visible)return;
  const volume=dish==='stew'?1:dish==='pie'?.72:.51;
  for(let i=0;i<steam.length;i++){
   const blob=steam[i],a=(time*.412+i/steam.length)%1,s=Math.sin(a*8.-time*1.9+i%3);
   blob.position.set((i%3-1)*.036+s*a*.032,.074+a*.238,.016*Math.cos(i*4.-time*.75));
   blob.scale.set(.029+.062*a,.052+.091*a,1);
   blob.material.opacity=(dining?.181:.095)*volume*Math.sin(a*pi)
  }
 }
 // A saved bowl may already be on the table during initial assembly.
 // Read the sky light only after the lighting module has loaded.
 serve(0);
 animators.push(t=>{
  serve(t,winterSeat.dining);
  if(last==='stew')broth.value.y=upstairs?0:(skyGlow.intensity*(1-.39*wet)+skyFlash()*.61)*(1-stormShutters.coverage)
 });
 const cursor=V();
 function test(ray){
  if(!board.visible||tasting)return Infinity;
  if(upstairs){localRay.copy(ray);localRay.origin.sub(offset);ray=localRay}
  let best=Infinity;
  if(ray.intersectBox(trayBounds,cursor))best=ray.origin.distanceTo(cursor);
  if(ray.intersectBox(bowlBounds,cursor))best=Math.min(best,ray.origin.distanceTo(cursor));
  return best
 }
 // Reuse the actual finished dishes in the galley view.
 test.prepare=prepare;
 test.bite=aim;
 test.tasting=()=>!!tasting;
 test.repeat=()=>!S.dish&&lastBite?.owner===S&&cabinNow()<lastBite.until;
 test.sample=id=>{
  const body=meals[id].clone(true);
  body.position.set(-x,-top-.014,-z);body.visible=true;return body
 };
 return test
})();
