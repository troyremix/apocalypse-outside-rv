// North Harbour, Glasshouse No. 12. All distances are in metres in the
// pull-off's local frame. Its origin is the clasp on the herbarium envelope.
// Nothing is built until the host creates this stop.
function glassGarden({root,floor,focus,fixed,art,prises,updates,r,pack,stencil,signal,bolt,bollard,glowMap,porchLight,hull,reflection,ride,awning,stripes,railing}){
 const {cos,sin,sqrt,abs,hypot,min,max,PI}=Math;
 const TAU=2*PI,up=[0,1,0],forward=[0,0,1],right=[1,0,0];
 const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
 const sub=(a,b)=>add(a,b,-1),mul=(a,b)=>[a[0]*b,a[1]*b,a[2]*b];
 const mid=(a,b,k=.5)=>add(a,sub(b,a),k);
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=a=>mul(a,1/(hypot(...a)||1)),normal=(a,b,c)=>unit(cross(sub(b,a),sub(c,a)));
 const between=(a,b)=>a+(b-a)*r(),pick=a=>a[Math.floor(a.length*r())];
 const C=-8.164,Z=-15.381,R=9.342,ledge=2.942,rise=6.944,step=TAU/30;
 const metal=0,rock=1,bronze=2,bark=3,sign=4,bulb=5,enamel=6,fabric=7,petal=8;
 const iron=0x354841,deep=0x1a2827,steel=0x606663,green=0x487469,black=0x121b1c,roof=0x365955;
 const brass=0xbf9455,gilt=0xe4bf79,copper=0x835638,rust=0x834630,clay=0x975946;
 const stone=0x908a77,pale=0xbab6a2,dark=0x585949,oak=0x59483a,dirt=0x453c2e,red=0x8f4233;
 const gold=[0xcf992e,0xc2a13a,0xe3b643,0xeac359,0xaf7a19,0xc39823,0xbdac49,0xdb9429];
 const ivy=[0x516c38,0x284937,0x496442,0x66814e,0x697c37,0x335437,0x394c24];
 const shades=new Map();
 function dye(c){
  if(!shades.has(c))shades.set(c,new T.Color(c).toArray());
  return shades.get(c)
 }
 // Build the shell, moving span, vegetation, and loose specimen separately.
 // Quads retain pane coordinates, so the weathering follows a curved facade.
 function batch(name,foliage=false){
  return {name,foliage,p:[],n:[],tint:[],mark:[],sway:[],index:[]}
 }
 const hall=batch('iron and masonry'),span=batch('west gallery'),ward=batch('seed station');
 const panes=batch('panes'),porchGlass=batch('gallery panes'),cover=batch('specimen glass');
 const tree=batch('silver apricot',true),tendrils=batch('climbers',true),west=batch('west ivy',true);
 const pots=batch('sill and herb bed',true),sample=batch('pressed leaf'),air=batch('windfall',true);
 const patch=batch('rain court');
 function vertex(b,p,n,c,k,u,v,h=0,s=0,q=up){
  b.p.push(...p);b.n.push(...n);b.tint.push(...dye(c),k);b.mark.push(u,v,h,s);
  if(b.foliage)b.sway.push(...q)
 }
 const corners=[[0,0],[1,0],[1,1],[0,1]];
 function face(b,a,d,e,f,c,k=metal,h=0,s=0,uv=corners){
  const i=b.p.length/3,N=normal(a,d,e);
  vertex(b,a,N,c,k,...uv[0],h,s);vertex(b,d,N,c,k,...uv[1],h,s);vertex(b,e,N,c,k,...uv[2],h,s);
  b.index.push(i,i+1,i+2);
  if(f){vertex(b,f,N,c,k,...uv[3],h,s);b.index.push(i,i+2,i+3)}
 }
 function timber(b,o,x,y,z,c,k=metal,h=0){
  const at=(i,j,l)=>add(add(add(o,x,i),y,j),z,l);
  const A=at(-1,-1,1),B=at(1,-1,1),D=at(1,1,1),E=at(-1,1,1);
  const F=at(-1,-1,-1),G=at(1,-1,-1),H=at(1,1,-1),I=at(-1,1,-1);
  face(b,A,B,D,E,c,k,h);face(b,G,F,I,H,c,k,h);
  face(b,D,B,G,H,c,k,h);face(b,F,A,E,I,c,k,h);
  face(b,E,D,H,I,c,k,h);face(b,F,G,B,A,c,k,h)
 }
 function box(b,x,y,z,w,l,d,c,k=metal,a=0,h=0){
  timber(b,[x,y,z],[cos(a)*w*.5,sin(a)*w*.5,0],mul([-sin(a),cos(a),0],l*.5),[0,0,d*.5],c,k,h)
 }
 function beam(b,a,e,w,d,c,k=metal,out=forward){
  const x=mul(sub(e,a),.5);
  let y=cross(out,x);if(hypot(...y)<1e-6)y=cross(up,x);
  y=mul(unit(y),w*.5);
  timber(b,mid(a,e),x,y,mul(unit(cross(x,y)),d*.5),c,k)
 }
 // Parallel-transported rings keep changing radii smooth at branch forks.
 function pipe(b,path,radius,c,n=6,k=metal,caps=false,flute=0,h=0){
  let U,base=b.p.length/3,axis;
  for(let j=0;j<path.length;j++){
   const a=path[j],q=j/(path.length-1);
   axis=unit(sub(path[min(j+1,path.length-1)],path[max(0,j-1)]));
   if(!U)U=abs(axis[1])<.9?up:right;
   let W=unit(cross(axis,U));U=cross(W,axis);
   const rad=Array.isArray(radius)?radius[j]:radius;
   for(let i=0;i<n;i++){
    const angle=i*TAU/n,N=add(mul(U,cos(angle)),W,sin(angle));
    const p=add(a,N,rad*(1+flute*(.64*sin(angle*5+q*2.7)+.32*cos(angle*3-q))));
    vertex(b,p,N,c,k,i/n,q,h);
    if(j){
     const s=base+j*n+i,t=base+j*n+(i+1)%n;
     b.index.push(s-n,t-n,s,s,t-n,t)
    }
   }
  }
  if(caps)for(let i=1;i<n-1;i++){
   const top=base+(path.length-1)*n;
   b.index.push(base,base+i+1,base+i,top,top+i,top+i+1)
  }
 }
 const rod=(b,a,e,d,c,n=6,k=metal,t=d,caps=false,h=0)=>pipe(b,[a,e],[d,t],c,n,k,caps,0,h);
 function line(b,pts,d,c,n=12,j=5,k=metal){
  const curve=new T.CatmullRomCurve3(pts.map(a=>V(...a)));
  pipe(b,curve.getPoints(n).map(p=>p.toArray()),d,c,j,k)
 }
 function ellipse(b,x,y,z,w,h,d,c,n=22,m=4,k=metal,a=0,l=TAU){
  const pts=[];
  for(let j=0;j<=n;j++){const t=a+l*j/n;pts.push([x+w*cos(t),y+h*sin(t),z])}
  pipe(b,pts,d,c,m,k)
 }
 // Painted porcelain and paper only. The raised borders, clasp, gauge,
 // brass filigree, venation and seed trays have independent geometry.
 const printed=canvasMap(1024,1024,c=>{
  const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
  function letters(x,y,s,t,ink,font='"Microsoft YaHei"'){
   c.textAlign='center';c.textBaseline='middle';c.fillStyle=ink;c.font='bold '+s+'px '+font+',sans-serif';c.fillText(t,x,y)
  }
  const ivory='#f0dfb2',ink='#283732';
  rect(0,0,1024,1024,'#43392c');
  rect(0,0,1024,206,'#254a40');rect(8,7,1008,192,'#d4b17a');rect(14,12,996,181,'#213f38');
  letters(513,89,116,'北 港 植 物 园',ivory);
  letters(512,160,31,'N O R T H   H A R B O U R    /    1 9 2 7','#cdad79','Georgia');
  rect(0,224,596,244,'#cab790');rect(6,230,584,232,'#434137');rect(10,234,576,224,'#ddd0aa');
  letters(294,303,78,'恒 温 保 种',ink);
  letters(291,401,57,'G  ·  012',ink,'Georgia');
  rect(614,224,398,240,'#643428');letters(806,306,88,'银 杏',ivory);
  letters(812,405,40,'Ginkgo biloba',ivory,'Georgia');
  rect(0,482,378,532,'#dbc49b');rect(8,490,362,514,'#203133');rect(17,497,343,502,'#a58856');rect(21,502,335,491,'#263d36');
  letters(186,556,35,'植 物 标 本','#efddad');letters(186,949,33,'G. 1927','#cbac79','Georgia');
  for(let x of [44,333])for(let y of [522,971])rect(x,y,7,7,'#c8ae74');
  rect(403,483,598,179,'#1f342d');letters(702,579,102,'种  子  库',ivory);
  rect(405,679,609,331,'#d8c79d');letters(558,739,45,'苗圃十二号',ink);
  letters(689,946,44,'北 港 市 植 物 园',ink);
  for(let i=0;i<5;i++)rect(465,794+i*18,437,3,ink);
  for(let i=0;i<7400;i++){
   const x=r()*1024,y=r()*1024;
   rect(x,y,1+5*r()**4,1+17*r()**5,i%5?'#39231530':'#ffebbe36')
  }
 });
 function label(b,x,y,z,w,l,rect){
  const [u,v,a,d]=rect;
  face(b,[x-w/2,y-l/2,z],[x+w/2,y-l/2,z],[x+w/2,y+l/2,z],[x-w/2,y+l/2,z],0xffffff,sign,0,0,
   corners.map(([i,j])=>[(u+a*i)/1024,1-(v+d*(1-j))/1024]))
 }
 // Each pane is a separate polygon in the ironwork. Fractures leave
 // open holes and small teeth which still meet the real glazing bars.
 function glass(b,A,B,D,E,broken=0,kind=0){
  const s=r(),tone=pick([0x5a8882,0x74928d,0x738990,0x556c6c]);
  if(!broken){face(b,A,B,D,E,tone,kind,0,s);return}
  const pt=(u,v)=>mid(mid(A,B,u),mid(E,D,u),v);
  function shard(q){
   const p=q.map(([x,y])=>pt(x,y));face(b,p[0],p[1],p[2],p[3],tone,kind,broken,s,q);
   // Only a fresh fracture has a silver edge. Make its actual bevel
   // a few millimetres wide, with the depth of the neighbouring pane.
   const centre=mul(p.reduce((a,v)=>add(a,v)),1/q.length);
   for(let j=0;j<q.length;j++){
    const k=(j+1)%q.length;
    if(q[j].some((u,m)=>(u===0||u===1)&&u===q[k][m]))continue;
    const a=p[j],e=p[k],width=.006+.014*s;
    face(b===porchGlass?span:hall,a,e,mid(e,centre,width),mid(a,centre,width),0x96bfc2,10)
   }
  }
  if(broken===1){
   const x=between(.162,.67),y=between(.127,.742);
   shard([[0,0],[1,0],[1,y],[x,.214]]);
   shard([[0,0],[x,.214],[x*.66,.581],[0,.886]]);
   if(r()<.74)shard([[0,1],[.222,.657],[.61,1]]);
   shard([[.654,1],[1,.797],[1,1]])
  }else{
   if(r()<.68)shard([[0,0],[between(.16,.64),0],[0,between(.094,.56)]]);
   if(r()<.58)shard([[1,1],[between(.6,.94),1],[1,between(.312,.774)]]);
   if(r()<.26)shard([[0,1],[0,.793],[.265,1]])
  }
 }
 // The ribs follow the same elliptical sections as the panes. Three
 // narrow rows at the foot register as cast stone even through the rain.
 const radial=(a,d,y)=>[C+sin(a)*d,y,Z+cos(a)*d];
 const wall=(i,y,d=R)=>radial(i*step,d,y);
 function dome(i,f,d=0){
  const a=f*1.361;
  return wall(i,ledge+rise*sin(a)+d*sin(a),R*cos(a)+d*cos(a))
 }
 const base=floor+1.202;
 function wallBand(i,j,y,h,depth,d,c,k=rock){
  const a=wall(i,y,R+d),e=wall(j,y,R+d);
  beam(hall,a,e,h,depth,c,k,[sin((i+j)*step/2),0,cos((i+j)*step/2)])
 }
 function ironFan(b,p,ex,ey,w,c){
  const q=(x,y)=>add(add(p,ex,w*x),ey,w*y);
  for(const side of [-1,1]){
   const pts=[q(0,-.137)];
   for(let i=0;i<=11;i++){
    const a=i*.433-.858,d=.282-i*.017;
    pts.push(q((.218+d*cos(a))*side,.21+d*sin(a)))
   }
   pipe(b,pts,.018*w,c,4,metal);
   rod(b,q(0,-.14),q(side*.49,.211),.011*w,c,4)
  }
  rod(b,q(0,-.21),q(0,.518),.043*w,c,6,metal,.009*w)
 }
 const seam=[0,.142,.292,.433,.568,.69,.801,.9,1];
 const broken=[9,6,3,1,0,0,0,1,0,2,3,6,8,9];
 const standing=i=>i<0||i>=broken.length?9:broken[i];
 for(let i=-10;i<20;i++){
  const front=i>=-6&&i<=10,edge=standing(i),next=standing(i+1);
  const a=i*step,side=[sin(a),0,cos(a)],east=[cos(a),0,-sin(a)];
  const opening=i>=4&&i<=8,chip=i>=4&&i<=9;
  wallBand(i,i+1,base-.942,1.855,.508,0,dark);
  wallBand(i,i+1,base-.09,.19,.67,.022,i%5?stone:dark);
  if(front){
   wallBand(i,i+1,base-.594,.709,.137,.212,i%4?pale:stone);
   wallBand(i+.124,i+.876,base-.59,.497,.119,.278,dark);
   wallBand(i+.138,i+.862,base-.579,.467,.108,.299,stone);
   wallBand(i,i+1,base-.98,.125,.561,.032,stone)
  }
  const column=chip?i===6?.169:i===8?.64:between(.45,1.18):ledge+.283;
  if(front){
   rod(hall,wall(i,base-.033),wall(i,base+.33),.178,dark,8,rock,.129);
   rod(hall,wall(i,base+.271),wall(i,column),.107,iron,9,metal,.079,true);
   for(const h of [base+.301,base+.397,column-.179,column-.109])
    rod(hall,wall(i,h),wall(i,h+.061),h>0?.143:.151,h<0?deep:green,8,metal,.137,true);
   if(!chip){
    const q=wall(i,column-.1);
    rod(hall,q,wall(i,column+.191),.078,iron,7,metal,.023);
    rod(hall,wall(i,column+.119),wall(i,column+.324),.067,brass,5,bronze,.004);
    for(const s of [-1,1]){
     const P=wall(i,ledge-.245),A=add(P,east,s*.554),B=add(A,up,-.034);
     line(hall,[add(P,up,-.587),add(B,east,-s*.367),add(B,east,-s*.21),B],.031,iron,8,4)
    }
   }
  }else rod(hall,wall(i,base),wall(i,column),.098,iron,6);
  const panel=(u,y,z=0)=>mid(wall(i,y,R+z),wall(i+1,y,R+z),u);
  if(!opening&&i!==3&&i!==9){
   wallBand(i,i+1,ledge-.086,.26,.246,.011,deep,metal);
   if(front){
    wallBand(i,i+1,ledge+.073,.109,.436,.067,green,metal);
    wallBand(i,i+1,ledge-.174,.041,.24,.075,brass,bronze);
    wallBand(i,i+1,ledge-.502,.058,.107,.004,iron,metal)
   }
   const arch=ledge-1.492;
   if(i===1){
    for(let j=0;j<=10;j++){
     const u=j/10;
     const p=panel(u,base,.049),q=panel(u,arch+.482*sin(PI*u),.042);
     rod(hall,p,q,j%5?.021:.044,iron,6);
     rod(hall,q,add(q,up,.095),.051,brass,6,bronze,.002)
    }
    for(let h of [base+.222,base+.369,.072,.112,arch-.088])wallBand(i,i+1,h,.052,.117,.023,iron,metal);
    for(let s of [.27,.73])ironFan(hall,panel(s,.307,.081),east,up,.718,brass);
   }else{
    const n=front?3:2;
    for(let j=0;j<n;j++){
     const u=j/n,v=(j+1)/n;
     const cuts=front?[base+.02,base+1.39,arch,ledge-.238]:[base+.02,arch,ledge-.216];
     for(let m=1;m<cuts.length;m++){
      const hi=cuts[m],lo=cuts[m-1];
      const cracked=r()<.16||abs(i-5)<4&&r()<.76;
      glass(panes,panel(u,lo),panel(v,lo),panel(v,hi),panel(u,hi),cracked?r()<.56?1:2:0);
      if(j===0&&m<cuts.length-1)wallBand(i,i+1,hi,.044,.071,0,iron,metal)
     }
     if(j>0)rod(hall,panel(u,base,.014),panel(u,ledge-.226,.014),.031,iron,5)
    }
   }
   if(front){
    const q=[];
    for(let j=0;j<=16;j++){
     const x=PI*j/16;q.push(panel(.5-.478*cos(x),arch+.893*sin(x),.061))
    }
    pipe(hall,q,.049,green,6);
    const p=panel(.5,arch,.073);
    for(let j=2;j<16;j+=2)rod(hall,p,q[j],.019,iron,4);
    ironFan(hall,panel(.5,ledge+.13,.17),east,up,.68,iron)
   }
  }else{
   const d=i===3||i===9;
   if(d){
    beam(hall,panel(0,ledge),panel(.86,ledge-.61),.187,.226,iron,metal,side);
    rod(hall,panel(.6,ledge-.413),panel(.78,ledge-1.91),.039,green,6);
    glass(panes,panel(0,ledge-1.17),panel(.85,ledge-1.638),panel(.85,ledge-.61),panel(0,ledge),2)
   }
   if(i!==5&&i!==6)beam(hall,panel(0,base+.047),panel(.96,base+between(.27,1.13)),.105,.11,iron,metal,side)
  }
  const through=i<0||i>10;
  for(let j=0;j<8;j++){
   const A=dome(i,seam[j]),B=dome(i+1,seam[j]),D=dome(i+1,seam[j+1]),E=dome(i,seam[j+1]);
   if(j<edge){
    if(edge<=2&&j===edge-1)E[1]-=.513;
    rod(hall,A,E,i%3?.064:.104,front?green:iron,front?7:5);
    if(front&&edge>3&&i%3===0){
     const a=dome(i,seam[j],-.39),d=dome(i,seam[j+1],-.39);
     rod(hall,a,d,.043,deep,5);
     rod(hall,j%2?a:A,j%2?E:d,.037,iron,5)
    }
   }
   if(j>=min(edge,next)||opening)continue;
   rod(hall,A,B,j%3?.036:.062,iron,front?6:4);
   const cut=!through||i===-3&&j>3||r()<.133;
   const split=front&&j<6;
   if(split){
    const ab=mid(A,B),de=mid(D,E);
    rod(hall,ab,de,.024,iron,4);
    glass(panes,A,ab,de,E,cut&&r()<.684?(r()<.6?1:2):0);
    glass(panes,ab,B,D,de,cut&&r()<.717?2:0)
   }else glass(panes,A,B,D,E,cut?(r()<.5?1:2):0);
   if(j===7)rod(hall,D,E,.077,iron,6)
  }
  // A band of louvres formerly ventilated the lantern.
  if(i<2||i>11){
   const a=dome(i,1),b=dome(i+1,1);
   rod(hall,a,add(a,up,.825),.047,iron,5);
   for(let j=0;j<(front?4:2);j++){
    const dy=.194+j*(front?.144:.288);
    beam(hall,add(a,up,dy),add(b,up,dy),.113,.126,j%2?roof:deep,metal,side)
   }
   const cap=j=>[C+.26+.341*sin(step*j),ledge+rise+1.593+.141*sin(step*j),Z+.356*cos(step*j)];
   face(hall,add(a,up,.82),add(b,up,.82),cap(i+1),cap(i),i%3?roof:green,metal);
   if(i%2===0)rod(hall,add(a,up,.821),cap(i),.032,brass,5,bronze)
  }
 }
 // Bent lightning rod with the remains of its weather vane.
 const spire=[C+.232,ledge+rise+1.486,Z];
 rod(hall,spire,add(spire,[.433,1.732,0]),.082,deep,8,metal,.018);
 rod(hall,add(spire,[-.633,1.447,0]),add(spire,[1.282,1.111,0]),.026,brass,6,bronze);
 ellipse(hall,C+.511,spire[1]+1.289,Z,.374,.36,.032,brass,19,4,bronze);
 face(hall,add(spire,[1.42,1.09,0]),add(spire,[.972,.965,0]),add(spire,[1.027,1.341,0]),null,gilt,bronze);
 for(let i=0;i<3;i++){
  const anchor=dome(2+i,seam[6-i*2]);
  line(hall,[anchor,add(anchor,[.28,-.81,0]),add(anchor,[.21,-1.667,-.172]),add(anchor,[.46,-2.37,.16])],.019,black,10,4)
 }
 // Stairs below the iron fanlights.
 for(let k=0;k<6;k++){
  const d=R+.39+k*.357,h=base-.159-k*.18;
  for(let j=-1;j<4;j++){
   const a=(j+.5)*step;
   beam(hall,wall(j,h,d),wall(j+1,h,d),.271,.407,k%2?stone:dark,rock,[sin(a),0,cos(a)])
  }
 }
 // Ribs that folded outward have caught on the wall and the tree.
 for(let j=4;j<9;j++){
  const start=wall(j,base+.32+1.18*r());
  const end=add(start,[-.805+r()*1.9,1.86+r()*1.92,-1.145]);
  beam(hall,start,end,.142,.146,j%2?deep:rust);
  const tip=add(end,[-.804,.067+r()*.68,.684]);
  beam(hall,end,tip,.135,.128,iron);
  rod(hall,tip,add(tip,[-.18,-.822,.067]),.021,rust,6)
 }
 // The west gallery is pinned to the unbroken buttress. The outer two
 // shoes have sheared off, leaving short stubs on the paving.
 const pin=[-14.62,2.518,-8.422],width=2.437;
 for(let i=0;i<=4;i++){
  const x=pin[0]-width*i,z=pin[2];
  for(let s of [-1,1]){
   const q=z+s*1.449;
   box(hall,x,base-.732,q,.582,1.208,.568,stone,rock);
   box(hall,x,base-.153,q,.656,.194,.667,pale,rock);
   const crumbled=i>=1,cap=crumbled?base+.386:pin[1]+.166;
   rod(hall,[x,base-.077,q],[x,cap,q],.148,iron,9,metal,.115,true);
   for(const h of [base-.069,base+.016,base+.112])rod(hall,[x,h,q],[x,h+.06,q],.212,green,8,metal,.191,true);
   if(crumbled){
    // These shafts separate at the lower socket. Tag each upper hinge
    // so the feet can splay out over the paving as the roof comes down.
    const first=span.mark.length;
    const foot=base+.376;
    beam(span,[x,pin[1],q],[x,foot,q],.179,.184,iron);
    beam(span,[x,pin[1]-.171,q],[x,foot+.115,q],.086,.227,green);
    for(const h of [.023,.124,.246]){
     rod(span,[x,foot+h,q],[x,foot+h+.065,q],.149,green,8,metal,.139,true)
    }
    rod(span,[x,foot+.016,q],[x-.046,foot-.046,q+.045*s],.058,rust,6,metal,.039,true);
    for(let a=first+2;a<span.mark.length;a+=4)span.mark[a]=10+i;
    rod(hall,[x,base+.31,q],[x,base+.356,q],.157,copper,8,bronze,.151,true);
    rod(hall,[x,base+.294,q],[x+.027,base+.47,q-.049*s],.043,rust,6,metal,.026,true)
   }
   for(const h of [-.176,-.122,.061])box(span,x,pin[1]+h,q,.346,.059,.346,green);
   rod(span,[x,pin[1],q],[x,pin[1]+.416,q],.087,iron,6,metal,.013);
   if(i===4)continue;
   for(let j=0;j<3;j++)box(span,x-width/2,pin[1]-.122+j*.104,q,width,.09,.143+j*.068,j===1?deep:green);
   const arch=[];
   for(let j=0;j<=16;j++){
    const a=j*PI/16;
    arch.push([x-width*(.5-.48*cos(a)),pin[1]-1.362+1.154*sin(a),q])
   }
   pipe(span,arch,.059,green,5);
   if(s===1){
    for(let j=1;j<16;j+=2){
     const u=arch[j];rod(span,u,[u[0],pin[1]-.073,q],.019,iron,4)
    }
    for(const u of [.247,.753])ironFan(span,[x-u*width,pin[1]-.438,q+.023],right,up,.478,iron)
   }
  }
  const e=j=>[x,pin[1]+.122+1.091*sin(PI*j/8),z+1.433*cos(PI*j/8)];
  const points=Array.from({length:9},(_,j)=>e(j));
  pipe(span,points,.061,iron,6);
  for(let j=0;j<8&&i<4;j++){
   const a=e(j),b=e(j+1),d=add(a,right,-width),c=add(b,right,-width);
   rod(span,a,d,j===4?.077:.037,green,5);
   const torn=i===3||r()<.236;
   glass(porchGlass,a,b,c,d,torn?2:r()<.3?1:0)
  }
  box(hall,x-width*.5,floor+.311,z,width,.622,3.352,stone,rock);
  box(hall,x-width*.5,floor+.611,z,width,.127,3.462,pale,rock)
 }
 // The gate posts divide the wet pavement from the planting bed. They
 // stand behind the cabinet, well clear of the winch on the opposite verge.
 for(let i=0;i<6;i++){
  const x=-6.44+i*2.485,z=-2.34-.069*i;
  const y=i===3?.337:between(-.295,-.083);
  box(hall,x,(y+floor)/2,z,.438,y-floor,.402,dark,rock);
  // Stepped limestone cornice and a cast pine-cone finial.
  for(const [h,w,d,c] of [[-.246,.459,.038,dark],[-.195,.487,.067,stone],[-.151,.525,.029,dark],
   [-.088,.578,.103,stone],[-.028,.547,.018,pale],[.003,.501,.048,dark],[.052,.46,.061,stone],[.096,.386,.035,stone]]){
   box(hall,x,y+h,z,w,d,w,c,rock)
  }
  const top=h=>[x,y+h,z];
  rod(hall,top(.109),top(.15),.206,deep,8,metal,.187,true);
  rod(hall,top(.149),top(.18),.147,green,10,metal,.126,true);
  rod(hall,top(.16),top(.29),.077,iron,8,metal,.051);
  rod(hall,top(.212),top(.229),.098,copper,10,bronze,.091,true);
  pipe(hall,[.207,.286,.363,.448,.52,.568].map(top),[.048,.116,.111,.081,.044,.004],green,10,metal,true,.156);
  for(let j=0;j<8;j++){
   const a=TAU*j/8,k=[sin(a),0,cos(a)];
   pipe(hall,[add(top(.222),k,.056),add(top(.317),k,.115),add(top(.426),k,.093),add(top(.498),k,.058)],
    [.014,.027,.017,.004],j%3?iron:0x5b7864,5)
  }
  for(const s of [-1,1]){
   box(hall,x+.186*s,(y+floor+.562)/2,z+.201,.043,y-floor-1.099,.047,stone,rock);
   box(hall,x+.149*s,(y+floor+.562)/2,z+.204,.019,y-floor-1.147,.022,dark,rock)
  }
  if(i===2||i===3){
   box(hall,x,y-.564,z+.217,.263,.42,.047,iron);
   for(const s of [-1,1])box(hall,x+.122*s,y-.564,z+.244,.015,.412,.027,green);
   for(const h of [-.361,-.778])box(hall,x,y+h,z+.244,.277,.018,.033,green);
   pipe(hall,[[x,y-.702,z+.267],[x,y-.556,z+.269],[x-.052,y-.428,z+.26]],.008,copper,5,bronze);
   for(const s of [-1,1])for(let j=0;j<3;j++){
    const h=y-.674+.066*j;
    const stem=[x-.009*j,h,z+.268],tip=[x+s*(.102-.016*j),h+.104,z+.271];
    const a=mid(stem,tip);
    face(hall,stem,add(a,right,.038),tip,add(a,right,-.029),0x8b754c,bronze)
   }
  }
  if(i===5)continue;
  box(hall,x+1.246,floor+.342,z-.033,2.49,.726,.372,dark,rock);
  box(hall,x+1.246,floor+.741,z-.033,2.541,.089,.439,stone,rock);
  const broken=i===0||i===3;
  const rail=(u,h)=>[x+2.485*u,h-(broken?u*u*.376:0),z-.069*u];
  for(let k=0;k<13;k++){
   const u=(k+1)/14;
   if(broken&&k>8)continue;
   const a=rail(u,-.573+.17*cos(TAU*(u+.5)));
   rod(hall,rail(u,floor+.76),a,.023,iron,5);
   rod(hall,a,add(a,up,.148),.052,k%2?green:iron,5,metal,.003)
  }
  for(const h of [-1.77,-.822,-.764])rod(hall,rail(.016,h),rail(broken?.762:.991,h),.039,iron,6);
  if(!broken)for(let j=0;j<4;j++)ellipse(hall,x+.478+.51*j,-1.296,z-.02,.218,.46,.017,iron,15)
 }
 // A narrow fan leaf pressed between folded paper and the clasp. The
 // quadrilateral lobes and the radiating veins catch different light.
 const clasp=[0,.006,.013];
 function specimen(){
  box(sample,0,0,-.013,.342,.486,.012,stone,rock);
  label(sample,0,0,-.006,.341,.482,[2,484,375,527]);
  const base=[-.018,-.068,.011];
  const rim=(u,k=1)=>{
   const a=(u-.5)*(2.218+.349*k)-.107+.108*(1-k);
   const notch=.066*Math.exp(-((u-.521)**2)*1371)+.013*Math.exp(-((u-.245)**2)*1032);
   const d=k*(.143+.048*sin(PI*u)-notch+.004*sin(87*u)+.003*sin(142*u));
   return add(base,[d*sin(a)+.013*k*(1-k),d*cos(a),d*(.035+.023*sin(42*u)+.03*sin(11*u))])
  };
  const raised=(u,k)=>add(rim(u,k),forward,.00136);
  for(let j=0;j<54;j++){
   const u=j/54,v=(j+1)/54;
   const c=pick([0xd88a17,0xd8981d,0xd58d19,0xe2a83a]);
   face(sample,base,rim(v,.22),rim(u,.22),null,0xa76316,fabric);
   for(const [a,b] of [[.22,.62],[.62,.953],[.953,1]]){
    face(sample,rim(u,a),rim(v,a),rim(v,b),rim(u,b),b===1?0xb96716:c,fabric)
   }
   if(j>0&&j%3===0){
    pipe(sample,[raised(u,.106),raised(u,.22),raised(u,.62),raised(u,.978)],[.00084,.00116,.00077,.00032],gilt,4,bronze);
    for(const s of [-1,1]){
     rod(sample,raised(u,.43),raised(u+s*.018,.939),.00062,0xf1c950,4,bronze,.00028)
    }
   }
  }
  // Two strips of linen and the four diagonal photo corners.
  for(const s of [-1,1])for(const t of [-1,1]){
   face(sample,[.111*s,.231*t,.003],[.162*s,.177*t,.003],[.162*s,.231*t,.003],null,brass,bronze)
  }
  for(let j=0;j<2;j++)box(sample,-.014+.016*j,-.108-.039*j,.016,.039,.009,.003,0xb9a271,fabric,.275+j*.166);
  line(sample,[base,[-.011,-.119,.013],[.005,-.147,.015],[.036,-.166,.012]],.003,brass,9,5,bronze);
  box(sample,.012,.256,-.02,.039,.116,.011,red,fabric,-.184);
  rod(sample,[0,.212,-.002],[0,.212,.021],.013,gilt,10,bronze,.012,true);
  line(sample,[[.005,.223,.023],[-.003,.276,.021],[.038,.255,.016],[.17,-.032,.01],[.191,-.189,.017]],.0049,red,16,6,fabric);
  for(let j=0;j<7;j++)rod(sample,[.189,-.186,.017],[.176+j*.004,-.257-.014*sin(1.62*j),.028],.0028,j%2?red:clay,4,fabric);
  ellipse(sample,0,.271,.012,.021,.046,.0038,brass,16,5,bronze)
 }
 specimen();
 // Cast-iron propagating case on the narrow, raised garden landing.
 // Drain holes, a mechanical hygrometer and a battery with a ceramic fuse
 // are still in place. The punched slot lights only after taking the leaf.
 const cabinetX=.072;
 function screw(x,y,z,d=.021){
  rod(ward,[x,y,z],[x,y,z+.019],d,brass,9,bronze,d*.864,true);
  box(ward,x,y,z+.0197,d*1.533,.0036,.002,deep,metal,1.421*sin(x*217+y*31))
 }
 function plate(x,y,z,w,l,d,c,k=metal){
  box(ward,x,y,z,w,l,d,c,k);
  for(let s of [-1,1]){
   box(ward,x+s*(w*.5-.016),y,z+d/2+.005,.018,l,.015,brass,bronze);
   box(ward,x,y+s*(l*.5-.016),z+d/2+.005,w,.017,.014,brass,bronze)
  }
 }
 for(let j=0;j<4;j++){
  box(hall,.16,floor+.138+j*.221,-.666,3.35-.21*j,.264,4.406-.66*j,j===3?stone:dark,rock);
  box(hall,.16,floor+.249+j*.221,1.534-j*.33,3.41-.21*j,.081,.203,stone,rock)
 }
 for(let x of [-.491,.533]){
  const q=[x,floor+.87,-.453];
  rod(ward,q,[x,-.569,-.453],.158,iron,10,metal,.114);
  for(let [y,w,d] of [[-1.941,.216,.137],[-1.843,.198,.054],[-1.726,.162,.058],[-1.026,.173,.056],[-.938,.193,.101],[-.861,.216,.047]])
   rod(ward,[x,y-d*.5,-.453],[x,y+d*.5,-.453],w,green,10,metal,w*.962,true);
  for(let u=-1;u<=1;u+=1)box(ward,x+u*.066,-1.347,-.332,.018,.566,.042,roof)
 }
 box(ward,.04,-1.319,-.52,1.005,.514,.526,deep);
 plate(.04,-1.329,-.251,.744,.346,.066,green);
 for(let x of [-.21,.31])for(let y of [-1.377,-1.31,-1.24])box(ward,x,y,-.207,.137,.024,.029,deep);
 for(let x of [-.206,.262])line(ward,[[x,-1.087,-.412],[x-.087,-.955,-.256],[x-.143,-.863,-.467],[x-.155,-.505,-.467]],.023,black,10);
 box(ward,cabinetX,-.127,-.469,1.647,1.54,.657,iron);
 for(let [y,w,h,d,c] of [[-.924,1.758,.119,.811,deep],[-.837,1.818,.067,.878,green],[-.784,1.755,.041,.812,brass],[.5,1.83,.082,.837,deep],[.558,1.895,.057,.866,green]]){
  box(ward,cabinetX,y,-.413,w,h,d,c,c===brass?bronze:metal)
 }
 for(let x of [-.727,-.382,.372,.867]){
  box(ward,x,-.145,-.144,.095,1.324,.154,deep);
  rod(ward,[x,-.679,-.065],[x,.431,-.065],.046,green,10,metal,.053);
  for(let h of [-.653,-.61,.352,.394])rod(ward,[x,h,-.064],[x,h+.028,-.064],.067,h<0?brass:green,9,h<0?bronze:metal,.063,true);
  for(let u of [-.019,.014])box(ward,x+u,-.112,-.026,.009,.821,.021,roof);
  for(let h of [-.712,.461])box(ward,x,h,-.096,.138,.112,.202,green)
 }
 // Two real chambers separated by an iron mullion. Leave an opening
 // around the slip of paper so the seedlings are revealed when it is gone.
 box(ward,0,.043,-.147,.651,.893,.047,black);
 for(let y of [-.337,.392])box(ward,0,y,-.077,.628,.058,.184,iron);
 for(let x of [-.284,.284]){
  box(ward,x,.039,-.064,.077,.719,.171,iron);
  rod(ward,[x,-.282,.011],[x,.342,.011],.019,brass,6,bronze);
  for(let y of [-.249,.331])screw(x,y,.022,.017)
 }
 box(ward,0,.337,-.076,.481,.046,.062,gilt,bulb,0,1);
 box(ward,0,.31,-.073,.468,.013,.098,pale,bulb,0,1);
 box(ward,0,.367,-.016,.523,.036,.127,deep);
 for(let j=0;j<8;j++)box(ward,-.18+j*.051,.347,-.032,.023,.016,.076,brass,bronze);
 box(ward,0,-.269,-.048,.477,.069,.123,clay,rock);
 box(ward,0,-.238,-.043,.49,.024,.139,copper,bronze);
 box(ward,0,-.225,-.084,.412,.016,.058,dirt,rock);
 for(let j=0;j<5;j++)rod(ward,[-.187+j*.091,-.289,.011],[-.187+j*.091,-.291,.028],.01,deep,7,metal,.01,true);
 for(const s of [-1,1]){
  const pts=[];
  for(let j=0;j<21;j++){
   const t=PI*j/20;
   pts.push([s*.238*sin(t),-.001+.304*cos(t),.066])
  }
  pipe(ward,pts,.013,brass,7,bronze);
  pipe(ward,pts.map(([x,y,z])=>[x*1.082,y*1.071,z-.013]),.008,copper,5,bronze);
  rod(ward,[s*.244,-.315,.064],[s*.244,.352,.064],.013,iron,6)
 }
 glass(cover,[-.25,-.322,.055],[.25,-.322,.055],[.25,.354,.055],[-.25,.354,.055],0,2);
 for(let i of [-1,1]){
  box(ward,i*.327,.002,.011,.057,.173,.093,brass,bronze);
  screw(i*.326,.058,.061,.012);screw(i*.326,-.044,.061,.012)
 }
 // On the right, a pale enamel label and four drawers retain their bails.
 plate(.614,.246,-.118,.387,.319,.093,green);
 label(ward,.615,.257,-.068,.35,.163,[3,225,587,239]);
 for(let s of [-1,1])screw(.615+s*.156,.126,-.06,.012);
 for(let j=0;j<4;j++){
  const out=j===2?.157:j===0?.047:0,y=.006-j*.173;
  box(ward,.613,y,-.195+out,.348,.163,.298,j%2?iron:green);
  box(ward,.613,y,-.043+out,.298,.114,.037,j%2?green:iron);
  box(ward,.61,y+.033,-.019+out,.173,.039,.018,brass,bronze);
  box(ward,.61,y+.035,-.008+out,.128,.024,.009,pale,fabric);
  line(ward,[[.53,y-.018,-.023+out],[.558,y-.062,.033+out],[.661,y-.062,.033+out],[.689,y-.018,-.023+out]],.01,brass,9,5,bronze);
  for(let x of [.51,.705])screw(x,y-.013,-.024+out,.01)
 }
 plate(.616,-.672,-.119,.344,.093,.143,deep);
 for(let j=0;j<6;j++)box(ward,.49+j*.049,-.671,-.046,.024,.031,.008,j<2?gilt:green,j<2?bulb:enamel,0,0);
 // Left-hand humidity gauge and the charging tube.
 rod(ward,[-.549,.236,-.146],[-.549,.236,-.032],.151,deep,24,metal,.141,true);
 ellipse(ward,-.549,.236,-.028,.127,.127,.015,brass,30,6,bronze);
 rod(ward,[-.549,.236,-.034],[-.549,.236,-.023],.12,pale,24,fabric,.119,true);
 for(let j=0;j<25;j++){
  const t=-2.32+j*.19;
  const at=q=>[-.549+q*sin(t),.236+q*cos(t),-.021];
  rod(ward,at(j%3?.09:.079),at(.111),.0038,j>18?red:deep,4)
 }
 rod(ward,[-.558,.215,-.011],[-.509,.311,-.011],.006,red,6,enamel,.003);
 screw(-.549,.236,-.015,.017);
 box(ward,-.55,-.236,-.115,.208,.586,.077,black);
 for(let j=0;j<6;j++){
  const a=j*TAU/6;
  screw(-.549+.128*sin(a),.236+.128*cos(a),-.016,.009)
 }
 for(let x of [-.621,-.477])rod(ward,[x,-.483,-.056],[x,.003,-.056],.014,brass,6,bronze);
 rod(ward,[-.549,-.501,-.052],[-.549,.029,-.052],.044,stone,10,enamel);
 rod(ward,[-.549,-.499,-.011],[-.549,-.15,-.011],.009,red,7,enamel);
 for(let j=0;j<17;j++)box(ward,-.502,-.45+j*.028,-.005,j%4?.019:.047,.004,.006,pale);
 for(let y of [-.524,.042])box(ward,-.552,y,-.073,.173,.063,.174,brass,bronze);
 rod(ward,[-.55,-.64,-.14],[-.55,-.64,-.023],.076,black,12,metal,.066,true);
 rod(ward,[-.55,-.64,-.025],[-.55,-.64,.005],.049,gilt,14,bulb,.04,true);
 ellipse(ward,-.55,-.64,-.003,.051,.051,.011,brass,15,4,bronze);
 plate(0,-.549,-.066,.566,.244,.116,deep);
 label(ward,0,-.548,-.005,.337,.184,[615,226,393,235]);
 for(let x of [-.237,.237])screw(x,-.549,.003);
 for(let x of [-.736,.88]){
  for(let y of [-.533,.271]){
   box(ward,x,y,-.203,.223,.087,.144,copper,bronze);
   for(let j of [-1,1])screw(x+.066*j,y,-.118,.016)
  }
 }
 // Double folded zinc roof, folded around a shallow barrel. The eaves
 // return over the back, with a seam over every other curved joist.
 const canopy=(j,z,o=0)=>[cabinetX+1.129*(j/10-1),.671+.302*sin(PI*j/20)+o,z];
 for(let j=0;j<20;j++){
  const a=canopy(j,.232),e=canopy(j+1,.232),d=canopy(j+1,-.996),f=canopy(j,-.996);
  face(ward,a,e,d,f,j%3?green:roof,metal);
  beam(ward,a,e,.082,.055,roof);
  rod(ward,add(a,up,-.034),add(e,up,-.034),.011,brass,5,bronze);
  face(ward,a,e,[e[0],.54,.058],[a[0],.54,.058],iron,metal);
  if(j%2===0)rod(ward,a,f,.019,green,6)
 }
 for(let s of [-1,1]){
  const x=cabinetX+s*1.046;
  box(ward,x,.626,-.386,.101,.092,1.233,green);
  rod(ward,[x,.697,-.991],[x,.697,.271],.043,roof,8);
  rod(ward,[x,.666,.263],[x,.8,.263],.032,brass,6,bronze,.006);
  ironFan(ward,[cabinetX+s*.765,.686,.261],right,up,.269,brass);
  rod(ward,[cabinetX+s*.778,.265,-.07],[x,.628,.043],.029,deep,6);
  screw(.048+.591*s,.729,.291,.018)
 }
 plate(.048,.733,.238,1.224,.292,.111,deep);
 label(ward,.048,.733,.306,1.144,.236,[1,1,1022,204]);
 const patina=[[-.984,.666,-.291],[-1.006,.466,-.241],[-.961,.343,-.201],[-.916,-.017,-.207],[-.911,-.949,-.172],[-1.018,-1.147,-.042]];
 line(ward,patina,.039,roof,24,7);
 for(let h of [.029,-.701])box(ward,-.833,h,-.208,.192,.06,.077,brass,bronze);
 // Porous earthenware pot at the edge of the maintenance ledge.
 box(ward,1.103,-.916,-.114,.766,.051,.665,deep);
 beam(ward,[.677,-1.412,-.324],[1.307,-.931,-.258],.066,.054,green);
 rod(ward,[1.183,-.884,-.149],[1.183,-.449,-.149],.176,clay,18,rock,.248,true);
 rod(ward,[1.183,-.531,-.149],[1.183,-.41,-.149],.251,clay,18,rock,.266,true);
 rod(ward,[1.183,-.412,-.149],[1.183,-.397,-.149],.221,dirt,17,rock,.221,true);
 for(let j=0;j<7;j++){
  box(ward,1.026,-.228,-.227+j*.034,.033,.308,.011,green);
 }
 rod(ward,[1.041,-.41,-.007],[1.024,-.145,.124],.012,oak,6,bark);
 label(ward,1.034,-.088,.141,.211,.116,[410,690,596,315]);
 // Botanical masks. Broad sprays are used only on the far crown, on
 // independently tilted, folded surfaces attached to real branch tips.
 // The nearby cleft leaves, ivy and cotyledons are each separate blades.
 const botany=canvasMap(2048,1024,c=>{
  function stroke(a,b,w,colour){
   c.beginPath();c.moveTo(...a);c.lineTo(...b);c.lineWidth=w;c.strokeStyle=colour;c.stroke()
  }
  function ginkgo(x,y,a,d){
   c.save();c.translate(x,y);c.rotate(a);c.scale(d,d);
   const f=between(.66,1);
   stroke([0,0],[0,-.312],.025,'#918c69');
   c.translate(0,-.291);
   const gradient=c.createLinearGradient(0,0,-.16,-.686);
   gradient.addColorStop(0,'#9b8a5d');gradient.addColorStop(.57,'#eceacf');gradient.addColorStop(1,'#fffcec');
   c.globalAlpha=f;
   c.beginPath();c.moveTo(0,0);
   const pt=u=>{
    const a=(u-.5)*2.427,d=(.448+.236*sin(u*PI)+.018*sin(94*u)-.138*Math.exp(-((u-.491)**2)*934));
    return [sin(a)*d,-cos(a)*d]
   };
   for(let j=0;j<=60;j++)c.lineTo(...pt(j/60));
   c.closePath();c.fillStyle=gradient;c.fill();
   c.globalAlpha=.43;
   for(let j=1;j<24;j++)stroke([0,0],pt(j/24),.0062,j%3?'#fefafa':'#918459');
   c.restore()
  }
  function blade(ivy){
   const shade=c.createLinearGradient(-.48,0,.48,-.06);
   shade.addColorStop(0,'#636954');shade.addColorStop(.48,'#b0aa80');shade.addColorStop(.51,'#efefd2');shade.addColorStop(1,'#afb798');
   stroke([0,0],[0,-.206],.023,'#9c885f');
   c.beginPath();c.moveTo(0,-.186);
   const lobes=[[0,-.963],[.237,-.511],[.438,-.562],[.287,-.369],[.437,-.196],[.223,-.219],[.19,-.103],[.053,-.183]];
   if(ivy){
    for(let j=lobes.length-1;j>=0;j--)c.lineTo(...lobes[j]);
    for(let j=1;j<lobes.length;j++)c.lineTo(-lobes[j][0],lobes[j][1])
   }else{
    c.bezierCurveTo(.424,-.221,.301,-.729,0,-.974);c.bezierCurveTo(-.298,-.718,-.438,-.221,0,-.186)
   }
   c.closePath();c.fillStyle=shade;c.fill();
   stroke([0,-.179],[0,-.911],.011,'#d3d1ae');
   for(let i of [-1,1])for(let j=0;j<4;j++){
    const a=-.199-j*.071;
    stroke([0,a],[i*(.33-j*.05),a-.079-j*.057],.007,'#ccc592')
   }
  }
  for(let n=0;n<8;n++){
   c.save();c.beginPath();c.rect(n%4*512+4,Math.floor(n/4)*512+5,504,504);c.clip();
   c.translate(n%4*512+256,Math.floor(n/4)*512+502);
   if(n<3){
    const branches=7+n,seed=between(-.09,.09);
    for(let i=0;i<branches;i++){
     const a=seed+(i/(branches-1)-.5)*(1.68+n*.106);
     const l=between(214,392)*(1-.56*abs(a)),e=[sin(a)*l,-cos(a)*l];
     stroke([0,0],e,3.52,'#827355');
     for(let j=0;j<7;j++){
      const u=between(.36,.99);
      ginkgo(e[0]*u,e[1]*u,a+(j%2?-1:1)*between(.07,1.372),between(47,128))
     }
     ginkgo(e[0],e[1],a,between(68,106))
    }
   }else if(n===3)ginkgo(0,0,0,477);
   else if(n===6){
    stroke([0,0],[0,-464],7.5,'#959774');
    for(let i=0;i<16;i++)for(const s of [-1,1]){
     c.save();c.translate(0,-64-i*24);c.rotate(s*(1.28-.057*i));c.scale(202-8*i,202-i*8);
     blade(false);c.restore()
    }
   }else{c.scale(479,472);blade(n===4)}
   c.restore()
  }
 });
 function leaf(b,o,dir,size,width,a,c,k,age=-1,fold=.098){
  const h=mul(unit(dir),size),u=unit(cross(h,abs(dir[2])>hypot(dir[0],dir[1])?up:forward));
  const x=mul(add(mul(u,cos(a)),unit(cross(h,u)),sin(a)),width*.5),n=unit(cross(x,h));
  const s=r(),base=b.p.length/3,count=fold?3:2;
  for(let j=0;j<count;j++)for(let i=0;i<2;i++){
   const f=j/(count-1),t=2*f-1;
   const q=add(add(mul(h,i),x,t),n,fold*size*(1-abs(t))*(.86-.29*i));
   vertex(b,add(o,q),unit(add(n,unit(x),t*fold*2.4)),c,k,f,i,age,s,q);
   const v=base+2*j;
   if(j>0&&!i)b.index.push(v-2,v,v+1,v-2,v+1,v-1)
  }
 }
 // Asymmetric scaffold of an old ginkgo. Each leader forks into woody
 // laterals, then thin tapered twigs. New growth is concentrated high
 // above the breached ribs and at the tips overhanging the west gallery.
 const extend=([x,y,z])=>{
  const spread=min(1,max(0,y/7));
  return [x+.29+1.04*spread,y-.132*max(0,y-2.52),z-.423-.439*spread]
 };
 const trunk=[[-4.31,base-.102,-11.482],[-4.165,-.637,-11.476],[-4.28,.18,-11.257],[-4.12,1.362,-11.086],[-3.89,2.62,-11.14],[-3.54,3.855,-10.951],[-3.562,5.16,-10.814],[-3.132,6.593,-10.93],[-3.13,8.038,-10.819],[-2.66,9.647,-10.731],[-2.759,11.392,-10.46]].map(extend);
 pipe(hall,trunk,[.785,.574,.568,.472,.431,.372,.322,.247,.188,.105,.026],0x564233,17,bark,true,.211);
 for(let i=0;i<8;i++){
  const a=i*TAU/8,j=[cos(a),0,sin(a)];
  pipe(hall,[add(trunk[1],j,.36),add(trunk[0],j,.73),add(trunk[0],j,1.249),add(trunk[0],j,1.876)],[.176,.301,.203,.009],oak,6,bark)
 }
 const crowns=[
  [-5.672,4.39,-8.25],[-3.313,4.72,-6.97],[-.741,4.028,-7.291],[1.228,4.632,-9.784],
  [-4.87,6.716,-8.041],[-1.568,6.21,-6.882],[.217,6.667,-7.595],[1.742,6.21,-11.16],
  [-5.712,7.615,-10.869],[-3.245,7.889,-8.189],[-1.289,7.814,-12.866],[2.052,7.611,-9.117],
  [-6.346,9.411,-10.1],[-4.739,9.073,-9.04],[-.83,9.096,-8.04],[.914,8.593,-10.706],
  [-5.751,10.61,-11.834],[-3.72,10.45,-12.106],[-3.35,10.62,-8.907],[-.406,10.422,-10.77],
  [-4.98,11.61,-9.88],[-2.46,11.481,-11.58],[-.983,11.942,-10.585],[-2.446,12.427,-10.13]
 ];
 for(let j=0;j<crowns.length;j++){
  const end=extend(crowns[j]),birth=trunk[3+Math.floor(j/4)],reach=sub(end,birth);
  const collar=add(mid(birth,end,.229),up,-.337);
  const fork=add(mid(birth,end,.58),[.202*sin(j*3.127),-.394,.213*cos(j*1.71)]);
  const knee=add(mid(fork,end,.572),[.219*cos(j*3.87),-.239,.079*sin(j)]);
  const branches=[birth,collar,fork,knee,end];
  pipe(hall,branches,[.179,.145,.101,.057,.016],j%3?oak:0x49372b,7,bark,false,.211);
  const angle=Math.atan2(reach[0],reach[2]);
  for(let ii=0;ii<6;ii++){
   const origin=ii<2?fork:ii<4?knee:end;
   const a=angle+(ii%2?1:-1)*between(.422,2.066),scale=between(.67,1.31);
   const ahead=mul([sin(a),between(.17,.873),cos(a)],scale);
   const elbow=add(add(origin,ahead,.536),up,-.094);
   const shoot=add(add(origin,ahead),up,.177);
   pipe(hall,[origin,elbow,shoot],[.042,.027,.011],oak,5,bark);
   const hue=pick(gold);
   for(let m=0;m<4;m++){
    const b=a+between(-1.784,1.783),l=between(.29,.727);
    const toe=add(m%2?shoot:elbow,[sin(b)*l,between(.09,.79),cos(b)*l]);
    rod(hall,m%2?shoot:elbow,toe,.0127,oak,4,bark,.002);
    const late=j>18||j===11||j===12||j===4||ii>3;
    for(let k=0;k<6;k++){
     const turn=b+(k-2.5)*1.052;
     const dir=[sin(turn),between(-.59,1.338),cos(turn)];
     const h=between(.491,.969)*(j<6?.784:1);
     const phase=r()<(late?.641:.302)?between(.071,.87):-1;
     leaf(tree,toe,dir,h,h*between(.834,1.293),between(-1.071,1.068),k%2?hue:pick(gold),k%3,phase,.058)
    }
    for(let k=0;k<3;k++){
     const b0=b+2.1*k;
     leaf(tree,toe,[cos(b0),between(-1,.39),sin(b0)],.254,.213,between(-.87,.95),pick(gold),3,k===2?.317:-1,0)
    }
   }
  }
 }
 // Thin ivy follows the arches then terminates in pairs of pendant leaves.
 function vine(b,fol,points,density,size,ageBias=0){
  const curve=new T.CatmullRomCurve3(points.map(p=>V(...p)));
  const n=max(4,Math.ceil(curve.getLength()*density)),p=curve.getPoints(n).map(q=>q.toArray());
  pipe(b,p,.054*size,pick([0x50402c,0x494924,0x46381f]),4,bark);
  for(let i=1;i<p.length;i++){
   const dir=unit(sub(p[i],p[i-1]));
   const side=i%2?1:-1,L=size*between(.65,1.223);
   const axis=unit([side*(-dir[1]+.27),side*dir[0]-.74,between(.13,.66)]);
   const wait=ageBias&&r()<ageBias?between(.025,.852):-1;
   leaf(fol,p[i],axis,L,L*between(.701,1.181),between(-.868,.872),pick(ivy),4,wait);
   if(i%3===0)leaf(fol,p[i],[-axis[0],-1,.17],.782*L,.693*L,.511,pick(ivy),5,between(.038,.712))
  }
 }
 function pendant(b,fol,p,h,d,late){
  const phase=r()*TAU;
  const points=Array.from({length:6},(_,i)=>[p[0]+.186*d*sin(phase+1.7*i)*i,p[1]-.2*h*i,p[2]+.294*d*sin(phase+2.18*i)*i]);
  vine(b,fol,points,2.146/d,d,late)
 }
 for(let j=-6;j<=11;j++){
  if(j===0||j===4||j===6)continue;
  const p=wall(j,ledge+.124,R+.177);
  if(j<4||j>9){
   vine(hall,tendrils,[p,wall(j+.43,ledge+.08,R+.231),wall(j+.91,ledge-.052,R+.176)],6.3,.337,.41);
   for(let k=0;k<3;k++)pendant(hall,tendrils,wall(j+k*.284,ledge+.17,R+.279),between(.597,3.056),between(.168,.347),.45);
   if(!(j%2))vine(hall,tendrils,[p,dome(j,.137,.047),dome(j+.34,.248,.092),dome(j+.119,.376,.082)],5.8,.413,.66)
  }
  if(j%3===0)vine(hall,tendrils,[wall(j,base),wall(j-.117,.62,R+.233),wall(j+.031,ledge-.183,R+.112)],5.5,.361,.28)
 }
 for(let i=0;i<16;i++){
  const x=pin[0]-between(.091,9.687);
  pendant(span,west,[x,pin[1]+.16,pin[2]+1.604],between(.349,2.622),between(.192,.39),.621)
 }
 for(let i=0;i<5;i++){
  const x=-6.36+2.489*i;
  vine(hall,tendrils,[[x,-.637,-2.231],[x+.74,-.718,-2.17],[x+1.886,-.569,-2.27],[x+2.41,-.141,-2.313]],10,.24,.36);
  for(let j=0;j<5;j++){
   const q=[x+between(.11,2.4),-.716,-2.12];
   pendant(hall,tendrils,q,between(.589,1.087),between(.114,.259),.611)
  }
 }
 // A camellia blooms unevenly over its chipped rim. Several heads have
 // dropped their outer petals. The cut stems and sealed tray stay in place.
 function corolla(p,scale,opening,light){
  const col=light?[0xd2baa0,0xcfb6a4,0xdbc6aa]:[0xb75647,0x984337,0xc26f57,0xb8684c];
  const axis=unit([between(-.62,.48),between(.144,.68),.742]);
  const across=unit(cross(up,axis)),along=cross(axis,across);
  const offset=(a,r,k)=>add(add(add(p,across,scale*r*cos(a)),along,scale*r*sin(a)),axis,k*scale);
  for(let j=0;j<13;j++){
   if(j<4&&r()<.37)continue;
   const a=j*2.39996,l=opening*between(.773,1.14)*(j<6?1:.61),lift=.396+(j<6?0:.17);
   const q=pick(col),A=offset(a-.792,l*.617,lift*.57),B=offset(a+.763,l*.612,lift*.57);
   const D=offset(a-.467,l,lift),E=offset(a+.43,l,lift),H=offset(a,l*1.11,lift*.868);
   face(ward,p,A,B,null,q,petal);
   face(ward,A,D,E,B,q,petal);face(ward,D,H,E,null,q,petal)
  }
  for(let j=0;j<9;j++)rod(ward,p,offset(j*2.3999,.209,between(.52,.71)),scale*.051,gilt,4,petal,scale*.086,false)
 }
 for(let i=0;i<9;i++){
  const a=i*2.3996,X=1.186+.117*cos(a),d=.113*sin(a)-.167;
  const top=[X+.24*cos(a),between(-.141,.289),d+.178*sin(a)],start=[X,-.404,d];
  const knee=add(mid(start,top),[.096*cos(a),.023,-.022]);
  pipe(ward,[start,knee,top],[.009,.005,.003],0x496337,5,bark);
  for(let j=0;j<7;j++){
   const u=j*2.414+a;
   leaf(pots,mid(start,knee,.197+j*.202),[cos(u),.248+.416*r(),sin(u)],between(.098,.16),.105,.677*sin(u),pick(ivy),5)
  }
  if(i<4)corolla(top,between(.063,.093),between(.7,1),i===2);
  else rod(ward,add(top,up,-.028),top,.02,i%2?clay:green,6,petal,.009,true)
 }
 for(let j=0;j<7;j++){
  const x=-.177+.058*j,b=[x,-.238,-.061],p=[x+.019*sin(3.48*j),-.187+.081*r(),-.074];
  rod(ward,b,p,.0038,0x779243,5,petal,.002);
  for(let s of [-1,1])leaf(pots,p,[s,.327+r(),.078],.053,.06,.418*s,0x92bd53,7)
 }
 vine(ward,pots,[[-1.058,-1.921,-.318],[-.895,-.981,-.127],[-.939,-.629,.037],[-.822,-.303,.124],[-.89,.35,.044],[-.884,.678,.268]],11.7,.189,.38);
 vine(ward,pots,[[-.926,.672,.278],[-.593,.674,.267],[-.414,.537,.156],[-.425,.205,.193]],10.2,.15,.47);
 for(let j=0;j<7;j++){
  const side=j>3?1:-1;
  pendant(ward,pots,[cabinetX+side*between(.763,1.112),.757,.279],between(.227,.864),between(.084,.152),.46)
 }
 vine(ward,pots,[[.912,-1.763,-.679],[.965,-.975,-.128],[.815,-.755,.071],[.605,-.776,.082],[.291,-.681,.167]],9,.146,.331);
 for(let i=0;i<75;i++){
  const p=[between(-6.321,4.317),floor+.009,between(-2.233,-1.467)];
  if(abs(p[0])<1.746)continue;
  for(let k=0;k<8;k++){
   const a=k*2.394+i;
   leaf(tendrils,p,[cos(a),between(.16,1.914),sin(a)],between(.192,.947),between(.169,.632),a,pick(ivy),k%3?6:5,r()<.24?.461:-1,0)
  }
 }
 const bedStart=pots.p.length;
 for(let i=0;i<14;i++){
  const p=[between(-1.162,1.434),floor+.925,between(-.344,.437)];
  for(let j=0;j<7;j++){
   const n=i+2.4*j;
   leaf(pots,p,[cos(n),between(.13,1.218),sin(n)],between(.147,.618),.268,between(-.68,.68),pick(ivy),6,j%2?.264:-1)
  }
 }
 const bedEnd=pots.p.length;
 // Stone rubble, detached glazing bars and fans blown into the empty bed.
 for(let i=0;i<95;i++){
  const x=between(-13.28,2.517),z=between(-6.714,-2.87);
  const w=between(.052,.386),d=between(.059,.274);
  box(hall,x,floor+.021,z,w,w*.64,d,pick([dark,stone,dirt,oak]),rock,r()-.58)
 }
 for(let j=0;j<11;j++){
  const a=[between(-4.531,2.98),floor+.108,between(-6.38,-3.697)];
  beam(hall,a,add(a,[between(-2.193,1.82),between(-.071,.437),.73]),.077,.11,j%2?green:iron)
 }
 for(let j=0;j<760;j++){
  const a=r()*TAU,near=j<260;
  const p=near?[between(-5.88,4.074),floor+.036,between(-1.46,2.73)]:[between(-17.491,8.38),floor+.036,between(-13.28,1.933)];
  if(p[0]>1.46&&p[2]>.794)p[2]=.794-(p[2]-.794)*.223;
  if(near&&abs(p[0])<1.24&&p[2]<.537)p[1]=floor+.938;
  const dir=[cos(a),.022+r()*.122,sin(a)],w=between(.073,.216);
  leaf(tendrils,p,dir,w,w,0,pick(gold),3,-1,0)
 }
 for(let j=0;j<57;j++){
  const x=between(-8.224,1.648),alt=between(4.21,10.835);
  const a=r()*TAU,sz=between(.093,.18);
  leaf(air,[x,alt,between(-10.81,-4.76)],[cos(a),-.925,sin(a)],sz,sz,.169,pick(gold),3,r())
 }
 face(patch,[-38,floor+.022,4.7],[23,floor+.022,4.7],[23,floor+.022,-32],[-38,floor+.022,-32],0x6a6c62,rock);
 // Under the dome. Deep objects darken the glass from behind. Leave the
 // central gate ajar and the space above it open to the broken roof.
 const inside=base-.022,centre=[C,inside,Z];
 for(let i=0;i<30;i++){
  face(hall,centre,wall(i,inside,R-.139),wall(i+1,inside,R-.139),null,0x555041,rock);
  if(i>11&&i<26)continue;
  const a=(i+.5)*step,u=[sin(a),0,cos(a)];
  const rim=(k,h)=>wall(k,h,R-1.1);
  if(i===1||i===2||i===3)continue;
  beam(hall,rim(i,inside+.286),rim(i+1,inside+.286),.61,.54,0x6c6252,rock,u);
  beam(hall,rim(i,inside+.571),rim(i+1,inside+.571),.093,.648,stone,rock,u);
  for(let m=0;m<5;m++){
   const toe=rim(i+.231*m,inside+.603);
   const size=between(.56,1.21);
   for(let j=0;j<9;j++){
    const dir=[cos(j*2.378),between(.12,1.73),sin(j*2.378)];
    leaf(tendrils,toe,dir,size*between(.57,1.249),size*.694,a+j,pick(ivy),j%3===1?5:6,j>=6?.193:-1,0)
   }
  }
 }
 const trunkFoot=trunk[0];
 for(let j=0;j<15;j++){
  const p=(u,h)=>add(trunkFoot,[1.669*sin(u*TAU/15),h,1.669*cos(u*TAU/15)]);
  beam(hall,p(j,.28),p(j+1,.28),.392,.247,dark,rock,up);
  beam(hall,p(j,.471),p(j+1,.471),.411,.071,stone,rock,up);
  for(let k=0;k<4;k++){
   const a=(j+.25*k)*TAU/15;
   leaf(tendrils,p(j,.424),[cos(a),between(.128,1.729),sin(a)],between(.26,.95),.465,j,pick(ivy),6,k===3?.49:-1)
  }
 }
 // Slatted potting benches, one overturned on the west side.
 for(const i of [-2,-1,4]){
  const a=i*step,ex=[cos(a),0,-sin(a)],ez=[sin(a),0,cos(a)],o=wall(i,inside,R-1.881);
  const q=(x,y,z)=>add(add(add(o,ex,x),up,i===-1?z+.402:y),ez,i===-1?y:z);
  for(const x of [-.782,.782])for(const z of [-.266,.266])
   rod(hall,q(x,0,z),q(x,.881,z),.042,deep,5);
  for(let j=0;j<5;j++){
   if(i===-1&&j===3)continue;
   const z=-.367+j*.179;
   beam(hall,q(-.95,.921,z),q(.95,.921,z),.178,.058,j%2?oak:0x73523b,bark,up)
  }
  if(i===-1)continue;
  for(let j=0;j<5;j++){
   const u=-.617+j*.287,h=between(.121,.351);
   rod(hall,q(u,.947,0),q(u,.947+h,0),.103,j%3?clay:dark,7,rock,.141,true);
   rod(hall,q(u,.928+h,0),q(u,.976+h,0),.156,copper,7,metal,.151,true)
  }
 }
 // A torn lead seam folds in two places. Remaining triangular glass teeth
 // sit on the displaced member, above the tree's leading branch.
 for(const i of [0,1,2]){
  const j=standing(i+1),a=dome(i,seam[j]),b=dome(i+1,seam[j]);
  const t=mid(a,b,.861),drop=add(t,[.186,-.942-i*.186,.856]);
  const tip=add(drop,[-.227,-.638,.157]);
  beam(hall,a,drop,.074,.084,green);
  beam(hall,drop,tip,.086,.065,iron);
  if(i<2){
   const q=add(a,[.061,-.734,.46]);
   glass(panes,q,tip,drop,a,1);
   rod(hall,tip,add(tip,[.12,-1.372,.069]),.023,rust,5)
  }
  line(hall,[b,add(b,[.412,-.62,.138]),add(b,[.229,-1.022,.286]),add(b,[-.137,-1.342,.288])],.022,deep,8,5)
 }
 // Broken baskets hang by three chains. Each hook runs up to a real rib.
 for(let j of [-3,-1,2]){
  const o=wall(j,ledge-.122,R-.404),q=add(o,up,-(j===2?1.46:1.07));
  rod(hall,wall(j,ledge-.041),o,.034,iron,5);
  rod(hall,o,add(q,up,.366),.012,deep,5);
  for(let k=0;k<3;k++){
   const a=TAU*k/3;rod(hall,add(q,up,.366),add(q,[cos(a),0,sin(a)],.292),.012,steel,4)
  }
  rod(hall,add(q,up,-.327),q,.197,clay,11,rock,.312,true);
  rod(hall,q,add(q,up,.04),.321,iron,11,metal,.319,true);
  for(let k=0;k<11;k++){
   const a=k*2.39;
   leaf(tendrils,q,[cos(a),between(.051,.626),sin(a)],between(.284,.569),.272,a,pick(ivy),6,k>6?.42:-1)
  }
  for(let k of [-1,1])pendant(hall,tendrils,add(q,[.215*k,0,.172]),between(.652,1.174),.171,.39)
 }
 // Ferns and runners recolonise the fallen roof, and an old creeper
 // spreads over the west end of the ridge as the season changes.
 for(let j=0;j<66;j++){
  const x=pin[0]-between(.166,9.413),a=between(.26,1.481);
  const p=[x,pin[1]+.129+1.097*sin(a),pin[2]+1.426*cos(a)];
  for(let k=0;k<9;k++){
   const u=k*2.394+j;
   leaf(west,p,[sin(u),between(-.086,1.162),cos(u)],between(.21,.92),.527,u,pick(ivy),k%2?6:4,between(.325,.89),0)
  }
 }
 for(let j=0;j<15;j++){
  const i=-5+j*.399;
  const a=dome(i,.17,.065),b=dome(i+.345,.342,.083),c=dome(i+.58,.448,.036);
  vine(hall,tendrils,[a,b,c],3.678,.294,.775);
  for(let k=0;k<6;k++){
   const p=dome(i+k*.114,.218+sin(j*2.18+k*.413)*.128,.079);
   leaf(tendrils,p,[sin(k*3.14+.68),1,cos(k)],between(.326,.853),.393,j+k,pick(ivy),4,between(.271,.878))
  }
 }
 // Closer, smaller details on the cast cabinet. Copper conduit, a bent
 // toe bracket, chains on the locking ring and an old longitudinal crack.
 for(const x of [-.632,.69]){
  line(ward,[[x,-1.634,-.447],[x*1.281,-1.367,-.22],[x*1.28,-1.066,-.18],[x,-.87,-.191]],.019,copper,15,6,bronze);
  beam(ward,[x,-1.132,-.384],[x,-.946,-.069],.037,.028,green)
 }
 for(let j=0;j<21;j++){
  const a=j/20;
  ellipse(ward,.291+.157*a,-.042-.251*sin(a*PI)+.019*a,.086,.007+.004*(j%2),.014,.0023,brass,8,3,bronze)
 }
 for(const x of [.426,.475,.737,.79])for(const y of [-.602,.436])screw(x,y,-.061,.013);
 line(ward,[[1.104,-.453,.091],[1.156,-.528,.083],[1.116,-.612,.065],[1.175,-.68,.061],[1.143,-.793,.045]],.0035,0x392922,12,4);
 for(let j=0;j<16;j++){
  const x=between(.868,1.437);
  const u=between(-.091,.191);
  face(ward,[x,-.888,u],[x+.036,-.886,u+.033],[x+.057,-.878,u],[x+.026,-.883,u-.028],pick([brass,clay,red]),petal)
 }
 // A volunteer ginkgo sprouts behind the camellia. It grows even if
 // the player left the pressed leaf untouched. Keep the brass latch free.
 const rootlet=[1.211,-.397,-.224];
 const sapling=[rootlet,[1.249,-.162,-.255],[1.354,.074,-.236],[1.323,.208,-.199],[1.459,.416,-.169],[1.389,.64,-.128],[1.44,.794,-.119]];
 pipe(ward,sapling,[.016,.014,.012,.011,.009,.007,.004],0x665239,6,9);
 for(let j=1;j<sapling.length;j++){
  for(let s of [-1,1]){
   const tip=add(sapling[j],[s*between(.081,.233),between(.027,.199),between(-.116,.112)]);
   rod(ward,sapling[j],tip,.007,0x5b5232,5,9,.002);
   for(let m=0;m<5;m++){
    const a=m*2.394+j;
    leaf(pots,tip,[sin(a),between(-.652,.961),cos(a)],between(.072,.136),.115,.521*cos(a),m>2?pick(gold):0x98a138,3,2)
   }
  }
 }
 // The zinc gutter has split. A few old rain chains are still pinned
 // into it, catching water above the chipped camellia pot.
 for(let s of [-1,1]){
  const x=cabinetX+s*1.046,n=s===1?12:6;
  for(let j=0;j<n;j++){
   const d=j%2?.0091:.0231;
   ellipse(ward,x,.614-j*.064,.268,d,.039,.0044,j%4===0?copper:brass,9,4,bronze)
  }
  rod(ward,[x,.664,.268],[x,.718,.268],.056,roof,10,metal,.049,true)
 }

 // Pack the indexed geometry only once. A convex glass shell has one far
 // and one near intersection. Emit those triangles back to front within
 // each layer, with opaque and cut-out surfaces already in the depth test.
 const stationTilt=.077;
 function tiltParts(b){
  function turn(a){
   for(let i=0;i<a.length;i+=3){
    if(b===pots&&i>=bedStart&&i<bedEnd)continue;
    const x=a[i],y=a[i+1];
    a[i]=x*cos(stationTilt)-y*sin(stationTilt);a[i+1]=x*sin(stationTilt)+y*cos(stationTilt)
   }
  }
  turn(b.p);turn(b.n);if(b.foliage)turn(b.sway)
 }
 for(const b of [ward,sample,cover,pots])tiltParts(b);
 function sortPanes(b){
  const q=[];
  for(let i=0;i<b.index.length;i+=3){
   const a=b.index[i],c=b.index[i+1],d=b.index[i+2];
   const p=[0,1,2].map(j=>(b.p[3*a+j]+b.p[3*c+j]+b.p[3*d+j])/3);
   q.push({depth:hypot(p[0]+.47,p[1]+.35,p[2]-9.139),a,c,d})
  }
  b.index.length=0;
  q.sort((a,b)=>b.depth-a.depth);
  for(const {a,c,d} of q)b.index.push(a,c,d)
 }
 for(const b of [panes,porchGlass])sortPanes(b);
 function geometry(b){
  const g=new T.BufferGeometry();
  function attr(key,data,size){g.setAttribute(key,new T.Float32BufferAttribute(data,size))}
  attr('position',b.p,3);attr('normal',b.n,3);attr('tint',b.tint,4);attr('mark',b.mark,4);
  if(b.foliage)attr('twig',b.sway,3);
  g.setIndex(b.index);
  if(b.foliage||b===span||b===porchGlass){
   g.computeBoundingSphere();g.boundingSphere.radius+=b===air?16:5
  }
  b.p=b.n=b.tint=b.mark=b.index=b.sway=null;
  return g
 }
 // Four parallel depth surveys, from the open sky down to the courtyard.
 // The station needs a finer texel scale than the dome. Bake both once,
 // without another renderer pass or a scene-wide light.
 function shelter(parts,size,ox,oz,width){
  const rgba=new Uint8Array(size*size*4),scale=size/width;
  const axes=[[-.62,.47],[.79,.16],[.16,-.44],[.07,.094]];
  for(const b of parts){
   const u=new Float32Array(b.p.length/3),v=new Float32Array(u.length);
   for(let channel=0;channel<4;channel++){
    const [dx,dz]=axes[channel],{p,index}=b;
    for(let i=0;i<u.length;i++){
     u[i]=(p[3*i]-dx*p[3*i+1]-ox)*scale-.5;v[i]=(p[3*i+2]-dz*p[3*i+1]-oz)*scale-.5
    }
    for(let k=0;k<index.length;k+=3){
     const a=index[k],c=index[k+1],d=index[k+2];
     const x=u[a],z=v[a],x1=u[c]-x,z1=v[c]-z,x2=u[d]-x,z2=v[d]-z;
     const area=x1*z2-x2*z1;
     if(abs(area)<.009)continue;
     const l=max(0,Math.ceil(min(x,u[c],u[d]))),e=min(size-1,Math.floor(max(x,u[c],u[d])));
     const m=max(0,Math.ceil(min(z,v[c],v[d]))),t=min(size-1,Math.floor(max(z,v[c],v[d])));
     const h=p[a*3+1],s1=p[c*3+1]-h,s2=p[d*3+1]-h;
     for(let j=m;j<=t;j++)for(let i=l;i<=e;i++){
      const f=((i-x)*z2-(j-z)*x2)/area,g=((j-z)*x1-(i-x)*z1)/area;
      if(f<0||g<0||f+g>1)continue;
      const q=(j*size+i)*4+channel;
      rgba[q]=max(rgba[q],min(255,Math.round((h+4+s1*f+s2*g)*scale*.5)))
     }
    }
   }
  }
  const tex=new T.DataTexture(rgba,size,size);
  tex.magFilter=tex.minFilter=T.LinearFilter;tex.needsUpdate=true;return tex
 }
 const season={value:new T.Vector4()},breeze={value:new T.Vector4()};
 const uniform={...waveHit,season,breeze,layAtlas,layState,printed:{value:printed},botany:{value:botany},
  gardenShadow:{value:shelter([hall,ward],640,-27,-29,40)},
  sillShadow:{value:shelter([ward],384,-3,-3,6)}};
 const transform=`
  attribute vec4 tint,mark;
  uniform vec4 season,breeze;
  varying vec4 colour,piece;
  varying vec3 p,wp,nn;
  #ifdef BOTANY
   attribute vec3 twig;
  #endif
  void main(){
   p=position;nn=normal;colour=tint;piece=mark;
   #ifdef BOTANY
    float t=breeze.x,w=breeze.y;
    float a=mark.w*6.283;
    vec3 origin=p-twig;
    #ifdef FLYING
     float f=fract(mark.z+t*(.052+.087*mark.w));
     float turn=f*19.+a;
     mat2 spin=mat2(cos(turn),sin(turn),-sin(turn),cos(turn));
     vec3 q=twig; q.xy=spin*q.xy;q.xz=spin*q.xz;
     p=origin+q;
     p.y=mix(origin.y,-3.1,f)+.172*sin(5.9*f+a);
     p.x+=1.813*f+1.272*w*sin(f*9.7+a);
     p.z+=3.48*f+.83*cos(f*13.6-a);
     nn.xy=spin*nn.xy;nn.xz=spin*nn.xz;
    #else
     float gain=mark.z>1.5?1.:smoothstep(mark.z-.156,mark.z+.168,season.x);
     if(tint.w<3.5)gain*=.92+.18*season.x;
     p=origin+twig*gain;
     float push=sin(1.48*t+origin.z*.762+origin.y*.237)+.336*sin(3.712*t+a+2.26*origin.x);
     float sway=w*mark.y*mark.y*(.83+.2*sin(2.47*t+a))*gain;
     float clump=smoothstep(1.9,9.,origin.y);
     float local=clamp(length(twig)*.19,.005,.14);
     if(tint.w>6.5)local*=.16;
     if(origin.y< -2.667)local=0.;
     p.x+=clump*w*.12*push+local*push*sway;
     p.z+=.57*local*sway*sin(2.81*t+a);
     p.y+=local*sway*(.37*sin(a+t*3.7)-.15*w);
     nn.x+=.22*sway*push;
    #endif
   #endif
   #ifdef CASE
    #ifdef BOTANY
     bool sprout=mark.z>1.5;
    #else
     bool sprout=tint.w>8.5;
    #endif
    if(sprout){
     vec3 anchor=vec3(1.23794,-.30267,-.224);
     p=mix(anchor,p,.011+.989*smoothstep(.074,.929,season.x));
    }
   #endif
   #ifdef WEST
    float c=cos(season.y),s=sin(season.y);
    mat2 m=mat2(c,s,-s,c);
    vec2 q=vec2(-14.62,2.518);
    if(mark.z>10.){
     float reach=(mark.z-10.)*2.437;
     float side=sign(p.z+8.422);
     vec2 pivot=vec2(q.y,-8.422+1.449*side);
     // The granite plinth ends at the hinge. Beyond it the shafts
     // settle on the lower pavement at the radius of their bottom collar.
     float lean=clamp((season.w-reach*s)/((season.w-1.408)*c),0.,1.);
     float slide=side*sqrt(max(0.,1.-lean*lean));
     mat2 hinge=mat2(lean,-slide,slide,lean);
     p.yz=pivot+hinge*(p.yz-pivot);
     nn.yz=hinge*nn.yz;
    }
    p.xy=q+m*(p.xy-q);nn.xy=m*nn.xy;
   #endif
   vec4 point=modelMatrix*vec4(p,1.);wp=point.xyz;
   gl_Position=projectionMatrix*viewMatrix*point;
  }
 `;
 const shared=environmentCode+`
  uniform mat4 modelMatrix;
  uniform vec4 season,breeze,layState;
  uniform sampler2D layAtlas,gardenShadow,sillShadow;
  varying vec4 colour,piece;
  varying vec3 p,wp,nn;
  vec3 localEye(){
   return (vec4(cameraPosition-modelMatrix[3].xyz,0.)*modelMatrix).xyz;
  }
  vec4 survey(sampler2D image,vec3 q,vec2 offset,float width,float height,float bias){
   vec2 st=(q.xz-offset)/width;
   vec4 h;
   h.x=texture2D(image,st-q.y*vec2(-.62,.47)/width).x;
   h.y=texture2D(image,st-q.y*vec2(.79,.16)/width).y;
   h.z=texture2D(image,st-q.y*vec2(.16,-.44)/width).z;
   h.w=texture2D(image,st-q.y*vec2(.07,.094)/width).w;
   return smoothstep(vec4(bias),vec4(3.5*bias),h*height-(q.y+4.));
  }
  vec4 shadowAt(vec3 p){
   #ifdef CASE
    return survey(sillShadow,p,vec2(-3.),6.,7.96875,.046);
   #else
    return survey(gardenShadow,p,vec2(-27.,-29.),40.,31.875,.128);
   #endif
  }
  vec3 lightwell(vec3 p){
   vec3 delta=p-vec3(-.024,.281,-.03);
   vec3 amber=vec3(1.,.599,.236);
   float tint=season.z;
   float cone=exp(-dot(delta*vec3(1.,.74,1.),delta*vec3(1.,.74,1.))*2.67);
   vec3 wax=mix(amber*.376,vec3(.83,.893,.528)*1.247,tint)*cone;
   vec3 d=p-vec3(-.507,-.681,.04);
   wax+=amber*exp(-dot(d,d)*14.)*.248;
   return wax*(.192+.949*night);
  }
  float chill(){
   return breeze.z;
  }
  vec3 skyReflection(vec3 ray,float blur){
   float a=atan(ray.x,-ray.z);
   vec2 st=vec2(.482+.29*sin(a+.561),layState.z+.062+abs(ray.y)*.67);
   st=clamp(st,.016,.984);
   vec3 atlas=texture2D(layAtlas,vec2(st.x,(.009+.982*st.y+layState.y)*.5),blur).rgb;
   vec3 wash=mix(vec3(.104,.147,.157),vec3(.268,.329,.366),smoothstep(.12,.55,ray.y));
   return (.47*wash+.73*atlas*layState.w)*(.62+.38*smoothstep(-.3,.08,ray.y))*(1.-.276*downpour);
  }
  vec3 veil(vec3 col){
   float d=length(wp-cameraPosition);
   float flow=wn(vec2(wp.x*.117+windClock*.052,wp.y*.291+wp.z*.127));
   float bank=(1.-smoothstep(-2.,3.36,wp.y-1.439*flow))*smoothstep(7.,23.,d);
   float squallMix=.20*surge+.19*rime+.19*shelterFront.x+.265*squall.y;
   float haze=.007+.0021*d+.000142*d*d+.137*bank+.061*flow*smoothstep(11.,31.,d);
   haze+=squallMix*(.24+.76*smoothstep(9.,23.,d));
   haze+=.128*swarm+.27*pall.y+.21*pall.z+.113*cinder;
   vec3 air=mix(vec3(.315,.399,.469),vec3(.099,.138,.156),rain);
   air=mix(air,vec3(.276,.139,.063),.88*cinder);
   air=mix(air,vec3(.191,.139,.073),.78*pall.z);
   air=mix(air,vec3(.479,.517,.534),max(squall.y,rime)*.605);
   air=noct(air*(.765+.441*flow));
   return mix(col,air,clamp(haze,.0,.919))+.11*arc*vec3(.63,.826,1.);
  }
  vec3 atmosphere(vec3 col){
   vec3 grey=col*(1.-.26*rain-.23*downpour*rain-.203*surge)*vec3(1.-.093*rain,1.,1.+.117*rain);
   grey*=mix(vec3(1.),vec3(1.19,.86,.579),dayTint.x);
   grey*=mix(vec3(1.),vec3(1.21,.677,.333),cinder);
   return noct(grey);
  }
 `;
 const ironPaint=shared+`
  uniform sampler2D printed;
  void main(){
   vec3 n=normalize(nn)*(gl_FrontFacing?1.:-1.);
   vec3 eye=normalize(localEye()-p);
   vec4 shade=shadowAt(p+n*.019);
   float k=floor(colour.w+.5);
   vec3 paint=colour.rgb;
   vec2 scuff=vec2(p.x+.498*p.z,p.y+.346*p.z);
   #ifdef CASE
    scuff*=2.866;
   #endif
   float trail=wn(scuff*vec2(14.7,1.82)),dust=wn(scuff*65.4);
   float pits=.32*trail+.327*dust+.351*wn(scuff*6.2);
   float worn=.37*wn(scuff*2.72)+.29*pits+.34*trail;
   float moss=.52*wn(scuff*1.31)+.17*dust+.31*trail;
   float rough=.847;
   #ifndef CASE
    float roadEdge=smoothstep(-5.54,-2.32,p.z);
    float gate=1.-smoothstep(1.94,2.863,abs(p.x+8.1));
    paint*=1.-.224*gate*(1.-roadEdge)*(1.-smoothstep(-1.24,1.192,p.y));
   #endif
   if(k==0.||k==2.){
    float oxide=smoothstep(.58,.756,worn+.062*season.x)*smoothstep(.318,.782,pits);
    vec3 scab=vec3(.163,.064,.029)*(.298+1.074*pits);
    paint=mix(paint,scab,k==2.?.31*oxide:oxide);
    paint*=.59+.933*pits;
    float scale=smoothstep(.718,.815,moss+.071*pits);
    paint=mix(paint,vec3(.139,.214,.148),.409*scale);
    rough=(k==2.?.254:.413)+.391*oxide;
   }else if(k==1.){
    float cracks=1.-smoothstep(.012,.038,abs(wn(scuff*4.17)-.38));
    float lichen=smoothstep(.548,.847,moss+.043*season.x);
    paint*=.552+1.047*pits-.257*cracks*trail;
    paint=mix(paint,vec3(.054,.073,.032)*(.57+1.127*pits),.829*lichen);
    paint*=1.-.299*smoothstep(.483,.768,worn);
   }else if(k==3.){
    float bark=wn(vec2(scuff.x*38.+2.46*wn(scuff*1.27),p.y*3.341));
    paint*=.288+.764*bark+.433*pits;
    paint=mix(paint,vec3(.116,.133,.076),.418*smoothstep(.61,.82,moss));
   }else if(k==4.){
    paint=texture2D(printed,piece.xy).rgb;
    paint*=.739+.41*pits;rough=.562;
   }else if(k==6.)rough=.416;
   else if(k==7.)paint*=.781+.411*pits;
   else if(k==8.)paint*=.542+.556*piece.y+.257*dust;
   else if(k==10.){
    rough=.147;
    paint*=.451+.776*trail+.417*dust;
   }
   float openSky=1.-dot(shade,vec4(.201,.162,.151,.228));
   vec3 side=normalize(vec3(-.62,1.,.47));
   float angle=max(0.,dot(n,side));
   float occlude=(.771+.223*n.y+.099*n.z)*openSky;
   float sun=angle*(1.-.893*shade.x);
   float sub=1.-smoothstep(-.075,.412,wp.y-breeze.w);
   paint*=1.-.512*sub;
   float snow=smoothstep(.487,.89,n.y+.205*pits)*chill()*(.154+.846*openSky);
   paint=mix(paint,vec3(.642,.697,.716)*(.754+.627*trail),snow);
   vec3 shaded=paint*(vec3(.752,.885,.961)*occlude+vec3(.551,.514,.416)*sun);
   float rims=pow(clamp(1.-abs(dot(eye,n)),0.,1.),2.8);
   vec3 shine=vec3(.746,.811,.84)*pow(max(0.,dot(n,normalize(side+eye))),mix(84.,14.,rough));
   float surface=.079+.476*rain+.231*downpour;
   shaded+=shine*(1.-.982*rough)*(.22+.524*surface)*(.27+.73*sun);
   if(k==0.||k==2.||k==6.){
    float fleck=pow(clamp(dot(n,normalize(vec3(.337,.566,.861))),0.,1.),6.);
    shaded+=vec3(.173,.223,.247)*openSky*surface*(1.-rough)*(.127+1.42*rims+.64*fleck);
   }
   shaded*=.633+.367*smoothstep(-1.184,.364,wp.y);
   vec3 col=atmosphere(shaded);
   col+=night*(paint+.056)*(.244*sun+.047*openSky)*vec3(.365,.536,.76);
   #ifdef CASE
    float glasshouse=1.-smoothstep(.017,.223,abs(p.z));
    col+=lightwell(p)*(.076+1.107*paint)*(.453+.547*glasshouse);
    col+=vec3(.321,.199,.118)*night*paint*(.233+.296*max(n.z,0.));
    float letter=1.-smoothstep(.663,.792,abs(p.x));
    if(k==4.&&p.y>.561)col+=paint*vec3(.49,.439,.315)*letter*(.402+.598*night);
    if(k==7.&&abs(p.x)<.17&&abs(p.y)<.17&&p.z>.001){
     col+=paint*vec3(.886,.761,.432)*(.618+.286*night);
    }
   #endif
   if(k==5.){
    if(piece.z>.5)col=mix(col*.19,vec3(.947,1.008,.651)*(.62+.417*night),season.z);
    else col=mix(vec3(1.28,.546,.132),vec3(.64,.712,.352),season.z);
   }
   gl_FragColor=vec4(veil(col),1.);
  }
 `;
 const leaves=shared+`
  uniform sampler2D botany;
  void main(){
   float k=floor(colour.w+.5);
   vec2 uv=(vec2(mod(k,4.),1.-floor(k*.25))+piece.xy)*vec2(.25,.5);
   vec4 blade=texture2D(botany,uv);
   if(blade.a<.336)discard;
   vec3 n=normalize(nn);
   float amber=1.-step(3.5,k);
   vec3 albedo=colour.rgb*mix(vec3(.664),blade.rgb,.821);
   float direct=abs(dot(n,normalize(vec3(-.53,.79,.371))));
   float filterSun=.582+.413*piece.y+.255*direct;
   float flicker=wn(p.xz*.864+p.yy*.418);
   float crown=.193+.372*smoothstep(2.2,9.51,p.y)+.514*flicker;
   float amberAge=smoothstep(.27,.738,flicker*.46+piece.w*.31+.173*season.x+.25*smoothstep(2.8,9.,p.y));
   albedo*=mix(vec3(1.),mix(vec3(.467,.732,.681),vec3(1.22,1.076,.79),amberAge),amber);
   float light=filterSun*mix(.68+.387*flicker,crown,amber);
   vec3 leaves=albedo*(.212+light*(.881+.26*rain));
   float gleam=pow(abs(dot(n,normalize(vec3(.34,.573,.877)))),14.);
   leaves+=vec3(.047,.064,.068)*gleam*rain*(.24+piece.y);
   float cold=chill()*smoothstep(.73,1.421,abs(n.y)*.47+piece.y*.58+.33*flicker);
   leaves=mix(leaves,vec3(.427,.523,.614)*(.46+.46*light),cold);
   vec3 col=atmosphere(leaves);
   col+=night*vec3(.338,.481,.718)*(.36*leaves+.028*amber)*light;
   #ifdef CASE
    col+=lightwell(p)*(.018+.883*albedo);
    col+=night*leaves*vec3(.32,.217,.142);
   #endif
   #ifdef FLYING
    if(wp.y<max(breeze.w,-1.033))discard;
   #endif
   gl_FragColor=vec4(veil(col),1.);
  }
 `;
 // The glass reflects the same lower half of the scene atlas as the
 // background. The layers blend over the depth-tested iron and leaves.
 const glazing=shared+`
  void main(){
   vec2 uv=piece.xy;float id=piece.w;
   float nearGlass=step(1.5,colour.w);
   vec3 eye=normalize(localEye()-p);
   vec3 n=normalize(nn)*(gl_FrontFacing?1.:-1.);
   float fresnel=pow(clamp(1.-abs(dot(n,eye)),0.,1.),2.89);
   vec2 a=uv*vec2(1.5,1.8)+id*73.;
   float scum=wn(a*2.379);
   float grit=wn(a*62.);
   float stain=wn(a*vec2(22.,1.808))*.672+.328*grit;
   float streak=wn(a*vec2(106.,4.48)+vec2(0.,breeze.x*.62));
   vec2 v=abs(uv-.5);
   float seam=max(v.x,v.y);
   float edge=smoothstep(.373,.531,seam+.069*(scum-.44));
   float haze=smoothstep(.512,.781,.44*stain+.32*scum+.24*grit+.135*edge);
   vec3 ray=reflect(-eye,n);
   ray.x+=(stain-.5)*.079;
   ray.y+=(scum-.5)*.104+.023*streak;
   vec3 glass=skyReflection(ray,.774);
   // Glints alternate with gaps where the fanlight has lost a pane.
   float skyGlow=smoothstep(.1,.85,ray.y)*(.483+.517*id);
   glass+=vec3(.114,.149,.152)*skyGlow*(.344+.642*grit);
   float clear=.233+.371*id+.37*fresnel+.121*stain;
   vec3 tint=colour.rgb*(.316+.309*stain);
   glass=mix(tint,glass,.59+.324*fresnel);
   float water=rain*smoothstep(.65,.898,streak*.64+stain*.36);
   glass+=vec3(.087,.108,.114)*(haze+.98*edge+.62*water);
   float cold=smoothstep(.547,.881,.36*stain+.257*edge+.345*scum+.148*grit+.336*chill())*chill();
   glass=mix(glass,vec3(.456,.542,.579)*(.562+.672*grit),.881*cold);
   float opacity=clear+.238*haze+.209*edge+.118*water+.536*cold;
   if(piece.z>.5){
    float tooth=abs(uv.x-id-(id-.391)*uv.y+.012*wn(uv*23.));
    glass+=vec3(.147,.168,.188)*(1.-smoothstep(.003,.012,tooth));
   }
   if(nearGlass>.5){
    opacity=.044+.129*haze+.127*edge+.224*cold;
    vec2 q=uv*vec2(16.,21.);
    vec2 cell=floor(q);float t=wh(cell);
    vec2 u=fract(q)-vec2(.21+.561*t,.27+.362*wh(cell+3.));
    u.y*=.789;
    float bead=(1.-smoothstep(.031,.142*t+.046,length(u)))*smoothstep(.47,.86,wh(cell-5.241));
    // Drops accelerate, drag a narrowing wet seam, then gather on the sill.
    vec2 lane=vec2(floor(q.x*.775),0.);
    float w=wh(lane+.17);
    float f=fract(.161*breeze.x*(.389+.89*w)+wh(lane+1.91));
    float v0=1.094-f*f*1.213;
    vec2 rel=vec2((fract(q.x*.775)-.193-.617*w)*1.29+.052*sin(uv.y*35.+w*7.),(uv.y-v0)*21.);
    float head=length(rel*vec2(1.,.782));
    float bead2=(1.-smoothstep(.081,.144,head))*smoothstep(.32,.76,w);
    float runlet=(1.-smoothstep(.016,.039,abs(rel.x)))*smoothstep(0.,.187,rel.y)*(1.-smoothstep(.21,5.83,rel.y));
    vec2 shine=rel-vec2(-.034,-.047);
    opacity+=rain*(.39*bead+.577*bead2+.244*runlet);
    glass+=rain*(bead*.34+.28*bead2+exp(-dot(shine,shine)*443.)*bead2*1.16+.228*runlet);
    glass+=lightwell(p)*.288;
   }
   vec3 lit=atmosphere(glass)+night*(.052+.13*fresnel)*vec3(.279,.434,.619);
   gl_FragColor=vec4(veil(lit),min(.93,opacity));
  }
 `;
 // Analytic mirror of the common ellipsoid, iron ribs and station. The
 // broken reflections follow the actual eye. No second camera or render
 // target is involved, and nothing is projected over the flood surface.
 const puddles=shared+`
  vec3 reflectionAt(vec3 q){
   vec3 sky=skyReflection(q,2.8);
   vec3 pole=vec3(-8.164,2.942,-15.381);
   vec3 scale=vec3(9.342,6.944,9.342);
   vec3 o=(p-pole)/scale,v=q/scale;
   float a=dot(v,v),b=dot(o,v),d=b*b-a*(dot(o,o)-1.);
   float depth=(-b-sqrt(max(d,0.)))/a;
   vec3 h=o+depth*v;
   float nearT=999.;
   if(d>0.&&depth>0.&&h.y>0.){
    float u=atan(h.x,h.z);
    float arc=asin(clamp(h.y,0.,1.));
    float rib=abs(sin(15.*u)*sin(18.49*arc));
    float hole=smoothstep(.21,.76,u)*(1.-smoothstep(1.51,2.24,u));
    vec3 c=mix(vec3(.025,.047,.04),sky*.664,smoothstep(.041,.316,rib));
    sky=mix(c,sky,hole);nearT=depth;
   }
   float low=dot(v.xz,v.xz),front=dot(o.xz,v.xz);
   float disc=front*front-low*(dot(o.xz,o.xz)-1.);
   float wallT=(-front-sqrt(max(.0,disc)))/max(.00001,low);
   vec3 wall=o+wallT*v;
   if(disc>0.&&wallT>0.&&wallT<nearT&&wall.y<.03){
    float u=atan(wall.x,wall.z),bar=abs(sin(u*30.));
    sky*=vec3(.4,.54,.526)*(.44+.47*smoothstep(.023,.47,bar));
    nearT=wallT;
   }
   float spray=length(cross(p-vec3(-2.31,7.74,-9.47),q))/4.81;
   float leaves=1.-smoothstep(.62,1.23,spray);
   sky=mix(sky,vec3(.266,.176,.051)*(.27+.76*wn(q.xy*32.)),.62*leaves);
   float slot=-p.z/min(-.001,q.z);
   vec3 cabinet=p+slot*q;
   if(slot>0.&&slot<nearT&&max(abs(cabinet.x),abs(cabinet.y))<.982){
    sky*=vec3(.174,.237,.256);
    sky+=lightwell(cabinet)*.329;
   }
   return sky;
  }
  void main(){
   vec2 g=p.xz;
   float broad=wn(.47*g),moss=wn(g*1.486),fine=wn(g*42.);
   float wetness=.49*broad+.33*moss+.18*fine;
   vec2 tiles=g*vec2(1.143,1.811);
   tiles.x+=.5*mod(floor(tiles.y),2.);
   vec2 joint=abs(fract(tiles)-.5);
   float seam=smoothstep(.455,.49,max(joint.x,joint.y));
   float shade=.92-.433*exp(-dot(g,g)*.312)-.367*exp(-abs(g.y+2.23)*1.67);
   shade-=.217*exp(-abs(length(g-vec2(-8.164,-15.381))-9.342)*.823);
   vec3 road=vec3(.129,.137,.128)*(.369+.271*wh(floor(tiles))+.52*fine+.32*broad);
   road*=1.-.67*seam;
   road=mix(road,vec3(.047,.067,.027),.61*smoothstep(.58,.841,moss)*seam);
   road=mix(road,vec3(.61,.664,.713)*(.812+.24*fine),chill()*(.38+.61*wetness));
   float pond=smoothstep(.398,.594,wetness-.19*seam)*rain;
   vec3 ray=reflect(normalize(p-localEye()),vec3(0.,1.,0.));
   vec2 drops=g*vec2(4.17,3.81);
   float t=fract(.943*breeze.x+wh(floor(drops)));
   float radial=length(fract(drops)-.5);
   float ring=sin(49.*radial-t*17.)*(1.-smoothstep(.012,.136,abs(radial-.38*t)))*(1.-t);
   ray.y+=.046*rain*(wn(g*vec2(8.2,56.2))-.5+ring);
   ray.x+=.016*(moss-.46)+.024*(fine-.5);
   vec3 mirror=reflectionAt(normalize(ray));
   road=mix(road*shade,mirror,.73*pond+.13*rain);
   vec3 col=atmosphere(road)+lightwell(p)*.34;
   float distance=length(g-vec2(-4.,-8.));
   float fade=smoothstep(12.,23.,distance)+smoothstep(2.6,4.68,g.y);
   gl_FragColor=vec4(veil(col),1.-min(1.,fade));
  }
 `;
 function mesh(b,shader,flags={},glassOrder=0){
  const clear=glassOrder!==0,material=new T.ShaderMaterial({
   vertexShader:transform,fragmentShader:shader,uniforms:uniform,defines:flags,
   side:T.DoubleSide,transparent:clear,forceSinglePass:true,depthWrite:!clear||b===patch
  });
  const obj=new T.Mesh(geometry(b),material);obj.name=b.name;
  obj.renderOrder=glassOrder;root.add(obj);return obj
 }
 mesh(hall,ironPaint);
 mesh(span,ironPaint,{WEST:1});
 mesh(ward,ironPaint,{CASE:1});
 const bookmark=mesh(sample,ironPaint,{CASE:1});
 mesh(patch,puddles,{},-8);
 mesh(panes,glazing,{},-7);
 mesh(porchGlass,glazing,{WEST:1},-6);
 mesh(cover,glazing,{CASE:1},-5);
 mesh(tree,leaves,{BOTANY:1});
 mesh(tendrils,leaves,{BOTANY:1});
 mesh(west,leaves,{BOTANY:1,WEST:1});
 mesh(pots,leaves,{BOTANY:1,CASE:1});
 const drift=mesh(air,leaves,{BOTANY:1,FLYING:1});
 // A few drops leave the eaves ahead of the walls. Their diameter
 // follows the lens. Each chain fills slowly, then releases a single bead.
 const rainChain=(()=>{
  const q=[],start=[];
  function fall(x,y,z,len){
   q.push(x*cos(stationTilt)-y*sin(stationTilt),x*sin(stationTilt)+y*cos(stationTilt),z);
   start.push(len,r(),r())
  }
  for(let s of [-1,1]){
   const x=cabinetX+s*1.046;
   for(let j=0;j<11;j++)fall(x,.62,.274,s>0?1.054:1.682);
   for(let j=0;j<6;j++)fall(cabinetX+s*(.613+r()*.389),.628,.264,s>0?1.117:1.846)
  }
  for(let j=0;j<19;j++)fall(-1.018,-1.168,-.039,.791);
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(q,3));
  g.setAttribute('drop',new T.Float32BufferAttribute(start,3));
  g.computeBoundingSphere();g.boundingSphere.radius+=2;
  const mat=new T.ShaderMaterial({uniforms:{...uniform,surfacePx},blending:T.AdditiveBlending,transparent:true,depthWrite:false,
   vertexShader:`
    uniform vec4 breeze,season;uniform float night,downpour;
    uniform vec2 surfacePx;attribute vec3 drop;
    varying vec3 sparkle;
    void main(){
     float t=fract(breeze.x*(.46+.556*drop.z)+drop.y);
     float u=smoothstep(.36,.998,t),fall=u*u;
     vec3 p=position;
     p.y-=fall*drop.x;
     p.x-=.059*fall*breeze.y*(.43+drop.z);
     vec4 q=modelViewMatrix*vec4(p,1.);
     gl_Position=projectionMatrix*q;
     float pixel=surfacePx.y*.5*projectionMatrix[1][1]/max(1.,-q.z);
     gl_PointSize=clamp(pixel*(.016+.013*drop.z),1.,14.);
     float alpha=smoothstep(.06,.34,t)*(1.-smoothstep(.74,.98,t));
     sparkle=vec3(.409,.498,.524)*alpha*(.21+.46*downpour)*(.99-.69*night);
    }`,
   fragmentShader:`
    varying vec3 sparkle;
    void main(){
     vec2 p=gl_PointCoord-.5;
     float a=1.-smoothstep(.179,.464,length(p*vec2(2.146,1.)));
     gl_FragColor=vec4(sparkle,a);
    }`
  });
  const o=new T.Points(g,mat);o.name='gutter drops';o.renderOrder=-2;root.add(o);return o
 })();
 const lamp=new T.SpriteMaterial({map:glowMap,color:0xffc679,depthWrite:false,blending:T.AdditiveBlending});
 const halo=new T.Sprite(lamp);halo.name='nursery glow';halo.renderOrder=-3;root.add(halo);
 const spot=V(),pressed=V(...clasp),basePoint=V(-.501,-.681,.046),lightPoint=V(-.022,.305,.081);
 const phase=(d,a,b)=>T.MathUtils.smoothstep(d,a,b);
 updates.push((t,done,sea)=>{
  const day=layAge.day,calm=steady.checked;
  const growth=.216*phase(day,1,9)+.291*phase(day,7,27)+.24*phase(day,21,59)+.253*phase(day,51,100);
  const fall=.013*phase(day,1,12)+.062*phase(day,14,38)+(day>=39?.241+.087*phase(day,39,91):0);
  const snow=max((1-wet)*.621,horizon.rime.value,squall.value.z*.894,squall.value.w)*(1-horizon.cinder.value);
  season.value.set(growth,fall,+done,pin[1]-floor-.17);
  breeze.value.set(calm?0:t,calm?0:.294+.715*gustForce(),snow,sea);
  drift.visible=!calm&&horizon.cinder.value<.27&&snow<.9;
  rainChain.visible=!calm&&wet>.29&&horizon.cinder.value<.26;
  bookmark.visible=!done;
  halo.position.copy(done?lightPoint:basePoint);
  halo.scale.setScalar(done?1.275:.49);
  lamp.color.setHex(done?0xd9ed9a:0xff9f46);
  lamp.opacity=(done?.354:.287)*(.437+.563*skyNight());
  root.localToWorld(spot.copy(halo.position));
  porchLight.set(spot.x,spot.y,spot.z,done?.214:.079);
  reflection.set(spot.x,spot.y,spot.z,done?.516:-.176);
  root.localToWorld(focus.point.copy(pressed))
 })
}
