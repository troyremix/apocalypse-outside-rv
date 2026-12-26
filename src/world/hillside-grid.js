// Local service network above the existing dam. Game state is read-only here.
let firGrid;
function buildFirGrid(pack,glowMap,stencil,barrier,damSegments){
 const world=group(barrier),fixed=group(world);
 barrier.updateMatrix();world.matrixAutoUpdate=false;world.matrix.copy(barrier.matrix).invert();
 const hubs=[V(-5.42,1.61,-13.27),V(-1.72,5.22,-21.94),V(10.72,4.27,-20.85)];
 const lanes=[0,0,0],heat=[0,0,0,0,0],step=T.MathUtils.smoothstep;
 const concrete=0x756f67,rust=0x83553d,brass=0x9e865d,tin=0x5e6768,coal=0x2b3336,slate=0x495556,cedar=0x715444,umber=0x473934,pale=0xb9b9ae;
 const clocks={value:0},litPump={value:0},litHall={value:0},litTown={value:0};
 let seed=512707,seconds=0,heading=0,playing=false,previous=null,unit=0,active=false;
 const r=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
 const cube=(...a)=>box(fixed,...a),post=(...a)=>cyl(fixed,...a),bar=(a,b,r,c)=>rod(fixed,a,b,r,c,7);
 function rail(x,y,z,w){
  for(const h of [.49,.9])cube(x,y+h,z,w,.039,.041,tin);
  const n=Math.ceil(w/1.25);
  for(let i=0;i<=n;i++)cube(x-w*.5+i*w/n,y+.45,z,.044,.919,.046,slate)
 }
 // All lit panes and pilot lamps share a room atlas and one depth-tested draw.
 const rooms=neighbourRooms(),glass=canvasMap(768,448,c=>{
  c.fillStyle='#fff';c.fillRect(0,0,768,448);
  for(let i=0;i<7;i++)c.drawImage(rooms[i].image,(i%4)*192,Math.floor(i/4)*224)
 });
 for(const x of rooms)x.dispose();
 const panes=[],auras=[],mist=[];
 function lit(x,y,z,w,h,zone,delay,index=7,power=1,tone=0xffbc77,halo=0){
  const data={x,y,z,w,h,index,zone,delay,power,color:new T.Color(tone),phase:r()*tau};
  panes.push(data);if(halo)auras.push({...data,z:z+.046,w:halo,h:halo,index:7});return data
 }
 function room(x,y,z,w,h,zone,delay,style=0,strength=1){
  cube(x,y,z,w+.134,h+.129,.106,coal);
  lit(x,y,z+.057,w,h,zone,delay,style%7,strength,0xffb972,w*2.8);
  cube(x,y+.156*h,z+.096,w+.027,.033,.044,tin);
  cube(x,y,z+.091,.041,h+.024,.046,coal);
  cube(x,y-h*.5-.08,z+.041,w+.194,.062,.245,concrete)
 }
 function lamp(x,y,z,zone,delay,tone=0xffbc74,glare=2.1){
  post(x,y+.147,z,.182,.084,coal,.091,9);
  post(x,y-.106,z,.103,.042,tin,.101,9);
  lit(x,y,z+.039,.155,.186,zone,delay,7,1.57,tone,glare)
 }
 function buildLayer(data,glow){
  const positions=[],uv=[],mapUV=[],indices=[];
  data.forEach(({x,y,z,w,h,index},i)=>{
   const j=i*4;
   for(let [u,v] of [[0,0],[1,0],[1,1],[0,1]]){
    positions.push(x+(u-.5)*w,y+(v-.5)*h,z);uv.push(u,v);
    mapUV.push(((index%4)+.016+.968*u)/4,(1-Math.floor(index/4)+.014+.972*v)/2)
   }
   indices.push(j,j+1,j+2,j,j+2,j+3)
  });
  const geo=new T.BufferGeometry(),rgb=new T.BufferAttribute(new Float32Array(positions.length),3);
  rgb.setUsage(T.DynamicDrawUsage);
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(glow?uv:mapUV,2));geo.setIndex(indices);geo.setAttribute('energy',rgb);
  const m=new T.ShaderMaterial({
   uniforms:{art:{value:glow?glowMap:glass},dusk:horizon.night},
   transparent:glow,depthWrite:!glow,blending:glow?T.AdditiveBlending:T.NormalBlending,
   vertexShader:'attribute vec3 energy; varying vec2 v; varying vec3 tint; void main(){v=uv;tint=energy;gl_Position=projectionMatrix*viewMatrix*modelMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 v; varying vec3 tint; uniform sampler2D art;uniform float dusk;void main(){vec4 a=texture2D(art,v);gl_FragColor='+(glow?'vec4(tint,a.a*.47)':'vec4(vec3(.049,.063,.068)*(1.-.933*dusk)+a.rgb*tint,1.)')+';}'
  });
  const layer=new T.Mesh(geo,m);world.add(layer);
  return (t,night)=>{
   const fade=.81+.37*night;
   for(let i=0;i<data.length;i++){
    const p=data[i],color=p.color;
    let f=heat[p.zone];
    if(p.zone===4)f=step(seconds,p.delay,p.delay+.49);
    else if(p.zone<=2)f=step(f,p.delay,Math.min(.99,p.delay+.195));
    const power=p.power*f*fade*(.968+.026*Math.sin(.886*t+p.phase));
    for(let j=0;j<4;j++)rgb.setXYZ(4*i+j,color.r*power,color.g*power,color.b*power)
   }
   rgb.needsUpdate=true
  }
 }
 // Pump annex on piles. A steel intake and a clear inspection bay leave the spillways visible.
 const px=-5.42,pz=-13.27;
 for(const s of [-1,1]){
  const x=px+2.32*s;
  cube(x,-1.44,pz-1.38,.64,4.25,2.96,concrete);
  cube(x,-.72,pz+.19,.37,2.52,.42,slate);
  bar([x,-1.351,pz+.22],[px,0,pz+.22],.094,tin);
  cube(x,1.58,pz-.15,.257,3.25,.37,slate);
  cube(x,1.58,pz-2.742,.22,3.25,.213,slate);
  for(const y of [.41,2.72])cube(x,y,pz+.05,.295,.122,.158,rust)
 }
 cube(px,.099,pz-1.18,5.72,.39,3.706,concrete);
 cube(px,.008,pz+.687,5.824,.145,.134,slate);
 cube(px,1.737,pz-2.793,5.348,3.006,.27,slate);
 cube(px+1.45,1.56,pz-1.377,1.645,2.649,2.324,concrete);
 cube(px,3.091,pz-1.316,5.789,.207,3.704,coal);
 cube(px,3.239,pz-1.316,5.988,.093,3.88,tin);
 for(let j=0;j<15;j++)cube(px-2.803+j*.401,3.309,pz-1.316,.029,.04,3.798,slate);
 for(let k=0;k<4;k++)cube(px+1.75,3.34+k*.132,pz-1.794,1.18,.087,.897,tin);
 for(const s of [-1,1]){
  const x=px+s*2.611;
  post(x,2.206,pz+.25,.046,3.981,tin,.039,8);lamp(x,4.102,pz+.25,0,s>0?.27:.12);
 }
 room(px+1.522,1.735,pz-.201,1.24,1.43,0,.16,2);
 stencil(fixed,px+1.542,2.773,pz-.013,1.434,.396,'水 泵 房','#433f36','#efdec1');
 for(let j=0;j<3;j++){
  const x=px-1.896+j*.37;
  post(x,1.517,pz-1.46,.121,2.452,rust,.121,11);
  for(const h of [.82,1.92])post(x,h,pz-1.46,.149,.104,slate,.15,12);
  lit(x,2.61,pz-1.07,.132,.084,0,.13*j,7,1.63,0xa4d6bd,1.218)
 }
 const fanX=px-.486,fanY=1.564;
 post(fanX,fanY,pz-.557,1.034,1.04,coal,1.034,36,Q);
 for(const [radius,d,c] of [[1.03,.091,tin],[.966,.033,rust],[.82,.024,slate]])ring(fixed,fanX,fanY,pz+.05,radius,d,c);
 lit(fanX,fanY,pz+.033,1.341,1.341,0,.16,7,.37,0xf69750,2.61);
 for(let j=0;j<16;j++){
  const a=tau*j/16;
  post(fanX+Math.cos(a),fanY+Math.sin(a),pz+.142,.041,.061,brass,.038,6,Q)
 }
 const rot=group(world,fanX,fanY,pz+.162);
 for(let j=0;j<11;j++){
  const a=tau*j/11;
  box(rot,.56*Math.cos(a),.56*Math.sin(a),0,.677,.173,.075,tin).rotation.set(.49,0,a+.294,'ZXY');
  box(rot,.837*Math.cos(a),.837*Math.sin(a),.066,.117,.148,.017,brass).rotation.z=a+.294
 }
 cyl(rot,0,0,.051,.262,.211,slate,.167,23,Q);cyl(rot,.051,.008,.165,.054,.013,rust,.054,8,Q);pack(rot);
 for(const a of [-1,1])bar([fanX-.76,fanY+a*.71,pz+.308],[fanX+.76,fanY-a*.71,pz+.308],.029,coal);
 rail(px,.283,pz+.593,5.406);
 for(let k=0;k<2;k++){
  const x=px+1+k*.834;
  tube(fixed,[[x,.52,pz-.82],[x,-.237,pz-.643],[x,-.462,pz+.316],[x,-.485,pz+.863]],.338,tin,12);
  post(x,-.481,pz+.844,.418,.102,slate,.418,20,Q);
  post(x,-.481,pz+.912,.29,.059,coal,.29,20,Q)
 }
 // Service lines climb from the generator to the old control room.
 for(const s of [-1,1]){
  const x=px-2.7+s*.132;
  tube(fixed,[[x,3.35,pz-2.03],[x-.17,3.283,-18.451],[-6.37+s*.14,4.017,-23.38]],.026,coal,14);
  post(x,3.139,pz-2.03,.044,1.29,tin,.044,8)
 }
 // Additional windows belong to the central turbine control room, behind its original rail.
 damSegments[4].updateWorldMatrix(true,false);
 for(let j=-3;j<=3;j++){
  if(j===-1)continue;
  const v=damSegments[4].localToWorld(V(j*.61,10,1.872));
  lit(v.x,v.y,v.z,.477,.903,3,.02,(j+4)%7,.998,0xffc184,1.72)
 }
 // Mountain cableway. The paired cabins follow the same sagging carrying ropes as their wheels.
 const start=V(-2.91,6.29,-21.626),end=V(17.9,12.38,-23.47);
 function along(t,track){
  const point=start.clone().lerp(end,t);
  point.y-=3.76*t*(1-t);point.z+=track;
  return point
 }
 const deck=-22.135;
 for(const x of [-3.74,.667]){
  cube(x,-.567,deck,.491,8.02,2.223,concrete);
  cube(x,1.14,deck+.94,.692,.41,.527,slate);
 }
 cube(-1.64,3.532,deck,5.655,.319,2.435,concrete);
 cube(-1.64,4.44,deck-.77,5.04,2.09,1.109,slate);
 cube(-1.64,6.778,deck,5.917,.329,2.821,coal);
 cube(-1.64,6.981,deck,6.032,.091,2.931,tin);
 for(let j=0;j<6;j++)cube(-4.3+j*1.022,6.283,deck-.537,.161,1.147,.221,tin);
 for(let k=0;k<2;k++)room(-3.47+k*1.325,4.777,deck-.16,1.166,1.122,1,.056+.149*k,1+k);
 for(const x of [-4.11,.955]){
  cube(x,5.13,deck+1.01,.144,3.149,.156,slate);
  bar([x,5.53,deck+.964],[x+(x<0?.859:-.859),6.639,deck+.966],.046,concrete);
  lamp(x,5.861,deck+1.14,1,x<0?.21:.37)
 }
 rail(-1.59,3.706,deck+1.169,5.609);
 bar([-3.74,.16,deck+1.018],[.666,3.325,deck+1.018],.117,slate);
 bar([.666,.16,deck+1.013],[-3.74,3.325,deck+1.013],.117,slate);
 stencil(fixed,-1.93,6.755,deck+1.435,2.35,.513,'枞 林 索 道','#344242','#e1dac6');
 for(let j=0;j<2;j++){
  const x=-3.193+j*1.438;
  post(x,6.093,deck+.396,.266,.207,coal,.266,15,Q);
  ring(fixed,x,6.093,deck+.502,.215,.026,brass,0,0,tau,15)
 }
 const cars=[];
 for(const track of [0,-1.115]){
  const cabin=group(world),hull=group(cabin);
  for(const dy of [0,.218]){
   const line=Array.from({length:12},(_,j)=>{const p=along(j/11,track);p.y+=dy;return p.toArray()});
   tube(fixed,line,dy?.017:.033,coal,33)
  }
  for(const x of [-.174,.174]){
   cyl(hull,x,.076,0,.085,.141,tin,.085,9,Q);barT([x,-.041,0],[0,-.424,0],.03)
  }
  function barT(a,b,d){rod(hull,a,b,d,coal,7)}
  box(hull,0,-1.675,0,1.45,.416,.841,track?rust:0x92472c,.059);
  box(hull,0,-1.839,0,1.476,.104,.872,coal);
  box(hull,0,-1.494,0,1.456,.072,.852,pale);
  box(hull,0,-.493,0,1.525,.124,.947,tin,.046);
  for(const x of [-.685,0,.685]){
   box(hull,x,-.991,.41,.048,1.074,.04,coal);
   box(hull,x,-.991,-.377,.034,1.043,.039,slate)
  }
  for(const s of [-1,1]){
   box(hull,.684*s,-1.011,0,.04,.951,.853,slate);
   box(hull,.484*s,-.966,.407,.029,.937,.022,tin)
  }
  box(hull,0,-1.008,.416,1.397,.034,.036,tin);pack(hull);
  const lampM=basic(0xfdbf75);
  box(cabin,0,-1.02,.37,1.367,.957,.033,lampM);
  const shape=group(cabin);
  for(const x of [-.38,.17]){
   ball(shape,x,-1.004,.396,.104,.126,.083,coal,9);
   ball(shape,x,-1.282,.398,.181,.215,.074,coal,9)
  }
  pack(shape).material=basic(0x262421);
  cars.push({cabin,lampM,track})
 }
 for(let k=0;k<2;k++){
  const x=17.1+1.54*k;
  cube(x,10.128,-23.942,.186,5.343,.231,slate);
  bar([x,9.381,-23.94],[17.875,12.35,-23.94],.083,coal)
 }
 cube(17.865,12.801,-23.937,3.413,.282,2.072,slate);
 cube(17.865,10.117,-23.937,3.411,.303,2.147,concrete);
 lamp(17.037,12.413,-22.85,1,.495);
 // Fir ridge and the inhabited terrace. Surface weather and snow are shaded by the dam pass.
 function fir(x,y,z,h){
  post(x,y+h*.269,z,h*.024,h*.566,umber,h*.009,6);
  const p=[],n=[];
  for(let j=0;j<10;j++){
   const a0=.217*j+r(),base=y+(.118+j*.079)*h,rad=h*(.202-.0158*j),tip=base+.187*h;
   const corners=[];
   for(let m=0;m<20;m++){
    const a=a0+m/20*tau,s=rad*((m%2?.54:.82)+.315*r());
    corners.push([x+s*Math.cos(a),base-s*(.125+.491*r()),z+s*Math.sin(a)])
   }
   for(let m=0;m<20;m++){
    const a=a0+(m+.5)/20*tau;
    p.push(x,tip,z,...corners[(m+1)%20],...corners[m]);
    for(let k=0;k<3;k++)n.push(.762*Math.cos(a),.632+.095*r(),.762*Math.sin(a))
   }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));
  mesh(fixed,geo,r()>.5?0x203131:0x2b3935,0,0,0)
 }
 // Sandstone faces share a warped silhouette at every coincident vertex.
 function outcrop(){
  const geo=new T.DodecahedronGeometry(1,1),v=geo.attributes.position;
  for(let i=0;i<v.count;i++){
   const x=v.getX(i),y=v.getY(i),z=v.getZ(i);
   const r=1.+.086*Math.sin(9.31*x+4.1*z)*Math.cos(7.26*y)+.063*Math.sin(x*3.54+y*3.19+z*4.43);
   v.setXYZ(i,x*r,y*r,z*r)
  }
  geo.computeVertexNormals();return geo
 }
 // Three ribbons of rocky terrain, with terraces cut into a sloping face.
 function ridge(points,back){
  const shape=new T.Shape();shape.moveTo(points[0][0],-3);
  for(const q of points)shape.lineTo(...q);
  shape.lineTo(points.at(-1)[0],-3);shape.closePath();
  const geo=new T.ExtrudeGeometry(shape,{depth:6.3,bevelEnabled:false});
  mesh(fixed,geo,0x545952,0,0,back-6.3);
  for(let i=1;i<points.length;i++){
   const [x0,y0]=points[i-1],[x1,y1]=points[i];
   for(let j=0;j<(x1-x0)*1.38;j++){
    const f=r(),x=lerp(x0,x1,f),y=lerp(y0,y1,f);
    const b=mesh(fixed,outcrop(),r()>.5?0x424a46:0x585c56,x,y-.68,back+r()*.34);
    b.scale.set(.71+r()*.614,.619+r()*.68,.472+r()*.619);b.rotation.z=r()*.51
   }
  }
 }
 ridge([[6.1,-1.92],[8.67,2.57],[13.88,2.61],[15.333,4.58],[18.76,5.62],[22,4.37],[29.56,8.27],[34,7.9]],-21.45);
 ridge([[8.91,1.18],[12.149,5.113],[16.522,6.65],[19.631,9.377],[24.42,10.72],[27.784,12.862],[33,13.6],[44.33,15.81]],-26.79);
 ridge([[8.18,3.54],[13.33,8.961],[18.388,9.9],[25.78,13.716],[33.27,16.748],[45.86,17.2]],-34.171);
 // Chalets have deep gables, carved lintels, vented chimneys and small covered balconies.
 function chalet(x,y,z,w,h,style,delay){
  const hall=style===0,zone=hall?2:4,depth=w*.647;
  cube(x,y-.643,z-depth*.5,w+.512,1.43,depth+.584,concrete);
  cube(x,y+h*.5,z-depth*.5,w,h,depth,style%2?cedar:umber);
  for(let i=0;i<9;i++)cube(x,y+.13+i*h/9,z+.023,w+.061,.054,.069,cedar);
  const rise=w*.275;
  for(let i=0;i<10;i++)cube(x,y+h+(i+.5)*rise*.1,z-depth*.5,w*(1-i*.1),rise*.11,depth,umber);
  for(const s of [-1,1]){
   cube(x+s*w*.257,y+h+rise*.453,z-depth*.5,w*.664,.174,depth+1.067,tin).rotation.z=-s*.507;
   bar([x+s*w*.548,y+h-.144,z+.47],[x,y+h+rise,z+.47],.078,umber);
   cube(x+s*w*.471,y+h*.479,z+.151,.125,h,.116,cedar);
   if(hall)cube(x+s*w*.456,y+h*.486,z+.649,.153,h,.17,umber)
  }
  cube(x,y+h-.031,z+.177,w+.305,.106,.511,cedar);
  cube(x,y-.036,z+.365,w+.492,.14,1.178,slate);
  cube(x+w*.321,y+h+.667,z-.978,.401,1.644,.525,concrete);
  cube(x+w*.321,y+h+1.49,z-.978,.526,.118,.612,coal);
  mist.push([x+w*.321,y+h+1.51,z-.978,hall?2:4,delay]);
  const cols=hall?5:3,d=w*.842/cols;
  for(let j=0;j<cols;j++){
   const u=x+(j-(cols-1)*.5)*d;
   room(u,y+h*.506,z+.095,d*.842,h*.484,zone,delay+j*(hall?.089:.094),style*2+j,hall?1.32:1.15);
  }
  room(x,y+h+rise*.314,z+.103,w*.157,rise*.445,zone,hall?.58:delay+.467,style+4,1.39);
  if(hall){
   stencil(fixed,x,y+h-.05,z+.458,2.835,.475,'山 林 救 援 厅','#35483e','#ecdfc1');
   rail(x,y+.027,z+.818,w+.311);
   for(const s of [-1,1])lamp(x+s*w*.465,y+h*.821,z+.788,2,.29);
   cube(x-w*.4,y+h+.656,z+.087,.607,.63,.113,slate);cube(x-w*.4,y+h+.394,z+.055,.053,.773,.077,tin);
   for(const s of [-1,1])lit(x-w*.4,y+h+.656,z+.154,s>0?.423:.128,s>0?.128:.423,2,.13,7,1.038,0xf1d8b9,.881);
  }
 }
 chalet(10.816,2.627,-20.971,5.41,2.675,0,.047);
 const villages=[[15.1,6.61,-27.012,3.977,2.363],[19.737,9.102,-27.156,4.24,2.467],[23.979,10.678,-27.021,3.875,2.187],[18.637,10.55,-34.41,4.177,2.311],[24.211,13.184,-34.459,4.973,2.523],[30.59,15.802,-34.71,4.533,2.626]];
 villages.forEach((p,i)=>chalet(...p,i+1,15.726+i*.558));
 for(const [x,y,z,h] of [[6.422,-.4,-22.17,4.913],[7.51,1.322,-21.84,5.39],[13.46,2.355,-21.637,4.564],[14.47,3.663,-22.218,5.022],[16.88,5.286,-23.851,5.509],[20.928,4.86,-23.468,5.677],[14.584,7.834,-31.8,5.944],[17.49,8.243,-29.31,4.384],[21.63,9.427,-28.163,6.731],[23.049,11.878,-31.759,4.138],[25.322,12.04,-29.371,6.91],[27.483,12.53,-31.183,7.37],[29.559,12.621,-30.588,6.882],[11.57,6.112,-35.573,6.885],[13.562,8.654,-36.602,5.682],[15.473,9.712,-37.343,6.63],[21.39,11.291,-36.925,5.544]])fir(x,y,z,h);
 // Service path lights are physically spaced along the hill, independently of the original dam rail.
 const path=[[-1.417,3.671,-20.84],[2.278,3.111,-21.473],[5.932,2.433,-20.42],[8.015,2.116,-19.983],[10.638,2.04,-19.981],[13.11,2.147,-19.981],[14.857,4.34,-21.543],[15.291,6.142,-23.37],[13.927,7.792,-27.17],[15.74,8.816,-29.36],[18.844,9.656,-30.67],[21.337,10.902,-31.866],[23.885,12.004,-33.526]];
 const foot=path.map(a=>V(...a));
 for(let i=1;i<path.length;i++){
  const a=foot[i-1],b=foot[i];
  const center=a.clone().lerp(b,.5),d=b.clone().sub(a);
  const deck=cube(center.x,center.y,center.z,d.length()+.044,.13,.59,slate);
  deck.quaternion.setFromUnitVectors(V(1,0,0),d.clone().normalize());
  for(const u of [0,.5]){
   const x=a.clone().lerp(b,u);
   post(x.x,x.y+.394,x.z+.126,.039,.814,tin,.035,6);
   lamp(x.x,x.y+.847,x.z+.137,4,10.608+(i-1+u)*.572,0xffbf6e,1.886);
  }
  if(i<4)cube(a.x,1.036,a.z,.21,4.002,.31,concrete);
  bar([a.x,a.y+.643,a.z+.14],[b.x,b.y+.643,b.z+.14],.025,slate)
 }
 // Broken retaining stones follow the river edge, in front of the upper timber platforms.
 for(let j=0;j<72;j++){
  const x=7+r()*14;
  const high=Math.min(3.25,Math.max(0,(x-7)*.764)),level=r()*high;
  const b=mesh(fixed,outcrop(),[0x515752,0x535c59,0x6a6761][j%3],x,-1.95+level,-18.95-level*.54-r()*.71);
  b.scale.set(.43+r()*1.022,.27+r()*.76,.78+r()*.841);b.rotation.set(.146+r()*.28,.39-r()*.818,.274-r()*.518)
 }
 for(const [x,y,z,h] of [[7.22,-.6,-20.004,3.419],[8.218,-.2,-19.891,2.479],[12.312,-.46,-19.497,2.21],[13.87,.541,-20.074,2.731],[15.128,1.32,-20.082,3.104],[15.977,1.03,-20.013,4.203],[16.663,1.7,-20.364,3.29]])fir(x,y,z,h);
 for(const x of [-.94,1.27]){
  post(px+x,.728,pz+.602,.043,.893,rust,.043,7);
  cube(px+x,.943,pz+.61,.142,.081,.095,brass)
 }
 for(const h of [.33,.63,.93,1.23,1.53,1.83,2.13,2.43,2.73])cube(px-2.222,h,pz+.227,.453,.041,.057,brass);
 for(const i of [-1,1])post(px-2.222+i*.208,1.621,pz+.206,.027,2.923,tin,.027,8);
 const uniforms=pack(fixed,.19).material.uniforms;
 // Drainage streams: two round jets leave the pump housings horizontally and fall into the current.
 const env={...horizon,clock:clocks,pump:litPump,hall:litHall,town:litTown,river:uniforms.seaLevel,rain:climate};
 const spoutMaterial=new T.ShaderMaterial({
  uniforms:env,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`uniform float clock,pump;varying vec2 v;varying vec3 world;
  void main(){
   v=uv;float q=uv.y,theta=uv.x*6.2831853,ht=1.081*q;
   float flow=.12+.88*pump;
   float radius=(.242-.074*q+.032*sin(theta*7.+q*47.-clock*18.)+.073*q*q)*flow;
   vec3 p=vec3(radius*cos(theta),radius*sin(theta)-1.738*ht*ht,ht*flow+.016*sin(theta*5.+q*22.));
   vec4 point=modelMatrix*vec4(p,1.);world=point.xyz;
   gl_Position=projectionMatrix*viewMatrix*point;
  }`,
  fragmentShader:skyParams+`
   uniform float clock,pump,river;varying vec2 v;varying vec3 world;
   void main(){
    if(world.y<river-.096)discard;
    vec2 a=vec2(v.x*17.,v.y*7.3-clock*6.83);
    float n=wn(a)*.37+wn(a*2.47)*.34+wn(a*vec2(5.,3.274))*.29;
    float glisten=smoothstep(.4,.77,n)*.466+.184*v.y;
    vec3 col=noct(vec3(.127,.173,.197)+vec3(glisten)*.826);
    col+=vec3(.35,.235,.084)*(.061+.31*night)*glisten+.18*arc;
    gl_FragColor=vec4(col,(.53+.29*n)*pump);
   }`
 });
 const jets=[];
 for(let i=0;i<2;i++){
   const jet=mesh(world,new T.PlaneGeometry(1,1,16,14),spoutMaterial,px+1+.834*i,-.481,pz+.93);
   jet.frustumCulled=false;jet.renderOrder=2;jets.push(jet)
 }
 const sheen=new T.ShaderMaterial({uniforms:env,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:geomV,fragmentShader:skyParams+`
  varying vec3 wp;uniform float clock,pump,hall,town,river;
  void main(){
   vec2 a=wp.xz,st=a*vec2(2.981,12.29)+vec2(clock*.423,-clock*1.78);
   float eddy=.48*wn(st)+.32*wn(st*2.62)+.2*wn(st*5.83);
   float grain=wn(st*vec2(1.87,5.417)-clock*.943);
   float trail=smoothstep(.51,.956,eddy+.21*grain);
   vec2 d=a-vec2(-4.,-11.47);
   float wash=exp(-d.x*d.x*1.81-d.y*d.y*2.869)*pump*(1.-smoothstep(-1.05,-.38,river));
   vec2 eye=normalize(a-cameraPosition.xz);float ripple=eddy-.51;
   float sca=dot(eye,vec2(.936,-.352))+.137*ripple;
   float scb=dot(eye,vec2(.894,.45))+.153*ripple;
   float hydro=exp(-sca*sca*256.)*smoothstep(-12.,-7.4,a.y)*pump;
   float inn=exp(-scb*scb*168.)*smoothstep(-20.,-8.,a.y)*(hall+town*.262);
   float reflectance=(.115+.72*night)*trail*trail;
   vec3 glow=vec3(.83,.426,.16)*reflectance*(hydro+inn*.861);
   glow+=vec3(.65,.71,.75)*wash*(grain+eddy-.47)*(.91-.656*night);
   float edge=smoothstep(-18.5,-12.49,a.y)*(1.-smoothstep(-5.,-2.5,a.y));
   gl_FragColor=vec4(max(vec3(0.),glow),edge);
  }`
 });
 const reflection=surface(world,0,-1.958,-10.541,22.16,15.98,sheen,0,-Q);
 reflection.renderOrder=1;
 // Fine smoke rising from the first kettle and the chimneys above the snow line.
 const wisps=group(world);
 const vapour=new T.ShaderMaterial({uniforms:env,transparent:true,depthWrite:false,
  vertexShader:`varying vec2 v;varying vec3 w;void main(){w=(modelMatrix*vec4(position,1.)).xyz;
    v=uv;gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:skyParams+`
   varying vec2 v;varying vec3 w;uniform float clock,hall,town,rain;
   void main(){
    vec2 a=v*vec2(7.45,4.3)+vec2(w.z*.044+clock*.49,-clock*.76);
    float n=wn(a)*.43+wn(a*1.96)*.311+wn(a*4.02)*.21;
    float width=.031+v.y*.222;
    float d=(v.x-.558+.284*v.y+.294*(n-.47)*v.y)/width;
    float alpha=exp(-d*d*1.32)*smoothstep(.15,.759,n)*pow(max(0.,1.-v.y),1.36);
    alpha*=w.z>-26.?hall:town;
    if(alpha<.004)discard;
    gl_FragColor=vec4(mix(vec3(.635,.684,.732),vec3(.143,.133,.119),night),alpha*(.82-.39*rain));
   }`
 });
 const clouds=mist.map(([x,y,z])=>{const geo=new T.PlaneGeometry(3.18,3.84);geo.translate(x-.18,y+1.848,z);return geo});
 mesh(wisps,mergeGeometries(clouds),vapour,0,0,0).renderOrder=1;
 // Backlit figures are kept wholly inside their separate windows.
 const residents=[];
 function resident(x,y,z,scale,zone,span,side){
  const root=group(world,x,y,z),silhouette=group(root),arm=group(root,.146,.372,0);
  root.scale.set(scale,scale,.082);
  const pigment=basic(zone===2?0x3f302b:0x302a26);
  ball(silhouette,0,.201,0,.185,.287,.159,coal,11);
  ball(silhouette,0,.374,0,.196,.093,.154,coal,10);
  cyl(silhouette,.017,.457,0,.071,.137,coal,.062,8);
  ball(silhouette,.024,.589,0,.115,.148,.116,coal,12);
  ball(silhouette,.127,.572,0,.024,.034,.05,coal,8);
  ball(silhouette,.006,.674,0,.124,.079,.133,coal,11);
  if(side<0)ball(silhouette,-.098,.62,0,.078,.089,.11,coal,9);
  rod(silhouette,[-.122,.354,0],[-.208,.128,0],.059,coal,7);
  rod(arm,[0,0,0],[.135,-.156,0],.058,coal,8);
  rod(arm,[.135,-.156,0],[.28,-.053,0],.046,coal,8);
  ball(arm,.29,-.031,0,.055,.058,.063,coal,8);
  pack(silhouette).material=pigment;pack(arm).material=pigment;
  residents.push({root,arm,x,y,scale,zone,span,side,phase:r()*tau})
 }
 resident(px+1.52,1.139,pz-.125,1.326,0,.309,1);
 resident(-3.48,4.328,deck-.078,1.087,1,.19,-1);
 resident(9.892,3.427,-20.798,1.214,2,.134,1);
 resident(10.817,3.424,-20.798,.941,2,.131,-1);
 resident(11.722,3.421,-20.798,1.141,2,.117,-1);
 resident(19.656,9.79,-26.981,1.215,4,.142,1);
 // Accumulated snow falls from the lip of the pump house only as the motor first starts.
 const flakes=new T.BufferGeometry(),origin=[],params=[];
 for(let i=0;i<127;i++){
   origin.push(px-2.773+5.41*r(),3.233+r()*.078,pz+.67+r()*.137);
   params.push(r(),r(),r())
 }
 flakes.setAttribute('position',new T.Float32BufferAttribute(origin,3));flakes.setAttribute('params',new T.Float32BufferAttribute(params,3));
 const snowClock={value:3},tumble=new T.Points(flakes,new T.ShaderMaterial({
  uniforms:{...env,elapsed:snowClock},transparent:true,depthWrite:false,
  vertexShader:`uniform float elapsed;attribute vec3 params;varying float alpha;void main(){
    float t=max(0.,elapsed-params.x*.491);vec3 p=position;
    p+=vec3(-(.223+.437*params.y)*t,-4.87*t*t,(.145+params.z*.398)*t);
    alpha=(1.-smoothstep(.594,1.18,t))*step(params.x*.491,elapsed);
    gl_PointSize=1.62+5.44*params.z;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
  }`,fragmentShader:`uniform float night;varying float alpha;void main(){
    gl_FragColor=vec4(vec3(.82,.857,.888)*(1.-night*.74),alpha*(1.-smoothstep(.25,.5,length(gl_PointCoord-.5))));
  }`
 }));
 tumble.frustumCulled=false;world.add(tumble);
 let motorOn=false,previousTime=0;
 function activity(t,d){
  reflection.position.y=uniforms.seaLevel.value+.016;
  reflection.visible=heat[0]+heat[2]>.001&&uniforms.seaLevel.value<-.91;
  for(const jet of jets)jet.visible=heat[0]>.012&&uniforms.seaLevel.value<-.38;
  wisps.visible=heat[2]>.023;
  const rotating=heat[0]>.371;
  if(rotating&&!motorOn&&(playing||lanes[0]<.98))snowClock.value=0;
  motorOn=rotating;snowClock.value+=d;
  tumble.visible=snowClock.value<1.73&&wet<.27;
  for(const {root,arm,x,y,zone,scale,span,phase,side} of residents){
    const a=t*.73+phase;root.visible=heat[zone]>.588;
    if(!root.visible)continue;
    const walk=Math.sin(a);
    root.position.x=x+walk*span;root.position.y=y+.017*Math.cos(a*4.25);
    root.rotation.z=.043*Math.sin(a*1.29);
    root.scale.x=side*scale*(.84+.146*Math.sin(a));
    arm.rotation.z=zone===2?.53+.841*Math.sin(a*2.457):.24+.549*Math.sin(a*1.672)
  }
 }
 const updatePanes=buildLayer(panes,false),updateAuras=buildLayer(auras,true);
 function play(){seconds=0;playing=true;heading=0}
 function skip(){if(playing&&seconds<20)heading=13.55;seconds=20;playing=false}
 function connect(i){if(Number.isInteger(i)&&i>=0&&i<3)lanes[i]=0}
 firGrid={target:i=>(hubs[i]||hubs[0]).clone(),get run(){return seconds/20},lanes,connect,arrive:play,replay:play,skip};
 function restore(c){
  if(!playing){seconds=c.town?20:0;heading=c.town?14.24:0}
  unit=+c.unit;
  for(let j=0;j<3;j++)lanes[j]=+!!(c.circuits&(1<<j))
 }
 animators.push((t,dt)=>{
  const c=S.cove||{unit:false,circuits:0,town:false};
  const present=S.site===2&&!S.detour&&!tour.active;
  world.visible=present;
  if(previous!==c||!present){
   if(previous&&previous!==c||!present)playing=false;
   previous=c;restore(c)
  }
  if(!present){active=false;return}
  if(!active){restore(c);active=true;previousTime=0}
  const view=typeof coveView!=='undefined'&&coveView?.active?coveView:null;
  const pause=S.travel||(view?view.paused:terminal);
  const point=cabinNow(),real=previousTime?(point-previousTime)*.001:dt;
  previousTime=point;
  const d=pause?0:Math.min(.25,Math.max(0,real));
  clocks.value+=d;
  if(playing){seconds=Math.min(20,seconds+d);if(seconds>=20)playing=false}
  if(!playing&&!c.town)seconds=0;
  unit=c.unit?Math.min(1,unit+d*1.37):0;
  const warm=seconds>0||playing||c.town;
  for(let j=0;j<3;j++){
   const done=c.circuits&(1<<j);
   lanes[j]=done?Math.min(1,lanes[j]+d*.4):0;
   heat[j]=warm?step(seconds,[1.61,4.91,8.712][j],[4.53,7.989,11.362][j]):step(lanes[j],.06,.931)
  }
  heat[3]=warm?step(seconds,.21,1.62):unit*.802;heat[4]=step(seconds,15.3,19.63);
  const now=clocks.value,night=skyNight();
  updatePanes(now,night);updateAuras(now,night);
  litPump.value=heat[0];litHall.value=heat[2];litTown.value=heat[4];
  activity(now,d);rot.rotation.z+=d*heat[0]*6.256;
  heading+=d*heat[1];
  for(const {cabin,lampM,track} of cars){
   const u=(heading%40)/20;
   const progress=step(u<=1?u:2-u,.036,.952);
   cabin.position.copy(along(lerp(.133,.936,track?1-progress:progress),track));
   cabin.rotation.z=Math.sin(1.67*now+track)*.018*(.57+wet);
   lampM.color.setRGB(.043,.056,.064).multiplyScalar(1-.877*night);
   lampM.color.r+=heat[1]*1.636;lampM.color.g+=heat[1]*.792;lampM.color.b+=heat[1]*.226
  }
 });
}
