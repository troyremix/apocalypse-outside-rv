// The shipping crate sits on a physical roof. The bearing is shared with the aiming ray.
const fieldTargets=[V(-9.76,1.23,-19.04),V(2.17,.46,-11.04),V(4.4,3.17,-19.92)];
const fieldAim=fieldTargets;
function crosslights(pack,glowMap,stencil,lightship,damSegments){
 let n=29071;const r=()=>(n=Math.imul(n,16807)>>>0)/4294967296;
 const soot=0x292d30,pipe=0x535353,concrete=0x73736a,oxide=0x684538,steel=0x495356,paint=0x6a726c;
 const city=group(far),port=group(far),dam=group(far),post=group(city,-10.1,.59,-19.6,.113),annex=group(city,-17.51,-.33,-25.45,.211);
 const beams=[],signal=[],rows=[],river=[],rooms=neighbourRooms();
 function bulb(g,x,y,z,radius,scale,core=0xffba65){
  const face=basic(core),glare=new T.SpriteMaterial({map:glowMap,transparent:true,depthWrite:false,blending:T.AdditiveBlending,color:core});
  const ob=ball(g,x,y,z,radius,radius*1.23,radius,face,9);ob.castShadow=false;
  let halo=new T.Sprite(glare);halo.position.set(x,y,z+.071);halo.scale.set(scale,scale,1);g.add(halo);
  const light={face,glare,halo,ob,core};
  return light
 }
 function live(l,f){l.face.color.setHex(l.core).multiplyScalar(.064+f*2.9);l.halo.visible=f>.01;l.glare.opacity=f*.79}
 function tenancy(house,width,floors,glows){
  const g=group(house),w=width*1.62+.75;
  box(g,0,-floors*1.105,-1.94,w,2.21*floors,4.42,0x696967);
  box(g,0,-.083,-1.96,w+.2,.231,4.63,concrete);
  for(let i=0;i<floors;i++){
   const y=-i*2.21-1.19;
   box(g,0,y-.861,.383,w+.109,.132,.383,concrete);
   for(let j=0;j<width;j++){
    const x=(j-(width-1)*.5)*1.62;
    box(g,x,y,.327,1.27,1.46,.08,pipe);
    box(g,x,y,.376,1.18,1.29,.03,soot);
    box(g,x,y,.434,.051,1.36,.069,pipe);
    box(g,x,y+.326,.434,1.23,.048,.058,pipe);
    box(g,x,y-.702,.451,1.32,.062,.254,concrete);
    if(glows&&r()>.41){
     const lit=basic(0xffc783,{map:rooms[(i*5+j*2)%rooms.length]}),u=group(house);
     box(u,x,y,.402,1.126,1.256,.015,lit);
     const halo=bulb(u,x+.07,y,.423,.012,3.7);
     rows.push({lit,halo,i,j,x,y,seed:r()})
    }
    if((i+j)%3===0){
     box(g,x+.373,y-.969,.583,.592,.326,.474,paint);
     for(let m=0;m<5;m++)box(g,x+.292,y-.861-m*.048,.823,.332,.012,.018,soot);
     tube(g,[[x+.57,y-.823,.516],[x+.669,y-.521,.472],[x+.737,y-.06,.316]],.029,oxide,8)
    }
    for(let k=0;k<3;k++)box(g,x-.739+r()*.064,y-r()*.395,.287,.033+r()*.073,.68+r()*.82,.036,r()>.5?oxide:pipe)
   }
  }
  for(let s of [-1,1]){
   cyl(g,s*(w*.5-.072),-1,.546,.065,4.5,pipe,.065,8);
   for(let j=0;j<7;j++)cyl(g,s*(w*.5-.072),.691-j*.61,.546,.08,.083,oxide,.08,8)
  }
  for(let j=0;j<=width;j++){
   box(g,-w/2+w*j/width,.329,.286,.046,.78,.042,pipe);
   if(j!==1&&j<width)box(g,-w/2+w*(j+.5)/width,.718,.286,w/width,.045,.048,pipe)
  }
  for(let j=0;j<9;j++){
   let x=(r()-.5)*w,z=-1.46-r()*2.16;
   box(g,x,.133,z,.24+r()*.558,.14+r()*.44,.496,paint);
   cyl(g,x,.545,z,.071+r()*.142,.39+r()*.68,pipe,.082,10)
  }
  pack(g,.27);return w
 }
 tenancy(post,4,5,false);annex.position.y=7.225;tenancy(annex,5,7,true);
 winterPost(post,annex,pack,glowMap);
 const kitchen=rows.find(row=>row.i===1&&row.j===1&&row.lit.map===rooms[0])||rows.find(row=>row.lit.map===rooms[0]||row.lit.map===rooms[3]);
 const kettle=kitchen&&kitchenRoutine(annex,kitchen);
 const mast=group(post);
 cyl(mast,-2.68,1.841,-1.73,.053,3.739,pipe,.043,12);
 for(let i=0;i<3;i++)box(mast,-2.68,3.43-.38*i,-1.73,.71-.112*i,.033,.036,steel);
 for(let j=0;j<2;j++)tube(mast,[[-2.68,3.12-.26*j,-1.74],[-3.61,2.961-.26*j,-1.97],[-4.61,3.472-.26*j,-2.92],[-6.15,6.63-.26*j,-4.82]],.018,soot,25);
 box(mast,.008,-.401,.639,5.98,.678,.191,steel);
 pack(mast);
 const v=canvasMap(1024,112,(c,w,h)=>{
  c.fillStyle='#2e403d';c.fillRect(0,0,w,h);c.strokeStyle='#c5c2ae';c.lineWidth=2;c.strokeRect(9,9,w-18,h-18);
  c.fillStyle='#daceb5';c.font='bold 58px "Microsoft YaHei"';c.fillText('松 岭 邮 局',55,79);c.font='43px Georgia';c.fillText('NORTH   PASS    /    07',490,74);
  for(let i=0;i<1600;i++){c.fillStyle='#140e092b';c.fillRect(w*r(),h*r(),1+r()*4,r()**3*71)}
 });
 const studio=postStudio(post,annex,pack,glowMap);
 const sign=surface(post,0,-.401,.74,5.96,.662,new T.MeshStandardMaterial({map:v,roughness:.86,emissive:0x131412,emissiveMap:v}));
 const crate=group(post,.446,.49,-.086,.09),casing=mat(0x9c3125,{roughness:.53,metalness:.26,emissive:0x370d05});
 box(crate,0,0,0,1.186,.832,.821,casing,.041);box(crate,0,.37,0,1.247,.126,.883,casing,.027);
 for(let s of [-1,1]){
  box(crate,s*.459,.004,0,.064,.894,.91,0x383431);
  box(crate,s*.489,.241,.462,.109,.108,.02,0x938365)
 }
 box(crate,0,.012,.42,.47,.251,.024,0xb1ad92);
 for(let j=0;j<7;j++)box(crate,-.151+j*.04,.009,.437,.013,.127,.009,soot);
 const latch=bulb(crate,.293,.095,.439,.044,.92,0xffb25c);
 const letter=canvasMap(256,146,(c,w,h)=>{
  c.fillStyle='#e3d4b0';c.fillRect(0,0,w,h);c.strokeStyle='#493425';c.lineWidth=4;c.strokeRect(6,6,w-12,h-12);
  c.fillStyle='#382917';c.font='bold 102px Georgia';c.fillText('07',23,106);
  for(let k=0;k<14;k++)c.fillRect(159+k*5.2,25,1+(k%3),93)
 });
 surface(crate,0,.015,.445,.442,.249,basic(0xbfb49d,{map:letter}));
 signal.push(bulb(post,-2.68,3.761,-1.73,.092,2.13),bulb(annex,2.763,-1.349,.65,.053,2.77));
 for(const s of [-1,1])for(let i=0;i<6;i++){
  const buoy=group(port,(i+1)*1.81*s+.68,-1,-3.94-i*2.03);
  const hull=group(buoy);
  cyl(hull,0,.047,0,.183,.41,oxide,.147,10);cyl(hull,0,.374,0,.058,.417,pipe,.043,9);
  cyl(hull,0,.196,0,.168,.08,paint,.156,10);pack(hull);
  river.push({buoy,light:bulb(buoy,0,.668,0,.079,1.46,s===1?0x9acdba:0xffb666),i,s})
 }
 // Clamp the lamps to the real maintenance rail, including the two ends of the broken span.
 for(let j=0;j<damSegments.length;j++){
  const span=damSegments[j];
  for(const side of [-1,1]){
   const node=group(span,side*(j===3?2.71:1.86),6.015,2.44);
   const base=group(node);
   cyl(base,0,.555,0,.038,1.14,pipe,.032,10);
   for(const y of [.047,.195,.635])cyl(base,0,y,0,.066,.079,oxide,.064,9);
   cyl(base,0,1.109,0,.106,.084,soot,.101,10);
   cyl(base,0,1.343,0,.132,.07,pipe,.058,10);pack(base);
   const light=bulb(node,0,1.231,0,.093,2.31);
   beams.push({j:clamp(j-1,0,6),light,side,node})
  }
 }
 function stationCase(parent,site,x,y,z,angle){
  const caseRoot=group(parent,x,y,z,angle),outer=group(caseRoot);
  const color=site===1?0x3e625e:0x95612e;
  box(outer,0,0,0,.855,.481,.526,color,.034);
  box(outer,0,.211,0,.887,.107,.544,color,.026);
  for(const i of [-1,1]){
   box(outer,i*.287,0,0,.044,.543,.568,0x2e3034);
   box(outer,i*.29,.086,.295,.083,.09,.046,0x928471);
   box(outer,i*.164,.31,0,.038,.095,.047,pipe);
  }
  box(outer,0,.353,0,.36,.041,.048,steel);pack(outer);
  stencil(caseRoot,0,-.015,.274,.32,.139,'07','#e2caa3','#2e2621');
  const cue=bulb(caseRoot,.188,.137,.285,.037,.78,0xffba62);
  return function(visible,ping){
   caseRoot.visible=visible&&!S.places[site].found;
   if(!visible)return;
   caseRoot.getWorldPosition(fieldTargets[site]);
   if(caseRoot.visible)live(cue,.033+.689*ping)
  }
 }
 const shipCase=stationCase(lightship,1,1.513,.739,.419,.09);
 const damCase=stationCase(damSegments[4],2,-.555,6.262,2.101,-.11);
 crate.getWorldPosition(fieldTargets[0]);
 let last=null,lightOn=0,returning=false;
 animators.push((t,dt)=>{
  city.visible=S.site===0&&!tour.active&&!S.detour;port.visible=S.site===1&&!tour.active&&!S.detour;dam.visible=S.site===2&&!tour.active&&!S.detour;
  const p=here();
  if(last!==p){last=p;lightOn=p.restored?5:0;returning=p.restored}
  if(p.restored&&!returning)lightOn=0;returning=p.restored;
  lightOn=p.restored?Math.min(6,lightOn+((terminal&&!$('pc').open)||S.travel?0:dt)):0;
  const pulse=t%10.6;const ping=pulse<2.82?Math.pow(Math.max(0,Math.sin(pulse*6.684)),2):0;
  shipCase(port.visible,ping);damCase(dam.visible,ping);
  const night=skyNight();const active=.53+.47*night;
  if(city.visible){
   crate.visible=!p.found;
   studio(lightOn,ping,sign.material);
   kettle?.(t,p.restored&&lightOn>1.9);
   if(crate.visible){
    live(latch,.065+ping*.79);
    casing.emissive.setRGB(.053+ping*.033,.0068+.007*ping,.0023)
   }
   signal.forEach((l,i)=>live(l,(p.restored?.48:(.021+1.49*ping))*active));
   for(const {lit,halo,i,j,seed} of rows){
    const a=T.MathUtils.smoothstep(lightOn,(6-i)*.376+j*.085+.25+seed*.12,(6-i)*.376+j*.085+.25+seed*.12+.49);
    const warm=a*(.51+seed*.37)*active*(.99+.01*Math.cos(t*1.67+seed*65.));
    lit.color.setRGB(.051,.055,.057).multiplyScalar(.58*(1.-night*.91)).addScalar(.001);
    lit.color.r+=warm*1.685;lit.color.g+=warm*(.839+.237*seed);lit.color.b+=warm*(.413+.211*seed);
    live(halo,warm*.47)
   }
  }
  if(port.visible)for(const {buoy,light,i,s} of river){
   buoy.position.y=-1.22+2.32*horizon.tide.value+.095*Math.sin(t*2.32+i*s);
   buoy.rotation.z=.13*Math.cos(t*1.72+s*i);live(light,T.MathUtils.smoothstep(lightOn,i*.49,i*.49+.48)*active)
  }
  for(const {j,light,node,side} of beams){
   node.visible=dam.visible;
   if(dam.visible){const delay=j*.58+.12+(side>0?.08:0);live(light,T.MathUtils.smoothstep(lightOn,delay,delay+.35)*active)}
  }

 })
}
