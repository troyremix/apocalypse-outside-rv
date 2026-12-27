// 北港 · 外海风场   T-04 / 长夜值班
// Build once, on arrival. Only the pendant buoy uses the pick-point axes.
// The rest of the coast uses the harbour datum and the same wave coordinates
// as the coach windows. All moving parts have a local mechanical pivot.
function outerWind({root,focus,prises,updates,r,hull,reflection,ride}){
 const {sin,cos,abs,min,max,hypot}=Math,step=T.MathUtils.smoothstep;
 const {x:X,y:Y,z:Z}=root.position;
 const coast=group(root,0,-Y,hypot(X,Z),-root.rotation.y);
 coast.name='Outer wind farm';
 const cream=0xdcd9cc,salt=0xb6b6a8,chalk=0xe7e3d5,umber=0x674637,iron=0x454e50,
       zinc=0x89918b,lead=0x263437,black=0x172023,red=0xc54b34,oxide=0x90422b,
       ochre=0xda902f,gold=0xf4b649,bronze=0xc88746,teal=0x3c6769,slate=0x45616d,
       paint=0xf17131,glass=0x26383d,reed=0x3c4440;
 const sides=[-1,1],up=[0,1,0],side=[1,0,0],face=[0,0,1];
 const add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
 const mix=(a,b,k)=>[lerp(a[0],b[0],k),lerp(a[1],b[1],k),lerp(a[2],b[2],k)];
 const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
 const unit=p=>{const d=hypot(...p)||1;return p.map(x=>x/d)};
 const pick=list=>list[Math.floor(r()*list.length)];
 const polar=(a,d,y=0)=>[sin(a)*d,y,cos(a)*d];
 const colors=new Map(),signals=[];
 // A small sheet of local type. Each plaque has a real back, bezel or rim.
 function labels(){
  return canvasMap(1024,1024,(c,w,h)=>{
   function sign(y,bg,fg,head,foot,font='Arial'){
    c.fillStyle=bg;c.fillRect(0,y,w,256);
    c.strokeStyle=fg;c.lineWidth=5;c.strokeRect(13,y+13,w-26,230);
    c.fillStyle=fg;c.textAlign='center';
    c.font='bold 147px '+font+',sans-serif';c.fillText(head,512,y+154,928);
    c.font='bold 49px "Microsoft YaHei",sans-serif';c.fillText(foot,512,y+216,937);
    for(let j=0;j<286;j++){
     c.fillStyle=pick(['#5c35185d','#dac1955e','#160f0d94','#70311d6e']);
     c.fillRect(r()*w,y+r()*256,1+11*r()**2,1+26*r()**6)
    }
   }
   sign(0,'#cc943e','#252f31','T – 04','北 港　/　N O R T H　B A N K');
   sign(256,'#dddfcb','#243a3b','北　港','检  修    /    S E R V I C E','"Microsoft YaHei"');
   sign(512,'#305156','#e8dec4','北 港 升 压 站','OFFSHORE　/　 6 6　k V','"Microsoft YaHei"');
   c.fillStyle='#b7bcaa';c.fillRect(0,768,w,256);
   c.fillStyle='#27393d';c.textAlign='center';c.font='bold 214px Arial';
   c.save();c.scale(3.46,1);c.fillText('04',148,962);c.restore();
   c.fillRect(77,986,870,11);
   for(let j=0;j<412;j++){
    c.fillStyle=pick(['#6b392694','#cdb2968a','#18424271','#abb1a6a2']);
    c.fillRect(w*r(),768+232*r(),2+25*r()**3,1+21*r()**4)
   }
  })
 }
 const U={...horizon,rain:climate,time:tm,gale,squall,downpour,dayTint,
  sea:{value:-.4},wear:{value:0},sheet:{value:labels()},fold:{value:new T.Matrix4()},
  pilot:{value:0},rescue:{value:0},redLamp:{value:0},motion:{value:1},
  buoyLens:{value:V()},towerLens:{value:V()},pierLens:{value:V()},
  outerDeck:{value:V()},outerPier:{value:V()},watchLamp:{value:V()},
  contact:{value:Array.from({length:8},()=>new T.Vector4())},
  hinge:{value:V()},hub:{value:V()},tips:{value:[V(),V(),V()]},resolution:surfacePx};
 const skin=finish();
 // Direct indexed batches. An articulation, including all of its fittings,
 // needs one draw. Temporary frames are used for oblique local sections.
 function shop(g,name){
  const p=[],colorsAt=[],feature=[],idx=[];
  let mat=new T.Matrix4();
  const v=V(),axis=V(),quat=new T.Quaternion(),scale=V(1,1,1);
  function frame(x,y,z,yaw,tilt,roll,fn){
   const saved=mat;
   quat.setFromEuler(new T.Euler(tilt,yaw,roll,'YXZ'));
   mat=mat.clone().multiply(new T.Matrix4().compose(axis.set(x,y,z),quat,scale));
   fn();mat=saved
  }
  function vertex(a,c,k=0,u=0,w=0){
   if(!colors.has(c))colors.set(c,new T.Color(c).toArray());
   v.fromArray(a).applyMatrix4(mat);
   p.push(v.x,v.y,v.z);colorsAt.push(...colors.get(c));feature.push(k,u,w);
   return p.length/3-1
  }
  function quad(a,b,c,d,col,k=0,row=0){
   const t=.9975-row*.25,s=t-.245;
   const i=vertex(a,col,k,.002,s);
   vertex(b,col,k,.998,s);vertex(c,col,k,.998,t);vertex(d,col,k,.002,t);
   idx.push(i,i+1,i+2,i,i+2,i+3)
  }
  function slab(x,y,z,w,h,d,col,k=0){
   const a=x-w*.5,b=x+w*.5,l=y-h*.5,u=y+h*.5,f=z+d*.5,j=z-d*.5;
   quad([a,l,f],[b,l,f],[b,u,f],[a,u,f],col,k);
   quad([b,l,j],[a,l,j],[a,u,j],[b,u,j],col,k);
   quad([a,l,j],[a,l,f],[a,u,f],[a,u,j],col,k);
   quad([b,l,f],[b,l,j],[b,u,j],[b,u,f],col,k);
   quad([a,u,f],[b,u,f],[b,u,j],[a,u,j],col,k);
   quad([a,l,j],[b,l,j],[b,l,f],[a,l,f],col,k)
  }
  function sign(x,y,z,w,h,row){
   quad([x-w*.5,y-h*.5,z],[x+w*.5,y-h*.5,z],[x+w*.5,y+h*.5,z],[x-w*.5,y+h*.5,z],cream,2,row)
  }
  function wrap(rows,row){
   let a,b;
   for(let i=0;i<rows[0].length;i++){
    const u=.003+.994*i/(rows[0].length-1);
    const l=vertex(rows[0][i],cream,2,u,.7525-.25*row);
    const h=vertex(rows[1][i],cream,2,u,.9975-.25*row);
    if(i)idx.push(a,l,h,a,h,b);
    a=l;b=h
   }
  }
  function stitch(a,b){
   for(let i=0;i<a.length;i++){
    const j=(i+1)%a.length;idx.push(a[i],a[j],b[j],a[i],b[j],b[i])
   }
  }
  function lid(ring){
   for(let i=2;i<ring.length;i++)idx.push(ring[0],ring[i-1],ring[i])
  }
  // Closed section lofts for blades, towers and crumpled nacelle panels.
  // Split vertices at hard colour boundaries, not at every station.
  function loft(rows,col,k=0,caps=false){
   let last;
   for(let j=0;j<rows.length;j++){
    const v=rows[j].map((a,i)=>vertex(a,col,k,j/(rows.length-1),i/rows[j].length));
    if(last)stitch(last,v);
    last=v;
    if(caps&&(j===0||j===rows.length-1))lid(rows[j].map(a=>vertex(a,col,k)))
   }
  }
  function bar(a,b,w,col,n=6,t=w,caps=false,k=0){
   const y=unit(add(b,a,-1)),x=unit(cross(y,abs(y[2])>.9?up:face)),z=cross(x,y);
   const row=(p,b)=>Array.from({length:n},(_,j)=>add(add(p,x,b*sin(j*tau/n)),z,b*cos(j*tau/n)));
   loft([row(a,w),row(b,t)],col,k,caps)
  }
  function drum(x,y,z,r,h,c,n=20,t=r,k=0){
   bar([x,y-h*.5,z],[x,y+h*.5,z],r,c,n,t,true,k)
  }
  function tube(pts,r,c,n=6,k=0,closed=false){
   let last;
   const rows=pts.map((p,i)=>{
    const d=unit(add(pts[i+1]||p,pts[i-1]||p,-1));
    const a=unit(cross(d,last||(abs(d[2])<.94?face:up))),b=cross(a,d);last=b;
    return Array.from({length:n},(_,j)=>add(add(p,a,r*sin(j*tau/n)),b,r*cos(j*tau/n)))
   });
   if(closed)rows.push(rows[0]);
   loft(rows,c,k)
  }
  function rail(y,R,a,b,w,c,n=32,x=0,z=0){
   const closed=b-a>=tau-.001;
   tube(Array.from({length:n+(closed?0:1)},(_,i)=>add([x,y,z],polar(lerp(a,b,i/n),R))),w,c,5,0,closed)
  }
  function lamp(x,y,z,r,k,extent){
   const a=V(x,y,z).applyMatrix4(mat);
   drum(x,y,z,r,r*1.84,k===4?red:glass,12,r,k);
   signals.push({g,a,k,extent})
  }
  function done(){
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
   geo.setAttribute('color',new T.Float32BufferAttribute(colorsAt,3));
   geo.setAttribute('finish',new T.Float32BufferAttribute(feature,3));
   geo.setIndex(idx);geo.computeVertexNormals();geo.computeBoundingSphere();
   const obj=new T.Mesh(geo,skin);obj.name=name;g.add(obj);return obj
  }
  return {frame,quad,slab,sign,wrap,loft,bar,drum,tube,rail,lamp,done}
 }

 // A tapered, twisted blade. The circular pitch bearing blends into an
 // asymmetric foil. At a break the two skins stop at different lengths,
 // exposing the hollow cell, twin shear webs and loose glass fibres.
 function rotor(b,detail,cut){
  const {frame,drum,bar,loft,quad}=b;
  const n=detail?28:12;
  function revolve(profile,c,k=0){
   loft(profile.map(([z,r])=>Array.from({length:n},(_,i)=>[r*sin(i*tau/n),r*cos(i*tau/n),z])),c,k)
  }
  revolve([[-.77,.528],[-.51,.616],[-.231,.693],[.028,.726],[.27,.689],[.472,.592],[.601,.452],[.72,.166],[.737,.018]],cream,1);
  revolve([[-.485,.623],[-.407,.651]],iron);
  revolve([[.179,.719],[.242,.708]],red);
  if(detail){
   revolve([[.671,.293],[.722,.171],[.747,.012]],salt);
   bar([0,0,.729],[0,0,.772],.118,lead,20,.082,true);
   for(let i=0;i<12;i++){
    const a=i*tau/12;
    bar([.511*sin(a),.511*cos(a),.515],[.511*sin(a),.511*cos(a),.544],.016,iron,5,.013,true)
   }
  }
  for(let k=0;k<3;k++)frame(0,0,0,0,0,k*tau/3,()=>{
   const length=cut[k],whole=length>=10.7;
   drum(0,.664,0,.395,.229,iron,n,.357);
   drum(0,.756,0,.365,.078,zinc,n);
   if(detail)for(let j=0;j<16;j++){
    const [x,,z]=polar(j*tau/16,.358);
    drum(x,.809,z,.024,.078,lead,6)
   }
   const sample=(y,a,f=1)=>{
    const t=step(y,1.02,2.85),s=step(y,2.78,11.32),e=(y-.7)/10.12;
    const c=lerp(.624,1.382-1.347*e+.552*e*(1-e),t);
    const q=(1-cos(a))*.5;
    const x=lerp(c*(q-.5),c*(q-.35),t)*f+.046*e-.318*e*e;
    const thick=(.297*Math.sqrt(q)-.126*q-.352*q*q+.284*q*q*q-.101*q**4);
    const z=lerp(.312*sin(a),c*(.21*q*(1-q)+Math.sign(sin(a))*thick*(1.441-.877*s)),t)*f;
    const angle=.72-.59*step(y,1.6,10.92);
    return [x*cos(angle)-z*sin(angle),y,x*sin(angle)+z*cos(angle)+.448*e*e+.025*sin(e*8.2)]
   };
   if(detail){
    // Sample the actual twisted section centres in rotor coordinates.
    const station=y=>V(...mix(sample(y,-Q),sample(y,Q),.5)).applyAxisAngle(V(0,0,1),k*tau/3);
    wing.push(station(length));
    if(whole)for(let j=1;j<16;j++)spar.push(station(length-j*.574))
   }
   const end=Array.from({length:n},(_,i)=>length+(whole?0:.228*sin(tau*i/n)+.207*(r()-.5)+.352*(r()-.5)));
   const row=(j,f=1)=>end.map((e,i)=>sample(j<0?e:j,tau*i/n,f));
   const levels=(detail?[.784,.967,1.21,1.47,1.916,2.433,2.85,3.43,4.06,5.08,6.2,7.22,8.019,8.53,9.07,9.72,10.42]:[.78,1.38,2.82,4.67,6.84,8.76,9.71]).filter(y=>y<length-(whole?.07:.526));
   for(let j=0;j<levels.length;j++){
    const y=levels[j],q=levels[j+1]??-1;
    const c=whole&&(y>=9.7||y>=8.53&&y<9.069)?red:!whole&&y>=6.191&&y<7.217?oxide:y===.967?zinc:cream;
    loft([row(y),row(q)],c,1)
   }
   if(whole){
    loft([row(-1),end.map((_,i)=>sample(length+.046,tau*i/n,.046))],red);
    return
   }
   const lip=row(-1,.82);
   loft([row(-1),lip],0x96785b);
   loft([lip,row(length-.59,.81)],lead);
   if(!detail)return;
   for(const t of [1.012,1.731]){
    const a=length+.067+r()*.433;
    quad(sample(length-.58,t,.79),sample(length-.58,-t,.79),sample(a,-t,.78),sample(a+.119,t,.78),iron);
    bar(sample(length-.4,t,.74),sample(a,t,.78),.021,salt,6)
   }
   for(let j=0;j<n;j++){
    const a=tau*j/n,q=end[j],ext=.087+r()**3*(k===1?.872:.611),c=pick([zinc,cream,umber,salt,iron]);
    const A=sample(q-.074,a),B=sample(q,a+.115),C=sample(q+ext,a);
    C[0]+=(r()-.5)*.173;C[2]+=(r()-.5)*.25;
    quad(A,B,C,mix(C,B,.035),c);
    if(j%3===0)bar(A,C,.012,c,4,.004)
   }
   const a=sample(length-.42,.556);
   // A peeled strip of leading edge tape curls out of the laminate.
   const lipPath=[[0,0,0],[.045,.35,.074],[.036,.67,.144],[-.029,.834,.318],[-.102,.92,.425]];
   for(let j=1;j<lipPath.length;j++){
    const A=add(a,lipPath[j-1]),B=add(a,lipPath[j]);
    quad(A,B,add(B,side,.19-.033*j),add(A,side,.22-.033*j),salt)
   }
  })
 }
 const pivot=[1.078,5.525,-42.89],breakRadius=.693,bearing=.616;
 const base=group(coast,...pivot,bearing),joint=group(base,breakRadius,0,0),
       rocking=group(joint,-breakRadius,0,0),wheel=group(rocking,0,8.185,1.929);
 const foot=shop(base,'T-04 • boat landing'),top=shop(rocking,'T-04 • failed can'),
       blades=shop(wheel,'T-04 • rotor'),bay=shop(coast,'Switchyard and outer rows');
 const cut=[7.387,5.153,10.83],wing=[],spar=[];
 rotor(blades,true,cut);
 function tower(){
  const {drum,bar,slab,frame,tube,rail,sign,lamp}=foot;
  const h=-pivot[1];
  // Grouted transition piece, buffeting fenders and yellow boat landing.
  drum(0,h-.17,0,1.267,2.91,lead,42,1.093);
  drum(0,h+1.078,0,1.179,.306,umber,42,1.112);
  drum(0,h+2.312,0,1.116,2.481,ochre,42,.96);
  for(const [y,r,w,c] of [[.357,1.247,.127,zinc],[1.351,1.131,.173,black],[1.582,1.099,.046,salt],[2.75,1.06,.117,umber],[3.228,1.057,.137,iron]])drum(0,h+y,0,r,w,c,42);
  for(let i=0;i<26;i++){
   const a=i*tau/26;
   frame(0,h,0,a,0,0,()=>{
    slab(0,2.933,1.106,.082,.703,.204,oxide);
    bar([0,2.59,1.137],[0,3.29,1.594],.066,i%5?iron:umber);
    drum(0,3.588,.94,.039,.086,iron,6)
   })
  }
  const floor=h+3.435;
  drum(0,floor-.123,0,1.747,.19,iron,48,1.731);
  drum(0,floor,0,1.743,.082,ochre,48,1.743);
  drum(0,floor+.104,0,.971,.163,zinc,36,.862);
  for(let i=0;i<28;i++){
   if(i>=20&&i<23)continue;
   const a=i*tau/28;
   bar(polar(a,1.671,floor),polar(a,1.671,floor+.455),.023,ochre,6)
  }
  for(const y of [.205,.445])rail(floor+y,1.671,-1.133,4.286,.0255,y>.3?gold:ochre,55);
  // Safety cage on the outer face of the landing ladder.
  frame(0,h,0,-1.485,0,0,()=>{
   for(let j=0;j<5;j++)rail(1.212+j*.48,.292,-1.835,1.834,.021,ochre,12,0,1.838);
   for(let j=-2;j<=2;j++){
    const p=polar(j*.686,.283);
    bar([p[0],1.215,1.835+p[2]],[p[0],3.142,1.834+p[2]],.019,ochre)
   }
  });
  // Workboat bumpers flank the bottom rung. The ladder misses the
  // railing gap by less than one tread and hooks over the deck edge.
  frame(0,h,0,-1.485,0,0,()=>{
   for(const s of sides){
    const x=s*.465;
    drum(x,1.054,1.61,.106,4.51,black,16);
    drum(x,2.39,1.61,.111,1.392,ochre,16);
    for(const y of [-.19,.94,1.986,2.87]){
     drum(x,y,1.61,.124,.102,iron,16);
     bar([x,y,.756],[x,y,1.61],.069,iron,8)
    }
    const X=.201*s;
    tube([[X,-.64,1.836],[X,3.752,1.836],[X,3.927,1.775],[X,3.93,1.56],[X,3.49,1.525]],.035,ochre,7);
    for(let i=0;i<4;i++)bar([X,.163+.933*i,1.836],[x,.163+.933*i,1.61],.025,zinc)
   }
   for(let j=0;j<24;j++)bar([-.197,-.582+j*.171,1.836],[.197,-.582+j*.171,1.836],.022,zinc,6)
  });
  // Accommodate the oval access door inside a curved sill.
  frame(0,0,0,-.63,0,0,()=>{
   slab(0,floor+.6,.702,.704,1.218,.17,iron);
   slab(0,floor+.598,.806,.602,1.116,.066,teal);
   slab(0,floor+.864,.845,.323,.271,.032,glass,7);
   slab(0,floor+1.292,.845,.567,.045,.341,iron);
   slab(0,floor+1.258,.917,.353,.046,.092,bronze,7);
   for(const y of [.241,.895])slab(-.298,floor+y,.843,.118,.097,.065,zinc);
   slab(.177,floor+.551,.883,.147,.043,.043,zinc);
   slab(0,floor+1.606,.737,.945,.371,.118,lead);sign(0,floor+1.606,.801,.917,.312,0);
   for(const x of [-.251,.251])bar([x,floor+.039,.873],[x,floor+.039,1.144],.031,iron);
   slab(0,floor+.081,1.053,.593,.057,.219,zinc)
  });
  for(let j=0;j<2;j++){
   const a=-1.88+2.61*j,[x,,z]=polar(a,1.593);
   drum(x,floor+.47,z,.05,.89,iron,10);
   drum(x,floor+.921,z,.147,.123,black,12);
   lamp(x,floor+1.072,z,.105,5,2.76);
   drum(x,floor+1.19,z,.119,.048,iron,14)
  }
  // Starboard cable risers run under the inspection gallery.
  for(let j=0;j<3;j++){
   const a=.837+.192*j;
   tube([polar(a,1.512,h-1),polar(a,1.443,h+1.286),polar(a,1.31,h+2.23),polar(a,1.366,floor)],.067,j?black:teal,8);
   for(const y of [1.223,2.516])bar(polar(a,1.004,h+y),polar(a,y>2?1.346:1.453,h+y),.08,iron)
  }
 }

 // The split runs up one side of a welded can, leaving its opposite seam
 // working as a hinge. Once the panel opens the access ladder is exposed.
 const hingeAt=polar(.636,.661),peel=group(rocking,...hingeAt);
 function splitCollar(){
  const sleeve=shop(peel,'T-04 • hanging shell');
  const levels=[.453,.532,.649,.763,.868,.925,1.041,1.127,1.244,1.292,1.381,1.477];
  const lip=levels.map((y,i)=>-1.215+.117*sin(i*2.37)+.392*(r()-.5));
  for(let j=0;j<levels.length-1;j++){
   const c=(j===3||j===4||j===7||j===8)?red:salt;
   function row(i,u,loose,inset=0){
    const y=levels[i];
    const a=loose?lerp(lip[i],.636,u):lerp(.636,lip[i]+tau,u);
    const lift=loose?(1-u)**2*(.042+.037*sin(1.72*i)):0;
    const p=polar(a,.708-.0357*y+lift-inset,y+lift*.24);
    return loose?add(p,hingeAt,-1):p
   }
   for(const loose of [true,false]){
    const body=loose?sleeve:top,n=loose?15:34;
    for(let i=0;i<n;i++){
     const u=i/n,v=(i+1)/n;
     body.quad(row(j,u,loose),row(j,v,loose),row(j+1,v,loose),row(j+1,u,loose),c);
     body.quad(row(j,u,loose,.042),row(j,v,loose,.042),row(j+1,v,loose,.042),row(j+1,u,loose,.042),iron);
     if(!j||j===levels.length-2){
      const k=j?j+1:j;
      body.quad(row(k,u,loose),row(k,u,loose,.042),row(k,v,loose,.042),row(k,v,loose),oxide)
     }
    }
    const t=loose?0:1;
    body.quad(row(j,t,loose),row(j+1,t,loose),row(j+1,t,loose,.042),row(j,t,loose,.042),umber)
   }
  }
  sleeve.done();
  for(let i=0;i<4;i++){
   const z=-.184+i*.117;
   foot.bar([.571,-.286,z],[.682,.084,z],.052,oxide,6);
   top.bar([.659,-.015,z],[.569,.422,z],.057,iron,6)
  }
  // Folded steel on the leeward side is still continuous. The two
  // overlapping lips share a line, including at full deflection.
  const crease=i=>[breakRadius,0,-.294+i*.073];
  const seam=(i,t)=>polar(1.99-.105*i,t<0?.682:.701,t);
  for(let j=0;j<8;j++){
   const c=j%3===0?oxide:iron;
   foot.quad(seam(j,-.373),seam(j+1,-.373),crease(j+1),crease(j),c);
   top.quad(crease(j),crease(j+1),seam(j+1,.419),seam(j,.419),j%2?zinc:oxide)
  }
  // Exposed safety wire follows the surviving section of the ladder.
  top.tube([[.221,1.446,-.241],[.293,1.191,-.174],[.27,.574,-.182],[.139,.254,-.109],[.077,-.184,.201]],.023,ochre);
 }
 function fracture(){
  const N=64,rows=Array.from({length:N},(_,i)=>i*tau/N);
  const tear=rows.map(a=>.064*sin(6*a)+.116*sin(3*a)+.064*(r()-.5)+.108*(r()-.5));
  for(const s of sides){
   const b=s<0?foot:top;
   const {loft,drum,tube,slab,bar}=b;
   const ring=(y,r)=>rows.map(a=>polar(a,r,y));
   const edge=rows.map((a,j)=>{
    const d=1-sin(a);
    return polar(a,.691+(.093*sin(5*a+.3*s)+.067*(r()-.5))*d,tear[j]+s*(.011+.034*d))
   });
   const inner=edge.map(([x,y,z])=>[x*.944,y,z*.944]);
   loft([ring(s*.47,.686),ring(s*.22,.681),edge],salt);
   loft([edge,inner],oxide);
   loft([inner,ring(.32*s,.627),ring((s>0?.467:1.52)*s,.584)],iron);
   drum(0,1.517*s,0,.621,.033,black,32);
   for(const y of s>0?[.368,1.432]:[.368,.935,1.432])b.rail(y*s,.578,0,tau,.037,umber,24);
   for(let j=0;j<8;j++){
    const a=j*tau/8+.383;
    bar(polar(a,.593,s*1.47),polar(a,.603,s*.334),.032,lead);
    if(j%3===0)bar(polar(a,.588,s*.327),polar(a,.492,-s*.138),.027,oxide)
   }
   // The inner access ladder ends in a kink where the shell has buckled.
   for(const j of sides){
    const x=.178*j;
    tube([[x,s*1.51,-.273],[x,s*.372,-.273],[x+.019,s*.074,-.247],[x+j*.077,s*.027,-.183]],.028,ochre,6);
    for(const y of [1.331,.482])bar([x,s*y,-.547],[x,s*y,-.273],.022,iron)
   }
   for(let j=0;j<8;j++)bar([-.178,s*(.197+.161*j),-.273],[.178,s*(.197+.161*j),-.273],.021,salt,6);
   for(let i of [28,31,37,38,39,49,57,58,61,3,6]){
    const A=edge[i],B=edge[i+1],d=add(B,A,-1);
    const tip=add(add(A,up,s*(.105+.227*r())),polar(i*tau/N,.152+r()*.196));
    b.quad(A,B,add(tip,d,.14),tip,r()>.5?zinc:oxide)
   }
  }
  // Two loose conductors and a twisted cable loom remain between the sections.
  // First and last rings are fixed to their own sockets even after collapse.
  for(let j=0;j<4;j++){
   const x=-.426+j*.106,z=.154+.061*j;
   const path=[];
   for(let k=0;k<=18;k++){
    const t=k/18,w=sin(t*pi);
    path.push([x-w*(.411+.16*j),lerp(-.678,.839,t)-.576*w,z+w*(.32+.116*j)])
   }
   foot.tube(path,j===1?.043:.027,j===2?bronze:black,6,6)
  }
  for(const x of [-.451,-.266]){
   const z=.24;
   top.tube([[x,.711,z],[x,.039,z],[x-.219,-.17,z+.073],[x-.653,-.55,z+.134],[x-.765,-.81,z+.27]],.022,black,6)
  }
  const {drum,bar,slab,frame}=top;
  foot.drum(0,-1.19,0,.784,1.454,salt,42,.688);
  foot.drum(0,-.474,0,.722,.069,umber,36);
  splitCollar();
  drum(0,4.474,0,.658,6.033,cream,48,.438,11);
  for(const y of [.407,1.478,2.472,3.485,4.64,5.672,6.771,7.241]){
   const d=.711-.0357*y;
   drum(0,y,0,d+.008,.028,y<1?oxide:zinc,48,d+.008);
   if(y===1.478||y===5.672){
    drum(0,y+.053,0,d+.021,.048,salt,48);
    for(let i=0;i<26;i++){
     const [x,,z]=polar(i*tau/26,d+.013);
     drum(x,y+.093,z,.017,.039,iron,6)
    }
   }
  }
  // Apply the unit number across the curvature instead of a floating sign.
  const facets=13;
  top.wrap([3.653,4.515].map(y=>Array.from({length:facets},(_,i)=>polar(-1.487+i*.122,.715-.0357*y,y))),3);
  // External service run and slack in the broken cable tray.
  frame(0,0,0,-1.93,0,0,()=>{
   for(let s of sides)bar([s*.069,.486,.743],[s*.069,7.39,.482],.025,s>0?lead:iron);
   for(let j=0;j<12;j++){
    const y=.711+.564*j;
    slab(0,y,.78-y*.039,.251,.056,.096,zinc)
   }
  });
 }
 function nacelle(){
  const {frame,slab,loft,drum,bar,tube,lamp}=top;
  for(const [y,r,w,c] of [[7.458,.536,.173,iron],[7.601,.669,.126,salt],[7.698,.594,.104,lead]])drum(0,y,0,r,w,c,32);
  frame(0,8.185,0,0,0,0,()=>{
   const section=(z,s,y=0)=>[[-.693,-.536],[-.828,-.34],[-.828,.482],[-.64,.665],[.7,.665],[.823,.49],[.823,-.382],[.597,-.536]].map(([x,u])=>[x*s,y+u*s,z]);
   loft([section(-2.519,.804,.096),section(-2.351,.932,.046),section(-1.718,1),section(.411,1),section(.962,.885,.067)],salt,0,true);
   loft([section(-2.21,.963,.04),section(-1.928,.997,.027)],oxide);
   loft([section(.826,.934,.039),section(1.112,.82,.068)],iron,0,true);
   bar([0,.034,1.01],[0,0,1.572],.612,lead,26,.542,true);
   bar([0,.032,1.283],[0,.018,1.446],.66,zinc,26,.651,true);
   for(const a of sides){
    const x=.834*a;
    slab(x,.028,-.981,.033,.791,1.17,iron);
    for(let j=0;j<12;j++)slab(x+a*.027,-.307+.064*j,-.941,.051,.019,1.058,j%3?zinc:lead);
    slab(x,.051,.105,.034,.869,.877,cream);
    slab(x+a*.029,.041,.139,.046,.351,.608,red);
    for(let j=0;j<3;j++)slab(x+a*.028,.329,-.226+j*.254,.057,.103,.152,glass,3);
    for(let j=0;j<6;j++)slab(x*.936,.524,-2.32+.464*j,.062,.148,.038,iron)
   }
   slab(0,.68,-.567,1.23,.098,2.43,iron);
   // Missing top cover. Copper stator windings remain under bent rails.
   bar([0,.731,-1.666],[0,.731,.297],.316,lead,17,.316,true);
   for(let i=0;i<18;i++)bar([0,.73,-1.41+i*.063],[0,.73,-1.377+i*.063],.326,i%4?umber:bronze,17);
   frame(.409,.793,-.578,0,0,.676,()=>{
    slab(0,.135,0,.493,.071,1.67,salt);
    slab(0,.093,0,.453,.063,1.577,iron)
   });
   for(const a of sides){
    const x=a*.724;
    for(let j=0;j<6;j++){
     const z=.563-.55*j;
     bar([x,.527,z],[x,.923,z],.019,zinc);
     bar([x,.91,z],[x,.905,z-.55],.019,zinc)
    }
   }
   // Service derrick, wind vane, and the two obstruction lights.
   for(const x of [-.578,.578]){
    bar([x,.581,-2.236],[x,1.066,-2.236],.038,iron);
    drum(x,1.077,-2.236,.113,.074,lead,10);
    lamp(x,1.19,-2.236,.077,4,2.51)
   }
   bar([.28,.473,-1.86],[.28,1.539,-1.86],.023,iron);
   bar([.28,1.501,-2.317],[.28,1.501,-1.474],.023,iron);
   slab(.28,1.562,-2.201,.022,.188,.271,zinc);
   for(const p of [[-.627,.467,-2.11],[-.524,.54,-1.854],[-.624,.711,-1.75]])bar(p,[-1.218,1.18,-2.33],.024,iron);
   tube([[-.761,.012,-1.814],[-.801,-.291,-1.761],[-.657,-.779,-1.533],[-.41,-.902,-1.18],[-.333,-.73,-.488],[-.331,-.483,-.229]],.042,black);
   // Torn inspection hatch is still riveted to its short edge.
   frame(-.743,-.283,-1.456,-.37,.171,-.64,()=>{
    slab(-.193,-.108,0,.48,.041,.817,salt);
    for(const z of [-.286,.294])slab(-.197,-.137,z,.412,.063,.041,iron)
   })
  })
 }

 // Offshore switching platform. The two pipe racks, bolt-on rooms and
 // transformer plinth are tied into the four legs of the same jacket.
 const station=[-7.431,0,-26.08],platform=group(coast,...station,.114);
 const yard=shop(platform,'66 kV • switchyard');
 function stationHouse(){
  const {frame,slab,bar,drum,tube,sign,lamp,quad}=yard;
  const D=2.227;
  for(const a of sides){
   const x=a*2.61;
   for(const s of sides){
    const z=s*1.132;
    bar([x*1.147,-1.88,z*1.29],[x,D,z],.199,iron,12,.182,true);
    for(const y of [.42,1.687,1.846])drum(x+.047*(D-y)*a,y,z+.063*(D-y)*s,.224,.126,y>.53?oxide:ochre,14);
    bar([x,D-.14,z],[-x*.04,-.38,z*1.24],.09,oxide,8);
    bar([x*.019,D-.16,z],[x*1.069,-.266,z*1.21],.079,iron,8);
    bar([x,D-.169,z],[x*1.051,-.814,-z*1.27],.097,iron,8);
    bar([x,D-.813,z],[x+a*.44,D-.267,z*1.23],.079,zinc,6)
   }
   bar([0,D-.147,a*1.133],[0,-.823,a*1.283],.096,lead);
   slab(0,D-.213,a*1.218,6.417,.281,.176,oxide)
  }
  for(let j=0;j<9;j++)slab(-3.146+.784*j,D-.123,0,.128,.204,3.339,iron);
  slab(0,D,0,6.632,.125,3.481,iron);
  for(const s of sides)slab(0,D+.047,1.711*s,6.694,.176,.104,ochre);
  function fence(x,z,count,dx,dz){
   for(let i=0;i<=count;i++)bar([x+i*dx,D+.074,z+i*dz],[x+i*dx,D+.603,z+i*dz],.019,ochre);
   for(const y of [D+.332,D+.588])bar([x,y,z],[x+dx*count,y,z+dz*count],.023,ochre)
  }
  fence(-3.241,1.642,2,.469,0);
  fence(-1.589,1.642,10,.477,0);
  fence(3.228,1.622,7,0,-.449);
  fence(-3.238,1.622,7,0,-.449);
  // A landing ladder follows the deck past its bottom edge.
  for(const s of sides){
   const x=-1.924+s*.233;
   tube([[x,-.333,1.976],[x,D+.42,1.976],[x,D+.537,1.92],[x,D+.531,1.583],[x,D+.107,1.503]],.027,ochre);
   for(const y of [D-.419,D-.022])bar([x,y,1.262],[x,y,1.972],.038,iron)
  }
  for(let j=0;j<16;j++)bar([-2.156,-.294+j*.166,1.97],[-1.689,-.294+j*.166,1.97],.022,zinc);
  for(let j=0;j<4;j++){
   const x=-.551+j*.192;
   tube([[x,-1,1.53],[x,1.41,1.53],[x,1.693,1.754],[x,1.733,1.919],[x+.066,D+.174,1.919],[x+.066,D+.262,.842]],.057,j===2?oxide:black,7)
  }
  // Ruptured corrugated cladding beneath a smaller cantilevered watch room.
  slab(-1.09,D+.843,-.313,3.817,1.538,2.093,teal);
  for(let j=0;j<32;j++){
   const x=-2.944+.119*j;
   slab(x,D+.879,.753,.039,1.413,.059,j%6===0?slate:teal)
  }
  for(const s of sides)slab(-1.097,D+.889,.791+s*.016,3.817,.111,.062,zinc);
  for(let j=0;j<4;j++){
   const x=-2.769+1.118*j;
   slab(x,D+.867,.826,.075,1.648,.099,iron)
  }
  slab(-2.26,D+.776,.861,.628,1.397,.079,lead);
  slab(-2.237,D+.774,.911,.529,1.302,.033,zinc);
  slab(-2.244,D+1.108,.954,.342,.292,.024,glass,3);
  slab(-2.191,D+1.503,.959,.858,.061,.347,iron);
  slab(-2.191,D+1.47,1.002,.461,.042,.065,bronze,7);
  for(const s of sides){
   const x=-2.191+.35*s;
   bar([x,D+1.261,.783],[x,D+1.507,1.119],.022,zinc)
  }
  // Dangling supply leads and a faded life ring.
  frame(-2.743,D+.717,1.691,0,0,-.122,()=>{
   for(let i=0;i<4;i++){
    const path=(a,b)=>Array.from({length:9},(_,j)=>{
     const theta=lerp(a,b,j/8);return [.227*sin(theta),.227*cos(theta),0]
    });
    tube(path(i*Q,i*Q+.361),.051,salt,7);
    tube(path(i*Q+.363,(i+1)*Q),.05,paint,7);
    const a=i*Q+.378,b=(i+1)*Q;
    tube([[.268*sin(a),.268*cos(a),.004],[.302*sin((a+b)/2),.302*cos((a+b)/2)-.023,.019],[.268*sin(b),.268*cos(b),.004]],.009,reed,5)
   }
   bar([0,-.202,-.039],[0,.14,-.08],.024,iron)
  });
  for(let i=0;i<2;i++){
   const x=-2.956+i*.095;
   tube([[x,D+1.671,.894],[x-.061,D+1.351,1.06],[x+.058,D+.8,1.218],[x+.31,D+.521,1.228],[x+.561,D+.344,1.202],[x+.861,D+.201,1.317]],.019,i?umber:black,6,8)
  }
  slab(-2.077,D+.762,.989,.133,.032,.071,lead);
  slab(-.63,D+1.026,.884,2.139,.696,.105,iron);
  sign(-.63,D+1.026,.941,2.075,.631,2);
  slab(-1.092,D+1.66,-.226,4.041,.144,2.421,iron);
  slab(-.617,D+2.149,.03,2.697,.943,1.847,salt);
  for(let j=0;j<8;j++){
   const x=-1.733+.321*j;
   slab(x,D+2.265,.966,.304,.451,.06,lead);
   slab(x,D+2.268,1.004,.257,.39,.023,j===1||j===4?bronze:glass,j===1||j===4?7:3);
   if(j===2||j===6){
    const a=j===2?-.516:.316;
    frame(x,D+2.474,1.039,0,0,a,()=>slab(0,-.19,0,.047,.471,.043,zinc));
    quad([x-.106,D+2.433,1.019],[x-.022,D+2.334,1.033],[x+.063,D+2.166,1.03],[x-.067,D+2.244,1.024],slate)
   }
  }
  for(let i=0;i<4;i++){
   slab(.738,D+2.27,.649-i*.392,.052,.41,.324,glass,3)
  }
  slab(-.597,D+2.652,.064,3.061,.12,2.113,lead);
  slab(-.607,D+2.701,1.093,3.056,.137,.132,oxide);
  for(let j=0;j<6;j++)slab(-1.944+j*.523,D+2.503,1.047,.035,.223,.163,iron);
  // Oil-filled transformer, radiator fins and glazed ceramic bushings.
  slab(1.908,D+.228,-.31,1.847,.263,1.538,lead);
  slab(1.905,D+.855,-.266,1.519,1.069,1.316,zinc);
  for(let j=0;j<14;j++){
   const x=1.213+j*.106;
   slab(x,D+.867,.533,.048,.848,.398,j%3?iron:reed)
  }
  for(const y of [.385,1.273])bar([1.102,D+y,.58],[2.784,D+y,.58],.061,lead);
  slab(1.909,D+1.42,-.282,1.69,.096,1.52,iron);
  bar([1.248,D+1.725,-.947],[2.646,D+1.725,-.947],.19,teal,16,.19,true);
  for(let j=0;j<3;j++){
   const x=1.391+j*.519;
   drum(x,D+1.807,.013,.081,.828,umber,10,.052);
   for(let k=0;k<7;k++)drum(x,D+1.54+k*.083,.013,.128,.052,k%3?reed:teal,10,.091);
   const p=[x,D+2.237,.012],q=[1.317+j*.639,D+2.931,-1.076];
   tube([p,add(p,up,.164),mix(p,q,.385),q],.017,black);
   if(j!==2)tube([q,[.659,D+2.386+j*.131,-.828],[-.145,D+2.448,-.756]],.018,iron);
   else tube([q,[2.736,D+2.417,-.682],[2.488,D+2.018,-.43],[2.605,D+1.711,-.351]],.017,black)
  }
  for(const x of [1.063,2.877]){
   bar([x,D,-1.092],[x,D+3.015,-1.092],.057,iron,8);
   bar([x,D,-.319],[x,D+2.178,-1.092],.049,oxide,8)
  }
  bar([1.028,D+2.892,-1.092],[2.889,D+2.892,-1.092],.077,lead,8);
  // Lattice antenna and the crooked service derrick. The short hanging
  // fall remains pinned to its sheave while the loose end blows leeward.
  frame(-1.393,D+2.695,-.176,0,.058,.082,()=>{
   for(const s of sides){
    bar([s*.212,0,0],[s*.039,1.991,0],.026,iron);
    for(let j=0;j<8;j++){
     const y=.245*j,w=.212-.021*j;
     bar([s*w,y,0],[-s*(w-.021),y+.245,0],.012,oxide,5)
    }
   }
   drum(0,2.269,0,.029,.791,lead,7);
   for(const y of [1.526,1.958,2.273])bar([-.295,y,0],[.298,y,0],.019,iron);
   lamp(0,2.634,0,.064,4,1.667)
  });
  frame(2.816,D,.967,-.361,0,0,()=>{
   drum(0,.47,0,.151,.95,oxide,14,.146);
   slab(0,1.061,0,.493,.391,.44,ochre);
   bar([.047,1.018,0],[1.937,1.848,0],.084,ochre,7,.057);
   bar([-.121,1.227,0],[1.937,1.894,0],.045,iron);
   bar([-.128,1.248,0],[.137,1.702,0],.042,iron);
   bar([.137,1.702,0],[1.93,1.912,0],.018,lead);
   drum(1.909,1.855,0,.117,.123,oxide,10);
   tube([[1.908,1.852,0],[1.897,1.112,0],[1.835,.474,0],[1.826,.121,.033],[1.74,-.064,.061],[1.671,-.036,.036]],.018,black,6,8)
  });
  for(let j=0;j<2;j++){
   const x=j?3.115:-3.118,z=1.53;
   drum(x,D+.636,z,.039,1.236,lead,8);
   drum(x,D+1.2,z,.133,.127,iron,12);
   lamp(x,D+1.368,z,.094,5,2.08);
   drum(x,D+1.485,z,.129,.06,iron,14)
  }
 }

 // Two distant rows. Different headings and scales are important here:
 // on the stormward side the outboard machine has lost most of a blade.
 const outliers=[];
 function remote(x,z,H,k,yaw,lean,cut,phase,rate){
  bay.frame(x,0,z,yaw,0,lean,()=>{
   const {bar,drum,lamp,slab}=bay;
   drum(0,.143,0,.968*k,3.226*k,ochre,18,.743*k);
   drum(0,1.632*k,0,1.14*k,.212*k,iron,18);
   drum(0,(H+1.226*k)*.5,0,.672*k,H-1.226*k,salt,18,.362*k);
   for(let i=0;i<3;i++)drum(0,(i*.303+1.987)*k,0,.699*k,.152*k,oxide,18);
   slab(0,H,-.614*k,1.128*k,1.077*k,2.989*k,salt);
   slab(0,H+.207*k,-1.762*k,1.19*k,.411*k,.424*k,iron);
   bar([0,H,.86*k],[0,H,1.61*k],.422*k,lead,14,.366*k,true);
   lamp(0,H+.646*k,-1.577*k,.1*k,4,1.894*k)
  });
  const tripod=group(coast,x,0,z,yaw);
  tripod.rotation.z=lean;tripod.rotation.order='YXZ';
  const wheel=group(tripod,0,H,1.759*k);wheel.scale.setScalar(k);
  const b=shop(wheel,'Slow rotor');
  rotor(b,false,cut);
  b.done();outliers.push({wheel,phase,rate})
 }
 remote(35.7,-50.2,11.277,.811,.497,.047,[10.83,10.83,10.83],.536,.094);
 remote(-46.8,-52.33,9.857,.695,1.23,.125,[5.22,10.83,10.83],-.627,.038);
 // The service float has a broad steel collar, chafing belt, solar
 // charging wing and a removable plate hanging from the access cover.
 const buoy=group(prises),token=group(buoy),float=shop(buoy,'T-04 • service buoy');
 function serviceFloat(){
  const {slab,bar,drum,tube,frame,rail,lamp,sign,quad}=float;
  drum(0,-.346,0,.186,.633,lead,26,.615);
  drum(0,.006,0,.572,.42,ochre,42,.634);
  drum(0,.161,0,.647,.142,black,48);
  rail(.221,.634,0,tau,.032,iron,46);
  drum(0,.344,0,.64,.247,paint,46,.592);
  drum(0,.459,0,.595,.044,iron,46,.589);
  drum(0,.506,0,.586,.059,ochre,42,.572);
  drum(0,.546,0,.537,.034,zinc,42,.536);
  drum(0,.58,0,.273,.086,paint,26,.266);
  for(let i=0;i<30;i++){
   const a=i*tau/30;
   frame(0,0,0,a,0,0,()=>{
    drum(0,.563,.491,.018,.021,iron,6);
    if(!(i%3)){
     slab(0,.332,.623,.062,.174,.064,i%2?oxide:ochre);
     slab(0,.165,.648,.056,.101,.016,reed)
    }
   })
  }
  for(const s of sides){
   frame(s*.418,.667,.031,0,0,0,()=>{
    for(const j of sides)drum(j*.058,-.053,0,.027,.165,oxide,8);
    tube([[-.058,.008,0],[-.043,.043,0],[.018,.058,0],[.051,.032,0],[.058,.009,0]],.025,oxide)
   })
  }
  // Welded pyramidal truss on four sockets. The diagonal in the
  // seaward panel is buckled at the lower gusset.
  const legs=[];
  for(let j=0;j<4;j++){
   const a=(j-.5)*Q,x=sin(a),z=cos(a);
   const start=[x*.437,.586,z*.437],end=[x*.224,1.905,z*.224];
   legs.push([start,end]);
   drum(start[0],.594,start[2],.074,.091,oxide,10,.065);
   bar(start,end,.039,paint,10,.031);
   for(const t of [.13,.21,.663,.823]){
    const p=mix(start,end,t);
    drum(p[0],p[1],p[2],.044,.053,t<.3?cream:ochre,9)
   }
  }
  const connect=(i,t)=>mix(...legs[i%4],t);
  for(let i=0;i<4;i++){
   for(const t of [.04,.513,.98])bar(connect(i,t),connect(i+1,t),.024,oxide,7);
   if(i)for(const t of [0,.479]){
    const a=connect(i,t+.047),b=connect(i+1,t+.491);
    if(i===3&&!t)tube([a,add(mix(a,b,.21),side,.06),mix(a,b,.667),b],.019,iron);
    else bar(a,b,.021,ochre)
   }
  }
  // Watertight relay box, surviving embossed serial, exposed fixing
  // holes once the brass plate has been collected.
  slab(0,1.28,.137,.514,.841,.354,iron);
  slab(0,1.266,.314,.497,.807,.067,lead);
  slab(0,1.266,.357,.477,.792,.027,teal);
  slab(0,1.049,.381,.376,.273,.026,lead);
  for(let s of sides){
   for(const y of [.935,1.154,1.585])bar([.15*s,y,.375],[.15*s,y,.406],.017,zinc,7,.018,true);
   for(const y of [1.05,1.51])slab(.245*s,y,.33,.051,.081,.068,ochre)
  }
  sign(0,1.051,.401,.36,.203,1);
  slab(0,1.415,.38,.397,.226,.024,iron);
  for(const x of [-.135,.135])bar([x,1.407,.391],[x,1.407,.404],.018,black,7,.018,true);
  for(let j=0;j<5;j++)slab(-.069+j*.036,1.636,.382,.025,.031,.018,j===3?red:lead);
  const plate=shop(token,'T-04 • salvage plate');
  plate.frame(0,1.423,.413,0,0,-.132,()=>{
   plate.slab(0,0,0,.414,.208,.028,bronze);
   plate.sign(0,0,.016,.399,.182,0);
   for(let j of sides)plate.bar([j*.173,.079,.014],[j*.173,.079,.033],.012,umber,6,.011,true)
  });
  plate.done();
  for(let j=0;j<3;j++){
   const u=j*.074;
   tube([[u,.923,.206],[u,.751,.236],[-.148+u,.688,.26],[-.273+u,.732,.215],[-.367+u,.926,.136],[-.318+u,1.419,.165],[-.22+u,1.639,.096],[u,1.89,.089]],.018,j?black:oxide,6)
  }
  const solar=[.436,1.285,-.013,.564,-.532,-.161];
  frame(...solar,()=>{
   slab(0,0,0,.541,.799,.064,zinc);
   slab(0,0,.036,.488,.753,.034,lead);
   for(let j=0;j<4;j++)for(let i=0;i<6;i++)slab(-.178+j*.119,-.311+i*.124,.056,.108,.114,.01,(i+j)%3?slate:0x2f4859,3);
   for(const y of [-.263,.263])slab(0,y,-.046,.487,.05,.051,iron)
  });
  const euler=new T.Euler(solar[4],solar[3],solar[5],'YXZ');
  for(const s of sides)for(const j of sides){
   const shoe=V(s*.17,j*.263,-.058).applyEuler(euler).add(V(...solar.slice(0,3)));
   const lug=connect(s>0?2:1,j>0?.804:.256);
   bar(lug,shoe.toArray(),.021,iron,7);
   drum(...lug,.043,.041,zinc,8)
  }
  // Beacon lens: stepped glass faces behind a six-wire bird guard.
  drum(0,1.882,0,.298,.106,iron,28,.307);
  drum(0,1.97,0,.224,.102,ochre,26,.209);
  lamp(0,2.145,0,.147,9,1.932);
  for(let i=0;i<9;i++)drum(0,2.04+.025*i,0,.153,.009,teal,32,.161,9);
  drum(0,2.307,0,.215,.071,iron,28,.207);
  drum(0,2.369,0,.207,.061,ochre,26,.104);
  for(let j=0;j<6;j++){
   const a=j*tau/6+.468;
   bar(polar(a,.187,1.989),polar(a,.187,2.298),.01,iron)
  }
  // Three faded panels above the rub rail and a short length of chain.
  for(const j of [-1,0,1]){
   const a=.972*j;
   for(let i=0;i<7;i++){
    const q=a+(i-3)*.082;
    quad(polar(q,.629,.295),polar(q+.082,.629,.295),polar(q+.082,.606,.42),polar(q,.606,.42),salt)
   }
  }
  const P=t=>[-.421-.155*sin(t*1.511),.689-.89*t,.097+.532*t];
  for(let j=0;j<11;j++){
   const p=P(j/10);
   frame(...p,.496+j%2*Q,-.489,.223,()=>{
    const pts=Array.from({length:10},(_,i)=>[.031*cos(i*tau/10),.081*sin(i*tau/10),0]);
    tube(pts,.013,j%2?umber:iron,5,0,true)
   })
  }
  // The radar reflector and a frayed wind pennant remain attached to
  // the same bent whip aerial. Their feet never detach from the buoy.
  tube([[-.326,.64,-.22],[-.272,1.932,-.13],[-.318,2.392,-.14],[-.396,2.979,-.151]],.023,iron,7);
  for(let j=0;j<2;j++)frame(-.338,2.581,-.141,.278+j*Q,0,.131,()=>{
   quad([-.14,0,0],[0,-.167,0],[.14,0,0],[0,.163,0],zinc)
  });
  for(let j=0;j<6;j++){
   const a=[-.384-.078*j,2.916-.026*j,-.147-.012*j];
   const b=add(a,[-.078,-.026,-.012]);
   quad(a,add(a,up,-.128+.016*j),add(b,up,-.112+.016*j),b,j===2?cream:red,10)
  }
  float.done()
 }

 // Lighting uses the same linear RGB and storm clock as the horizon.
 // Texture coordinates remain on the moving piece. The salt band and
 // wet occlusion, conversely, follow the sea in world space.
 function finish(){
  return new T.ShaderMaterial({
   vertexColors:true,side:T.DoubleSide,uniforms:U,
   vertexShader:`
    attribute vec3 finish;
    uniform float time,gale,motion,wear;
    uniform mat4 fold;
    varying vec3 tint,local,world,detail,N;
    void main(){
     vec3 p=position;
     tint=color;local=p;detail=finish;
     N=(vec4(normalMatrix*normal,0.)*viewMatrix).xyz;
     if(finish.x==6.){
      float t=finish.y;
      p=mix(p,(fold*vec4(p,1.)).xyz,smoothstep(.07,.91,t));
      p.z+=sin(3.14159*t)*motion*gale*(.154+.124*sin(time*2.91+t*5.84+p.x));
     }
     if(finish.x==8.){
      float t=finish.y;
      p.x-=t*(.08+motion*gale*(.28+.143*sin(3.07*time)));
      p.z+=motion*gale*t*.19*cos(time*3.047+t);
     }
     if(finish.x==10.){
      float t=clamp((-p.x-.384)/.467,0.,1.);
      p.y-=t*(.18-motion*gale*(.19+.084*sin(time*7.2-9.3*t)));
      p.z+=t*motion*gale*.172*cos(time*6.98-8.64*t);
     }
     world=(modelMatrix*vec4(p,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);
    }`,
   fragmentShader:skyParams+`
    varying vec3 local,tint,world,detail,N;
    uniform float sea,wear,gale,rain,downpour,redLamp,pilot,rescue;
    uniform vec3 dayTint,buoyLens,towerLens,pierLens;
    uniform vec4 squall;
    uniform sampler2D sheet;
    void main(){
     float level=world.y-sea;
     if(level<-.26)discard;
     float type=floor(detail.x+.5);
     vec3 v=cameraPosition-world;
     float dist=length(v);
     v/=dist;
     vec3 n=normalize(N);if(dot(n,v)<0.)n=-n;
     vec3 l=normalize(vec3(.85,.71,.252));
     vec3 h=normalize(l+v);
     float rim=pow(1.-clamp(dot(n,v),0.,1.),3.5);
     float sun=max(0.,dot(n,l));
     float up=smoothstep(-.7,.98,n.y);
     vec2 q=vec2(local.x+.52*local.z,local.y-.33*local.z);
     float rust=wn(q*vec2(4.1,1.73))*.49+wn(q*vec2(8.2,6.13))*.31+wn(q*19.44)*.2;
     float run=wn(q*vec2(27.2,1.67))*.513+wn(q*vec2(66.,7.2))*.353+wn(q*111.)*.134;
     float flake=wn(q*vec2(72.,137.));
     float stain=.46*rust+.34*run+.11*flake+.09*wn(q*vec2(58.,.64));
     float decay=smoothstep(.582-.094*wear,.729-.063*wear,stain);
     float drip=smoothstep(.54,.838,run*.577+rust*.483+.01*wear);
     float streak=1.-smoothstep(.075,.57,fract(q.y*1.011-.44));
     vec3 base=tint;
     if(type==2.)base=texture2D(sheet,detail.yz).rgb;
     float yellow=smoothstep(.136,.33,base.r-base.b);
     float light=smoothstep(.159,.58,base.g);
     vec3 patina=mix(vec3(.094,.038,.012),vec3(.273,.08,.031),rust);
     float steel=type==1.?.47:type==2.?.48:1.;
     base=mix(base,patina,steel*min(.96,decay*.944+drip*(.207+.38*streak)*(.46+.43*wear)));
     base*=.524+.362*run+.318*flake+.133*rust;
     // Bolted joints collect salt along their lower edges. Vertical
     // rust runs in the coordinates of the original upright tower.
     if(type==11.){
      float u=atan(local.x,local.z);
      vec2 q=vec2(u,local.y);
      float worn=wn(q*vec2(18.,1.4))*.41+wn(q*vec2(67.,3.227))*.35+.24*flake;
      float seam=1.-smoothstep(.02,.48,fract(.48-local.y));
      float thin=wn(q*vec2(57.,1.863));
      float runoff=smoothstep(.436,.739,.56*worn+.44*thin+.165*seam);
      float ring=1.-smoothstep(.006,.067,abs(fract(local.y-.476)-.5));
      base=mix(base,patina,min(.86,runoff*(.41+.623*seam+.405*wear)));
      base*=1.-.333*ring;
      base*=1.-.34*exp(-3.1*max(0.,7.41-local.y));
      float scorch=(1.-smoothstep(.29,1.994,local.y+.32*rust))*(.682+.46*run);
      base=mix(base,vec3(.075,.058,.032),min(.926,scorch*.72));
     }
     if(type==1.){
      float R=length(local.xy);
      float b=wn(local.xy*vec2(1.71,6.27))*.49+run*.34+.17*flake;
      float charred=(1.-smoothstep(.03,.73,abs(7.426-R)))*step(.057,local.y)*step(local.x,.13);
      charred+=step(local.y,-.17)*step(local.x,0.)*(1.-smoothstep(.016,.79,abs(5.102-R)));
      float marks=smoothstep(.544,.83,b+.142*charred);
      base=mix(base,vec3(.139,.091,.047),min(.864,marks*(.387+.351*wear)+charred*b*.728));
      base*=.856+.272*wn(local.xy*1.387);
      base*=.7+.3*smoothstep(.686,1.184,R);
     }
     float foamLine=level+.157*(rust-.51)+.139*(flake-.45);
     float wet=1.-smoothstep(.12,.571,foamLine);
     float chalk=1.-smoothstep(.04,.226,abs(foamLine-.53));
     base=mix(base,vec3(.286,.262,.168),chalk*.71*run);
     base*=1.-.57*wet;
     float frost=clamp(.68*squall.w+.773*rime,0.,1.)*(1.-rain)*smoothstep(.31,.895,n.y+.44*(rust-.49));
     base=mix(base,vec3(.731,.796,.852)*(.642+.62*flake),frost*smoothstep(.41,1.28,level));
     float metal=.61*light+.871*yellow;
     vec3 col=base*(.161+sun*.739+up*.34);
     float gloss=pow(max(0.,dot(n,h)),25.);
     col+=vec3(.274,.329,.358)*(.091+.18*metal+.23*rain+.26*wet)*(rim*.931+gloss)*(.46+run);
     if(type==3.||type==7.){
      float pane=wn(q*3.376);
      col=mix(vec3(.009,.021,.025),vec3(.165,.266,.337),smoothstep(.472,.941,pane+.06*sun))+.077*rim;
     }
     // Ambient occlusion beneath the walkway, around the yaw bearing
     // and in the inside angle of the support jacket.
     float pad=length(world.xz-vec2(1.078,-42.89));
     float deck=exp(-2.83*abs(world.y-3.29))*(1.-smoothstep(.83,1.95,pad));
     float pier=exp(-2.13*abs(world.y-2.14))*(1.-smoothstep(2.,4.3,length(world.xz-vec2(-7.431,-26.08))));
     col*=1.-.437*max(deck,pier);
     col*=mix(vec3(.947,.992,1.07),vec3(.562,.666,.744),rain*(.24+.76*downpour));
     col+=dayTint.x*sun*base*vec3(.59,.237,.062);
     vec3 air=mix(vec3(.39,.474,.58),vec3(.19,.241,.286),rain);
     air=mix(air,vec3(.39,.45,.512),rime*.661);
     air=mix(air,vec3(.29,.145,.071),cinder*.78);
     float fog=smoothstep(6.,77.,dist);
     float haze=min(.77,fog*(.121+.208*gale+.065*rain+.324*rime)+.266*smoothstep(48.,77.,dist));
     col*=1.-.419*smoothstep(35.,63.,dist);
     col=mix(col,air,haze);
     col=noct(col)+arc*vec3(.37,.469,.622)*(.25+.74*up+.68*light);
     col+=night*vec3(.046,.083,.139)*(.151+.442*up+.496*sun)*base;
     if(type==2.)col+=night*vec3(.066,.071,.073)*base;
     float lamp=type==9.?pilot:rescue;
     vec3 safe=vec3(.164,1.,.62);
     if(type==4.)col+=vec3(2.39,.171,.042)*redLamp;
     if(type==5.||type==9.)col+=(lamp<0.?vec3(1.,.16,.033):safe)*abs(lamp)*(2.18+.83*rim);
     if(type==7.)col+=vec3(.956,.372,.087)*(.074+.738*night)*(.581+.534*run);
     // Warm glass bleeds onto the sill and the metal beneath its visor.
     vec3 sill=world-vec3(1.078,4.38,-42.01);
     float beam=exp(-dot(sill,sill)*1.914);
     if(dist<34.){
      vec3 stepLight=local-vec3(-2.191,3.636,1.012);
      vec3 glow=local-vec3(-1.245,4.497,1.061);
      beam+=exp(-dot(stepLight,stepLight)*2.9)+.671*exp(-dot(glow,glow)*1.81);
     }
     col+=vec3(.965,.378,.081)*beam*(.012+.317*night)*(.231+.684*base);
     vec3 delta=world-buoyLens;
     float spill=exp(-dot(delta,delta)*2.51);
     col+=(pilot<0.?vec3(1.,.168,.021):safe)*spill*abs(pilot)*(.039+.27*up)*(.322+.479*night+base);
     float depth=min(length(world-towerLens),length(world-pierLens));
     col+=safe*rescue*exp(-depth*1.747)*(.049+.243*up)*(.386+.614*night);
     gl_FragColor=vec4(col,1.);
    }`
  })
 }
 function lamps(){
  const g=new T.BufferGeometry(),a=new T.BufferAttribute(new Float32Array(signals.length*3),3);
  g.setAttribute('position',a);
  g.setAttribute('kind',new T.Float32BufferAttribute(signals.flatMap(s=>[s.k,s.extent]),2));
  const material=new T.ShaderMaterial({
   uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
   vertexShader:`
    attribute vec2 kind;
    uniform vec2 resolution;
    uniform float pilot,rescue,redLamp;
    varying vec3 bulb;
    void main(){
     vec4 p=viewMatrix*vec4(position,1.);
     float flux=kind.x==4.?redLamp:kind.x==9.?pilot:rescue;
     bulb=(kind.x==4.||flux<0.?vec3(1.,.163,.038):vec3(.19,1.,.661))*abs(flux);
     p.xyz*=1.-.106*kind.y/max(.3,-p.z);
     gl_Position=projectionMatrix*p;
     gl_PointSize=clamp(kind.y*resolution.y*.5*projectionMatrix[1][1]/max(.3,-p.z),3.,256.);
    }`,
   fragmentShader:`
    varying vec3 bulb;
    void main(){
     vec2 v=gl_PointCoord-.5;
     float d=dot(v,v);
     gl_FragColor=vec4(bulb*(.397*exp(-299.*d)+.131*exp(-86.*d)+.042*exp(-18.5*d)),1.);
    }`
  });
  const o=new T.Points(g,material);
  o.name='Pilot lights';o.frustumCulled=false;o.renderOrder=.389;coast.add(o);
  const p=V();
  return ()=>{
   for(let i=0;i<signals.length;i++){
    const {g,a:q,k}=signals[i];
    p.copy(q).applyMatrix4(g.matrixWorld);a.setXYZ(i,p.x,p.y,p.z);
    if(k===9)U.buoyLens.value.copy(p);
    if(k===5)(g===base?(q.x>0?U.towerLens:U.outerDeck):(q.x>0?U.pierLens:U.outerPier)).value.copy(p)
   }
   a.needsUpdate=true
  }
 }

 // Spray is attached to the impact point on steel. The wing emitter
 // follows the waterline down the long blade after it enters the sea.
 function spray(water){
  const geo=new T.BufferGeometry(),points=[],jets=[];
  for(let i=0;i<8;i++)for(let j=0;j<(i<3?236:86);j++){
   points.push(r(),r(),r());jets.push(i,r(),r())
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('jet',new T.Float32BufferAttribute(jets,3));
  const material=new T.ShaderMaterial({
   uniforms:U,transparent:true,depthWrite:false,
   vertexShader:water+`
    attribute vec3 jet;
    uniform vec2 resolution;
    uniform float motion;
    varying float density;
    void main(){
     int j=int(jet.x);
     vec2 at=contact[j].xz;
     float burst=strike(at);
     float h=fract(time*(1.27+.43*position.z)+position.x);
     float size=j<3?1.24:j<7?.613:.962;
     float wind=.684+.579*gale;
     float force=motion*smoothstep(.239,.841,burst+.174*(position.x-.5))*size*wind;
     float spread=.26+jet.z*.81;
     vec3 d=vec3(at.x,sea,at.y);
     d.x+=size*(1.27*position.y-.656)-gale*h*force*spread*.934;
     d.z+=size*(.649*jet.y-.19)+.71*force*h*spread;
     d.y+=waves(at)+(.37+.83*jet.y*jet.y)*force*4.*h*(1.-h)-.063;
     vec4 p=viewMatrix*vec4(d,1.);
     gl_Position=projectionMatrix*p;
     float point=jet.z<.29?.671:.031+.108*(1.-jet.y);
     gl_PointSize=clamp(size*point*resolution.y*.5*projectionMatrix[1][1]/max(.3,-p.z),1.,124.);
     density=min(1.,force)*(.193+.73*(1.-h*h))*contact[j].w*(jet.z<.29?.357:.89);
    }`,
   fragmentShader:skyParams+`
    varying float density;
    void main(){
     vec2 v=gl_PointCoord-.5;
     float a=max(0.,1.-4.*dot(v,v));
     gl_FragColor=vec4(noct(vec3(.614,.73,.786))+arc*.175,a*a*density);
    }`
  });
  geo.boundingSphere=new T.Sphere(V(0,0,-37),23);
  const pointsMesh=new T.Points(geo,material);
  pointsMesh.renderOrder=.28;pointsMesh.name='Breaking seas';coast.add(pointsMesh)
 }
 // The original foreground fades into the horizon photograph at 9–26 m.
 // Extend it behind the jacket, retaining the same displaced samples at
 // the join. The projected shadow of T-04 follows the actual hinge, pitch
 // bearing and three wing tips. There is no additional reflection camera.
 function seaway(){
  let surface;
  far.traverse(o=>{if(o.material?.uniforms?.layHull?.value===hull)surface=o});
  const grids=new Map();
  function extension(source){
   if(grids.has(source))return grids.get(source);
   const xs=[],zs=[],position=source?.attributes.position;
   if(position&&source.parameters?.widthSegments){
    const {widthSegments:n,heightSegments:m}=source.parameters;
    for(let j=0;j<=n;j++)xs.push(position.getX(j));
    for(let j=0;j<=m;j++){
     const z=position.getZ(j*(n+1));if(z< -6.32)zs.push(z)
    }
   }else{
    for(let j=-76;j<=76;j++)xs.push(.5*j);
    for(let j=0;j<55;j++)zs.push(-34+j*.5)
   }
   const m=xs.length>200?72:48;
   for(let i=1;i<=m;i++)zs.unshift(-34-42*i/m);
   for(let i=0;i<12;i++){xs.unshift(xs[0]-1.2);xs.push(xs[xs.length-1]+1.2)}
   const grid=new T.PlaneGeometry(1,1,xs.length-1,zs.length-1);
   for(let j=0;j<zs.length;j++)for(let i=0;i<xs.length;i++)grid.attributes.position.setXYZ(j*xs.length+i,xs[i],0,zs[j]);
   grids.set(source,grid);return grid
  }
  const water=skyParams+`
   uniform float time,rain,gale,downpour,sea,rescue,redLamp;
   uniform vec4 contact[8];
   uniform vec3 dayTint,hinge,hub,tips[3],towerLens,pierLens,outerPier,outerDeck,watchLamp;
   varying vec3 p;varying float crest;
   float waves(vec2 q){
    float x=q.x,z=q.y;
    float m=.089*sin(x*2.29+time*2.78+z*.795)+.061*sin(z*3.18-time*2.49+x*.61)+.019*cos(x*6.83+z*4.55+time*6.37);
    m+=.036*sin(1.613*x-1.418*z+time*3.094);
    return (.23+.64*tide+.226*gale)*m;
   }
   float strike(vec2 q){
    float wave=.5+.5*sin(time*2.34+.77*sin(time*1.479)+q.y*1.861+.38*q.x);
    return (.27+.73*wave*wave)*(.473+.72*gale+.37*tide);
   }
   float shell(vec2 q){return length(q-vec2(1.078,-42.89))-1.12;}
  `;
  const mat=new T.ShaderMaterial({
   uniforms:U,depthWrite:false,transparent:true,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:water+`
    void main(){
     p=position;
     vec2 x=p.xz;
     float k=smoothstep(33.6,44.,-x.y);
     float ridge=sin(x.y*1.34+.26*x.x+time*2.157);
     crest=waves(x)+k*(.134+.104*gale)*ridge;
     float rush=exp(-1.51*abs(shell(x)))*strike(x);
     rush+=contact[7].w*.68*exp(-1.69*length(x-contact[7].xz))*strike(x);
     p.y=sea+crest+.013+.398*rush;
     gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);
    }`,
   fragmentShader:water+`
    float span(vec2 p,vec2 a,vec2 b,float r){
     vec2 k=b-a;
     float t=clamp(dot(p-a,k)/max(.001,dot(k,k)),0.,1.);
     return 1.-smoothstep(.397*r,r+.166,length(p-a-k*t));
    }
    float echo(vec3 light,float disturb,float glint){
     vec2 q=light.xz-p.xz,cam=normalize(light.xz-cameraPosition.xz);
     float across=dot(q,vec2(cam.y,-cam.x))+.48*disturb;
     return exp(-across*across*1.68)*glint*(1.-smoothstep(.0,4.,-dot(q,cam)))*(1.-smoothstep(15.,42.,length(q)));
    }
    void main(){
     vec2 x=p.xz;
     float d=length(x);
     float visible=(1.-smoothstep(58.,74.,d))*(1.-smoothstep(.735,.947,abs(atan(x.x,-x.y))));
     if(visible<.001)discard;
     vec2 q=x*vec2(.764,1.842)+time*vec2(.513,-.669);
     float a=wn(q),b=wn(q*2.77+time*.639),c=wn(q*8.616-time*.751);
     float fine=wn(x*vec2(14.72,32.19)+time*.917);
     float f=.461*a+.296*b+.174*c+.069*fine;
     float bend=1.88*(f-.5)+.6*(c-.5)+.14*sin(x.y*11.72+time*4.822);
     float glint=smoothstep(.581,.756,.53*f+.47*fine+.21*crest);
     float seam=smoothstep(11.7,24.7,d);
     float l=clamp(.45+.82*crest+.37*(a-.536)+.239*(b-.5),0.,1.);
     vec3 col=mix(vec3(.019,.047,.058),vec3(.183,.253,.279),l);
     col=mix(col,vec3(.198,.239,.278),.549*smoothstep(26.,74.,d));
     col*=.654+.569*f+.147*c;
     col+=vec3(.143,.171,.205)*glint*(.31+.739*smoothstep(.03,.16,crest));
     col+=dayTint.x*vec3(.096,.053,.023)*glint;
     float w=clamp((cameraPosition.z+42.89)/max(.001,cameraPosition.z-p.z),.53,8.);
     vec2 map=vec2(cameraPosition.x+w*(p.x-cameraPosition.x),sea+(w-1.)*(cameraPosition.y-sea));
     map+=vec2(1.876*bend,3.77*(b-.571)+1.386*crest);
     float pillar=span(map,vec2(1.078,sea),hinge.xy,1.24);
     float nacelle=span(map,hinge.xy,hub.xy,.986);
     float disk=1.-smoothstep(.45,1.942,length(map-hub.xy));
     for(int j=0;j<3;j++)disk=max(disk,span(map,hub.xy,tips[j].xy,.757));
     vec2 pierUV=vec2(x.x*26./max(.01,-x.y)+7.431,sea+(26./max(.01,-x.y)-1.)*(cameraPosition.y-sea))+bend;
     float pier=(1.-smoothstep(2.89,4.137,abs(pierUV.x)))*(1.-smoothstep(3.729,5.166,pierUV.y));
     float shade=max(pillar,pier);
     float hull=max(nacelle,disk);
     vec3 shadow=vec3(.031,.048,.047);
     col=mix(col,shadow,shade*(.526+.337*b));
     col=mix(col,vec3(.351,.362,.341)*(.57+.677*c),hull*(.26+.252*b));
     float base=shell(x),edge=abs(base);
     float steel=15.;
     for(int j=3;j<7;j++)steel=min(steel,abs(length(x-contact[j].xz)-.201));
     steel=min(steel,abs(length(x-contact[7].xz)-.237)+5.*(1.-contact[7].w));
     float run=exp(-1.032*edge)*(.267+1.631*strike(x))+exp(-1.23*steel)*1.039;
     float ring=cos(min(edge,steel)*9.13+3.2*b-3.36*time);
     float white=smoothstep(.74,.967,f+.441*crest+.058*ring+.473*run+.123*fine);
     float bubbles=exp(-3.96*abs(min(edge,steel)-.197+.19*bend))*(.29+.51*fine+.19*ring);
     col*=1.-.746*exp(-1.217*min(edge,steel));
     col=mix(col,vec3(.727,.785,.814),min(1.,white*(.693+.19*c)+bubbles));
     col*=1.-.313*rain*downpour;
     col=noct(col)+night*vec3(.004,.009,.012)+arc*vec3(.087,.111,.131);
     float flash=max(echo(towerLens,bend,glint),echo(pierLens,bend,glint));
     flash=max(flash,max(echo(outerDeck,bend,glint),echo(outerPier,bend,glint)));
     col+=rescue*vec3(.067,.622,.391)*flash*(.354+.646*night);
     col+=vec3(.327,.127,.035)*echo(watchLamp,bend,.46*glint)*night;
     col+=vec3(.58,.068,.026)*redLamp*echo(hub,bend,glint)*night*.288;
     float mask=max(seam,.74*max(max(shade,hull),flash*rescue));
     gl_FragColor=vec4(col,visible*mask*smoothstep(6.6,10.,-x.y));
    }`
  });
  spray(water);
  const waterPlane=new T.Mesh(extension(surface?.geometry),mat);
  waterPlane.name='Cross sea';waterPlane.renderOrder=.093;coast.add(waterPlane);
  return ()=>{waterPlane.geometry=extension(surface?.geometry)}
 }

 tower();fracture();nacelle();stationHouse();serviceFloat();
 foot.done();top.done();blades.done();yard.done();bay.done();
 const matchSea=seaway(),sync=lamps(),bob=ride(prises,0);
 const low=$('lowFlash'),steady=$('steady');

 const waterline=U.contact.value,hit=V(),leg=V();
 for(let i=0;i<3;i++)waterline[i].set(pivot[0]+(i-1)*1.12,0,pivot[2]+(i===1?1.131:.22),1);
 function impacts(sea){
  for(let i=0;i<4;i++){
   const x=i%2?-2.61:2.61,z=i<2?-1.132:1.132;
   hit.set(x,2.227,z).applyMatrix4(platform.matrixWorld);
   leg.set(1.147*x,-1.88,z*1.29).applyMatrix4(platform.matrixWorld);
   hit.lerp(leg,clamp((sea-hit.y)/(leg.y-hit.y),0,1));
   waterline[i+3].set(hit.x,sea,hit.z,1)
  }
  const tip=U.tips.value[2];
  hit.copy(tip);
  if(tip.y<sea){
   for(const v of spar){
    leg.copy(v).applyMatrix4(wheel.matrixWorld);
    if(leg.y>=sea){hit.lerp(leg,(sea-hit.y)/max(.001,leg.y-hit.y));break}
    hit.copy(leg)
   }
  }
  waterline[7].set(hit.x,sea,hit.z,step(sea-tip.y,-.12,.42))
 }
 let date=-1,heel=0,settle=0;
 updates.push((t,done,sea)=>{
  const day=layAge.day;
  if(day!==date){
   date=day;
   const crack=step(day,1,22),snap=day<26?0:.493+.507*step(day,26,51);
   const fall=step(day,44,72),sink=step(day,67,100);
   heel=.141+.157*crack+.688*snap+.326*fall+.172*sink;
   settle=.16*crack+.35*snap+.29*fall+.2*sink;
   U.wear.value=settle;
   joint.rotation.z=-heel;
   peel.rotation.y=.03+.263*crack+.581*snap+1.261*fall+.59*sink;
   joint.updateMatrix();rocking.updateMatrix();
   U.fold.value.multiplyMatrices(joint.matrix,rocking.matrix);
   platform.position.y=-.074*crack-.156*snap-.21*fall-.38*sink;
   platform.rotation.z=.016+.028*snap+.094*fall+.074*sink
  }
  const calm=steady.checked,motion=calm?0:1,wind=gustForce(),w=windClock.value;
  const safe=low.checked||calm;
  const pulse=safe?.938:.56+.44*Math.pow(.5+.5*cos(1.836*t),2);
  U.motion.value=motion;U.sea.value=sea;
  U.redLamp.value=safe?.583:.21+.841*Math.pow(.5+.5*cos(1.771*t+.84),5);
  U.rescue.value=done?.763*pulse:0;
  U.pilot.value=done?1.147*pulse:safe?-.134:-.042-.122*(.5+.5*cos(t*1.321));
  wheel.rotation.z=.297+.53*step(settle,.11,.866)+motion*wind*(1.-step(heel,.78,1.13))*(.039*sin(.667*w)+.025*cos(1.23*w));
  for(const {wheel,phase,rate} of outliers)wheel.rotation.z=phase-rate*w*motion;
  matchSea();
  bob(t,sea);
  // The counterweight below the drum damps the pitch of this tall spar.
  const righting=calm?.24:.746;
  prises.rotation.x*=righting;prises.rotation.z*=righting;
  prises.rotation.z+=.069+motion*wind*.054*sin(t*1.491);
  token.visible=!done;
  root.updateWorldMatrix(true,true);
  sync();
  U.watchLamp.value.set(-1.245,4.497,1.061).applyMatrix4(platform.matrixWorld);
  U.hinge.value.setFromMatrixPosition(joint.matrixWorld);
  U.hub.value.setFromMatrixPosition(wheel.matrixWorld);
  for(let j=0;j<3;j++)U.tips.value[j].copy(wing[j]).applyMatrix4(wheel.matrixWorld);
  impacts(sea);
  focus.point.set(0,done?2.116:1.635,.161).applyMatrix4(buoy.matrixWorld);
  hull.set(X,Z,0,1);
  const lamp=U.buoyLens.value;
  reflection.set(lamp.x,lamp.y,lamp.z,U.pilot.value)
 })
}
