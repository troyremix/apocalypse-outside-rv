// What was left behind. One small diorama on the road verge, pier or spillway.
// Kept in the same outdoor pass as the original post office and lightship.
function buildWakeground(pack,glowMap,stencil){
 const base=group(far),catalog=new Map(),pads=[];
 const stain=canvasMap(256,128,(c,w,h)=>{
  const spot=(x,y,a,b,shade)=>{
   c.save();c.translate(x,y);c.scale(a,b);
   const v=c.createRadialGradient(0,0,.1,0,0,1);
   v.addColorStop(0,'rgba(23,24,24,'+shade+')');v.addColorStop(1,'rgba(23,25,27,0)');
   c.fillStyle=v;c.fillRect(-1,-1,2,2);c.restore()
  };
  spot(w*.5,h*.52,w*.5,h*.49,.73);
  for(let j=0;j<21;j++) spot(38+j*9,60+12*Math.sin(4.671*j),24,19,.24)
 });
 surface(base,0,.014,.006,4.09,1.937,basic(0xffffff,{map:stain,transparent:true,depthWrite:false}),0,-Q);
 const steel=0x536164,iron=0x323839,soot=0x191e20,oxide=0x743e29,copper=0xad6037,
       straw=0xba8e4b,white=0xd5cbb5,red=0x963e2b,green=0x466256,stone=0x747773;
 const strut=(g,a,b,r,m=iron)=>rod(g,a,b,r,m,7);
 const wire=(g,pts,r=.016,c=soot)=>tube(g,pts,r,c,12);
 const hoop=(g,x,y,z,r,t,m,rx=0)=>ring(g,x,y,z,r,t,m,rx,0,tau,24);
 const pebble=(g,x,y,z,a,b,c,m,i=0)=>{
  const o=mesh(g,new T.DodecahedronGeometry(1,i),m,x,y,z);
  o.scale.set(a,b,c);return o
 };
 // Three foundations, same sockets. No generic floating props over the city.
 function footing(i){
  const g=group(base);
  if(i===0){
   box(g,0,-.15,0,4.22,.289,1.92,stone);
   box(g,0,-.204,.947,4.31,.164,.107,iron);
   for(const s of [-1,1]){
    const x=1.74*s;
    box(g,x,-5.22,0,.42,10.43,.612,iron);
    box(g,x,-4.18,.323,.504,8.13,.088,oxide);
    strut(g,[x,-2.3,.15],[.18*s,-.301,.15],.108,steel);
    for(let k=0;k<4;k++)cyl(g,x,-.13-k*.12,.374,.04,.046,steel,.04,6,Q)
   }
   // Cracked shoulder joins the verge to the elevated switchback.
   for(let j=-3;j<=3;j++){
    const x=j*3.72,z=-1.736+.05*j*j;
    box(g,x,-.322,z,3.743,.502,1.64,stone);
    box(g,x,-.226,z+.841,3.75,.176,.109,iron);
    for(let s of [-1,1])strut(g,[x+1.802*s,-.39,z+.81],[x,-1.296,z+.81],.064,oxide);
    box(g,x,-1.341,z+.81,3.74,.131,.158,steel);
    if(j%2)box(g,x,-6,z+.81,.429,11,.541,stone);
    if(!j)continue;
    const tilt=.075*j,x0=x-1.8*Math.sign(j);
    for(let k=0;k<3;k++){
     const xk=x0+k*1.21*Math.sign(j);
     const post=box(g,xk,.209,z+.376,.062,.672,.104,steel);post.rotation.z=tilt;
     box(g,xk,.45,z+.376,.074,.053,.12,straw)
    }
    box(g,x,.37+.043*Math.cos(j),z+.512,3.724,.142,.113,steel).rotation.z=.013*j;
    if(Math.abs(j)===1)wire(g,[[x0,.468,z+.399],[x0*.772,.132,z+.127],[x0*.607,.034,z-.19]],.018)
   }
   for(let j=0;j<5;j++)box(g,0,-.136,1.32+j*.728,1.14,.21,.716,stone);
   for(const x of [-.556,.556])strut(g,[x,-.222,.907],[x,-.222,4.615],.047,iron)
  }else if(i===1){
   for(let j=-3;j<=3;j++){
    cyl(g,j*.59,-.441,0,.322,2.36,j%2?iron:green,.322,12,Q);
    for(let z of [-.83,.83])cyl(g,j*.59,-.439,z,.339,.065,oxide,.339,12,Q);
    cyl(g,j*.59,-.442,1.189,.231,.046,steel,.231,10,Q)
   }
   for(let j=-4;j<=4;j++)box(g,0,-.072,j*.224,4.33,.144,.207,j%2?0x70513a:0x8d7357);
   for(let s of [-1,1]){
    hoop(g,s*1.62,-.236,1.205,.317,.11,soot);
    cyl(g,1.92*s,.147,.773,.1,.341,iron,.1,8);
    cyl(g,1.92*s,.331,.773,.146,.055,oxide,.146,9);
    wire(g,[[1.92*s,.279,.81],[1.86*s,.16,1.209],[1.65*s,.028,1.24]],.027,straw)
   }
  }else{
   for(let j=0;j<3;j++)box(g,0,-2.4,j*.21,3.81+.28*j,4.621,1.05,stone);
   box(g,0,-.139,0,4.419,.271,1.993,steel);
   for(let j=0;j<13;j++)box(g,-1.93+.32*j,-.153,.991,.027,.172,.07,iron);
   for(let s of [-1,1]){
    cyl(g,s*1.775,-2.33,.98,.17,4.55,iron,.17,10);
    for(let y of [-.326,-.874,-1.417])cyl(g,s*1.775,y,.98,.21,.088,oxide,.21,10)
   }
   for(let j=0;j<6;j++)box(g,-1.14,-.295-.29*j,1.059,.503,.042,.073,steel);
   for(let x of [-1.39,-.89])strut(g,[x,-1.96,1.058],[x,-.116,1.058],.04,oxide)
   for(let j=0;j<=6;j++){
    const x=-1.836-j*1.218;
    box(g,x,-.237,-.938,1.226,.291,.931,stone);
    box(g,x,.332,-1.312,.046,.859,.043,steel);
    if(j%2)box(g,x,-1.484,-.848,.293,2.507,.428,steel)
   }
   for(let y of [.378,.75])strut(g,[-1.834,y,-1.312],[-9.156,y,-1.312],.034,oxide);
   for(let j=0;j<7;j++)pebble(g,2.021+j*.334,-1.337,.416,.629,.481+.324*Math.cos(j),1.052,iron,1)
  }
  pack(g,.24);return g
 }
 function make(kind){
  let seed=31619+kind.length*121;
  const rand=()=>(seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296;
  const obj=group(base),g=group(obj),motion=[];
  // One partially shaded, steady service light; only the battery lamp breathes.
  const lamp=(parent,x,y,z,hue=0xffac55,rad=.068,level=1)=>{
   const lampMat=basic(hue),halo=new T.SpriteMaterial({map:glowMap,transparent:true,color:hue,depthWrite:false,blending:T.AdditiveBlending});
   const bulb=ball(group(parent),x,y,z,rad,rad*1.14,rad,lampMat,9);
   bulb.castShadow=bulb.receiveShadow=false;
   const s=new T.Sprite(halo);s.position.set(x,y,z+.058);s.scale.setScalar(rad*21);parent.add(s);
   motion.push(t=>{
    const f=level*(.77-.24*skyNight())*(.88+.077*Math.sin(2.3*t)+.035*Math.cos(4.61*t));
    lampMat.color.setHex(hue).multiplyScalar(f*3.7);halo.opacity=Math.min(.97,.97*f)
   })
  };
  // Torn fabric attached firmly at the pole, increasing sag and billow downwind.
  const pennant=(parent,x,y,z,len,height,color,stripe=false)=>{
   const geo=new T.PlaneGeometry(1,1,21,6),p=geo.attributes.position,uv=geo.attributes.uv;
   const matl=new T.MeshStandardMaterial({color,roughness:.88,side:T.DoubleSide});
   if(stripe){
    const tex=canvasMap(256,32,(c,w,h)=>{
     c.fillStyle='#f2dfac';c.fillRect(0,0,w,h);c.fillStyle='#412d20';
     for(let j=-1;j<7;j++){c.fillRect(j*44,2,22,h-4)}
     for(let j=0;j<360;j++){c.fillStyle='#32171055';c.fillRect(rand()*w,rand()*h,4,rand()*5)}
    });matl.map=tex
   }
   const o=mesh(parent,geo,matl,x,y,z);o.castShadow=o.receiveShadow=false;o.frustumCulled=false;
   motion.push(t=>{
    let gust=.48+.52*gustForce();
    for(let j=0;j<p.count;j++){
     const u=uv.getX(j),v=uv.getY(j),d=u*(1.-.19*(u**6)*Math.abs(Math.cos(23*v)));
     const q=9*u-3.46*t+.61*v,fold=Math.sin(q)+.38*Math.sin(q*1.67);
     p.setXYZ(j,len*d*(.935+.033*Math.sin(q)),height*(v-.5)-.52*d*d+.17*gust*fold*d,.215*gust*d*Math.cos(q+v)+.07*Math.sin(24*v)*d)
    }
    p.needsUpdate=true;geo.computeVertexNormals()
   })
  };
  const casebox=(x,z,w,h,y,paint,yaw)=>{
   const c=group(obj,x,y,z,yaw);
   box(c,0,h*.5,0,w,h,.432,paint,.043);
   box(c,0,h*.62,0,w+.016,.033,.448,iron);
   for(let s of [-1,1]){
    box(c,s*w*.32,h*.5,0,.047,h+.012,.461,0x4d3828);
    box(c,s*w*.32,h*.622,.238,.069,.068,.018,straw)
   }
   wire(c,[[-.114,h,0],[-.094,h+.063,0],[.092,h+.063,0],[.11,h,0]],.018,iron);pack(c)
  };
  const wheel=(x,y,z,r,m)=>{
   hoop(g,x,y,z,r,.031,m);cyl(g,x,y,z,.068,.105,steel,.068,10,Q);
   for(let j=0;j<6;j++)strut(g,[x,y,z],[x+r*Math.cos(j*pi/3),y+r*Math.sin(j*pi/3),z],.017,m)
  };
  const tank=(x,z,h,r,m)=>{
   cyl(g,x,h/2,z,r,h,m,r,20);
   for(let y of [.046,h*.327,h*.671,h-.043])cyl(g,x,y,z,r+.019,.044,steel,r+.019,20);
   cyl(g,x+r*.472,h+.026,z,.061,.047,iron,.061,8)
  };
  const smoke=(x,y,z,c,w,opacity,rise)=>{
   const material=new T.SpriteMaterial({color:c,map:glowMap,transparent:true,depthWrite:false,opacity});
   const wisps=Array.from({length:6},()=>{let s=new T.Sprite(material.clone());obj.add(s);return s});
   motion.push(t=>wisps.forEach((s,i)=>{
    const a=(t*.214+i/6)%1,b=Math.sin(a*pi);
    s.position.set(x+a*(.47+.81*gustForce())+.081*b*Math.cos(3*t+i),y+a*rise,z+Math.sin(i)*.12);
    s.scale.set(w*(.61+1.8*a),w*(1.03+1.75*a),1);s.material.opacity=b*opacity
   }))
  };
  if(kind==='horde'){
   // Buckled evacuation gate. Each twisted diamond stops at a ragged edge.
   for(const s of [-1,1]){
    const x=s*1.55,tip=s<0?-1.69:1.244,h=s<0?2.79:1.95;
    strut(g,[x,.04,0],[tip,h,.09],.049,steel);
    cyl(g,x,.117,0,.195,.226,iron,.152,8);
    strut(g,[tip,h-.29,.09],[tip-.91*s,h-.35+(s>0?.43:-.384),.22],.041,iron);
    for(let k=0;k<7;k++){
     const px=x-s*.126*k;
     strut(g,[px,.21,0],[px+s*.174,h-.357+rand()*.24,.056],.011,steel)
    }
    for(let k=0;k<8;k++){
     const y=.234+k*(h-.49)/8;
     strut(g,[x,y,0],[x-s*.91,y+.167*Math.cos(2*k),.066],.013,steel)
    }
   }
   wire(g,[[-1.686,2.59,.08],[-1.227,2.257,.188],[-.715,1.793,.357],[-.561,1.043,.461],[-.632,.651,.442]],.031,steel);
   for(let i=0;i<6;i++){
    const x=-1.55+i*.592;
    box(g,x,.37,.34,.64,.682,.41,stone,.059).rotation.z=.053*Math.sin(i*1.756);
    box(g,x,.481,.557,.179,.284,.02,i%2?white:straw).rotation.z=-.685
   }
   const sign=group(obj,-1.119,1.443,.192);sign.rotation.z=-.236;
   box(sign,0,0,0,1.247,.456,.061,iron);pack(sign);stencil(sign,0,0,.038,1.197,.426,'EXIT  ›','#3c5a4f');
   cyl(g,-1.683,2.752,.087,.121,.096,iron,.121,8);lamp(obj,-1.683,2.88,.087);
   pennant(obj,-1.541,2.21,.24,1.501,.143,0xffcc7c,true);
   pennant(obj,.651,1.902,.091,.896,.354,0x863829);
   casebox(.52,.737,.657,.268,0,green,-.25)
  }else if(kind==='storm'){
   // The two halves of a broken distribution pole are still held by cables.
   const top=group(obj,-.957,1.57,0);top.rotation.z=-.86;
   cyl(g,-1.08,.786,0,.163,1.763,0x62503a,.117,10,0,-.16);
   for(let j=0;j<6;j++)strut(g,[-1.059+.042*j,1.53,.026],[-1.121+.052*j,1.61+.409*rand(),.04],.014,straw);
   cyl(top,0,1.377,0,.118,2.81,0x5a4638,.084,10);
   for(const y of [1.68,2.399]){
    box(top,0,y,0,2.064,.136,.161,iron);
    for(let s of [-1,1]){
     strut(top,[0,y-.533,0],[s*.764,y,0],.036,steel);
     for(let j=0;j<5;j++)cyl(top,s*.87,y+.106+.049*j,0,.106,.042,j%2?green:0x96a295,.08,9);
     strut(top,[s*.87,y,0],[s*.87,y+.344,0],.027)
    }
   }
   wire(g,[[-2.016,.029,.19],[-1.956,2.12,.21],[-.34,3.61,.063],[.534,4.019,0]],.016);
   wire(g,[[1.649,2.681,0],[1.712,1.94,.236],[1.487,.472,.175],[.771,.116,.327]],.023);
   wire(g,[[-1.184,1.171,.061],[-.727,.82,.31],[.13,.727,.43],[.651,2.983,-.086]],.031);
   strut(g,[.046,2.32,.199],[.29,2.632,.006],.024,steel);
   strut(g,[1.416,2.323,.199],[1.371,2.689,.007],.024,steel);
   wire(g,[[1.442,2.733,.018],[1.498,2.044,.028],[1.473,1.387,.287],[1.236,1.216,.581]],.022);
   for(let j=0;j<5;j++)strut(g,[-.24,.053+j*.013,.775],[.54+.617*Math.sin(j),.017,.275+j*.136],.041,0x695641);
   box(g,-.694,.497,.224,1.2,.966,.685,steel,.066);
   for(let j=0;j<12;j++)box(g,-1.15+.081*j,.511,.598,.033,.784,.163,iron);
   const sign=group(obj,.728,2.366,.206);
   for(let x of [-.69,.69])strut(sign,[x,0,0],[x,-.321,0],.017,iron);
   box(sign,0,-.572,0,1.596,.56,.056,iron);pack(sign);stencil(sign,0,-.573,.036,1.554,.514,'07   /   KV','#704329');
   motion.push(t=>{sign.rotation.x=.129+.193*Math.sin(t*1.716);sign.rotation.z=-.203+.042*Math.sin(t*1.57)});
   lamp(obj,-.934,1.151,.429,0xffc981,.074);
   pack(top)
  }else if(kind==='flood'){
   // A battered orange tender with a high-water gauge and a roped life ring.
   const boat=group(obj,-.086,.061,.165,-.032);boat.rotation.z=.106;
   for(let j=0;j<3;j++){
    const x=-.78+j*.821;
    box(g,x,.052+j*.039,.166,.312,.117+j*.083,1.211,0x76563c,.023);
    box(g,x,.152+j*.061,.691,.091,.298+j*.1,.131,iron).rotation.x=.216
   }
   wire(g,[[-1.139,1.268,-.357],[-1.427,.85,-.121],[-1.131,.594,.548],[-.727,.091,.822],[-.249,.039,.665]],.026,0xb4996f);
   box(boat,0,.322,0,2.808,.426,.926,0x622d23,.122);
   const l=[[-1.315,.55,-.489],[-1.42,.55,0],[-1.315,.55,.489],[.869,.55,.49],[1.408,.73,.22],[1.513,.777,0],[1.408,.73,-.22],[.869,.55,-.49],[-1.315,.55,-.489]];
   tube(boat,l,.188,red,36);
   wire(boat,[[-1.3,.628,.665],[-.792,.503,.663],[-.327,.599,.661],[.15,.468,.657],[.739,.611,.644],[1.31,.716,.489]],.026,straw);
   for(let x of [-.873,.537]){box(boat,x,.614,0,.253,.079,.88,0x977252);box(boat,x,.546,.471,.102,.348,.428,soot)}
   pack(boat);
   cyl(g,-1.151,1.274,-.362,.07,2.543,steel,.059,10);box(g,-1.154,1.569,-.266,.304,1.759,.083,white);
   for(let j=0;j<18;j++)box(g,-1.231+j%2*.041,.793+j*.093,-.214,j%2?.227:.108,.039,.015,j%6?iron:red);
   cyl(g,-1.148,2.56,-.364,.127,.106,soot,.112,9);lamp(obj,-1.149,2.69,-.377,0xff7749,.089);
   wire(g,[[-1.149,2.222,-.222],[-.653,2.123,.139],[-.364,1.979,.233]],.027,straw);
   const buoy=group(obj,-.364,1.984,.247);
   hoop(buoy,0,-.366,0,.364,.117,0xcf5329);
   for(let j=0;j<4;j++)mesh(buoy,new T.TorusGeometry(.365,.121,8,4,.39),white,0,-.366,0,0,0,j*Q+.519);
   hoop(buoy,0,-.366,0,.507,.018,straw);pack(buoy);
   motion.push(t=>{buoy.rotation.z=.164*Math.sin(t*1.962);buoy.rotation.y=.27+.206*Math.cos(t*1.379)});
   strut(g,[.376,.685,.217],[1.419,2.069,-.094],.037,0x9c7347);
   box(g,1.553,2.235,-.131,.186,.612,.047,straw,.023).rotation.z=-.613;
   pennant(obj,-1.155,2.396,-.373,.873,.175,0xaa512c)
  }
  else if(kind==='ice'){
   // A frozen district-heating bypass. Thick and thin ice share a pale core.
   tube(g,[[-1.389,.032,-.156],[-1.389,1.954,-.156],[-1.212,2.209,-.156],[.997,2.16,-.156],[1.268,1.984,-.156],[1.268,.054,-.156]],.176,green,32);
   for(let x of [-1.389,1.268]){
    for(let y of [.382,1.513,1.616]){
     cyl(g,x,y,-.156,.263,.087,steel,.263,16);
     for(let j=0;j<4;j++)cyl(g,x+.219*Math.cos(j*Q+.32),y,-.156+.219*Math.sin(j*Q+.32),.024,.132,iron,.024,6)
    }
   }
   for(let x of [-.913,.707,.773])cyl(g,x,2.218,-.156,.244,.046,steel,.244,14,0,Q);
   for(let j=0;j<19;j++){
    let x=-1.473+j*.16;
    pebble(g,x,2.296-.166*Math.pow(x/1.5,8),-.112,.236,.093+.134*rand(),.211,0xd8dee1,1).rotation.y=rand()*5
   }
   const ice=group(obj),bright=0xd6eaef;
   for(let j=0;j<42;j++){
    const x=rand()*2.886-1.418,l=.091+rand()**2*1.17,h=2.238-.179*(x/1.49)**8;
    const tip=cyl(ice,x,h-l*.5,.042+.065*rand(),.002,l,bright,.017+l*.047,5,0,(rand()-.512)*.134);
    tip.rotation.y=rand()*2.563
   }
   pack(ice,.26);
   cyl(g,-1.386,1.042,.19,.119,.736,iron,.156,9,Q);
   wheel(-1.386,1.042,.581,.369,red);
   for(let j=0;j<14;j++)pebble(g,rand()*3.5-1.75,.022,rand()*.93-.24,.53,.218*rand()+.131,.371,0xbdc5c8,1);
   tank(.231,.159,.726,.257,oxide);
   cyl(g,.235,.82,.197,.109,.131,soot,.12,10);lamp(obj,.235,.979,.194,0xffb36d,.119);
   smoke(.261,.857,.059,0xc4d7d5,1.878,.52,1.601)
  }else if(kind==='ash'){
   // Cinders cling to the remains of a leaning tree; an ember still smoulders.
   const char=0x241f1c;
   function branch(a,b,w,d){
    const wood=strut(g,a,b,w,char);
    const p=wood.geometry.attributes.position;
    for(let j=0;j<p.count;j++)if(p.getY(j)>0)p.setXYZ(j,p.getX(j)*.593,p.getY(j),p.getZ(j)*.593);
    if(!d)return;
    for(let s of [-1,1]){
     const q=V(...b).sub(V(...a));
     q.applyAxisAngle(V(0,0,1),s*(.322+.72*rand())).multiplyScalar(.49+rand()*.413);
     q.z+=(rand()-.5)*.622;
     branch(b,q.add(V(...b)).toArray(),w*.489,d-1)
    }
   }
   const trunk=[[-.889,0,0],[-.78,.991,.168],[-.421,1.837,.012],[-.378,2.441,-.115],[-.011,3.231,-.11]];
   tube(g,trunk,.127,char,12);
   for(let i=0;i<4;i++)branch(trunk[i+1],[[-1.24,1.669,.234],[.321,1.928,.27],[-1.039,2.786,-.213],[.371,3.512,.163]][i],.071-i*.009,3);
   for(let j=0;j<23;j++)pebble(g,rand()*3.512-1.863,.071,rand()*1.408-.674,.078+rand()*.443,.117+rand()*.112,.274,j%3?0x3a3330:char,1);
   for(let j=0;j<3;j++)branch(trunk[j+1],[[-.19,1.287,.617],[-.969,2.121,.618],[.273,2.736,.22]][j],.039,2);
   branch([-1.619,.043,.463],[-1.247,.332,.56],.024,2);
   for(let s of [-1,1])strut(g,[-.835,.553,0],[-.766+s*.562,.023,.367],.084,char);
   // A burned-out fan housing with louvres stripped away.
   box(g,.773,.538,0,1.309,1.027,.741,char,.062);
   box(g,.789,.562,.373,1.184,.876,.062,steel);
   cyl(g,.785,.574,.42,.384,.041,soot,.384,21,Q);
   for(let k=0;k<5;k++){
    let a=k*tau/5;
    box(g,.785+.217*Math.sin(a),.574+.217*Math.cos(a),.449,.131,.325,.031,iron,.014).rotation.z=-a-.361
   }
   for(let r of [.129,.262,.389])hoop(g,.785,.574,.471,r,.012,oxide);
   cyl(g,.578,1.077,.013,.148,.163,oxide,.139,10);
   lamp(obj,.554,1.169,.04,0xff5327,.061,.79);smoke(.592,1.179,.049,0x2a2525,2.862,.89,2.219);
   const flecks=new T.BufferGeometry(),pos=new T.BufferAttribute(new Float32Array(60),3);
   flecks.setAttribute('position',pos);
   const sparks=new T.Points(flecks,new T.PointsMaterial({color:0xff8945,transparent:true,opacity:.69,size:.028,depthWrite:false}));
   obj.add(sparks);sparks.frustumCulled=false;
   motion.push(t=>{
    for(let j=0;j<20;j++){
     const f=(t*(.319+.056*(j%4))+j*.321)%1;
     pos.setXYZ(j,.556+f*f*1.06+.185*f*Math.sin(4*t+j),1.171+f*(.519+.314*(j%5)),.063+f*Math.sin(j*.611)*.332)
    }
    pos.needsUpdate=true
   })
  }else if(kind==='infection'){
   // Empty wheeled stretcher, folded blankets and a lit field station.
   for(let s of [-1,1]){
    const z=.376*s+.123;
    for(let q of [-1,1]){
     hoop(g,q*.942,.127,z,.097,.033,iron);
     strut(g,[q*.942,.178,z],[-q*.797,.813,z],.034,steel);
     strut(g,[q*1.063,.766,z],[q*1.063,1.108,z],.017,steel)
    }
    strut(g,[-1.144,.806,z],[1.143,.806,z],.043,white);
    wire(g,[[-.882,.811,z],[-.877,1.091,z],[.667,1.101,z],[.691,.811,z]],.019,iron)
   }
   box(g,0,.875,.111,2.082,.153,.667,green,.052);
   box(g,.674,1.004,.137,.509,.154,.603,white,.054).rotation.z=.14;
   for(let j=0;j<3;j++)box(g,-.397,1.002+j*.072,.108,.676,.09,.707,j%2?0x958259:0xb2a184,.034);
   casebox(-.84,.663,.854,.366,0,white,.041);
   box(g,-.842,.191,.898,.173,.048,.012,red);box(g,-.842,.191,.899,.047,.183,.012,red);
   for(let x of [-1.441,1.49]){
    strut(g,[x,0,-.419],[x,2.366,-.419],.038,steel);
    strut(g,[x,1.722,-.419],[x,2.24,.621],.021,steel);
    strut(g,[x,2.394,-.419],[x,2.218,.768],.032,iron);
    cyl(g,x,.067,-.419,.163,.142,iron,.122,8)
   }
   box(g,.02,2.302,.148,3.193,.075,1.401,green,.022).rotation.x=.146;
   box(g,.02,2.161,.811,3.179,.179,.048,0x93947a);
   const banner=group(obj,-.941,1.739,.168,-.049);
   box(banner,0,0,0,.823,.829,.061,0xc3bb9d,.037);
   box(banner,0,0,.045,.54,.149,.019,red);
   box(banner,0,0,.048,.152,.535,.019,red);
   strut(banner,[0,.37,0],[0,.58,0],.022,iron);pack(banner);
   motion.push(t=>{banner.rotation.z=.061*Math.cos(t*2.22);banner.rotation.y=-.071+.106*Math.sin(t*1.594)});
   wire(g,[[1.389,.121,.226],[1.389,1.936,.226],[1.077,1.941,.226],[1.079,1.819,.224]],.021,steel);
   box(g,1.088,1.68,.219,.176,.304,.061,white,.029);
   wire(g,[[1.081,1.543,.221],[1.152,.668,.28],[.629,.418,.357],[.284,.864,.516]],.009,white);
   strut(g,[.152,2.208,.312],[.152,2.069,.312],.034,iron);
   cyl(g,.152,2.092,.312,.178,.157,iron,.048,14);lamp(obj,.152,1.958,.315,0xffdfa0,.094);
   pennant(obj,1.504,2.142,.757,.668,.112,0xfadba7,true)
  }else if(kind==='virus'){
   // A last train of luggage waiting by the public-address mast.
   cyl(g,-.746,1.548,-.282,.095,3.114,steel,.067,10);
   for(let y of [.148,.473,2.119,2.218,2.488])cyl(g,-.746,y,-.282,.144,.069,oxide,.144,10);
   box(g,-.746,1.579,-.178,1.098,.527,.131,iron,.035);
   stencil(g,-.746,1.584,-.101,1.061,.476,'BUS   09','#3a524e');
   for(let s of [-1,1]){
    const speaker=group(obj,-.746,2.645,-.279,s*.941);
    speaker.rotation.x=.165;
    cyl(speaker,0,0,.134,.133,.347,steel,.147,12,Q);
    cyl(speaker,0,0,.559,.129,.524,0xbab7a4,.356,21,Q);
    cyl(speaker,0,0,.824,.311,.013,soot,.318,21,Q);
    hoop(speaker,0,0,.825,.341,.028,white);
    cyl(speaker,0,0,.835,.097,.072,steel,.063,9,Q);
    pack(speaker)
   }
   wire(g,[[-.724,2.42,-.281],[-.134,1.677,.031],[-.392,.87,.089],[-.88,.455,.127]],.019,soot);
   box(g,.651,.102,.221,1.604,.149,.938,iron);
   for(let x of [.041,1.261]){
    hoop(g,x,.109,.697,.078,.03,soot);strut(g,[x,.106,.459],[x,.106,.736],.028,iron)
   }
   wire(g,[[1.41,.123,.617],[1.511,1.236,.633],[1.492,1.236,-.244],[1.393,.109,-.247]],.034,steel);
   casebox(.406,.329,.884,.449,.179,0x79452b,-.043);
   casebox(.507,.319,.799,.404,.637,green,.086);
   casebox(.553,.288,.64,.273,1.048,0x926644,-.19);
   casebox(-.855,.414,.833,.475,0,0x705035,.175);
   pennant(obj,-.721,2.13,-.23,1.124,.21,0x9a5338);
   lamp(obj,-.745,3.146,-.287,0xa3d5c7,.073,.94)
  }else if(kind==='radiation'){
   // Ash sampler with three cups and sealed salvage drums.
   for(let j=0;j<3;j++){
    let a=.272+tau*j/3;
    strut(g,[.721+.752*Math.cos(a),.013,.73*Math.sin(a)],[.719,1.493,0],.049,steel)
   }
   cyl(g,.717,2.143,0,.047,1.577,iron,.043,10);
   for(let h of [1.394,1.895,2.809])cyl(g,.717,h,0,.096,.151,oxide,.096,9);
   const rotor=group(obj,.718,2.911,0);
   for(let i=0;i<3;i++){
    const a=i*tau/3;
    strut(rotor,[0,0,0],[.635*Math.cos(a),0,.635*Math.sin(a)],.019,iron);
    const cup=mesh(rotor,new T.SphereGeometry(.141,12,7,0,pi),0xb2b39f,.604*Math.cos(a),0,.604*Math.sin(a));
    cup.rotation.y=-a;
    cyl(rotor,.604*Math.cos(a),0,.604*Math.sin(a),.139,.014,iron,.139,10,Q).rotation.order='YXZ';
    rotor.children[rotor.children.length-1].rotation.y=-a
   }
   pack(rotor);motion.push(t=>rotor.rotation.y=t*1.431+.394*Math.sin(2.243*t));
   box(g,.717,1.773,.147,.563,.714,.326,green,.041);
   box(g,.717,1.867,.322,.422,.196,.038,iron);
   for(let j=0;j<6;j++)box(g,.523+j*.057,1.672,.314,.028,.076,.02,white);
   lamp(obj,.857,1.851,.354,0xb7e5bc,.051);
   tank(-1.296,-.163,.996,.389,green);tank(-.484,.104,1.104,.396,0x887044);
   for(let y of [.192,.877])cyl(g,-.481,y,.108,.401,.092,straw,.401,20);
   strut(g,[-1.185,.087,-.292],[-1.023,2.315,-.292],.062,iron);
   const tag=group(obj,-1.067,1.652,-.16);tag.rotation.z=.087;
   cyl(tag,0,0,0,.537,.095,iron,.537,32,Q);cyl(tag,0,0,.051,.488,.018,straw,.488,32,Q);
   for(let j=0;j<3;j++)mesh(tag,new T.RingGeometry(.117,.388,8,1,j*tau/3,pi/3),soot,0,0,.071);
   cyl(tag,0,0,.087,.076,.037,soot,.076,11,Q);
   pack(tag);lamp(obj,-1.023,2.346,-.29,0xffb03c,.071);
   pennant(obj,-.536,1.537,-.193,.99,.094,0xe3b775,true)
  }
  // Little pieces of road dust collect against the feet of the main object.
  for(let j=0;j<23;j++){
   const scale=.02+rand()**3*.117;
   pebble(g,(rand()-.5)*3.665,.009,.644+rand()*.265,scale,.042,scale*.654,j%2?0x3f3c38:oxide)
  }
  pack(g,.22);return {obj,motion}
 }
 let recent=null,pad=null,site=-1;
 base.visible=false;
 animators.push(t=>{
  const kind=!S.travel&&!S.detour&&!S.event&&!tour.active&&here().trace;
  base.visible=!!kind;
  if(!kind)return;
  if(!catalog.has(kind))catalog.set(kind,make(kind));
  if(site!==S.site||recent!==catalog.get(kind)){
   if(recent)recent.obj.visible=false;
   if(pad)pad.visible=false;
   site=S.site;recent=catalog.get(kind);
   pad=pads[site]||(pads[site]=footing(site));
   recent.obj.visible=pad.visible=true;
   base.scale.setScalar([1,.849,.976][site]);
   base.rotation.set(0,[.125,.227,.14][site],0);
   base.position.set([-.53,-1.952,-1.034][site],[-.523,-.697,-.472][site],[-9.824,-8.646,-8.94][site])
  }
  if(site===1){
   base.position.y=-.697+.078*Math.sin(t*.66)+.052*Math.sin(t*1.523);
   base.rotation.x=.052*Math.cos(1.294*t);base.rotation.z=.036*Math.sin(t*1.688);
   base.position.x=(S.cove?.dock?-6.08:-1.952)+.079*Math.cos(t*.917)
  }
  for(const action of recent.motion)action(t)
 })
}

