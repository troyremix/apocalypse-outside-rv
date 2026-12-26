// Wet apron and forecourt. The line and light coordinates use the same
// local axes as the runway equipment. No reflection render pass is needed.
function rainTurnout(n,{root,floor,focus,fixed,art,prises,updates,r,pack,stencil,signal,bolt,bollard,awning,stripes,porchLight}){
 const sides=[-1,1],steel=0x757d80,bright=0xa7a9a1,coal=0x282e32,ink=0x171e21,bark=0x53463a,
  white=0xd2cbb5,red=0x8d3c2e,olive=0x38534a,ochre=0xb6823e,oxide=0x643c31;
 const amber=0xffbf74,aqua=0x93d5c7,clay=0xa85735;
 const airport=n===3;
 const lamps={value:0},pond={value:0};
 const yard=new T.ShaderMaterial({transparent:true,depthWrite:false,
  uniforms:{...horizon,rain:climate,time:tm,pond,lamps,airport:{value:+airport}},
  vertexShader:geomV,fragmentShader:skyParams+`
   varying vec3 wp;varying vec2 v;uniform float rain,time,pond,airport,lamps;
   float line(float x,float w){return 1.-smoothstep(w-.006,w+.018+fwidth(x)*.74,abs(x));}
   float glow(vec2 p,vec2 center,float w,float l){
    vec2 a=(p-center)/vec2(w,l);return exp(-dot(a,a));
   }
   void main(){
    vec2 p=(v-.5)*mix(vec2(42.,-28.),vec2(60.,-48.),airport)-vec2(0.,9.5+4.5*airport);
    float grit=wn(p*25.)*.6+wn(p*65.7)*.4;
    float ridge=wn(p*vec2(.187,.446))*.54+wn(p*1.28)*.29+wn(p*4.56)*.11+.06*grit;
    float lake=smoothstep(.619-.351*pond,.68-.284*pond,ridge+.211*(rain-.6));
    vec2 u=p*2.931;
    float q=fract(time*.836+wh(floor(u)));
    float ring=length(fract(u)-.5);
    float wave=sin((ring-q*.43)*42.)*(1.-q)*(1.-smoothstep(.29,.51,ring));
    float rip=rain*wave*lake;
    float fres=pow(1.-clamp(normalize(cameraPosition-wp).y+.083*rip,0.,1.),3.47);
    float tar=.047+.047*ridge+.06*grit;
    float crack=1.-smoothstep(.001,.036,abs(.54-wn(p*.963+grit*.069)));
    float seam=line(mod(p.y+1.33,4.181)-2.09,.018)+line(mod(p.x,4.673)-2.335,.016);
    vec3 albedo=vec3(.76,.845,.91)*tar*(1.-.192*crack-.33*seam);
    float occlusion=0.;
    vec3 light=vec3(0.);
    if(airport>.5){
     float crossway=p.x-4.708-.2862*(p.y+4.517);
     float middle=line(crossway,.104)*step(.48,fract((-p.y-4.)/2.47));
     float side=line(abs(crossway)-4.31,.046);
     float paint=(middle+side)*smoothstep(4.12,4.31,-p.y);
     float flake=smoothstep(.18+.279*pond,.471+.23*pond,grit);
     albedo=mix(albedo,vec3(.474,.498,.491),paint*flake*(1.-.73*lake));
     albedo*=1.-.32*line(p.y+.085*p.x+1.56,.093)*step(1.4,p.x);
     occlusion=glow(p,vec2(0.),.881,.692)+glow(p,vec2(7.45,-.73),3.57,1.011);
     for(int j=0;j<2;j++){
      float side=float(j)*2.-1.;
      vec2 local=p-vec2(7.344,-.672);
      vec2 car=mat2(.992,.1257,-.1257,.992)*local;
      occlusion+=.65*glow(car,vec2(-2.119,.826*side),.462,.256)+.65*glow(car,vec2(2.37,.826*side),.462,.256);
     }
     float k=clamp(floor((-p.y-4.517+2.35)/2.47),0.,12.);
     for(int j=0;j<2;j++){
      vec2 lamp=vec2(4.708+4.832*(float(j)*2.-1.)-.707*k,-4.517-2.47*k);
      float dz=p.y-lamp.y;
      float f=1.-clamp(dz/(12.94-lamp.y),0.,1.);
      float dx=p.x-mix(.49,lamp.x,f)+.128*rip+.047*(grit-.5);
      float shine=exp(-45.*dx*dx-.623*abs(dz))*smoothstep(-.16,.13,dz);
      float live=smoothstep((k+1.)*.081,(k+1.)*.081+.31,lamps);
      light+=mix(vec3(1.,.441,.126),vec3(.89,.073,.018),step(9.5,k))*live*shine;
     }
     light+=vec3(.216,.522,.416)*glow(p+vec2(.138*rip,0.),vec2(.063,1.65),.133,1.66)*min(1.,lamps);
    }else{
     float bay=line(mod(p.x-.927,3.21)-1.605,.061)*smoothstep(-2.,.43,p.y);
     albedo+=vec3(.293,.239,.118)*bay*smoothstep(.26,.57,grit)*(.93-.61*pond);
     occlusion=glow(p,vec2(-.62,-.45),2.644,1.391)+glow(p,vec2(4.58,-1.61),1.651,1.069)
       +glow(p,vec2(8.135,-3.926),.738,.627)+glow(p,vec2(10.39,-7.55),1.371,1.16);
     light+=vec3(.678,.31,.103)*(glow(p,vec2(-.187,1.566),.393,2.01)
      +glow(p,vec2(-2.62,1.23),.251,1.61)*lamps+glow(p,vec2(4.71,.9),.331,1.774)*lamps);
    }
    vec3 sky=vec3(.209,.245,.289)*(.63+.394*ridge+.27*rip);
    float sheen=clamp((.21+.69*rain)*(.15+.85*lake)*(.38+.762*fres),0.,1.);
    vec3 color=noct(mix(albedo,sky,sheen));
    color*=1.-.816*min(1.,occlusion);
    color+=light*(.19+.81*night)*(.094+.68*sheen)*(.21+1.02*grit+.39*rip);
    float fade=smoothstep(0.,.161,min(min(v.x,1.-v.x),min(v.y,1.-v.y)));
    gl_FragColor=vec4(color+arc*.127,fade);
   }`});
 const paving=mesh(root,new T.PlaneGeometry(airport?60:42,airport?48:28),yard,0,floor,airport?-14:-9.5,-Q);
 paving.renderOrder=-5;
 updates.push(()=>{pond.value=layAge.damp});
 if(airport){
  // A hoop, swivel bearing and open fabric tube, cut from the narrow end.
  cyl(fixed,0,-.819,0,.074,3.641,steel,.054,12);
  cyl(fixed,0,floor+.152,0,.401,.307,coal,.244,10);
  for(let i=0;i<6;i++)cyl(fixed,0,floor+.364+i*.226,0,.087,.186,i%2?white:red,.08,12);
  box(art,0,0,0,1.072,1.223,.451,olive,.073,2);
  box(art,0,0,.237,.968,1.092,.047,steel,.019);
  for(const j of sides){
   for(const y of [-.479,.479])bolt(art,j*.41,y,.265,.032,coal);
   bollard(fixed,j*.978,floor,.343)
  }
  for(let j=0;j<6;j++)box(art,-.114,-.351+.059*j,.27,.484,.031,.029,ink);
  const call=stencil(art,0,.283,.268,.826,.214,'RWY  16 L','#424c44','#eeeadb',0,.502);
  signal(root,.293,-.044,.296,.064,aqua,.941,.047);
  box(art,.311,-.29,.277,.131,.279,.084,coal,.014);
  box(art,.298,-.291,.34,.079,.163,.077,red,.01).rotation.x=.197;
  tube(art,[[-.451,-.518,.033],[-.431,-1.301,.038],[-.224,-1.393,-.072],[-.156,-.753,.014],[0,-.752,.037]],.026,ink,22);
  cyl(art,0,-.753,0,.118,.158,olive,.124,12);
  cyl(art,-.107,-.753,.034,.056,.128,steel,.053,9,0,Q);
  const ringY=1.246;
  const arm=group(root,0,ringY,0);
  cyl(fixed,0,.964,0,.128,.298,coal,.102,14);
  ring(arm,.578,0,0,.418,.022,steel,0,Q);
  for(let k=0;k<4;k++){
   const a=(k+.5)*Q;
   rod(arm,[.581,.414*Math.sin(a),.414*Math.cos(a)],[0,-.167,0],.017,bright,8)
  }
  cyl(arm,0,-.167,0,.081,.222,oxide,.083,12);
  pack(arm,.118);
  const wear={value:0};
  const cloth=new T.ShaderMaterial({side:T.DoubleSide,
   uniforms:{...horizon,wear,wind:gale,time:tm,wet:climate},
   vertexShader:`uniform float time,wear,wind;varying vec2 st;varying vec3 at;varying float fold;
    void main(){
     st=uv;float t=uv.y;
     float low=sin(t*8.314-time*3.992),high=sin(t*12.43-time*5.913);
     float wave=.54*low+.46*high;
     fold=sin(uv.x*62.8319+wave*2.1+time)*.55+.45*sin(uv.x*37.699+low+time*3.);
     float f=1.+.077*fold*t;
     float y=-position.x*f*(1.-t*wear*.284)+t*(wave*.297-t*(1.13-.741*wind+.874*wear));
     vec3 p=vec3(t*3.522*(1.-t*(.067+.149*wear)),y,position.z*f+.209*t*low);
     at=(modelMatrix*vec4(p,1.)).xyz;
     gl_Position=projectionMatrix*viewMatrix*vec4(at,1.);
    }`,
   fragmentShader:skyParams+`varying vec2 st;varying vec3 at;varying float fold;uniform float wet,wear;
    void main(){
     float fibre=wn(st*vec2(723.,1876.));
     float split=wn(st*vec2(14.,2.))+wn(st*vec2(74.,4.))*.29+fibre*.098;
     if(st.y>1.-wear*clamp(.843*split-.129,.183,.816))discard;
     if(st.y>.31&&abs(st.x-.266+.018*sin(st.y*14.))<.024*wear*(.53+fibre)&&st.y>.83-.429*wear)discard;
     float stripe=step(.499,fract(st.y*3.5));
     float weld=1.-smoothstep(.002,.022,abs(fract(st.y*7.+.5)-.5));
     vec3 n=normalize(cross(dFdx(at),dFdy(at)));
     float fade=wear*(.242+.32*fibre);
     vec3 base=mix(vec3(.422,.087,.032),vec3(.718,.628,.476),stripe);
     base=mix(base,vec3(.194,.182,.157),fade);
     float lighting=.453+.179*n.y+.313*max(0.,dot(n,normalize(vec3(-.41,.73,.69))));
     vec3 c=base*(lighting+.076*fold)*(.73+.426*fibre)*(.875-.197*wet)*(1.-.51*weld);
     gl_FragColor=vec4(noct(c)+arc*.164,1.);
    }`});
  const sock=mesh(arm,new T.CylinderGeometry(.109,.41,3.522,44,54,true),cloth,.58,0,0);
  sock.castShadow=false;sock.frustumCulled=false;
  const approach=[];
  for(const j of sides)for(let k=0;k<13;k++){
   const x=-j*4.832+4.708-.707*k,z=-4.517-k*2.47;
   box(fixed,x,floor+.171,z,.24,.392,.236,steel);
   box(fixed,x,floor+.064,z,.587,.123,.587,coal);
   cyl(fixed,x,floor+.372,z,.146,.125,ink,.119,10);
   approach.push(signal(root,x,floor+.493,z,.092,k>9?0xff522c:amber,.964,0,-k-1))
  }
  // A failed hydraulic jack lets the staircase settle. Both landings
  // stay horizontal and all treads pivot with the two side rails.
  const frame=group(root,7.344,floor,-.672,.126);
  const paint=0xbab8a7,blue=0x37515b;
  box(frame,0,.467,0,6.294,.327,1.586,blue,.041);
  box(frame,-1.686,.763,0,2.183,.272,1.48,steel,.035);
  for(const side of sides){
   box(frame,0,.474,.791*side,6.49,.079,.038,ochre);
   for(const x of [-2.119,2.37]){
    cyl(frame,x,.394,.826*side,.406,.282,ink,.399,24,Q);
    cyl(frame,x,.394,.977*side,.237,.064,steel,.217,14,Q);
    cyl(frame,x,.394,1.012*side,.124,.053,blue,.11,12,Q);
    for(let i=0;i<6;i++){
     const a=tau*i/6;
     bolt(frame,x+.156*Math.cos(a),.394+.156*Math.sin(a),1.013*side,.019,bright)
    }
   }
   rod(frame,[-3.063,.38,.61*side],[-4.069,.188,0],.056,steel,10);
   box(frame,-.436,.411,.84*side,.478,.148,.043,red,.014)
  }
  ring(frame,-4.107,.175,0,.108,.031,steel,Q);
  box(frame,-2.94,.756,0,.618,.227,1.847,coal);
  stripes(frame,-2.978,.726,.936,.656,.174);
  const heel=-2.74,rise=.865,run=5.126;
  const ladder=group(frame,heel,rise,0),dock=group(frame),foot=group(frame);
  const steps=group(ladder);
  for(const side of sides){
   const z=.879*side;
   box(ladder,run/2,-.061,z,run+.118,.273,.114,blue);
   box(ladder,run/2,.025,z+.064*side,run+.08,.059,.041,paint);
   for(let k=0;k<=6;k++){
    const x=k*run/6;
    rod(ladder,[x,-.124,z],[x,.937,z],.033,steel,8);
    cyl(ladder,x,-.064,z+side*.083,.073,.061,steel,.064,9,Q)
   }
   for(const h of [.431,.924])rod(ladder,[-.059,h,z],[run+.063,h,z],h>.6?.042:.026,h>.6?ochre:steel,10);
   box(dock,.558,.032,z,1.214,.241,.108,paint);
   for(const x of [.083,1.073])rod(dock,[x,.164,z],[x,1.146,z],.041,steel,9);
   box(dock,.548,.693,z,1.271,.661,.063,blue);
   box(dock,.525,.44,z+side*.044,1.181,.047,.032,ochre);
   rod(dock,[.018,1.151,z],[1.151,1.151,z],.051,paint,10)
  }
  const number=stencil(dock,.538,.728,.92,1.136,.468,'16   L','#47493c','#dedabd',0,.637);
  box(dock,.566,.046,0,1.19,.172,1.784,coal);
  box(dock,1.153,.108,0,.129,.167,1.929,ink);
  box(dock,1.139,.641,0,.054,1.047,1.751,steel);
  for(let k=-5;k<=5;k++)box(dock,1.18,.638,k*.155,.035,1.04,.031,coal);
  signal(dock,1.062,1.258,.88,.061,amber,.927,.037);
  pack(dock);pack(ladder);
  const tread=new T.BoxGeometry(.299,.064,1.712);
  const list=[];
  for(let k=0;k<18;k++){
   const x=(k+.5)*run/18,g=group(steps,x,.056,0);
   mesh(g,tread.clone(),k%2?bright:steel,0,0,0);
   box(g,-.134,.024,0,.038,.026,1.707,coal);
   pack(g);list.push(g)
  }
  const jacks=[];
  for(const j of sides){
   const leg=group(frame,.014,.619,.645*j);
   cyl(leg,0,.5,0,.097,1,steel,.097,12);
   cyl(leg,0,.228,0,.139,.459,oxide,.134,10);
   cyl(leg,0,.437,0,.151,.063,ochre,.153,12);
   pack(leg);jacks.push(leg);
   box(frame,.021,.648,j*.661,.418,.261,.308,coal,.017);
   cyl(frame,.021,.693,j*.809,.088,.073,ochre,.084,10,Q);
   box(foot,.164,.362,j*.579,.107,.804,.105,steel,.01)
  }
  box(foot,.164,.608,0,.108,.284,1.24,blue);
  pack(frame);pack(foot);
  let epoch=-1,last=-1,owner=S;
  updates.push((t,done)=>{
   if(owner!==S){owner=S;epoch=-1}
   if(!done)epoch=-1;else if(epoch<0)epoch=t;
   const span=done?Math.min(1.49,t-epoch):0;
   lamps.value=span;call.value=done?.697:0;number.value=.374*Math.min(1,span);
   for(const lamp of approach){
    const d=-.081*lamp.phase;
    lamp.on=.964*T.MathUtils.smoothstep(span,d,d+.31)
   }
   arm.rotation.y=-.143+.169*Math.sin(t*.913);
   wear.value=layAge.tear;
   if(last===layAge.sink)return;
   last=layAge.sink;
   const angle=.683-.559*last,x=heel+run*Math.cos(angle),y=rise+run*Math.sin(angle);
   ladder.rotation.z=angle;
   for(const step of list)step.rotation.z=-angle;
   dock.position.set(x,y,0);
   foot.position.set(x+.236,y-.083,0);foot.rotation.z=pi;
   foot.scale.y=(y-.693)/.778;
   for(const leg of jacks){
    const dx=x-.014,dy=y-.619;
    leg.scale.y=Math.hypot(dx,dy);leg.rotation.z=-Math.atan2(dx,dy)
   }
  })
 }else{
  // A buoyant landing guided by four vertical piles. Keep the rainwater
  // chain, cubby, animal, lamp and its receiver in the same moving frame.
  const landing=group(root),deck=group(landing),top=-.946,mid=-.57;
  landing.add(art,prises);
  const tide=dayPlanMod.roadside;
  // Long sealed steel drums take the load underneath the slatted deck.
  for(let j=-2;j<=2;j++){
   const z=-.62+.578*j;
   cyl(deck,mid,top-.291,z,.203,4.943,j%2?olive:0x36494a,.203,19,0,Q);
   for(const x of [-2.902,-1.793,-.57,.653,1.762]){
    cyl(deck,x,top-.291,z,.211,.071,steel,.211,17,0,Q)
   }
  }
  for(let i=0;i<19;i++){
   const z=-2.003+.154*i;
   box(deck,mid,top-.038,z,5.012,.076,.148,i%5?0x6c5140:0x765b45,.009);
   for(const j of sides)cyl(deck,mid+j*2.373,top+.003,z,.016,.007,coal,.016,7)
  }
  for(const j of sides){
   const edge=mid+j*2.507,post=edge+j*.203;
   box(deck,edge,top-.133,-.617,.097,.234,2.966,olive,.018);
   box(deck,mid,top-.142,-.617+1.463*j,5.02,.165,.1,steel,.012);
   for(const z of [-1.854,.623]){
    // The two rings slide around each pile with 24 mm radial clearance.
    cyl(fixed,post,floor+1.82,z,.071,3.696,steel,.071,16);
    cyl(fixed,post,floor+3.692,z,.098,.084,ochre,.098,14);
    cyl(fixed,post,floor+.084,z,.131,.218,coal,.137,15);
    for(let k=0;k<5;k++)cyl(fixed,post,floor+3.575-k*.149,z,.074,.071,k%2?white:oxide,.074,16);
    box(deck,edge+.052*j,top-.153,z,.129,.265,.216,steel,.012);
    for(const y of [top-.06,top-.254]){
     ring(deck,post,y,z,.115,.02,bright,Q,0,tau,16);
     cyl(deck,edge+.018*j,y,z,.032,.167,olive,.032,9,0,Q)
    }
   }
  }
  for(const j of sides){
   for(let i=0;i<3;i++)box(deck,mid+j*(2.254-.25*i),top-.139,.906,.139,.131,.022,
    i%2?coal:ochre,.004).rotation.z=j*.3;
   // Mooring cleats and their feet stay clear of the guide sleeves.
   const x=mid+j*1.955;
   box(deck,x,top+.018,.673,.242,.036,.124,coal,.01);
   for(const s of sides)cyl(deck,x+.057*s,top+.079,.673,.021,.114,steel,.023,9);
   cyl(deck,x,top+.136,.673,.024,.321,bright,.024,9,0,Q)
  }
  pack(deck,.152);
  const lip=group(landing,mid,top-.142,.919);
  box(lip,0,0,0,1.516,.211,.036,olive,.017);pack(lip);
  const tag=stencil(lip,0,0,.022,1.444,.176,'防 汛 浮 台    /    07','#384842','#efdfbe',0,.164,.58);
  const shelter=group(landing,mid,0,-.62);
  awning(shelter,0,1.624,0,4.97,2.624,top,olive);
  box(shelter,0,.291,-1.065,4.46,2.474,.091,coal);
  for(let j=0;j<16;j++)box(shelter,-2.016+j*.267,.246,-1.001,.245,2.384,.032,bark);
  box(shelter,0,1.472,1.217,4.721,.372,.182,olive);
  const restSign=stencil(shelter,0,1.469,1.318,3.974,.341,'杉 林 服 务 区    /    REST    07','#42483c','#d8c799',0,.652);
  const bulbs=[];
  for(let j=-2;j<=2;j++){
   const x=j*.882;
   cyl(shelter,x,1.278,1.134,.077,.136,coal,.073,10);
   bulbs.push(signal(shelter,x,1.186,1.134,.052,amber,.58,.732))
  }
  box(shelter,-1.409,.077,-.491,1.044,2.046,1.078,0x823f30,.067);
  box(shelter,-1.409,.183,.047,.876,1.453,.045,ink);
  for(let k=0;k<4;k++){
   box(shelter,-1.409,.494-k*.211,.087,.814,.04,.137,bright);
   for(let i=0;i<5;i++)cyl(shelter,-1.732+i*.152,.58-k*.211,.105,.052,.136,i%2?ochre:white,.043,8)
  }
  stencil(shelter,-1.408,-.423,.082,.711,.215,'COFFEE','#683a30');
  pack(shelter);
  const gutter=group(landing,-3.013,1.659,.801);
  cyl(gutter,2.457,0,0,.079,4.928,oxide,.079,12,0,Q);
  for(let j=0;j<9;j++)cyl(gutter,j*.603,0,0,.089,.069,steel,.089,12,0,Q);
  cyl(gutter,4.821,-.16,0,.068,.299,oxide,.076,14);
  pack(gutter);
  // Insulated offcuts on a slatted bench. The front stays open to the light.
  for(let j=0;j<8;j++)box(art,0,-.425,-.654+.15*j,1.784,.109,.141,j%2?bark:0x715744,.018);
  for(const j of sides){
   for(const k of sides)box(art,j*.749,-.712,k*.413-.124,.094,.468,.127,coal,.016);
   box(art,j*.749,-.528,-.127,.134,.124,1.198,steel,.018);
   box(art,j*.749,-.889,-.127,.079,.092,1.07,steel);
   rod(art,[j*.749,-.874,-.5],[j*.749,-.516,.263],.036,steel,9);
   box(art,j*.396,-.024,-.128,.07,.66,.881,bark,.015);
   for(let i=0;i<7;i++)box(art,j*.395,-.26+.082*i,.312,.068,.078,.019,i%2?0x654835:0x765333,.009)
  }
  box(art,0,-.333,-.048,1.037,.086,.917,0x82634b,.021);
  box(art,0,-.008,-.524,.793,.667,.076,ink);
  box(art,0,.241,-.055,1.082,.096,.872,bark,.018);
  box(art,0,.291,-.052,1.135,.028,.927,oxide,.011);
  box(art,0,.192,.366,.807,.138,.056,0x886543,.013);
  const name=stencil(art,0,.196,.398,.598,.111,'小 满    /    07','#563722','#d6c6a1',0,.327);
  name.value=.308;
  for(const j of sides)bolt(art,j*.339,.191,.389,.015,bright);
  // Wool stays behind even after the passenger has climbed aboard.
  for(const j of sides){
   const seam=group(landing,.284*j,-.243,.084);
   box(seam,0,0,0,.075,.113,.473,0x835544,.032,3);
   for(let k=0;k<14;k++){
    const z=-.183+k*.028;
    box(seam,0,.051,z,.056,.012,.015,k%4===0?white:0x5c4136,.004)
   }
   pack(seam,.132)
  }
  box(art,0,-.244,-.196,.687,.121,.183,0x744538,.046,3);
  box(art,0,-.312,.11,.645,.042,.48,0x83463a,.019);
  for(let j=-8;j<=8;j++){
   const x=j*.029;
   box(art,x,-.287,.123,.033,.027,.417,j%6?0x8a5743:0xb49476,.013);
   if(j%2===0)box(art,x,-.304,.345,.021,.023,.043,white,.009)
  }
  for(const z of [-.021,.251,.278])box(art,0,-.271,z,.508,.007,.012,0x52433b,.003);
  for(const j of sides)for(let k=0;k<3;k++){
   const x=.372*j;
   box(art,x,-.209+k*.119,.228,.032,.033,.268,0x8e5e3a,.01)
  }
  // Solar lamp on the bench, not on the roof of the den.
  const lantern=group(landing,.728,-.371,.307);
  for(const h of [.036,.382])cyl(lantern,0,h,0,.147,.069,olive,.118,16);
  cyl(lantern,0,.45,0,.155,.116,steel,.054,16);
  cyl(lantern,0,.114,0,.073,.09,oxide,.045,15);
  cyl(lantern,0,.314,0,.062,.092,coal,.087,16);
  for(let i=0;i<3;i++)cyl(lantern,0,.039*i+.046,0,.131-.034*i,.011,ochre,.131-.034*i,16);
  for(const y of [.131,.282])ring(lantern,0,y,0,.106,.006,steel,Q);
  for(let j=0;j<6;j++){
   const a=tau*j/6;
   cyl(lantern,.109*Math.cos(a),.213,.109*Math.sin(a),.009,.312,coal,.009,7)
  }
  tube(lantern,[[-.113,.399,0],[-.136,.559,0],[0,.665,0],[.136,.559,0],[.113,.399,0]],.013,steel,15);
  pack(lantern);const wick=signal(lantern,0,.207,0,.055,amber,.574,.746);
  wick.mount.scale.y=1.342;
  const spill=V(.724,-.164,.307);root.localToWorld(spill);
  // A loose strap still wrapped around a folded piece of blanket.
  for(let j=0;j<3;j++){
   box(art,-.687,-.32+.074*j,.061,.318,.085,.486,j===1?0x9f866b:0x526359,.036,2);
   box(art,-.687,-.32+.074*j,.306,.263,.018,.008,white)
  }
  box(art,-.748,-.243,.058,.063,.249,.519,oxide,.021);
  // Look down through the rusted rain chain. Droplets fall at constant
  // acceleration and stop when it turns dry. No water crosses the cubby.
  const chain=group(landing,1.822,1.363,.806);
  for(let i=0;i<22;i++)ring(chain,0,-i*.12,0,.069,.014,oxide,0,i%2?Q:0,tau,12);
  pack(chain,.173);
  const drops=group(landing,1.824,top,.819);
  const stream=[];
  for(let i=0;i<8;i++){
   const tip=group(drops,.116*(r()-.5),0,.129*(r()-.5));
   ball(tip,0,0,0,.013,.083,.012,0xb4d5de,8);
   pack(tip);stream.push(tip)
  }
  // The last pump faces the road, with hose, meter, nozzle and a rusted
  // illuminated sign on a separate post. A windthrow falls behind it.
  const fill=group(root,4.578,floor,-1.61,-.217);
  box(fill,0,.11,0,2.551,.227,1.606,0x767671,.093,2);
  box(fill,0,.296,0,1.124,.16,.888,coal,.04);
  box(fill,0,1.292,0,.928,1.894,.664,red,.073,4);
  for(const i of sides){
   box(fill,i*.418,1.174,.328,.029,1.446,.022,white);
   for(const k of [-.36,.36])cyl(fill,i*1.084,.481,k,.064,.772,ochre,.066,10)
  }
  box(fill,0,1.713,.031,1.014,.944,.757,white,.106,2);
  box(fill,0,1.718,.411,.78,.52,.046,coal,.029);
  stencil(fill,0,1.739,.438,.693,.281,'0 0 0 0 0','#d1b997','#251f17',0,.139);
  stencil(fill,0,1.359,.427,.514,.159,'柴 油','#5a3926','#d5c2a8',0,.54);
  for(let j=0;j<12;j++)box(fill,0,.586+j*.046,.337,.689,.018,.029,coal);
  box(fill,-.551,1.208,.073,.177,.462,.223,coal,.019);
  tube(fill,[[-.519,1.213,.153],[-.673,1.022,.314],[-.835,.452,.429],[-.76,.291,.319],[-.68,.516,.216],[-.664,1.148,.039],[-.806,1.637,-.038],[-.424,1.929,-.069]],.047,ink,26);
  box(fill,-.578,1.393,.218,.094,.324,.106,ochre,.023).rotation.z=-.292;
  for(const j of sides){
   box(fill,.458*j,.927,.32,.041,1.18,.053,steel);
   for(let i=0;i<3;i++)bolt(fill,.386*j,.474+.268*i,.336,.016);
   bolt(fill,j*.371,1.718,.432,.021);
   box(fill,j*.309,1.489,.453,.116,.059,.031,oxide,.012)
  }
  for(let j=-2;j<=1;j++)box(fill,(j+.5)*.128,1.745,.441,.009,.203,.01,coal);
  box(fill,-.035,1.105,.344,.396,.087,.022,olive,.008);
  cyl(fill,.001,2.254,0,.122,.176,steel,.089,12);
  cyl(fill,.001,2.609,0,.37,.239,olive,.37,26,Q);
  const roundel=stencil(fill,0,2.614,.126,.598,.312,'07','#2f524d','#eae1bc',0,.289);
  ring(fill,0,2.609,.13,.34,.028,white);
  const lamp=signal(fill,0,2.296,.148,.043,amber,.798,.611);
  pack(fill,.17);
  const price=group(root,8.135,floor,-3.926,-.239);
  box(fixed,8.135,floor+.082,-3.926,.846,.248,.771,steel,.046);
  for(const j of sides)for(const k of sides){
   cyl(fixed,8.135+j*.307,floor+.219,-3.926+k*.245,.048,.062,coal,.047,6)
  }
  cyl(price,0,1.884,0,.104,4.255,steel,.082,14);
  for(let j=0;j<7;j++)cyl(price,0,.399+j*.287,0,.118,.131,j%2?white:oxide,.116,12);
  box(price,0,3.444,.04,2.683,1.66,.171,olive,.081,2);
  box(price,0,4.178,.046,2.757,.181,.253,steel,.027);
  stencil(price,0,3.713,.131,2.447,.681,'杉 林   07','#3c5246','#efe1c8',0,.513);
  stencil(price,0,3.012,.131,2.449,.588,'DIESEL','#844932','#efe1c8',0,.613);
  for(const j of sides){
   box(price,j*.829,4.091,.198,.329,.112,.202,coal,.018);
   bulbs.push(signal(price,j*.829,4.008,.22,.044,amber,.43,.62))
  }
  pack(price,.164);
  const stump=group(root,10.387,floor,-7.55);
  cyl(stump,0,.477,0,.34,1.025,bark,.208,13);
  for(let j=0;j<13;j++){
   const a=tau*j/13;
   rod(stump,[.723*Math.sin(a),0,.617*Math.cos(a)],[0,.476+r()*.43,0],.097,bark,7);
   cyl(stump,.148*Math.cos(a),1.01,.148*Math.sin(a),.074,.053+r()*.395,ochre,.007,6)
  }
  pack(stump);
  const fir=group(stump,0,.93,0);
  cyl(fir,0,4.384,0,.223,8.819,bark,.047,14);
  // Whorls of drooping boughs. Each lateral branch carries overlapping
  // needle sprays. Use both windward and shaded faces when the tree falls.
  function needles(parent,x,y,z,height,detail){
   const count=detail?109:63,sprays=detail?12:7;
   const leaves=[],wood=[],e=height/8.82;
   function drift(p,a,d,h){return [p[0]+Math.cos(a)*d,p[1]+h,p[2]+Math.sin(a)*d]}
   function leaf(a,b,c){
    leaves.push(...a,...b,...c,...b,...a,...c)
   }
   function twig(a,b,d,angle){
    const l=drift(a,angle+Q,d,0),u=drift(a,angle-Q,d,0),v=drift(a,angle,0,-1.8*d);
    wood.push(...l,...b,...u,...u,...b,...v,...v,...b,...l)
   }
   for(let i=0;i<count;i++){
    const phase=i/count,a=2.413*i+r()*.463;
    const k=detail?.107+.871*phase:.221+.769*phase;
    const h=k*height,w=(.281+2.076*(1-k)**.856)*(.659+.537*r())*e;
    const base=[x,y+h,z],slope=(.089+.56*r())*w;
    const at=t=>drift(base,a,t*w,-slope*t-.117*Math.sin(3.8*t)*e);
    twig(base,at(.54),.035*e,a);twig(at(.54),at(1),.013*e,a);
    if(k<.287&&r()<.538)continue;
    for(let j=0;j<sprays;j++){
     const s=(j+.43)/sprays,start=at(s),dir=a+(j%2?1:-1)*(.436+.721*r());
     const reach=(.19+.317*(1-s))*(.73+.43*r())*(1-.58*phase)*e;
     const drop=(.41+r()*.88)*reach,tip=drift(start,dir,reach,-drop);
     const mid=drift(start,dir,.66*reach,-.39*drop);
     const left=drift(mid,dir+Q,.249*reach,-.308*drop),right=drift(mid,dir-Q,.292*reach,-.176*drop);
     leaf(start,left,tip);leaf(start,tip,right);
     for(let k=0;k<(detail?5:2);k++){
      const v=k%2?1:-1,m=(1+k)/(detail?6:3);
      const foot=drift(start,dir,reach*m,-m*m*drop);
      const barb=drift(foot,dir+v*(.568+.814*r()),reach*(.316+.238*r()),-drop*(.379+.372*r()));
      leaf(foot,barb,drift(foot,dir,.378*reach,-.261*drop))
     }
    }
   }
   for(const [verts,tint] of [[leaves,detail?0x23332e:0x354644],[wood,0x51463c]]){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    geo.computeVertexNormals();mesh(parent,geo,tint,0,0,0)
   }
  }
  needles(fir,0,0,0,8.82,true);pack(fir,.187);
  for(let j=0;j<8;j++){
   const x=-6.349+j*2.835,z=-11.24-2.314*r(),h=6.34+r()*5.436;
   cyl(fixed,x,floor+.469*h,z,.181,h*.964,bark,.027,9);
   needles(fixed,x,floor,z,h,false)
  }
  let guest;
  updates.push((t,done,sea)=>{
   const {sag,lean,fall,damp}=layAge;
   const lift=tide.landingRise(sea);
   landing.position.y=lift;
   landing.localToWorld(focus.point.set(0,0,0));
   tag.value=.113+.371*T.MathUtils.smoothstep(lift,.1,.789);
   prises.visible=!done;
   if(!done){guest??=catFriend.porch(prises,porchLight);guest(t)}
   porchLight.set(spill.x,spill.y+lift,spill.z,done?.496:.636);
   const droop=-.153*sag;
   gutter.rotation.z=droop;
   const x=-3.013+4.821*Math.cos(droop),y=1.363+4.821*Math.sin(droop);
   chain.position.set(x,y,.801);chain.scale.y=(y-top-.038)/2.73;
   drops.position.x=x;drops.visible=wet>.071;
   for(let j=0;j<stream.length;j++){
    const q=(t*1.382+j*.125)%1;
    stream[j].position.y=.029+(y-top)*(1-q*q);
    stream[j].scale.y=.12+q*(.54+.76*sag)
   }
   fir.rotation.z=.039+1.469*fall;
   price.rotation.z=-.386*lean;
   lamps.value=1-T.MathUtils.smoothstep(damp,.143,.729);
   lamp.voltage=lamps.value;roundel.value=.574*lamps.value;
   restSign.value=.318-.194*sag;
   bulbs.forEach((b,j)=>{b.voltage=j===2?.81:1-T.MathUtils.smoothstep(damp,.103+.061*j,.264+.088*j)})
  })
 }
}
