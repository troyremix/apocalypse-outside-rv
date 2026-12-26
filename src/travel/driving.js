// The northern crossing is one continuous stretch of road in both directions.
// Distances are in metres. Move only the landscape, so the 07's entire interior
// and its window render targets keep their original, stationary coordinate space.
const journey=(()=>{
 const api={active:false,sweep:0,speed:0,tunnel:0,hydro:0,start};
 const length=422,enter=149,leave=272,seconds=45,vmax=length/35;
 // The external assembly stays attached to the 07, never to the moving
 // road. The glass samples it through the same rain and mist as the road.
 skyScene.add(wiperBase);
 const smooth=(a,b,x)=>{let t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t)};
 const bend=s=>7.6*Math.sin(.023*s+.55)+2.38*Math.sin(.041*s+.11);
 const uni={whitebird:{value:false},turbine:{value:0},km:{value:0},bay:{value:0},alpine:{value:0},sunbreak:{value:0},inside:{value:0},speed:{value:0},clockRun:{value:0},evening:{value:0},heading:{value:0},direction:{value:1}};
 const shade=`uniform float turbine,km,bay,alpine,sunbreak,inside,speed,clockRun,evening,heading,direction;
 const vec3 sodium=vec3(1.,.452,.168);
 const vec3 quartz=vec3(.644,.797,1.);
 float satr(float a){return clamp(a,0.,1.);}
 float lamp(float u,float period){return abs(mod(u+.5*period,period)-.5*period);}
 float pulse(float x){return exp(-x*x);}
 float hh(vec2 p){vec3 k=fract(p.xyx*vec3(.1031,.1030,.0973));k+=dot(k,k.yxz+33.33);return fract((k.x+k.y)*k.z);}
 float noise2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+1.),f.x),f.y);}
 float fog(float d){return 1.-exp(-.000132*d*d);}
 vec3 veil(){
  vec3 storm=mix(vec3(.409,.478,.531),vec3(.168,.213,.263),bay)*mix(vec3(1.),vec3(.052,.079,.136),evening)+evening*(1.-evening)*vec3(.184,.093,.054);
  return mix(storm,vec3(.92,.76,.56),sunbreak);
 }
 vec3 overcast(){
  vec3 storm=mix(vec3(.86,.955,1.),vec3(.493,.582,.681),bay)*mix(vec3(1.),vec3(.066,.102,.157),evening);
  return mix(storm,vec3(1.06,.94,.78),sunbreak);
 }
 `;
 const vertex=`uniform bool whitebird;
 attribute vec3 paint;attribute float kind;attribute vec2 labelUV;
 varying vec3 world,surfacePos,albedo;varying float typeId;varying vec2 decal;
 void main(){
  surfacePos=vec3(labelUV.x,position.y,-position.z);albedo=paint;typeId=kind;decal=uv;
  if(whitebird&&labelUV.y!=0.)decal+=vec2(-.5,labelUV.y);
  vec4 w=modelMatrix*vec4(position,1.);
  world=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;
 }`;
 const pixel=shade+`
 uniform sampler2D labels,spruce,dirt;
 varying vec3 world,surfacePos,albedo;varying float typeId;varying vec2 decal;
 void main(){
  float x=surfacePos.x,h=surfacePos.y,s=surfacePos.z,dist=length(world-cameraPosition);
  float k=typeId;
  float windTunnel=smoothstep(147.,156.,s)*(1.-smoothstep(265.,274.,s));
  float snow=mix(1.-smoothstep(126.,219.,s),1.-.18*smoothstep(240.,390.,s),alpine);
  float run=lamp(s-154.,10.);
  float bulbs=pulse(run*.323);
  vec3 ambient=overcast();
  vec3 light=ambient*(1.-.96*windTunnel)+windTunnel*(vec3(.036,.049,.059)+sodium*(.031+.24*bulbs));
  vec3 v=world-cameraPosition;
  // Wide, asymmetric pools cast by the low beams. The lamp position is
  // attached to the motorhome, independent of the player's current seat.
  float ahead=-world.x-4.2;
  float spread=max(1.44,1.16+.179*ahead);
  float beam=smoothstep(.6,5.,ahead)*(1.-smoothstep(15.,39.,ahead))*pulse(max(0.,abs(world.z)-1.45)/spread);
  beam*=1.-smoothstep(1.14,2.44+.02*max(0.,ahead),h);
  light+=vec3(.89,.851,.728)*beam*.52;
  float row=lamp(s-4.,22.);
  float wetLight=pulse(row*.167)*pulse((abs(x)-3.8)*.28)*(1.-windTunnel);
  light+=sodium*.28*wetLight;
  vec3 col=albedo*light;
  if(k<.5){
   vec2 p=vec2(x,s);
   vec3 gravel=texture2D(dirt,p*vec2(.2,.14)).rgb;
   float f=gravel.x,coarse=noise2(p*.78),salt=noise2(p*vec2(4.,.57));
   float edge=abs(x);
   float dust=snow*(.12+.86*smoothstep(2.54,5.1,edge+coarse*.69+salt*.44));
   dust+=snow*.19*pulse((x+salt*.23)*1.3);
   float track=pulse((abs(x+.024*sin(s*.73))-1.26)*2.47);
   vec3 road=mix(vec3(.029,.034,.04),vec3(.437,.493,.512),dust*(1.-.83*track));
   road*=.52+.5*f+.33*coarse+.23*salt;
   float filterSize=clamp(fwidth(x)*.57,.003,.065);
   float lines=1.-smoothstep(.065-filterSize,.065+filterSize,abs(edge-3.84));
   float dash=1.-smoothstep(.06-filterSize,.06+filterSize,abs(edge-2.73));
   dash*=1.-smoothstep(.68,.72,lamp(s,5.6));
   float mark=smoothstep(.21,.57,f+salt*.18);
   road=mix(road,mix(vec3(.76,.643,.35),vec3(.744,.765,.709),lines),mark*(lines+dash*.82));
   road*=1.-.42*smoothstep(4.,4.99,edge);
   col=road*light;
   // Puddles stretch sodium light along the line of sight, broken into
   // short specular strands across the wheel tracks.
   vec3 refl=texture2D(dirt,p*vec2(.47,1.4)).rgb;
   float liquid=(.21+.79*smoothstep(.13,.81,.65*coarse+.68*refl.x))*(1.-.78*dust);
   float smear=abs(x+.41*(refl.y-.45));
   float shine=pulse((smear-2.83)*1.2)*(.14+.86*pulse((run+refl.y-1.)*.38));
   col+=liquid*(sodium*(.064+.76*windTunnel)*shine+sodium*wetLight*.32);
   col+=(1.-windTunnel)*liquid*veil()*(.11+.37*smoothstep(4.,28.,dist))*(.75+.44*refl.x);
   col+=.116*beam*(.19+.47*f+.19*track)*vec3(.64,.66,.62);
   float mirror=abs(x+.61*(refl.r-.45));
   float sodiumPath=pulse((mirror-2.44)*1.87)*pulse((row+2.1*refl.r-.91)*.158);
   col+=liquid*sodium*(.034+.61*refl.r)*sodiumPath*(.3+.7*bay)*(1.-windTunnel);
   col*=1.-.3*pulse((edge-4.75)*1.91);
   float seams=1.-smoothstep(.013,.045,lamp(s,13.));col*=1.-.47*seams;
  }else if(k<1.5){
   vec2 q=vec2(s,x)+.13*h;
   float grain=texture2D(dirt,q*.077).r;
   float n=noise2(q*.151)*.47+.28*grain+.25*noise2(q*.54);
   col*=mix(.25,1.47,n);
   if(h<8.)col*=.72+.3*noise2(vec2(s*.43,x*.23));
  }else if(k<2.5){
   float a=s,t=h+max(h-3.42,0.)*.17-abs(x)*.47;
   vec2 q=vec2(a,t);
   float p=texture2D(dirt,q*.179).r;
   float damp=noise2(q*vec2(2.48,.159));
   float seam=smoothstep(.012,.044,lamp(s,2.5))*smoothstep(.016,.041,lamp(t,1.25));
   col*= (.52+.37*p+.45*damp)*(.47+.53*seam)*(.37+.63*smoothstep(0.,1.34,h));
   col+=windTunnel*sodium*(.063+.49*bulbs)*pulse((h-4.46)*1.3)*(.48+.6*damp);
   col+=beam*.058;
  }else if(k<3.5){
   vec2 p=vec2(s,x); float wave=noise2(p*vec2(.59,2.6)+clockRun*.54);
   col=veil()*mix(.22+.24*wave+.18*noise2(p*.47+clockRun*.25),.34+.22*wave+.14*noise2(p*.31+clockRun*.12),alpine);
   col+=sodium*mix(.47,.26,alpine)*pulse(lamp(s+wave*4.,22.)*.42)*wave*wave*(1.-.7*sunbreak);
   col+=sunbreak*vec3(1.15,.82,.44)*pow(wave,2.1)*.58;
  }else if(k<5.5){
   col=albedo*(k<4.5?1.:(.067+2.1*pow(max(0.,sin(4.48*clockRun)),3.)));
  }else if(k<6.5){
   vec4 tex=texture2D(labels,decal);col=tex.rgb*(light*.52+.38+beam*.72);
  }else if(k<7.5){
   vec4 leaf=texture2D(spruce,decal);if(leaf.a<.35)discard;
   col=albedo*(leaf.rgb+vec3(.012,.019,.025))*ambient;
   col*=.66+.56*smoothstep(1.,11.,h);
   col=mix(col,veil(),smoothstep(22.,78.,dist)*.38);
  }else if(k>9.5){
   // Falling water at the spillway, trailing foam at its foot.
   vec2 q=vec2(x*2.6,h*.4+clockRun*4.4);
   float fall=noise2(q)+.56*noise2(q*vec2(4.8,1.7));
   col=mix(vec3(.036,.056,.062),vec3(.61,.72,.76),satr(.49*fall+.36*exp(-max(0.,h+2.)*.8)))*ambient;
   col=mix(vec3(.044,.059,.063)*ambient,col,turbine);
   col+=turbine*vec3(.017,.028,.036)*fall;
  }else if(k>8.5){
   vec2 uv=vec2(x,h);
   float pane=.55+.28*noise2(uv*.8)+.12*texture2D(dirt,uv*.47).x;
   col=mix(vec3(.035,.059,.068)*ambient,albedo*pane,turbine);
  }else{
   vec3 n=abs(normalize(cross(dFdx(world),dFdy(world))));
   vec2 q=vec2(s*n.z+x*n.x+s*n.y,h+x*n.y);
   float stain=texture2D(dirt,q*.41).x;
   float lines=noise2(q*vec2(6.,.42));
   col*=.65+.4*stain+.25*lines;
   col=mix(col,vec3(.108,.045,.021)*light,.45*smoothstep(.66,.98,.75*lines+.37*stain));
   col+=.026*ambient*n.y;
   if(s>426.&&alpine>.5&&direction>0.){
    float pools=pulse((h-6.2)*.28)*(.3+.7*pulse(lamp(x+5.5,7.)*.48));
    col+=sodium*albedo*pools*(.33+.84*turbine);
   }
  }
  vec3 haze=mix(veil(),vec3(.036,.029,.021),inside*windTunnel);
  float f=fog(dist)*(1.-.46*windTunnel);
  if(k>3.5&&k<5.5)f*=.42+.58*smoothstep(52.,129.,dist);
  gl_FragColor=vec4(mix(col,haze,f),1.);
 }`;
 // Build a few indexed batches on demand, keeping GPU work local to
 // a 50 m stretch either side of the camera plus the distant silhouettes.
 function buildRoad(){
  let seed=594031;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const sides=[-1,1];
  const stage=group(skyScene),strip=group(stage),port=group(strip);
  const batch=()=>({chunks:new Map(),flares:[]}),commonBatch=batch(),harborBatch=batch();
  let {chunks,flares}=commonBatch;
  function select(layer){({chunks,flares}=layer)}
  const dirt=canvasMap(512,512,(c,w,h)=>{
   const p=c.createImageData(w,h);
   for(let i=0;i<p.data.length;i+=4){
    const v=rnd()*173+61;p.data.set([v,56+rnd()*198,v,255],i)
   }
   c.putImageData(p,0,0);
   for(let i=0;i<1940;i++){
    c.fillStyle=pick(['#dccbb544','#1c172c40','#fafbee44','#34394155']);c.fillRect(rnd()*w,rnd()*h,1+rnd()*2,1+rnd()*9)
   }
  });
  dirt.wrapS=dirt.wrapT=T.RepeatWrapping;
  const signs=[
   ['松 岭 检 查 站','K 07    /    NORTH PASS         ↓','#384741'],
   ['北 港 码 头','P 09    /    NORTH QUAY       ↓','#2c4146'],
   ['隧 道 内 禁 止 停 车','NO STOPPING     /     4.8 m','#374446'],
   ['沿 海 公 路','SERVICE ROAD     /     07','#534333'],
   ['白 鸟 湾','WHITEBIRD BAY     ↓','#335356'],
   ['请 减 速','SLOW    /    20','#775532'],
   ['隘 口 隧 道','PASS TUNNEL     /    1938','#303c3b'],
   ['泊 位  09','PIER    /    09','#354043'],
   ['枞林水电站','FIR DAM    /    03','#26423d'],
   ['坝顶检修路','SERVICE ROAD     /    03','#434c46']
  ];
  const labels=canvasMap(1024,1280,(c,w,h)=>{
   signs.forEach(([cn,en,bg],i)=>{
    const saved=seed;
    c.save();c.translate(i%2*512,Math.floor(i/2)*256);
    c.fillStyle=bg;c.fillRect(0,0,512,256);c.strokeStyle='#d5d2bb';c.lineWidth=4;c.strokeRect(11,12,490,232);
    c.textAlign='center';c.fillStyle='#f5f2dd';c.font='bold 66px Microsoft YaHei, sans-serif';c.fillText(cn,256,137,452);
    c.font='bold 28px monospace';c.fillText(en,256,201,453);
    for(let k=0;k<1650;k++){
      c.fillStyle=rnd()<.4?'#0e171743':'#77705939';c.fillRect(15+rnd()*482,16+rnd()*214,rnd()*4,rnd()*12)
    }c.restore();if(i>=8)seed=saved
   })
  });
  const spruce=canvasMap(1024,1024,(c,w,h)=>{
   for(let n=0;n<4;n++){
    c.save();c.translate(128+n*256,0);
    c.fillStyle='#3b3834';c.beginPath();c.moveTo(0,22);c.lineTo(-5,1013);c.lineTo(5,1013);c.fill();
    for(let j=0;j<185;j++){
     const y=884-j*4.67;
     const e=(j%2?-1:1)*(.38+.6*rnd())*(10+112*Math.pow(y/888,.68));
     const d=y+Math.abs(e)*(.18+.53*rnd());
     const tone=pick(['#1e2726','#29322e','#27342f','#23312d','#353f3a','#414a44']);
     c.lineWidth=4;c.strokeStyle=tone;c.beginPath();c.moveTo(0,y);c.lineTo(e,d);c.stroke();
     for(let k=0;k<20;k++){
      const p=rnd(),x=e*p,v=y+p*(d-y)+8*rnd(),a=(1.2-p)*(.42+.94*rnd())*(12+41*y/884);
      c.beginPath();c.moveTo(x,v);c.lineTo(x-6,v+a*.61);c.lineTo(x+(rnd()-.5)*21,v+a);c.lineTo(x+5,v+a*.4);c.fillStyle=tone;c.fill();
      if(rnd()<.64){
       c.fillStyle=pick(['#919b96','#bcc5be','#7d8883','#a5aea8']);
       c.fillRect(x-4,v-2,rnd()*10+1,1+rnd()*4)
      }
     }
    }c.restore()
   }
  });
  const mat=new T.ShaderMaterial({uniforms:{...uni,dirt:{value:dirt},labels:{value:labels},spruce:{value:spruce}},side:T.DoubleSide,vertexShader:vertex,fragmentShader:pixel});
  const tint=new Map();
  function color(k){
   if(Array.isArray(k))return k;
   if(!tint.has(k))tint.set(k,new T.Color(k).toArray());return tint.get(k)
  }
  function quad(a,b,c,d,shade,kind=8,uv=[0,0,1,1],factor=1,bayOffset=0){
   const n=Math.floor(a[2]/45);
   if(!chunks.has(n))chunks.set(n,{p:[],m:[],u:[],c:[],k:[],i:[]});
   const obj=chunks.get(n),base=obj.k.length,[r,g,bv]=color(shade);
   for(const [x,y,s] of [a,b,c,d]){
    obj.p.push(x+bend(s),y,-s);obj.m.push(x,bayOffset);obj.c.push(factor*r,factor*g,factor*bv);obj.k.push(kind)
   }
   const [u,v,u1,v1]=uv;obj.u.push(u,v,u1,v,u1,v1,u,v1);
   obj.i.push(base,base+1,base+2,base,base+2,base+3)
  }
  function box(x,y,s,w,h,l,c,k=8){
   const r=w*.5,t=h*.5,d=l*.5;
   let a=[x-r,y-t,s-d],b=[x+r,y-t,s-d],p=[x+r,y-t,s+d],q=[x-r,y-t,s+d],
       A=[x-r,y+t,s-d],B=[x+r,y+t,s-d],P=[x+r,y+t,s+d],D=[x-r,y+t,s+d];
   quad(a,b,B,A,c,k,undefined,.73);quad(q,p,P,D,c,k,undefined,.77);quad(A,B,P,D,c,k);
   quad(a,b,p,q,c,k,undefined,.43);quad(b,p,P,B,c,k,undefined,.62);quad(a,q,D,A,c,k,undefined,.87)
  }
  function bar(a,b,r,c,k=8){
   let n=V(...b).sub(V(...a)).normalize();
   const dir=n.clone().cross(Math.abs(n.z)>.92?V(0,1,0):V(0,0,1)).normalize().multiplyScalar(r);
   const axis=n.clone().cross(dir),edge=(p,i,j)=>V(...p).addScaledVector(dir,i).addScaledVector(axis,j).toArray();
   quad(edge(a,1,1),edge(a,-1,-1),edge(b,-1,-1),edge(b,1,1),c,k);
   quad(edge(a,-1,1),edge(a,1,-1),edge(b,1,-1),edge(b,-1,1),c,k,undefined,.74)
  }
  function sign(n,x,y,s,w,h,side=1){
   box(x,y,s,w+.055,h+.055,.105,0x403e3c);
   const u=n%2*.5,v=.8-.2*Math.floor(n/2),z=s-side*.057,r=side*w*.5;
   // North Quay and Pier 09 share the coast mesh. Only their signs shift to tile 4 on a Whitebird visit.
   const bayOffset=(n===1||n===7) ? .4-v : 0;
   quad([x-r,y-h/2,z],[x+r,y-h/2,z],[x+r,y+h/2,z],[x-r,y+h/2,z],0xffffff,6,[u+.002,v+.002,u+.498,v+.198],1,bayOffset)
  }
  const lamp=(x,y,s,size,c,blink=false)=>flares.push({x:x+bend(s),y,s,size,c,blink});
  const amber=[3.3,1.55,.52],white=[2.4,2.61,2.89],red=[3.9,.26,.045],green=[.17,3.,1.43];
  const steel=0x686967,iron=0x3b4141,cement=0x8b8f89,oxide=0x844632,ice=0xd2d9d7;
  function cone(x,s){
   box(x,.05,s,.48,.1,.48,iron);
   const corner=(i,h)=>[x+Math.sin(tau*i/10)*(.202-.205*h),.1+h,s+Math.cos(tau*i/10)*(.202-.205*h)];
   for(let i=0;i<10;i++)for(let h=0;h<5;h++){
    const a=h*.144,b=a+.144;
    quad(corner(i,a),corner(i+1,a),corner(i+1,b),corner(i,b),h%2?0xddd9b9:0xb94c28,8,undefined,.73+.25*Math.sin(.628*i))
   }
  }
  // Two levels of roadway, with the last section carried above the harbour.
  for(let s=-120;s<length+120;s+=2){
   if(s===436)select(harborBatch);
   quad([-5,0,s],[5,0,s],[5,0,s+2],[-5,0,s+2],ice,0);
   for(let j of sides){
    if(s<150){
     const height=(n,t)=>.95+Math.cos(.23*t)*.32+Math.sin(.34*t+n)*.18+Math.cos(.46*t)*.26;
     const p=(i,z)=>[[4.98*j,-.05,z],[6.5*j,.34+.38*height(1,z),z],[10*j,height(2,z),z],[19*j,2+2.35*height(3,z),z],[49*j,7*height(4,z),z]][i];
     for(let i=0;i<4;i++)quad(p(i,s),p(i+1,s),p(i+1,s+2),p(i,s+2),ice,1)
    }else if(s>=270){
     const w=j*5;
     quad([w,0,s],[w,-4.2,s],[w,-4.2,s+2],[w,0,s+2],cement,2);
     quad([w,-2.35,s],[j*144,-2.35,s],[j*144,-2.35,s+2],[w,-2.35,s+2],ice,3)
    }
    if(s<enter||s>=leave){
     box(j*4.76,.51,s,.103,1.04,.13,steel);
     box(j*4.74,.74,s, .158,.29,2.016,steel);
     box(j*4.74,.904,s,.17,.042,2.014,s<enter?ice:cement);
     if(s%6===0)box(j*4.685,1.028,s,.15,.12,.09,[1.33,.633,.172],4)
    }
   }
  }
  select(commonBatch);
  // Foothill forest. Each tree is a pair of crossed, alpha-tested boughs.
  for(let j of sides)for(let i=0;i<272;i++){
   const s=-97+260*rnd(),x=j*(7.2+32*rnd()**1.8);
   if(Math.abs(s-62)<4.1&&Math.abs(x)<11)continue;
   const n=Math.floor(4*rnd()),h=6+14*rnd(),y=Math.abs(x)*.081-1.46,c=pick([0x98aaaa,0xd2deda,0xb6c7c8]);
   if(Math.abs(x)<15)bar([x,-.23,s],[x,y+h*.5,s],.123,0x392f28);
   for(let a of [0,Q]){
    const w=h*(.095+rnd()*.061),dx=w*Math.cos(a+.527),ds=w*Math.sin(a+.527);
    quad([x-dx,y,s-ds],[x+dx,y,s+ds],[x+dx,y+h,s+ds],[x-dx,y+h,s-ds],c,7,[n*.25+.002,0,n*.25+.248,1])
   }
  }
  for(let s=-40;s<530;s+=22){
   if(s===444)select(harborBatch);
   if(s>146&&s<274)continue;
   for(let j of sides){
    const x=j*5.12;
    box(x,3.51,s,.124,7.14,.134,iron);
    box(x,.62,s,.27,1.25,.26,steel);box(x,1.17,s,.29,.15,.28,0xc69f55);
    box(x-j*.92,7.04,s,1.83,.13,.143,iron);
    bar([x,6.22,s],[x-j*1.33,7.04,s],.056,iron);
    box(x-1.71*j,6.94,s,.77,.18,.47,steel);
    box(x-1.71*j,6.82,s,.67,.077,.424,amber,4);lamp(x-1.71*j,6.78,s,3.31,amber);
    if(j<0&&s<130){
     for(let d of [-.52,.52]){
      box(x,6.63,s,.116,.144,1.23,iron);
      const pos=t=>[x+d,6.65-.81*Math.sin(pi*t),s+22*t];
      for(let n=0;n<9;n++)bar(pos(n/9),pos((n+1)/9),.016,iron)
     }
    }
   }
  }
  select(commonBatch);
  // Closed toll lanes either side of the surviving inspection lane.
  function fence(x,y,s,w,j){
   box(x,y,s,w,.434,.28,0xb8af99);
   for(let a=-w/2;a<w/2-.34;a+=.54)for(let d of sides){
    const z=s+d*.145;
    quad([x+a,y-.216,z],[x+a+.24,y-.216,z],[x+a+.51,y+.216,z],[x+a+.27,y+.216,z],0x9e3b20)
   }
   for(let d of sides){
    box(x+d*w*.39,y-.48,s,.125,.92,.14,iron);box(x+d*w*.39,.094,s,.513,.157,.714,steel);
    box(x+d*w*.39,y+.338,s,.16,.19,.16,red,5);lamp(x+d*w*.39,y+.34,s,.993,red,true)
   }
  }
  for(let s of [62,378]){
   if(s===378)select(harborBatch);
   for(let j of sides){
    const x=4.23*j;
    for(let a of sides){
     box(x,3.54,s+a*.385,.251,7.08,.253,iron);
     box(x,.81,s+a*.385,.426,1.62,.414,cement);
     for(let i=0;i<7;i++)bar([x,1.44+i*.741,s+.37],[x,2.17+i*.741,s-.37],.063,steel);
     box(0,5.74,s+a*.385,9,.173,.147,steel);box(0,6.92,s+a*.385,9,.173,.147,steel);
     box(x,7.31,s,.165,.36,.175,red,5);lamp(x,7.45,s,2.34,red,true)
    }
    const side=1.21*j;
    box(side,5.47,s,.84,.41,.43,iron);box(side,5.47,s,.16,.244,.451,green,4);lamp(side,5.48,s,1.63,green);
    for(let i=0;i<8;i++)bar([-4.4+i*1.1,5.75,s+j*.38],[-3.3+i*1.1,6.92,s+j*.38],.052,iron);
    if(j<0)sign(s<100?3:1,0,6.34,s+.53,4.48,1.68,-1);
    else sign(s<100?0:7,0,6.34,s-.53,4.48,1.68);
    fence(3.82*j,.85,s-4.5,2.54,j);fence(3.84*j,.85,s+3.83,2.51,j);
    for(let a of sides)for(let i=0;i<4;i++){
     const p=3.6*j+j*i*.163,q=s+a*(7.5+i*2.42);
     cone(p,q)
    }
    const b=6.27*j;
    box(b,1.75,s,2.48,3.5,4.8,cement);box(b,3.53,s,2.95,.214,5.2,iron);box(b,3.7,s,2.95,.14,5.2,s<100?ice:steel);
    box(b,2.25,s,2.52,1.18,4.821,j>0?[.62,.329,.128]:[.035,.049,.058],4);
    for(let a of sides){
     for(let l of [-1,0,1])box(b+l*1.14,2.25,s+2.43*a,.064,1.24,.068,iron);
     for(let y of [1.64,2.57,2.86])box(b,y,s+2.43*a,2.61,.046,.073,iron);
     box(b,1.53,s+2.46*a,2.65,.089,.41,steel);
     box(b,2.96,s+2.58*a,2.73,.084,.608,iron)
    }
    for(let n=0;n<6;n++)box(b-1.27*j,2.28,s+2.25-.892*n,.09,1.27,.084,iron);
    box(b-1.37*j,3.22,s,.27,.12,1.23,amber,4);lamp(b-1.41*j,3.14,s,1.55,amber)
   }
  }
  // Tunnel faces are closed rings with a shallow curved crown. Sodium
  // pools on the walls, puddles and ceiling share the same spacing.
  select(commonBatch);
  function arch(i,s,r=0){
   const a=pi*i/18;return [-(5.25+r)*Math.cos(a),3.4+(3.43+r)*Math.sin(a),s]
  }
  for(let j of sides){
   const s=j<0?enter:leave;
   for(let i=0;i<18;i++){
    const a=arch(i,s,.46),b=arch(i+1,s,.46);
    quad(arch(i,s),arch(i+1,s),b,a,cement);
    quad(a,b,[b[0],19,s],[a[0],19,s],0x676c68,1);
    bar(arch(i,s-.024*j),arch(i+1,s-.024*j),.17,0x4d514e);
    if(i%2===1)bar(arch(i,s+.055*j,.35),arch(i+1,s+.055*j,.35),.09,0xdcc479);
   }
   for(let n of sides){
    box(5.46*n,1.75,s,.44,3.5,.54,cement);
    box(24.77*n,9.31,s-j*5,38.13,19.27,9.99,0x626866,1);
    box(n*4.22,1.42,s+6*j,.097,2.89,.115,iron);sign(5,n*4.22,2.54,s+6.18*j,1.4,.87,-j);
    lamp(3.1*n,5.63,s+.33*j,2.03,amber);box(3.1*n,5.63,s+.33*j,.27,.13,.15,amber,4)
   }
   sign(6,0,8.31,s+j*.14,4.57,1.34,-j);
   sign(2,0,5.97,s+4*j,3.71,.82,-j);
   for(let n of sides)bar([1.62*n,6.17,s+j*4],[2.16*n,7.31,s],.036,iron);
  }
  for(let s=enter;s<leave;s+=2.5){
   const q=Math.min(s+2.5,leave);
   for(let i=0;i<18;i++)quad(arch(i,s),arch(i+1,s),arch(i+1,q),arch(i,q),0x8d928d,2);
   for(let j of sides){
    quad([5.25*j,0,s],[5.25*j,3.42,s],[5.25*j,3.42,q],[5.25*j,0,q],0xb2afa9,2);
    for(let y of [.46,1.35,1.48,2.97,3.12,3.31])box(5.12*j,y,(s+q)*.5,.133,.095,q-s,y<2?0xcb8c48:iron);
    box(4.93*j,.229,(s+q)*.5,.777,.468,q-s,cement);
    box(4.533*j,.383,s,.053,.139,.378,[1.532,.61,.17],4);
   }
  }
  for(let s=154;s<leave;s+=10){
   for(let i=0;i<18;i++)bar(arch(i,s,-.052),arch(i+1,s,-.052),.081,steel);
   for(let j of sides){
    const x=4.52*j;
    box(x,4.62,s,.53,.36,2.12,iron);box(x-.145*j,4.525,s,.261,.237,1.91,amber,4);lamp(x-.263*j,4.517,s,3.87,amber);
    if(s%30===4){
     box(5.018*j,1.719,s,.27,1.928,1.12,oxide);box(4.89*j,2.84,s,.24,.26,.573,green,4);lamp(4.86*j,2.8,s,1.25,green)
    }
   }
  }
  select(harborBatch);
  // Gantry cranes, suspended loads, harbour breakwater and pier lights.
  for(let j of sides){
   for(let n=0;n<6;n++){
    const s=296+n*37+(j>0?8:-1),x=j*(18+rnd()*16);
    for(let d=-16;d<=16;d+=2)box(x,-.28,s+d,17.4,4.29,2.002,cement,2);
    const quay=x-j*8.73;
    // Stone apron, fenders and amber work lights seen from the desk.
    for(let d=-16;d<=16;d+=2)box(quay,1.76,s+d,.32,.34,2.008,steel);
    for(let i=-16;i<=16;i+=4){
     box(quay,1.18,s+i,.54,1.32,.59,iron);
     box(quay,-.58,s+i,.77,2.53,.79,0x2b3234);
     box(quay,2.43,s+i,.1,1.11,.12,steel);
     box(quay-j*.29,1.77,s+i,.22,.23,.61,0xd69641);
     if(!(i%8)){
      box(quay,3.11,s+i,.26,.37,.26,amber,4);lamp(quay,3.12,s+i,1.97,amber)
     }
    }
    for(let y of [2.37,2.93])for(let d=-14;d<16;d+=4)box(quay,y,s+d,.082,.082,4.007,steel);
    for(let a of sides){
     const wire=t=>[quay-j*(.1+t),2.38-3.41*Math.sin(pi*t),s+a*(4+8*t)];
     for(let k=0;k<12;k++)bar(wire(k/12),wire((k+1)/12),.049,iron)
    }
    for(let a of sides){
     for(let m of sides){
      const base=[x+a*5.82,1.87,s+m*4.73],top=[x+a*2.87,15.51,s+m*3.36];
      bar(base,top,.48,oxide);bar(base,[x-a*2.87,15.5,s+m*3.36],.12,steel);
      box(base[0],2.59,base[2],1.78,1.71,2.86,iron);
      box(x+a*3,19.83,s+m*3.33,.544,9.21,.611,iron);
      bar([x+a*3,24.36,s+m*3.33],[x+a*13,16.3,s+m*3.33],.074,iron)
     }
     for(let y of [15.67,17.07])box(x,y,s+a*3.36,29.21,.451,.476,oxide);
     for(let i=0;i<16;i++)bar([x-14.6+i*1.82,15.78,s+a*3.36],[x-12.78+i*1.82,17.05,s+a*3.36],.117,steel);
     for(let d of sides)bar([x-10*j+d*.38,15.4,s+a*1.11],[x-10*j+d*.38,8.47,s+a*1.11],.038,iron);
     box(x+a*3,24.41,s,.54,.51,7.5,steel);
     lamp(x+a*3,24.91,s,3.5,red,true);lamp(x+a*14.46,16.23,s,2.64,amber)
    }
    box(x-10*j,8.03,s,2.44,1.35,6.28,oxide);
    box(x-j*6,14.43,s,3.28,2.48,4.6,steel);box(x-j*6,14.94,s,3.341,.898,4.65,[.97,.482,.228],4);lamp(x-j*7.7,14.92,s,3.6,amber);
    for(let m=0;m<3;m++)for(let i=0;i<3;i++){
     const a=x+2.79*j*(i-1),p=s+7.3+m*6.6;
     for(let l=0;l<1+Math.floor(3*rnd());l++){
      const y=3.18+2.59*l;
      box(a,y,p,2.63,2.57,6.44,pick([0x5d7374,0x893f26,0x9b7041,0x4d635d]));
      for(let d of sides)box(a,y+d*1.16,p,2.69,.102,6.5,iron);
      if(i===0)for(let v=-3;v<3;v+=.42)box(a-1.323*j,y,p+v,.031,2.45,.063,steel)
     }
    }
   }
  }
  // Beacons flank the two safe stopping points.
  for(let [s,id,side] of [[-19,0,-1],[441,1,1]]){
   select(s<0?commonBatch:harborBatch);
   for(let j of sides){
    box(3.71*j,2.66,s,.139,5.45,.14,iron);
    box(3.71*j,5.45,s,.63,.33,.42,amber,4);lamp(3.71*j,5.45,s,4.55,amber);
    fence(3.68*j,.853,s+3.28*side,3.24);
    if(j>0)sign(id,3.71*j,3.65,s-.14*side,3.37,1.58,side)
   }
   fence(0,.857,s+4.61*side,4.33)
  }
  let haloMaterial;
  function upload(parent){
   for(const b of chunks.values()){
    const geo=new T.BufferGeometry();
    for(let [a,key,size] of [['position','p',3],['paint','c',3],['uv','u',2],['kind','k',1],['labelUV','m',2]])geo.setAttribute(a,new T.Float32BufferAttribute(b[key],size));
    geo.setIndex(b.i);
    const o=new T.Mesh(geo,mat);parent.add(o)
   }
   chunks.clear();
   // Halos are in world space and depth tested against portal rings and traffic.
   if(!flares.length)return;
   const points=new T.BufferGeometry();
   points.setAttribute('position',new T.Float32BufferAttribute(flares.flatMap(f=>[f.x,f.y,-f.s]),3));
   points.setAttribute('beacon',new T.Float32BufferAttribute(flares.flatMap(f=>[...f.c,f.blink?-f.size:f.size]),4));
   haloMaterial??=new T.ShaderMaterial({uniforms:{...uni,px:surfacePx},transparent:true,blending:T.AdditiveBlending,depthWrite:false,vertexShader:shade+`
    attribute vec4 beacon;uniform vec2 px;varying vec3 glow;
    void main(){
     vec4 v=modelViewMatrix*vec4(position,1.);
     float d=length(v.xyz);v.xyz*=max(.82,1.-.39/max(.1,d));
     gl_Position=projectionMatrix*v;
     gl_PointSize=clamp(px.y*abs(beacon.a)/max(.15,-v.z),2.,183.);
     glow=beacon.rgb*(1.-smoothstep(40.,116.,d))*(beacon.a<0.?.03+pow(max(0.,sin(4.48*clockRun)),3.):1.);
    }`,fragmentShader:`varying vec3 glow;
    void main(){
     vec2 q=gl_PointCoord-.5;float r=dot(q,q);
     gl_FragColor=vec4(glow*(.065*exp(-21.*r)+.234*exp(-215.*r)+1.65*exp(-2270.*r)+.055*exp(-abs(q.y)*140.-abs(q.x)*8.)),1.);
    }`});
   parent.add(new T.Points(points,haloMaterial));
   flares.length=0;
  }
  upload(port);
  select(commonBatch);upload(strip);
  // The same road stays cached across trips. Build the inlet only on the
  // first inbound run. No second camera, render pass or travel settlement.
  let dam,wheel;
  function destination(inbound){
   port.visible=!inbound;
   if(inbound&&!dam){
    dam=group(strip);
    const tools={bend,quad,box,bar,lamp,sign,amber,white,red,iron,steel,cement,oxide,ice};
    buildDamValley(tools);
    const rotor=buildDamStation(tools);
    upload(dam);
    wheel=group(dam);rotor.draw();upload(wheel);
    wheel.position.set(rotor.x+bend(rotor.s),rotor.y,-rotor.s);
    for(const mesh of wheel.children)mesh.position.copy(wheel.position).multiplyScalar(-1)
   }
   if(dam)dam.visible=inbound;
   if(wheel)wheel.rotation.z=0
  }
  function spin(angle){if(wheel)wheel.rotation.z=angle}
  const dome=new T.Mesh(new T.SphereGeometry(159,48,30),new T.ShaderMaterial({uniforms:{...uni,mountain:{value:forest},pier:{value:bayPlates}},side:T.BackSide,vertexShader:geomV,fragmentShader:shade+`
   uniform sampler2D mountain,pier;varying vec3 wp;
   void main(){
    vec3 d=normalize(wp-cameraPosition);
    float az=atan(d.z,-d.x)-heading,h=asin(d.y);
    float u=.014+.972*abs(1.-mod(1.5-.31831*az,2.));
    vec3 snow=texture2D(mountain,vec2(u,.5+.5*clamp(.514+h,.013,.986))).rgb;
    vec3 coast=texture2D(pier,vec2(u,.5*clamp(.375+h,.011,.991))).rgb;
    vec3 a=mix(snow,coast,bay)*mix(vec3(1.14),vec3(.043,.066,.128),evening);
    float n=noise2(vec2(az*6.+clockRun*.11,h*7.));
    a=mix(a,veil()*(.41+.33*n),smoothstep(.31,.56,h));
    a=mix(a,veil(),.19+.56*(1.-smoothstep(-.17,.23,h)));
    gl_FragColor=vec4(a,1.);
   }`}));
  stage.add(dome);
  const spray=new T.BufferGeometry(),coords=[];
  for(let n=0;n<4820;n++){
   const p=[rnd()*34,rnd()*14,rnd()*23];coords.push(...p,...p)
  }
  spray.setAttribute('position',new T.Float32BufferAttribute(coords,3));
  const weather=new T.LineSegments(spray,new T.ShaderMaterial({uniforms:uni,depthWrite:false,transparent:true,vertexShader:shade+`
   varying float alpha;
   void main(){
    float flake=fract(position.x*21.),tail=float(gl_VertexID%2);
    vec3 q=position;
    q.x=mod(q.x+direction*km+clockRun*(.9+flake),34.)-23.;
    q.y=mod(q.y-clockRun*mix(2.34,11.,bay)*(1.+.53*flake),14.)-3.;
    q.z+=sin(clockRun*1.66+flake*45.)*.77-11.5;
    q+=tail*vec3(-.014-speed*mix(.0021,.012,bay),mix(.027,.212,bay),.018);
    float d=length(q-cameraPosition);
    float s=km-q.x*direction;
    float cover=smoothstep(145.,150.,s)*(1.-smoothstep(271.,276.,s));
    alpha=(1.-cover)*(1.-smoothstep(4.,21.,d))*(1.-evening*.58)*mix(.56,.124,bay)*(.62+.38*flake)*(1.-sunbreak*.96);
    if(abs(q.z)<2.&&abs(q.x)<5.81)alpha=0.;
    gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);
   }`,fragmentShader:`varying float alpha;void main(){gl_FragColor=vec4(.85,.9,.94,alpha);}`}));
  weather.frustumCulled=false;weather.renderOrder=3;skyScene.add(weather);
  return {stage,strip,weather,destination,spin}
 }
 const panel=document.createElement('div');panel.hidden=true;panel.id='runPanel';
 panel.innerHTML=`<style>
 #runPanel{position:fixed;inset:0;pointer-events:none;text-shadow:0 1px 6px #020608cc;--edge:clamp(17px,3vw,48px);background:linear-gradient(#0b161ba3,transparent 20%,transparent 77%,#0b1117a1);z-index:2}
 #runPlace,#runKeys{position:absolute;left:var(--edge);right:var(--edge);display:flex;align-items:center;gap:10px}
 #runPlace{top:var(--edge)}#runKeys{bottom:var(--edge)}
 #runName{font:clamp(18px,1.6vw,26px) var(--serif);letter-spacing:.1em}
 #runPhase{font-size:12px;letter-spacing:.135em;color:#eee2ce;margin-top:7px}
 #runPanel button{pointer-events:auto}#runSkip,#runHint{margin-left:auto}
 #runHint{font-size:13px;color:#f0e8d9}
 #runStill[aria-pressed=true]{border-color:#ebd7a891;color:#ebd5aa}
 #runProgress{position:absolute;bottom:0;height:3px;background:#e5c68e;opacity:.84;width:100%;transform-origin:left;transform:scaleX(0)}
 #runCaption{position:absolute;bottom:calc(var(--edge) + 56px);left:50%;transform:translateX(-50%);max-width:min(680px,90vw);padding:10px 20px;border-radius:10px;background:#141a18cc;border:1px solid #edce9b45;backdrop-filter:blur(10px);color:#f7edd9;font:15px/1.65 var(--serif);letter-spacing:.06em;text-align:center;transition:opacity .6s}
 @media(max-width:725px),(max-height:530px){#runHint,#runPanel kbd{display:none}#runPanel .btn{padding:0 10px;font-size:13px;height:38px;gap:7px}#runKeys{gap:7px}#runPhase{font-size:11px;letter-spacing:.03em}#runPanel{--edge:14px}#runCaption{font-size:13px;padding:8px 14px}}
 </style><div id="runPlace"><div><div id="runName"></div><div id="runPhase"></div></div><button class="btn" id="runSkip">跳过旅途<kbd>Esc</kbd></button></div>
 <div id="runCaption" hidden></div>
 <div id="runKeys"><button class="btn" id="runView" title="切换机位（1 驾驶座，2 窗边书桌，3 沙发）"></button>
 <button class="btn" id="runStill">稳定镜头 <kbd>V</kbd></button><button class="round" id="runAudio" title="环境声音 M"></button><span id="runHint">拖动环视　·　1 – 3 选座　·　H 隐藏界面</span></div>
 <div id="runProgress"></div>`;
 body.append(panel);
 let highway,from,inbound=false,runningUnit=false,reverse=false,alpineRoad=false,whitebirdMode=false,runAt=0,view=0,hold=false,hidden=false,closing=false,cut=0,grip,stamp,phase='',captionText='',whitebirdShot='';
 const whitebirdLines=[
  [0,'白姨 · 山脊电台：「七号车，山上的雾散了一点。路上的热茶别凉了。」'],
  [12,'阿川 · 北港灯船：「潮水退下去了。孩子们在甲板上挥手呢，顺风。」'],
  [24,'林工 · 枞林机房：「三座中继站都在线。前面隧道出去，就是白鸟湾了。」'],
  [35,'白鸟湾，靠窗。暴雪过后，海面第一次亮起暖金色的光。']
 ];
 const warmDawn=new T.Color(0xffd296);
 let rubberNoise,brush;
 function releaseBrush(){
  if(!brush)return;
  const {source,gain}=brush,now=source.context.currentTime;
  gain.gain.setTargetAtTime(0,now,.009);source.stop(now+.052);brush=null
 }
 function rub(phase){
  // Use the existing room bus. One stoppable source follows the actual
  // stroke, so neither skip nor mute can leave a queued return stroke.
  const room=catBus();
  if(!room||phase<=0||phase>=1||closing)return releaseBrush();
  const ctx=room.context,now=ctx.currentTime;
  if(!brush){
   if(!rubberNoise){
    rubberNoise=ctx.createBuffer(1,24000,24000);
    const samples=rubberNoise.getChannelData(0);
    for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
   }
   const source=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain(),pan=ctx.createStereoPanner();
   source.buffer=rubberNoise;source.loop=true;filter.type='bandpass';filter.frequency.value=645;filter.Q.value=1.65;gain.gain.value=0;
   source.connect(filter).connect(gain).connect(pan).connect(room);
   source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect();pan.disconnect()};
   source.start();brush={source,filter,gain,pan}
  }
  const speed=Math.abs(Math.sin(tau*phase));
  const range=1/(1+.37*Math.hypot(cam.position.x+5.6,cam.position.z));
  brush.filter.frequency.setTargetAtTime((phase<.5?470:395)+speed*312,now,.041);
  brush.gain.gain.setTargetAtTime(range*(.006+.053*speed),now,.034);
  brush.pan.pan.setTargetAtTime(view?.12:(api.sweep/1.89-.5)*.47,now,.046)
 }
 const views=['driver','desk','sofa'];
 function seat(index){
  view=index;player=views[index];
  const ar=[...destinations[player]];
  if(!index){ar[1]=1.422;ar[3]=Q-.066;ar[4]=-.064;ar[5]=59}
  if(index===1){ar[3]=.16;ar[4]=-.072}
  if(index===2){ar[3]=.89;ar[4]=-.09}
  place(ar);clear();grip=null;
  $('runView').innerHTML=svg('seat')+names[player]+' <kbd>C</kbd>'
 }
 function change(index){
  if(closing||view===index)return;
  clearTimeout(cut);$('matte').classList.add('black');
  cut=setTimeout(()=>{seat(index);$('matte').classList.remove('black')},215)
 }
 function showButtons(){
  $('runStill').setAttribute('aria-pressed',String(hold));
  $('runAudio').setAttribute('aria-label',muted?'开启声音':'静音');
  $('runAudio').innerHTML=svg(muted?'mute':'sound')
 }
 function start(origin,mode=''){
  if(api.active)return;
  sealForDrive();
  from=origin;
  whitebirdMode=mode==='whitebird';uni.whitebird.value=whitebirdMode;
  alpineRoad=!whitebirdMode&&((origin===0&&S.site===2)||(origin===2&&S.site===0));
  inbound=alpineRoad&&origin===0;
  // 'unit' only installs the console. The wheel starts on grid connection.
  runningUnit=inbound&&S.cove?.town===true;
  uni.turbine.value=+runningUnit;
  reverse=!whitebirdMode&&(origin===1||(origin===2&&S.site===0));
  api.active=true;closing=false;runAt=0;phase='';captionText='';whitebirdShot='';
  $('hud').hidden=true;$('toast').classList.remove('live');
  $('runName').textContent=whitebirdMode?regions[origin][0]+' → 白鸟湾 · 靠窗':regions[origin][0]+' → '+regions[S.site][0];
  $('runProgress').style.transform='scaleX(0)';
  $('runPhase').textContent='07　/　准备出发';
  $('runCaption').hidden=!whitebirdMode;$('runCaption').textContent='';
  hidden=panel.hidden=false;
  hold=$('steady').checked;showButtons();seat(0);canvas.focus();
  $('matte').classList.add('black');
  try{
   if(!highway)highway=buildRoad();
   highway.destination(inbound);
   highway.stage.visible=highway.weather.visible=true;
   stamp=performance.now();setCabSpeed(0);audiomix()
  }catch(err){
   console.error(err);finish();return
  }
  cut=setTimeout(()=>$('matte').classList.remove('black'),335)
 }
 function captureWhitebird(){
  try{
   draw();
   const c=document.createElement('canvas');c.width=Math.min(960,canvas.width);c.height=Math.round(c.width*canvas.height/canvas.width);
   c.getContext('2d').drawImage(canvas,0,0,c.width,c.height);
   whitebirdShot=c.toDataURL('image/jpeg',.86)
  }catch{}
 }
 function finish(){
  if(!api.active||closing)return;closing=true;releaseBrush();
  const wasWhitebird=whitebirdMode;
  // Skipping from the checkpoint or tunnel still needs the actual coastal
  // scene. Advance the presentation clock only, before exporting the card.
  if(wasWhitebird&&!whitebirdShot&&highway){
   runAt=36.7;
   for(const arm of movingWipers)arm.rotation.z=0;
   api.sweep=0;
   roadFrame()
  }
  clearTimeout(cut);$('matte').classList.add('black');
  cut=setTimeout(()=>{
   if(highway)highway.stage.visible=highway.weather.visible=false;
   far.visible=true;api.active=S.travel=false;api.sweep=api.speed=api.tunnel=api.hydro=0;whitebirdMode=false;uni.whitebird.value=false;uni.sunbreak.value=0;
   wet=climate.value=+rain;nightFade=horizon.night.value=dusk();
   for(let a of movingWipers)a.rotation.z=0;setCabSpeed(-1);
   panel.hidden=true;$('runCaption').hidden=true;$('hud').hidden=false;grip=null;release();
   place(destinations[player]);ui();canvas.focus();lights();audiomix();cue(wasWhitebird?'broadcast':'latch');
   $('matte').classList.remove('black');
   if(wasWhitebird){
    if(!storedTrip&&whitebirdUnlocked(S))roadAction('whitebird');
    api.whitebirdShot=whitebirdShot;
    showBook('whitebird');
    if(!storedTrip&&!fieldTrial&&!savedOK)sayRoad('本次到访未能保存，原旅程已保留。请先到旅记备份。',true);
   }else if(inbound)msg(runningUnit?'枞林水电站　·　水轮还在转，机房的灯亮着。':'枞林水电站　·　水轮停在雪里，坝灯照着停车位。',4700);
   else msg('已抵达'+regions[S.site][0]+'　·　按 X 体验末日，C 起身',4700)
  },230)
 }
 function actRun(code){
  if(!api.active||closing)return;
  canvas.focus();
  if(code==='Escape')return finish();
  if(code==='KeyC')change((view+1)%views.length);
  if(/^Digit[123]$/.test(code))change(+code.at(-1)-1);
  if(code==='KeyV'){hold=!hold;showButtons()}
  if(code==='KeyM'){soundToggle();showButtons()}
  if(code==='KeyH')panel.hidden=hidden=!hidden;
  if(code==='KeyF')$('fs').click();
 }
 for(const [id,code] of Object.entries({runSkip:'Escape',runStill:'KeyV',runView:'KeyC',runAudio:'KeyM'}))$(id).onclick=()=>actRun(code);
 addEventListener('keydown',e=>{
  if(!api.active||e.ctrlKey||e.metaKey||e.altKey||e.code==='Tab'||(e.code==='Enter'&&e.target.closest?.('#runPanel')))return;
  e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)actRun(e.code)
 },true);
 canvas.addEventListener('pointerdown',e=>{
  if(!api.active)return;
  if(hidden)panel.hidden=hidden=false;
  grip={id:e.pointerId,x:e.clientX,y:e.clientY};canvas.setPointerCapture(e.pointerId)
 });
 canvas.addEventListener('pointermove',e=>{
  if(!api.active||!grip||grip.id!==e.pointerId)return;
  const scale=2.06/Math.max(457,Math.min(innerHeight,1150));
  yaw=clamp(yaw-(e.clientX-grip.x)*scale,lockX-1.69,lockX+1.69);
  pitch=clamp(pitch-(e.clientY-grip.y)*scale,-1.16,1.22);grip.x=e.clientX;grip.y=e.clientY
 });
 canvas.addEventListener('lostpointercapture',()=>grip=null);
 document.addEventListener('visibilitychange',()=>{if(api.active)stamp=performance.now();if(document.hidden)releaseBrush()});
 function travelled(u){
  return vmax*(u<7?u*u/14:u>35?35-(42-u)*(42-u)/14:u-3.5)
 }
 // Publish this frame's exact angle before weather-clock.js updates the
 // contact texture. Complete a stroke or park through the tunnel instead
 // of multiplying the blade angle by a changing tunnel-light intensity.
 animators.unshift(()=>{
  if(!api.active||!highway)return;
  const now=performance.now();
  runAt+=Math.min(.42,(now-stamp)*.001);stamp=now;
  const period=3.16,duration=period/1.88;
  const start=.482+period*Math.floor((runAt-.482)/period);
  const before=reverse?length-leave-5:enter-5,after=reverse?length-enter+5:leave+5;
  const clear=travelled(clamp(start+duration-1.5,0,42))<before||(!whitebirdMode&&travelled(clamp(start-1.5,0,42))>after);
  const phase=clear&&start>=0&&start+duration<43.5?(runAt-start)/duration:0;
  api.sweep=phase>0&&phase<1?1.89*Math.sin(pi*phase)**2:0;
  for(const arm of movingWipers)arm.rotation.z=-api.sweep;
  rub(phase)
 });
 // Smooth acceleration and braking, plus a two second parking hold. The
 // final position and saved expenses do not depend on frame rate or skipping.
 function roadFrame(){
  if(!api.active||!highway)return;
  const u=clamp(runAt-1.5,0,42),sign=reverse?-1:1;
  const v=vmax*Math.min(1,u/7,(42-u)/7);
  const distance=travelled(u);
  const s=reverse?length-distance:distance,turn=Math.atan(.5*(bend(s+1)-bend(s-1)));
  const tunnel=smooth(enter-5,enter+6,s)*(1-smooth(leave-6,leave+5,s));
  const bay=alpineRoad?.08+.1*smooth(158,253,s):smooth(158,253,s);
  const clearSky=whitebirdMode?smooth(258,332,s):0;
  const twilight=whitebirdMode?dusk()*(1-clearSky):dusk();
  far.visible=false;
  highway.stage.rotation.y=sign*Q+turn;
  highway.strip.position.set(-bend(s),-.92,s);
  if(runningUnit)highway.spin(-runAt*.42);
  api.hydro=runningUnit?smooth(367,420,s):0;
  uni.km.value=s;uni.bay.value=bay;uni.alpine.value=alpineRoad?1:0;uni.sunbreak.value=clearSky;uni.inside.value=api.tunnel=tunnel;uni.speed.value=api.speed=v;
  uni.clockRun.value=runAt;uni.evening.value=twilight;uni.heading.value=turn;uni.direction.value=sign;
  wet=climate.value=(alpineRoad?.14:lerp(.16,.863,bay))*(1-.924*tunnel)*(1-clearSky*.95);
  const pass=1-Math.abs(((s-154+1000)%10)-5)*.2;
  hemi.intensity*=1-.81*tunnel+clearSky*.45;day.intensity*=1-.97*tunnel+clearSky*.85;
  if(clearSky>.01)day.color.lerp(warmDawn,clearSky*.58);
  for(const l of fills){
   l.intensity=lerp(l.intensity,.22+.78*(1-pass)**2,tunnel)+clearSky*.52;
   l.color.lerp(warmAsh,.94*tunnel).lerp(warmDawn,clearSky*.55)
  }
  if(whitebirdMode&&clearSky>.82&&!whitebirdShot&&u>35)captureWhitebird();
  setCabSpeed(runAt<43.75?v*3.6:-1);
  if(!hold){
   const magnitude=v/vmax;
   cam.rotation.x+=magnitude*(.0013*Math.sin(u*6.7)+.0005*Math.sin(u*17.11));
   cam.rotation.z+=magnitude*.00174*Math.sin(u*2.39);
   cam.position.y+=magnitude*(.0033*Math.sin(7.4*u)+.0011*Math.sin(31*u));
   cam.updateMatrixWorld()
  }
  let place;
  if(runAt<1.5)place='准备出发';
  else if(inbound&&s>=375)place=(u>=42?'驻车 · ':'枞林 · ')+(runningUnit?'水轮运转':'水轮静候');
  else if(inbound&&s>=302)place='坝灯引路';
  else if(u>=42)place=whitebirdMode?'白鸟湾 · 靠窗':'驻车';
  else if(u>36)place=whitebirdMode?'停靠观海':S.site===1?'减速靠岸':S.site===2?'减速进坝':'减速进站';
  else if(whitebirdMode)place=s<112?'雪线公路':s<enter?'山谷北坡':s<leave?'山腹隧道':s<328?'云隙破晓':'白鸟湾海岸';
  else if(alpineRoad)place=Math.abs(s-62)<25?'松岭检查站':s<112?'雪线公路':s<enter?'冷杉林道':s<leave?'山腹隧道':s<345?'高压铁塔坡':'坝顶检修路';
  else if(from===2||S.site===2)place=s<72?'坝顶检修路':s<enter?'冷杉林道':s<leave?'山腹隧道':s<362?'沿海高架':'九号码头';
  else place=Math.abs(s-62)<25?'松岭检查站':s<122?'雪线公路':s<enter?'隘口北坡':s<leave?'隘口隧道':s<362?'沿海高架':'九号码头';
  if(whitebirdMode){
   let nextLine='';
   for(const [at,line] of whitebirdLines)if(runAt>=at)nextLine=line;
   if(captionText!==nextLine){captionText=nextLine;$('runCaption').textContent=nextLine}
  }
  const label='07　/　'+place+'　 ·　'+Math.round(v*3.6)+' km/h';
  if(phase!==label)$('runPhase').textContent=phase=label;
  $('runProgress').style.transform='scaleX('+clamp(runAt/seconds,0,1)+')';
  if(runAt>=seconds)finish()
 }
 animators.push(roadFrame);
 return api
})();
