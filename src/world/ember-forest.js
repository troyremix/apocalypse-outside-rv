// 余烬林场 · Forest patrol 03. The cabinet centre is the turnout's origin.
// Coordinates in the truck are metres above the bottom of the tyres. Only
// the radio carriage rises with high water. The axles stay buried in ash.
function emberForest({root,floor,focus,fixed,art,prises,updates,r,pack,stencil,signal,bolt,bollard,glowMap,porchLight,hull,reflection,ride,awning,stripes,railing}){
 root.name='Ember forest';
 const {sin,cos,abs,sqrt}=Math,ss=T.MathUtils.smoothstep,sides=[-1,1],steady=$('steady');
 const [X,Y,Z]=root.position.toArray(),turn=.743,az=root.rotation.y;
 const cab=group(root,0,-2.32,0,turn),radio=group(cab,0,2.32,0,-.43);
 const badge=group(radio),foot=group(root,-20.16,floor+.406,-16.36,.072);
 const bent=group(foot,0,4.49,0),deck=group(foot);
 const frost={value:new T.Vector4()},weather={value:new T.Vector4()},dial={value:new T.Vector3()};
 const mast={value:new T.Vector3()},embers={value:V(-12.33,floor+.891,-9.6)};
 root.localToWorld(embers.value);
 // Separate streams for lettering, vehicle, forest and smoke.
 let seed=587621;
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
 const wig=()=>rnd()-.5;
 const at=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
 const plus=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
 const truckPoint=(x,y,z)=>[x*cos(turn)+z*sin(turn),y,z*cos(turn)-x*sin(turn)];
 const siteXZ=(x,z)=>[(x-X)*cos(az)-(z-Z)*sin(az),(x-X)*sin(az)+(z-Z)*cos(az)];
 const red=0x952e22,ox=0x67251f,clay=0xab542f,copper=0xb56f36,gold=0xdaa358;
 const tar=0x181b1c,rubber=0x242425,soot=0x352d29,wood=0x675040;
 const iron=0x464748,zinc=0x797e7c,alloy=0xbdbcb1,white=0xf1e3bb,ice=0x98bed1,snow=0xe4eef2;
 const METAL=0,PAINT=1,BRIGHT=2,TYRE=3,GLASS=4,CHAR=5,SAWN=6,SNOW=7,ICE=8,INK=9,
       LENS=10,TIMBER=11,COAL=12,LIVE=13,BRANCH=14,NEEDLE=15,INSET=16,TATTER=17;
 // Painted numbers, the pressure gauges and the radio's bands share a small
 // atlas. Shape, cracks, controls, hose, medals and tears are all modelled.
 const print=canvasMap(1024,1024,c=>{
  const ivory='#f8dfb4',brown='#371f1b',blue='#212e2c';
  const rect=(x,y,w,h,t)=>{c.fillStyle=t;c.fillRect(x,y,w,h)};
  function line(x,y,u,v,t,w){
   c.strokeStyle=t;c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.stroke()
  }
  function text(x,y,str,font,col,max){
   c.textAlign='center';c.textBaseline='middle';c.font=font;c.fillStyle=col;c.fillText(str,x,y,max)
  }
  rect(0,0,1024,1024,brown);rect(0,0,1024,222,'#983729');
  text(503,115,'枞 林 防 火','bold 157px "Microsoft YaHei",sans-serif',ivory,937);
  rect(0,226,490,231,'#932e20');text(245,343,'03','bold 224px Impact,Arial',ivory,405);
  rect(512,225,510,231,blue);rect(522,237,485,208,'#aa8b56');rect(528,243,473,196,blue);
  text(765,312,'北岭  03','bold 89px "Microsoft YaHei",sans-serif',ivory,437);
  text(765,400,'F I R   /   L O O K O U T','bold 29px Arial',ivory,414);
  for(let i=0;i<4500;i++)rect(1024*rnd(),458*rnd(),1+rnd()*7,1+11*rnd(),i%2?'#39180c59':'#34232047');
  // Brass dial: two short-wave scales, separate FM pointer on the glass.
  rect(0,462,702,235,'#9f7442');rect(6,468,690,223,'#272620');
  text(354,500,'F I R   /   S H O R T   W A V E','bold 29px Georgia',ivory,650);
  for(let j=0;j<2;j++){
   const ink=j?'#e58956':'#f9d49b',y=569+83*j;
   line(26,y,678,y,ink,2);
   for(let i=0;i<=80;i++){
    const x=33+i*7.95;
    line(x,y,x,y-(i%5===0?23:i%2===0?15:8),ink,2);
    if(i%10===0)text(x,y+18,String((i/10+4)*(j?2:1)),'bold 24px Arial',ink,48)
   }
  }
  rect(713,464,308,230,'#172526');rect(721,472,292,214,'#bca067');rect(727,478,280,202,blue);
  text(867,557,'短波台','bold 77px "Microsoft YaHei",sans-serif',ivory,263);
  text(867,640,'F 0 3    /    7.8','bold 33px Arial',ivory,243);
  for(let j=0;j<2;j++){
   const x=155+j*311,y=860,col=j?ivory:brown;
   rect(x-151,708,302,310,j?'#263134':'#dac9a2');
   for(let i=0;i<=50;i++){
    const a=(i/50-.5)*4.44,u=sin(a),v=-cos(a),paint=i>39?'#d1462e':col;
    const f=i%5===0?94:114;
    line(x+f*u,y+f*v,x+131*u,y+131*v,paint,i%5===0?4:2);
    if(i%10===0)text(x+78*u,y+78*v,String(i/5),'bold 27px Arial',col,43)
   }
   text(x,y+48,j?'L / min':'MPa','bold 25px Georgia',col,93)
  }
  rect(629,706,391,312,blue);
  text(824,795,'林  03','bold 94px Arial',ivory,353);
  text(824,929,'·  1 9 7 8  ·','bold 47px Arial',ivory,345)
 });
 const uni={...horizon,rain:climate,squall,print:{value:print},frost,weather,dial,mast,embers};
 const material=new T.ShaderMaterial({uniforms:uni,side:T.DoubleSide,
  vertexShader:`
   uniform vec4 frost,weather;
   attribute vec4 coat,shift;
   attribute float source;
   flat varying float zone;
   varying vec3 wp,norm,grain,tint;
   varying vec4 info;
   flat varying float kind;
   void main(){
    vec3 p=position;
    kind=coat.w;info=shift;tint=coat.rgb;zone=source;
    if(kind==7.||kind==8.){
     float h=kind==8.?frost.y:frost.x;
     p+=shift.xyz*smoothstep(shift.w,1.,h);
    }
    if(kind==17.){
     float x=shift.x;
     float wave=.086*sin(2.23*weather.x-8.1*x+shift.y*.27)+.041*cos(3.442*weather.x-12.74*x);
     p.y+=x*(wave+.439*weather.y);
     p.z+=x*(.197*sin(1.467*weather.x-4.15*x)+.463*wave);
     p.x+=x*.19*(1.-weather.y)+x*.21*wave;
    }
    if(kind==15.){
     float swing=.29-.63*weather.z;
     vec2 d=p.xy-shift.xy;
     p.xy=shift.xy+mat2(cos(swing),sin(swing),-sin(swing),cos(swing))*d;
    }
    vec4 q=modelMatrix*vec4(p,1.);
    wp=q.xyz;grain=p;norm=mat3(modelMatrix)*normal;
    gl_Position=projectionMatrix*viewMatrix*q;
   }`,
  fragmentShader:skyParams+`
   varying vec3 wp,norm,grain,tint;
   varying vec4 info;
   flat varying float kind,zone;
   uniform vec4 frost,weather,squall;
   uniform vec3 dial,mast,embers;
   uniform sampler2D print;
   uniform float rain;
   void main(){
    vec3 v=cameraPosition-wp;
    float dist=length(v);v/=dist;
    vec3 n=normalize(norm);if(dot(v,n)<0.)n=-n;
    vec3 facet=normalize(cross(dFdx(wp),dFdy(wp)));
    vec2 q=grain.xy+vec2(.573,-.38)*grain.z;
    if(kind==5.||kind==14.)q=vec2(wp.x+.524*wp.z,wp.y);
    if(kind==7.||kind==8.)q=wp.xy+vec2(.473,-.272)*wp.z;
    float bed=wn(q*2.59),oxide=wn(q*16.87),pit=wn(q*71.),dust=wn(q*153.);
    float drip=wn(q*vec2(37.6,2.17)+vec2(.21*pit,.58*bed));
    float rim=1.-max(dot(n,v),0.);
    float wet=clamp(rain+.44*squall.z,0.,1.);
    float load=clamp(.93*frost.x+.42*squall.w+.27*rime,0.,1.);
    float cover=smoothstep(.71,.906,n.y+.187*(bed-.5)+.28*(oxide-.5)+.386*load);
    float shine=.12,edge=.081;
    vec3 c=tint,pigment=tint,emission=vec3(0.);
    vec3 flake=vec3(.68,.779,.867)*(.63+.21*bed+.25*oxide+.12*pit);
    if(kind==5.||kind==11.||kind==14.){
     vec2 uv=kind==11.?q.yx:q;
     vec2 cut=uv*vec2(18.7,1.94)+vec2(.14*oxide+.64*bed,.22*drip);
     float crack=wn(cut),split=abs(crack-.512);
     float grainy=wn(cut*vec2(3.6,3.16)+.42*oxide+.73*bed);
     c*=.24+.67*crack+.86*grainy+.32*pit;
     c*=.31+.76*smoothstep(.006,.097,split);
     if(kind==5.)c=mix(c,vec3(.023,.022,.022)*(.35+oxide),smoothstep(.33,.81,bed));
     if(kind==14.)cover*=.51+.41*pit;
     n=normalize(n+vec3(.33*(crack-.5),.06*(oxide-.5),.19*(pit-.5)));
    }else if(kind==6.){
     vec2 off=info.xy;
     float rings=sin(59.*length(off)+oxide*2.3+.8*bed);
     c*=.58+.232*rings+.47*oxide+.21*dust;
     c*=.53+.47*smoothstep(.03,.48,1.-length(off));
    }else if(kind==7.){
     float s=wn(q*vec2(7.2,25.2)+.61*bed+.26*drip);
     float b=wn(q*vec2(2.48,12.4)+.71*drip);
     n=normalize(mix(n,facet,.108)+.16*vec3(s-.5,dust-.5,pit-.5));
     c*=.51+.23*s+.19*b+.21*oxide+.24*pit;
     c=mix(c,c*vec3(.51,.67,.79),.62*(1.-smoothstep(.04,.86,n.y)));
     c*=.83+.17*load;shine=.24;cover=0.;
    }else if(kind==8.){
     float tube=wn(vec2(q.x*26.,q.y*1.7)+.19*drip);
     float flaw=1.-smoothstep(.0,.051,abs(tube-.57));
     float core=wn(q*vec2(128.,5.538)+.17*oxide);
     c*=.19+.54*tube+.27*core+.319*rim;
     c+=vec3(.33,.39,.41)*(.57*rim+.66*flaw+.58*smoothstep(.64,.95,core));
     n=normalize(mix(n,facet,.22)+vec3(.19*(tube-.5),.1*(pit-.5),.11*(oxide-.5)));
     shine=1.69;edge=.36;
    }else if(kind==4.){
     vec3 ray=reflect(-v,n);
     float angle=ray.x+.37*ray.z+.003*pit;
     float shade=wn(vec2(9.64*ray.x+3.*ray.z,ray.y*1.24)+.27*drip);
     float treeline=wn(vec2(angle*64.,ray.y*2.64)+.039*oxide);
     float trees=smoothstep(.21,.29,treeline)*(.52+.48*smoothstep(.28,.58,treeline));
     vec3 sky=mix(vec3(.076,.125,.153),vec3(.476,.29,.195),smoothstep(.41,.75,ray.y+bed*.22));
     sky=mix(sky,sky*vec3(.34,.449,.52),(1.-trees)*(1.-smoothstep(.27,.47,ray.y)));
     c+=sky*(.39+.39*rim+.14*oxide)*(.13+.71*shade);
     c+=vec3(.117,.152,.168)*trees*(.34+.66*shade);
     c*=.33+.59*drip+.16*pit;
     cover=.67*smoothstep(.699,1.,.28*drip+.28*oxide+.25*bed+.397*load);
     shine=.164;edge=.135;
    }else if(kind==3.||kind==16.){
     c*=.51+.44*dust+.26*pit+.22*bed;
     if(kind==16.)cover=0.;
     else cover*=.63;
    }else if(kind==9.){
     c=texture2D(print,info.xy).rgb;pigment=c;
     c*=.74+.39*pit+.18*oxide;
     if(info.w>.5)emission+=c*vec3(1.34,.88,.31)*weather.z*(.57+2.24*night)*(info.w>1.5?.631:1.);
     cover=0.;
    }else if(kind==17.){
     c*=.31+.34*oxide+.33*bed+.31*drip;
     c*=1.-.56*abs(info.y-.047)*(.73+.61*pit);
     cover*=.063+.21*load;shine=.11;
    }else if(kind==12.){
     float hot=wn(q*vec2(23.,7.51)+.35*bed);
     emission=tint*(.21+.41*hot+.98*oxide)*frost.w*(1.-smoothstep(-.92,-.16,weather.w))*(1.-rain*.92)*(1.-rime*.78)*(.81+night);
     c*=.052;cover=.0;
    }else if(kind==10.||kind==13.){
     float power=weather.z;
     c*=.239+.57*pit;
     emission=tint*(kind==10.?power:.096+power)*(.88+1.51*night+.36*rain)*(.71+.46*pit);
     cover=0.;shine=1.65;
    }else{
     float grunge=.43*oxide+.21*bed+.21*pit+.29*drip;
     float rust=smoothstep(.651,.87,grunge);
     float defects=smoothstep(.795,.949,grunge+.093*pit);
     c*=.67+.26*oxide+.192*pit+.098*dust;
     if(kind==1.){
      c*=.76+.29*bed+.26*drip;
      c=mix(c,vec3(.197,.061,.022)*(.62+.7*bed),rust*.66);
      c=mix(c,vec3(.059,.043,.031),defects*.94);
      shine=.41;edge=.117;
     }else if(kind==2.){
      c*=.66+.38*drip+.24*n.y;
      c=mix(c,vec3(.169,.08,.042),rust*.58);
      vec3 r=reflect(-v,n);
      float strip=smoothstep(.32,.47,r.y+.11*oxide)*(.17+.79*smoothstep(.16,.74,drip));
      float fleck=.49+.24*pit+.73*smoothstep(.52,.89,dust);
      c+=vec3(.272,.31,.36)*strip*fleck;
      c+=vec3(.28,.218,.156)*fleck*(1.-smoothstep(.018,.053,abs(r.y+.186+.052*bed)));
      shine=2.01;edge=.362;
     }else{
      c=mix(c,vec3(.103,.053,.027),.61*rust);
      c*=.64+.33*drip+.33*pit;shine=.21;
     }
     cover=max(cover,smoothstep(.866,.989,.43*oxide+.37*drip+.28*pit+.172*load)*load);
    }
    // Painted apertures and fittings cast soft-shaped occlusions onto the
    // panels below them. Distance is in the frame of the moving vehicle.
    float ao=1.;
    if(zone==1.){
     float x=grain.x,y=grain.y,z=grain.z;
     float sideFace=smoothstep(-2.3,-.42,z);
     float well=smoothstep(-.94,-.747,x)*(1.-smoothstep(.969,1.147,x));
     float pump=well*(1.-smoothstep(.017,.239,z));
     float door=smoothstep(-3.721,-3.28,x)*(1.-smoothstep(-1.183,-.92,x))*sideFace;
     float shadow=length(max(abs(grain.xy-vec2(.04,2.362))-vec2(.518,.282),vec2(0.)));
     float ring=length(grain.xy-vec2(1.944,2.037));
     float seal=min(abs(x+1.229),abs(x+3.023));
     float wheelbase=min(abs(x+2.39),abs(x-2.721));
     float arch=length(vec2(wheelbase,y-.589));
     float ribs=min(abs(x-3.15),abs(x-4.203));
     float base=1.-smoothstep(-.238,.034,z);
     ao*=mix(.47,1.,smoothstep(-.98,.08,z));
     ao*=1.-pump*(.26+.48*exp(-6.4*shadow));
     ao*=1.-.64*base*exp(-7.7*max(.0,ring-.52))*sideFace;
     ao*=1.-.58*door*exp(-8.4*abs(y-2.825))*(1.-smoothstep(2.82,2.877,y));
     ao*=1.-.7*door*exp(-33.*seal)*(1.-smoothstep(2.,2.15,y));
     ao*=1.-.47*exp(-29.*ribs)*sideFace*smoothstep(1.33,1.531,y)*(1.-smoothstep(2.55,2.75,y));
     ao*=1.-.61*exp(-17.*max(0.,.649-arch))*(1.-smoothstep(.612,.661,arch))*sideFace;
     ao*=.29+.71*smoothstep(.351,1.596,y+.27*sideFace);
     if(kind==1.){
      float seam=min(abs(y-1.845),abs(y-1.649));
      float corrode=max(.0,.626+.241*drip+.13*pit-.32*oxide-.477*bed);
      float scuff=wn(q*vec2(4.75,146.)+.49*oxide);
      float run=wn(q*vec2(77.,1.232)+.33*bed+.084*oxide);
      float stain=smoothstep(.31,.78,corrode+.23*run);
      float wash=stain*(.38+.81*(1.-smoothstep(.012,.194,seam))+.33*door);
      float mud=smoothstep(.66,.92,oxide*.37+.52*drip+.29*pit+.16*bed)*(.26+.81*(1.-smoothstep(.91,1.86,y)));
      c*=max(.29,1.-.46*wash-.44*mud);
      c=mix(c,vec3(.178,.071,.032)*(.47+.99*oxide),min(1.,.36*wash+.61*mud));
      c+=vec3(.129,.128,.125)*smoothstep(.884,.995,scuff)*stain;
      c*=vec3(1.084,.951,.89);shine+=.31*(1.-stain);
     }
     if(kind==2.)ao*=.69+.31*smoothstep(-.78,-.097,z);
     if(kind==3.&&x>.961&&x<2.68&&y>1.23){
      float web=wn(vec2(331.*q.x,108.*q.y));
      c*=.39+.61*web+.27*drip+.33*bed;
      c*=.51+.49*smoothstep(.17,.51,ring);
      ao*=.47+.53*smoothstep(.054,.261,z);
     }
    }else if(zone==2.){
     vec2 d=abs(grain.xy);
     float trim=min(abs(d.x-.5),abs(d.y-.274));
     float knobs=min(length(grain.xy+vec2(.385,.137)),length(grain.xy+vec2(.025,.137)));
     ao*=.56+.44*smoothstep(.051,.193,grain.z);
     ao*=1.-.52*exp(-72.*trim);
     ao*=1.-.73*exp(-59.*max(knobs-.07,0.))*(1.-smoothstep(.198,.247,grain.z));
     if(kind==9.)ao=1.;
    }
    ao=max(.116,ao);
    c=mix(c,flake,cover*(1.-rain*(.81-.58*frost.y)));
    vec3 sun=normalize(vec3(-.81,.424,-.527));
    float side=max(0.,dot(n,sun)),sky=.49+.51*n.y;
    float spec=pow(max(0.,dot(n,normalize(sun+v))),32.);
    float snowSky=.64*squall.y+.24*rime;
    c*=vec3(.203,.206,.201)+vec3(.399,.485,.579)*sky;
    c+=vec3(.98,.53,.24)*(side*(.52*pigment+.057)+.14*rim*rim+.68*spec*shine)*(1.-.79*wet-.27*snowSky);
    c+=vec3(.127,.179,.236)*((.42*wet+edge)*rim*rim+.31*shine*max(.0,n.y));
    c*=ao*(.69+.31*smoothstep(-.77,1.54,wp.y));
    c*=mix(vec3(1.),vec3(.42,.49,.55),rain);
    c=mix(c,c*vec3(.89,.58,.35),cinder);
    float smoke=clamp(pall.z+cinder,0.,1.);
    float depth=smoothstep(9.,52.,dist);
    float air=.006+.246*depth+.079*(1.-smoothstep(.0,1.,wp.y*.56))*depth;
    air+=.13*rain+.136*squall.x+.085*rime+.042*pall.y;
    vec3 haze=mix(vec3(.433,.417,.438),vec3(.127,.153,.185),rain);
    haze=mix(haze,vec3(.318,.16,.09),smoke);
    c=noct(mix(c,haze,clamp(air,.0,.78)));
    c+=vec3(.013,.021,.032)*night*(.14+sky*.4+cover*.45+.22*rim);
    c+=arc*vec3(.27,.302,.34)*(.25+.68*sky);
    vec3 d=dial-wp,a=mast-wp;
    float ghost=exp(-1.22*dot(d,d));
    float glow=exp(-.185*dot(a,a));
    float hot=frost.w*(1.-.85*rain)*(1.-.74*rime)*(1.-smoothstep(-.85,-.04,weather.w));
    float fire=exp(-.036*dot(embers-wp,embers-wp))*hot;
    c+=vec3(.224,.063,.016)*fire*(.25+.75*night)*(.24+.73*max(0.,dot(n,normalize(embers-wp))))*(.92+.062*sin(weather.x*1.89));
    c+=vec3(.201,.066,.01)*exp(-11.4*dot(d,d))*(.044+.176*night);
    // Cool, broad skylight on snow, timber and the radio. Keep the red
    // response lamp and the warmer spill from the pump bay separate.
    c+=night*(vec3(.022,.034,.059)*(.21+.36*cover+.319*rim+.52*side+.11*sky)*(.32+.68*ao)
       +vec3(.126,.154,.171)*pigment*ao*(.147+.229*sky+.184*rim));
    if(zone==1.){
     vec3 delta=grain-vec3(-3.795,1.134,-.441);
     vec3 lamp=grain-vec3(-2.997,3.32,-.601);
     float head=exp(-2.54*dot(delta,delta)),bar=exp(-1.631*dot(lamp,lamp));
     c+=vec3(.27,.048,.014)*weather.z*bar*(.36+.64*night);
     c+=vec3(.284,.139,.038)*weather.z*head*(.22+.78*night);
     c+=night*vec3(.078,.083,.076)*pigment*ao*(.61+.21*rim);
    }
    c+=weather.z*(.21+.79*night)*(
       vec3(.139,.069,.024)*exp(-6.69*dot(d,d))+
       vec3(.069,.034,.014)*ghost*(.33+.46*sky+.34*ao)+
       vec3(.23,.029,.006)*exp(-.86*dot(a,a))+
       vec3(.089,.017,.004)*glow*(.42+.66*sky));
    gl_FragColor=vec4(c+emission,1.);
   }`});

 // A buffer per rigid part. Surface types share one shader so fasteners,
 // shutters, lettering and frost stay in the same draw as the parent.
 const pos=[],nor=[],coat=[],moves=[],faces=[],zero=[0,0,0,0];
 const rgb=new T.Color(),u=V(),v=V(),w=V();
 function panel(a,b,c,d,h,k=METAL,shade=1,move=zero){
  const start=pos.length/3;
  u.fromArray(a);v.fromArray(b).sub(u);w.fromArray(c).sub(u);
  v.cross(w).normalize();
  rgb.setHex(h).multiplyScalar(shade);
  function push(p){
   pos.push(...p);coat.push(rgb.r,rgb.g,rgb.b,k);moves.push(...(p.move||move));
   if(p.n){u.fromArray(p.n).normalize();nor.push(u.x,u.y,u.z)}
   else nor.push(v.x,v.y,v.z)
  }
  push(a);push(b);push(c);faces.push(start,start+1,start+2);
  if(d){push(d);faces.push(start,start+2,start+3)}
 }
 function close(row,c,k,s=1){
  for(let i=1;i<row.length-1;i++)panel(row[0],row[i],row[i+1],null,c,k,s)
 }
 function bridge(a,b,c,k=METAL,shade=1,open=false){
  for(let j=0;j<a.length-(open?1:0);j++){
   const h=(j+1)%a.length;
   panel(a[j],a[h],b[h],b[j],c,k,shade)
  }
 }
 function finish(parent,name,extra=2){
  const g=new T.BufferGeometry();
  for(const [key,values,size] of [['position',pos,3],['normal',nor,3],['coat',coat,4],['shift',moves,4]]){
   g.setAttribute(key,new T.Float32BufferAttribute(values,size));values.length=0
  }
  const source=parent===cab?1:parent===radio?2:0;
  g.setAttribute('source',new T.BufferAttribute(new Uint8Array(g.attributes.position.count).fill(source),1));
  g.setIndex(faces);faces.length=0;g.computeBoundingSphere();g.boundingSphere.radius+=extra;
  const part=new T.Mesh(g,material);part.name=name;parent.add(part);return part
 }
 function block(x,y,z,l,b,d,c,k=METAL,shade=1){
  const end=s=>[[x-l/2,y-b/2,z+s*d/2],[x-l/2,y+b/2,z+s*d/2],[x+l/2,y+b/2,z+s*d/2],[x+l/2,y-b/2,z+s*d/2]];
  const a=end(-1),b2=end(1);bridge(a,b2,c,k,shade);
  panel(...a,c,k,shade);panel(...b2,c,k,shade)
 }
 // Pressed steel with a narrow, modelled rolled edge. Corners in the
 // outer profile have two radii to keep highlights continuous at grazing angles.
 function pressed(x,y,z,l,b,d,r,c,k=PAINT,t=.022){
  const w=Math.min(t,d*.38,r*.62);
  const end=(a,h)=>{
   const row=[];
   for(let q=0;q<4;q++){
    const xx=x+(q===0||q===3?1:-1)*(l/2-r),yy=y+(q<2?1:-1)*(b/2-r);
    for(let j=0;j<=2;j++){
     const u=Q*(q+.5*j),p=[xx+(r-h)*cos(u),yy+(r-h)*sin(u),z+a];row.push(p)
    }
   }
   return row
  };
  const a=end(-d/2,0),b1=end(d/2-w,0),b2=end(d/2,w);
  close(a,c,k,.73);bridge(a,b1,c,k,.82);bridge(b1,b2,c,k,1.15);close(b2,c,k)
 }
 function beam(a,b,r,c,n=5,k=METAL,top=r,caps=false){
  const dir=V(...b).sub(V(...a)).normalize(),p=V(0,0,1);
  if(abs(dir.z)>.939)p.set(1,0,0);
  p.cross(dir).normalize();
  const q=V().crossVectors(dir,p);
  function radial(pt,size){
   const row=[];
   for(let j=0;j<n;j++){
    const angle=tau*(j+.5)/n,t=cos(angle),s=sin(angle);
    const here=[pt[0]+size*(p.x*t+q.x*s),pt[1]+size*(p.y*t+q.y*s),pt[2]+size*(p.z*t+q.z*s)];
    if(n>=8)here.n=[p.x*t+q.x*s,p.y*t+q.y*s,p.z*t+q.z*s];
    row.push(here)
   }
   return row
  }
  const low=radial(a,r),high=radial(b,top);
  bridge(low,high,c,k);
  if(caps){
   const cap=(row)=>close(row.map(p=>p.slice()),c,k);
   cap(low);cap(high)
  }
 }
 function chain(points,r,c,n=5,k=METAL){
  for(let j=1;j<points.length;j++)beam(points[j-1],points[j],r,c,n,k)
 }
 // Tubes follow smoothly changing tangents, including the rolled canvas hose.
 function pipe(points,r,c,k=METAL,n=6){
  let last;
  const pole=V(0,0,1),axis=V(),other=V();
  for(let j=0;j<points.length;j++){
   const a=points[j],lo=points[Math.max(j-1,0)],hi=points[Math.min(j+1,points.length-1)];
   axis.set(hi[0]-lo[0],hi[1]-lo[1],hi[2]-lo[2]).normalize();
   if(abs(pole.dot(axis))>.993)pole.set(abs(axis.x)<.9?1:0,abs(axis.x)<.9?0:1,0);
   other.crossVectors(pole,axis).normalize();pole.crossVectors(axis,other);
   const row=[];
   for(let i=0;i<n;i++){
    const t=tau*i/n,x=cos(t),y=sin(t);
    const h=[x*pole.x+y*other.x,x*pole.y+y*other.y,x*pole.z+y*other.z];
    const p=plus(a,h[0]*r,h[1]*r,h[2]*r);p.n=h;row.push(p)
   }
   if(last)bridge(last,row,c,k);
   last=row
  }
 }
 function hose(points,r,c,k=METAL,n=18){
  pipe(new T.CatmullRomCurve3(points.map(p=>V(...p))).getPoints(n).map(p=>p.toArray()),r,c,k)
 }
 function cord(a,b,sag,r,c=tar,n=13){
  const points=[];
  for(let i=0;i<=n;i++){
   const f=i/n,p=at(a,b,f);p[1]-=4*f*(1-f)*sag;points.push(p)
  }
  chain(points,r,c,4)
 }
 function disc(x,y,z,r,d,c,k=METAL,n=14){
  beam([x,y,z-d/2],[x,y,z+d/2],r,c,n,k,r,true)
 }
 // Revolved rims in the vertical plane, also used for gauges and the pumps.
 function turnZ(x,y,z,profile,c,k=BRIGHT,n=28,start=0,arc=tau){
  let last;
  for(const [size,depth] of profile){
   const row=[];
   for(let i=0;i<=n;i++){
    const t=start+arc*i/n;
    row.push([x+size*cos(t),y+size*sin(t),z+depth])
   }
   if(last)bridge(last,row,c,k,1,true);last=row
  }
 }
 function hoop(x,y,z,r,w,c,k=BRIGHT,n=18){
  turnZ(x,y,z,[[r-w,0],[r,.84*w],[r+w,0],[r,-.84*w],[r-w,0]],c,k,n)
 }
 const stamps={
  fleet:[2,3,1020,219],unit:[3,229,488,454],tower:[513,227,1020,453],
  bands:[3,465,700,694],call:[715,465,1018,691],plate:[633,709,1018,1015]
 };
 function mark(x,y,z,w,h,key,live=0){
  const [a,b,c,d]=stamps[key];
  const p=(u,v)=>{
   const q=[x+w*(u-.5),y+h*(v-.5),z];
   q.move=[lerp(a,c,u)/1024,1-lerp(d,b,v)/1024,0,live];return q
  };
  panel(p(0,0),p(1,0),p(1,1),p(0,1),0xffffff,INK)
 }
 // A low bank blends into ground level. Wind-deposited snow on horizontal
 // structures uses a separate section with a rolled lip and a fixed underside.
 function drift(x,y,z,l,b,d,extra,grow=.19,detail=10){
  const start=.062*rnd(),ph=rnd()*tau;
  let last;
  for(const [h,width,slope] of [[-.48,.956,-.11],[-.04,1.112,.41],[.17,.929,.66],[.61,.68,.75],[.899,.405,.89],[1,.069,1]]){
   const row=[];
   for(let j=0;j<detail;j++){
    const a=tau*j/detail,fr=width*(1+.103*cos(a*3+ph)+.057*sin(a*7+ph));
    const s=fr*cos(a),t=fr*sin(a),rise=h+.11*sin(a*3+ph)*width;
    const p=[x+s*l,y+b*rise,z+t*d];
    p.n=[s/l,slope/Math.max(.123,b+.49*extra),t/d];
    p.move=[s*grow+grow*h*.214,extra*rise,t*grow,start];row.push(p)
   }
   if(last)bridge(last,row,snow,SNOW,.81+.19*h);
   last=row
  }
  close(last,snow,SNOW)
 }
 function crust(x,y,z,l,b,d,growth,curl,detail=40){
  // A rounded rectangle preserves the edge above the window, even after a thaw.
  const phase=tau*rnd(),warp=v=>Math.sign(v)*abs(v)**.47;
  let last;
  for(const [h,width,up] of [[-1,.882,-.55],[-.54,.982,-.29],[-.12,1,.11],[.28,.974,.69],[.681,.903,.89],[.876,.767,.98],[.965,.589,1],[1,.356,1],[1.02,.126,1]]){
   const row=[];
   for(let i=0;i<detail;i++){
    const a=i*tau/detail,px=warp(cos(a)),pz=warp(sin(a));
    const f=sin(px*11.74+pz*4.46+phase)+.41*sin(px*17.6+pz*6.1);
    const shape=width*(1+.028*f+.012*sin(13*a+phase));
    const drift=.88+.084*f+.11*sin(4.363*px+2.32*pz)+.104*pz;
    const p=[x+l*shape*px,y+(h<0?curl*h:b*h*drift),z+d*shape*pz];
    const edge=.12+.874*(1-Math.max(up,0));
    p.n=[cos(a)*edge,up+.038*f,sin(a)*edge];
    const w=Math.max(0,1.06-1.238*abs(h-.17));
    p.move=[.087*px*w,h>0?growth*h*drift:curl*.74*h*drift,.101*pz*w,.016];row.push(p)
   }
   if(last)bridge(last,row,snow,SNOW,.873+.127*h);
   last=row
  }
  close(last,snow,SNOW)
 }
 function fang(x,y,z,r,h,stretch,c=ice){
  const start=.23*rnd(),phase=rnd()*tau,tilt=.139*wig()*h;
  const ribs=Array.from({length:6},()=>.81+.32*rnd());
  let last;
  for(const [f,w] of [[0,1.21],[.085,.79],[.27,.65],[.53,.39],[.769,.26],[.94,.087],[1,.028]]){
   const row=[];
   for(let i=0;i<6;i++){
    const a=phase+tau*i/6+f*.063,u=cos(a),v=sin(a),s=r*w*ribs[i]*(.871+.25*rnd());
    const p=[x+u*s+f*tilt,y-f*h,z+v*s+.217*r*sin(f*6.+phase)];
    p.n=[u,-.14-.24*f,v];p.move=[.23*s*u,-stretch*f,.19*s*v,start];row.push(p)
   }
   if(last)bridge(last,row,c,ICE,.73+.27*f);
   last=row
  }
 }
 function rimeEdge(l,r,y,z,count,stretch){
  for(let i=0;i<count;i++){
   const x=lerp(l,r,(i+.36*wig())/count);
   const h=.057+.19*rnd()**1.81,fall=stretch*(.091+.862*rnd()**1.66);
   const rad=.014+.028*rnd()+.076*h;
   fang(x,y,z+.023*wig(),rad,h,fall);
   if(i%3===1)fang(x+.045,y+.018,z+.016,.018,.045+.54*h,fall*.32)
  }
 }

 // The forest tender. Twin frame rails, exposed springs and split-ring
 // wheels carry a short forward-control cab and a separate pump body.
 seed=6151;
 const nose=-3.67,back=4.37,track=-1.41,near=-.196,farSide=-2.624;
 for(const s of sides){
  const z=track+.683*s;
  block(.25,.728,z,7.83,.232,.176,tar);
  for(const x of [-2.39,2.721]){
   for(let i=0;i<4;i++){
    const t=.955-.15*i;
    chain([[x-t,.697,z],[x-t*.58,.56,z],[x,.50-i*.026,z],[x+t*.58,.56,z],[x+t,.697,z]],.034,iron,4)
   }
  }
 }
 for(const x of [-3.49,-1.03,.78,1.9,3.49,4.103])block(x,.763,track,.148,.191,2.318,iron);
 function wheel(x,s){
  const depth=s===1?-.118:-2.71,y=.589;
  turnZ(x,y,depth,[[.312,-.327*s],[.45,-.332*s],[.554,-.29*s],[.59,-.213*s],
   [.595,-.094*s],[.569,-.041*s],[.534,-.008*s],[.413,.017*s],[.348,.009*s],[.317,-.027*s]],rubber,TYRE,32);
  if(s<0){disc(x,y,depth,.333,.035,iron);return}
  // Alternating tread blocks, sidewall ridges, retaining ring, vent holes.
  for(let i=0;i<32;i++){
   const a=tau*i/32;
   const p=(u,z,r)=>[x+cos(a+u)*r,y+sin(a+u)*r,depth+z];
   for(const j of [0,1]){
    const q=.046*(j?1:-1),t=-.17+j*.138;
    panel(p(-.058,t-.127,.603),p(.061,t-.127,.603),p(.061+q,t,.596),p(-.058+q,t,.596),tar,TYRE);
    panel(p(.061,t-.127,.603),p(.061+q,t,.596),p(.061+q,t,.57),p(.061,t-.127,.57),rubber,TYRE)
   }
  }
  for(const r of [.378,.492])hoop(x,y,depth+.009,r,.009,0x3a3632,TYRE,28);
  turnZ(x,y,depth,[[.345,-.03],[.348,.019],[.324,.033],[.283,.023],[.263,-.019],[.187,-.038],[.116,.011]],ox,PAINT,30);
  hoop(x,y,depth+.029,.332,.015,zinc,BRIGHT,30);
  disc(x,y,depth+.003,.156,.117,iron,METAL,18);
  disc(x,y,depth+.071,.092,.038,clay,PAINT,12);
  for(let j=0;j<10;j++){
   const a=tau*j/10,p=cos(a),q=sin(a);
   disc(x+p*.253,y+q*.253,depth-.013,.038,.013,tar,TYRE,7);
   disc(x+p*.144,y+q*.144,depth+.058,.021,.042,alloy,BRIGHT,6)
  }
 }
 for(const x of [-2.39,2.721]){
  beam([x,.584,-2.442],[x,.584,-.27],.114,iron,9);
  for(const s of sides)wheel(x,s)
 }
 // The outer lips have a return, so the front tyres sit inside real cutouts.
 for(const x of [-2.39,2.721]){
  turnZ(x,.589,-.079,[[.651,-.636],[.651,.0],[.672,.036],[.752,.036],[.792,.0],[.792,-.405]],x<0?red:tar,x<0?PAINT:TYRE,21,-.187,pi+.374);
  turnZ(x,.589,-.038,[[.674,-.013],[.684,.004],[.701,.002]],zinc,BRIGHT,25,-.177,pi+.354);
  block(x+.777,.38,-.343,.085,.65,.415,tar,TYRE);
  for(let i=0;i<11;i++){
   const a=.095+2.93*i/10;
   disc(x+.732*cos(a),.589+.732*sin(a),-.024,.014,.016,alloy,BRIGHT,6)
  }
 }
 // Rolled front corners run continuously across the windscreen pillars.
 function cabBand(y,inset,x0=nose){
  const a=x0+inset,b=near-inset,z=farSide+inset;
  return [[-.983,y,b-.043],[-1.03,y,b],[a+.42,y,b],[a+.219,y,b-.026],[a+.095,y,b-.102],[a+.021,y,b-.234],[a,y,b-.42],
   [a,y,z+.42],[a+.021,y,z+.234],[a+.095,y,z+.102],[a+.219,y,z+.026],[a+.42,y,z],[-1.03,y,z],[-.983,y,z+.043]]
 }
 let rim=cabBand(1.279,.048);
 close(rim,tar,TYRE);
 for(const [h,k,col] of [[1.338,0,ox],[1.624,0,red],[1.66,-.009,white],[1.821,-.009,white],[1.857,0,red],[1.938,.012,red],[2.011,.036,ox]]){
  const row=cabBand(h,k);bridge(rim,row,col,PAINT);rim=row
 }
 block(-1.147,2.009,track,.294,1.877,2.27,ox,PAINT);
 block(-2.257,1.452,track,2.53,.423,2.08,tar,TYRE);
 block(-3.449,1.022,track,.448,.674,2.309,red,PAINT);
 block(-1.31,1.025,track,.614,.713,2.307,red,PAINT);
 block(-3.629,1.92,track,.198,.151,2.016,ox,PAINT);
 // Shattered door glass. The missing shard leaves both edges and the
 // seat visible at an angle. Inside the cab, no light has been left on.
 block(-2.079,2.399,-1.311,1.353,1.059,.362,0x0e1315,INSET);
 pressed(-1.834,2.214,-.746,.879,.538,.404,.113,0x271f1c,TYRE);
 pressed(-1.769,2.526,-.789,.482,.217,.293,.07,0x201c18,TYRE);
 beam([-1.782,2.385,-.701],[-1.782,2.498,-.718],.034,zinc,6);
 block(-3.159,2.027,track,.423,.218,1.931,tar,TYRE);
 beam([-3.277,1.814,-.862],[-2.868,2.211,-.826],.042,tar,8,TYRE);
 const steering=[];
 for(let i=0;i<=20;i++){
  const a=i*tau/20;
  steering.push([-2.861-.138*sin(a),2.203+.157*sin(a),-.809+.198*cos(a)])
 }
 pipe(steering,.021,tar,TYRE);
 for(let i=0;i<3;i++)beam([-2.864,2.191,-.813],steering[7*i],.022,iron,4);
 for(const s of sides){
  const z=track+s*1.224;
  pressed(-1.375,1.044,z,.47,.612,.047,.056,red);
  pressed(-3.424,.968,z,.393,.59,.046,.056,red);
  // Sunken door seams, kickplate, latch and the short cab steps.
  block(-1.229,1.477,z+.024*s,.024,1.477,.023,0x451e17,PAINT);
  block(-3.023,1.733,z+.015*s,.024,.659,.024,0x451e17,PAINT);
  block(-1.389,1.893,z+.048*s,.252,.056,.071,zinc,BRIGHT);
  block(-1.115,.51,z,.974,.086,.449,iron);
  block(-1.115,.779,z-.044*s,.957,.082,.376,zinc);
  for(let j=0;j<13;j++)block(-1.516+j*.065,.567,z+.038*s,.027,.022,.333,zinc,BRIGHT);
  chain([[-1.104,.734,z],[-1.106,.71,z+.123*s],[-1.121,1.872,z+.116*s],[-1.12,1.89,z]],.029,alloy,7,BRIGHT);
  // A canted trapezoidal side window with a sliding quarterlight.
  const flank=[[-1.31,1.984,z-.043*s],[-3.175,1.984,z-.043*s],[-3.003,2.77,z-.158*s],[-1.303,2.793,z-.158*s]];
  const of=(u,w)=>at(at(flank[0],flank[1],u),at(flank[3],flank[2],u),w);
  if(s>0){
   const split=[[.487,.244],[.531,.397],[.629,.507],[.519,.558],[.591,.734],[.437,.8],[.312,.749],[.249,.632],[.136,.412],[.291,.386]];
   const bound=[[.487,0],[.707,0],[.707,.507],[.707,.612],[.707,1],[.419,1],[.312,1],[0,1],[0,0],[.291,0]];
   panel(flank[1],flank[2],of(.707,1),of(.707,0),0x20313b,GLASS);
   for(let j=0;j<split.length;j++){
    const f=(j+1)%split.length,p=of(...split[j]),q=of(...split[f]);
    panel(p,q,of(...bound[f]),of(...bound[j]),j===3||j===6?0x313f49:0x1e303b,GLASS);
    beam(p,q,.0065,0xc5d0c8,4,BRIGHT);
    if(j%2){
     const m=at(p,of(...bound[j]),.67);
     chain([p,plus(m,-.036,.035,.014),of(...bound[j])],.003,0x98a9b5,4,BRIGHT)
    }
   }
   const edge=(u,w)=>plus(of(u,w),0,0,.008);
   for(const pts of [
    [[.487,.244],[.533,.143],[.569,.137],[.591,.002]],
    [[.629,.507],[.664,.489],[.671,.491],[.707,.457]],
    [[.291,.386],[.248,.322],[.216,.337],[.171,.24],[.06,.201],[0,.09]],
    [[.136,.412],[.092,.401],[.085,.461],[.009,.497]],
    [[.312,.749],[.249,.769],[.213,.827],[.149,.804],[.063,.835],[0,.738]],
    [[.213,.827],[.182,.907],[.197,.945],[.178,1]],
    [[.137,.412],[.19,.347],[.303,.388]],
    [[.246,.77],[.205,.738],[.262,.636]],
    [[.54,.136],[.576,.225],[.669,.249]]
   ])chain(pts.map(([u,h])=>edge(u,h)),.005,0xaebfc6,4,BRIGHT)
  }else panel(...flank,0x20313b,GLASS);
  chain([...flank,flank[0]],.058,tar,6,TYRE);
  chain([at(flank[0],flank[1],.711),at(flank[3],flank[2],.711)],.032,alloy,6,BRIGHT);
  for(const u of [.0,1.])beam(at(flank[0],flank[1],u),at(flank[3],flank[2],u),.071,red,6,PAINT);
  block(-1.199,2.378,z-.132*s,.213,.831,.148,red,PAINT);
  const side0=nose+.033,side1=nose+.236;
  const bot=cabBand(2.001,.036),top=cabBand(2.835,.143,nose+.109);
  if(s>0)for(let i=2;i<11;i++)if(i!==6)panel(bot[i],bot[i+1],top[i+1],top[i],i===3||i===9?0x151d25:red,i===3||i===9?GLASS:PAINT);
  // Twin sheets of safety glass and the windscreen's centre gasket.
  const pane=(h,u,d=0)=>[lerp(side0,side1,h)-d,2.01+.794*h,track+s*u*(.92-.125*h)];
  const glass=[pane(0,0),pane(0,1),pane(1,1),pane(1,0)];
  panel(...glass,0x19252a,GLASS);chain([...glass,glass[0]],.047,tar,6,TYRE);
  beam(pane(0,.0,.036),pane(1,.0,.036),.027,alloy,6,BRIGHT);
  beam(pane(.025,.192,.038),pane(.446,.732,.04),.023,iron);
  beam(pane(.31,.398,.053),pane(.519,.884,.053),.032,tar);
  if(s>0){
   // A corner has broken out. Radial cracks end at the window seal.
   const broken=[[.09,.78],[.18,.536],[.304,.47],[.281,.713],[.39,.789],[.288,.968],[.12,.89]];
   close(broken.map(([a,b])=>pane(a,b,.021)),tar,INSET);
   for(const pts of [
    [[.299,.47],[.39,.42],[.398,.326],[.654,.071],[.724,.079],[.832,.001]],
    [[.32,.821],[.58,.881],[.693,.938],[.721,.989]],[[.379,.79],[.64,.57],[.671,.62],[.935,.37]],
    [[.674,.62],[.791,.76],[.987,.73]],[[.09,.78],[.04,.735],[.002,.638]],
    [[.282,.72],[.378,.624],[.356,.539],[.393,.422]]
   ])chain(pts.map(([a,b])=>pane(a,b,.031)),.008,0xbfcace,4,BRIGHT);
  }
  const mirror=[-3.349,2.356,z+s*.318];
  for(const dir of sides)chain([[-3.192,2.293+dir*.252,z-.049*s],plus(mirror,-.073,dir*.18,0),plus(mirror,.063,dir*.18,.03*s)],.027,iron);
  pressed(...mirror,.216,.38,.09,.046,tar,METAL);
  // High-mounted six-inch lamps and indicator stalks.
  const lightZ=track+.892*s;
  const light=(a,b,r,c,k)=>beam([a,1.113,lightZ],[b,1.113,lightZ],r,c,18,k,r,true);
  light(-3.579,-3.735,.214,ox,PAINT);light(-3.723,-3.763,.197,alloy,BRIGHT);
  light(-3.755,-3.785,.164,0xe7c886,LENS);
  for(let j=-2;j<=2;j++)beam([-3.808,1.113+j*.057,lightZ-.138],[-3.808,1.113+j*.057,lightZ+.138],.011,iron,4);
  beam([-3.621,1.419,lightZ],[-3.708,1.419,lightZ],.068,0xff8226,10,LENS,.063,true)
 }
 block(-3.7,.725,track,.353,.265,2.798,iron);
 block(-3.862,.764,track,.059,.104,2.837,alloy,BRIGHT);
 for(const s of sides){
  block(-3.855,.7,track+s*.81,.17,.438,.149,tar,TYRE);
  chain([[-3.754,.63,track+s*.5],[-3.941,.413,track+s*.52],[-3.867,.344,track+s*.68]],.052,copper,6)
 }
 // A deep slatted radiator, chrome surround and bolted hood trim.
 block(-3.676,1.273,track,.098,.745,1.358,tar,TYRE);
 for(let j=0;j<19;j++)block(-3.742,1.257,track-.619+.0688*j,.048,.635,.027,zinc,BRIGHT);
 for(const h of [.916,1.288,1.585])block(-3.77,h,track,.052,.051,1.359,alloy,BRIGHT);
 for(const s of sides)block(-3.769,1.251,track+.686*s,.066,.74,.063,alloy,BRIGHT);
 block(-3.785,1.379,track,.072,.147,.142,red,PAINT);
 const roof=[[2.796,.157,red],[2.855,.061,red],[2.898,.048,alloy],[2.96,.073,red],[3.061,.151,red],[3.126,.352,ox]];
 rim=cabBand(roof[0][0],roof[0][1],nose+.109);
 for(let i=1;i<roof.length;i++){
  const [h,inset,c]=roof[i],row=cabBand(h,inset,nose+.109);
  bridge(rim,row,c,c===alloy?BRIGHT:PAINT);rim=row
 }
 close(rim,red,PAINT);
 crust(-2.229,3.032,track,1.261,.18,1.174,.216,.161,64);
 rimeEdge(-3.271,-1.089,2.932,-.231,34,.776);
 for(let j=0;j<14;j++)fang(-3.484,2.909,-2.144+1.655*rnd(),.016+.026*rnd(),.043+.228*rnd(),.11+.432*rnd());
 // Amber work lights are out until the service radio has a coil.
 for(const s of sides){
  const x=-2.99,z=track+s*.779;
  for(const [h,b,r,top,c,k] of [[3.039,.17,.189,.211,tar,METAL],[3.209,.065,.193,.197,alloy,BRIGHT],
   [3.274,.181,.172,.142,0xf33217,LENS],[3.455,.07,.142,.067,0xa7321e,PAINT]]){
   beam([x,h,z],[x,h+b,z],r,c,18,k,top,true)
  }
  for(let j=0;j<4;j++)beam([x,3.289+j*.046,z],[x,3.296+j*.046,z],.173-.007*j,clay,16,PAINT)
 }
 mark(-2.014,1.483,-.155,.401,.216,'unit');
 mark(-2.114,1.748,-.157,1.32,.233,'fleet');

 // Rolled gaskets and door hinges are proud of the enamel.
 for(const z of [-.176,-2.637]){
  for(const y of [1.426,1.921]){
   block(-3.012,y,z,.164,.049,.049,ox,PAINT);
   beam([-3.014,y-.041,z+.017],[-3.014,y+.041,z+.017],.024,zinc,7,BRIGHT,.024,true)
  }
  for(const y of [1.632,1.861])block(-2.163,y,z,2.267,.016,.018,ox,PAINT);
  block(-1.299,1.301,z,.035,.394,.036,ox,PAINT)
 }
 for(const s of sides){
  const z=track+s*1.17;
  block(4.306,1.37,z,.067,.863,.127,iron);
  for(let j=0;j<2;j++){
   const h=1.121+.191*j;
   disc(4.306,h,z+.067,.067,.029,zinc,BRIGHT,12);
   disc(4.306,h,z+.084,.049,.019,j?0xfda741:0xf32912,LENS,12)
  }
 }
 // Water tender body. A recessed pump bay separates the cab from the tank.
 block(.126,1.769,-1.549,2.191,1.793,1.946,ox,PAINT);
 pressed(2.726,1.982,-1.389,3.269,1.457,2.36,.107,red);
 for(const [x,l] of [[1.511,.863],[3.926,.866]]){
  pressed(x,1.09,-1.376,l,.831,2.34,.073,ox);
  pressed(x,1.117,-.182,l-.089,.623,.051,.054,red);
  block(x,1.32,-.14,.23,.061,.057,zinc,BRIGHT);
  for(const s of sides)disc(x+.303*s,.917,-.122,.023,.036,alloy,BRIGHT,6)
 }
 for(const z of [-.199,-2.584]){
  block(2.761,2.61,z,3.25,.153,.055,white,PAINT);
  block(2.763,1.438,z,3.215,.055,.059,copper,BRIGHT);
  for(const x of [1.235,2.062,3.15,4.203]){
   block(x,1.92,z,.069,1.21,.063,ox,PAINT);
   for(let j=0;j<7;j++)disc(x,1.472+.161*j,z+.036,.014,.019,zinc,METAL,6)
  }
  for(let j=0;j<12;j++)block(3.702,1.592+j*.071,z+.041,.735,.034,.036,0x462826,PAINT)
 }
 for(const x of [-.91,1.107]){
  block(x,1.692,-.29,.166,1.877,.573,red,PAINT);
  block(x,1.672,.005,.054,1.895,.038,zinc,BRIGHT);
  for(let j=0;j<8;j++)disc(x,.878+j*.204,.019,.024,.026,alloy,BRIGHT,6)
 }
 // Canvas hose reel with a continuous spiral, two flanges, swivel and brake.
 const hx=1.944,hy=2.037;
 disc(hx,hy,-.114,.611,.128,iron,METAL,36);
 turnZ(hx,hy,-.029,[[.516,-.06],[.603,-.068],[.618,.011],[.549,.02]],ox,PAINT,38);
 for(let j=0;j<3;j++)hoop(hx,hy,-.035+j*.078,.556,.046,j===0?0xb99966:0xd1c39f,TYRE,36);
 const turns=[];
 for(let j=0;j<=170;j++){
  const a=j*tau/29,s=.566-.01152*a;
  turns.push([hx+s*cos(a),hy+s*sin(a),.193+.009*sin(a*3.1)])
 }
 pipe(turns,.0386,0xe0cfa3,TYRE,7);
 for(let j=0;j<6;j++){
  const a=j*tau/6+.33;
  beam([hx+.07*cos(a),hy+.07*sin(a),.277],[hx+.58*cos(a),hy+.58*sin(a),.261],.027,red,5,PAINT)
 }
 hoop(hx,hy,.254,.59,.034,red,PAINT,36);hoop(hx,hy,.254,.308,.022,zinc,BRIGHT,26);
 disc(hx,hy,.259,.139,.193,red,PAINT,18);
 disc(hx,hy,.358,.086,.12,copper,BRIGHT,16);
 for(let i=0;i<4;i++)disc(hx,hy,.316+i*.021,.1,.013,zinc,BRIGHT,18);
 beam([hx,hy,.432],[hx+.184,hy-.18,.445],.034,alloy,6,BRIGHT);
 disc(hx+.189,hy-.178,.517,.052,.192,tar,TYRE,12);
 hose([[hx+.557,hy,.137],[2.487,1.628,.176],[2.087,1.348,.106],[1.591,1.463,.118],[1.342,1.83,.096],[1.181,1.529,.139],[1.092,1.229,.279],[.943,1.185,.289]],.053,0xb6975c,TYRE,28);
 // Quick-release coupler and a bent elbow seat the free end of the hose
 // on the fourth discharge port. The locking lugs share its centre line.
 const hoseEnd=.763;
 for(const [z,w,r,c] of [[.033,.046,.114,ox],[.078,.068,.094,zinc],[.122,.035,.092,copper],[.159,.053,.08,copper]]){
  disc(hoseEnd,1.218,z,r,w,c,BRIGHT,16)
 }
 for(const a of [-.27,pi-.27])beam([hoseEnd,1.218,.069],[hoseEnd+.128*cos(a),1.218+.128*sin(a),.069],.021,alloy,5,BRIGHT);
 hose([[hoseEnd,1.218,.131],[hoseEnd,1.218,.216],[.794,1.209,.265],[.883,1.198,.29],[.98,1.184,.289]],.071,copper,BRIGHT,13);
 for(let j=0;j<4;j++){
  const x=.876+.026*j;
  beam([x,1.19,.285],[x+.013,1.19,.285],.077,j%2?zinc:alloy,16,BRIGHT)
 }
 for(let i=0;i<6;i++){
  const a=tau*i/6+.33,x=hx+.579*cos(a),y=hy+.579*sin(a);
  disc(x,y,.281,.02,.023,alloy,BRIGHT,6);
  disc(hx+.163*cos(a),hy+.163*sin(a),.289,.015,.018,copper,BRIGHT,6)
 }
 const plateX=3.636;
 pressed(plateX,2.189,-.103,.654,.493,.061,.031,tar,METAL);
 mark(plateX,2.189,-.068,.622,.455,'plate');
 for(const a of sides)for(const b of sides)disc(plateX+.271*a,2.189+.181*b,-.061,.017,.02,alloy,BRIGHT,6);
 // Steel ladder in its low stowage rack and an adjustable roof monitor.
 for(const x of [.728,2.61,4.158]){
  block(x,2.801,-1.26,.132,.196,2.188,iron);
  block(x,2.878,-.222,.096,.371,.082,ox,PAINT)
 }
 for(const z of [-.313,-.877]){
  for(const y of [2.885,3.002])block(2.271,y,z,4.207,.071,.063,alloy,BRIGHT);
  for(let j=0;j<14;j++)block(.266+.303*j,2.942,z,.049,.134,.051,zinc)
 }
 for(let j=0;j<15;j++)beam([.23+.284*j,2.944,-.355],[.23+.284*j,2.944,-.889],.029,alloy,7,BRIGHT);
 for(const z of [-.214,-.703]){
  chain([[4.353,.61,z],[4.571,.61,z],[4.63,2.96,z],[4.59,3.17,z],[4.435,3.172,z],[4.313,2.889,z]],.042,zinc,7)
 }
 for(let j=0;j<9;j++)beam([4.604,.716+.262*j,-.695],[4.604,.716+.262*j,-.211],.032,zinc,7);
 crust(2.48,3.021,-.592,1.869,.083,.343,.292,.071,52);
 crust(2.697,2.692,-1.58,1.601,.077,.925,.366,.179);
 rimeEdge(.67,4.167,3.011,-.277,37,.656);
 const gun=[-.083,3.27,-1.389];
 for(const [y,h,m,c] of [[2.63,.172,.31,ox],[2.8,.116,.226,zinc],[2.916,.29,.137,red],[3.147,.065,.181,copper]])
  beam([gun[0],y,gun[2]],[gun[0],y+h,gun[2]],m,c,18,PAINT,m,true);
 hose([[-.083,3.013,-1.389],[-.083,3.272,-1.389],[.009,3.355,-1.372],[.334,3.411,-1.338]],.116,red,PAINT,11);
 const nozzle=t=>[.291+.807*t,3.421+.263*t,-1.334+.074*t];
 for(const [a,b,t,q,c] of [[0,.17,.142,.144,zinc],[.17,.679,.133,.071,red],[.679,.786,.126,.116,copper],[.785,.916,.1,.093,tar],[.916,1,.118,.113,alloy]])
  beam(nozzle(a),nozzle(b),t,c,13,c===red?PAINT:BRIGHT,q,true);
 disc(.21,3.311,-1.211,.074,.283,iron);
 hoop(.21,3.311,-1.078,.155,.023,clay,PAINT);
 for(const s of sides)beam([.21,3.311,-1.072],[.21+s*.153,3.311,-1.072],.018,zinc);
 // The cutaway lip leaves space for the shortwave rack to rise above
 // the pump. Two square sections run inside the fixed lifting rails.
 block(-.103,2.715,-1.563,2.447,.126,1.922,red,PAINT);
 block(-.901,2.716,-.369,.204,.117,.527,red,PAINT);
 block(.88,2.716,-.369,.386,.117,.527,red,PAINT);
 for(const x of [-.958,-.924,-.864,-.816,.733,.786,.842,.886,1.031]){
  fang(x,2.737,-.106,.017+.026*rnd(),.051+.076*rnd(),.088+.075*rnd())
 }
 block(.178,.797,-1.218,2.881,.427,1.44,tar,METAL);
 block(1.609,.853,-.719,1.532,.664,.523,tar,TYRE);
 block(2.718,1.296,-.847,1.737,.397,.678,ox,PAINT);
 // Pump station, pressure dials, valve handles, brass couplings and a filter.
 pressed(.091,1.693,-.546,1.899,1.786,.106,.085,tar,METAL);
 pressed(.069,1.654,-.451,1.813,1.595,.068,.061,0x45524d,METAL);
 block(.112,.847,-.141,2.072,.118,.693,iron);
 block(.112,.943,.208,2.031,.083,.063,zinc,BRIGHT);
 for(let i=0;i<16;i++)block(-.832+.122*i,.916,.041,.074,.041,.302,zinc,BRIGHT);
 function gauge(x,y,z,size,type){
  disc(x,y,z-.073,size+.044,.131,tar,METAL,24);
  disc(x,y,z-.011,size+.02,.026,copper,BRIGHT,22);
  hoop(x,y,z+.022,size+.007,.018,alloy,BRIGHT,24);
  const at=(a,s)=>{
   const u=cos(a)*s,v=sin(a)*s,p=[x+u*size,y+v*size,z+.011];
   p.move=[(155+311*type+139*u)/1024,1-(860-139*v)/1024,0,2];return p
  };
  for(let i=0;i<24;i++)panel(at(0,0),at(i*tau/24,1),at((i+1)*tau/24,1),null,white,INK);
  const z1=z+.024,w=.044*size;
  panel([x-w,y-.13*size,z1],[x+w,y-.13*size,z1],[x+.013*size,y+.877*size,z1],null,type?0xffb44c:red,NEEDLE,1,[x,y,0,0]);
  disc(x,y,z+.031,.073*size,.016,iron,BRIGHT,9)
 }
 gauge(-.609,1.76,-.247,.143,0);gauge(-.179,1.76,-.247,.142,1);
 gauge(.236,1.758,-.247,.129,0);
 for(let j=0;j<4;j++){
  const x=-.641+.468*j;
  const y=1.218;
  disc(x,y,-.282,.178,.278,iron,METAL,17);
  disc(x,y,-.107,.142,.123,copper,BRIGHT,18);
  for(let i=0;i<4;i++)disc(x,y,-.126+.024*i,.142,.012,alloy,BRIGHT,16);
  hoop(x,y,-.023,.124,.021,copper,BRIGHT);
  for(const f of sides)block(x+.147*f,y,-.053,.068,.092,.146,zinc,BRIGHT);
  if(j!==3){
   disc(x,y,-.017,.104,.05,j===1?tar:ox,PAINT,16);
   disc(x,y,.013,.066,.059,alloy,BRIGHT,6)
  }
  if(j===3)continue;
  const vx=x+.166,vy=1.477;
  disc(vx,vy,-.269,.04,.28,alloy,BRIGHT,8);
  hoop(vx,vy,-.119,.105,.016,j===1?red:copper,PAINT);
  for(let i=0;i<3;i++)beam([vx,vy,-.119],[vx+.094*cos(i*tau/3),vy+.094*sin(i*tau/3),-.119],.012,zinc,5)
 }
 for(let j=0;j<4;j++){
  const y=1.629+.116*j;
  block(.703,y,-.375,.329,.048,.084,tar,TYRE);
  for(let i=0;i<3;i++)disc(.594+i*.117,y,-.33,.034,.058,i===0?clay:zinc,BRIGHT,7)
 }
 // The cap chains run to tabs on the body, one link at a time.
 for(let i=0;i<3;i++){
  const x=-.641+.468*i;
  const p=[x+.13,1.181,-.003],q=[x+.182,1.407,-.295];
  beam(q,[q[0],q[1],-.44],.026,iron,6);
  const links=[];
  for(let j=0;j<=18;j++){
   const f=j/18,b=at(p,q,f);
   b[0]+=.058*sin(pi*f);b[1]-=.218*4*f*(1-f);b[2]+=.126*sin(pi*f);
   links.push(b)
  }
  for(let j=0;j<18;j++){
   const a=V(...links[j]),b=V(...links[j+1]),axis=b.clone().sub(a).normalize();
   const width=V(1,0,0).cross(axis).normalize();
   if(j%2)width.cross(axis).normalize();
   const mid=a.clone().lerp(b,.5),path=[];
   for(let k=0;k<=6;k++){
    const angle=tau*k/6;
    path.push(mid.clone().addScaledVector(width,.0117*cos(angle)).addScaledVector(axis,(.012+a.distanceTo(b)*.5)*sin(angle)).toArray())
   }
   pipe(path,.0039,j%2?alloy:zinc,BRIGHT,4)
  }
 }
 // The radio slides inside two steel channels. Brackets and a slack power lead
 // remain on the body, above the pump levers, even with the bay flooded.
 for(const x of [-.511,.475]){
  block(x,2.403,-.448,.102,1.031,.119,iron);
  block(x,2.391,-.387,.073,1.039,.043,zinc);
  for(let j=0;j<8;j++)disc(x,1.968+j*.128,-.359,.014,.016,tar,METAL,6)
 }
 hose([[.499,2.557,-.237],[.581,2.307,-.137],[.75,2.078,-.161],[.904,2.149,-.158],[.94,2.5,-.141]],.026,tar,TYRE);
 beam([.939,2.484,-.138],[.928,2.795,-.143],.046,zinc,9);
 beam([.93,2.792,-.139],[.817,4.217,-.222],.019,iron,7,METAL,.009);
 disc(.821,4.226,-.222,.023,.046,clay,PAINT,6);
 finish(cab,'03 / tender and pump');
 // Radio: cast case, rubber gasket, chip guards, speaker, tuning scale and mic.
 pressed(0,0,-.028,1.098,.644,.327,.059,0x39423f,METAL);
 pressed(0,0,.142,1.037,.599,.046,.045,tar,TYRE);
 pressed(0,0,.174,1.004,.561,.034,.035,0x596053,METAL);
 pressed(-.19,.092,.197,.562,.21,.038,.018,0x221f1b,METAL);
 mark(-.191,.093,.219,.517,.157,'bands',1);
 block(-.123,.098,.225,.008,.146,.008,0xce4627,PAINT);
 pressed(.29,.013,.195,.348,.451,.035,.027,tar,TYRE);
 for(let j=0;j<13;j++){
  const y=-.158+.028*j;
  block(.286,y,.223,.291,.013,.024,j%2?zinc:iron,BRIGHT)
 }
 mark(.288,-.166,.242,.218,.114,'call');
 for(const x of [-.385,-.025]){
  const y=-.137;
  disc(x,y,.211,.092,.049,tar,TYRE,21);hoop(x,y,.238,.079,.012,zinc,BRIGHT,18);
  disc(x,y,.257,.068,.051,0x292a24,TYRE,18);
  for(let i=0;i<17;i++){
   const a=tau*i/17;disc(x+.065*cos(a),y+.065*sin(a),.259,.005,.043,zinc,BRIGHT,4)
  }
  block(x-.021,y+.038,.285,.01,.031,.006,white,BRIGHT)
 }
 for(let j=0;j<3;j++)disc(-.263+j*.058,-.103,.207,.019,.048,j===1?0x69fdb8:0xf48b2c,j===1?LENS:LIVE,12);
 block(-.204,-.175,.209,.164,.043,.032,iron);
 for(const s of sides){
  for(const a of sides)disc(.46*s,.242*a,.199,.013,.02,alloy,BRIGHT,6);
  chain([[.575*s,-.163,.101],[.592*s,-.136,.24],[.592*s,.129,.24],[.575*s,.186,.101]],.022,zinc,7,BRIGHT);
 }
 for(const s of sides){
  // Convert the two rail shoes into the angled cabinet's frame.
  const x=s<0?-.511:.475,z=-.337;
  const u=x*cos(.43)+z*sin(.43),v=z*cos(.43)-x*sin(.43);
  block(u,-.205,v,.085,.316,.091,zinc);
  beam([u,-.333,v],[.449*s,-.333,.139],.058,iron,4);
  beam([u,-.06,v],[.439*s,-.109,-.149],.044,iron,4)
 }
 chain([[-.277,.312,-.03],[-.277,.396,-.03],[-.216,.426,-.03],[.216,.426,-.03],[.276,.385,-.03],[.276,.313,-.03]],.024,tar,8,TYRE);
 pressed(-.701,-.017,.174,.177,.301,.117,.043,0x161c1e,TYRE);
 for(let j=0;j<6;j++)block(-.695,.083-.024*j,.234,.132,.01,.011,zinc);
 // One unbroken coiled PTT lead. Its turns share an axis following the
 // catenary below the mic, including the two strain-relief boots.
 const cradle=[-.7,-.153,.187],jack=[-.311,-.21,.197];
 const flex=new T.CatmullRomCurve3([cradle,[-.706,-.314,.205],[-.561,-.478,.217],[-.424,-.41,.214],jack].map(p=>V(...p)));
 const lead=[];
 for(let j=0;j<=212;j++){
  const f=j/212,p=flex.getPoint(f),t=flex.getTangent(f);
  const r=.017*ss(f,.098,.126)*(1-ss(f,.811,.853)),a=f*27*tau;
  lead.push([p.x-t.y*r*sin(a),p.y+t.x*r*sin(a),p.z+r*cos(a)])
 }
 pipe(lead,.009,tar,TYRE,5);
 for(const p of [cradle,jack]){
  disc(...p,.024,.052,zinc,BRIGHT,12);
  beam(p,plus(p,0,-.057,.011),.019,tar,7,TYRE,.014)
 }
 for(const a of sides)for(const b of sides)disc(.102*a-.19,.1*b+.092,.222,.008,.01,copper,BRIGHT,6);
 crust(-.047,.312,.016,.484,.031,.145,.057,.022,26);
 finish(radio,'Shortwave / flood lift');
 // Copper fire badge with a folded pine, a winding enamel flame and a ring.
 const bx=.689,by=-.107,bz=.278;
 disc(bx,by,bz,.128,.039,copper,BRIGHT,12);
 disc(bx,by,bz+.023,.108,.013,0x215347,PAINT,12);
 hoop(bx,by,bz+.035,.11,.009,gold,BRIGHT,24);
 for(let i=0;i<3;i++){
  const h=by-.051+.038*i,w=.065-.014*i;
  panel([bx-.018-w,h,bz+.042],[bx-.018,h+.067,bz+.042],[bx-.018+w,h,bz+.042],null,0xffc674,BRIGHT)
 }
 block(bx-.018,by-.058,bz+.039,.017,.047,.009,copper,BRIGHT);
 const flame=[[.018,-.061],[.054,-.071],[.083,-.039],[.078,.004],[.061,-.012],[.048,.043],[.04,-.006],[.016,-.027]];
 for(let j=0;j<flame.length;j++){
  const p=a=>[bx+a[0],by+a[1],bz+.047];
  panel(p([.051,-.029]),p(flame[j]),p(flame[(j+1)%flame.length]),null,j%2?0xd84a24:0xee7530,PAINT)
 }
 hoop(bx,by+.137,bz,.023,.006,alloy,BRIGHT,14);
 chain([[bx,by+.155,bz],[.665,.116,.266],[.583,.148,.245]],.009,copper,5);
 finish(badge,'Copper fire badge');

 // Lower trestle is plumb as far as the buckled collar. The broken head,
 // catwalk and torn guys each follow their own physical attachment point.
 seed=419123;
 const steel=0x533c31,beamWood=0x886448,blackOak=0x382e27;
 const toe=(sx,sz,f)=>[sx*lerp(2.671,1.678,f),4.471*f,sz*lerp(2.27,1.396,f)];
 for(const sx of sides)for(const sz of sides){
  const a=toe(sx,sz,0),b=toe(sx,sz,1);
  block(a[0],.191,a[2],.88,.726,.912,0x63605a);
  block(a[0],.568,a[2],.701,.113,.667,iron);
  beam(a,b,.219,steel,4,METAL,.183);
  beam(plus(a,sx*.112,0,-sz*.089),plus(b,sx*.111,0,-sz*.064),.077,iron,4);
  for(let j=0;j<2;j++){
   const t=j*.5,e=t+.5;
   beam(toe(sx,sz,t),toe(-sx,sz,e),.089,blackOak,4);
   beam(toe(sx,sz,t),toe(sx,-sz,e),.086,iron,4);
   if(sz>0)beam(toe(sx,sz,e),toe(sx,-sz,e),.097,steel,4)
  }
  for(const h of [.145,.512,.856]){
   const p=toe(sx,sz,h);
   block(...p,.428,.246,.416,iron);
   if(sz>0)for(const s of sides)disc(p[0]+.121*s,p[1],p[2]+.221,.041,.047,zinc,BRIGHT,6)
  }
  drift(a[0],.23,a[2],1.12,.351,.948,.78,.49,9)
 }
 for(const s of sides){
  block(0,2.219,s*1.832,4.679,.164,.164,steel);
  block(0,4.418,s*1.414,3.823,.27,.234,iron);
  block(0,4.627,s*1.412,3.874,.109,.358,steel);
  beam([0,4.49,1.56*s],[0,4.49,1.729*s],.242,zinc,10,METAL,.245,true);
  beam([-.47,4.28,s*1.56],[0,4.63,s*1.56],.118,steel,4);
  if(s===1)for(let j=0;j<9;j++){
   const x=-1.708+j*.385;
   if(j===5||j===6)continue;
   block(x,4.691,0,.358,.092,3.23,beamWood,TIMBER)
  }
 }
 // One climbing section has bent away from the foundation.
 for(const x of [-1.27,-.566]){
  chain([[x-.124,.031,2.24],[x,1.379,1.869],[x,3.184,1.729],[x+.18,4.68,1.491]],.057,iron)
 }
 for(let j=0;j<14;j++){
  if(j===5||j===11)continue;
  const y=.277+j*.323,z=y<1.48?2.24-.28*y:2.023-.106*y,x=.174*ss(y,2.77,4.61);
  beam([-1.271+x,y,z],[-.56+x,y+(j===6?.16:0),z],.047,zinc)
 }
 for(let j=0;j<12;j++)fang(-1.78+3.56*rnd(),4.687,1.578,.037+.057*rnd(),.1+.34*rnd(),.51+.74*rnd());
 finish(foot,'North ridge / fixed trestle');
 const head=(sx,sz,f)=>[sx*lerp(1.678,1.236,f),f*5.192,sz*lerp(1.396,1.148,f)];
 for(const sx of sides)for(const sz of sides){
  const a=head(sx,sz,0),b=head(sx,sz,1);
  beam(a,b,.184,steel,4,METAL,.159);
  for(let j=0;j<3;j++){
   const t=j/3;
   const low=head(sx,sz,t),high=head(-sx,sz,t+1/3);
   if(j===1&&sx>0&&sz>0){
    const p=at(low,high,.47);
    chain([low,plus(p,.131,-.389,.468),plus(p,-.241,-.729,.349)],.072,steel,4);
    beam(high,plus(p,.127,.361,.112),.072,iron,4)
   }else beam(low,high,.075,iron,4);
   beam(low,head(sx,-sz,t+1/3),.078,steel,4);
   block(...low,.385,.204,.344,iron)
  }
  beam([a[0],.04,a[2]],[0,.014,a[2]],.183,steel,4);
  beam(head(sx,sz,.69),[2.32*sx,5.19,sz*1.72],.133,steel,4);
  beam(head(sx,sz,.843),[2.19*sx,5.09,sz*2.219],.108,blackOak,4,TIMBER)
 }
 for(let j=1;j<4;j++)for(const s of sides){
  beam(head(1,s,j/3),head(-1,s,j/3),.082,steel,4);
  beam(head(s,1,j/3),head(s,-1,j/3),.077,steel,4)
 }
 // The upper stair is missing three treads. A loop of handline fell through.
 for(const side of sides){
  const z=.457+side*.414;
  chain([[-1.24,.052,z],[1.211,2.511,z],[-1.181,5.08,z]],.091,wood,4,TIMBER);
  chain([[-1.24,.731,z],[1.211,3.201,z],[-1.181,5.831,z]],.045,zinc,4);
  for(const x of [-1.2,1.218])beam([x,x<0?.0:2.52,z],[x,x<0?.758:3.29,z],.046,zinc,4)
 }
 for(let i=0;i<23;i++){
  const f=i/22;
  if(i===8||i===12||i===13)continue;
  block(1.208-2.4*abs(2*f-1),.128+f*4.945,.452,.28,.071,.89,beamWood,TIMBER)
 }
 cord([1.427,2.57,1.341],[-1.388,4.626,1.38],2.82,.037,blackOak);
 for(const z of [-1.74,-.56,.56,1.74]){
  block(-.335,5.142,z,4.961,.231,.192,steel);
  block(-.328,5.26,z,4.983,.081,.282,zinc)
 }
 for(let i=0;i<19;i++)block(-2.719+.25*i,5.377,0,.24,.147,5.278,i%3?wood:0x453529,TIMBER);
 for(const s of sides){
  const x=s===1?1.863:-2.739;
  for(let j=0;j<7;j++){
   const t=lerp(-2.559,2.559,j/6);
   if(s<0||j<2){
    beam([x,5.477,t],[x,6.48,t],.057,steel);
    if(j<6&&(s<0||j===0))for(const y of [5.898,6.44])beam([x,y,t],[x,y,t+.858],.05,steel)
   }
   const f=-2.719+.748*j;
   beam([f,5.366,2.593*s],[f,6.452,2.593*s],.054,steel);
   if(j<6&&(j!==4||s<0))for(const y of [5.896,6.417])beam([f,y,2.593*s],[f+.757,y,2.593*s],.043,zinc)
  }
 }
 chain([[.274,6.413,2.593],[.602,6.159,2.782],[.819,5.927,2.837]],.047,steel);
 // Boarded lookout. The split on the front continues into missing wall boards.
 const wall=1.856;
 for(let j=0;j<9;j++){
  const y=5.512+j*.103,c=[0x6f4031,0x80503a,0x613e32][j%3];
  for(const s of sides){
   block(s*1.885,y,0,.106,.096,3.576,c,TIMBER);
   if(s>0&&j<7){
    const slit=.619-.087*j;
    block((slit-1.982)/2,y,1.841,slit+1.854,.096,.151,c,TIMBER);
    block((slit+2.1)/2,y,1.838,1.791-slit,.096,.15,c,TIMBER)
   }else block(0,y,s*1.828,3.758,.096,.138,c,TIMBER)
  }
 }
 for(const s of sides){
  for(const y of [6.401,7.432]){
   block(0,y,s*wall,3.869,.137,.152,0xb8a375,TIMBER);
   block(s*1.867,y,0,.146,.137,3.671,wood,TIMBER)
  }
  for(let j=0;j<5;j++){
   const t=-1.814+j*.907;
   block(t,6.869,s*wall,.099,1.286,.126,j%2?zinc:wood,TIMBER);
   block(s*1.866,6.884,t,.135,1.142,.103,wood,TIMBER);
   if(j===4)continue;
   if(!(s>0&&j===2))block(t+.455,6.911,s*1.804,.858,.952,.038,0x1a2428,GLASS);
   if(!(s>0&&j===3))block(s*1.834,6.911,t+.454,.036,.952,.832,0x1d2527,GLASS)
  }
  for(const j of sides)block(1.864*j,6.491,s*1.836,.166,2.218,.164,0x44372f,TIMBER)
 }
 panel([.04,6.477,1.815],[.669,6.477,1.815],[.488,6.706,1.815],[.17,6.635,1.815],0x526165,GLASS);
 panel([.88,7.391,1.815],[.181,7.391,1.815],[.612,6.991,1.815],null,0x3e515d,GLASS);
 beam([-1.676,6.47,1.969],[-.901,7.39,1.982],.091,wood,4,TIMBER);
 beam([-.932,6.54,1.998],[-1.622,7.326,1.998],.084,wood,4,TIMBER);
 block(.667,6.145,.344,1.473,.137,.719,wood,TIMBER);
 block(.84,6.703,.202,.163,1.336,.19,iron);
 block(-.626,5.871,2.749,2.134,.837,.143,tar,METAL);
 mark(-.626,5.872,2.828,2.061,.772,'tower');
 // Hipped, corrugated roof. One corner is stripped to the rafters.
 const ridge=[.011,8.225,-.077];
 for(let j=0;j<4;j++){
  const roofPoint=(f,t)=>{
   const a=Q*j,dx=lerp(-2.274,2.274,f),dz=2.226;
   return at([dx*cos(a)+dz*sin(a),7.525,dz*cos(a)-dx*sin(a)],ridge,t)
  };
  const p=roofPoint(0,0),q=roofPoint(1,0);
  beam(p,q,.111,blackOak,4,TIMBER);beam(p,ridge,.083,steel,4);
  for(let i=0;i<15;i++){
   const a=i/15,b=(i+1)/15,gap=j===1&&i<5;
   const u=roofPoint(a,gap?.66:0),v=roofPoint(b,gap?.66:0);
   panel(u,v,ridge,null,i%3?0x503a31:0x664536,METAL);
   beam(roofPoint(a,0),ridge,gap?.048:.026,gap?blackOak:zinc,4)
  }
  if(j===1)continue;
  for(let i=0;i<5;i++)beam(roofPoint(.064+.216*i,0),roofPoint(.064+.216*i,.614),.037,steel,4)
 }
 // Wind-bent antenna, protected stove pipe and the red lenticular beacon.
 for(const x of [-.108,.108])chain([[x,8.039,0],[x,8.914,0],[x-.165,9.392,-.133]],.041,zinc);
 for(const h of [8.86,9.17,9.491]){
  const x=-.092-(h-9.)*.17;
  beam([x-.621,h,-.112],[x+.647,h,-.112],.034,iron,5)
 }
 cord([-1.951,7.62,.025],[-.117,9.271,0],.12,.013,tar);
 beam([1.041,7.808,-.69],[1.041,8.643,-.69],.119,iron,9);
 beam([1.041,8.673,-.69],[1.041,8.751,-.69],.228,zinc,10,METAL,.186,true);
 const beacon=[-.12,7.967,2.128];
 for(const [a,b,t,c,k] of [[7.449,7.76,.076,iron,METAL],[7.735,7.801,.242,iron,METAL],[7.8,8.154,.175,0xff2409,LENS],[8.154,8.222,.224,iron,METAL]])
  beam([beacon[0],a,beacon[2]],[beacon[0],b,beacon[2]],t,c,13,k,t,true);
 for(let i=0;i<6;i++){
  const x=-.12+.184*cos(tau*i/6),z=2.128+.184*sin(tau*i/6);
  beam([x,7.795,z],[x,8.17,z],.016,tar)
 }
 for(const x of [-1.446,.189]){
  block(x,5.893,2.653,.093,.924,.159,iron);
  for(const y of [5.561,6.156])disc(x,y,2.842,.038,.04,alloy,BRIGHT,6)
 }
 for(const z of [-2.138,2.138]){
  crust(-.022,7.513,z,2.281,.131,.218,.224,.152,32);
  for(let j=0;j<20;j++)fang(-2.1+.224*j,7.532,z+.068*wig(),.034+.033*rnd(),.13+.23*rnd(),.23+.443*rnd())
 }
 crust(-2.227,7.533,-.073,.182,.102,2.233,.189,.118,27);
 const socket=[-2.678,9.13,1.569];
 beam([-2.739,5.367,1.568],socket,.047,iron,7,BRIGHT,.032,true);
 beam([-2.749,6.69,1.568],[-2.069,7.51,1.568],.041,steel);
 beam([-2.678,9.117,1.569],[-2.678,9.185,1.569],.076,zinc,7,BRIGHT,.042,true);
 finish(bent,'North ridge / lookout');
 // The wind sock remains tethered to its own post. Its seams move with
 // the wind, while the suspension cords stay on the post's end stop.
 const sock=group(foot);
 const mouth=(i,t=0,far=t)=>{
  const a=tau*i/12;
  const size=.227*(1-.52*t)*(1+.084*sin(6.51*t+3*a));
  const p=[-.413-1.946*far,-.29-.209*far-.334*far*far+size*cos(a),.057+size*sin(a)+.071*sin(3.85*far)];
  p.move=[far,cos(a),sin(a),0];return p
 };
 for(const i of [1,5,9])beam([0,0,0],mouth(i),.012,blackOak,4);
 const fringe=[.864,1.07,.882,.804,.916,1.12,1.09,.911,.721,1.13,.843,.946];
 for(let i=0;i<12;i++){
  const j=(i+1)%12;
  beam(mouth(i),mouth(j),.021,zinc,5);
  for(let a=0;a<18;a++){
   if((i===6||i===8)&&a>11||i===2&&a>14)continue;
   const back=(t,k)=>t+.97*ss(t,.669,1)*(fringe[k]-1);
   const f=a/18,g=(a+1)/18;
   const hex=(a>=5&&a<8||a>=13&&a<15)?0xf2dfbf:0xd34021;
   panel(mouth(i,f,back(f,i)),mouth(j,f,back(f,j)),mouth(j,g,back(g,j)),mouth(i,g,back(g,i)),hex,TATTER,a%4===0?.74:.94)
  }
 }
 finish(sock,'Wind direction / torn canvas');
 // One whole cantilever breaks away. Its broken inner planks retain
 // the spacing of the sockets above after the platform comes to rest.
 for(let j=0;j<18;j++){
  const z=-2.356+.281*j,length=1.061+.36*rnd(),off=j===11?.41:0;
  if(j!==4&&j!==12)block(length*.5+off,0,z,length,.137,.269,j%2?wood:beamWood,TIMBER)
 }
 for(const z of [-1.805,0,1.821]){
  block(.57,-.143,z,1.549,.143,.161,steel);
  beam([-.331,-.64,z],[.83,-.158,z],.083,iron,4)
 }
 for(let i=0;i<7;i++){
  const z=-2.49+.831*i;
  beam([1.261,-.056,z],[1.272,1.081,z],.053,steel,5);
  if(i<6)for(const y of [.58,1.046])beam([1.269,y,z],[1.269,y,z+.834],.051,zinc,5)
 }
 for(const s of sides)for(const y of [.552,1.04])beam([.11,y,s*2.477],[1.27,y,s*2.477],.049,zinc);
 for(let i=0;i<6;i++)drift(.672,.08,-2+i*.79,.543,.086,.51,.316,.157,8);
 hoop(.035,-.095,-2.36,.112,.042,steel,METAL,11);
 finish(deck,'North ridge / fallen walk');

 // The steel head rotates around the shear pins, never around its centre.
 // Carry the guys and the torn diagonal braces with their original sockets.
 const ties=[];
 function guy(from,to,slack,thickness,c=tar,n=18){
  const id=pos.length/3;
  for(let i=0;i<n;i++)beam([i/n,0,0],[(i+1)/n,0,0],thickness,c,4);
  ties.push({id,from,to,slack,n})
 }
 const pin=(x,y,z)=>()=>[x,y,z];
 const onHead=(x,y,z)=>angle=>[x*cos(angle)-y*sin(angle),4.49+x*sin(angle)+y*cos(angle),z];
 for(const s of sides){
  guy(pin(-8.74,.63,2.341*s),onHead(-2.586,5.217,2.113*s),.108,.042);
  guy(pin(7.443,.49,3.01*s),onHead(1.86,5.283,2.0*s),1.18,.031,iron);
  guy(pin(-1.693,4.369,1.405*s),onHead(-1.578,.488,1.405*s),0,.154,steel,1);
  guy(pin(-1.693,4.319,1.405*s),onHead(-.52,.017,1.405*s),0,.122,iron,1);
  guy(pin(1.72,3.271,1.4*s),onHead(1.685,.11,1.4*s),0,.137,steel,1)
 }
 guy(pin(-5.969,6.43,-5.262),onHead(-1.974,7.42,-1.864),1.7,.023,tar);
 const lineMesh=finish(foot,'North ridge / stays',27),attr=lineMesh.geometry.attributes.position;
 const raw=attr.array.slice();
 // Preserve the orientation and cross section of each stay when the
 // upper frame shifts. Both ends of each adjoining ring use the same tangent.
 const normals=lineMesh.geometry.attributes.normal,atRest=normals.array.slice();
 function resetGuys(angle){
  for(const {id,from,to,slack,n} of ties){
   const p=from(angle),q=to(angle),dx=q[0]-p[0],dz=q[2]-p[2];
   for(let j=id;j<id+16*n;j++){
    const i=3*j,t=raw[i],dy=q[1]-p[1]-4*slack*(1-2*t);
    const across=Math.hypot(dx,dy),len=Math.hypot(across,dz);
    const ex=dx/across,ey=dy/across,ez=dz/len;
    const u=raw[i+1],v=raw[i+2];
    attr.setXYZ(j,p[0]+t*dx-ey*u-ex*ez*v,lerp(p[1],q[1],t)-4*slack*t*(1-t)+ex*u-ey*ez*v,p[2]+t*dz+v*across/len);
    const a=atRest[i+1],b=atRest[i+2];
    normals.setXYZ(j,-ey*a-ex*ez*b,ex*a-ey*ez*b,b*across/len)
   }
  }
  attr.needsUpdate=normals.needsUpdate=true
 }
 for(const s of sides){
  for(const [x,y,z] of [[-8.74,.63,2.341*s],[7.443,.49,3.01*s]]){
   block(x,y*.43,z,.73,y+.17,.736,0x605e54);
   beam([x-.211,y,z],[x+.211,y,z],.089,0x794129,6);
   drift(x,.244,z,.79,.242,.642,.57,.212,8)
  }
 }
 beam([-5.969,0,-5.262],[-5.969,6.53,-5.262],.17,blackOak,9,CHAR,.099);
 block(-5.969,6.112,-5.262,1.22,.137,.142,wood);
 finish(foot,'North ridge / anchors');
 // A loose fan of cold grey ash has blown under the engine. Snow follows
 // the long wheel ruts and gathers on the sheltered side of the saw stacks.
 function groundY(x,z){
  const lane=X+cos(az)*x+sin(az)*z,front=Z-sin(az)*x+cos(az)*z;
  const road=ss(front,-11.1,-9.82)*(1-ss(lane,-1.83,-1.03))+ss(front,-8.82,-7.81);
  const mound=ss(-z,6.5,29)*(.34*sin(.216*x-.31*z)+.31*cos(x*.72+z*.25));
  const texture=.051*sin(2.17*x-.52*z)+.032*cos(5.3*z+3.37*x)+.023*sin(4.62*x+.93*z);
  const shoulder=.211*(1-ss(Math.hypot(x,z),3.61,11.62));
  return floor+.333+texture+mound+shoulder-.53*Math.min(1,road)
 }
 function earth(){
  const path=[],index=[],local=[],uv=[];
  // Increase sampling only near the engine. Snow and soil are one continuous
  // surface, including the windward slope against the two sides of the cab.
  const nx=146,nz=130;
  const round=u=>Math.exp(-u*u);
  for(let j=0;j<=nz;j++){
   const z=j<94?lerp(-5.33,-19,j/94):lerp(-19,-54.33,(j-94)/36);
   for(let i=0;i<=nx;i++){
    const x=i<16?lerp(-43,-4.88,i/16):i<128?lerp(-4.88,12.8,(i-16)/112):lerp(12.8,43,(i-128)/18);
    const [a,b]=siteXZ(x,z),p=path.length/3;
    const fade=ss(abs(x),27,42),v=ss(-z,34,54);
    const near=ss(z,-9.12,-5.34);
    const point=1-ss(x,-2.18,-1.56);
    const pad=ss(z,-11.6,-9.746)*point;
    const t=a*cos(turn)-b*sin(turn),u=a*sin(turn)+b*cos(turn);
    const noise=.092*sin(6.4*t+2.79*u)+.109*sin(3.41*u-1.914*t)+.076*cos(1.86*t-2.35*u);
    const front=round((t+3.973+noise)*1.09)*round((u+1.31)*.46);
    const sides=round((abs(u+1.354)-1.374+noise)*1.174)*(1-ss(abs(t-.143),3.86,5.107));
    const wind=round((u-1.195-noise)*1.54)*round((t-2.9)*.937);
    const crest=Math.max(front,.71*sides)+(1+noise)*.19*Math.min(front,sides)+.529*wind;
    const accumulation=crest*(.82+.134*sin(2.73*t+u)+.212*cos(1.347*t-u*1.66));
    const y=groundY(a,b)+.295*accumulation,dist=Math.max(fade,near*(1-ss(crest,.02,.362)),v,pad);
    path.push(a,y,b);local.push(a,b);
    const slide=(.062+.238*ss(abs(a),1.5,13))*(1-dist)*(.884+.22*rnd());
    uv.push(1-dist,slide+.975*accumulation);
    if(i&&j)index.push(p-nx-2,p-nx-1,p,p,p-1,p-nx-2)
   }
  }
  const geom=new T.BufferGeometry();
  geom.setAttribute('position',new T.Float32BufferAttribute(path,3));
  geom.setAttribute('lay',new T.Float32BufferAttribute(local,2));
  geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geom.setIndex(index);
  const shader=new T.ShaderMaterial({uniforms:uni,transparent:true,depthWrite:true,side:T.DoubleSide,forceSinglePass:true,
   vertexShader:`
    uniform vec4 frost;
    attribute vec2 lay;
    varying vec3 wp;varying vec2 p;varying float edge,bank;
    void main(){
     vec3 q=position;bank=uv.y;q.y+=bank*frost.x;
     vec4 w=modelMatrix*vec4(q,1.);
     wp=w.xyz;p=lay;edge=uv.x;
     gl_Position=projectionMatrix*viewMatrix*w;
    }`,
   fragmentShader:skyParams+`
    uniform vec4 frost,weather,squall;
    uniform float rain;
    varying vec3 wp;varying vec2 p;varying float edge,bank;
    float margin(vec2 q,vec2 pad){return length(max(vec2(0.),abs(q)-pad));}
    void main(){
     if(edge<.025)discard;
     float dist=length(wp-cameraPosition);
     vec2 tr=mat2(.7364,.6765,-.6765,.7364)*p;
     float grit=wn(p*23.978),mud=wn(p*3.692+.38*grit),scree=wn(p*1.34+mud*.83);
     float ash=wn(p*.44+.52*scree),pit=wn(p*74.6),ruff=wn(p*vec2(.97,4.4)+scree);
     vec2 trail=tr+vec2(0.,.009*tr.x*tr.x);
     float rut=abs(abs(trail.y+1.417)-1.098);
     float tyres=(1.-smoothstep(.105,.286,rut))*(1.-smoothstep(8.,11.,abs(trail.x-5.211)));
     float tread=(.57+.43*cos(39.*trail.x+abs(rut)*23.))*tyres;
     float ice=clamp(frost.x+.51*squall.w+.373*rime,0.,1.);
     float fill=.34*mud+.31*scree+.48*ash+.11*pit+.118*grit+.16*ruff;
     float snow=smoothstep(.649,.915,fill+.46*ice+.24*smoothstep(.222,.57,bank)-(.16*rain+.193*tyres)*(1.-ice));
     vec3 dirt=mix(vec3(.049,.039,.036),vec3(.257,.211,.181),.53*grit+.35*mud+.19*scree);
     dirt*=.49+.46*pit+.49*ash;
     vec3 col=mix(dirt,vec3(.614,.697,.784)*(.47+.31*grit+.13*mud+.24*pit+.123*ruff),snow);
     vec3 d=normalize(cross(dFdx(wp),dFdy(wp)));if(d.y<0.)d=-d;
     float slope=.88+.19*max(dot(d,vec3(-.71,.56,-.396)),0.)-.22*(1.-d.y);
     col*=slope*(1.-(.23*tyres+.51*tread)*(1.-ice));
     // Contact penumbra is tied to the real wheelbase, not to the camera.
     float car=margin(tr-vec2(.334,-1.382),vec2(3.968,1.192));
     float wheels=min(abs(tr.x+2.39),abs(tr.x-2.721));
     float base=margin(p-vec2(-20.16,-16.36),vec2(2.77,2.283));
     float stacks=margin(p-vec2(-9.86,-4.78),vec2(2.522,1.34));
     float footprint=exp(-car*1.39)*.47+exp(-car*4.55)*.47;
     footprint+=.239*exp(-4.*(wheels*wheels+.25*(tr.y+.21)*(tr.y+.21)));
     footprint+=.52*exp(-base*.59)+.69*exp(-stacks*1.64);
     col*=1.-clamp(footprint*(1.-smoothstep(.284,.992,bank)*(.16+.31*frost.x)),.0,.962);
     col*=mix(vec3(.81,.866,.954),vec3(.284,.346,.416),rain);
     float haze=smoothstep(18.,54.,dist);
     col=mix(col,vec3(.49,.476,.501)*(1.-rain*.71),.44*haze+.18*squall.x);
     col=noct(col*mix(vec3(1.),vec3(.54,.36,.22),cinder));
     col+=vec3(.58,.157,.039)*frost.w*exp(-.49*length(p-vec2(-12.27,-9.829)))*(.34+.39*grit)*(1.-.84*rain)*(1.-smoothstep(-.85,-.04,weather.w));
     col+=vec3(.638,.361,.126)*weather.z*exp(-.76*length(tr-vec2(-4.,-.794)))*(.076+.71*night);
     col+=vec3(.27,.32,.393)*arc;
     gl_FragColor=vec4(col,smoothstep(.04,.886,edge));
    }`});
  const m=new T.Mesh(geom,shader);m.name='Rutted snow and ash';root.add(m);m.renderOrder=-1
 }
 earth();

 // Burn scars and the saw cut are geometry down to the curled edge of
 // the bark. The pale heartwood on the stack catches the last warm light.
 seed=30171;
 function cutLog(a,b,r,n=8){
  const axis=V(...b).sub(V(...a)).normalize(),p=V(0,1,0);
  if(abs(axis.y)>.914)p.set(1,0,0);
  p.cross(axis).normalize();
  const q=V().crossVectors(axis,p);
  const ring=[];
  for(let i=0;i<n;i++){
   const t=(i+wig()*.27)*tau/n;
   ring.push([cos(t),sin(t),.88+.22*rnd(),wig()*.26])
  }
  const end=(o,s,h=0,w=1)=>ring.map(([x,y,m,j])=>{
   const d=r*m*w,e=r*s*(h+j);
   const t=[o[0]+d*(p.x*x+q.x*y)+e*axis.x,o[1]+d*(p.y*x+q.y*y)+e*axis.y,o[2]+d*(p.z*x+q.z*y)+e*axis.z];
   t.move=[x,y,0,0];return t
  });
  const lo=end(a,-1),hi=end(b,1);
  bridge(lo,hi,rnd()<.46?0x3b3028:0x584339,CHAR);
  for(const s of sides){
   const tip=end(s>0?b:a,s,.021,.87);
   bridge(s>0?hi:lo,tip,wood,CHAR);
   close(tip,s>0?0xa77f59:0x7e5e4b,SAWN)
  }
 }
 // Stacked logs with individual retaining stakes. The last one rolled forward.
 for(let j=0;j<3;j++){
  for(let i=0;i<6-j;i++){
   const x=-11.321+.622*(i+j*.5),y=floor+.589+.523*j,z=-3.511+.311*wig();
   cutLog([x-.679,y+.133,-7.931],[x,y,z],.306,10);
   if(j===2||i===0||i===5-j)crust(x-.216,y+.253,z-1.408,.323,.121,1.48,.274,.142,14)
  }
 }
 for(const x of [-11.773,-7.824]){
  beam([x,floor,-3.739],[x-.189,floor+2.254,-3.643],.084,steel,5);
  beam([x,floor,-7.131],[x-.194,floor+2.233,-7.101],.091,steel,5)
 }
 cutLog([-12.14,floor+.633,-3.172],[-7.52,floor+.562,-2.724],.237,9);
 cutLog([-9.66,floor+.613,-2.346],[-5.35,floor+.465,-3.79],.174,9);
 for(let i=0;i<9;i++){
  const x=-11.461+.45*i;
  drift(x,floor+.372,-2.613,.514+.72*rnd(),.152+rnd()*.252,.77+.5*rnd(),.37+.292*rnd(),.29,10)
 }
 // Bare trunks are not planes. Branch scars, splintered tops, charred bark
 // and uneven forks are distributed against the two distant silhouettes.
 function spruce(x,z,h,r,closeUp,lean){
  const ground=groundY(x,z),turn=rnd()*tau,depth=.077*wig(),charcoal=rnd()<.59?0x42342c:0x302c2a;
  const n=closeUp?9:5;
  const point=f=>[x+h*f*lean+.58*r*sin(f*5+turn),ground+f*h,z+h*depth*f+.27*r*sin(9*f+turn)];
  const flutes=Array.from({length:n},()=>[.88+.211*rnd(),.76+.42*rnd(),rnd()-.42]);
  let last;
  for(const [f,w] of (closeUp?[[0,1.74],[.058,1.23],[.344,.937],[.78,.676],[1,.394]]:[[0,1.32],[.44,.802],[1,.293]])){
   const row=[],o=point(f);
   for(let i=0;i<n;i++){
    const a=tau*i/n+f*.307,[d,g,s]=flutes[i],b=r*w*d;
    row.push(plus(o,cos(a)*b,f===1?s*r*3.68:(f===0?-r*1.491:r*s*.17),sin(a)*b))
   }
   if(last)for(let i=0;i<n;i++){
    const j=(i+1)%n;
    panel(last[i],last[j],row[j],row[i],charcoal,CHAR,flutes[i][1])
   }
   last=row
  }
  const top=point(.995);
  for(let i=0;i<n;i++)panel(last[i],last[(i+1)%n],top,null,i%3?wood:blackOak,TIMBER);
  if(closeUp){
   for(let i=0;i<6;i++){
    const a=i*tau/6+turn,b=point(.072);
    beam(plus(b,-.11*r,.0,.0),[x+3.47*r*cos(a),ground-.1,z+3.74*r*sin(a)],r*.438,charcoal,5,CHAR,.083);
    const c=point(.41),d=point(.81),dx=r*cos(a),dz=r*sin(a);
    chain([plus(b,1.03*dx,0,1.03*dz),plus(c,.958*dx,0,.948*dz),plus(d,.613*dx,0,.685*dz)],r*.104,tar,4,CHAR)
   }
   for(let i=0;i<7;i++){
    const a=i*tau/7+.877+turn,b=point(.092),c=point(.345),e=point(.78);
    const strip=(p,f,w,v=0)=>plus(p,f*r*cos(a)-w*r*sin(a),v*h,f*r*sin(a)+w*r*cos(a));
    const p=strip(b,1.26,.013),q=strip(c,1.064,.078,.009);
    const u=strip(c,1.14,-.052),k=strip(e,.667,.069,-.022*i);
    panel(p,q,u,null,0x684530,CHAR);
    panel(q,u,k,null,i%3?0x684530:0x915a38,CHAR);
    const y=.074+.049*i,o=point(y);
    const scarA=strip(o,1.159,-.083),scarB=strip(o,1.17,.174,.016);
    panel(scarA,scarB,strip(o,1.443,.147,.021),strip(o,1.192,.051,-.045),i%2?0x6b4d34:0x392b25,CHAR)
   }
   drift(x,ground-.03,z,r*2.918,.196,r*2.623,.37,.386,10)
  }
  const count=closeUp?15:8;
  for(let i=0;i<count;i++){
   const f=.19+.752*(i+rnd())/count,a=turn+2.397*i+.51*wig(),o=point(f);
   const mag=(closeUp?.167:.144)*h*(.42+.67*rnd())*(.38+.71*(1-f)),m=r*(.17+.207*(1-f));
   const d=cos(a)*mag,g=sin(a)*mag;
   const root=plus(o,d*.52,mag*wig()*.29,g*.41);
   const tip=plus(o,d,mag*(.26+wig()*.671),g);
   beam(o,root,m,charcoal,4,CHAR,m*.61);beam(root,tip,m*.662,charcoal,4,CHAR,m*.162);
   if(!closeUp)continue;
   if(i%3!==1){
    const split=plus(root,cos(a+1.017)*mag*.61,mag*(.089+.466*rnd()),sin(a+1.017)*mag*.61);
    beam(root,split,m*.47,tar,4,CHAR,m*.097);
    if(i%2)beam(split,plus(split,d*.42,.291*mag,g*.44),m*.17,tar,4,CHAR,m*.05)
   }
   // The upper forks split into threadlike, angular limbs. Most of the
   // downward ones have burned off, leaving short black spurs.
   if(i%4===1||i%5===0||f>.72){
    const n=.63+.27*sin(1.719*i+a),v=plus(tip,d*n,mag*(.146+.32*n),g*n);
    beam(tip,v,m*.224,tar,4,CHAR,m*.122);
    for(let j=0;j<3;j++){
     const base=at(tip,v,.116+.428*j);
     const t=a-.46+j*.857;
     const tip2=plus(base,cos(t)*mag*(.31+.221*n),mag*(.146+.223*cos(i+j)),sin(t)*mag*.43);
     beam(base,tip2,m*.151,tar,4,CHAR,m*.048);
     if(j===1){
      const joint=at(base,tip2,.62);
      beam(joint,plus(joint,d*.21,.264*mag,g*.23),m*.116,blackOak,4,CHAR,m*.032)
     }
    }
   }
   // Mounded bands along windward branch tops grow from a dusting
   // into wet snow. Their undersides remain seated on the same bough.
   if(i%2===0){
    const band=(p,w,b)=>{
     const row=[];
     for(let j=0;j<5;j++){
      const alpha=j*pi/4,s=cos(alpha),t=sin(alpha);
      const q=plus(p,.94*s*w*sin(a),w*(.48+t*.66),-.94*s*w*cos(a));
      q.move=[s*w*sin(a)*.54,t*b,-s*w*cos(a)*.54,.08];row.push(q)
     }
     return row
    };
    const b0=band(o,m,.177),b1=band(root,m*.84,.24),b2=band(at(root,tip,.818),m*.32,.108);
    bridge(b0,b1,snow,SNOW,.884,true);bridge(b1,b2,snow,SNOW,.806,true)
   }
  }
 }
 // Keep the tower's notch open and the recovery channel clear of roots.
 for(let j=0;j<46;j++){
  const sx=-31+60*rnd(),sz=-36.12-15*rnd();
  if(sx/sz<.448&&sx/sz>.109&&j%4)continue;
  const [x,z]=siteXZ(sx,sz);
  spruce(x,z,5.76+rnd()*10.85,.165+.172*rnd(),false,wig()*.27)
 }
 for(const [sx,sz,h,r,lean] of [
  [-17.24,-16.37,13.21,.39,-.09],[-13.27,-16.19,8.27,.316,.047],[-14.86,-24.94,13.05,.445,.144],
  [-21.044,-29.76,14.819,.34,-.073],[-23.64,-22.13,13.26,.38,.12],[-11.25,-24.74,6.34,.31,.03],
  [-1.832,-25.71,7.357,.319,.148],[3.819,-21.87,9.618,.303,-.047],[6.38,-27.13,12.34,.372,-.02],
  [12.42,-24.734,13.54,.363,.052],[10.877,-13.764,9.486,.334,.09],[14.443,-15.779,8.86,.305,-.182],
  [17.45,-18.86,14.018,.44,.124],[19.32,-14.17,9.71,.328,-.074]
 ]){
  const [x,z]=siteXZ(sx,sz);spruce(x,z,h,r,true,lean)
 }
 // A burnt logging shed and a bank of embers anchor the middle distance.
 for(const s of sides){
  const z=-9.6+s*1.53;
  for(let i=0;i<5;i++){
   const x=-14.74-1.14*i;
   beam([x,floor,z],[x-.21,floor+2.81-i*.28,z],.106,blackOak,4,CHAR)
  }
  for(let i=0;i<6;i++)block(-16.988,floor+.434+.19*i,z,4.548,.175,.089,wood,TIMBER);
  for(let i=0;i<6;i++){
   const x=-14.81-i*.773,y=floor+2.83-.22*i;
   const p=[x,y,z],q=[x+.181,y+.78,-9.6];
   beam(p,q,.091,blackOak,4,CHAR);
   if(i<3||i===5)panel(p,q,plus(q,-.826,-.217,.012),plus(p,-.827,-.214,0),0x594437,METAL)
  }
 }
 for(let j=0;j<13;j++){
  const x=-13.65+3.19*rnd(),z=-10.64+rnd()*2.13,b=groundY(x,z),y=b+.169+.329*rnd();
  const a=[x-.85,y+.143*wig(),z],e=[x+.816,y+.31*wig(),z+.277*wig()];
  beam(a,e,.167,tar,6,CHAR,.129,true);
  const hot=.15+.148*rnd();
  chain([plus(a,.119,.025,.121),[x-.394,y+.093,lerp(a[2],e[2],.33)+hot*.45],[x+.077,y+.179,z],plus(e,-.147,.036,.11)],.027+.024*rnd(),0xff5814,4,COAL)
 }
 for(let i=0;i<23;i++){
  const x=-19.345+15.937*rnd(),z=-8.613+4.819*rnd(),y=groundY(x,z);
  beam([x,y-.082,z],[x+wig()*.913,y+.182,z+wig()*.73],.073,wood,4,CHAR,.024)
 }
 finish(root,'Ash stand / logging camp',3.5);
 // Hard crust and churned snow settle over the wheels and the running boards.
 seed=21275;
 for(let i=0;i<20;i++){
  const x=8.11*rnd()-3.773,z=.43+1.02*rnd();
  const [a,,b]=truckPoint(x,0,z),g=groundY(a,b);
  drift(a,g-.043,b,.126+.28*rnd(),.081+.096*rnd(),.17+.198*rnd(),.177,.129,8)
 }
 for(let i=0;i<9;i++){
  const x=1.716+3.35*rnd(),z=-4.99+2.31*rnd();
  drift(x,groundY(x,z),z,1.17,.182+.26*rnd(),1.28,.76*rnd()+.43,.43,9)
 }
 for(let i=0;i<35;i++){
  const a=-5.5+4.801*rnd(),b=-2.93+4.284*rnd(),y=groundY(a,b);
  const l=.12+.58*rnd();
  beam([a,y-.024,b],[a+l,y+.063,b+.437*wig()],.037,soot,5,CHAR,.015);
  if(i%4===0)drift(a,y,b,.38,.091,.39,.287,.32,8)
 }
 // Two fallen pines with their sawed ends facing out of the clearing.
 cutLog([6.666,floor+.677,-10.713],[5.373,floor+.758,-4.357],.389,11);
 cutLog([7.573,floor+.717,-10.823],[6.193,floor+.669,-4.16],.28,9);
 finish(root,'Cinders / snowdrifts',3);

 // Wind-blown ash breaks into soft-edged rolls of smoke over the timber.
 // Each leaf is folded along its midrib and tumbles about its own axis.
 function fallout(){
  const pts=[],data=[],uv=[],idx=[];
  function add(p,size,h,k){
   const first=pts.length/3,f=rnd();
   const shape=k===2?[[0,-1],[1,.236],[.074,.21],[0,1],[-1,.115]]:
    [[-1,-1],[1,-1],[1,1],[-1,1]];
   for(const [u,v] of shape){pts.push(...p);data.push(size,h,k,f);uv.push(u,v)}
   for(const j of (k===2?[0,1,2,2,1,3,2,3,4,2,4,0]:[0,1,2,0,2,3]))idx.push(j+first)
  }
  for(let i=0;i<47;i++){
   add([-12.33+wig()*2.49,floor+.884,-9.62+wig()*1.42],1.07+1.51*rnd(),.96+rnd()*1.29,0)
  }
  for(let i=0;i<31;i++){
   add([-26+35*rnd(),floor+.842,-21.37+wig()*4.2],3.66+2.7*rnd(),.91+.716*rnd(),3)
  }
  for(let i=0;i<177;i++){
   const r=.017+.063*rnd()**3;
   add([-12.33+wig()*3.37,floor+.82,-9.52+wig()*1.93],r,r*1.13,1)
  }
  for(let i=0;i<76;i++){
   const r=.018+.045*rnd();
   add([-11+14.81*rnd(),floor+1.339+2.54*rnd(),-2.714-rnd()*6.519],r,r*1.93,2)
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));
  geo.setAttribute('phase',new T.Float32BufferAttribute(data,4));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(idx);
  geo.computeBoundingSphere();geo.boundingSphere.radius+=13;
  const m=new T.ShaderMaterial({transparent:true,forceSinglePass:true,depthWrite:false,side:T.DoubleSide,uniforms:uni,
   vertexShader:`
    attribute vec4 phase;uniform vec4 weather;
    varying vec2 point;varying vec3 fall;
    void main(){
     vec3 p=position;float f=phase.w,k=phase.z;
     float t=fract(f+weather.x*(.078+.043*fract(32.621*f))*(k==1.?2.641:k==2.?1.819:.887));
     float alive=sin(3.14159*t);
     vec2 size=phase.xy;
     float a=f*6.283;
     float gust=.34+.82*weather.y;
     if(k==3.){
      p.x-=t*(9.4+4.93*f)*gust;p.y+=t*1.89;
      size*=.32+t*1.307;
     }else if(k==2.){
      float spin=weather.x*(2.845+f*2.95)+a;
      vec2 m=uv*size;
      m.x*=.33+.66*cos(spin);
      p.x-=t*8.22*gust;
      p.y+=alive*1.28-t*t*3.61+.47*sin(9.*t+a);
      p.z+=.45*sin(t*8.+a);
      p.xy+=mat2(cos(spin),sin(spin),-sin(spin),cos(spin))*m;
      p.z+=.21*m.x+size.x*(uv.x==.074?.64:.0);
     }else{
      p.y+=t*(3.57+3.23*f)+.37*sin(a+6.71*t);
      p.x-=t*t*(3.7+4.7*f)*gust+.79*alive*cos(a+4.4*t);
      p.z+=.88*sin(4.5*t+a);
      if(k==0.)size*=.297+t*1.413;
     }
     vec4 q=modelViewMatrix*vec4(p,1.);
     if(k!=2.)q.xy+=uv*size;
     fall=vec3(f,k,alive);point=uv;
     gl_Position=projectionMatrix*q;
    }`,
   fragmentShader:skyParams+`
    uniform vec4 frost,weather;uniform float rain;
    varying vec2 point;varying vec3 fall;
    void main(){
     float t=fall.y,life=fall.z,f=fall.x,r=dot(point,point);
     float fire=frost.w*(1.-.91*rain)*(1.-.81*rime)*(1.-smoothstep(-.92,-.18,weather.w));
     if(t==2.){
      float v=.64+.36*sin(23.*f);
      vec3 col=mix(vec3(.057,.047,.039),vec3(.464,.174,.046),v);
      gl_FragColor=vec4(noct(col*(.73+.37*point.x)),life*(.82-.36*frost.x));
     }else if(t==1.){
      gl_FragColor=vec4(vec3(2.41,.47,.078),fire*life*exp(-4.49*r));
     }else{
      vec2 q=point*vec2(1.61,1.84)+vec2(.14*weather.x,14.9*f);
      float billow=.53*wn(q+.87*wn(q*2.19))+.31*wn(q*3.42)+.16*wn(q*8.41);
      float alpha=(1.-smoothstep(.047,1.,r))*life*smoothstep(.25,.77,billow);
      vec3 col=mix(vec3(.047,.036,.032),vec3(.393,.301,.231),billow);
      if(t==3.){
       col=mix(vec3(.438,.493,.567),vec3(.52,.331,.197),fire);
       alpha*=.118;
      }else{
       alpha*=.039+.107*fire;
       col=mix(vec3(.492,.528,.556),col*.574,fire);
      }
      gl_FragColor=vec4(noct(col)+vec3(.174,.061,.015)*fire*(1.-life),alpha);
     }
    }`});
  const ash=new T.Mesh(geo,m);ash.name='Windfall';ash.renderOrder=.21;root.add(ash)
 }
 fallout();
 function halo(parent,p,size,c){
  const glow=new T.SpriteMaterial({map:glowMap,color:c,transparent:true,depthWrite:false,blending:T.AdditiveBlending});
  const sp=new T.Sprite(glow);sp.position.fromArray(p);sp.scale.setScalar(size);sp.renderOrder=.46;parent.add(sp);return sp
 }
 const finder=halo(radio,[-.149,.08,.243],.936,0xffac51);
 const answered=halo(bent,[-.12,7.98,2.326],3.96,0xff3516);
 const service=halo(cab,[-2.94,3.389,-.465],1.644,0xff4319);
 const headlamp=halo(cab,[-3.83,1.13,-.431],1.65,0xffcd84);
 let last=-1;
 function calendar(day){
  const snow=.19*ss(day,1,14)+.26*ss(day,10,34)+.34*ss(day,33,66)+.21*ss(day,57,100);
  const ice=.39*ss(day,4,26)+.61*ss(day,17,84);
  const loss=.173*ss(day,3,27)+(day<29?0:.319+.358*ss(day,29,71)+.15*ss(day,62,100));
  const heat=1-.79*ss(day,1,25)-.21*ss(day,24,63);
  frost.value.set(snow,ice,loss,heat);
  cab.position.y=-2.32-.244*snow;
  cab.rotation.z=-.038*snow;
  const angle=-.237-.563*loss;
  bent.rotation.z=angle;
  sock.position.fromArray(onHead(...socket)(angle));
  if(day<29){
   deck.position.fromArray(onHead(1.929,5.341,0)(angle));
   deck.rotation.set(0,0,angle-.056-.617*ss(day,3,28))
  }else{
   // The lower edge has punched into the snow. The far end caught on the
   // rear stay at a wire joint (11 of 18), so the slab sags with the wire.
   const t=11/18,hook=at([7.443,.49,-3.01],onHead(1.86,5.283,-2)(angle),t);
   hook[1]-=4*1.18*t*(1-t);
   deck.rotation.set(.796,-.312,-1.194-.073*snow);
   const grip=V(.035,-.095,-2.36).applyEuler(deck.rotation);
   deck.position.fromArray(hook).sub(grip)
  }
  resetGuys(angle);
  bent.localToWorld(mast.value.fromArray(beacon))
 }
 updates.push((t,done,sea)=>{
  if(last!==layAge.day){last=layAge.day;calendar(last)}
  const still=steady.checked;
  weather.value.set(still?0:t,still?0:gustForce(),+done,sea);
  radio.position.y=2.32+Math.max(0,sea+.811-(Y+cab.position.y+2.32));
  radio.localToWorld(focus.point.set(0,0,.238));
  radio.localToWorld(dial.value.set(-.173,.082,.301));
  porchLight.set(dial.value.x,dial.value.y,dial.value.z,done?.57:.038);
  reflection.set(dial.value.x,dial.value.y,dial.value.z,done?-.78:-.04);
  badge.visible=!done;
  answered.visible=service.visible=headlamp.visible=done;
  finder.material.opacity=done?.51:.067;
  answered.material.opacity=.93;service.material.opacity=.649;headlamp.material.opacity=.58
 })
}
