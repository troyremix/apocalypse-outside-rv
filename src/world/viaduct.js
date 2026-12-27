// The severed link behind the post office. World coordinates give the deck
// parallax against the distant skyline as the player walks along the window.
// Collapse the static survey, down to the hanging rods, into one draw.
{
 const works=new T.Group();
 // Vertex attributes preserve a local pivot after the meshes are baked.
 // No extra draw per piece, and the light lenses move with their bracket.
 const hinges=new Map(),netLights=new Map(),banks=new Set();
 function snowbank(root,x,y,z,w,d,h){
  const geo=new T.PlaneGeometry(w,d,44,10).rotateX(-Q),a=geo.attributes.position;
  for(let i=0;i<a.count;i++){
   const u=a.getX(i),v=a.getZ(i),edge=(1-(2*u/w)**8)*(1-(2*v/d)**4);
   a.setY(i,Math.max(0,edge)*h*(.88+.16*Math.cos(u*2+v)+.112*Math.sin(u*4-v*2.91)+.05*Math.sin(u*11+v*3)))
  }
  geo.computeVertexNormals();
  const b=mesh(root,geo,0xc7d0d4,x,y,z);banks.add(b)
 }
 let state=77419;
 const dice=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
 const concrete=0x717775,beam=0x414746,corroded=0x635144,steelwork=0x41494a,
       rub=0x202527,windowTint=0x233035,tarnish=0x796d55;
 // Two decks have slid off their bearings. Terraced core, crumbled asphalt
 // edges and randomly pulled lengths of exposed reinforcement at the cut.
 function approach(side,x,y,z,tilt){
  // Both approaches recede behind the station and the post office annex.
  const span=group(works,x,y,z,side<0?-.29:.184);
  span.rotation.order='YXZ';span.rotation.z=tilt;
  const block=(u,v,w,a,b,c,m,r)=>box(span,side*u,v,w,a,b,c,m,r);
  block(14.8,-.221,0,28.74,.43,6.9,concrete);
  block(14.96,-.006,0,28.92,.083,6.89,beam);
  for(const off of [-2.75,-1.49,0,1.49,2.75]){
   const start=dice()*.55;
   block(14.53+start,-.85,off,28.9,.88,.32,beam);
   block(14.53+start,-1.22,off,28.93,.16,.67,steelwork);
   if(dice()<.57)block(-.28,-1.37,off,1.41,.14,.32,corroded).rotation.z=side*.43
  }
  for(let i=0;i<23;i++){
   const t=-3.3+i*.3,u=dice()*.72;
   block(u,-.235,t,1.24,.28+dice()*.19,.32,concrete).rotation.z=.37*(dice()-.5);
   if(i%2===0)tube(span,[[side*u,-.176,t],[side*(u-.91),-.26,t+.06],
    [side*(u-1.45),-.46-dice()*.66,t-.06],[side*(u-1.54-dice()),-1.1-dice()*1.24,t+.18]],.027,corroded,7)
  }
  for(const edge of [-3.33,3.33]){
   for(let j=0;j<12;j++){
    const at=1.69+j*2.41;
    if(j!==1||side===1)block(at,.186,edge,2.38,.31,.26,concrete);
    if(j===0&&side<0)continue;
    block(at,.495,edge,.086,.93,.089,steelwork);
    if(j>0||side>0)block(at+.088,.88,edge,2.45,.106,.096,steelwork)
   }
   tube(span,[[side*1.23,.89,edge],[0,.75,edge+.11],[-side*1.15,.23,edge+.27],[-side*1.54,-.18,edge+.23]],.048,steelwork,9)
  }
  for(const at of [5.94,20.85]){
   // Piers stay vertical under the displaced girder.
   const pier=group(span,side*at,-1.36,0);pier.rotation.z=-tilt;
   box(pier,0,-.47,0,1.41,.92,7.41,concrete,.065);
   for(const dz of [-1.95,1.95]){
    box(pier,0,-8.6,dz,1.24,15.66,1.48,concrete,.058);
    box(pier,0,-1.52,dz,1.31,1.3,1.51,beam,.08);
    rod(pier,[0,-.77,dz*1.78],[0,-2.81,dz],.293,concrete,6)
   }
  }
  return span
 }
 const west=approach(-1,-3.3,-1.54,-30.7,-.177);
 const east=approach(1,3.08,.12,-32,.071);
 // The last shuttle rests at an angle across the eastbound lane. Its glazing
 // is missing in two bays; through the openings one can see the far rails.
 const bus=group(east,4.4,.044,-.31,.17);
 const shell=0x9b9888;
 box(bus,0,.72,0,7.44,.97,2.23,shell,.11);
 box(bus,0,.912,0,7.47,.301,2.25,0x844c37,.03);
 box(bus,0,2.466,0,7.5,.28,2.286,shell,.112);
 box(bus,.42,2.684,0,2.67,.22,1.56,0x727776,.057);
 for(const side of [-1,1]){
  for(const at of [-2.29,2.29]){
   cyl(bus,at,.409,side*1.069,.429,.267,rub,.429,13,Q);
   cyl(bus,at,.409,side*1.22,.212,.058,steelwork,.214,11,Q)
  }
  for(let i=0;i<7;i++){
   const x=-3.62+1.203*i;
   box(bus,x,1.785,side*1.054,.126,1.33,.14,shell);
   if(i<6&&i!==2&&(i!==4||side===-1))box(bus,x+.607,1.781,side*1.042,1.15,1.25,.052,windowTint);
   if(i>0&&i<6)box(bus,x+.34,1.394,side*.69,.13,.52,.61,steelwork,.042)
  }
  box(bus,side*3.64,1.73,0,.053,1.31,2.08,windowTint);
  box(bus,side*3.745,.524,0,.09,.193,2.31,steelwork);
  box(bus,-3.78,.79,side*.831,.059,.15,.31,tarnish);
  box(bus,0,1.24,side*1.085,7.27,.086,.11,rub)
  box(bus,0,2.02,side*1.08,7.28,.052,.066,steelwork);
  box(bus,-3.72,1.034,side*.98,.31,1.98,.12,beam).rotation.x=-.031;
  rod(bus,[-3.6,1.99,side*1.11],[-3.89,1.92,side*1.39],.037,steelwork,6);
  box(bus,-3.91,1.79,side*1.4,.089,.334,.17,beam)
 }
 box(bus,-3.73,2.249,0,.068,.266,2.11,steelwork);
 box(bus,-3.771,2.217,0,.029,.097,.89,tarnish);
 box(bus,-3.692,1.645,0,.069,1.09,.064,beam);
 // A door left open on the windward side.
 const leaf=group(bus,-3.39,1.335,1.13,-.95);
 box(leaf,.389,0,0,.817,2.07,.089,beam);
 box(leaf,.389,.36,.051,.68,1.08,.039,windowTint);
 box(leaf,.389,-.59,.055,.71,.65,.032,shell);
 for(const i of [1,2,3])box(bus,1.272,.603+i*.099,1.139,1.62,.054,.025,beam);
 // Bent lamp standard by the open joint, cable hanging under gravity.
 const pole=group(east,11.75,.047,3.11);
 pole.rotation.z=.135;
 tube(pole,[[0,0,0],[0,2.84,0],[-.62,4.35,0],[-1.31,4.71,0],[-2.63,4.71,0]],.081,steelwork,21);
 box(pole,-2.56,4.59,0,1.19,.251,.48,beam,.086).rotation.z=.19;
 tube(pole,[[-2.39,4.53,0],[-1.98,3.41,.22],[-2.34,2.56,.37],[-2.63,2.01,.35]],.029,rub,17);
 // Maintenance lamps sit on the deck, independent of the player's
 // restored circuit across the valley. One joint yields at its base.
 hinges.set(pole,.514);
 rod(pole,[-2.72,4.731,0],[-2.17,4.59,0],.091,steelwork);
 rod(pole,[-1.24,4.68,0],[-2.55,4.62,0],.071,steelwork);
 netLights.set(box(pole,-2.53,4.535,.247,1.025,.115,.031,0xb69067),.43);
 const railLight=group(east,1.68,.054,3.32);
 hinges.set(railLight,.83);
 cyl(railLight,0,1.85,0,.077,3.7,steelwork,.056,10);
 cyl(railLight,0,.54,0,.131,1.06,corroded,.11,10);
 for(let k=0;k<3;k++)cyl(railLight,0,.48+k*.17,0,.138,.073,tarnish,.138,10);
 rod(railLight,[0,2.86,0],[-.857,3.655,0],.034,steelwork,7);
 box(railLight,-.56,3.65,0,1.31,.116,.128,beam);
 box(railLight,-1.18,3.524,0,.959,.18,.443,beam,.043);
 netLights.set(box(railLight,-1.18,3.436,.026,.842,.123,.413,0xc1a073),.76);
 tube(railLight,[[0,3.56,0],[.21,2.61,.12],[.15,1.83,.22],[.27,1.54,.34]],.024,rub,10);
 for(let j=0;j<4;j++){
  const u=4.10+j*2.41;
  netLights.set(box(east,u,.675,3.389,.115,.26,.088,tarnish),.31+j*.115)
 }
 snowbank(east,10.42,.048,2.34,20.1,2.16,1.12);
 snowbank(east,6.95,.049,-1.945,13.12,2.19,.78);
 snowbank(west,-9,.048,2.01,16.8,2.82,1.41);
 snowbank(bus,0,2.6,0,7.37,2.23,.467);
 const van=group(west,-4.79,.42,.43,-.28);
 box(van,0,.18,0,4.18,.739,1.78,0x505951,.13);
 box(van,.11,.88,0,2.94,.754,1.65,windowTint,.17);
 box(van,.26,1.3,0,2.78,.148,1.69,concrete,.052);
 for(const x of [-1.41,1.41])cyl(van,x,-.059,0,.36,1.87,rub,.36,11,Q);
 // Through the open end of the hill hotel. The floors continue behind
 // the cut so looking along the window reveals the depth of each room.
 const hotel=group(works,-10.36,-9.87,-40.66,-.253);
 hotel.rotation.z=-.029;
 const wall=0x9a988c,shadow=0x302e2b,rim=0xafa792,clay=0x81523e,lining=0x5f6a67;
 const part=(x,y,z,w,h,d,m)=>box(hotel,x,y,z,w,h,d,m);
 const bar=(a,b,r=.048,m=corroded)=>rod(hotel,a,b,r,m,5);
 // Folded slab with an irregular cross section and a broken front edge.
 function shard(x,y,z,length,depth,slope,tone){
  const points=[],n=9;
  let prev;
  for(let i=0;i<=n;i++){
   const a=i/n,d=z-a*depth;
   const u=length+(.54-dice())*1.33,t=.21+dice()*.16;
   const row=[[0,0,d],[u,0,d],[u-.21+dice()*.48,-t,d],[0,-.26,d]];
   if(prev)for(let k=0;k<4;k++){
    const j=(k+1)%4;
    points.push(...prev[k],...row[j],...row[k],...prev[k],...prev[j],...row[j])
   }
   else for(let k=1;k<3;k++)points.push(...row[0],...row[k+1],...row[k]);
   prev=row
  }
  for(let k=1;k<3;k++)points.push(...prev[0],...prev[k],...prev[k+1]);
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));geo.computeVertexNormals();
  mesh(hotel,geo,tone,x,y,0,0,0,slope)
 }
 const edge=[6.2,5.78,6.45,5.07,6.26,4.65,2.87,3.45,.61,-.72];
 for(let i=0;i<edge.length;i++){
  const y=2.8*i,end=edge[i];
  // A damp corridor, papered walls, and the remains of an outside stair.
  part(-3.91,y-.13,-2.13,6.38,.26,5.74,concrete);
  if(i!==9)shard(-.77,y,.735,end+.77,5.73,i===6?-.22:i===8?-.31:0,i%3?concrete:wall);
  if(i<9){
   const span=Math.min(end,edge[i+1])-.68;
   part(-4.15,y+1.29,-4.83,5.97,2.61,.25,shadow);
   part(-7,y+1.29,-2.16,.24,2.61,5.62,beam);
   for(const [x,w] of [[-5.53,2.78],[-2.73,2.8]]){
    part(x,y+.41,.526,w,.86,.293,i%3?wall:lining);
    part(x,y+2.419,.526,w,.344,.293,wall);
    part(x-1.143,y+1.537,.511,.49,1.49,.28,wall);
    part(x+1.157,y+1.54,.511,.467,1.54,.28,wall);
    part(x,y+.815,.684,2.085,.136,.422,rim);
    part(x,y+1.45,.069,.09,1.78,.107,beam);
    if(dice()>.28)part(x+.391,y+1.538,.062,.793,1.459,.063,windowTint);
    if(i===3||i===5||i===6){
     // Interior panes lie behind the jambs. A thin horizontal transom
     // and the remaining mullion break the light into smaller patches.
     netLights.set(box(hotel,x,y+1.55,-.155,1.92,1.394,.051,windowTint),
      i===5?(x<-4?.12:.285):i===3?.41:x<-4?.47:.72);
     part(x,y+1.88,.107,1.93,.068,.077,beam)
    }
    if(i%3!==1)continue;
    part(x,y+1.537,.731,.94,1.404,.14,lining).rotation.z=.217
   }
   if(i<7){
    part((span-1.54)*.5,y+1.32,-4.93,span+1.54,2.64,.212,[lining,shadow,clay,beam][i%4]);
    if(i===6){
     part(.92,y+1.55,-4.72,1.74,1.78,.14,shadow);
     part(.92,y+1.55,-4.58,.127,1.78,.14,concrete)
    }
    part(-.59,y+1.04,-4.754,1.21,2.078,.18,rub);
    part(-1.279,y+1.263,-2.075,.229,2.53,5.79,concrete);
    part(-1.248,y+1.309,.708,.392,2.59,.245,wall);
    if(i<5)part(1.323,y+1.3,-2.89,.185,2.6,3.784,beam);
    if(i<5&&i!==3){
     part(-.26,y+.537,-1.021,1.47,1.054,.712,corroded);
     part(-.26,y+1.108,-.988,1.532,.079,.79,rim);
     part(1.533,y+.286,-1.332,.545,.865,.671,shadow).rotation.z=-.512
    }
   }
   if(i===3||i===4||i===6){
    const tilt=i===4?-.312:0;
    const ledge=group(hotel,-4.25,y,1.276);ledge.rotation.z=tilt;
    if(i===6)hinges.set(ledge,-.49);
    box(ledge,0,-.12,0,5.85,.233,1.358,wall);
    for(let j=0;j<=7;j++)box(ledge,-2.828+j*.808,.45,.634,.066,.92,.083,steelwork);
    box(ledge,0,.94,.641,5.78,.091,.116,corroded);
    box(ledge,-.525,.405,.611,4.832,.693,.081,i===3?lining:clay)
   }
  }
  if(i>=3&&i!==6&&i<8){
   for(let j=0;j<6;j++){
    const x=end-.68-dice()*1.92;
    mesh(hotel,new T.DodecahedronGeometry(.179+dice()*.22,0),j%2?concrete:clay,x,y+.067,.13-dice()*1.32,dice(),dice(),dice())
   }
   for(let j=0;j<5;j++){
    const z=.49-j*1.115,reach=dice()*.81;
    bar([end-.66,y-.17,z],[end+.64+reach,y-.31-dice()*.82,z-.167],.038)
   }
  }
 }
 // Half of a guest room has folded down the east face. Broken mullions
 // and the service line still dangle from the high side of the joint.
 shard(-1.13,19.61,.857,4.26,2.82,-.618,wall);
 part(-1.216,20.47,-3.05,.32,1.972,3.55,concrete);
 part(-1.31,20.61,.553,.393,2.031,.68,wall).rotation.z=.127;
 bar([-1.42,21.58,.47],[-1.77,23.155,.33],.077);
 for(const x of [-6.62,-4.41,-2.68]){
  const h=2.16-.172*(x+4.64);
  part(x,25.198+h*.5,-1.04,.483,h,.527,concrete);
  for(let i=0;i<3;i++)bar([x-.13+i*.133,25.13+h,-1.04],[x-.277+dice()*.611,25.79+h+dice(),-1.16],.042)
 }
 part(-4.64,27.28,-1.04,5.327,.317,.448,beam).rotation.z=-.172;
 part(-3.99,25.756,-3.45,6.2,.42,3.4,concrete).rotation.z=-.19;
 // Unmoored fire escape. Two stringers and one handrail have stayed
 // connected at the landing, but the foot hangs clear of the next slab.
 const stair=group(hotel,2.41,19.58,-.66,.19);
 stair.rotation.z=-1.032;hinges.set(stair,-.575);
 for(const s of [-.583,.583]){
  box(stair,2.017,0,s,4.417,.168,.131,corroded);
  for(const x of [.086,1.39,2.718,4.118])box(stair,x,.519,s,.079,1.04,.081,beam);
  box(stair,2.096,1.032,s,4.161,.077,.079,steelwork)
 }
 for(let i=0;i<11;i++)if(i!==8)box(stair,.202+i*.37,.082,0,.305,.094,1.117,steelwork).rotation.z=.659;
 part(1.109,19.469,.69,4.536,.19,.165,corroded);
 for(const x of [-.713,.637,2.006,3.14]){
  part(x,20.109,.697,.077,1.135,.077,steelwork)
 }
 part(1.13,20.657,.685,4.21,.086,.074,steelwork);
 part(.628,20.06,.727,2.924,.804,.092,clay).rotation.z=-.076;
 // An empty rooftop sign frame, one loose sheet lodged in the wires.
 for(let j=0;j<3;j++){
  const x=-6.698+j*1.912;
  bar([x,25.044,.453],[x+.558,27.526,.956],.075,beam);
  bar([x,25.142,-1.674],[x+.46,27.082,.886],.065)
 }
 for(let i=0;i<2;i++)part(-4.337,26.107+i*1.16,.697+i*.21,4.19,.089,.081,steelwork);
 part(-5.182,26.559,.974,2.23,1.425,.158,clay).rotation.z=-.118;
 part(-3.297,26.272,.977,1.258,1.427,.14,lining).rotation.z=.362;
 for(const j of [0,1]){
  tube(hotel,[[-1.42,21.427,.681+j*.12],[-.87,18.33,1.46],[.387,14.51+j*.81,2.22],[2.37,13.03+j*.9,1.69],[3.55,13.86,-.14]],.046,corroded,15);
  tube(hotel,[[4.858,11.134,-.76+j*.75],[6.69,9.52,.351],[7.36+j*.62,6.91,.497],[5.696,5.523,.65]],.046,rub,12)
 }

 works.updateMatrixWorld(true);
 const busSpace=bus.matrixWorld.clone();
 // Keep light pools and lens haze registered to the poles on the
 // sloping deck. The sprite is depth tested in the outdoor pass.
 const glow=canvasMap(96,96,(c,w,h)=>{
  const g=c.createRadialGradient(48,48,0,48,48,48);
  for(const [r,a] of [[0,1],[.08,.66],[.24,.21],[.6,.048],[1,0]])g.addColorStop(r,'rgba(255,237,193,'+a+')');
  c.fillStyle=g;c.fillRect(0,0,w,h)
 });
 const pools=[railLight,pole].map((root,i)=>{
  const bulb=[...netLights.keys()].find(b=>b.parent===root);
  const spot=new T.Sprite(new T.SpriteMaterial({map:glow,blending:T.AdditiveBlending,transparent:true,depthWrite:false,color:0xffbb73}));
  spot.scale.set(3.91,3.12,1);far.add(spot);
  const hinge=new T.Vector3().setFromMatrixPosition(root.matrixWorld);
  const shift=new T.Vector3().setFromMatrixPosition(bulb.matrixWorld).sub(hinge);
  return {hinge,shift,spot,angle:hinges.get(root),power:netLights.get(bulb),value:new T.Vector4()}
 });
 const parts=[];
 works.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry;
  const localY=banks.has(o)?g.attributes.position.clone():null;
  g.applyMatrix4(o.matrixWorld);g.deleteAttribute('uv');
  const colors=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<colors.length;i+=3)o.material.color.toArray(colors,i);
  let root=o;
  while(root!==works&&!hinges.has(root))root=root.parent;
  const angle=hinges.get(root)||0;
  const hinge=new T.Vector3().setFromMatrixPosition(root.matrixWorld);
  const tag=netLights.get(o)||(banks.has(o)?-1:0);
  const rig=new Float32Array(g.attributes.position.count*4);
  for(let i=0;i<rig.length;i+=4){
   rig[i]=localY?localY.getY(i/4):hinge.x;rig[i+1]=hinge.y;
   rig[i+2]=angle;rig[i+3]=tag
  }
  g.setAttribute('fixture',new T.BufferAttribute(rig,4));
  g.setAttribute('color',new T.BufferAttribute(colors,3));parts.push(g)
 });
 const roadMat=new T.ShaderMaterial({vertexColors:true,uniforms:{...waveHit,passWear,poolA:{value:pools[0].value},poolB:{value:pools[1].value}},
  vertexShader:`varying vec3 n,wp,base;
   attribute vec4 fixture;
   varying float supply;uniform vec4 passWear,squall;
   void main(){
    wp=position;n=normal;base=color;supply=fixture.w;
    if(fixture.z!=0.){
     float a=fixture.z*(fixture.z>0.?passWear.z:passWear.w);
     mat2 bend=mat2(cos(a),sin(a),-sin(a),cos(a));
     wp.xy=bend*(wp.xy-fixture.xy)+fixture.xy;
     n.xy=bend*n.xy;
    }
    if(supply<0.){
     float depth=max(passWear.x,squall.w);
     wp.y-=(1.-depth)*fixture.x;
     n.xz*=depth;
    }
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
  fragmentShader:environmentCode+`
   varying vec3 n,wp,base;
   varying float supply;uniform vec4 passWear,poolA,poolB;
   float pool(vec4 src,vec3 N){
    vec3 v=src.xyz-wp;
    float d=dot(v,v);
    return src.w*smoothstep(-.24,.85,v.y)*(.13+.87*max(dot(N,normalize(v)),0.))*exp(-d*.072);
   }
   void main(){
    vec3 N=normalize(n);
    vec2 uv=vec2(wp.x+.39*wp.z,wp.y);
    float streak=wn(uv*vec2(6.2,.47))*.69+.31*wn(uv*12.);
    float sky=smoothstep(-.39,.92,N.y+.17*(streak-.48));
    float exposure=(.47+.39*sky+.12*N.x+.11*streak)*(1.-.48*rain);
    vec3 c=base*exposure*(.58+.67*streak);
    float snow=max(max(squall.w,.88*shelterFront.w),passWear.x);
    if(supply<0.&&max(passWear.x,squall.w)<.09)discard;
    c=mix(c,vec3(.53,.606,.654)*(.63+.37*streak),snow*smoothstep(.41,.89,sky));
    float roadFog=wn(vec2(uv.x*.17+windClock*.36,wp.y*.51+.99))-.5;
    float height=1.-smoothstep(-5.,1.72,wp.y+1.54*roadFog);
    float sweep=wp.x*.093-shelterFront.y+.66;
    float curtain=shelterFront.x*exp(-sweep*sweep)*(.57+.31*roadFog);
    float distanceFog=.057+.21*smoothstep(26.,48.,-wp.z)+.64*height+.095*roadFog;
    float weathered=smoothstep(36.,38.,-wp.z);
    if(weathered>0.){
     float seams=wn(uv*vec2(2.57,.396));
     float drip=wn(uv*vec2(17.,1.47))*.59+seams*.41;
     float stain=smoothstep(.42,.81,drip+.22*streak);
     float shade=(.49+.89*drip)*mix(.41,1.,smoothstep(-43.,-39.,wp.z));
     c*=mix(vec3(1.),shade*mix(vec3(1.),vec3(.59,.421,.31),stain*.72),weathered);
     distanceFog+=weathered*(-.072+.14*swarm+.084*rime+.19*pall.y);
    }
    vec3 air=ambientFog()*(.73+.19*roadFog);
    air=mix(air,vec3(.117,.072,.047),cinder*.71+pall.z*.42);
    vec3 shaded=noct(c)+arc*(.08+.48*sky);
    if(supply>passWear.y){
     float tint=weathered>.4?.38+.39*wn(wp.xy*vec2(5.1,1.3))+.16*streak:1.;
     shaded+=vec3(1.23,.69,.31)*(.14+night*.96)*tint;
    }
    if(wp.z>-38.&&passWear.y<.76){
     float field=pool(poolA,N)+pool(poolB,N);
     shaded+=vec3(.97,.51,.21)*field*(.21+.79*night)*(.053+base*.62);
    }
    gl_FragColor=vec4(mix(shaded,air,clamp(distanceFog+curtain,.07,1.)),1.);
   }`
 });
 const crossing=new T.Mesh(mergeGeometries(parts,false),roadMat);far.add(crossing);
 // Only rebuild once for a new day. The ridge rises up the side of the
 // bus and enters through the broken pane, never reaching the open door.
 const nx=64,nz=20,middle=8,drift=new T.PlaneGeometry(1,1,nx,nz);
 drift.deleteAttribute('uv');
 const verts=drift.attributes.position,p=V(),tint=new T.Color(0xc5d3e0);
 const marks=new T.BufferAttribute(new Float32Array(verts.count*4),4);
 const paint=new T.BufferAttribute(new Float32Array(verts.count*3),3);
 drift.setAttribute('fixture',marks);drift.setAttribute('color',paint);
 for(let k=0;k<verts.count;k++){
  marks.setXYZW(k,0,0,0,-1);
  const shade=.803+.126*Math.cos(k/(nx+1)*.43)+.081*Math.sin(k*.286);
  paint.setXYZ(k,tint.r*shade,tint.g*shade,tint.b*shade)
 }
 const buriedBus=new T.Mesh(drift,roadMat);buriedBus.visible=false;far.add(buriedBus);
 let lastDepth=-1;
 function settleSnow(){
  const day=Math.min(100,S.day);
  buriedBus.visible=crossing.visible&&day>24&&!tour.active&&!journey.active&&!citySky;
  if(!buriedBus.visible||day===lastDepth)return;
  lastDepth=day;
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
   dayPlanMod.busDrift(day,i/nx,(j-middle)/(j<middle?middle:nz-middle),p);
   p.applyMatrix4(busSpace);
   verts.setXYZ(j*(nx+1)+i,p.x,p.y,p.z)
  }
  verts.needsUpdate=true;drift.computeVertexNormals();drift.computeBoundingSphere()
 }
 animators.push(()=>{
  crossing.visible=S.site===0&&!S.travel&&!S.detour&&!flight.active;
  settleSnow();
  for(const {spot,power,angle,shift,hinge,value} of pools){
   const f=angle*passWear.value.z,c=Math.cos(f),s=Math.sin(f);
   spot.visible=crossing.visible&&power>passWear.value.y;
   spot.material.opacity=.024+.47*skyNight();
   value.set(hinge.x+shift.x*c-shift.y*s,hinge.y+shift.x*s+shift.y*c,hinge.z+shift.z,+spot.visible);
   spot.position.set(value.x,value.y-.042,value.z+.29)
  }
 })
}
