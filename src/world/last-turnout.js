// Two last lights on the edge of town. Floor, contact shadows and pools of
// light share the local coordinates of each building, independent of bearing.
function lastTurnout(n,{root,floor,fixed,art,prises,updates,r,pack,stencil,signal,bolt,bollard,stripes,porchLight}){
 const cinema=n===7,sides=[-1,1],coal=0x282e31,ink=0x12181b,walnut=0x604236,steel=0x737c7e,
  enamel=0xcac5ac,ochre=0xb2844e,oxide=0x743831,cream=0xf3e6cb,red=0xad4c37,green=0x355149,
  amber=0xffbe75,sea=0x80c6b4;
 const depth={value:0},light={value:0},wear={value:0};
 const paving=new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{...horizon,rain:climate,time:tm,depth,light,hall:{value:+cinema}},
  vertexShader:geomV,fragmentShader:skyParams+`
  varying vec3 wp;varying vec2 v;uniform float rain,time,depth,light,hall;
  float haloAt(vec2 at,vec2 span){vec2 q=at/span;return exp(-dot(q,q));}
  void main(){
   vec2 p=(v-.5)*vec2(41.,-28.)-vec2(0.,9.);
   float fine=.369*wn(p*47.31)+.631*wn(p*17.7);
   float ridge=wn(p*vec2(.44,.91))*.67+.218*wn(p*2.67)+.112*fine;
   vec3 col;
   if(hall>.5){
    vec2 tile=p/.64;
    vec2 edge=abs(fract(tile)-.5);
    float grout=smoothstep(.471-fwidth(p.y)*.32,.49+fwidth(p.y),max(edge.x,edge.y));
    float pattern=mod(floor(tile.x)+floor(tile.y),2.);
    float pool=smoothstep(.56-.384*depth,.714-.261*depth,ridge+.091*rain);
    vec2 q=p*4.13;float t=fract(.732*time+wh(floor(q)));
    float l=length(fract(q)-.5);
    float rip=(1.-t)*sin((l-.395*t)*38.)*(1.-smoothstep(.24,.445,l))*rain;
    vec3 stone=mix(vec3(.096,.09,.076),vec3(.186,.187,.17),pattern);
    col=stone*(.81+.71*fine-.51*grout);
    // Reflections of the fractured ribs on the rotunda glass.
    vec2 a=vec2(p.x+.086*(fine+rip),p.y+.116*rip);
    float arch=abs(fract(.41*a.x+.026*a.y*a.y)-.5);
    float rib=smoothstep(.024,.114,arch)*(.26+.74*smoothstep(.031,.085,abs(fract(.217*a.y)-.5)));
    col=noct(mix(col,vec3(.27,.32,.36)*(.16+.74*rib+.347*rip),.83*pool));
    float contact=haloAt(p+vec2(.0,1.),vec2(1.99,1.26));
    contact+=haloAt(vec2(abs(p.x)-4.13,p.y+1.981),vec2(1.474,.511));
    col*=1.-.92*min(1.,contact);
    float line=abs(a.x)-mix(2.23,.21,smoothstep(-.49,10.,a.y));
    float stripe=haloAt(vec2(line,a.y-1.5),vec2(.191,2.19));
    stripe+=.42*haloAt(a-vec2(.0,1.6),vec2(1.56,2.81));
    col+=vec3(.918,.48,.167)*stripe*light*(.23+night)*(.21+pool)*(.139+fine+.18*rip);
   }else{
    float bank=wn(vec2(p.x+.47*ridge,p.y*6.37))*.276+fine*.297+.427*ridge;
    vec3 snow=mix(vec3(.29,.35,.403),vec3(.694,.741,.791),bank);
    vec2 z=vec2(abs(p.x+.27)-.912,p.y);
    float trace=(1.-smoothstep(.09,.143,abs(z.x)))*(.31+.29*step(.391,fract(7.1*z.y+.844*z.x)));
    col=noct(snow*(1.-trace*(1.-smoothstep(.02,.293,depth))*smoothstep(-5.,-2.,p.y)));
    float ao=haloAt(p-vec2(-3.67,-4.83),vec2(3.91,2.31));
    ao+=haloAt(p-vec2(3.23,-4.61),vec2(3.97,2.73));
    ao+=.72*haloAt(p,vec2(.74,.44));
    ao+=.69*haloAt(p-vec2(0.,1.132),vec2(7.12,.58));
    col*=1.-.82*min(1.,ao);
    col+=vec3(.634,.314,.117)*light*(.027+.12*night)*
     (haloAt(p,vec2(1.41,1.23))+.74*haloAt(p-vec2(3.27,-2.6),vec2(1.77,1.6)));
   }
   float fade=smoothstep(0.,.184,min(min(v.x,1.-v.x),min(v.y,1.-v.y)));
   gl_FragColor=vec4(col+arc*.13,fade);
  }`});
 mesh(root,new T.PlaneGeometry(41,28),paving,0,floor,-9,-Q).renderOrder=-5;
 // World-space emitter used by the same shader as the outdoor weathered metal.
 function spill(g,x,y,z){
  const p=g.localToWorld(V(x,y,z));
  return power=>porchLight.set(p.x,p.y,p.z,power)
 }
 if(cinema){
  // Print the two programmes once. Rain washes out the ink. The paper
  // underneath flakes away from its actual frame and exposes the backing.
  const oneSheet=(train)=>canvasMap(640,960,(c,W,H)=>{
   const fill=(s,x,y,w,h)=>{c.fillStyle=s;c.fillRect(x,y,w,h)};
   const line=(s,a,b,x,y,w)=>{c.lineWidth=w;c.strokeStyle=s;c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()};
   const disc=(s,x,y,d)=>{c.fillStyle=s;c.beginPath();c.arc(x,y,d,0,tau);c.fill()};
   const text=(s,t,y,font)=>{c.textAlign='center';c.fillStyle=s;c.font=font;c.fillText(t,W*.5,y,560)};
   const sea='#294249',paper='#f5dda9',tint=train?'#913f2b':'#34514a';
   fill(paper,0,0,W,H);fill(tint,16,16,608,928);fill(paper,21,21,598,918);
   const sunset=c.createLinearGradient(0,62,0,793);
   sunset.addColorStop(0,train?'#2f474f':'#212e42');
   sunset.addColorStop(.56,train?'#d08458':'#49747b');
   sunset.addColorStop(1,train?'#f3be74':'#e5b492');
   fill(sunset,29,29,582,891);
   c.save();c.beginPath();c.rect(29,29,582,902);c.clip();
   disc(paper,train?404:189,train?432:399,train?121:94);
   for(let j=0;j<43;j++)fill('#ffe8bb2a',635*r()-80,260+249*r(),36+293*r(),1+r()*5);
   for(let k=0;k<3;k++){
    c.beginPath();c.moveTo(0,715);
    for(let i=0;i<=660;i+=3)c.lineTo(i,478+57*k+Math.sin(i*.016+3*k)*42+Math.sin(i*.033+2*k)*11+8*r());
    c.lineTo(660,715);c.fillStyle=['#644844a6','#4b4747',sea][k];c.fill()
   }
   fill(train?'#897666':'#4f686c',20,572,600,363);
   for(let j=0;j<241;j++){
    const x=r()*660,y=572+r()*349;
    fill(Math.abs((train?402:191)-x)<r()*166?'#f9d594bc':'#3349468c',x,y,4+64*r(),2+3*r())
   }
   if(train){
    c.save();c.translate(5,587);c.rotate(-.13);
    for(let j=0;j<6;j++){
     const x=j*154;
     fill('#202a2c',x,0,21,280);fill('#202a2c',x-12,0,45,21);
     line('#202a2c',x,128,x+134,0,7);line('#202a2c',x+19,0,x+146,128,7)
    }
    fill('#202a2c',-15,-12,789,18);
    for(let i=0;i<4;i++){
     let x=522-146*(i+1);fill('#211c1b',x,-53,142,42);
     fill('#873824',x,-49,142,29);
     for(let k=0;k<7;k++)fill(paper,x+k*19+7,-46,13,14)
    }
    disc('#fff7d5',520,-27,6);line('#fff7d5b9',521,-27,712,-13,7);
    c.restore()
   }else{
    c.translate(387,562);c.rotate(.041);c.fillStyle=paper;c.beginPath();
    c.moveTo(-27,-132);c.lineTo(-51,84);c.lineTo(51,84);c.lineTo(27,-132);c.fill();
    for(const j of [-1,1])fill('#813929',-37-6*j,-33+58*j,74+12*j,29);
    fill('#192c33',-47,-141,94,16);fill('#192c33',-29,-177,58,36);
    fill('#ffeaab',-23,-171,46,27);fill('#1a2e36',-44,-182,88,8);
    line('#ffefb5a8',-24,-159,-393,-122,14);
    disc('#f8dfaa',0,-158,11)
   }
   c.restore();
   for(let j=0;j<3;j++){
    const a=119+j*46,b=369-19*j;
    line('#252b2b',a,b,a+11,b+6,3);line('#252b2b',a+11,b+6,a+24,b-3,3)
   }
   fill('#181e20db',29,746,582,184);
   for(const j of sides)line(paper,320+j*99,817,320+j*242,817,2);
   text(paper,train?'白 鸟 湾':'雾 中 灯 塔',174,'bold 96px SimSun,serif');
   text(paper,train?'L A S T   T R A I N   T O   T H E   B A Y':'T H E    L I G H T K E E P E R',231,'23px Arial');
   text(paper,train?'末 班 车':'返 航',834,'bold 48px SimSun,serif');
   text(paper,train?'23 : 48     /     8  mm':'21 : 00     /     16  mm',898,'30px Georgia');
   for(let j=0;j<4800;j++)fill(j%3?'#351c1233':'#faeab833',W*r(),H*r(),1+3*r(),1+9*r())
  });
  function poster(j){
   const stand=group(root,4.146*j,.117,-1.928,-j*.224);
   box(stand,0,0,0,2.383,3.582,.164,coal,.043);
   for(const h of sides){
    box(stand,.693*h,-1.944,0,.153,.781,.164,steel);
    box(stand,0,h*1.748,.103,2.392,.087,.171,steel);
    box(stand,h*1.157,0,.111,.069,3.46,.169,ochre)
   }
   const hinge=group(stand,.924,1.378,.197),sheet=group(hinge,-.924,-1.378,.015);
   box(sheet,0,0,0,2.091,3.166,.038,0x3e3128);
   const m=new T.ShaderMaterial({uniforms:{...horizon,wear,light,rain:climate,printMap:{value:oneSheet(j<0)}},
    vertexShader:geomV,fragmentShader:skyParams+`
     varying vec2 v;varying vec3 wp;
     uniform sampler2D printMap;uniform float wear,light,rain;
     void main(){
      float grain=wn(v*vec2(216.,345.));
      float stain=wn(v*vec2(47.,4.1))*.61+wn(v*vec2(16.,4.27))*.39;
      float edge=min(min(v.x,1.-v.x),min(v.y,1.-v.y));
      float paperEdge=wn(v*vec2(11.,16.))*.63+.24*wn(v*vec2(47.,63.))+.13*grain;
      float peel=paperEdge*(.021+.341*wear)-edge;
      if(peel>.132)discard;
      vec3 ink=texture2D(printMap,v).rgb;
      vec3 paper=vec3(.781,.649,.455)*(.64+.61*grain);
      vec3 faded=mix(ink,vec3(.53,.485,.392),wear*(.103+.513*pow(stain,1.47)));
      faded=mix(faded,paper,smoothstep(.091,.148,peel));
      float curl=1.-smoothstep(.003,.091,abs(peel-.085));
      vec3 col=faded*(.933+.19*grain-.279*curl-.164*rain);
      col=noct(mix(col,vec3(.317,.351,.377),.071))+arc*.134;
      float shade=exp(-pow(5.*(1.-v.y),2.));
      gl_FragColor=vec4(col+faded*vec3(.81,.456,.179)*light*(.32+.71*shade),1.);
     }`});
   surface(group(sheet),0,0,.022,2.071,3.136,m);pack(sheet);
   bolt(stand,.924,1.378,.26,.045);
   if(j>0)bolt(stand,-.924,1.378,.26,.045);
   else{
    const screw=group(stand);
    bolt(screw,-.924,1.378,.26,.045);pack(screw);
    updates.push(()=>{hinge.rotation.z=layAge.slip;screw.visible=layAge.day<34})
   }
   box(stand,0,1.881,.323,2.541,.086,.952,steel,.018);
   for(const h of sides){
    rod(stand,[.947*h,1.59,0],[.947*h,1.881,.64],.044,coal);
    signal(stand,.831*h,1.797,.506,.054,amber,.552,0)
   }
   pack(stand)
  }
  poster(-1);poster(1);
  // The shutter stops behind the projector, clear of both spools.
  const brass=0xaf844e;
  box(fixed,0,-.514,-1.239,3.21,3.428,1.706,walnut,.073);
  box(fixed,0,.478,-.371,2.594,1.736,.081,ink);
  box(fixed,0,-1.419,-.244,2.636,1.656,.329,green);
  const blind=group(root,0,1.291,-.266);
  for(let i=0;i<19;i++){
   box(fixed,-1.116+i*.124,-1.275,-.064,.051,1.827,.061,brass,.008);
   box(blind,0,-.042-i*.082,0,2.254,.079,.065,i%3?steel:0x63635c,.009)
  }
  box(blind,0,-1.567,.026,2.298,.083,.093,brass,.018);pack(blind);
  for(const j of sides){
   box(fixed,j*1.4,-.391,-.256,.42,3.63,.3,coal,.032);
   for(let i=0;i<5;i++){
    let x=j*(1.234+.078*i);
    cyl(fixed,x,-.401,-.079,.045,3.594,i%2?brass:walnut,.043,12);
    cyl(fixed,x,1.264,-.079,.07,.252,steel,.063,12);
    cyl(fixed,x,-.352,-.079,.057,.128,ochre,.057,12)
   }
   for(let i=0;i<4;i++)cyl(fixed,j*(.734+i*.138),.446,-.203,.018,1.676,brass,.018,8);
   box(fixed,0,1.858+j*.462,-.394,5.059,.127,2.693,brass,.027)
  }
  box(fixed,0,-.428,.097,3.347,.131,1.147,walnut,.024);
  box(fixed,0,-.464,.674,3.361,.052,.053,ochre,.011);
  box(fixed,0,1.864,-.412,4.983,.947,2.572,0x60362e,.073);
  box(fixed,0,1.328,.293,2.893,.044,1.179,coal);
  const lamps=[];
  for(const i of sides){
   for(let j=0;j<19;j++){
    const x=(j-9)*.256,y=1.864+i*.396;
    cyl(fixed,x,y,.929,.057,.118,coal,.057,9,Q);
    const bulb=signal(root,x,y,1.02,.044,amber,.85,.45);
    lamps.push({bulb,delay:i>0?j:37-j,fuse:.11+.856*r()})
   }
  }
  const letters=stencil(root,0,1.861,.888,4.602,.632,'午 夜 场    /    CINEMA','#302824','#ffe0ab',0,.421);
  for(const j of sides){
   tube(fixed,[[j*2.19,1.385,.539],[j*2.075,1.328,.533],[j*1.889,.427,.102],[j*1.597,.23,-.121]],.014,ink);
   rod(fixed,[j*1.537,.674,-.07],[j*2.195,1.398,.421],.043,walnut,9)
  }
  const down=signal(root,0,1.181,.384,.091,amber,.68,.087,.427);
  cyl(fixed,0,1.247,.384,.201,.167,steel,.105,16);
  const cast=spill(root,0,1.106,.415);
  // A half-ticket stays behind after the decoder lifts the travelling case.
  box(fixed,-.697,-.339,.304,.393,.038,.276,enamel,.006).rotation.y=.112;
  const stub=group(root,-.571,-.352,.473,.168);
  box(stub,0,0,0,.438,.023,.166,cream);
  const stock=group(stub,0,.013,0);stock.rotation.x=-Q;
  stencil(stock,0,0,0,.414,.149,'23 : 48','#967552','#281914',0,.17);
  pack(stub);
  const letter=group(root,.018,-.201,-.117);
  box(letter,0,0,-.027,.642,.234,.056,walnut,.012);
  box(letter,0,-.134,.015,.675,.052,.219,steel,.008);
  const thanks=stencil(letter,0,.004,.004,.626,.21,'明 天 仍 有 车 到 站','#594134','#ffdda4',0,.138,.75);
  pack(letter);
  const holder=group(prises,0,-.354,.236);
  box(holder,0,.196,.001,.702,.366,.319,green,.061,2);
  for(const j of sides){
   box(holder,.239*j,.012,0,.118,.034,.281,coal,.008);
   cyl(holder,.291*j,.258,.16,.026,.022,brass,.025,14,Q);
   rod(holder,[.057*j,.292,-.024],[.219*j,.547,-.024],.038,steel)
  }
  for(let i=0;i<9;i++)box(holder,-.311+i*.023,.221,.162,.012,.12,.018,ink);
  box(holder,0,.062,.168,.632,.026,.019,steel);
  box(holder,.062,.294,.164,.314,.044,.022,walnut,.007);
  cyl(holder,.262,.163,.162,.061,.073,coal,.061,21,Q);
  cyl(holder,.262,.163,.204,.046,.032,brass,.049,22,Q);
  cyl(holder,.262,.163,.223,.033,.014,ink,.031,22,Q);
  const wheels=[];
  for(const j of sides){
   const x=.217*j,h=.547,spool=group(holder,x,h,.061);
   wheels.push(spool);
   // Recessed hubs, wound stock and five open spokes per spool.
   cyl(holder,x,h,.007,.164,.025,steel,.164,32,Q);
   cyl(holder,x,h,.036,j<0?.142:.071,.018,0x271c17,undefined,32,Q);
   ring(holder,x,h,.062,.154,.012,brass);
   for(let k=0;k<5;k++){
    const a=k*tau/5+.25*j;
    rod(spool,[0,0,0],[.153*Math.cos(a),.153*Math.sin(a),0],.014,steel,9);
    bolt(spool,.139*Math.cos(a),.139*Math.sin(a),-.006,.012,ochre)
   }
   pack(spool,.046);
   cyl(holder,x,h,.057,.047,.019,steel,.047,18,Q);bolt(holder,x,h,.072,.024,ochre)
  }
  tube(holder,[[-.348,.576,.036],[-.286,.437,.036],[-.077,.384,.036],[.114,.358,.036],[.276,.484,.036]],.007,ink,21);
  const stockSize=stencil(holder,.041,.167,.176,.28,.113,'8 mm','#162020','#fff3d2',0,.116,.74);
  pack(holder);
  let started=-1,seen=false;
  updates.push((t,done,water)=>{
   const {damp,outage,rust}=layAge;
   if(done&&started<0)started=seen?t:t-3;
   if(!done)started=-1;
   seen=true;
   const front=done?clamp((t-started)*.88,0,1):0;
   depth.value=damp;wear.value=rust;
   blind.scale.y=.133+.849*damp;
   if(!done&&water<.46){
    const drive=t*.341+.157*Math.sin(t*2.04)+.008*Math.sin(t*47.);
    wheels[0].rotation.z=drive;wheels[1].rotation.z=drive*2
   }
   for(const {bulb,delay,fuse} of lamps){
    const k=done?T.MathUtils.smoothstep(front,delay*.023,delay*.023+.134):
     .028+.931*(1-T.MathUtils.smoothstep(outage,fuse-.104,fuse+.013));
    bulb.voltage=k
   }
   light.value=done?.263+.71*front:.023+.317*(1-outage);
   letters.value=light.value*.914;thanks.value=.873*front;
   stockSize.value=1.369;
   down.voltage=done?1:.27+.688*(1-outage);
   cast(.058+light.value*.523);
   prises.visible=!done
  })
 }else{
  const {bank,cap,fringe,settle}=driftTools(r,pack);
  const canvas=0x807a65,snow=0xcedde3,cord=0x595549;
  // Stitched sheets meet at the ridge and the corners.
  function cloth(g,nx,ny,sample,tint,powder=false){
   const geo=new T.PlaneGeometry(1,1,nx,ny);
   const p=geo.attributes.position;
   for(let i=0;i<p.count;i++)p.setXYZ(i,...sample(p.getX(i)+.5,p.getY(i)+.5));
   geo.computeVertexNormals();mesh(g,geo,tint,0,0,0).userData.powder=powder
  }
  function pitched(g){
   const roof=(u,v)=>{
    const x=u*5.22-2.61,z=.438-v*4.718,a=Math.abs(x);
    const crease=.044*Math.cos(4*pi*v)-.078*Math.sin(2*pi*v)**2;
    const lap=.024*Math.sin(v*42.16)*Math.sin(u*8.);
    const eave=3.198-a*.438+Math.sin(a*1.23)*.511*crease+lap;
    return [x,eave,z]
   };
   cloth(g,34,30,roof,snow,true)
  }
  function tent(x,z,yaw,west){
   const frame=group(root,x,floor,z,yaw),g=group(frame),roof=group(frame);
   const w=2.38,d=4.07;
   box(g,0,1.072,-d,4.763,2.151,.082,0x2a302e);
   box(g,0,.067,west?-2.043:-1.725,4.697,.141,west?4.083:4.73,0x463e34).userData.sheltered=true;
   cloth(g,36,13,(u,v)=>{
    const x=(2*u-1)*w;
    return [x,2.09+v*(1.085-.44*Math.abs(x)),.061+.017*Math.sin(u*73.2)*Math.sin(pi*v)]
   },canvas);
   box(g,0,2.529,.091,.792,.727,.039,enamel,.017);
   box(g,0,2.529,.134,.536,.166,.063,red);box(g,0,2.529,.143,.166,.528,.061,red);
   const e=west?1.069:1.809;
   for(const j of sides){
    const left=j<0?-w:e;
    cloth(g,27,18,(u,v)=>{
     const a=j<0?u:1-u;
     const x=left+u*(w-e)-j*.13*a*(1-v);
     const crease=Math.sin(21.916*u+2.132*v)+.54*Math.sin(44*u-.81*v);
     return [x,.014+2.102*v,.073+.044*crease+.118*a*Math.sin(pi*v)]
    },canvas);
    box(g,j*w,1.04,-2.01,.094,2.102,d,0x6d6958);
    for(const h of [0,-2.018,-4.04]){
     rod(g,[j*w,.026,h+.223],[j*w,2.166,h+.223],.036,steel,9);
     rod(g,[0,3.19,h+.229],[j*2.55,2.037,h+.229],.047,steel,9);
     cyl(g,j*w,2.078,h+.224,.065,.139,coal,.065,9);
     cyl(g,j*w,.064,h+.224,.106,.102,coal,.098,9)
    }
    rod(g,[j*2.53,2.04,.44],[j*2.53,2.04,-4.27],.051,canvas,9);
    // Lacings run all the way down to pegs in the bank.
    const peg=j*3.125;
    tube(g,[[j*2.41,2.116,.271],[j*2.571,1.409,.551],[j*2.861,.827,.787],[peg,.113,1.171]],.017,cord,14);
    rod(g,[peg,0,1.1],[peg,.201,1.217],.024,steel);
    if(west){
     box(g,j*1.656,1.233,.184,.88,.606,.061,ink,.024);
     for(let i=-1;i<=1;i++)box(g,j*1.656+i*.239,1.236,.228,.031,.61,.057,steel);
     box(g,j*1.656,1.236,.237,.872,.037,.043,cord);
     cloth(g,14,21,(u,v)=>[j*1.118*(j<0?1-u:u),.026+v*2.116,.086+.043*Math.cos(11.2*u+2.91*v)],0x535246);
     box(g,j*.059,1.071,.164,.061,2.12,.071,cord)
    }else{
     cyl(g,j*1.7,1.096,.036,.127,2.052,canvas,.14,12);
     for(let k=0;k<3;k++)cyl(g,j*1.7,.851+.111*k,.036,.142,.061,walnut,.14,14)
    }
   }
   cloth(g,36,20,(u,v)=>{
    const x=5.18*u-2.59;
    return [x,3.137-Math.abs(x)*.435,.371-4.6*v]
   },canvas);
   cloth(g,20,8,(u,v)=>{
    const x=5.18*u-2.59;
    return [x,3.105-Math.abs(x)*.435,-4.213+4.547*v]
   },0x474336);
   for(const j of sides){
    const eave=2.552*j;
    cloth(g,24,4,(u,v)=>{
     const s=j>0?u:1-u;
     const x=eave*(1-s);
     return [x,2.022+1.123*s+.101*v+.024*Math.sin(9.1*s),.425]
    },0x67634f);
    rod(g,[eave,2.05,.443],[0,3.17,.443],.023,cord);
    for(let k=0;k<5;k++){
     const u=.109+.18*k;
     bolt(g,eave*(1-u),2.068+1.123*u,.449,.019,steel)
    }
   }
   if(!west){
    rod(g,[-2.44,2.136,.349],[2.44,2.136,.349],.079,canvas);
    for(const j of [-2.26,-1.653,1.653,2.26])rod(g,[j-.041,2.135,.349],[j+.041,2.135,.349],.088,cord)
   }
   const solid=pack(g);
   pitched(roof);
   const crust=pack(roof,.029);
   const surfaces=[solid,crust].map(o=>({geo:o.geometry,base:o.geometry.attributes.position.array.slice(),snow:o===crust}));
   const p={};let prev=-1;
   updates.push(()=>{
    const weight=layAge.snow;
    if(prev===weight)return;
    prev=weight;
    for(const {geo,base,snow} of surfaces){
     const a=geo.attributes.position;
     for(let i=0;i<a.count;i++){
      const x=base[3*i],y=base[3*i+1],z=base[3*i+2];
      const rim=T.MathUtils.smoothstep(Math.min(2.61-Math.abs(x),.438-z,z+4.28),0,.341);
      const h=snow?rim*.341*weight*(.77+.154*Math.sin(z*2.007)+.116*Math.cos(4*x+z)):0;
      dayPlanMod.roadside.canvasLoad(p,x,y+h,z,west?layAge.sag:0);
      a.setXYZ(i,p.x,p.y,p.z)
     }
     a.needsUpdate=true;geo.computeVertexNormals();geo.computeBoundingSphere()
    }
   });
   if(!west){
    fringe(frame,-1.46,2.088,.387,1.843,.411);
    fringe(frame,1.46,2.088,.387,1.843,.336)
   }
   return frame
  }
  tent(-3.881,-3.627,.257,true);
  const east=tent(3.256,-3.162,-.153,false);
  // An independent high-water circuit runs up the front of the east tent.
  // Both shoes clamp to the ridge pole, above the moving snow skirt.
  const capLight=group(east,0,3.152,.51);
  for(const j of sides){
   rod(capLight,[.414*j,-.207,-.422],[0,-.078,0],.027,steel,8);
   box(capLight,.405*j,-.208,-.387,.078,.143,.098,coal,.016)
  }
  cyl(capLight,0,.208,0,.04,.749,coal,.037,14);
  for(const y of [-.071,.291,.389])cyl(capLight,0,y,0,.062,.048,ochre,.062,16);
  cyl(capLight,0,.553,0,.143,.092,green,.116,22);
  cyl(capLight,0,.834,0,.155,.052,coal,.125,22);
  cyl(capLight,0,.873,0,.123,.036,ochre,.044,22);
  for(const y of [.602,.699,.799])ring(capLight,0,y,0,.122,.009,steel,Q,0,tau,24);
  for(let i=0;i<6;i++){
   const a=i*tau/6;
   cyl(capLight,.117*Math.cos(a),.709,.117*Math.sin(a),.008,.228,coal,.008,7)
  }
  tube(capLight,[[0,.28,-.034],[-.071,.062,-.041],[-.029,-.061,-.211],[.14,-.163,-.469]],.014,ink,14);
  pack(capLight);
  const distressLamp=signal(capLight,0,.697,0,.101,amber,1,.251);
  distressLamp.halo.position.z=-.129;
  const castHigh=spill(capLight,0,.673,.062);
  // The seventh place is at the head of the table. Nothing here can be
  // harvested. It is the view in the duty-room photograph, years later.
  const mess=group(east,0,.144,-.608),table=group(mess);
  box(table,0,.812,0,3.092,.097,1.128,walnut,.026);
  for(let i=0;i<5;i++)box(table,0,.864,-.447+i*.224,3.124,.052,.221,i%2?0x765844:0x845f43,.012);
  for(const j of sides){
   for(const k of sides){
    const x=1.319*j,z=.438*k;
    rod(table,[x,.788,z],[x,.019,z],.038,steel,9);
    rod(table,[x+.012*k,.712,z],[x+.012*k,.19,-z],.018,coal,8);
    cyl(table,x,.04,z,.058,.081,coal,.058,10)
   }
   box(table,0,.72,j*.47,2.758,.096,.065,coal);
   box(table,.112,.43,j*.917,2.623,.082,.309,walnut,.029);
   for(const k of sides)box(table,.112+k*1.069,.212,j*.917,.085,.423,.281,steel,.023)
  }
  // Folding stool at the short end, against the left roll of canvas.
  box(table,-1.463,.415,-.042,.391,.075,.396,walnut,.016);
  for(const j of sides){
   for(const k of sides)rod(table,[-1.463+j*.151,.012,-.042+k*.132+j*.017],
    [-1.463-j*.151,.394,-.042+k*.132+j*.017],.016,steel,9)
  }
  box(table,0,.899,.002,.614,.019,1.11,0x837658,.006);
  for(const j of sides)box(table,.213*j,.913,0,.039,.013,1.089,oxide);
  const places=[[-1.247,-.02],[-.958,-.36],[-.412,-.37],[1.231,-.355],[-.793,.379],[.102,.37],[.94,.37]];
  for(const [i,[x,z]] of places.entries()){
   const y=i===5?.91:.891;
   const k=i%3?0xe1d5b2:0xa4bebc;
   cyl(table,x,y+.013,z,.065,.027,steel,.065,14);
   lathe(table,x,y+.025,z,[[.051,0],[.082,.006],[.111,.04],[.12,.101],[.112,.101],[.104,.062],[.071,.018],[0,.017]],k,26);
   ring(table,x,y+.127,z,.117,.009,0x294752,Q);
   ring(table,x,y+.086,z,.116,.0055,0x354d56,Q);
   const side=i===0?-.021:0;
   rod(table,[x-.078+side,y+.144,z-.154],[x+.047+side,y+.144,z+.146],.008,ochre,7);
   rod(table,[x-.047+side,y+.144,z-.159],[x+.082+side,y+.144,z+.135],.008,ochre,7)
  }
  // Glass vacuum flask, soup pot with a bail, and a small bunch of dried asters.
  lathe(table,-.661,.891,.011,[[0,0],[.105,.004],[.109,.353],[.099,.378],[.06,.411],[.059,.436]],0x924939,21);
  cyl(table,-.661,1.343,.011,.099,.092,steel,.099,18);
  tube(table,[[-.732,1.253,0],[-.845,1.215,.0],[-.846,1.046,0],[-.734,1.008,0]],.023,ink,14);
  cyl(table,.667,1.036,-.004,.211,.29,steel,.213,30);
  cyl(table,.667,1.184,-.004,.228,.037,coal,.204,30);
  cyl(table,.667,1.216,-.004,.051,.057,walnut,.051,11);
  for(const j of sides)box(table,.667+j*.242,1.093,0,.101,.061,.109,ink,.017);
  const vase=0x697a6c;
  lathe(table,-.052,.912,0,[[0,0],[.081,0],[.093,.031],[.091,.177],[.047,.212],[.044,.299],[.051,.322]],vase,20);
  ring(table,-.052,1.232,0,.052,.006,ochre,Q);
  for(let i=0;i<7;i++){
   const j=(i-3)/3,x=-.052+.213*j,y=1.647+.07*r()-.169*j*j,z=.061*Math.cos(i*3.);
   tube(table,[[-.049,1.175,0],[-.052+.021*j,1.26,0],[x*.72,1.421,z*.7],[x,y,z]],.006,0x786435,11);
   const flower=group(table,x,y,z,.327*Math.sin(i));
   flower.rotation.z=-j*.847;
   const tint=i%2?0xc6843c:0xe0c68f;
   for(let k=0;k<8;k++){
    const a=k*tau/8;
    const petal=ball(flower,.041*Math.sin(a),.041*Math.cos(a),0,.014,.032,.012,tint,7);
    petal.rotation.z=-a
   }
   ball(flower,0,0,.007,.029,.028,.017,0x693c1a,8);pack(flower,.166,true)
  }
  pack(table,.115,true);
  // Soft contacts under the bowls, vase, pot and flask. One alpha map
  // lies over both the slats and the woven strip, below the visible rims.
  const contact=canvasMap(768,256,(c,w,h)=>{
   const shadow=(x,z,r)=>{
    const a=w*(.5+x/3.09),b=h*(.5+z/1.106);
    const f=c.createRadialGradient(a,b,r*.237,a,b,r);
    f.addColorStop(0,'#0c0704c9');f.addColorStop(.47,'#1a09056e');f.addColorStop(1,'#10090000');
    c.fillStyle=f;c.fillRect(a-r,b-r,r*2,r*2)
   };
   for(const [x,z] of places)shadow(x,z,43);
   shadow(-.661,.011,51);shadow(-.052,.0,49);shadow(.667,-.004,81)
  });
  surface(mess,0,.921,0,3.09,1.106,basic(0xffffff,{map:contact,transparent:true,depthWrite:false}),0,-Q);
  const shade=group(east,.455,1.98,-.467);
  rod(shade,[0,.089,0],[0,1.094,0],.016,coal);
  cyl(shade,0,.061,0,.219,.138,green,.061,19);
  cyl(shade,0,.008,0,.209,.029,enamel,.21,19);
  cyl(shade,0,.186,0,.058,.123,coal,.058,10);pack(shade,.122,true);
  const supper=signal(shade,0,-.073,0,.092,amber,1,.021);
  const cast=spill(shade,-.296,-.137,.118);
  const post=group(root),lamp=group(post);
  cyl(lamp,0,-1.412,0,.074,2.302,steel,.068,14);
  cyl(lamp,0,floor+.386,0,.147,.803,green,.122,14);
  box(lamp,0,-.714,.04,.534,.801,.413,green,.031);
  box(lamp,0,-.727,.253,.466,.674,.041,0x465550,.024);
  const code=stencil(lamp,0,-.625,.279,.394,.178,'R   07','#263333','#ffeaca',0,.254);
  for(let i=0;i<5;i++)box(lamp,0,-.797-.039*i,.28,.327,.027,.062,coal);
  for(const j of sides){
   bolt(lamp,.187*j,-.483,.276,.021);
   box(lamp,j*.312,-.817,-.039,.123,.172,.196,ink,.033)
  }
  cyl(lamp,0,-.279,0,.306,.159,coal,.334,26);
  cyl(lamp,0,-.197,0,.3,.034,ochre,.302,23);
  cyl(lamp,0,.321,0,.347,.157,green,.279,26);
  cyl(lamp,0,.242,0,.371,.036,steel,.371,26);
  for(let i=0;i<10;i++){
   const x=.275*Math.sin(i*tau/10+.314),z=.275*Math.cos(i*tau/10+.314);
   rod(lamp,[x,-.194,z],[x,.244,z],.015,steel,9)
  }
  for(let i=0;i<4;i++)ring(lamp,0,-.143+i*.108,0,.279,.009,steel,Q);
  cap(lamp,0,.401,0,.689,.149,.67);
  const beacon=signal(post,0,.007,0,.186,amber,.906,.143,.73);
  pack(lamp);
  const cross=group(root,-5.615,-.596,-1.648,.516);
  for(const j of sides){
   box(cross,j*.811,-.924,-.073,.102,2.084,.141,steel);
   bolt(cross,j*.811,.209,.059,.029);bolt(cross,j*.811,-.214,.059,.029)
  }
  box(cross,0,0,0,2.132,.691,.124,oxide,.024);
  const badge=stencil(cross,0,0,.07,2.086,.646,'救 援 站   07','#753b30','#eee1c4',0,.418);
  fringe(cross,0,-.352,.071,2.116,.464);cap(cross,0,.344,0,2.227,.187,.224);
  pack(cross);
  // Independent branch cables terminate on supply boxes, with a strain
  // relief at either end. They do not stretch toward a failed roof.
  for(const j of sides){
   const x=j*(j<0?1.421:1.051),z=-1.637;
   box(fixed,x,floor+.671,z,.819,1.324,.738,0x4d594e,.063);
   box(fixed,x,floor+1.321,z,.854,.068,.811,steel,.023);
   for(let i=0;i<6;i++)box(fixed,x-.252+i*.102,floor+.911,z+.367,.041,.359,.067,coal);
   box(fixed,x-j*.412,floor+1.053,z+.06,.134,.136,.174,ink);
   cap(root,x,floor+1.345,z,.926,.391,.91);
   tube(fixed,[[j*.287,-.83,-.076],[j*.471,-.894,-.249],[j*(j<0?.776:.543),-1.587,-1.074],[x-j*.409,floor+1.053,z+.06]],.028,coal,19);
   signal(root,x,floor+1.221,z+.392,.038,sea,.78,.017)
  }
  const banks=group(root,0,floor-.023,0);
  for(let i=-3;i<=3;i++){
   const x=i*2.671;
   box(fixed,x,floor+.287,1.09,2.545,.551,.696,steel,.061);
   box(fixed,x,floor+.719,1.09,2.54,.491,.336,0x918b7d,.047);
   stripes(root,x,floor+.726,1.286,2.446,.234);
   bollard(fixed,x+1.271,floor,1.311);
   cap(root,x,floor+.97,1.094,2.618,.226,.46);
   bank(banks,x+.34,0,1.761,3.99,.693+r()*.414,1.36+r()*.71,r()*7);
   bank(banks,x,0,-2.611,4.111,i<0?1.236:.518,1.936,r()*5)
  }
  bank(banks,-4.44,0,-2.917,6.083,1.419,3.432,4.1);
  bank(banks,-.347,0,-.178,5.04,.423,2.416,2.3);
  pack(banks,.04);
  updates.push(settle);
  updates.push((t,done,water)=>{
   const {snow,rime}=layAge;
   depth.value=snow;light.value=done?1:.129;
   banks.scale.y=.046+.954*snow;
   beacon.voltage=done?1:1-.67*rime;
   badge.value=done?.391:0;code.value=done?.667:0;
   const flooded=T.MathUtils.smoothstep(water,.121,.561);
   distressLamp.voltage=flooded*(done?.98:.562+.385*Math.cos(t*2.273));
   supper.voltage=(done?.98:.41)*(1-flooded);
   // Transfer the pool of light to the snow above the high-water mark.
   if(flooded>.5)castHigh((done?1.103:.126)*distressLamp.voltage*(2*flooded-1));
   else cast((done?1.51:.054)*(1-2*flooded))
  })
 }
}
