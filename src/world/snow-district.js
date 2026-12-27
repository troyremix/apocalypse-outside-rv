// The bandstand of the old Songling theatre is exposed to the pass.
// The sightline runs past the east cable terminal, from the right of the desk.
const snowDistrict=(()=>{
 const district=group(far,15.56,0,-11.86,-.74);
 district.name='松岭剧场';district.visible=false;
 let seed=1351928;
 const roll=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const {sin,cos,abs}=Math;
 const stone=0x989082,plaster=0xbaa884,concrete=0x797771,shadow=0x383a38,
       steel=0x454445,iron=0x202527,tar=0x15181b,brass=0xc19a60,gilt=0xe8c486,
       rust=0x734331,patina=0x527369,slate=0x394c4b,bronze=0x806041,
       velvet=0x88332b,wine=0x5b2121,ivory=0xe2d6b7,snow=0xdde5ed;
 // One small print sheet. Lettering, the fractured dial and the posters
 // are the only painted details. Even the hands and minute indices cast relief.
 const print=canvasMap(1024,1024,c=>{
  const fill=(x,y,w,h,a)=>{c.fillStyle=a;c.fillRect(x,y,w,h)};
  const line=(pts,n,a)=>{
   c.beginPath();for(const p of pts)c.lineTo(...p);
   c.strokeStyle=a;c.lineWidth=n;c.stroke()
  };
  const text=(str,x,y,size,col,font='"Microsoft YaHei"')=>{
   c.textAlign='center';c.textBaseline='middle';c.font='bold '+size+'px '+font+',sans-serif';
   c.fillStyle=col;c.fillText(str,x,y)
  };
  const disc=(x,y,r,a)=>{c.fillStyle=a;c.beginPath();c.arc(x,y,r,0,tau);c.fill()};
  const age=(x,y,w,h,n)=>{
   for(let j=0;j<n;j++){
    const a=x+w*roll(),b=y+h*roll();
    fill(a,b,roll()**3*5+.5,1+roll()**6*24,j%3?'#1a1d2240':'#f0dbaf5a')
   }
   for(let j=0;j<56;j++){
    const u=x+w*roll(),k=h*(.061+.914*roll()**3);
    const g=c.createLinearGradient(0,y,0,y+k);
    g.addColorStop(0,'#381c0db3');g.addColorStop(1,'#4b342000');fill(u,y,.5+roll()**2*11,k,g)
   }
  };
  // Marquee. The pale enamel letters pick up spill from the lamps under the lip.
  fill(0,0,1024,192,'#612d2a');
  for(const y of [11,176])fill(12,y,1000,4,'#dbc185');
  for(let j=0;j<4;j++){
   let x=197+209*j;
   text('松岭剧场'[j],x+4,106,137,'#271b19');
   text('松岭剧场'[j],x,98,137,'#ffebbd');
   if(j<3)for(let i=0;i<4;i++)fill(x+103,14+50*i,4,6,'#21262b')
  }
  for(let x of [62,962]){
   line([[x,54],[x+20,96],[x,138],[x-20,96],[x,54]],5,'#ebc28d');
   disc(x,96,7,'#ebc28d')
  }
  age(0,0,1024,192,2600);
  // Worn vitreous enamel. Rain gets in around screws, exposing a light
  // primer, then rust and bare steel in the centre of each chip.
  c.save();c.beginPath();c.rect(0,0,1024,192);c.clip();
  for(let i=0;i<490;i++){
   const u=roll(),x=1024*u,k=roll(),side=i%2;
   const b=Math.min(1,abs(u-.5)*2);
   const y=side?191-k*k*(21+43*b):k*k*(23+32*b);
   const size=1+10*roll()**3+14*b**4*roll()**3;
   const pts=Array.from({length:11},(_,j)=>{
    const a=j*tau/11,r=size*(.32+.95*roll());
    return [x+1.37*cos(a)*r,y+sin(a)*r]
   });
   line(pts,.64+size*.15,'#d2b992a8');
   c.fillStyle=i%3?'#402b24bd':'#191d20c6';c.fill();
   if(i%8===0)fill(x,y,1+size*.18,size*3.5,'#4925167a')
  }
  for(const x of [22,299,504,714,1002])for(const y of [19,173]){
   disc(x,y,7,'#361d19');disc(x-1,y-1,4,'#b29368');line([[x-2,y-2],[x+2,y+2]],1.2,'#3e2e2a')
  }
  c.restore();
  c.save();c.translate(256,470);
  const glow=c.createRadialGradient(-27,-22,47,0,0,255);
  glow.addColorStop(0,'#f6e8c9');glow.addColorStop(.83,'#cbbda0');glow.addColorStop(1,'#686156');
  fill(-256,-256,512,512,glow);
  disc(0,0,208,'#534c40');disc(0,0,205,'#e2d5b7');
  disc(0,0,136,'#87765e');disc(0,0,133,'#d1c4a8');
  for(let i=1;i<=12;i++){
   const a=pi*i/6;
   text(String(i),sin(a)*171,-cos(a)*171+3,51,'#27251e','Georgia')
  }
  text('松　岭',0,-70,23,'#574b3a');text('1 9 3 6',0,79,20,'#574b3a','Georgia');
  for(let i=0;i<10;i++){
   let pts=[[115,94]],theta=i*.63;
   for(let j=0;j<10;j++){
    const [x,y]=pts.at(-1),k=theta+1.2*(roll()-.5);
    pts.push([x+46*cos(k),y+44*sin(k)])
   }
   line(pts,4,'#fff3db6b');line(pts,1.86,'#101317c4')
  }
  age(-256,-256,512,512,1425);c.restore();
  // Two letterpress bills in the ticket hall.
  for(let i=0;i<2;i++){
   c.save();c.translate(518+254*i,220);c.beginPath();c.rect(0,0,248,456);c.clip();
   fill(0,0,250,456,'#d3b68c');fill(9,9,230,438,i?'#4a5e5c':'#964936');
   disc(120,145,81,'#d2b387');disc(120,145,62,'#e0cf9f');
   for(let k=0;k<3;k++){
    c.fillStyle=['#846755','#434d4b','#24383c'][k];c.beginPath();c.moveTo(9,350);
    for(let x=9;x<240;x+=4)c.lineTo(x,150+k*48+37*cos(x*.03+k*3)+25*roll());
    c.lineTo(239,350);c.fill()
   }
   text(i?'初雪':'归途',124,332,86,'#f0d7a4');text('松 岭 剧 场',124,405,22,'#dcc992');
   age(0,0,250,456,1400);c.restore()
  }
  fill(0,771,648,147,'#20403d');text('售　票　处',324,845,96,'#e8d0a6');
  age(0,771,648,147,840);
  fill(688,734,326,278,'#efdeb8');
  for(let r=0;r<8;r++){
   for(let j=0;j<5;j++)fill(701,755+r*31+j*4,300,1.4,'#45392d');
   for(let j=0;j<17;j++){
    const x=705+j*17,y=757+r*31+16*roll();disc(x,y,3.1,'#392819');fill(x+2,y-11,1.3,11,'#392819')
   }
  }
 });
 const signUV=[3,3,1018,186],dialUV=[4,218,504,504],notesUV=[690,735,322,275];
 // The temporary transforms are local to each batch. Reuse the same primitive
 // buffers while placing the masonry, instruments, steelwork and light fittings.
 const house=new T.Group(),board=new T.Group(),halos=new T.Group();
 const pinX=-2.182,pinY=1.751,pinZ=1.01;
 const cube=new T.BoxGeometry(),square=new T.PlaneGeometry(),round=new T.SphereGeometry(1,10,7);
 const tubeGeo=new Map(),dummy=basic(0xffffff);
 const METAL=1,GLASS=2,CLOTH=3,ICE=4,DRIFT=5,LAMP=6,DIAL=7,SIGN=8,PRINT=9,PLUSH=10,FOG=11,STRING=12;
 function part(g,geo,x,y,z,sx,sy,sz,c,k=0,v=0){
  const a=new T.Mesh(geo,dummy);a.position.set(x,y,z);a.scale.set(sx,sy,sz);
  a.userData={c,k,v};g.add(a);return a
 }
 const block=(g,x,y,z,w,h,d,c,k,v)=>part(g,cube,x,y,z,w,h,d,c,k,v);
 const trim=(g,x,y,z,w,h,d,c)=>block(g,x,y,z,w,h,d,c,METAL);
 const bulb=(g,x,y,z,r,c,off)=>part(g,round,x,y,z,r,r,r,c,LAMP,off);
 function rod(g,a,b,r,c,n=7,r2=r){
  const p=V(...a),q=V(...b),u=p.clone().lerp(q,.5),key=n+':'+r2/r;
  if(!tubeGeo.has(key))tubeGeo.set(key,new T.CylinderGeometry(r2/r,1,1,n));
  const ob=part(g,tubeGeo.get(key),u.x,u.y,u.z,r,p.distanceTo(q),r,c,METAL);
  ob.quaternion.setFromUnitVectors(V(0,1,0),q.sub(p).normalize());return ob
 }
 function coil(g,x,y,z,r,t,c,n=32){
  return part(g,new T.TorusGeometry(r,t,5,n),x,y,z,1,1,1,c,METAL)
 }
 function cable(g,path,t,c=iron,n=12){
  const geo=new T.TubeGeometry(new T.CatmullRomCurve3(path.map(a=>V(...a))),n,t,5,false);
  return part(g,geo,0,0,0,1,1,1,c,METAL)
 }
 function panel(g,x,y,z,w,h,rect,k=PRINT){
  const o=part(g,square,x,y,z,w,h,1,0xffffff,k);o.userData.rect=rect;return o
 }
 function cut(g,pts,z,d,c){
  const shp=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
  const geo=new T.ExtrudeGeometry(shp,{depth:d,bevelEnabled:false});
  return part(g,geo,0,0,z,1,1,1,c)
 }
 function grid(g,n,m,point,c,k,v){
  const geo=new T.PlaneGeometry(1,1,n,m),p=geo.attributes.position;
  for(let i=0;i<p.count;i++)p.setXYZ(i,...point(i%(n+1)/n,Math.floor(i/(n+1))/m));
  geo.computeVertexNormals();
  return part(g,geo,0,0,0,1,1,1,c,k,v)
 }
 // Crests rise out of the same ledge as the snow develops. Pin each edge.
 function drift(g,x,y,z,w,d,h,n=22){
  const a=roll()*tau;
  grid(g,n,7,(u,v)=>{
   const f=Math.sqrt((1-(2*u-1)**4)*(1-(2*v-1)**2));
   const k=.70+.13*sin(a+u*8-v*2)+.073*cos(u*14+v*5)+.034*roll();
   return [x+w*(u-.5),y-.009+h*f*k,z+d*(v-.5)]
  },snow,DRIFT,y-.009)
 }
 function ice(g,x,y,z,w,h,n){
  const phase=roll()*tau;
  for(let i=0;i<n;i++){
   const f=(i+roll())/n,a=x+w*(f-.5),b=z+roll()*.058;
   const acc=.7+.23*cos(f*8+phase)+.073*sin(f*17+phase);
   const len=h*(.066+.98*roll()**2)*acc,r=.012+.048*roll()+len*.021;
   const geo=new T.CylinderGeometry(r,.002,len,6,6),p=geo.attributes.position;
   const lean=.042*sin(phase+i*2.29)-.033;
   for(let j=0;j<p.count;j++){
    const k=.5-p.getY(j)/len;
    const lump=.74+.36*(1-k)**5+.132*cos(15*k+i)+.073*sin(34*k+phase);
    p.setX(j,p.getX(j)*lump+lean*k*k*len);
    p.setZ(j,p.getZ(j)*lump+.012*cos(k*6+i))
   }
   geo.computeVertexNormals();part(g,geo,a,y-len*.5,b,1,1,1,0xa3c2cf,ICE,y)
  }
 }
 function haze(x,y,z,w,h,c,off){
  part(halos,square,x,y,z,w,h,1,c,LAMP,off)
 }


 // Street floor. Deep rebates for the paired doors and the old booking window.
 // The plinth pulls in at the west end, clear of the switchback below it.
 const foyer=group(house);
 block(foyer,1.91,-3.68,-1.65,8.08,10.8,2.66,shadow);
 block(foyer,1.62,1.855,-1.353,8.72,.42,2.426,concrete);
 block(foyer,1.63,2.115,-1.13,8.82,.154,2.77,stone);
 for(let i=0;i<4;i++){
  const x=-1.32+i*2.066;
  block(foyer,x,-4.64,-.112,1.89,6.66,.46,slate);
  for(let y of [-1.52,-4.22,-6.92]){
   trim(foyer,x,y,-.021,2.09,.119,.47,steel);
   for(let j of [-1,1]){
    trim(foyer,x+.412*j,y-1.16,.132,.762,1.85,.054,iron);
    block(foyer,x+.412*j,y-1.15,.165,.659,1.685,.036,0x23353b,GLASS);
    trim(foyer,x+.412*j,y-.814,.205,.738,.052,.095,steel)
   }
  }
  block(foyer,x-.958,-4.615,-.14,.234,8.91,.715,concrete)
 }
 for(let j=0;j<5;j++){
  const x=-2.31+2.062*j;
  block(foyer,x,.224,-.099,.368,2.938,.635,stone);
  block(foyer,x,-.906,-.044,.48,.718,.781,slate);
  trim(foyer,x,1.38,-.02,.462,.185,.817,bronze);
  for(let k=-1;k<=1;k++)block(foyer,x+.091*k,.328,.222,.042,1.76,.074,plaster);
  if(j===4)break;
  if(j===0){
   block(foyer,x+1.055,-.686,-.037,1.69,1.294,.435,patina);
   block(foyer,x+1.055,.522,-.244,1.718,1.084,.102,0x242726,GLASS);
   for(let i=0;i<12;i++)trim(foyer,x+.273+.138*i,.532,-.008,.015,1.22,.021,brass);
   trim(foyer,x+1.052,-.034,.178,1.716,.095,.526,bronze);
   panel(foyer,x+1.052,1.249,-.086,1.65,.371,[0,772,648,144]);
   continue
  }
  for(let i=0;i<2;i++){
   const d=group(foyer,x+.24+i*.8,.193,-.16,i&&j===1?-.57:0);
   block(d,.394,0,0,.789,2.61,.072,slate);
   trim(d,.394,.31,.038,.68,1.689,.036,bronze);
   block(d,.394,.31,.062,.588,1.605,.023,0x263133,GLASS);
   for(let h of [.558,.968])trim(d,.394,h,.093,.671,.043,.061,brass);
   trim(d,i?.111:.68,-.19,.147,.035,.638,.046,gilt);
   if((i+j)%2===0)panel(d,.384,.23,.091,.507,.915,[519+254*i,223,245,451])
  }
 }
 block(foyer,2.273,-1.302,.684,8.08,.259,2.346,concrete);
 for(let j=0;j<4;j++)block(foyer,2.345,-1.51-j*.174,1.912+j*.301,5.88,.185,.322,stone);
 drift(foyer,2.22,-1.17,.91,7.917,1.87,.71);
 for(let x of [-1.501,5.916]){
  trim(foyer,x,-4.26,1.62,.297,6.449,.307,steel);
  rod(foyer,[x,-3.8,.193],[x,-1.4,1.652],.082,steel)
 }
 // A stepped clock pier in ribboned cast stone. The waist is glazed
 // through the flutes, the clock has a separate bezel and broken enamel.
 const pier=group(house,-1.74,0,0);
 block(pier,0,4.34,-1.741,2.063,5.642,1.488,stone);
 block(pier,0,5.768,-.447,2.063,2.786,1.063,stone);
 for(let x of [-.949,.949])block(pier,x,3.365,-.473,.192,2.435,1.17,stone);
 block(pier,0,2.22,-.407,1.819,.157,1.13,stone);
 block(pier,0,5.719,.018,2.004,2.41,.25,patina);
 block(pier,0,3.442,-.884,1.726,2.16,.121,iron);
 for(let i=0;i<7;i++){
  const x=(i-3)*.231;
  for(let j=0;j<4;j++){
   if(i===1&&j===2||i===2&&j===3)continue;
   const o=block(pier,x,2.619+j*.488,-.792,.208,.464,.02,0x586665,GLASS,i===1||i===5?0:.22+i*.028);
   if(i===1&&j===3)o.rotation.x=.322
  }
  trim(pier,x-.112,3.448,-.745,.025,2.008,.092,bronze);
  if(i%2===0)trim(pier,x,4.29,.083,.049,.343,.181,brass)
 }
 for(let s of [-1,1]){
  block(pier,s*.887,3.366,.12,.348,2.306,.437,plaster);
  for(let j=0;j<3;j++)block(pier,s*(.777+.098*j),3.382,.335,.042,2.22,.086,stone);
  if(s===1)for(let v of [4.481,6.934,7.166]){
   block(pier,0,v,-1.129,2.19,.097,2.8,concrete);
   trim(pier,0,v+.065,.253,2.191,.055,.136,bronze)
  }
  trim(pier,s*1.012,5.74,.167,.083,2.519,.142,brass);
  trim(pier,s*.953,5.74,.203,.017,2.36,.074,bronze);
  for(let j=0;j<3;j++){
   const y=6.74-.115*j;
   trim(pier,s*(.74+.06*j),y,.162,.428-.109*j,.051,.079,gilt)
  }
  trim(pier,s*.933,4.691,.206,.078,.689,.076,brass).rotation.z=-s*.67;
  if(s===1)for(let j=0;j<3;j++){
   const z=-.399-j*.76;
   trim(pier,1.042,4.5,z,.077,4.737,.112,slate);
   trim(pier,-1.042,4.62,z,.077,4.331,.096,slate)
  }
 }
 // Behind the broken grille, a cello still leans in its cradle.
 const cello=group(pier,-.017,2.868,-.129,-.129);
 cello.rotation.z=-.169;
 const outline=[[0,.435],[.123,.432],[.186,.394],[.214,.312],[.191,.195],[.16,.133],[.218,.127],[.145,.098],[.126,.012],[.165,-.062],[.236,-.084],[.192,-.105],[.27,-.209],[.282,-.327],[.239,-.419],[.151,-.468],[0,-.49]];
 const shell=[...outline,...outline.slice(1,-1).reverse().map(([x,y])=>[-x,y])];
 cut(cello,shell,-.126,.168,0x583020);
 cut(cello,shell,.041,.02,0xb86031);
 cable(cello,shell.map(([x,y])=>[x,y,.069]),.008,brass,43);
 trim(cello,0,.581,.01,.064,.812,.071,0x453126);
 trim(cello,0,.492,.091,.079,.734,.04,tar);
 trim(cello,0,-.311,.091,.081,.27,.046,iron);
 block(cello,0,-.127,.106,.16,.032,.121,ivory);
 coil(cello,0,.996,.054,.054,.024,bronze,15);
 for(let s of [-1,1]){
  cable(cello,[[s*.144,.08,.072],[s*.108,.086,.072],[s*.136,-.091,.072],[s*.144,-.158,.072],[s*.102,-.191,.072]],.013,tar);
  rod(cello,[s*.034,.917,.011],[s*.123,.917,.011],.017,iron,6,.026)
 }
 for(let j=0;j<4;j++)rod(cello,[(j-1.5)*.013,.889,.134],[(j-1.5)*.016,-.238,.152],.003,gilt,4);
 rod(pier,[.242,2.359,.023],[.433,3.893,.047],.013,brass);
 trim(pier,0,2.36,-.03,1.59,.119,.619,0x453126);
 trim(pier,0,2.443,.219,1.736,.067,.104,brass);
 for(let s of [-1,1]){
  trim(pier,s*.577,3.429,.127,.042,2.051,.146,bronze);
  trim(pier,s*.51,3.793,.17,.033,1.287,.148,brass);
  trim(pier,s*.371,4.263,.09,.039,.538,.089,brass).rotation.z=-s*.798
 }
 drumCase(-.43,2.516,.286);drumCase(-.461,2.683,.193);
 function drumCase(x,y,w){
  block(pier,x,y,-.072,w,.119,.304,0x563c2c);trim(pier,x,y,.084,w+.013,.011,.022,brass)
 }
 // Copper crown, cracked at the corner. The west fin is missing its cap.
 for(let j=0;j<3;j++){
  const w=1.743-.498*j;
  block(pier,0,7.313+.208*j,-.84,w,.216,1.832,slate);
  trim(pier,0,7.411+.208*j,-.84,w+.105,.06,1.99,patina);
  drift(pier,0,7.449+.208*j,.005,w+.124,.378,.22,11)
 }
 for(let i=-3;i<=3;i++){
  const h=.982-.174*abs(i);
  trim(pier,.223*i,6.886+h*.5,.195,.128,h,.256,i%2?bronze:brass);
  if(i!==-3)block(pier,.223*i,6.91+h,.191,.159,.074,.284,stone)
 }
 for(let i=0;i<6;i++){
  const x=-.56+i*.21;
  rod(pier,[x,7.304,-1.367],[x+.36*roll()-.17,7.95+roll()*.717,-1.323+roll()*.38],.021,rust)
 }
 const clock=group(pier,0,5.695,0);
 rod(clock,[0,0,.147],[0,0,.36],.976,iron,64,.948);
 for(let [r,t,z,c] of [[.975,.045,.238,bronze],[.943,.04,.352,brass],[.894,.047,.372,patina],[.84,.018,.39,gilt]])coil(clock,0,0,z,r,t,c,64);
 const discGeo=new T.CircleGeometry(.843,72);
 const disc=part(clock,discGeo,0,0,.379,1,1,1,0xffffff,DIAL,.92);
 disc.userData.rect=dialUV;
 for(let i=0;i<60;i++){
  const a=i*pi/30;
  trim(clock,.774*sin(a),.774*cos(a),.392,i%5?.012:.033,i%5?.054:.107,.017,iron).rotation.z=-a;
  if(i%5===0){
   const cx=1.008*sin(a),cy=1.008*cos(a),off=i%3===1?0:.15+.071*(i%4);
   rod(clock,[cx,cy,.151],[cx,cy,.279],.047,bronze,8);
   bulb(clock,cx,cy,.285,.032,0xffcf82,off);
   haze(cx-1.74,cy+5.695,.365,.45,.45,0xffbe69,off)
  }
 }
 for(let [a,len,w] of [[-.969,.503,.057],[.943,.708,.041]]){
  const h=group(clock,0,0,.42);h.rotation.z=a;
  trim(h,0,len*.394,0,w,len*1.21,.044,tar);
  trim(h,0,len*.711,.017,w*1.61,len*.29,.029,iron)
 }
 rod(clock,[0,0,.421],[0,0,.497],.086,bronze,20,.061);
 haze(-1.74,5.695,.534,3.68,3.68,0xec9a49,.92);
 haze(-1.56,3.49,-.613,1.85,2.9,0xffb95e,.41);
 // The cornice shelters the dial except at the cracked upper bead.
 trim(pier,-.523,6.966,.318,1.182,.058,.331,patina);
 drift(pier,-.522,6.99,.29,1.267,.416,.258,19);
 // Keep the snow flush with the curved upper bezel.
 const rimSnow=grid(pier,32,6,(u,v)=>{
  const a=-.783+1.334*u;
  const depth=.128*(1-(2*u-1)**4)*(1-(2*v-1)**2)*(.74+.26*sin(11*u)+.13*roll());
  return [.995*sin(a),5.699+.995*cos(a)+depth,.18+.239*v]
 },snow,DRIFT,0);
 rimSnow.userData.rim=true;
 drift(pier,0,4.566,.229,2.161,.406,.415);
 drift(pier,0,7.244,-.761,2.231,2.204,.461);
 ice(pier,.49,4.568,.364,1.139,1.676,25);
 ice(pier,-.477,6.995,.446,1.082,1.056,22);
 // Slipped rain leader. A frozen fan grows out of the open joint.
 for(let [a,b] of [[7.07,4.76],[4.443,2.067],[1.69,-2.18]]){
  const x=b<0?-.67:-1.019;
  rod(pier,[x,a,.487],[x-.079,b,.526],.087,patina,11);
  for(let j=0;j<4;j++){
   const f=j/3,y=lerp(a,b,f);
   rod(pier,[x-.079*f,y+.067,.487+.039*f],[x-.079*f,y-.036,.487+.039*f],.105,bronze,11);
   if(j%2===0)trim(pier,x+.011,y,.334,.055,.048,.433,iron)
  }
 }
 ice(pier,-1.019,4.82,.559,.291,2.768,20);
 ice(pier,-.658,2.127,.71,.775,1.635,19);
 for(let j=0;j<2;j++){
  const q=-1.018+j*.299;
  cable(pier,[[q,2.361,.481],[q+.071,1.784,.465],[q+.179,1.573,.289],[q+.177,.588,.296]],.047,steel);
  rod(pier,[q,1.655,-.693],[q+.249,.976,.142],.063,bronze)
 }
 // Ledging under the exposed stage, and a marquee on a failing left pin.
 board.position.set(pinX,pinY,pinZ);
 block(house,-.124,1.893,.317,4.774,.167,1.214,iron);
 trim(house,-.124,2.026,.906,4.769,.083,.136,bronze);
 drift(house,-.139,2.061,.687,4.727,.643,.296);
 for(let j=0;j<9;j++){
  trim(house,-2.311+j*.544,2.016,.36,.074,.194,1.106,steel);
  if(j%2===0)rod(house,[-2.316+j*.544,2.682,.125],[-2.316+j*.544,2.066,.848],.021,iron)
 }
 const banner=group(board,2.031,0,0);
 block(banner,0,0,.118,4.61,.938,.282,slate);
 for(let s of [-1,1]){
  trim(banner,0,.421*s,.273,4.679,.117,.132,bronze);
  for(let i=0;i<11;i++){
   const bend=i===9&&s<0;
   if(i===10&&s<0)continue;
   const lip=trim(banner,(i-5)*.432,.489*s-(bend?.084:0),.193,.428,.044,.301,i%3?brass:bronze);
   lip.rotation.z=bend?-.418:.013*sin(i*3.246)
  }
  for(let j=0;j<24;j++){
   const x=-2.204+j*.191;
   rod(banner,[x,s*.423,.324],[x,s*.423,.377],.044,iron,7);
   if(roll()>.241){
    const off=(j>3&&j<8&&s>0||j>15&&j<22&&s<0||j%6===1)?0:.045+roll()*.604;
    bulb(banner,x,s*.423,.383,.034,0xffd596,off);
    part(halos,square,x+2.031,s*.423,.442,.525,.459,1,0xffc675,STRING,off)
   }
  }
  for(let j=0;j<3;j++)trim(banner,s*(2.302+.067*j),0,.104,.064,.874-j*.146,.419,j===1?brass:slate)
 }
 panel(banner,0,0,.265,4.529,.716,signUV,SIGN);
 for(let i=0;i<11;i++)for(let s of [-1,1]){
  const x=(i-5)*.438;
  rod(banner,[x,s*.31,.257],[x,s*.31,.288],.017,bronze,6);
  if(i===8&&s===-1)continue;
  if(i%3!==1)trim(banner,x,s*.354,.266,.287,.018,.026,steel)
 }
 cable(banner,[[1.556,-.45,.171],[1.91,-.791,.249],[2.21,-.741,.353],[2.283,-.49,.181]],.019,iron,10);
 trim(banner,2.19,-.537,.181,.407,.116,.213,rust).rotation.z=.319;
 drift(banner,0,.508,.182,4.804,.424,.278);
 ice(banner,-1.14,-.456,.198,2.38,.97,27);
 ice(banner,1.955,-.468,.195,.769,1.574,19);
 for(let i=0;i<7;i++)trim(banner,1.49+.087*i,-.573-.16*roll(),.028,.029,.424,.041,iron).rotation.z=.314*roll();
 cable(house,[[-2.21,2.203,.341],[-2.383,1.75,.683],[-2.401,.816,.781],[-2.031,.42,.912],[-1.83,1.29,.444],[-1.896,1.877,.349]],.022,iron,21);


 // The open end of the hall. The two severed trusses leave an irregular
 // skylight over the instrument and a strip of fly loft above the red drape.
 const hall=group(house);
 block(hall,1.234,4.159,-2.723,4.036,4.33,.193,shadow);
 for(let j=0;j<7;j++){
  const x=-.411+j*.564;
  block(hall,x,4.264,-2.602,.536,3.914,.108,j%2?0x615346:0x665748);
  trim(hall,x-.269,4.29,-2.516,.055,3.873,.085,bronze);
  block(hall,x,2.861,-2.495,.462,1.177,.087,0x48372d);
  trim(hall,x,3.499,-2.429,.556,.069,.128,bronze)
 }
 // A high transom catches the sky on the other side of the building.
 for(let j=0;j<4;j++){
  const x=.038+j*.726;
  block(hall,x,4.754,-2.471,.706,1.386,.142,iron);
  block(hall,x,4.742,-2.385,.624,1.296,.042,0x62777a,GLASS,j===2?.111:0);
  if(j===1){
   cut(hall,[[x-.302,5.386],[x-.302,4.796],[x-.122,5.079],[x+.059,4.86],[x+.038,5.262],[x+.228,5.384]],-2.362,.009,0x202222);
   trim(hall,x,4.42,-2.296,.913,.089,.073,0x523625).rotation.z=-.461
  }
  trim(hall,x,4.742,-2.344,.036,1.302,.06,steel);
  for(let y of [4.56,5.071])trim(hall,x,y,-2.338,.72,.043,.046,steel)
 }
 trim(hall,1.127,3.994,-2.399,3.145,.091,.276,stone);
 block(hall,2.738,4.283,-1.536,.284,4.42,2.181,slate);
 block(hall,1.04,5.823,-2.127,4.15,.121,1.298,steel);
 cut(hall,[[-.89,5.957],[-.89,6.837],[-.414,6.817],[-.392,6.674],[.183,6.734],[.239,6.489],[.658,6.483],[.645,6.38],[1.043,6.33],[1.127,6.216],[1.42,6.215],[1.58,5.957]],-.452,.676,concrete);
 cut(hall,[[1.73,5.983],[2.045,6.083],[2.118,6.235],[2.321,6.225],[2.35,6.467],[2.637,6.62],[3.02,6.835],[3.412,6.736],[3.436,5.832]],-.344,.61,stone);
 for(let i=0;i<18;i++){
  const x=-.58+i*.201,y=6.067+abs(1.57-x)*.284;
  block(hall,x,y+roll()*.188,-.047,.181+roll()*.125,.104,.437,i%3?0x835342:0x5b4642).rotation.z=.331*(roll()-.5);
  if(i%2===0)rod(hall,[x,y-.107,.011],[x+.289*roll(),y+.351+.419*roll(),-.11],.016,rust,5)
 }
 for(let j=0;j<2;j++){
  const root=group(hall,-.36,6.531,-.648-j*1.804);
  root.rotation.z=j?-.043:.107;
  for(let i=0;i<8;i++){
   const x=.437*i;
   for(let y of [0,.454])trim(root,x,y,0,.478,.06,.119,steel);
   if(i!==6)rod(root,[x-.217,0,0],[x+.21,.454,0],.035,rust,5);
   if(i%2)rod(root,[x-.217,.454,0],[x+.21,0,0],.022,steel,5)
  }
  for(let i of [0,1,5,7]){
   const x=i*.435;
   trim(root,x,.488,.051,.136,.088,1.44,steel).rotation.x=.237*i-.356
  }
 }
 const tin=group(hall,.017,7.038,-1.086);
 tin.rotation.set(-.214,-.172,.302);
 for(let j=0;j<10;j++)trim(tin,j*.126,0,0,.124,.042,1.72,j%2?slate:steel).rotation.z=j%2?-.278:.278;
 cable(hall,[[-.452,6.911,-.582],[.2,6.218,-.274],[.83,6.002,.152],[2.193,5.783,.339],[2.6,6.019,.284],[3.12,6.522,.074]],.024,iron,24);
 cable(hall,[[-.465,7.011,-.747],[.53,6.751,-.17],[2.02,6.53,.196],[3.308,7.094,.019]],.013,iron);
 for(let i=0;i<5;i++){
  const x=-.264+i*.687;
  trim(hall,x,6.076,-1.124,.102,.224,2.94,rust);
  rod(hall,[x,5.997,-1.613],[x+.189*roll(),5.747,.072],.03,bronze)
 }
 // Theatre mouldings survive in fragments down the right edge.
 for(const [y,h,z,c] of [[5.89,.259,.135,slate],[5.993,.074,.296,brass],[5.744,.076,.313,bronze],[5.67,.042,.345,gilt]]){
  trim(hall,1.451,y,z,4.272,h,.26,c)
 }
 for(let j=0;j<41;j++){
  const x=-.591+.098*j;
  if(j>18&&j<24)continue;
  trim(hall,x,5.872,.286,.049,.175,.093,j%2?bronze:brass)
 }
 drift(hall,.745,6.031,.291,2.859,.447,.306);
 ice(hall,.063,5.738,.409,1.286,1.356,25);
 ice(hall,2.031,5.733,.401,1.324,1.834,29);
 // Splintered floor around an empty stool, music stand and baby grand.
 for(let i=0;i<26;i++){
  const x=-.662+i*.136;
  block(hall,x,2.213,-1.231,.131,.059,2.93,[0x8b6549,0x94684b,0x815f49][i%3]);
  trim(hall,x,2.163,.241,.128,.168,.076,bronze)
 }
 const piano=group(hall,.449,2.243,-.463,.181);
 const black=0x191719,walnut=0x49312a;
 // Case, harmonic table, bracing and the open lid share a curved rim.
 const rimPath=[[-.803,.043],[.803,.043],[.803,-.521],[.763,-.727],[.58,-.884],[.376,-.995],[.242,-1.146],[.154,-1.532],[.053,-1.726],[-.141,-1.826],[-.49,-1.822],[-.694,-1.731],[-.795,-1.541]];
 function pianoShell(g,y,h,c){
  const geo=new T.ExtrudeGeometry(new T.Shape(rimPath.map(([x,z])=>new T.Vector2(x,-z))),{depth:h,bevelEnabled:false});
  const o=part(g,geo,0,y,0,1,1,1,c);o.rotation.x=-Q
 }
 pianoShell(piano,.618,.271,black);
 pianoShell(piano,.892,.023,brass);
 for(let i=0;i<21;i++){
  const x=-.75+.069*i;
  rod(piano,[x,.93,-.281],[-.614+i*.032,.935,-1.591+.037*i],.0035,brass,4)
 }
 for(let x of [-.711,.719,-.351]){
  const z=x===-.351?-1.525:-.114;
  rod(piano,[x,.058,z],[x,.645,z],.028,black,9,.058);
  for(let y of [.068,.186,.494,.542])rod(piano,[x,y,z],[x,y+.023,z],.052,brass,9);
  coil(piano,x,.044,z,.029,.011,bronze,12)
 }
 trim(piano,0,.628,.138,1.605,.1,.258,walnut);
 trim(piano,0,.806,.031,1.491,.168,.069,black);
 trim(piano,0,.737,.051,1.481,.021,.141,brass);
 for(let s of [-1,1]){
  block(piano,s*.764,.749,.148,.077,.132,.267,black);
  trim(piano,s*.082,.353,-.212,.024,.493,.045,brass);
  rod(piano,[s*.047,.148,-.219],[s*.047,.068,.035],.019,brass)
 }
 block(piano,0,.134,-.187,.256,.058,.118,black);
 for(let i=0;i<52;i++){
  const x=(i-25.5)*.0277;
  block(piano,x,.708,.181,.0266,.057,.213,ivory);
  if(![2,6].includes(i%7)&&i<51)block(piano,x+.014,.739,.207,.015,.062,.157,black)
 }
 const lid=group(piano,-.798,.941,0);lid.rotation.z=.485;
 const leaf=group(lid,.798);pianoShell(leaf,0,.047,black);
 trim(leaf,0,.009,.044,1.596,.015,.013,bronze);
 rod(piano,[.661,.901,-.487],[.409,1.569,-.487],.015,bronze);
 const stand=group(piano,-.09,.902,-.073);
 stand.rotation.x=-.273;
 block(stand,0,.161,0,.647,.332,.029,walnut);
 for(let i of [-1,1])panel(stand,i*.143,.18,.05,.288,.338,notesUV).rotation.y=-i*.212;
 trim(stand,0,.024,.041,.684,.045,.134,brass);
 const stool=group(hall,.583,2.243,.056,-.252);
 block(stool,0,.396,0,.677,.108,.311,0x47302a);
 for(let s of [-1,1])for(let t of [-1,1])trim(stool,s*.279,.178,t*.117,.042,.368,.042,black);
 drift(hall,.354,2.241,.058,1.914,.37,.506);
 drift(hall,1.217,2.244,-.012,.979,.484,.592);
 drift(pier,-.341,2.449,.118,.937,.302,.316,13);
 ice(pier,-.417,2.447,.252,.708,.46,13);
 drift(hall,1.932,2.241,-.752,1.13,2.09,.783);
 for(let j=0;j<28;j++){
  const rock=part(hall,new T.DodecahedronGeometry(1),1.42+roll()*1.412,2.252+roll()*.13,-.61+roll()*.81,.05+.192*roll(),.073+.12*roll(),.147,roll()<.5?rust:stone);
  rock.rotation.set(roll(),roll(),roll())
 }
 // Old crimson velour. Gathered flutes, braided edge and a separate
 // split tail. All three move from fixed attachments in the same wind.
 function drape(left,width,height,z,cutaway){
  const point=(u,v)=>{
   const fold=pi*(u*(cutaway?5:13)-.09*v+.14*sin(v*6+u));
   const hem=.192*sin(14*u)+.098*cos(41*u)+.13*sin(7*u);
   const x=left+width*u+.212*sin(v*2.48)*(cutaway?-1:1)+.056*sin(v*7+u*3);
   const y=5.811-v*(height+hem*v*v);
   return [x,y,z+.119*cos(fold)+.042*cos(2*fold)+.123*sin(v*5+u)]
  };
  grid(hall,cutaway?22:54,28,point,cutaway?wine:velvet,CLOTH,cutaway?1.31:1);
  for(let s of [.066,.16])grid(hall,3,28,(u,v)=>{
   let [x,y,d]=point(s+u*.033,v);return [x,y,d+.021]
  },brass,CLOTH,cutaway?1.31:1);
  if(!cutaway)for(let j=0;j<25;j++){
   const [x,y,d]=point(.015+.04*j,1);
   const tassel=rod(hall,[x,y+.035,d],[x-.008,y-.036-.079*roll(),d+.012],.009,brass,5,.015);
   tassel.userData.k=CLOTH;tassel.userData.v=1
  }
  grid(hall,54,3,(u,v)=>{
   let [x,y,d]=point(u,.959+.013*v);return [x,y,d+.022]
  },brass,CLOTH,cutaway?1.31:1)
 }
 drape(1.388,1.016,3.105,.106,false);
 drape(1.341,.283,2.022,.258,true);
 for(let j=0;j<3;j++){
  const x0=-.742+j*1.103,w=1.253;
  const point=(u,v)=>{
   const curve=sin(pi*u),fold=sin(u*29+.98*v);
   return [x0+w*u,5.819-.405*curve-(.28+.057*fold)*v,.091+.096*curve+.062*fold+.079*j]
  };
  grid(hall,32,7,point,j===1?wine:velvet,PLUSH);
  grid(hall,32,2,(u,v)=>{let [x,y,z]=point(u,.787+v*.136);return [x,y,z+.012]},brass,METAL)
 }
 // A scalloped shell lamp on a chain above the book. Two circuits of
 // footlights fade before the last light above the keys gives out.
 const pendant=group(hall,.17,4.731,-.576);
 rod(pendant,[0,.164,0],[0,1.575,0],.011,iron);
 for(let j=0;j<6;j++)coil(pendant,0,.38+j*.09,0,.049,.008,bronze,10).rotation.y=(j%2)*Q;
 rod(pendant,[0,.012,0],[0,.231,0],.313,brass,16,.093);
 rod(pendant,[0,-.012,0],[0,.017,0],.331,bronze,16);
 bulb(pendant,0,-.015,0,.109,0xffcd84,.99);
 haze(.125,4.624,-.231,2.846,2.14,0xffaa4b,.99);
 haze(.139,4.629,-.362,.99,.99,0xffda9e,.99);
 // Scattering underneath the shade stops where the piano occludes the lamp.
 part(halos,square,.164,3.583,-.492,2.22,2.131,1,0xffb56a,FOG,.99);
 for(let j=0;j<9;j++){
  const x=-.571+j*.342;
  trim(hall,x,2.268,.308,.174,.14,.166,slate);
  bulb(hall,x,2.316,.37,.049,0xffb55e,j%2||j===4?0:.32+.334*roll())
 }


 // The surviving box seats turn toward the piano. Back, piping,
 // pivoting cushion, cast arms and side stanchions are all independent.
 const boxSeat=group(house,2.815,2.203,-.008);
 block(boxSeat,1.609,1.429,-2.581,3.377,3.084,.295,concrete);
 cut(boxSeat,[[0,2.89],[0,4.191],[.309,4.267],[.919,3.83],[.933,3.537],[1.46,3.48],[1.579,3.026],[2.361,3.208],[2.763,3.522],[3.214,3.549],[3.214,2.71]],-2.72,.311,stone);
 for(let i=0;i<3;i++){
  const x=.384+i*1.05;
  block(boxSeat,x,1.754,-2.383,.994,2.421,.144,slate);
  trim(boxSeat,x,1.849,-2.274,.914,1.965,.109,bronze);
  block(boxSeat,x,1.843,-2.193,.818,1.893,.074,0x2e383a,GLASS,i===1?.446:0);
  trim(boxSeat,x,1.827,-2.136,.041,1.953,.083,bronze);
  trim(boxSeat,x,2.121,-2.136,.856,.042,.081,bronze)
 }
 for(let row=0;row<3;row++){
  const z=-.084-row*.718,y=row*.247;
  block(boxSeat,1.592,y-.172,z,3.124,.322+y,.739,slate);
  for(let j=0;j<5;j++){
   if(row===1&&j===2||j===0&&row!==2)continue;
   const seat=group(boxSeat,.42+.56*j,1.5*y,z,-.279);
   if(row===0&&j===3)seat.rotation.set(-1.02,-.57,.203);
   const back=group(seat,0,.634,-.213);back.rotation.x=-.168;
   const cushion=group(seat,0,.36,-.143);cushion.rotation.x=(j+row)%3?-.976:0;
   block(back,0,0,0,.486,.612,.109,bronze);
   block(back,0,0,.055,.437,.561,.088,wine,PLUSH);
   block(cushion,0,0,.148,.436,.092,.381,velvet,PLUSH);
   for(let s of [-1,1]){
    trim(seat,s*.238,.27,0,.039,.54,.094,iron);
    trim(seat,s*.238,.532,0,.066,.049,.346,bronze);
    trim(back,s*.234,.031,.038,.018,.523,.027,brass)
   }
  }
 }
 // Stepped fracture through the outer wall, with a damaged return and rebar.
 block(boxSeat,3.103,.796,-1.078,.267,1.879,2.772,stone);
 for(let j=0;j<6;j++){
  const z=.079-j*.455,h=.254+j*.206+.18*roll();
  block(boxSeat,3.104,1.734+h*.5,z,.261,h,.455,stone);
  block(boxSeat,3.076,1.778+h,z,.312,.136,.446,concrete).rotation.x=.278*roll();
  rod(boxSeat,[3.109,1.766+h,z],[3.208-.42*roll(),1.91+h+.47*roll(),z-.17],.018,rust,6)
 }
 cable(boxSeat,[[3.093,2.154,-.112],[2.971,1.872,.451],[2.57,.083,.79],[2.77,-.814,.477],[2.881,-.939,.127]],.026,iron);
 trim(boxSeat,3.117,.843,.291,.323,1.742,.13,bronze);
 for(let h of [.46,.82,1.15,1.491])trim(boxSeat,3.117,h,.349,.355,.055,.077,patina);
 drift(boxSeat,1.46,.737,-1.554,2.743,.526,.311,13);
 for(let i=0;i<3;i++){
  const x=.141+1.326*i;
  trim(boxSeat,x,.452,.458,.055,.941,.059,patina);
  if(i<2)trim(boxSeat,x+.66,.887,.458,1.34,.071,.09,bronze).rotation.z=i?-.126:.013;
  for(let j=0;j<6&&i<2;j++){
   const k=x+j*.214;
   if(i&&j>2)continue;
   rod(boxSeat,[k,.107,.458],[k,.823,.458],.016,brass,5)
  }
 }
 drift(boxSeat,1.53,.012,.174,2.92,.312,.599);
 ice(boxSeat,.961,-.008,.31,1.811,1.278,22);
 // Split jamb, bent rain gutter and broken brickwork against the open sky.
 for(let j=0;j<31;j++){
  const h=roll()*.061+.101;
  for(let k=0;k<(j<15?3:2);k++){
   const x=2.784+k*.229+(j%2)*.095;
   block(house,x,2.266+.126*j,-.179,.217,h,.374,[0x794e43,0x966252,0x825947][Math.floor(roll()*3)]).rotation.z=(roll()-.45)*.124
  }
 }
 trim(house,2.738,4.147,.028,.096,3.954,.16,bronze);
 trim(house,2.871,4.007,.118,.084,3.784,.155,patina);
 cable(house,[[3.261,6.554,-.375],[3.179,5.243,-.023],[3.211,4.393,.173],[3.731,3.921,.632],[3.94,3.816,.772]],.077,slate,16);
 ice(house,3.927,3.871,.735,.338,2.101,14);
 cable(house,[[3.211,6.31,.016],[3.684,5.421,.311],[4.324,5.076,.222],[5.335,4.811,-1.31],[5.981,5.293,-2.18]],.019,iron);
 for(let i=0;i<11;i++){
  const a=i*.21,x=3.76+a,z=-2.3+.44*roll();
  rod(house,[x,4.99,z],[x+.116*roll(),5.41+.373*roll(),z+.071],.023,rust,5);
  block(house,x,5.231+.108*roll(),z,.246,.103,.386,roll()>.61?stone:rust).rotation.z=.31*roll()
 }
 for(let i=0;i<7;i++){
  const x=3.235+i*.474,y=5.15+roll()*.292;
  block(house,x,y,-2.486,.471,.122,.493,concrete).rotation.z=roll()*.22;
  if(i%3)rod(house,[x,y,-2.623],[x-.257,y+.939*roll(),-2.367],.022,rust,5)
 }
 // A double-skin ice run on the eastern joint. Its crest is anchored to
 // the gutter while the bottom edge follows the long-term freeze.
 for(let x of [-2.694,2.764]){
  grid(house,20,12,(u,v)=>{
   const ridge=cos(u*46+.52*sin(v*4));
   const y=(x<0?4.757:5.836)-.067*(1+ridge);
   const width=(.08+.318*sin(v*pi)**.552+.113*v)*(.81+.171*ridge);
   return [x+(u-.5)*width-.076*v,y-v*(1.281+1.23*ridge*ridge+.244*roll()),.523+.061*ridge+.048*roll()-.069*v]
  },0x8eaebd,ICE,x<0?4.757:5.836)
 }


 // One indexed buffer per moving assembly. The same stamp carries a print
 // rectangle, an ice anchor or a lamp circuit's cut-off, without per-prop draws.
 function bake(root,material,name){
  let count=0,size=0;
  root.updateMatrixWorld(true);
  root.traverse(o=>{
   if(!o.isMesh)return;
   const geo=o.geometry;
   count+=geo.attributes.position.count;size+=(geo.index||geo.attributes.position).count
  });
  const merged=new T.BufferGeometry(),index=count>65535?new Uint32Array(size):new Uint16Array(size);
  const pos=new Float32Array(3*count),nor=new Float32Array(3*count),rgb=new Float32Array(3*count);
  const stamp=new Float32Array(4*count);
  let offset=0,cursor=0;
  const inv=root.matrixWorld.clone().invert(),matrix=new T.Matrix4(),nm=new T.Matrix3();
  const p=V(),tone=new T.Color();
  root.traverse(o=>{
   if(!o.isMesh)return;
   const {index:idx,attributes:{position,normal,uv}}=o.geometry;
   const {k,c,v,rect}=o.userData;
   matrix.multiplyMatrices(inv,o.matrixWorld);nm.getNormalMatrix(matrix);
   tone.setHex(c);
   for(let i=0;i<(idx||position).count;i++)index[cursor++]=offset+(idx?idx.getX(i):i);
   for(let i=0;i<position.count;i++,offset++){
    p.fromBufferAttribute(position,i).applyMatrix4(matrix).toArray(pos,offset*3);
    p.fromBufferAttribute(normal,i).applyNormalMatrix(nm).toArray(nor,offset*3);
    tone.toArray(rgb,offset*3);
    const a=4*offset;
    stamp[a]=k;
    stamp[a+1]=k===ICE||k===DRIFT?v+matrix.elements[13]-o.position.y:v;
    if(o.userData.rim)stamp[a+1]=5.699+.995*cos(-.783+1.334*uv.getX(i));
    stamp[a+2]=rect?(rect[0]+rect[2]*uv.getX(i))/1024:uv.getX(i);
    stamp[a+3]=rect?1-(rect[1]+rect[3]*(1-uv.getY(i)))/1024:uv.getY(i)
   }
  });
  merged.setIndex(new T.BufferAttribute(index,1));
  merged.setAttribute('position',new T.BufferAttribute(pos,3));
  merged.setAttribute('normal',new T.BufferAttribute(nor,3));
  merged.setAttribute('color',new T.BufferAttribute(rgb,3));
  merged.setAttribute('stamp',new T.BufferAttribute(stamp,4));
  const ob=new T.Mesh(merged,material);
  ob.name=name;ob.position.copy(root.position);
  district.add(ob);return ob
 }
 // Three orthographic depth surveys of the stationary shell. Bake them once
 // into the RGB channels of one small texture, since the outdoor pass has
 // no shadow map. Moving cloth and changing snow receive light, never bake in.
 function shelterMap(geometry){
  const {position,stamp}=geometry.attributes,index=geometry.index.array;
  const width=512,px=width/14,depth=new Uint8Array(width*width*4);
  const u=new Float32Array(position.count),v=new Float32Array(position.count);
  const z=position.array;
  function project(channel,dx,dy){
   for(let i=0;i<u.length;i++){
    u[i]=(4+z[3*i]-z[3*i+2]*dx)*px-.5;
    v[i]=(3+z[3*i+1]-z[3*i+2]*dy)*px-.5
   }
   for(let i=0;i<index.length;i+=3){
    const a=index[i],b=index[i+1],c=index[i+2],tag=stamp.getX(a);
    if(tag===ICE||tag===DRIFT||tag===CLOTH)continue;
    const x1=u[b]-u[a],x2=u[c]-u[a],y1=v[b]-v[a],y2=v[c]-v[a];
    const det=x1*y2-x2*y1;
    if(abs(det)<.01)continue;
    const minX=Math.max(0,Math.ceil(Math.min(u[a],u[b],u[c]))),maxX=Math.min(width-1,Math.max(u[a],u[b],u[c]));
    const minY=Math.max(0,Math.ceil(Math.min(v[a],v[b],v[c]))),maxY=Math.min(width-1,Math.max(v[a],v[b],v[c]));
    const near=z[3*a+2],dz1=z[3*b+2]-near,dz2=z[3*c+2]-near;
    for(let y=minY;y<=maxY;y++)for(let x=minX;x<=maxX;x++){
     const s=((x-u[a])*y2-(y-v[a])*x2)/det,t=(x1*(y-v[a])-y1*(x-u[a]))/det;
     if(s<0||t<0||s+t>1)continue;
     const k=(y*width+x)*4+channel;
     depth[k]=Math.max(depth[k],Math.round((near+s*dz1+t*dz2+4)*39))
    }
   }
  }
  project(0,-.71,1.28);project(1,.89,.64);project(2,-.29,.237);
  const map=new T.DataTexture(depth,width,width);
  map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true;
  return map
 }
 const state={value:new T.Vector4()},hinge={value:0},buried={value:0};
 // A brief sweep from the van's work light accompanies the player's
 // recording. It never repairs the municipal circuit or advances the day.
 const spot={value:new T.Vector4()},duration=17.4;
 let audience=null,began=-100;
 const performing=()=>audience===S&&awakeTime-began<duration;
 const stopping=()=>performing()&&(recitalOn()||!canListen());
 const label=()=>stopping()?canListen()?'收起唱片':'收起车灯':'听《散场》';
 function play(){
  if(!district.visible||windowBlinds()||inMotion)return;
  if(stopping()){
   audience=null;cue('recitalEnd');msg(canListen()?'收起唱片，窗外只剩风声。':'收起车灯。',2300);
   return
  }
  audience=S;began=awakeTime;
  const heard=cue('recital');
  msg(muted?'车灯照在琴键上。按 M 开启声音，再按 E 听曲。':
   heard?'《散场》　·　钢琴与大提琴　　点剧场或按 E 停止':'车灯照在琴键上。可在设置里调高音乐音量。',3400)
 }
 const target=V(15.42,3.74,-12.11);
 function hit(ray){
  if(!district.visible||windowBlinds()||ray.distanceToPoint(target)>2.146)return null;
  return {kind:'playhouse',t:ray.origin.distanceTo(target),
   name:label()}
 }
 const uniforms={...waveHit,passWear,state,buried,spot,tilt:{value:0},printSheet:{value:print},shelter:{value:null}};
 const solid=new T.ShaderMaterial({
  uniforms,vertexColors:true,side:T.DoubleSide,
  vertexShader:`
   attribute vec4 stamp;
   uniform vec4 state;uniform float tilt,buried;
   varying vec3 wp,p,n,base;
   varying vec4 data;
   void main(){
    data=stamp;base=color;
    p=position;n=normal;
    if(stamp.x==3.){
     float f=clamp((5.81-p.y)/3.18,0.,1.);
     // The narrow end of the torn curtain has one surviving hook.
     float slack=buried*smoothstep(.88,1.26,stamp.y);
     p.y-=.462*f*slack;
     p.x+=slack*.239*f;
     float billow=sin(state.x*3.71-6.3*f+1.34*p.x)+.28*sin(state.x*6.15-8.7*f-2.49*p.x);
     float pull=state.y*stamp.y;
     float whip=sin(state.x*5.19+3.4*p.x-11.*f);
     p.x-=f*f*(.36+.24*billow+.11*whip)*pull;
     p.z+=f*(.36+.24*billow+.05*whip)*pull;
     p.y+=f*f*(.082*(1.+billow)+.075*whip)*pull;
     n.x-=pull*.089*billow;
    }
    if(stamp.x==4.||stamp.x==5.){
     float depth=stamp.x==4.?state.z:state.w;
     if(tilt==0.)depth+=buried*(stamp.x==4.?.293:.482);
     float h=(p.y-stamp.y)*depth;
     if(stamp.x==5.&&tilt!=0.)h*=1.-.641*smoothstep(.27,.83,-tilt);
     p.y=stamp.y+h;
     n.xz*=depth;
     if(stamp.x==4.&&tilt!=0.){
      p.xy+=vec2(sin(tilt),cos(tilt)-1.)*h;
     }
    }
    wp=(modelMatrix*vec4(p,1.)).xyz;
    gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);
   }`,
  fragmentShader:environmentCode+`
   uniform vec4 passWear,state;
   uniform sampler2D printSheet,shelter;
   uniform float tilt,buried;
   uniform vec4 spot;
   varying vec3 p,wp,n,base;
   varying vec4 data;
   float lamp(vec3 delta,vec3 N,float reach){
    return (.27+.73*max(0.,dot(N,normalize(delta))))*exp(-dot(delta,delta)*reach);
   }
   vec3 shade(vec3 point){
    vec2 q=point.xy+vec2(4.,3.);
    vec3 z;
    z.r=texture2D(shelter,(q-point.z*vec2(-.71,1.28))/14.).r;
    z.g=texture2D(shelter,(q-point.z*vec2(.89,.64))/14.).g;
    z.b=texture2D(shelter,(q-point.z*vec2(-.29,.237))/14.).b;
    return smoothstep(vec3(.046),vec3(.231),z*(255./39.)-(4.+point.z));
   }
   void main(){
    vec3 N=normalize(n)*(gl_FrontFacing?1.:-1.);
    vec3 obstruction=tilt==0.?shade(p+.015*N):vec3(0.);
    float kind=floor(data.x+.5);
    vec2 grain=vec2(p.x+.37*p.z,p.y+.54*p.z);
    float run=wn(vec2(grain.x*12.3,p.y*1.16));
    float grit=wn(grain*56.2);
    float stains=.54*run+.29*wn(grain*2.52)+.17*grit;
    float upward=smoothstep(.23,.88,N.y+.45*(stains-.51));
    float glare=max(0.,dot(N,vec3(-.55,.752,.357)));
    float rainShade=1.-.45*rain-.28*cinder-.14*squall.y;
    vec3 sun=mix(vec3(1.,.966,.91),vec3(1.27,.792,.555),dayTint.x);
    vec3 sky=vec3(.61,.767,.921)*(.47+.24*N.y+.092*N.z);
    sky*=1.-dot(obstruction,vec3(.251,.198,.163));
    glare*=1.-.88*obstruction.r;
    vec3 albedo=base;
    float rough=.72;
    if(kind==0.){
     float worn=smoothstep(.38,.72,stains+.093*wn(grain*7.8));
     albedo*=mix(vec3(.65,.54,.47),vec3(1.),worn);
     albedo*=.82+.22*grit+.19*run;
     float drip=smoothstep(.56,.84,.61*wn(vec2(grain.x*38.,p.y*1.74))+.39*run);
     albedo=mix(albedo,albedo*vec3(.39,.32,.27),drip);
     float flake=smoothstep(.67,.74,stains*.63+.37*wn(grain*4.));
     albedo=mix(albedo,vec3(.53,.45,.33),.31*flake);
     float bare=smoothstep(.571,.693,.54*wn(grain*2.15)+.26*stains+.20*grit);
     vec2 brick=vec2(grain.x*3.3,p.y*7.14);
     brick.x+=.5*mod(floor(brick.y),2.);
     float seam=smoothstep(.05,.11,fract(brick.y))*smoothstep(.02,.052,fract(brick.x));
     vec3 fill=mix(vec3(.104,.087,.073),vec3(.231,.094,.051)*(.59+.64*wh(floor(brick))),seam);
     albedo=mix(albedo,fill,.75*bare);
    }else if(kind==1.){
     float oxide=smoothstep(.62,.82,stains+.08*grit);
     albedo=mix(albedo,vec3(.174,.073,.04),oxide*.65)*(.61+.66*stains+.22*grit);
     rough=.36+.4*oxide;
    }else if(kind==2.){
     albedo*=.49+.65*run;rough=.17;
     albedo+=vec3(.065,.091,.112)*pow(max(0.,1.-abs(N.z)),2.);
     albedo+=vec3(.046,.064,.079)*smoothstep(.32,.81,.57*wn(grain*3.)+.43*run)*(.15+.85*state.z);
    }else if(kind==3.||kind==10.){
     vec3 fold=normalize(cross(dFdx(p),dFdy(p)));
     float rim=1.-abs(fold.z);
     albedo*=.714+.3*grit+.47*rim;
     albedo*=.6+.47*smoothstep(.07,.54,abs(fold.z));
     albedo=mix(albedo,vec3(.35,.279,.198),.42*smoothstep(.7,.87,stains+.074*grit));
     albedo+=vec3(.077,.034,.026)*rim;
     if(kind==3.||p.y>5.){
      vec2 textile=data.zw*vec2(21.,58.);
      float lint=wn(textile)*.47+.23*wn(3.6*textile)+.30*grit;
      float hem=kind==3.?1.-smoothstep(.018,.178,data.w):smoothstep(5.32,5.747,p.y);
      float soak=hem*(.52+.297*rain)+.36*rain;
      albedo*=1.-soak*(.81-.613*lint);
      // At each fold, melted snow leaves a dark band ahead of the crust.
      float nap=.74*hem+.36*abs(fold.x)+.35*lint+.32*stains;
      float crust=smoothstep(1.338,1.586,nap+.39*state.z+.201*buried);
      albedo=mix(albedo,vec3(.41,.51,.562)*(.41+.967*lint),.92*crust*state.z);
     }
    }else if(kind==4.||kind==5.){
     if(kind==4.&&state.z<.08||kind==5.&&state.w<.035)discard;
     rough=kind==4.?.17:.68;
     albedo*=.616+.63*stains+.18*grit;
    }else if(kind>=7.&&kind<=9.){
     albedo=texture2D(printSheet,data.zw).rgb;
     if(kind==7.){
      float r=length(p.xy-vec2(-1.74,5.695));
      albedo*=1.-.31*smoothstep(.67,.865,r);
      float crystal=.57*grit+.43*wn(grain*29.);
      float drift=.18*(p.y-5.73)-.14*(p.x+1.74)+.117*(wn(grain*4.)-.5);
      float ice=smoothstep(.754,.88,r+.21*stains+.26*crystal-.417*(1.-state.z)+drift+.055*buried);
      albedo=mix(albedo,vec3(.41,.49,.545)*(.43+.93*crystal),ice*.96);
     }else if(kind==8.){
      float border=max(abs(p.x-2.031)*.441,abs(p.y)*2.77);
      float rust=smoothstep(.872,1.14,.774*border+.41*stains+.21*grit);
      albedo=mix(albedo,vec3(.125,.057,.032)*(.52+.88*grit),rust);
      albedo*=.52+.536*stains+.301*grit;
     }
    }
    // Local occlusion at the foot of the curtain, the box and the stage
    // recess. The drift covers horizontal surfaces before the vertical ones.
    float room=1.-.74*smoothstep(.04,2.64,-p.z);
    room*=1.-.28*smoothstep(5.1,5.94,p.y)*smoothstep(.31,1.,-p.z);
    float strip=1.-smoothstep(.01,.158,abs(p.y-2.245));
    room*=1.-strip*.43*(1.-smoothstep(.01,.44,-p.z));
    float exposed=smoothstep(-1.61,.32,p.z)*(1.-.85*obstruction.r);
    float frost=state.w*smoothstep(.18,.81,upward+.4*(grit-.49))*(.23+.77*exposed);
    if(tilt==0.&&kind<3.){
     float pocket=1.-smoothstep(2.45,3.723,p.y);
     float patches=.58*wn(grain*vec2(3.4,1.41))+.26*run+.16*grit;
     float crust=smoothstep(.56,.91,patches+.14*pocket);
     frost=max(frost,.52*buried*crust*exposed*pocket);
    }
    if(kind!=6.)albedo=mix(albedo,vec3(.63,.717,.79)*(.7+.46*stains),frost);
    float shine=pow(max(0.,dot(N,normalize(vec3(-.41,.67,1.)))),mix(85.,7.,rough));
    vec3 lit=albedo*(sky+.57*glare*sun)+vec3(.54,.68,.77)*shine*(.81-.74*rough+.07*rain)*(1.-.75*obstruction.r);
    if(kind==4.){
     float edge=pow(max(0.,1.-abs(N.z)),1.5);
     float glint=wn(vec2((p.x+.25*p.z)*91.,p.y*7.3));
     lit=lit*(.25+.401*glint)+vec3(.096,.131,.164)*(.37+1.08*edge)*(.54+.742*run);
     lit+=vec3(.52,.619,.719)*pow(max(0.,dot(N,normalize(vec3(-.53,.15,1.)))),17.)*(.34+grit);
    }
    vec3 c=noct(lit*room*rainShade);
    // Ice in the dark still receives raking moonlight through the missing roof.
    c+=vec3(.013,.023,.049)*night*(.25+.75*state.z)*(.24+.76*glare)*room*(.34+albedo);
    // A slit of cold sky remains in the fly loft, even after the power is gone.
    vec3 skylight=p-vec3(.129,3.3,-.72);
    float spill=exp(-dot(skylight,skylight)*.573);
    c+=vec3(.017,.029,.048)*night*passWear.y*spill*(.29+albedo*.67);
    c+=vec3(.125,.169,.236)*arc*(.27+.73*glare);
    c=mix(c,c*vec3(.81,.55,.36),cinder);
    // Separate supplies for the foyer glass, the sign, clock and work light.
    float outage=passWear.y;
    vec3 amber=vec3(1.,.49,.169);
    if(kind==6.)c=outage<data.y?base*(1.88-.229*night)*(.68+.31*run):base*.041*(1.-.91*night);
    if(kind==7.&&outage<.92)c+=albedo*vec3(1.,.684,.311)*(.123+.43*night)*(.991-.43*outage);
    if(kind==8.&&outage<.62)c+=albedo*vec3(1.,.61,.34)*(.139+.31*night)*(.741+.4*stains);
    if(kind==2.&&outage<data.y){
     float light=.21+.67*wn(grain*1.98)+.33*stains;
     c+=amber*(.118+.346*night)*light*(1.-.39*obstruction.b);
    }
    if(outage<.99){
     float warmth=lamp(vec3(.17,4.63,-.58)-p,N,.393);
     warmth+=.679*lamp(vec3(.45,3.39,-.183)-p,N,1.34);
     if(outage<.53)warmth+=.862*lamp(vec3(-1.68,3.78,.04)-p,N,1.58);
     c+=amber*(.27+.66*night)*warmth*(albedo*2.52+.052);
    }
    if(spot.z>.001&&tilt==0.){
     vec2 reach=(p.xy-spot.xy+vec2(.09,.068)*p.z)*vec2(.84,.69);
     float fall=dot(reach,reach);
     float edge=1.-smoothstep(.56,1.76,fall);
     float bloom=edge*.24+exp(-1.64*fall)*.84;
     float facing=max(0.,dot(N,normalize(vec3(-.02,.171,1.))));
     float light=spot.z*bloom*(.21+.79*facing)*(1.-.67*obstruction.b);
     c+=light*vec3(1.,.627,.281)*(.064+albedo*1.48)*(.715+.47*night);
     c+=light*spot.w*vec3(.021,.018,.014);
    }
    if(tilt!=0.&&kind==8.){
     float edge=1.-smoothstep(0.,.213,.357-abs(p.y));
     c+=amber*(.033+.15*night)*edge*(1.-smoothstep(.17,.758,outage));
    }
    float d=distance(wp,cameraPosition);
    float fogNoise=wn(wp.xy*.29+vec2(windClock*.33,wp.z*.072))-.5;
    float low=1.-smoothstep(-5.,2.11,wp.y+1.23*fogNoise);
    float flank=1.-smoothstep(-2.79,-1.66,p.x);
    float gust=smoothstep(-.242,.43,fogNoise)*(.23+.77*gale);
    float mist=.022+.000073*d*d+.66*low+.021*fogNoise+.059*rime+.051*pall.y;
    if(tilt==0.)mist+=flank*(.019+.076*gust)+.014*smoothstep(5.5,7.82,p.y);
    mist+=.115*squall.y+.129*shelterFront.x+.081*surge+.055*swarm;
    vec3 air=ambientFog()*(.629+.187*fogNoise);
    air=mix(air,noct(vec3(.146,.093,.047)),pall.z*.71);
    gl_FragColor=vec4(mix(c,air,min(.97,mist)),1.);
   }`
 });
 const halo=new T.ShaderMaterial({
  uniforms:{...uniforms,hinge,pin:{value:board.position}},vertexColors:true,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`
   attribute vec4 stamp;uniform vec4 passWear;uniform float night,hinge;uniform vec3 pin;
   varying vec2 v;varying vec3 light;varying float cone;
   void main(){
    vec3 p=position;
    if(stamp.x==12.){
     float c=cos(hinge),s=sin(hinge);
     p.xy=mat2(c,s,-s,c)*p.xy;
     p+=pin;
    }
    cone=stamp.x==11.?1.:0.;
    light=color*(passWear.y<stamp.y?.36+.53*night:0.);
    v=uv-.5;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
   }`,
  fragmentShader:`
   varying vec2 v;varying vec3 light;varying float cone;
   void main(){
    float d=dot(v,v);
    float f=exp(-d*61.)+.36*exp(-d*19.);
    if(cone>.5){
     float h=.5-v.y;
     f=.21*(1.-smoothstep(.014,.12+.38*h,abs(v.x)))*exp(-h*2.9);
     f*=smoothstep(.0,.024,h)*(1.-smoothstep(.66,1.,h));
    }
    gl_FragColor=vec4(light,f);
   }`
 });
 const stage=bake(house,solid,'stage');
 uniforms.shelter.value=shelterMap(stage.geometry);
 const signMaterial=new T.ShaderMaterial({
  vertexColors:true,side:T.DoubleSide,vertexShader:solid.vertexShader,fragmentShader:solid.fragmentShader,
  uniforms:{...uniforms,tilt:hinge}
 });
 const marquee=bake(board,signMaterial,'marquee'),glare=bake(halos,halo,'lamp haze');
 // A few grains catch the light only where the wind comes through
 // the broken roof. Keep their paths in metres, behind the RV snow.
 const grains=new T.BufferGeometry(),seeds=new Float32Array(416*3);
 for(let i=0;i<seeds.length;i++)seeds[i]=roll();
 grains.setAttribute('position',new T.BufferAttribute(seeds,3));
 grains.boundingSphere=new T.Sphere(V(.3,4.81,.31),5.1);
 const powder=new T.Points(grains,new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...uniforms,surfacePx},
  vertexShader:`
   uniform vec4 passWear,state,squall,spot;
   uniform float night,gale,windClock;
   uniform vec2 surfacePx;
   varying vec4 flake;
   void main(){
    float k=position.z,t=windClock*(.29+.214*k),h=fract(position.x+t);
    float edge=step(.57,k);
    vec3 p=vec3(3.1+1.26*position.y-h*8.,2.05+4.48*position.y,1.09+1.58*k);
    p.y+=.163*sin(13.*k+6.28*h)-1.073*h*h;
    if(edge>.5){
     p=vec3(1.28-3.79*h+1.635*position.y,5.76-3.35*h,.136+1.65*sin(3.14*h)-.73*position.y);
     p.y+=.175*sin(h*11.+k*17.);
    }
    float dust=smoothstep(0.,.19,h)*(1.-smoothstep(.66,1.,h));
    vec3 light=vec3(.74,.833,.958)*(1.-.81*night);
    vec3 delta=p-vec3(.17,4.36,-.19);
    if(passWear.y<.99)light+=vec3(1.,.49,.199)*exp(-dot(delta,delta)*.371);
    vec2 shaft=p.xy-spot.xy;
    light+=vec3(1.,.694,.472)*exp(-dot(shaft,shaft)*.577)*spot.z*1.7;
    flake=vec4(light,dust*(.08+.34*gale+.11*squall.y));
    vec4 mv=modelViewMatrix*vec4(p,1.);
    gl_Position=projectionMatrix*mv;
    float size=surfacePx.y*projectionMatrix[1][1]*.5/max(1.,-mv.z);
    gl_PointSize=clamp(size*(.018+.029*fract(k*9.36)),1.1,10.);
   }`,
  fragmentShader:`
   varying vec4 flake;
   void main(){
    vec2 p=gl_PointCoord-.5;p.y=p.y*1.74-.35*p.x;
    gl_FragColor=vec4(flake.rgb,flake.a*(1.-smoothstep(.07,.47,length(p))));
   }`
 }));
 powder.name='fly loft';district.add(powder);
 // Only the indexed buffers, print sheet and depth map are needed now.
 house.clear();board.clear();halos.clear();
 animators.push(t=>{
  district.visible=S.site===0&&!S.travel&&!S.detour&&!storedTrip&&!journey.active&&!tour.active&&!flight.active&&!citySky;
  if(!district.visible){audience=null;return}
  if(audience&&!performing())audience=null;
  if(audience){
   const dt=awakeTime-began;
   const ramp=(a,b)=>T.MathUtils.smoothstep(dt,a,b);
   const cross=steady.checked?.453:ramp(4.34,6.23)-ramp(10.6,13.8);
   const up=steady.checked?0:ramp(13.41,15.51);
   const strength=ramp(0,.68)*(1-ramp(15.52,duration));
   spot.value.set(.414-2.085*cross-2.115*up,3.177+.092*cross+2.547*up,strength,up)
  }else spot.value.z=0;
  const age=passWear.value;
  // By the second month snow has reached the piano and the awning is
  // held by its last hinge. All permanent changes are calendar functions.
  const late=T.MathUtils.smoothstep(S.day,15,86);
  buried.value=late*(1-wet);
  const ice=Math.max(.298+.702*age.x,squall.value.z*.9)*(1-.93*wet);
  const pack=Math.max(.364+.636*age.x,squall.value.w)*(1-.82*wet);
  state.value.set(steady.checked?0:t,steady.checked?0:(.53+.84*gustForce())*(1-.57*buried.value),ice,pack);
  marquee.rotation.z=-.021-.114*T.MathUtils.smoothstep(S.day,2,6)-.692*T.MathUtils.smoothstep(S.day,6,14)-.438*late;
  hinge.value=marquee.rotation.z;
  glare.visible=age.y<.99;
  powder.visible=!steady.checked&&wet<.33&&horizon.cinder.value<.24
 });
 return {aim:[15.35,4.0,-12.21],fov:26,hit,play,performing,stopping,label}
})();
