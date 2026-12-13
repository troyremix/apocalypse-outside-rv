// Cabin finishing, all generated offline in the same physical scale (metres).
 const millRand=(()=>{let bits=1794257;return ()=>((bits=Math.imul(1664525,bits)+1013904223>>>0)/4294967296)})();
 const stitch=mat(0xb29a78,{roughness:.92});
 const inlay=metal(0xb49b73,.55,.41);
 function roundSeam(g,x,y,z,w,h,r,m,radius=.0013,rx=0){
   const line=rim(g,x,y,z,w,h,Math.max(r,radius*1.27),radius*1.59,radius*.77,m);
   line.rotation.x=rx;
   line.castShadow=false;return line
 }
 function strokePath(c,pts,color,width=1,closed=false){
  c.beginPath();for(const p of pts)c.lineTo(p[0],p[1]);c.strokeStyle=color;c.lineWidth=width;
  if(closed)c.closePath();c.stroke()
 }
 function etchedPeak(c,x,y,k=1,stroke='#534f49'){
  c.save();c.translate(x,y);c.scale(k,k);c.lineJoin='round';
  strokePath(c,[[-80,26],[-37,-28],[-24,-13],[5,-54],[20,-36],[28,-41],[78,25],[-80,26]],stroke,5);
  strokePath(c,[[-24,-12],[-10,5],[10,-22],[21,-7],[29,-14],[42,0]],stroke,4);
  c.restore()
 }
 function goldBand(g,x,y,z,r,w=.002,m=inlay){return ring(g,x,y,z,r,w,m,Q,0,tau,34)}
 function nameplate(g,x,y,z,w,h,map,r=.003){return face(g,x,y,z,w,h,r,new T.MeshStandardMaterial({map,roughness:.52}))}
 function inkMap(w,h,bg,fg,title,subtitle=''){
  return canvasMap(w,h,(c,w,h)=>{
   c.fillStyle=bg;c.fillRect(0,0,w,h);c.fillStyle=fg;c.textAlign='center';
   c.font='bold '+Math.floor(Math.min(w/(title.length*.72),h*.43))+'px Georgia,serif';
   c.fillText(title,w*.5,h*(subtitle?.51:.648),w*.878);
   if(subtitle){c.font=Math.floor(h*.201)+'px monospace';c.fillText(subtitle,w*.5,h*.818,w*.838)}
  })
 }
 // Soft furnishings have curved panels and a piping seam.
 function pillow(g,x,y,z,w,h,d,m,tilt=-.2,twist=0){
  const o=group(g,x,y,z,twist);o.rotation.x=tilt;
  const geo=new T.SphereGeometry(1,56,36),p=geo.attributes.position,u=geo.attributes.uv;
  let k=rng()*21;const f=(t,n)=>Math.sign(t)*Math.pow(Math.abs(t),n);
  for(let i=0;i<p.count;i++){
   const a=f(p.getX(i),.43),b=f(p.getY(i),.47),c=f(p.getZ(i),.65);
   const wrinkle=.12*(Math.sin(35*a+k)+.55*Math.cos(49*b+3*a))*Math.pow(Math.abs(b),4);
   p.setXYZ(i,a*w*.5*(1+.038*b*b),b*h*.5*(1+.048*a*a)+.013*Math.cos(a*4+k),d*.5*c*(1-.24*a*a-.21*b*b+wrinkle)+.04*d*Math.sin(a*5+b));
   u.setXY(i,a*w*.968+c*.008+.022*Math.cos(5*b),b*h*.968+c*.021+.013*Math.sin(6*a))
  }
  geo.computeVertexNormals();mesh(o,geo,m,0,0,0);
  const pts=[];for(let i=0;i<=72;i++){const a=f(Math.cos(tau*i/72),.43),b=f(Math.sin(tau*i/72),.47);
   pts.push([a*w*.5*(1+.038*b*b),b*h*.5*(1+.048*a*a)+.013*Math.cos(a*4+k),.04*d*Math.sin(a*5+b)])}
  tube(o,pts,.0041,m,88);
  if(w>.396&&d<.31){
   const p=new T.Vector3();
   for(let j=0;j<72;j++){
    const a=pts[j],b=pts[j+1];p.set(...a).lerp(V(...b),.353);
    rod(o,[a[0],a[1],a[2]+.004],p.add(V(0,0,.004)).toArray(),.00065,stitch,5)
   }
  }
  return o
 }
 function blanket(g,x,y,z,w,d,l,m){
  const geo=new T.PlaneGeometry(1,1,88,66),p=geo.attributes.position,u=geo.attributes.uv;
  const at=(a,b)=>{
   const v=b*(d+l),dr=Math.max(0,v-d),s=dr/l;
   const crease=(w>1?.49:1)*(.021*Math.sin(a*25+2.5*b)+.026*Math.cos(a*13-4*b)+.009*Math.sin(a*63+.5*b)+.018*Math.sin(a*11+b*13));
   const a0=Math.min(v,d);
   return [(a-.5)*w+.015*Math.sin(b*11+a),.024+crease*(1-s*.72)+.004*Math.cos(b*44+5*a)-dr*(1+.08*Math.cos(12*a)),a0+.017*Math.cos(11*a+b*5)+.067*Math.sin(Math.min(1,s*5)*Q)+s*crease]
  }
  for(let i=0;i<p.count;i++){let a=u.getX(i),b=1-u.getY(i);p.setXYZ(i,...at(a,b));u.setXY(i,a*w*1.76,b*(d+l)*1.76)}
  geo.computeVertexNormals();const cloth=m.clone();cloth.side=T.DoubleSide;
  mesh(g,geo,cloth,x,y,z);
  let pts=Array.from({length:60},(_,i)=>{let q=at(i/59,0);return [x+q[0],y+q[1],z+q[2]]});
  tube(g,pts,.009,m,88);
  if(m===plaid){
   for(let edge of [0,1]){
    let piping=Array.from({length:58},(_,i)=>{const p=at(edge,i/57);return [x+p[0],y+p[1],z+p[2]]});
    tube(g,piping,.004,taupe,66)
   }
   for(let j=0;j<Math.floor(w*102);j++){
    let p=at((j+.5)/Math.floor(w*102),1),X=x+p[0],Y=y+p[1],Z=z+p[2];
    const l=.028+millRand()*.018;
    tube(g,[[X,Y,Z],[X+.003,Y-.013,Z+.002],[X+.005*Math.sin(j),Y-l,Z+.006*Math.sin(j*3)]],.00152,j%5===0?plaid:taupe,3)
   }
  }
 }
 const libraryAtlas=canvasMap(1024,1024,(c)=>{
  const series=['THE ISLANDS','松  岭','ARBORETUM','FIELD NOTES','海  雾','NORTH','SHELTER','冬  山'];
  for(let n=0;n<8;n++){
   c.save();c.translate(64+n*128,0);c.textAlign='center';c.fillStyle=['#473b35','#5e5244','#304842','#4a4c3e','#633f2c','#4b3831','#333930','#39352e'][n];
   c.fillRect(-64,0,128,1024);const grad=c.createLinearGradient(-64,0,64,0);grad.addColorStop(0,'#00000074');grad.addColorStop(.31,'#fcdfa81d');grad.addColorStop(1,'#00000073');
   c.fillStyle=grad;c.fillRect(-64,0,128,1024);
   c.fillStyle='#dbb985';for(let y of [72,84,188,813,823,943])c.fillRect(-59,y,118,y===813?7:3);
   c.font='bold 37px Georgia';c.fillText('0'+(n+1),0,154);etchedPeak(c,0,894,.431,'#dbb985');
   c.translate(0,505);c.rotate(Q);c.font='bold 48px Georgia,serif';c.fillText(series[n],0,17,524);c.restore()
  }
 });
 const bookLabel=new T.MeshStandardMaterial({map:libraryAtlas,roughness:.674});
 function spine(g,x,y,z,w,h,j){
  const label=surface(g,x,y,z,w,h,bookLabel),uv=label.geometry.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setX(i,((j%8)+.012+uv.getX(i)*.976)/8)
 }
 const bookCols=[0x504338,0x6c4438,0x5b6252,0xb2976b,0x363d42,0x977c5a,0x3d4c44,0x6c604e,0x947464];
 function books(g,x,y,z,n=7,sz=1){
  for(let j=0;j<n;j++){
   const w=(.031+rng()*.045)*sz,h=(.19+rng()*.102)*sz,d=(.17+rng()*.03)*sz,xx=x+w/2,pz=z+rng()*.028;
   const c=bookCols[Math.floor(rng()*bookCols.length)];
   box(g,xx,y+h/2,pz,w-.004,h-.008,d,0xb2a489);
   for(let s of [-1,1])box(g,xx+s*(w*.5-.0015),y+h/2,pz,.003,h,d+.004,c);
   box(g,xx,y+h/2,pz+d/2,w,h,.014,c,.005);
   spine(g,xx,y+h*.5,pz+d/2+.0073,w-.006,h*.957,j);
   rng();
   x+=w+.002;
  }
 }
 function pot(g,x,y,z,k=1){
  const q=group(g,x,y,z);q.scale.setScalar(k);
  cyl(q,0,.09,0,.078,.18,clay,.102);ring(q,0,.17,0,.098,.009,clay,Q);
  cyl(q,0,.18,0,.096,.004,0x2b231c);
  for(let i=0;i<24;i++){
   let th=i*2.4,t=.045+.161*rng(),h=.25+.222*rng()-t*.43;
   const stem=group(q,0,.177,0,th),height=h-.18;
   const leaf=group(stem,0,height*.79,t*.548);
   const m=mat([0x646e47,0x414d31,0x626f45,0x798055][i%4],{roughness:.618,side:T.DoubleSide});
   const lift=t>.146?-.043:.078;
   tube(stem,[[0,0,0],[0,height*.631,t*.204],[0,height*.79,t*.548]],.00193,0x5b653c,7);
   const shape=new T.PlaneGeometry(1,1,5,12),p=shape.attributes.position,uv=shape.attributes.uv;
   for(let j=0;j<p.count;j++){
    const u=uv.getX(j)*2-1,v=uv.getY(j);
    let w=Math.sin(v*pi)**.74;
    p.setXYZ(j,(.043+.006*Math.sin(i))*u*w,lift*v+.039*Math.sin(v*pi)+.026*w*(Math.abs(u)*.52+.07*Math.cos(v*16+i)),v*.145)
   }
   shape.computeVertexNormals();mesh(leaf,shape,m,0,0,0);
   tube(leaf,[[0,.001,0],[0,.039+lift*.5,.072],[0,lift,.145]],.00094,0x838c5e,11)
  }
  for(let i=0;i<3;i++)goldBand(q,0,.025+.006*i,0,.081+.00074*i,.0013)
 }
 const pantrySheets=canvasMap(1536,1152,(c,w,h)=>{
  const titles=['OATS','PEAS','COCOA','SALT','TEA','COFFEE','SPRING','GINGER','ORCHARD'];
  const notes=['FIELD MILL','VALLEY FARM','DARK ROAST','SEA SALT','BLACK LEAF','WHOLE BEAN','MINERAL WATER','SPARKLING','APPLE JUICE'];
  for(let i=0;i<9;i++){
   const fg=['#554339','#354638','#623d2a','#3a4850','#3e4b44','#50362a','#405054','#624733','#5c4738'][i];
   c.save();c.translate((i%3)*512+256,Math.floor(i/3)*384);
   c.fillStyle=['#ddca9f','#c8c3ab','#d0b595'][i%3];c.fillRect(-256,0,512,384);
   c.strokeStyle=fg;c.lineWidth=4;c.strokeRect(-241,17,482,350);c.lineWidth=1.5;c.strokeRect(-232,26,464,332);
   c.fillStyle=fg;c.textAlign='center';etchedPeak(c,0,100,.67,fg);
   c.font='bold 75px Georgia';c.fillText(titles[i],0,203,406);
   c.font='bold 23px monospace';c.fillText(notes[i],0,254);
   c.fillRect(-81,277,162,3);c.font='21px Georgia';c.fillText(i>=6?'RESERVE   •   750 ml':'ROVER   •   320 g',0,324);
   c.restore()
  }
 });
 const provisions=new T.MeshStandardMaterial({map:pantrySheets,roughness:.704});
 function wrapLabel(g,x,y,z,r,h,k){
  const arc=Math.min(2.42,h/r*1.72);
  const geo=new T.CylinderGeometry(r,r,h,20,1,true,-arc/2,arc),uv=geo.attributes.uv;
  for(let i=0;i<uv.count;i++)uv.setXY(i,((k%3)+.004+uv.getX(i)*.992)/3,(2-Math.floor(k/3)+.004+uv.getY(i)*.992)/3);
  mesh(g,geo,provisions,x,y,z)
 }
 function tin(g,x,y,z,h,r,color,lid=brass){
  const jar=mat(color,{roughness:.46});
  cyl(g,x,y+h/2,z,r,h,jar,r,20);
  cyl(g,x,y+h-.009,z,r+.0024,.021,lid,r+.0024,20);
  ring(g,x,y+.005,z,r,.0027,lid,Q,0,tau,20);
  wrapLabel(g,x,y+h*.477,z,r+.00093,Math.min(h*.609,1.84*r),x<0?(x<-.57?Math.abs(Math.floor(x*6))%3:x<-.45?3:x<-.3?4:5):Math.round(x*7)%3);
  for(let s of [.17,.825])goldBand(g,x,y+h*s,z,r,.00138,jar);
  goldBand(g,x,y+h+.0015,z,r*.86,.0015,lid);
  goldBand(g,x,y+h+.002,z,r*.74,.00082,bronze);
 }
 function bottle(g,x,y,z,h,r,color){
  const k=h;
  lathe(g,x,y,z,[[0,0],[r*.85,0],[r,.009],[r,k*.57],[r*.94,k*.64],[r*.44,k*.75],[r*.41,k*.95],[.001,k*.95]],mat(color,{roughness:.27}),22);
  cyl(g,x,y+k*.96,z,r*.45,k*.109,bronze);
  wrapLabel(g,x,y+.342*k,z,r+.00094,k*.397,6+Math.round(x*7)%3);
  goldBand(g,x,y+.057*k,z,r*.989,.0024,bronze);
  goldBand(g,x,y+.849*k,z,r*.437,.0013,brass)
 }
 function mug(g,x,y,z,k=1,m=ivory){
  const o=group(g,x,y,z);o.scale.setScalar(k);
  lathe(o,0,0,0,[[0,.002],[.04,.002],[.045,.006],[.049,.016],[.052,.1],[.052,.114],[.049,.116],[.045,.114],[.042,.025],[.038,.016],[0,.016]],m,50);
  tube(o,[[.044,.094,0],[.072,.098,0],[.087,.077,0],[.080,.046,0],[.046,.028,0]],.007,m);
  ring(o,0,.114,0,.05,.0015,bronze,Q);
  cyl(o,0,.101,0,.046,.0018,mat(0x45210e,{roughness:.25}));
  return o
 }
 function print(g,x,y,z,w,h,map,angle=0){
  const o=group(g,x,y,z);o.rotation.z=angle;
  box(o,0,0,0,w,h,.003,0xe4d7bd);
  const mat0=new T.MeshStandardMaterial({map:map.clone(),color:0xbeb29d,roughness:.78});
  mat0.map.repeat.set(.3,.8);mat0.map.offset.set(rng()*.5,.115);mat0.map.needsUpdate=true;
  surface(o,0,.009,.002,w-.018,h-.034,mat0);
  box(o,-.006,h*.46,.003,.075,.019,.002,0xb5a68a).rotation.z=-.11;
 }
 const drapeMat=tex(0xb0a497,lin,.92,.003);
 function curtains(g,x,y,z,w,h){
  const geo=new T.PlaneGeometry(1,1,89,41),p=geo.attributes.position,uv=geo.attributes.uv;
  const pleat=(a,b)=>{
   const y0=(b-.5)*h,band=Math.exp(-Math.pow((y0+.119)/.218,2));
   const r=(a-.5)*w,wrinkle=.041*Math.sin(12*a+2*b)*(1-band)+.017*Math.cos(19*a-5*b);
   const phase=tau*(5.18*a+wrinkle+.056*Math.sin(8*b+7*a));
   const pleatY=.026*Math.sin(a*16+b*3)*(1-b)**2;
   return [x+r*(1.032-.294*band)+.014*Math.sin(6*b)*(.65+Math.cos(a*pi)),y+y0+pleatY,z+(.72-.262*band)*(.047*Math.sin(phase)+.015*Math.cos(2*phase+.35))+.013*Math.sin(b*12+a*7)*(1-band)]
  };
  for(let i=0;i<p.count;i++){
   const a=uv.getX(i),b=uv.getY(i);
   p.setXYZ(i,...pleat(a,b));uv.setXY(i,a*w*3.6,b*h*2.45)
  }
  geo.computeVertexNormals();drapeMat.side=T.DoubleSide;mesh(g,geo,drapeMat,0,0,0);
  for(let s of [.022,.978]){
   tube(g,Array.from({length:81},(_,j)=>pleat(j/80,s)),.0027,drapeMat,96);
   tube(g,Array.from({length:24},(_,j)=>pleat(s,j/23)),.0035,drapeMat,32)
  }
  const sash=group(g,x,y-.12,z);
  const m=new T.PlaneGeometry(1,1,21,4),pv=m.attributes.position,uvs=m.attributes.uv;
  const band=(a,b)=>[(a-.5)*w*.901,.079*(b-.5)-.018*Math.sin(pi*a),.033+.018*Math.sin(pi*a)];
  for(let j=0;j<pv.count;j++)pv.setXYZ(j,...band(uvs.getX(j),uvs.getY(j)));
  m.computeVertexNormals();const strap=leather.clone();strap.side=T.DoubleSide;mesh(sash,m,strap,0,0,0);
  for(let s of [.089,.911])tube(sash,Array.from({length:14},(_,j)=>band(j/13,s)),.00097,stitch,19);
  for(let a of [.082,.918]){
    const [x,y,z]=band(a,.5);cyl(sash,x,y,z+.003,.007,.006,brass,.007,12,Q)
  }
 }
 function bank(g,x,y,z,w,h,d,n=3,m=wood){
  box(g,x,y+h/2,z,w,h,d,ebony,.009);
  const span=w/n;
  for(let j=0;j<n;j++){
   let xx=x-w/2+span*(j+.5);
   grainBox(g,xx,y+h/2,z+d/2,w/n-.008,h-.011,.031,m,.005);
   box(g,xx,y+h-.064,z+d/2+.026,.103,.017,.033,brass,.005);
  }
 }
