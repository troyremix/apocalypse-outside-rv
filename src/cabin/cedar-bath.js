// Cedar tub local origin is the centre of the floor. Keep the fixtures in a
// separate batch so the bucket, valve and moving handle don't get merged
// with the beams of the telescoping room.
function makeCedarBath(parent,ease){
 const root=group(parent,-1.10,0,1.50);
 const hardware=new T.Group(),kit=new T.Group(),wheel=new T.Group(),cup=new T.Group();
 const hinoki=pbrHinoki,copper=metal(0x9d6740,.58,.36),dark=metal(0x493e32,.58,.41);
 const enamel=mat(0x234240,{roughness:.34}),porcelain=mat(0xe6d9c2,{roughness:.28});
 const cloth=tex(0xeee2cb,lin,.94,.0024),selvedge=tex(0x36635e,lin,.94,.0024);
 // Bent brass pipe, stopcock, three enamel index marks and a cloth-lined return.
 cyl(hardware,-.416,.606,.59,.056,.017,dark);
 ring(hardware,-.416,.616,.59,.039,.005,brass,Q);
 tube(hardware,[[-.416,.608,.59],[-.416,.824,.59],[-.389,.862,.59],[-.256,.862,.59],[-.213,.829,.59],[-.213,.783,.59]],.023,copper,34);
 for(const y of [.639,.663,.785])cyl(hardware,-.416,y,.59,.028,.013,brass);
 cyl(hardware,-.213,.796,.59,.029,.039,brass);
 cyl(hardware,-.213,.776,.59,.0195,.003,dark);
 for(const x of [-.449,-.383])cyl(hardware,x,.616,.59,.004,.003,brass,.004,12);
 box(kit,-.416,.735,.54,.088,.085,.1,enamel,.017,3);
 cyl(kit,-.416,.735,.477,.072,.023,brass,.072,36,Q);
 cyl(kit,-.416,.735,.464,.066,.005,porcelain,.066,36,Q);
 for(let i=-1;i<=1;i++){
  const a=i*.94;
  cyl(kit,-.416+.056*Math.sin(a),.735+.056*Math.cos(a),.46,.005,.003,i===1?copper:enamel,.005,16,Q)
 }
 cyl(wheel,0,0,0,.019,.044,brass,.019,24,Q);
 ring(wheel,0,0,-.028,.037,.007,copper);
 for(let i=0;i<4;i++){
  const a=i*Q;
  rod(wheel,[0,0,-.025],[.036*Math.sin(a),.036*Math.cos(a),-.028],.004,brass)
 }
 box(wheel,0,.03,-.036,.008,.044,.007,enamel,.003);
 cyl(wheel,0,0,-.031,.012,.009,porcelain,.012,28,Q);
 box(kit,.337,.384,.37,.009,.155,.217,dark,.005);
 for(let i=0;i<7;i++)box(kit,.33,.386,.37+.026*(i-3),.008,.112,.008,brass,.003);
 // A low paper lantern and folded, double-hemmed towels above the water.
 const lamp=group(hardware,-.206,.598,1.177);
 cyl(lamp,0,.014,0,.071,.027,dark);
 cyl(lamp,0,.118,0,.061,.187,litColor(0xffbc70,1.78,.085));
 for(const y of [.031,.202,.214])cyl(lamp,0,y,0,.067,.011,copper);
 for(let i=1;i<=8;i++)ring(lamp,0,.03+i*.019,0,.061,.0012,brass,Q);
 for(let i=0;i<4;i++){
  const a=(i+.5)*Q;
  cyl(lamp,.061*Math.sin(a),.117,.061*Math.cos(a),.0035,.183,dark,.0035,10)
 }
 ring(lamp,0,.224,0,.032,.0038,dark,0,.35,pi);
 for(let i=0;i<2;i++){
  const towel=group(hardware,.21,.618+.04*i,1.176,.035-i*.073);
  box(towel,0,0,0,.285,.041,.143,cloth,.016,4);
  box(towel,0,.004,-.057,.284,.031,.04,cloth,.013,4);
  for(const x of [.092,.108]){
   box(towel,x,.021,0,.006,.001,.111,selvedge);
   box(towel,x,.005,-.077,.006,.011,.001,selvedge)
  }
 }
 // Hollow bucket. The flat bottom bears on a removable deck plank.
 grainBox(hardware,.42,.609,.592,.225,.024,.304,hinoki,.007,1);
 box(hardware,.578,.229,.153,.216,.019,.848,selvedge,.009,3);
 for(let i=0;i<15;i++){
  const z=.153+.054*(i-7);grainBox(hardware,.578,.244,z,.204,.016,.047,hinoki,.006,0);
  for(const x of [.5,.656])cyl(hardware,x,.253,z,.003,.002,brass,.003,8)
 }
 const pail=group(hardware,.42,.621,.592);
 lathe(pail,0,0,0,[[0,0],[.089,0],[.104,.142],[.103,.148],[.093,.148],[.08,.013],[0,.013]],hinoki,38);
 for(let i=0;i<18;i++){
  const a=i*tau/18;
  rod(pail,[.089*Math.sin(a),.002,.089*Math.cos(a)],[.104*Math.sin(a),.144,.104*Math.cos(a)],.0012,oak,6)
 }
 for(const y of [.028,.114])ring(pail,0,y,0,.09+.103*y,.0032,brass,Q);
 cyl(pail,0,.089,0,.0878,.002,mat(0x315057,{roughness:.18}));
 // The long handle rests in a fork on the near edge.
 for(const x of [.401,.439])box(hardware,x,.696,.326,.011,.197,.018,oak,.004);
 box(hardware,.42,.7694,.326,.036,.012,.019,hinoki,.004);
 lathe(cup,0,0,0,[[0,0],[.061,0],[.07,.074],[.069,.078],[.063,.078],[.056,.008],[0,.008]],hinoki,34);
 ring(cup,0,.012,0,.063,.0021,brass,Q);
 ring(cup,0,.068,0,.069,.0017,brass,Q);
 cyl(cup,0,.055,-.25,.012,.39,hinoki,.013,24,Q);
 for(const z of [-.08,-.092,-.38,-.418])cyl(cup,0,.055,z,.0137,.006,brass,.0137,24,Q);
 cyl(cup,0,.055,-.406,.014,.086,oak,.014,24,Q);
 for(const part of [hardware,kit,wheel,cup]){batch(part);root.add(part)}
 wheel.position.set(-.416,.735,.452);
 const fill=cyl(cup,0,.065,0,.061,.002,mat(0x659296,{roughness:.15,metalness:.26}));
 const uniforms={time:tm,night:horizon.night,lit:{value:1},flow:{value:0},phase:{value:9}};
 const pool=new T.Mesh(new T.PlaneGeometry(.732,2.242),new T.ShaderMaterial({
  uniforms,
  vertexShader:'varying vec2 p;varying vec3 wp;void main(){p=vec2(position.x,-position.y);vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:cedarSurface
 }));
 pool.rotation.x=-Q;pool.position.y=.49;root.add(pool);
 // The jet is a constant mesh. Time of fall controls the arc and the taper,
 // with tiny surface undulations instead of new meshes for each droplet.
 function stream(){
  const n=23,sides=10,geo=new T.CylinderGeometry(1,1,1,sides,n,true);
  const a=geo.getAttribute('position'),coords=a.array.slice();
  const jet=new T.Mesh(geo,new T.ShaderMaterial({
   uniforms:{time:tm,lit:uniforms.lit},transparent:true,depthWrite:false,
   vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float time,lit;varying vec2 v;
    void main(){
     float streak=pow(abs(.76*sin(v.x*12.56+v.y*2.)+.24*sin(v.y*37.+time*27.)),3.);
     vec3 c=mix(vec3(.025,.061,.072),vec3(.44,.65,.77),streak)+lit*vec3(.48,.29,.132)*abs(cos(v.x*24.+v.y*15.+time*9.))*.54;
     gl_FragColor=vec4(c,.46+.4*streak);
    }`
  }));
  jet.renderOrder=3;jet.frustumCulled=false;jet.visible=false;root.add(jet);
  return (x,y,z,r,v)=>{
   jet.visible=r>.00035&&y>.49;if(!jet.visible)return;
   const h=y-.484;
   for(let i=0,j=0;i<=n;i++){
    const u=i/n,f=u*(.18+.82*u),dx=v*Math.sqrt(2*h/9.81)*u;
    const w=r*(1-.41*u)*(.972+.042*Math.sin(u*31-awakeTime*30));
    for(let k=0;k<=sides;k++,j++){
     a.setXYZ(j,x+dx+w*coords[j*3],y-h*f,z+w*coords[j*3+2])
    }
   }
   a.needsUpdate=true
  }
 }
 const spring=stream(),pour=stream(),edge=V();
 const tap=document.createElement('button');tap.id='bathTap';tap.className='btn';tap.hidden=true;
 tap.onclick=()=>terrace.use('valve');$('hud').append(tap);
 let phase=9,previous=-1,opened=false,stowed=false;
 function advance(active,dt){
  const seated=active&&player==='onsen';
  if(!seated||inMotion)phase=9;
  if(!active){if(!tap.hidden)tap.hidden=true;opened=false;return}
  const r=S.bathFlow;
  kit.visible=wheel.visible=!!r;
  const hideTap=!seated||!r;
  if(tap.hidden!==hideTap)tap.hidden=hideTap;
  if(previous!==r){
   tap.innerHTML='暖泉 · '+bathRates[r]+' <kbd>Shift + E</kbd>';
   previous=r;renderer.shadowMap.needsUpdate=true
  }
  const turn=(2-r)*.94,power=r===3?1:r===2?.46:0;
  const w=opened&&!$('steady').checked?1-Math.exp(-dt*8):1;
  opened=true;wheel.rotation.z+=(turn-wheel.rotation.z)*w;
  uniforms.lit.value=level;
  const flow=uniforms.flow.value+=(power-uniforms.flow.value)*w;
  spring(-.213,.777,.59,.018*flow,0);
  if(phase<5.15&&!terminal){
   const prev=phase;phase+=dt;
   if(prev<.64&&phase>=.64)cue('bathFill');
   if(prev<1.56&&phase>=1.56)cue('bathPour')
  }
  uniforms.phase.value=phase;
  if(phase>=3.18&&stowed)return;
  stowed=phase>=3.18;
  const tip=rvModsMod.ladlePose(cup,phase,ease);
  const amount=ease(.84,1.07,phase)-ease(1.51,1.84,phase);
  fill.visible=amount>.003;
  if(fill.visible){fill.position.y=.019+.04*amount;fill.scale.x=amount;fill.rotation.z=-tip*.75}
  const spill=ease(1.51,1.68,phase)-ease(1.73,1.995,phase);
  edge.set(-.066,.077,0).applyQuaternion(cup.quaternion).add(cup.position);
  pour(edge.x,edge.y,edge.z,.013*spill,-.23);
 }
 return {advance,get busy(){return phase<3.18},scoop(){phase=0}}
}

// Linear light. Reflect the paper lantern, sill and vertical window trim at
// their positions in tub space, breaking up the highlights with capillary
// waves. The dip and the returning water generate two independent wavefronts.
const cedarSurface=`
uniform float time,night,lit,flow,phase;
varying vec2 p;varying vec3 wp;
vec2 wake(vec2 d,float elapsed){
 float r=length(d),t=elapsed-r*1.9;
 return d/max(.018,r)*sin(103.*t)*smoothstep(-.05,.035,t)*exp(-5.6*max(0.,t)-r*2.2);
}
void main(){
 vec2 q=p+vec2(.213,-.59);
 float r=length(q),fade=exp(-r*6.25)*flow;
 vec2 wave=wake(p-vec2(.104,-.04),phase-.71)+wake(p-vec2(-.01,-.08),phase-1.79);
 float a=sin(p.x*22.+p.y*19.+time*1.98)+.51*cos(p.y*38.-p.x*42.-time*1.74);
 float b=cos(p.x*17.-p.y*11.+time*1.6)+.59*sin(p.x*39.+p.y*53.+time*2.2);
 float grain=.68*sin(dot(p,vec2(92.,41.))+time*3.2)+.44*cos(dot(p,vec2(64.,-59.))-time*4.3);
 float rings=sin(r*101.-time*14.+.39*(grain+b))+.35*cos(r*163.+time*8.+a);
 vec2 ripple=vec2(a+.29*grain,b-.12*grain)*.026+q/max(.02,r)*fade*(.092*rings)+.077*wave;
 vec3 v=normalize(wp-cameraPosition),n=normalize(vec3(ripple.x,1.,ripple.y));
 vec3 ray=reflect(v,n);
 float fres=.026+.76*pow(1.-clamp(-dot(v,n),0.,1.),3.8);
 vec2 wall=vec2(ray.x<0.?-.551:2.75,ray.z<0.?-1.384:1.334);
 vec2 dist=(wall-p)/(ray.xz+vec2(.00001));float far=min(dist.x,dist.y);
 vec3 hit=vec3(p.x,.49,p.y)+far*ray;
 float gap=dist.x<dist.y?abs(hit.z-1.213):abs(hit.x+.415);
 float trim=exp(-43.*gap)+exp(-66.*abs(hit.y-.365));
 vec3 sky=mix(vec3(.46,.58,.66),vec3(.028,.062,.12),night);
 sky*=smoothstep(.48,.97,hit.y)*(.65+.35*smoothstep(.01,.09,gap));
 float shore=min(.34-abs(p.x),1.116-abs(p.y));
 vec3 base=mix(vec3(.042,.116,.129),vec3(.009,.033,.038),night);
 float l=lit*.89+.07;
 vec3 hot=vec3(1.,.53,.209);
 vec2 image=p+ray.xz*(.227/max(.05,ray.y));
 vec2 delta=image-vec2(-.206,1.177);
 float lantern=exp(-dot(delta,delta)*62.);
 float sheet=pow(abs(.5*sin(a*1.83)+.5*cos(b*1.64)),6.);
 vec3 c=mix(base*(.9+.075*b)+l*sheet*vec3(.008,.017,.016),sky,clamp(fres+.145,0.,1.));
 c+=hot*l*(.008+.018*max(0.,a*b)+.069*trim+.092*exp(-length(delta)*3.16)+lantern*.87);
 c+=vec3(.51,.72,.84)*(dot(wave,wave)*.094+fade*(.046+.126*pow(abs(rings)*.82,6.)));
 float jet=length(q+.0045*vec2(sin(time*32.),cos(time*23.)));
 c+=vec3(.64,.85,.92)*flow*exp(-41.*jet)*(.47+.38*cos(jet*328.+time*24.));
 gl_FragColor=vec4(c*mix(.34,1.,smoothstep(-.03,.09,shore)),1.);
}`;
