// Wet cement, exposed brick and sheltered glazing on the two buildings at Songling.
// The same survey as the existing postal landmark is used for doors and window bays.
function winterPost(post,annex,pack,glowMap){
 let state=6081;
 const r=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);

 const iron=0x363b3b,zinc=0x858782,dark=0x202627,verdigris=0x495750,rust=0x784c37;
 function facade(parent,width,floors,isPost){
  const w=width*1.62+.75,h=floors*2.21;
  const skin=canvasMap(768,1280,(c,W,H)=>{
   const kx=W/w,ky=H/h;
   c.scale(kx,ky);
   const rect=(x,y,a,b,t)=>{c.fillStyle=t;c.fillRect(x,y,a,b)};
   function streak(x,y,width,height,tone,alpha){
    let grad=c.createLinearGradient(0,y,0,y+height);
    grad.addColorStop(0,'rgba('+tone+','+alpha+')');grad.addColorStop(1,'rgba('+tone+',0)');
    rect(x,y,width,height,grad)
   }
   function line(points,weight,color){
    c.strokeStyle=color;c.lineWidth=weight;c.beginPath();
    for(const a of points)c.lineTo(...a);
    c.stroke()
   }
   rect(0,0,w,h,isPost?'#a49e8d':'#918e81');
   for(let j=0;j<4;j++){
    const s=.86/(1<<j);
    for(let y=0;y<h;y+=s)for(let x=0;x<w;x+=s)
      rect(x,y,s+.013,s+.013,r()<.51?'#201b1810':'#fce3ba09')
   }
   for(let i=0;i<floors;i++){
    const top=2.21*i;
    rect(0,top+.24,w,.017,'#0d1a2099');rect(0,top+.28,w,.014,'#f2e4c68a');
    rect(0,top+1.72,w,.37,isPost?'#41584fc9':'#6d695d73');
    streak(0,top,w,.31,'15,18,20',.68);
    for(let a=0;a<350;a++){
     const x=r()*w;
     streak(x,top+.04,.011+r()**3*.13,.031+r()**4*1.97,r()>.39?'34,33,33':'74,49,31',.11+r()*.23)
    }
    for(let j=0;j<width;j++){
     const x=(j+.5)*1.62+.375;
     streak(x-.711,top+1.76,1.422,.62,'16,22,21',.53);
     rect(x-.713,top+.37,1.426,1.58,'#2a3430');
     rect(x-.706,top+1.9,1.42,.024,'#b5ac95');
     for(let s of [-1,1]){
      const edge=x+.794*s;
      rect(edge,top,.013,2.023,'#363c37b3');
      for(let a=0;a<21;a++)streak(edge+r()*.17-.075,top+1.88,.02*r()+.007,.051+1.28*r()**2,'55,37,28',.14+r()*.31)
     }
    }
   }
   for(let i=0;i<25;i++){
    const x=w*r(),y=h*r(),size=.21+r()*.58;
    c.save();c.beginPath();
    for(let q=0;q<31;q++){
     const a=q*2*Math.PI/31,rr=size*(.59+.47*r());
     c.lineTo(x+Math.sin(a)*rr,y+Math.cos(a)*rr)
    }
    c.closePath();c.lineWidth=.038;c.strokeStyle='#d2c7b270';c.stroke();c.clip();
    rect(x-size*1.1,y-size*1.1,size*2.2,size*2.2,'#544e44');
    for(let ay=0;ay<20;ay++)for(let ax=0;ax<9;ax++)
     rect(x-1+ax*.253+(ay%2)*.125,y-1+ay*.102,.241,.087,r()<.5?'#8b5743':'#805a47');
    c.restore()
   }
   for(let i=0;i<21;i++){
    const a=[[w*r(),h*r()]],sgn=r()>.5?1:-1;
    for(let j=0;j<18;j++){
     const p=a.at(-1);a.push([p[0]+(.025+r()*.069)*sgn*(r()>.29?1:-.61),p[1]+.048+r()*.155])
    }
    line(a,.033,'#dacfaa40');line(a,.014,'#302d26ce')
   }
   if(isPost){
    rect(0,5.86,w,.65,'#3f5046a1');c.font='bold 0.34px Microsoft YaHei';c.fillStyle='#d9d0b9';c.fillText('松 岭　　邮 政 货 运　　0 7',1.01,6.31)
   }
   for(let i=0;i<24000;i++)rect(r()*w,r()*h,.004+r()*.037,.009+r()**5*.148,r()<.61?'#211b191f':'#f5ede422')
  });
  const wall=new T.ShaderMaterial({
   uniforms:{...waveHit,skin:{value:skin}},vertexShader:geomV,
   fragmentShader:skyParams+`varying vec3 wp;varying vec2 v;uniform sampler2D skin;uniform float rain,time,current;
   void main(){
    float run=wn(wp.xy*vec2(14.,.93))*.55+wn(wp.xy*vec2(2.,1.41))*.45;
    float rainline=wn(wp.xy*vec2(59.,2.9));
    vec3 albedo=texture2D(skin,v).rgb;
    albedo*=.57+run*.61+.18*rainline;
    float low=1.-smoothstep(-4.,-1.,wp.y);
    float floodwater=1.-smoothstep(-1.85,-1.32,wp.y-2.26*tide-.24*run);
    albedo*=1.-.38*floodwater-.11*low;
    float d=length(wp-cameraPosition);
    vec3 raw=albedo*mix(vec3(.51,.56,.61),vec3(.29,.36,.42),rain);
    vec3 haze=mix(vec3(.38,.409,.44),vec3(.24,.28,.32),rain);
    vec3 col=mix(raw,haze,(.23+.34*swarm+.19*rime)*smoothstep(3.,46.,d));
    col=mix(col,vec3(.168,.116,.083),cinder*.4+pall.z*.29);
    col=noct(col)+arc*(.08+.47*albedo);
    gl_FragColor=vec4(col,1.);
   }`
  });
  surface(parent,0,-h*.5,.277,w,h,wall);
  const details=group(parent);
  for(let i=0;i<Math.min(6,floors);i++)for(let j=0;j<width;j++){
   const x=(j-(width-1)*.5)*1.62,y=-i*2.21-1.19;
   for(const side of [-1,1])box(details,x+side*.603,y,.437,.038,1.345,.066,side===1?iron:zinc);
   box(details,x,y+.666,.416,1.39,.089,.198,iron);
   if(!isPost)continue;
   for(const side of [-1,1]){
    const broken=r()<.52;
    if(broken){
     const l=box(details,x+side*.27,y-.05,.527,.583,.107,.049,r()>.55?0x765640:0x645546);
     l.rotation.z=(r()-.45)*.62;
     if(r()>.46)rod(details,[x+side*.052,y-.44,.558],[x+side*.49,y+.27,.559],.025,verdigris,5)
    }else{
     for(let m=0;m<8;m++)box(details,x+side*.306,y+.208-m*.094,.468,.53,.023,.026,iron)
    }
   }
  }
  // Broken drain, hanging grid, signs of repeated repairs and a low flood line.
  for(const s of [-1,1]){
   const x=s*(w*.5-.183);
   const dy=s<0?-4.57:-6.28;
   tube(details,[[x,.17,.512],[x,-1.62,.553],[x,dy+.42,.542],[x+s*.14,dy,.83],[x+s*.23,dy-.138,.947]],.082,zinc,22);
   for(let j=1;j<=5;j++)cyl(details,x,-.605*j,.555,.096,.091,rust,.096,9)
  }
  if(isPost){
   const rail=group(details); // catwalk above the submerged sorting room
   for(const y of [-2.098,-4.303]){
    box(rail,.01,y,.88,6.57,.088,1.12,verdigris);
    for(let i=0;i<7;i++){
     let x=-3.21+1.071*i;
     rod(rail,[x,y-.483,.42],[x,y-.033,1.307],.041,iron,7);
     rod(rail,[x,y,1.386],[x,y+.747,1.386],.026,rust,7)
    }
    for(let dy of [.34,.75])rod(rail,[-3.28,y+dy,1.388],[3.28,y+dy,1.388],.022,zinc,7)
   }
   for(let i=0;i<21;i++){
    const z=1.71,y=-2.188-i*.107,x=2.61-i*.24;
    box(rail,x,y,z,.268,.044,.689,iron);
    if(i%4===0)box(rail,x,y+.41,z+.332,.029,.84,.031,zinc)
   }
   for(let z of [1.46,2.033])rod(rail,[2.61,-2.227,z],[-2.19,-4.367,z],.048,rust);
   rod(rail,[2.61,-1.36,2.04],[-2.19,-3.501,2.04],.024,zinc);
   for(let i=0;i<4;i++){
    const x=-2.85+i*.587,z=1.02;
    box(rail,x,-1.81,z,.552,.511,.46,r()>.45?0x73543c:0x825f4c);
    box(rail,x,-1.81,z+.237,.067,.51,.022,0x3f3c33)
   }
   for(let j=0;j<9;j++)box(rail,3.186,-1.77-j*.23,1.522,.395,.044,.064,zinc);
   for(let x of [2.998,3.382])cyl(rail,x,-2.728,1.522,.026,2.361,iron,.026,8)
  }
  if(!isPost){
   // A roof hut with torn skylights, rainwater tank and a damaged aerial.
   box(details,.02,.911,-1.06,4.13,1.79,2.34,0x79766b);
   box(details,.07,1.799,-1.049,4.46,.163,2.57,iron);
   box(details,.52,.865,.13,1.021,1.654,.084,verdigris);
   for(let i=0;i<3;i++)box(details,-1.61+i*.394,1.093,.136,.321,.419,.065,dark);
   for(let j=0;j<7;j++)box(details,-.989,.13+j*.257,.185,.035,.033,.051,rust);
   for(const x of [-3.16,-2.36])for(const z of [-1.88,-1.01])cyl(details,x,.68,z,.048,1.36,iron,.048,7);
   cyl(details,-2.76,1.705,-1.48,.87,1.679,0x575e5b,.87,18);
   for(const y of [.982,1.431,1.934,2.45])cyl(details,-2.76,y,-1.48,.893,.038,iron,.893,18);
   cyl(details,-2.76,2.635,-1.48,.92,.221,iron,.136,18);
   rod(details,[1.58,1.85,-1.06],[3.86,3.75,-1.78],.042,iron,8);
   for(let i=0;i<6;i++){
    let a=i*.111+.32;rod(details,[1.49+2.28*a,1.97+1.9*a,-1.17-.72*a],[1.7+2.28*a,1.62+1.9*a,-.35-.72*a],.021,zinc,6)
   }
  }
  pack(details,.23)
 }
 facade(post,4,5,true);facade(annex,5,7,false);
 const pole=group(post);cyl(pole,-2.78,1.033,.29,.043,2.114,iron,.041,8);cyl(pole,-2.78,2.094,.29,.072,.067,zinc,.076,8);
 for(let y of [1.281,1.987])cyl(pole,-2.78,y,.29,.066,.041,0xa79267,.066,8);
 pack(pole);
 // A torn mail pennant. The left edge is anchored to its halyard. Wind bends the free hem.
 const cloth=canvasMap(512,224,(c,w,h)=>{
  c.fillStyle='#3a4945';c.fillRect(0,0,w,h);c.fillStyle='#b2ab8e';c.fillRect(0,0,12,h);
  c.strokeStyle='#c5bda3';c.lineWidth=6;c.strokeRect(29,14,460,194);
  c.lineWidth=11;c.strokeRect(83,63,150,93);c.beginPath();c.moveTo(86,65);c.lineTo(158,118);c.lineTo(228,65);c.stroke();
  c.font='bold 110px Georgia';c.fillStyle='#d3c7a7';c.fillText('07',283,152);
  for(let i=0;i<4000;i++){c.fillStyle=r()>.5?'#261e1c44':'#e4dacc33';c.fillRect(r()*w,r()*h,r()*8,1+r()*2)}
  c.globalCompositeOperation='destination-out';
  for(let i=0;i<35;i++){const y=r()*h,x=w-r()**2*93;c.beginPath();c.moveTo(w,y-4);c.lineTo(x,y);c.lineTo(w,y+r()*11);c.fill()}
 });
 const clothMat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...waveHit,print:{value:cloth}},
  vertexShader:`varying vec2 v;varying float fold;uniform float time,gale,windClock,downpour;
  void main(){
   v=uv;
   float a=uv.x,t=windClock*1.73+time*2.59;
   float lift=.38+.51*gale+.11*downpour;
   float f=9.3*a-t+.62*sin(uv.y*3.6+t*.47);
   vec3 p=position;
   p.x=1.66*a*(.63+lift*.335+.05*cos(f));
   p.y=.729*(uv.y-1.)-a*a*(.491-.36*lift)+.094*a*sin(.77*f+uv.y*1.1);
   p.z=a*(sin(f)*.203+.064*sin(f*1.66+1.57))*lift;
   fold=.72+.23*cos(f)+.09*sin(f*1.66+1.57);
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:skyParams+`varying vec2 v;varying float fold;uniform sampler2D print;uniform float rain;
  void main(){
   vec4 cotton=texture2D(print,v);if(cotton.a<.53)discard;
   gl_FragColor=vec4(noct(cotton.rgb*(.87-.34*rain)*fold+vec3(.034,.041,.046))+arc*.23,1.);
  }`
 });
 const pennant=new T.Mesh(new T.PlaneGeometry(1.66,.74,34,9),clothMat);pennant.frustumCulled=false;
 pennant.position.set(-2.745,1.995,.287);post.add(pennant);
}