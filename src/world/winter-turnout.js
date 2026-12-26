// All snow-covered stops share one drift profile and one ice material.
function driftTools(r,pack){
 const ice=0xabc0cb,snow=0xc4cfd4;
 const cornices=[],frozen=[];
 function bank(g,x,y,z,w,h,d,phase=0){
  const nx=Math.max(10,Math.ceil(w*3)),nz=Math.max(8,Math.ceil(d*3));
  const geo=new T.PlaneGeometry(w,d,nx,nz);geo.rotateX(-Q);
  const a=geo.attributes.position;
  for(let i=0;i<a.count;i++){
   const u=2*a.getX(i)/w,v=2*a.getZ(i)/d;
   const edge=Math.pow(Math.max(0,(1-u*u)*(1-v*v)),.889);
   const ripples=.894+.081*Math.sin(5.4*u+2*v+phase)+.056*Math.sin(7*v-2*u)+.021*r();
   a.setY(i,h*edge*ripples)
  }
  geo.computeVertexNormals();mesh(g,geo,snow,x,y,z).userData.powder=true
 }
 function cap(g,x,y,z,w,h,d){
  const load=group(g,x,y,z);
  bank(load,0,-.017,0,w,h,d,r()*7);pack(load,.027);cornices.push(load)
 }
 function fringe(g,x,y,z,w,h){
  const lip=group(g,x,y,z);
  for(let q=-w*.47;q<w*.487;q+=.051+.086*r()){
   const a=.018+.038*r(),v=h*(.11+.89*r()**2)*(.52+.48*Math.abs(Math.cos(q*2.86)));
   if(r()<.112)continue;
   cyl(lip,q,-.5*v+.019,r()*.018,.004,v,r()>.53?ice:0x839eae,a,5);
   if(v>h*.27)cyl(lip,q-.012,-.261*v,.014,.008,v*.519,snow,a*.67,5)
  }
  box(lip,0,-.001,0,w,.069,.113,ice,.023);
  pack(lip,.082);frozen.push(lip)
 }
 function settle(){
  for(const g of frozen)g.scale.y=.081+.919*layAge.rime;
  for(const g of cornices)g.scale.y=.136+.864*layAge.snow
 }
 return {bank,cap,fringe,settle}
}
// Snow is sculpted in local metres, in separate rigid groups for banks,
// cornices and ice. The camera, pickup target and prize stay above the drift.
function winterTurnout(n,{root,floor,fixed,prises,updates,r,pack,stencil,signal,bolt,railLamp,railing,stripes,pedestal,trunk}){
 const sides=[-1,1],dark=0x2e3436,alloy=0x727978,moss=0x3d5b50,rust=0x844534,ink=0x20282a,
       ash=0x9b9281,canvas=0xc2bca5,ochre=0xba7833,rubber=0x1d2022,walnut=0x6b4b39;
 const amber=0xffbf74,red=0xff5c31,ice=0xabc0cb,snow=0xc4cfd4;
 const {bank,cap,fringe,settle}=driftTools(r,pack);
 const motion=(seconds,low,high)=>{
  let age=1,old=null,stamp=0,here=S;
  return (t,done)=>{
   if(here!==S||old===null||!done){here=S;old=done;age=done?1:0}
   else if(!old&&done){stamp=t;old=done}
   if(done&&age<1)age=T.MathUtils.smoothstep(t-stamp,0,seconds);
   return low+(high-low)*age
  }
 };
 if(n===2){
  // Four-wheel winter maintenance truck. Two blades share a steel drawbar.
  const cab=group(root,-5.984,floor,-6.782,.827);
  const paint=0xb36930,tyres=0x202427,chassis=0x3d4141,smoke=0x354249;
  box(cab,0,.815,-.343,2.292,.476,4.49,chassis,.091);
  for(const j of sides){
   for(const k of sides){
    const wz=k*1.333-.47;
    cyl(cab,1.082*j,.695,wz,.732,.457,tyres,.71,18,0,Q);
    cyl(cab,1.32*j,.695,wz,.411,.063,alloy,.355,12,0,Q);
    for(let f=0;f<16;f++){
     const a=tau*f/16;
     box(cab,1.1*j,.695+.709*Math.cos(a),wz+.709*Math.sin(a),.436,.086,.164,dark,.013).rotation.x=a
    }
   }
  }
  // Raised hopper behind the cab, split windscreen and resting wipers.
  box(cab,0,2.071,-1.737,2.534,2.249,2.122,moss,.065);
  box(cab,0,3.252,-1.749,2.684,.177,2.324,alloy,.032);
  cap(cab,0,3.321,-1.762,2.735,.489,2.394);
  box(cab,0,1.831,.471,2.462,1.641,2.013,paint,.103,2);
  box(cab,0,2.756,.448,2.351,1.294,1.934,smoke,.132,2);
  box(cab,0,3.376,.408,2.563,.151,2.181,paint,.059);
  for(const k of [-1,0,1])box(cab,k*1.153,2.945,1.407,k?.127:.064,.904,.086,paint,.015);
  const hazards=[];
  for(const j of sides){
   const x=.569*j;
   box(cab,x,2.938,1.418,1.048,.738,.032,0x172631,.035);
   box(cab,x,3.229,1.443,1.02,.095,.024,0x859299,.018);
   rod(cab,[x-.347,2.553,1.479],[x+.019,2.769,1.466],.022,dark,7);
   rod(cab,[x-.359,2.769,1.485],[x+.34,2.823,1.485],.022,rubber,7);
   box(cab,j*1.164,2.869,-.503,.162,1.012,.636,paint,.023);
   for(const y of [2.649,3.069])rod(cab,[j*1.171,y,1.194],[j*1.512,y,1.569],.033,alloy,7);
   box(cab,j*1.484,2.864,1.543,.183,.482,.119,chassis,.045);
   box(cab,j*1.189,1.445,.748,.194,.312,1.897,paint,.032);
   box(cab,j*.976,1.635,1.963,.531,.296,.118,ink,.03);
   for(let k=0;k<2;k++){
    cyl(cab,j*(.855+k*.248),1.623,2.03,.107,.063,0xaca28f,.102,14,Q);
    ring(cab,j*(.855+k*.248),1.623,2.069,.102,.017,alloy,0,0,tau,15)
   }
   cyl(cab,j*.938,3.507,.741,.168,.137,dark,.158,14);
   cyl(cab,j*.938,3.646,.741,.124,.202,rust,.108,14);
   hazards.push(signal(cab,j*.938,3.644,.861,.064,amber,.54,.71,.236));
   rod(cab,[j*.413,.805,1.744],[j*.91,.513,2.811],.071,dark,9);
   rod(cab,[j*.365,1.295,1.988],[j*.81,.786,2.719],.047,alloy,9)
  }
  box(cab,0,1.826,1.641,1.556,.817,.743,paint,.093);
  box(cab,0,1.855,2.027,1.309,.518,.076,dark,.045);
  for(let j=0;j<7;j++)box(cab,0,1.671+j*.063,2.079,1.246,.023,.067,alloy);
  box(cab,0,1.141,1.974,2.681,.345,.315,chassis,.026);
  stencil(cab,0,1.193,2.139,.644,.217,'72 · 36','#a4976c','#313631');
  cap(cab,0,2.204,1.659,1.593,.249,.737);
  cap(cab,0,3.437,.358,2.598,.347,2.273);
  cap(cab,0,2.627,1.414,2.388,.495,.258);
  fringe(cab,0,3.373,1.546,2.514,1.328);
  fringe(cab,0,1.121,2.187,2.599,.659);
  cyl(cab,-1.347,2.675,-.713,.098,3.022,dark,.102,12);
  cyl(cab,-1.347,3.233,-.713,.126,.626,rust,.127,12);
  pack(cab,.18);
  for(const j of sides){
   const blade=group(cab,.899*j,.482,2.867,.224*j);
   for(let k=0;k<7;k++){
    const angle=(k-3)*.206;
    box(blade,0,.805*Math.sin(angle),.788*(1-Math.cos(angle)),1.875,.183,.086,k===0?alloy:k===6?ochre:paint,.019).rotation.x=angle
   }
   for(let k=-3;k<=3;k++)bolt(blade,.23*k,-.434,.192,.023,alloy);
   cyl(blade,j*.863,.662,.047,.023,.736,rust,.021,8);
   cyl(blade,j*.863,.994,.047,.043,.149,canvas,.034,8);
   pack(blade,.173);
  }
  // One continuous height field under both vehicles. Snow fills the tyre
  // grooves first. The contact patches and the windward ridge have distinct
  // profiles so that the plough settles into the bank instead of sliding.
  const pass=group(root,0,floor,0),shelf=new T.PlaneGeometry(42,22,216,124);
  shelf.rotateX(-Q);shelf.translate(0,0,-4.576);
  mesh(pass,shelf,snow,0,0,0).userData.powder=true;
  const road=pack(pass,.044).geometry,pos=road.attributes.position,color=road.attributes.color;
  const early=new Float32Array(pos.count),late=new Float32Array(pos.count);
  const hill=(x,z,width,depth)=>Math.exp(-((x/width)**2+(z/depth)**2));
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),z=pos.getZ(i);
   const u=x+.24*Math.sin(z*1.53)+.22*Math.sin(x*.84+z*.67);
   const v=z+.144*Math.cos(x*2.12)+.117*Math.cos(z*3+x);
   const drift=.073*Math.sin(1.73*x+v*1.37)+.042*Math.sin(3.62*z+.841*x)+.015*Math.cos(4.7*z-5.32*x);
   const rim=T.MathUtils.smoothstep(-z,8.632,15.52);
   const fall=1.56*rim+1.62*T.MathUtils.smoothstep(z,3.99,6.1);
   const ridge=.48*hill(u+6,v+4.38,4.31,1.797)+.437*hill(u-4,v+3.11,3.882,1.195);
   const rut=Math.abs(Math.abs(z+.329-.068*x)-.877);
   const tread=hill(rut,0,.201,1)*(.143+.031*Math.sin(15.26*x-8.8*z));
   // Compress the track, but leave a bed of snow under each tyre.
   const contact=hill(Math.abs(x)-1.168,rut,.429,.307);
   early[i]=Math.max(.138+drift*.69+ridge-tread,.148*contact-.036)-fall;
   const whiteout=.976*hill(u+5.08,v+5.08,4.13,2.03)+.935*hill(u+8.49,v+4.128,2.41,1.86);
   const divider=1.527*hill(u-4.312,v+2.21,3.113,2.376);
   const axle=1.071*hill(u-.026,v-.721,2.845,1.465);
   late[i]=Math.min(2.357,.285+1.31*drift+whiteout+divider+axle+.46*ridge)-fall;
   const under=.59*hill(x+5.62,z+6.2,1.87,2.536)+.654*hill(x,z+.25,2.133,1.284);
   const wheels=.577*contact;
   const pole=.64*hill(x-3.484,z+2.938,.472,.363)+.49*hill(x+9.192,z+5.093,.443,.418);
   color.setY(i,Math.max(.178,1-under-wheels-pole-tread))
  }
  color.needsUpdate=true;
  let buried=-1;
  function drift(snowfall){
   if(buried===snowfall)return;
   buried=snowfall;
   for(let i=0;i<pos.count;i++)pos.setY(i,lerp(early[i],late[i],snowfall));
   pos.needsUpdate=true;road.computeVertexNormals();road.computeBoundingSphere()
  }
   // Frosted road-maintenance trailer, cooler wedged under a fallen boom.
   const flat=group(root,0,-.493,-.329,-.068);
   box(flat,0,-.122,0,3.56,.28,1.83,dark,.042);
   box(flat,0,.042,0,3.674,.097,1.871,alloy);
   for(let j of sides){
    for(let k of sides){
     const x=j*1.167;
     cyl(flat,x,-.722,k*.874,.536,.332,rubber,.529,22,Q);
     cyl(flat,x,-.722,k*1.06,.317,.086,alloy,.303,14,Q);
     for(let v=0;v<6;v++)bolt(flat,x+.169*Math.sin(v*tau/6),-.722+.169*Math.cos(v*tau/6),k*1.116,.034)
    }
    box(flat,j*1.727,.569,0,.091,1.07,1.81,alloy);
    box(flat,1.16*j,-.386,0,.194,.393,1.71,ink);
    rod(flat,[1.17*j,-.652,.87],[1.17*j,-.652,-.87],.131,dark,10);
    box(flat,j*1.502,-.148,.962,.246,.164,.089,rust);
    signal(flat,j*1.502,-.12,1.056,.054,red,.872,.35,1.23)
   }
   stripes(flat,0,-.135,.957,2.024,.211);
   box(flat,0,.602,-.863,3.53,1.067,.096,dark);
   for(let j=0;j<4;j++)box(flat,0,.178+j*.254,-.798,3.52,.036,.062,alloy);
   for(const j of sides)cap(flat,1.21*j,.094,.172,.916,.337,1.55);
   cap(flat,0,1.136,-.855,3.624,.295,.291);
   fringe(flat,0,-.021,.967,2.722,.544);
   // Support the cooler at the height of the ribs on the rubber mat.
   box(flat,0,.108,.329,1.497,.041,.827,ink,.012);
   for(let j=-5;j<=5;j++)box(flat,.12*j,.13,.329,.071,.016,.791,rubber);
   pack(flat);
   trunk(prises,0,-.056,0,1.256,0x245e99);
   box(prises,0,.242,0,1.346,.151,.661,0xe4e3d9,.035);bolt(prises,0,-.095,.3,.071,canvas);
   const joint=group(root,-1.664,1.056,.916);
   stripes(joint,1.801,0,0,4.25,.333,0);
   cap(joint,1.772,.164,0,4.162,.15,.254);
   const lift=motion(.96,-.2,.415);
   cyl(fixed,-1.664,1.056,.852,.148,.418,dark,.149,11,Q);
   bolt(fixed,-1.664,1.056,1.079,.076);
   box(fixed,-1.662,-.423,.762,.345,.129,.677,dark,.027);
   for(const k of sides)rod(fixed,[-1.662+k*.115,-.456,.556],[-1.662,.127,.725],.036,alloy,7);
   box(fixed,-1.662,.304,.745,.186,1.449,.18,ochre);
   for(let j=-3;j<=3;j++){
    if(j===-2||j===-3)continue;
    const x=j*3.08+1.371;
    stripes(root,x,-.617,-3.284,2.936,.344,.062*Math.cos(j));
    for(let k of sides)box(fixed,x+k*1.18,-1.194,-3.283,.147,1.494,.191,alloy)
   }
   const lamp=railLamp(fixed,-9.192,floor,-5.093,1.173);
   const route=group(root,3.484,floor,-2.938);
   cyl(route,0,1.572,0,.087,4.373,alloy,.091,10);
   box(route,0,3.276,.085,3.027,.931,.097,moss,.028);
   const blue=stencil(route,0,3.276,.151,2.89,.81,'北  线   /   72','#354d56');
   for(const x of [-1.365,1.365])for(const y of [2.931,3.615])bolt(route,x,y,.154);
   box(route,0,2.34,.147,.633,.461,.102,canvas,.027);
   stencil(route,0,2.34,.201,.602,.426,'K18','#974f37');
   for(const j of sides){
    box(route,j*.932,3.709,.179,.363,.074,.249,dark,.016);
    signal(route,j*.932,3.653,.244,.034,amber,.736,0)
   }
   fringe(route,0,2.849,.119,3,.86);
   cap(route,0,3.737,.06,3.12,.248,.351);
   for(let j=0;j<7;j++)cyl(route,0,.141+.203*j,0,.101,.094,j%2?canvas:rust,.104,9);
   pack(route,.191);
   updates.push((t,done)=>{
    const {rime,post,snow}=layAge;
    prises.visible=!done;
    const tilt=lift(t,done);
    joint.rotation.z=tilt-.026*rime*(.415-tilt)/.615;
    route.rotation.z=-.363*post;
    blue.value=done?.28+.29*skyNight():0;
    lamp.rotation.z=-.183*post;
    drift(snow);
    for(const light of hazards)light.voltage=1-T.MathUtils.smoothstep(rime,.06,.48)
   })
 }else{
   pedestal(fixed,6.842,3.293,-.92,-1.308);
   railing(root,-3.14,-1.264,-1.89,6.281);
   railing(root,3.148,-1.264,.648,2.531,Q);
   railing(root,-3.148,-1.264,.648,1.146,Q);
   const scope=group(root,0,.016,0,-.528);
   cyl(fixed,0,-.885,0,.142,.801,alloy,.108);
   cyl(fixed,0,-1.175,0,.351,.141,dark,.304);
   cyl(fixed,0,-.479,0,.212,.183,moss,.211);
   for(let i of sides){
    box(scope,i*.398,-.186,0,.101,.656,.194,alloy,.032);
    cyl(scope,i*.461,0,0,.148,.064,ochre,.139,16,0,Q);
    cyl(scope,i*.153,0,.136,.164,.777,moss,.128,18,Q);
    cyl(scope,i*.153,0,.524,.129,.117,ink,.128,16,Q);
    cyl(scope,i*.153,0,.592,.083,.049,0x648388,.069,16,Q);
    ring(scope,i*.153,0,.608,.107,.018,alloy)
   }
   box(scope,0,.038,-.14,.694,.487,.592,moss,.104,3);
   stencil(scope,0,.196,.193,.427,.133,'VISTA   04','#7e704f');
   box(scope,0,-.452,0,.843,.119,.202,alloy,.027);
   cyl(scope,0,-.501,0,.132,.11,moss,.144,16);
   for(const j of sides){
    cyl(scope,.397*j,-.182,0,.054,.128,ochre,.047,10,Q);
    rod(scope,[.371*j,-.426,0],[.209*j,-.101,0],.044,alloy,8)
   }
   pack(scope);
   box(fixed,1.652,-.618,0,.089,1.364,.087,alloy);
   box(fixed,1.652,.092,0,1.781,.664,.094,moss,.033);
   const plate=stencil(fixed,1.652,.092,.057,1.677,.578,'云 顶   2 804 m','#5a5340');
   for(const j of sides){
    box(fixed,1.652+j*.54,.409,.103,.236,.062,.188,dark,.017);
    signal(root,1.652+j*.54,.365,.139,.027,amber,.717,0)
   }
   for(let j=-3;j<=3;j++)signal(root,j*.922,-.226,-1.9,.054,amber,.88,.04);
  // The former lookout walkway. Each half hangs from its own abutment
  // after the centre splice opens. Before that date the free ends meet.
  const span=group(root,-3.398,-1.253,-1.18,-.397);
  const length=12.66,sections=[];
  // A continuous outcrop under each abutment. Sweep from the walking
  // surface over a wind-scoured cornice into the vertical rock flutes.
  // The first 28 cm either side of each hinge stay clear of the deck.
  function granite(far){
   const count=127,rows=67,lip=23;
   const geo=new T.CylinderGeometry(1,1,1,count,rows,true);
   const a=geo.attributes.position,s=far?-1:1,w=far?7.24:4.39;
   for(let i=0;i<a.count;i++){
    const row=Math.floor(i/(count+1)),b=pi*2*(i%(count+1))/count;
    const v=Math.min(1,row/lip),h=Math.max(0,(row-lip)/(rows-lip));
    const fall=h**1.36,angle=b+.046*fall+.006*Math.sin(28*h);
    const steps=.6*Math.cos(12*b+8*h)+.3*Math.sin(7*b-38*h)+.24*Math.sin(71*h);
    const ribs=.057*Math.sin(angle*15)+.029*Math.sin(angle*31)+.012*Math.sin(angle*54);
    const shape=v*(1+.026*steps+.17*fall+(.4+.6*v)*ribs+.014*Math.sin(94*h+5*b));
    const u=1+s*Math.sin(b)*shape,d=.29+w*(.025*Math.log1p(Math.exp(40*u)));
    const x=far?-length-d:d,z=(far?-.166:-.85)+(far?3.54:2.354)*shape*Math.cos(b);
    const ridge=.181*Math.sin(x*1.612+z*.76)+.116*Math.sin(x*3.14-z*2.63)+.054*Math.cos(x*6.2+z*5.47);
    const rim=T.MathUtils.smoothstep(v,.742,1);
    const climb=far?-.249+.204*d+.354*Math.sin(z*1.45+.614*d)*Math.min(1,d*.28):-1.16+.08*d;
    const y=climb+ridge-.26*rim-.16*rim*steps-15*fall-.064*Math.sin(93*h+7*b);
    a.setXYZ(i,x,y,z)
   }
   geo.computeVertexNormals();
   mesh(span,geo,0x515662,0,0,0).userData.rock=true
  }
  granite(true);granite(false);
  for(const j of sides){
   rod(span,[-length-1.282,-1.783,j*.746],[-length,-1.34,j*.84],.127,moss,8);
   rod(span,[-length-1.184,-1.322,j*.746],[-length,-.216,j*.84],.123,moss,8);
   rod(span,[1.46,-1.671,j*.744],[0,-.481,j*.84],.123,moss,8);
   rod(span,[1.931,-1.717,j*.817],[0,-1.53,j*.84],.124,moss,8)
  }
  for(const end of [0,-length])box(span,end,-1.571,0,.261,.196,1.927,dark,.028);
  box(span,-length-.87,-.169,0,1.74,.325,2.285,ash);
  bank(span,-length-1.97,-.066,-.147,3.871,.581,2.196);
  for(const end of [0,-length]){
   box(span,end,-.157,0,.326,.318,2.138,dark,.046);
   for(const j of sides){
    cyl(span,end,.378,j*.84,.083,4.026,moss,.069,10);
    for(const h of [.154,.3,2.175])cyl(span,end,h,.84*j,.098,.082,ochre,.092,9);
    box(span,end,.093,j*.842,.306,.2,.357,alloy,.012);
    rod(span,[end,2.347,j*.477],[end,1.778,j*.84],.048,alloy,8);
    cyl(span,end,2.17,j*.84,.083,.296,alloy,.073,9,Q)
   }
   box(span,end,2.33,0,.154,.17,2.118,moss,.018);
   box(span,end,2.48,0,.21,.157,2.166,snow,.033).userData.powder=true;
   signal(span,end,2.617,.731,.048,amber,.71,.076)
  }
  // Approach markers leading into the mist.
  for(let i=0;i<5;i++){
   const x=-length-i*1.32-.53,y=.106+.243*i;
   cyl(span,x,y-1.146,-1.126,.043,4.432,moss,.041,9);
   cyl(span,x,y+.921,-1.126,.06,.199,ochre,.049,8);
   if(i===1){
    box(span,x,y+.361,-1.081,1.826,.512,.064,moss);
    stencil(span,x,y+.361,-1.041,1.74,.473,'WEST   04','#504632')
   }
  }
  pack(span,.174);
  for(const j of sides){
   const g=group(span,j<0?0:-length,0,0),end=j*length*.5;
   const loose=group(g,end,0,0),icing=group(g),stays=[];
   const under=q=>-.173*Math.sin(q*pi);
   for(let i=0;i<18;i++){
    const q=(i+.5)/18,x=q*end,y=under(q);
    const tilt=-.173*pi*Math.cos(q*pi)/end;
    box(g,x,y-.062,0,.333,.116,1.528+(.5-r())*.06,i%4?walnut:0x514335,.014).rotation.z=tilt;
    const topping=box(icing,x,y+.133,0,.357,.266+r()*.084,1.626,snow,.046);
    topping.userData.powder=true;topping.rotation.z=tilt;
    for(const k of sides)bolt(g,x,y-.043,k*.734,.019,dark)
   }
   for(const k of sides){
    const inner=[],deck=[];
    for(const u of [.5,1]){
     const anchor=V(g.position.x,2.172,k*.84),tie=group(span,...anchor.toArray());
     cyl(tie,0,.5,0,.026,1,alloy,.024,8);pack(tie);
     stays.push({anchor,tie,end:V(end*u,under(u)-.125,k*.713)})
    }
    for(let i=0;i<=6;i++){
     const q=i/6,x=q*end,y=under(q),v=k*.713;
     const h=1.008+y;
     inner.push([x,h,v]);deck.push([x,-.135+y,v]);
     rod(g,[x,-.139+y,v],[x,h,v],i%3?.019:.034,alloy,7);
     if(i%2===0)rod(g,[x,.011+y,v],[x,.351+y,v],.042,moss,8);
     if(i<6){
      const a=.04+r()*.021,b=.14+.416*r();
      cyl(icing,x,-.137+y-b*.47,v,.003,b,ice,a,5)
     }
    }
    for(const [pts,rad,tint] of [[inner,.035,moss],[deck,.071,dark]])tube(g,pts,rad,tint,23);
    tube(loose,[[0,-.139,.713*k],[.124*k,-.67,.714*k],[-.13,-1.36,.66*k],[.236,-1.763-.513*r(),.686*k]],.028,dark,16)
   }
   pack(g);pack(loose);
   const glaze=pack(icing,.036),verts=glaze.geometry.attributes.position;
   const depth=verts.array.slice();
   let previous=-1;
   function load(q){
    if(previous===q)return;
    previous=q;
    g.updateMatrix();
    for(const {anchor,tie,end} of stays){
     const v=end.clone().applyMatrix4(g.matrix).sub(anchor);
     tie.scale.y=v.length();
     tie.quaternion.setFromUnitVectors(V(0,1,0),v.normalize())
    }
    for(let i=0;i<verts.count;i++){
     const y=under(verts.getX(i)/end),v=depth[i*3+1];
     const foot=v<y-.079?y-.108:y-.011;
     verts.setY(i,foot+(v-foot)*(.124+.876*q))
    }
    verts.needsUpdate=true;glaze.geometry.computeBoundingSphere()
   }
   sections.push({j,g,loose,load})
  }
  // A three-cup anemometer, counterweight, wind arrow and coax loop.
  const mast=group(root,2.542,-1.251,-1.237);
  const cups=group(mast,0,3.424,0),vane=group(mast,0,2.747,0);
  box(fixed,2.542,-1.2,-1.237,.638,.246,.573,dark,.037);
  cyl(mast,0,1.661,0,.085,3.402,alloy,.047,12);
  for(let j=0;j<6;j++)cyl(mast,0,.388+.332*j,0,.081,.176,j%2?canvas:rust,.077,9);
  box(mast,0,1.038,.124,.419,.562,.223,moss,.027);
  stencil(mast,0,1.05,.247,.335,.172,'04','#385257');
  tube(mast,[[.016,2.553,.058],[-.124,2.131,.092],[-.095,1.659,.161],[.106,1.315,.126]],.018,rubber,14);
  cyl(mast,0,3.233,0,.156,.235,dark,.142,12);
  cyl(mast,0,3.577,0,.079,.19,ochre,.023,12);
  for(let j=0;j<3;j++){
   const a=j*tau/3,u=Math.cos(a),v=Math.sin(a);
   rod(cups,[0,0,0],[.508*u,0,.508*v],.024,dark,8);
   const cup=mesh(cups,new T.SphereGeometry(.169,12,7,0,pi),j?alloy:ochre,.531*u,0,.531*v);
   cup.rotation.y=-a;
   cyl(cups,.531*u,0,.531*v,.152,.009,rubber,.156,10,Q).rotation.order='YXZ';
   cups.children.at(-1).rotation.y=-a
  }
  rod(vane,[-.77,0,0],[.714,0,0],.026,alloy);
  for(const j of sides)rod(vane,[.713,0,0],[.5,j*.123,0],.023,ochre,8);
  box(vane,-.516,0,0,.436,.287,.058,ochre,.01);
  box(vane,-.55,0,0,.078,.289,.064,canvas);
  fringe(mast,0,.791,.243,.375,.69);
  pack(mast);pack(cups);pack(vane);
  const iceCoat=group(cups);
  for(let j=0;j<3;j++){
   const a=j*tau/3;
   ball(iceCoat,.539*Math.cos(a),.116,.526*Math.sin(a),.182,.112,.181,snow,10).userData.powder=true;
   cyl(iceCoat,.553*Math.cos(a),-.186,.523*Math.sin(a),.003,.382,ice,.052,6)
  }
  pack(iceCoat,.047);
  fringe(root,0,-1.311,.767,6.834,1.132);
  cap(root,0,-1.243,-1.136,6.917,.666,2.924);
  cap(root,0,-1.261,.333,6.824,.526,.888);
  cap(root,1.656,.392,.024,1.76,.213,.263);
  fringe(root,1.652,-.196,.051,1.678,.528);
  cap(scope,0,.261,-.15,.658,.102,.55);
  const turn=motion(.967,-.528,.493);
  updates.push((t,done)=>{
   const {iceLock,split,snow,broken,pitch,stretch}=layAge;
   const yaw=turn(t,done);
   plate.value=done?.24+.32*skyNight():0;
   scope.rotation.y=yaw;scope.rotation.x=.149+.2*(yaw+.528);
   for(const {j,g,loose,load} of sections){
    const angle=-j*pitch;
    g.rotation.z=angle;g.scale.x=stretch;
    loose.visible=broken;loose.rotation.z=-angle+.064*Math.sin(1.71*t+j);
    load(snow)
   }
   mast.rotation.z=-.257*split;
   cups.rotation.y=t*(1-iceLock)*3.827+.425;
   vane.rotation.y=.333+(.421+.169*gustForce())*(1-iceLock)*Math.sin(1.26*t);
   iceCoat.scale.y=.034+.966*iceLock;iceCoat.visible=iceLock>.12
  })
 }
 updates.push(settle)
}
