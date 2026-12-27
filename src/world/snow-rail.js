// 断雪山谷 · the mountain railway is across the ravine, behind the old high line.
// X follows the track out of the tunnel, +Z faces the carriage windows. The
// origin marks the fracture. No light sources or pick targets are registered.
const snowRail=(()=>{
 const aim=[-7.13,25.73,-59.7],fov=15.04;
 let root,hinge,age,powder,lights,previous=-1;
 const steady=$('steady'),smooth=T.MathUtils.smoothstep;
 animators.push(()=>{
  const here=S.site===2&&!S.travel&&!S.detour&&!journey.active&&!tour.active&&!flight.active&&!citySky;
  if(!here){if(root)root.visible=false;return}
  if(!root)build();
  root.visible=true;
  powder.visible=!steady.checked;
  if(previous===S.day)return;
  previous=S.day;
  // Compression of the pier, freeze-up, then the fan reaching the cab.
  // The hinge and the snowfield depend only on the day, even on a return trip.
  const d=S.day,slip=.24*smooth(d,4,13)+.53*smooth(d,13,35)+.23*smooth(d,35,64);
  age.value.set(slip,.58*smooth(d,1,34)+.42*smooth(d,30,86),smooth(d,28,100),1-smooth(d,4,22));
  lights.visible=age.value.w>.002;
  hinge.rotation.z=-.356-.188*slip
 });
 function build(){
  const turn=.51,C=Math.cos(turn),D=Math.sin(turn);
  root=group(far,-7.55,23.98,-59.7,-turn);
  root.name='Fir / Snow Rail';
  // The rear truck stays pinned under the collapsed end of the snow shed.
  const deck=3.24,pivot=-8.64;
  hinge=group(root,pivot,deck,0);
  age={value:new T.Vector4()};
  const uni={...waveHit,age};
  let state=617212;
  const rand=()=>((state=Math.imul(state,1664525)+1013904223>>>0)/4294967296);
  const wiggle=()=>rand()-.5,signs=[-1,1],{sin,cos,abs}=Math;
  const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]];
  const mix=(a,b,t)=>[lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)];
  const axis=(x,y,z)=>[x*C+z*D,y,-x*D+z*C];
  const ROCK=1,SNOW=2,ICE=3,BODY=4,PANE=5,LAMP=6,PINE=7,STONE=8,DEPTH=9,GLAZE=10;
  const coal=0x1c2023,plate=0x40484a,rust=0x804031,steel=0x8b8b7e,stone=0x736f64;
  const oxide=0xa43723,cream=0xf3dca7,snow=0xe1ecf2,blue=0x7db5cb;
  const surface=new T.ShaderMaterial({
   side:T.DoubleSide,uniforms:uni,
   vertexShader:`
    uniform vec4 age;
    attribute vec4 coat,burden;
    varying vec3 wp,axis,tint,grain;
    flat varying float kind;
    void main(){
     kind=coat.w;tint=coat.xyz;grain=position;
     float f=kind==3.||kind==10.?age.y:age.z;
     float size=smoothstep(burden.w,1.,f);
     vec3 p=position+burden.xyz*size;
     if(kind==10.){
      // Gravity stays vertical as the railcar pitches further into the ravine.
      float bend=.356+.188*age.x;
      float lengthDown=-burden.y*size;
      p.xy+=lengthDown*vec2(sin(bend),1.-cos(bend));
      kind=3.;
     }
     vec4 world=modelMatrix*vec4(p,1.);
     wp=world.xyz;axis=mat3(modelMatrix)*normal;
     gl_Position=projectionMatrix*viewMatrix*world;
    }`,
   fragmentShader:environmentCode+`
    uniform vec4 age;
    varying vec3 wp,axis,tint,grain;
    flat varying float kind;
    void main(){
     vec3 view=cameraPosition-wp;
     float dist=length(view);view/=dist;
     vec3 n=normalize(axis);if(dot(n,view)<0.)n=-n;
     vec2 q=vec2(grain.x+.69*grain.z,grain.y+.25*grain.z);
     if(kind==1.||kind==9.){
      q=abs(n.y)>.72?wp.xz:abs(n.z)>.61?wp.xy:wp.zy;
      q+=.17*wp.y;
     }
     if(kind==2.)q=wp.xy+vec2(.14,-.083)*wp.z;
     if(kind==3.)q=vec2(wp.x+.19*wp.z,wp.y);
     float mineral=wn(q*2.6),dust=wn(q*13.34),pits=wn(q*49.);
     float run=wn(vec2(q.x*8.+.16*dust,q.y*.72));
     vec3 c=tint;
     float fresh=clamp(.42*age.y+.51*age.z+.36*squall.w+.23*rime,0.,1.);
     float cover=smoothstep(.49,.68,n.y+.37*(mineral-.5)+.34*(dust-.5)+.32*fresh);
     float edge=1.-max(0.,dot(n,view));
     vec3 facet=normalize(cross(dFdx(wp),dFdy(wp)));
     vec3 frost=vec3(.73,.842,.936)*(.74+.19*mineral+.14*dust+.083*pits);
     // Sheared bedding and vertical fractures cross the triangles, not their UV seams.
     if(kind==1.||kind==9.){
      vec2 seam=vec2(q.x-.39*q.y,q.y+.27*q.x);
      float fold=wn(q*.54+vec2(.41*mineral,-.22*run));
      float split=wn(seam*vec2(2.1,.38)+.43*mineral+.095*dust+.68*fold);
      float bed=wn(seam*vec2(.63,4.9)+.38*split+.21*mineral);
      float joint=smoothstep(.005,.096,abs(split-.53));
      float ripple=wn(seam*vec2(1.43,12.6)+mineral+.74*dust);
      c*=.09+.49*bed+.28*mineral+.21*pits+.35*ripple+.81*fold;
      c*=.11+.89*joint;
      float crust=.22*bed+.24*split+.13*dust+.22*ripple+.34*n.y+.134*fresh+.21*fold;
      cover=smoothstep(.704,.903,crust)*(.54+.46*joint);
      n=normalize(n+vec3(split-.5,bed-.5,dust-.5)*.68);
     }else if(kind==2.){
      float furrow=wn(q*vec2(2.13,8.44)+mineral*.71+run*.36);
      float crust=wn(q*20.47+furrow*.64);
      float scoop=smoothstep(.51,.86,furrow*.48+.41*mineral+.21*dust);
      c*=.49+.25*furrow+.23*crust+.21*pits+.18*scoop;
      c=mix(c,c*vec3(.57,.72,.86),.47*(1.-scoop));
      n=normalize(mix(n,facet,.27)+.24*vec3(crust-.5,dust-.5,pits-.5));
      c*=.76+.24*smoothstep(-.46,.52,n.y);
      cover=0.;
     }else if(kind==3.){
      float flow=wn(vec2(q.x*1.42,wp.y*.62)+.37*mineral);
      float vein=wn(vec2(q.x*19.,wp.y*.94)+.17*run+.52*flow);
      float tube=wn(vec2(q.x*5.3,wp.y*.31)+.17*vein+.18*flow);
      float sheen=.59*tube+.31*vein+.24*dust;
      float crack=1.-smoothstep(.0,.058,abs(vein-.68));
      c*=.19+.59*sheen+.48*edge;
      c+=vec3(.046,.1,.14)*smoothstep(.29,.88,sheen);
      c+=vec3(.24,.28,.32)*(.59*crack+.41*edge)*(.54+.52*tube);
      c*=mix(vec3(.37,.65,.78),vec3(1.21,1.16,1.1),smoothstep(.24,.82,flow));
      c+=.23*vec3(.79,.93,1.)*smoothstep(.74,.92,.51*tube+.31*flow+.29*dust);
      cover=max(cover,smoothstep(.77,.97,sheen+.13*fresh-.24*rain));
      n=normalize(mix(n,facet,.19)+vec3(.6*(vein-.5),.11*(run-.5),.31*(tube-.5)));
     }else if(kind==5.){
      float sill=1.-smoothstep(2.54,2.86,grain.y+.084*run);
      float rim=smoothstep(3.3,3.62,grain.y);
      float mist=smoothstep(.62,.93,run*.28+mineral*.34+dust*.18+.318*fresh+.29*sill+.17*rim);
      float cloud=wn(q*vec2(1.6,5.4)+mineral*.39);
      c+=vec3(.062,.106,.163)*(.11+.71*edge+.34*cloud+.19*mineral);
      c*=.12+.39*run+.28*cloud+.31*smoothstep(2.67,3.42,grain.y);
      cover=mist*.81;
     }else if(kind==7.){
      cover*=.36+.47*dust;
     }else{
      float stain=smoothstep(.44,.89,run+.33*(mineral-.5));
      c*=.65+.28*dust+.24*pits+.14*mineral;
      c=mix(c,c*vec3(.58,.35,.21),stain*.69);
      if(kind==4.){
       c=mix(c,vec3(.185,.083,.047),smoothstep(.79,.97,.5*pits+.33*run+.29*dust));
       float scab=.41*run+.31*dust+.25*mineral;
       float shade=1.-smoothstep(.0,.22,abs(grain.y-2.41));
       c*=.73+.21*smoothstep(1.7,7.,grain.x)+.17*run-.24*shade;
       cover=max(cover,smoothstep(.82,.97,scab+.19*fresh));
      }
      if(kind==8.){
       float runoff=wn(vec2(q.x*6.+.48*dust,q.y*.23));
       c*=.34+.41*mineral+.38*runoff+.14*run;
       c=mix(c,c*vec3(.43,.51,.56),smoothstep(.64,.93,runoff)*.8);
      }
     }
     c=mix(c,frost,cover*(1.-rain*(.72-.39*age.y)));
     vec3 sun=normalize(vec3(-.57+.42*dayTint.z,.75,.22));
     float key=max(0.,dot(sun,n));
     float sky=.48+.52*n.y;
     float spec=pow(max(0.,dot(n,normalize(view+sun))),24.);
     c*=vec3(.134,.166,.204)+vec3(.416,.506,.56)*sky+(.62-.31*squall.y)*key;
     c+=vec3(.177,.24,.292)*(edge*edge*.13+spec*(.66*rain+(kind==3.?.91:.13)));
     c*=mix(vec3(1.),vec3(.31,.39,.47),rain);
     c+=dayTint.x*vec3(.28,.133,.045)*key;
     // Leave a light, wind-cut saddle behind the dark silhouette of the pilot.
     float low=1.-smoothstep(10.,23.,wp.y);
     float air=.039+.131*smoothstep(55.,73.,dist)+.47*low;
     if(kind==9.)air+=.25;
     if(kind==1.)air+=.09*smoothstep(8.,23.,abs(wp.x+7.));
     air+=.12*rain+.139*squall.y+.12*rime+.077*surge+.103*pall.y;
     air+=.015*(mineral-.5);
     vec3 haze=mix(vec3(.38,.473,.586),vec3(.083,.108,.128),rain);
     float smoke=clamp(cinder+.76*pall.z,0.,1.);
     haze=mix(haze,vec3(.31,.168,.083),smoke);
     c*=mix(vec3(1.),vec3(.88,.52,.28),smoke);
     c=noct(mix(c,haze,clamp(air+.1*smoke,.017,.961)))+arc*vec3(.21,.267,.32)*(.31+sky);
     float bounce=night*(1.-.7*rain)*(1.-.61*smoke);
     c+=bounce*vec3(.008,.014,.023)*(.13+.47*sky+.61*cover+.21*edge);
     if(kind==3.||kind==2.)c+=bounce*vec3(.012,.021,.027)*(.37+.56*sky+.19*edge);
     if(kind==4.){
      float pane=min(abs(grain.x-2.587),abs(grain.x-6.628));
      float spill=exp(-1.74*pane*pane-3.*(grain.y-3.)*(grain.y-3.));
      c+=bounce*(vec3(.048,.017,.006)*spill*age.w+.029*tint);
     }
     if(kind==6.)c+=tint*age.w*(.92+.95*night+.36*rain)*(.52+.54*mineral+.26*dust);
     gl_FragColor=vec4(c,1.);
    }`
  });
  // Pack colours, deformation and normals directly, with one indexed buffer per
  // rigid frame. Nothing in this pass casts cabin shadows or changes its probe.
  const xyz=[],norm=[],color=[],load=[],indices=[],rgb=new T.Color(),zero=[0,0,0,0];
  let kind=0;
  const u=V(),v=V(),w=V();
  function face(a,b,c,d,hex,t=1,delta=zero){
   const i=xyz.length/3;
   u.fromArray(a);v.fromArray(b).sub(u);w.fromArray(c).sub(u);v.cross(w).normalize();
   rgb.setHex(hex).multiplyScalar(t);
   function vertex(p){
    xyz.push(...p);
    if(p.axis){w.fromArray(p.axis).normalize();norm.push(w.x,w.y,w.z)}else norm.push(v.x,v.y,v.z);
    color.push(rgb.r,rgb.g,rgb.b,kind);load.push(...(p.delta||delta))
   }
   vertex(a);vertex(b);vertex(c);indices.push(i,i+1,i+2);
   if(d){vertex(d);indices.push(i,i+2,i+3)}
  }
  function flush(parent,name,detached=false){
   // The landslide carried the detached eastern span back into the scar.
   // Leave the full sweep of the live foreground tower and its leads clear.
   if(detached)for(let i=0;i<xyz.length;i+=3){
    if(xyz[i]>0){xyz[i]-=1.56;xyz[i+2]-=4.65}
   }
   const geo=new T.BufferGeometry();
   for(const [key,p,n] of [['position',xyz,3],['normal',norm,3],['coat',color,4],['burden',load,4]]){
    geo.setAttribute(key,new T.Float32BufferAttribute(p,n));p.length=0
   }
   geo.setIndex(indices);indices.length=0;
   geo.computeBoundingSphere();geo.boundingSphere.radius+=9;
   const m=new T.Mesh(geo,surface);m.name=name;parent.add(m)
  }
  function join(a,b,h,t=1){
   for(let j=0;j<a.length;j++){
    const k=(j+1)%a.length;
    face(a[j],a[k],b[k],b[j],h,t)
   }
  }
  function seal(row,h){
   for(let j=1;j<row.length-1;j++)face(row[0],row[j],row[j+1],null,h)
  }
  function box(x,y,z,l,b,d,h,t=1){
   const end=e=>[[x+e*l/2,y-b/2,z-d/2],[x+e*l/2,y+b/2,z-d/2],[x+e*l/2,y+b/2,z+d/2],[x+e*l/2,y-b/2,z+d/2]];
   const a=end(-1),c=end(1);
   join(a,c,h,t);face(...a,h,t);face(...c,h,t)
  }
  // Oriented beams and turned wheel rims. Half-width is a radius.
  function bar(a,b,r,h,k=4,top=r,caps=false){
   const tangent=V(...b).sub(V(...a)).normalize();
   const n=V(0,0,1);
   if(abs(tangent.z)>.95)n.set(1,0,0);
   n.cross(tangent).normalize();
   const m=V().crossVectors(n,tangent);
   function end(p,r){
    const row=[];
    for(let i=0;i<k;i++){
     const q=tau*(i+.5)/k;
     row.push(V(...p).addScaledVector(n,r*sin(q)).addScaledVector(m,r*cos(q)).toArray())
    }
    return row
   }
   const s=end(a,r),t=end(b,top);join(s,t,h);
   if(caps){seal(s,h);seal(t,h)}
  }
  function line(points,r,h,k=4){
   for(let i=1;i<points.length;i++)bar(points[i-1],points[i],r,h,k)
  }
  function cable(a,b,d,r,h){
   const pts=[];
   for(let i=0;i<=12;i++){
    const f=i/12,p=mix(a,b,f);p[1]-=4*d*f*(1-f);pts.push(p)
   }
   line(pts,r,h)
  }
  // A loose mantle with a rolled lip. Per-vertex travel lets the far end
  // pile up while the toe advances across the sleepers.
  function drift(x,y,z,l,b,d,dx=0,dy=0,dz=0,start=0,k=12){
   const old=kind;kind=SNOW;
   const phase=rand()*tau;
   let last;
   for(const [level,width,slope] of [[-.41,.43,-.59],[-.23,.83,-.37],[.095,1,.08],[.451,.92,.496],[.821,.652,.875],[.971,.31,1],[1,.013,1]]){
    const row=[];
    for(let j=0;j<k;j++){
     const a=tau*j/k,f=width*(1+.068*sin(3*a+phase)+.043*sin(7*a+phase));
     const s=cos(a)*f,t=sin(a)*f;
     const p=[x+l*s,y+b*(level+.062*sin(a*2+phase)*width),z+d*t];
     p.axis=[s/l,slope/Math.max(.23,b+.36*dy),t/d];
     p.delta=[dx*(.53+.5*s),dy*(.34+.66*level),dz*(.51+.48*t),start];
     row.push(p)
    }
    if(last)join(last,row,snow,.85+.12*level);
    last=row
   }
   seal(last,snow);kind=old
  }
  let rolling=false;
  function horn(x,y,z,r,b,extra=0,h=blue,k=6){
   const old=kind;kind=rolling?GLAZE:ICE;
   const a0=tau*rand(),bend=wiggle()*.14*b,st=.28*rand();
   let last;
   for(const [f,width] of [[0,.83],[.12,1],[.57,.67],[.92,.23],[1,.023]]){
    const row=[];
    for(let j=0;j<k;j++){
     const a=a0+tau*j/k+f*.21,m=width*r*(1+.36*wiggle());
     const p=[x+cos(a)*m+bend*f+(rolling?.372*b*f:0),y-b*f,z+sin(a)*m];
     p.axis=[cos(a),.092-.33*f,sin(a)];
     p.delta=[.16*m*cos(a),-extra*f,.26*m*sin(a),st];row.push(p)
    }
    if(last)join(last,row,h,.64+.56*f);
    last=row
   }
   kind=old
  }

  // Split, tapered rock columns. Each ledge has separate top planes for the
  // windward crust; the same bedding continues around its broken corners.
  function crag(x,y,z,l,b,d,h=0x4a5154,lean=.1,k=7){
   const old=kind;kind=ROCK;
   const outline=[];
   for(let j=0;j<k;j++){
    const a=tau*(j+.43*wiggle())/k,r=.87+.31*rand();
    outline.push([cos(a)*r,sin(a)*r,.18*wiggle()])
   }
   let last;
   for(const [level,r] of [[-.84,.81],[.12,1],[.84,.76],[1,.47]]){
    const row=outline.map(([s,t,v])=>{
     const m=r*(.893+rand()*.21);
     return [x+l*(m*s+lean*level),y+b*(level+v),z+d*(m*t+.12*level)]
    });
    if(last&&k>=7&&b>1.4){
     // Split big facets around a shoulder, with a second, sharper foot at
     // each fracture. Small chips keep the simpler, sharply cleaved profile.
     const f=(x,y)=>.5+.5*sin(x*.47+y*1.35);
     const waist=last.map((p,j)=>{
      const q=mix(p,row[j],.28+.39*f(p[0],p[1]));
      const v=.087*(f(q[2],q[0])-.44);
      q[0]+=l*outline[j][0]*v;q[2]+=d*outline[j][1]*v;
      return q
     });
     join(last,waist,h,.61+level*.29);join(waist,row,h,.71+level*.32)
    }else if(last)join(last,row,h,.67+level*.32);
    last=row
   }
   seal(last,h);kind=old
  }
  function fir(x,y,z,h){
   const old=kind;kind=PINE;
   const tilt=.15*wiggle(),phase=rand()*tau;
   bar([x,y-.38,z],[x+tilt*h,y+h*.89,z],h*.024,0x36302b,4,h*.008);
   for(let j=0;j<8;j++){
    const f=j*.095+.13,tip=[x+tilt*(f+.22)*h,y+h*(f+.23),z],row=[];
    for(let i=0;i<12;i++){
     const a=phase+.52*i+1.7*j,r=h*(.18-j*.018)*(i%2?.46:.79+.37*rand());
     row.push([x+tilt*h*f+r*cos(a),y+f*h-r*(.11+.94*rand()),z+r*sin(a)])
    }
    for(let i=0;i<12;i++)face(tip,row[i],row[(i+1)%12],null,0x233334,.68+rand()*.62)
   }
   kind=old
  }
  // A distant saddle, then the two walls of the cut. The ridge follows the
  // inside of the 82 m sky dome; the left portal stands free of the far slope.
  function bluff(points,n,toPoint,remote=false){
   kind=remote?DEPTH:ROCK;
   let last;
   const slices=[[-27,4],[-16,3],[-9,2.3],[-8,1.53],[-4.5,1.1],[-4,.62],[-1.1,.38],[0,0],[-1.6,-2.3],[-8,-4.2]];
   for(let j=1;j<points.length;j++){
    const a=points[j-1],b=points[j],count=Math.ceil((b[0]-a[0])*n);
    for(let i=last?1:0;i<=count;i++){
     const [x,y,z]=mix(a,b,i/count),ridge=.72*wiggle()+.33*sin(x*1.58)+.22*sin(x*5.6);
     const row=slices.map(([v,u],k)=>toPoint(x+.34*wiggle()-.16*v,y+v+ridge+.29*wiggle(),z+u+.68*wiggle()+.8*sin(x*1.35+k*.26)));
     if(last)for(let k=1;k<row.length;k++){
      const tint=remote?0x53657a:0x464e56;
      face(row[k-1],row[k],last[k],null,tint,.71+rand()*.46);
      face(last[k],last[k-1],row[k-1],null,tint,.76+rand()*.41)
     }
     last=row
    }
   }
  }
  bluff([[-22,-2,-9],[-13,4,-10],[-9,3,-11],[-5,5,-10],[-3.6,3.6,-11],[1,.3,-11.5],[3,1.6,-11.2],[4.7,1.64,-11],[9,1,-11],[18,4.4,-11],[27,-1,-10]],2.6,axis,true);
  bluff([[-31,-18,9],[-29,-10,10],[-27,2,10],[-25,7,9],[-22,7,6.5],[-17,11,4.5],[-14.4,11,3],[-12.9,9,3]],2,(x,y,z)=>{
   const back=Math.max(0,x*D+z*C+3.8)*smooth(-x,20,24);
   return [x-back*D,y,z-back*C]
  });
  bluff([[5.7,-10,-7.8],[6.3,-4,-7],[7,6.4,-6.3],[8.1,8.4,-6],[12,8.5,-5.7],[14,12,-6],[15,11,-6],[19,7.3,-6],[21,9.2,-6],[28,3.3,-6],[36,-20,-6]],2.1,axis);
  // Tilted buttresses and split talus below the cut.
  for(let i=0;i<67;i++){
   const x=-13.8-rand()*15,y=Math.max(-16,7+.53*(x+14)-22*rand());
   crag(x,y,3+5*rand()+.26*Math.max(0,-x-17),.51+2.7*rand(),2+6*rand(),.78+2.1*rand(),i%2?0x485157:0x343b41,-.384)
  }
  for(let i=0;i<69;i++){
   const x=13.02+rand()*16,y=4.4-19*rand();
   crag(...axis(x,y,-3.8+3.87*rand()),.74+2.75*rand(),1.1+4.1*rand(),1.1+rand()*2.3,0x434c51,.282)
  }
  for(let i=0;i<58;i++){
   const left=i<29,t=rand(),x=left?-11.12-6*t:11.84+9*t;
   const y=-4+4*t-11*rand();
   const p=left?[x,y,1.26+rand()*5]:axis(x,y,-1.31+rand()*1.34);
   crag(...p,.46+1.6*rand(),.47+2.6*rand(),.64+rand(),0x57616a,left?-.33:.26)
  }
  for(let i=0;i<18;i++){
   const x=-13.86-7.6*rand(),y=6.56+1.36*rand();
   fir(x,y,2+3.73*rand(),2.47+4.88*rand())
  }
  for(let i=0;i<15;i++){
   const x=14.53+rand()*11,y=7.01-.53*(x-14.53);
   fir(...axis(x,y,-3+3.83*rand()),3.5+4.79*rand())
  }
  // The right bank is cleaved lengthwise. Thick translucent-blue cores,
  // thinner whitening flutes and undercuts leave air between the fingers.
  for(let i=0;i<16;i++){
   const x=7.93+.345*i,z=-3.86+sin(i*.83)*.57;
   crag(...axis(x,2.97,z-2.51),1.13,5.32,1.61,0x38434d);
   const y=8.14+.79*sin(x*2.08)+.47*wiggle();
   const lip=axis(x,y,z+.41);
   const h=5.07+1.87*cos(2.34*x)+3.88*wiggle()+.33*(i%4);
   horn(...lip,.41+rand()*.38,h+1.49,5.08+rand()*3.92,0x396881,9);
   drift(...add(lip,[0,-.05,-.22]),1.17,.62+rand()*.43,1.21,.37,.86,.39);
   for(let j=0;j<5;j++){
    const thin=j>1;
    const head=axis(x+.71*wiggle(),y-.24*rand(),z+.85+.46*rand());
    const length=thin?.57+rand()*8.14:h+rand()*2.67;
    horn(...head,thin?.042+.12*rand():.19+.23*rand(),length,1.4+4.2*rand(),thin?0xb5d8e3:blue,thin?5:7)
   }
  }
  for(let i=0;i<18;i++){
   const p=axis(7.37+rand()*5.5,-9.62-5.7*rand(),-3.46+rand());
   crag(...p,.68+rand(),1.3+3*rand(),.95,0x7394a4);
   drift(...p,1.21,2.3,1.7,.36,3,.73)
  }
  // Recesses at the avalanche's edge are packed with angular dark shards.
  // The ledges climb away from the arch, leaving the sightline to its bore.
  for(let j=0;j<71;j++){
   const f=rand(),x=-13.74-6.4*f,z=3.14+rand()*2.57;
   const y=-4+13.65*rand()-.85*f,size=.28+rand()*.88;
   crag(x,y,z,size,size*(.82+1.64*rand()),size*.94,j%3?0x464744:0x333d45,-.38,5);
   if(j%3===0)drift(x-.27*size,y+size*.81,z,size*.67,.28,size*.72,0,.43,0,0,8)
  }
  for(let j=0;j<30;j++){
   const x=7.96+rand()*4.19,z=-2.45+wiggle()*.91;
   const head=axis(x,7.98+.79*sin(x*2.08),z);
   horn(...head,.033+rand()*.078,.49+rand()*5.3,1.3+2*rand(),0xc7dfe1,5)
  }
  // Outcropping strata break up the long faces at the forest line.
  const strataSeed=state;
  for(let j=0;j<106;j++){
   const t=rand(),x=-14.67-9.75*t,y=9.19-19.8*rand()-3.87*t;
   const z=6.02+2.43*t+rand()*1.72,size=.19+rand()**2*1.37;
   crag(x,y,z,size*1.38,size*(.71+rand()),size*.93,j%4?0x434f58:0x383e42,-.65,5);
   if(j%7===0)drift(x-.52*size,y+.83*size,z,size,.31*size,.68*size,.19,.53,.44,0,8)
  }
  // A scalloped, fissured rim keeps the smaller flutes tied to the rock.
  for(let i=0;i<18;i++){
   const x=7.83+i*.297,z=-2.46+.21*sin(i*1.3),y=7.93+.79*sin(x*2.08);
   drift(...axis(x,y,z),.64,.37,.71,.13,.269,.29,0,8);
   horn(...axis(x,y,z+.32),.075+.129*rand(),.5+rand()*2.83,1.73+rand()*3.62,0x73a5b0,5)
  }
  state=strataSeed;
  flush(root,'Rock walls / fluted ice');

  // The bore has a recessed crown, chamfered voussoirs and a darker inner
  // lining. The second car and the snow shed are held on the level bench.
  kind=STONE;
  const portal=-12.25;
  box(-15.5,deck-.2,0,8.55,.68,8.75,stone);
  box(-15,deck-11,0,8.58,21.1,7.73,0x4a4a45);
  box(-14.57,deck+2.8,0,.72,5.74,6.84,0x111921,.18);
  const arch=(a,x,r)=>[portal+x,deck+2.62+sin(a)*r,cos(a)*r];
  for(let j=0;j<19;j++){
   const a=j*pi/19,b=(j+1)*pi/19;
   const vault=(x,r,p,s,h)=>face(arch(a,x,r),arch(b,x,r),arch(b,p,s),arch(a,p,s),h);
   vault(-2,2.75,.36,2.75,0x252b2d);
   vault(.14,2.714,.359,2.735,0x1b1f21);
   vault(.19,3.49,-1.89,3.49,0x4b5151);
   face(arch(a,.092,3.42),arch(b,.092,3.42),[portal+.092,deck+6.48,cos(b)*3.42],
     [portal+.092,deck+6.48,cos(a)*3.42],0x5a5e5d);
   for(const off of [0,.33]){
    const inner=2.74+off;
    const z=off===0?.36:.23;
    const c=j===9?0x968f7c:[0x716e65,0x858073,0x5e6564][(j+ +(off>0))%3];
    face(arch(a+.005,z,inner),arch(b-.005,z,inner),arch(b-.005,z,inner+.31),arch(a+.005,z,inner+.31),c);
    vault(.18,inner+.31,z,inner+.31,0x454b4b);
    vault(.177,inner,z,inner,0x262c2d)
   }
   vault(.18,2.73,.18,3.51,0x303537)
  }
  for(const s of signs){
   box(portal-.88,deck+1.25,s*3.27,2.19,2.78,1.11,stone);
   for(let j=0;j<6;j++)box(portal+.24,deck+.2+.436*j,3.13*s,.21,.418,.79,j%2?0x626566:0x777367);
   box(portal-.53,deck+2.62,3.27*s,2.21,.23,1.38,steel);
   box(portal-.55,deck+3.74,3.89*s,1.87,7.68,.95,0x555b5c);
   box(portal-.42,deck+7.37,3.89*s,2.55,.42,1.39,stone);
   box(portal-.64,deck+5.17,3.15*s,1.32,4.43,.68,stone)
  }
  box(portal-.92,deck+6.73,0,2.26,1.39,8.37,stone);
  box(portal-.89,deck+7.41,0,2.67,.34,8.57,0x8d9186);
  box(portal+.26,deck+6.66,0,.19,.97,2.44,0x313631);
  // Enamel tunnel plate IV, with a sunken brass rim.
  for(const h of [6.24,7.08])box(portal+.379,deck+h,0,.047,.048,2.362,steel);
  for(const z of signs){
   box(portal+.379,deck+6.66,z*1.143,.047,.83,.048,steel);
   bar([portal+.383,deck+6.91,-.31+z*.311],[portal+.383,deck+6.375,-.31],.076,cream)
  }
  box(portal+.379,deck+6.66,.46,.053,.54,.091,cream);
  for(let i=0;i<19;i++){
   const z=-4+rand()*8.2;
   crag(portal-1.77,deck+7.42,z,.58+1.09*rand(),.51+1.42*rand(),1.11,0x41484a);
   drift(portal-.63,deck+7.55,z,.94,.38+.37*rand(),.69+rand(),.45,.83,.59);
   horn(portal+.49,deck+7.44,z,.083+.124*rand(),.31+1.1*rand(),.7+rand())
  }
  for(let i=0;i<15;i++){
   const a=pi*rand(),p=arch(a,.41,2.85);
   horn(...p,.071+rand()*.116,.24+rand()*.73,rand()*1.08)
  }
  // Rear vestibule: the buckled bellows still touch the coach.
  kind=0;
  box(-11.96,deck+2.37,0,5.71,2.89,3.11,0x3d5551);
  box(-11.96,deck+3.93,0,5.8,.27,3.2,plate);
  box(-11.91,deck+1.84,1.574,5.67,.158,.062,cream);
  for(let j=0;j<3;j++){
   box(-9.92-j*1.39,deck+2.75,1.56,1.1,1.15,.09,coal);
   box(-9.92-j*1.39,deck+2.75,1.614,.92,.98,.025,0x253237)
  }
  for(let j=0;j<6;j++)box(-9.14+j*.133,deck+2.17,0,.118,2.47,1.58,j%2?coal:plate);
  box(-10.21,deck+.58,0,2.68,.76,2.58,coal);
  for(const s of signs)box(-10.31,deck+.067,s*.833,3.75,.135,.126,steel);
  drift(-10.84,deck+4.07,.35,1.81,.37,1.45,.68,1.55,.63);
  // Truncated stone piers; steel saddles and loose, partly exposed rebars.
  for(const [x,s] of [[pivot-.55,1],[13.32,-1]]){
   kind=STONE;
   box(x,-7.21,0,3.49,18.18,4.49,0x62615e);
   box(x,1.71,0,4.29,.79,5.09,stone);
   box(x,.91,0,3.86,.49,4.78,0x55534f);
   for(let j=0;j<9;j++)box(x,.39-j*1.41,2.264,3.49,.091,.045,0x353f42);
   for(const k of signs){
    box(x,1.77,k*2.48,4.31,.156,.19,steel);
    box(x,2.19,k*1.19,1.43,.37,.74,plate);
    bar([x-.19*s,2.39,k*1.19],[x+.43*s,2.39,k*1.19],.251,coal,9,.251,true)
   }
   for(let j=0;j<21;j++){
    const z=4.63*wiggle();
    const p=[x+s*(1.98+.22*wiggle()),1.8+wiggle()*.37,z];
    if(j%2)crag(...p,.23+rand()*.33,.17+rand()*.29,.29,stone);
    else line([p,add(p,[s*.43,-.18,.08]),add(p,[s*.67,-.81-rand(),.17])],.037,rust)
   }
   for(let j=0;j<13;j++)horn(x+3.82*wiggle(),2.01,2.6,.07+.13*rand(),.26+.98*rand(),1.32*rand())
  }
  kind=0;
  // The opposite rail ends curl out into space. Chipped concrete exposes
  // the individual ties, bolt plates, fishplates and twin I girders.
  function span(start,end){
   const x=(start+end)/2,l=end-start;
   for(const s of signs){
    const z=1.31*s;
    box(x,-.871,z,l,.787,.124,0x65372b);
    for(const y of [-1.28,-.49])box(x,y,z,l,.092,.41,plate);
    for(let j=start;j<end;j+=.91){
     box(j,-.871,z,.114,.786,.33,0x373e41);
     if(j+.91<=end)bar([j,-1.25,z],[j+.91,-.496,z],.051,steel)
    }
    box(x,-.136,s*.846,l,.146,.104,plate);
    box(x,-.036,s*.846,l,.078,.138,steel)
   }
   for(let j=start+.089;j<end;j+=.562){
    box(j,-.331,0,.202,.227,3.43,Math.floor(2*j)%2?0x514236:0x3a312a);
    if(j+.73<end)bar([j,-.77,1.31],[j+.71,-.77,-1.31],.069,plate);
    for(const s of signs)box(j,-.187,s*.846,.25,.063,.38,coal)
   }
  }
  // Broken east abutment beyond the cab.
  for(const s of signs){
   box(13.4,deck-.49,s*1.27,5.47,.84,.372,0x664238);
   box(13.4,deck-.922,s*1.27,5.49,.115,.48,plate);
   box(13.4,deck-.091,s*.846,5.71,.19,.152,steel);
   line([[10.62,deck-.091,.846*s],[9.86,deck-.14,.87*s],[9.29,deck-.62,.93*s],[9.04,deck-1.36,1.21*s],[8.86,deck-2.12+s*.51,1.29*s]],.096,steel)
  }
  for(let j=0;j<11;j++)box(10.78+j*.54,deck-.241,0,.19,.21,3.51,0x46392e);
  box(13.4,deck-.31,1.62,5.47,.18,.23,0x4f4943);
  for(let j=0;j<15;j++){
   const x=10.96+rand()*5;
   drift(x,deck-.12,1.94*wiggle(),.64+rand(),.34+.62*rand(),1.21,-.87,1.23,.51);
   horn(x,deck-.22,1.67,.075+.19*rand(),.28+rand(),1.3+rand())
  }
  // A snapped supply mast with porcelain insulators and a fallen messenger.
  const foot=[12.42,deck-.31,1.64],top=[11.21,deck+5.87,1.22];
  for(const f of [-.14,.14])bar(add(foot,[f,0,0]),add(top,[f,0,0]),.102,plate);
  for(let i=0;i<12;i++){
   const a=mix(foot,top,i/12),b=mix(foot,top,(i+1)/12);
   bar(add(a,[-.136,0,0]),add(b,[.136,0,0]),.049,steel)
  }
  const tip=add(top,[0,-.64,-2.33]);
  bar(add(top,[0,-.36,.32]),tip,.079,plate);
  bar(add(top,[.28,-1.8,.11]),mix(top,tip,.72),.062,steel);
  for(let j=0;j<6;j++){
   const p=add(tip,[0,-.11*j,0]);bar(p,add(p,[0,-.071,0]),.178,0x798879,6)
  }
  const stay=[15.1,8.6,-1.02];
  cable(add(tip,[0,-.63,0]),stay,.64,.032,coal);
  // The far stay is still bolted to the torn roof of the snowshed.
  const brace=[16.32,deck-.31,1.39];
  for(const s of signs){
   const bolt=add(stay,[.15*s,.045,0]);
   bar(add(brace,[.24*s,0,0]),bolt,.093,plate);
   bar(add(stay,[.13*s,-1.31,0]),add(stay,[0,.067,-.33]),.054,rust)
  }
  for(let i=0;i<8;i++){
   const p=mix(brace,stay,i/8),q=mix(brace,stay,(i+1)/8);
   bar(add(p,[-.182,0,0]),add(q,[.194,0,0]),.039,steel)
  }
  bar(add(stay,[-.41,0,0]),add(stay,[.62,0,0]),.089,rust);
  line([stay,[15.64,8.28,-.79],[15.71,7.96,-.67],[15.68,7.15,-.69]],.035,coal);
  line([tip,add(tip,[-.11,-1.31,.22]),[10.37,5.63,-.54],[10.38,4.71,-.36]],.032,coal);
  cable([11.67,2.84,1.56],[8.87,1.12,1.29],1.43,.042,coal);
  // Service ladder draped down the upstream pier, with bent lower rungs.
  function rung(f,s){
   const t=smooth(f,5.3,9.7);
   return [12.55+s*.294-.61*t,2.9-f,2.477+.47*t]
  }
  for(const s of signs){
   line([rung(0,s),rung(5.3,s),rung(7.56,s),rung(8.98+.24*s,s)],.057,rust);
   bar(rung(0,s),[12.55+.294*s,deck-.33,1.54],.059,plate)
  }
  for(let j=0;j<24;j++){
   const f=.13+.369*j;
   bar(rung(f,-1),rung(f+(j>18?.13*sin(j):0),1),.044,steel);
   if(j%5===1)for(const s of signs)bar(rung(f,s),add(rung(f,s),[0,0,-.41]),.041,plate)
  }
  const apronSeed=state;
  for(let j=0;j<36;j++){
   const x=10.93+rand()*4.75;
   horn(x,deck-.225,1.72,.032+.055*rand(),.16+rand()*.37,.59+rand()*1.25,0xb2d3dc,5)
  }
  for(let j=0;j<12;j++){
   const z=4.8*wiggle();
   horn(11.26,2.071,z,.04+.083*rand(),.18+rand()*.61,.31+rand()*1.7,blue,5)
  }
  state=apronSeed;
  // Snow pushed down into the cut and piled against the portal.
  for(let j=0;j<18;j++){
   const x=-13.05+4.1*rand(),z=1.87+rand()*.63,y=deck-.42+.61*rand();
   const b=.29+.83*rand();
   if(j%3===0)crag(x,y,z,1.17,b*.69,.88,0x565556);
   drift(x,y,z,.85+rand(),b,.77+rand()*.46,2.38,2.64,.48)
  }
  // Cantilevered stone sill catches the rubble before it overhangs the cut.
  box(-11.57,deck-.71,2.41,4.14,.74,1.68,0x4f4d46);
  for(let j=0;j<29;j++){
   const x=-12.87+3.97*rand(),z=2.69+.53*rand(),s=.12+.62*rand();
   crag(x,deck-.64+.31*rand(),z,s,s*(.79+rand()),s*.76,0x504b45,-.21,5)
  }
  // Snow-capped railway sleepers and an exposed brace under the fracture.
  for(let i=0;i<8;i++){
   const p=[-12.68+.48*i,deck-.56,3.01];
   bar(p,add(p,[.021,0,.58]),.108,0x433c36,4,.092,true);
   horn(...add(p,[0,.047,.52]),.079,.18+.42*rand(),.92*rand())
  }
  flush(root,'Tunnel / east abutment',true);

  // Everything from here to the pilot shares the broken span's coordinate
  // system. The flanges roll either side of the actual 1.69 m gauge rails.
  kind=0;
  span(-.29,7.61);rolling=true;
  for(const s of signs){
   const z=.846*s;
   line([[7.59,-.086,z],[8.27,-.24,z],[8.86,-.81,z+.36*s],[9.3,-1.65,z+.564*s],[9.41,-2.61+.41*s,z+.54*s]],.099,steel);
   const a=[7.46,-1.19,s*1.36];
   line([a,add(a,[.76,-.35,.12]),add(a,[1.29,-1.32,.17]),add(a,[1.16,-1.74,.24])],.109,rust);
   cable([4.96,-1.25,s*1.29],[8.44,-.42,z],2.32+s*.49,.039,coal);
   for(let j=0;j<4;j++){
    const p=add(a,[wiggle()*.38,.86*rand(),.29*wiggle()]);
    line([p,add(p,[.63,-.05,.03]),add(p,[.92,-rand(),wiggle()*.37])],.045,plate)
   }
  }
  for(let j=0;j<18;j++)horn(.36+rand()*7,-1.21,1.49,.051+.11*rand(),.13+.67*rand(),.67*rand());
  box(6.52,1.059,0,12.77,.24,2.69,coal);
  for(const s of signs){
   box(6.51,1.17,s*1.441,12.81,.138,.181,plate);
   box(6.56,.86,s*1.18,12.01,.19,.15,0x343738);
   bar([2.82,.66,s],[9.2,.66,s],.081,0x77533f,6);
   for(let j=0;j<3;j++)box(4.38+1.49*j,.636,s*.688,1.37,.66,1.19,0x2e3535)
  }
  for(let j=0;j<12;j++)box(3.87+.093*j,.669,1.301,.036,.43,.04,steel);
  for(const x of [5.14,6.598,7.903])box(x,.636,1.344,.093,.683,.079,0x756657);
  bar([7.96,.52,1.217],[9.37,.52,1.217],.217,plate,10,.217,true);
  for(const x of [8.22,9.08])bar([x,.52,1.217],[x+.078,.52,1.217],.237,steel,10);
  for(const origin of [1.94,10.984]){
   box(origin,.79,0,3.15,.219,2.112,coal);
   for(const s of signs){
    const z=s*1.16;
    box(origin,.663,z,2.99,.187,.139,plate);
    box(origin,.33,z,1.694,.125,.104,plate);
    for(const dir of signs){
     const x=origin+dir*.83,y=.439;
     function disk(a,b,r,h,n=14){bar([x,y,s*a],[x,y,s*b],r,h,n,r,true)}
     disk(.686,.762,.49,coal);disk(.762,.952,.438,steel);disk(.946,.974,.38,0x292c2b);
     disk(.975,1.14,.209,0x504339,10);disk(1.14,1.303,.149,0x262928,10);disk(1.29,1.34,.091,steel,8);
     box(x,.459,z,.39,.36,.159,0x544e47);
     bar([x,y,z],[x+dir*.42,.67,z],.068,0x897665);
     if(s>0){
      for(let j=0;j<5;j++)bar([x-dir*.52,.384+j*.081,z],[x-dir*.52,.438+j*.081,z],.16,j%2?plate:0x66625d,8);
      for(const a of signs)bar([x+.142*a,.591,z],[x+.142*a,.591,1.274],.034,steel,6,.034,true)
     }
    }
   }
  }
  // Rolled shoulders and a raked, three-facet cab. A continuous ivory flash
  // drops into a V at the pilot. The side glass sits behind the painted posts.
  const red=0xb03b25,black=0x232528;
  const bow=y=>13.16-.269*Math.max(0,y-2.43)-.16*Math.max(0,1.58-y);
  function belt(y,r,drop=0){
   const a=bow(y);
   return [[.07,y,-r+.19],[.23,y,-r],[a-.8,y,-r],[a-.51,y,-r+.048],[a-.28,y,-r+.215],[a-.079,y-drop*.36,-r+.5],[a,y-drop,0],
    [a-.079,y-drop*.36,r-.5],[a-.28,y,r-.215],[a-.51,y,r-.048],[a-.8,y,r],[.23,y,r],[.07,y,r-.19]]
  }
  kind=BODY;
  const bands=[[1.17,1.413,0,coal],[1.264,1.52,0,0x632e23],[1.35,1.552,0,red],[1.399,1.552,0,cream],
   [1.941,1.55,.397,oxide],[2.141,1.56,.397,cream],[2.176,1.564,.397,0x9b713d],
   [2.347,1.56,0,red],[2.443,1.59,0,cream],[2.498,1.56,0,0x542b22]];
  let row=belt(...bands[0]);seal(row,coal);
  for(let j=1;j<bands.length;j++){
   const other=belt(...bands[j]);join(row,other,bands[j][3]);row=other
  }
  const roof=[[3.651,1.515,red],[3.76,1.544,red],[3.82,1.57,cream],[3.889,1.585,0x453933],
    [3.961,1.54,plate],[4.063,1.382,0x636663],[4.149,1.127,steel],[4.242,.74,steel]];
  row=belt(...roof[0].slice(0,2));
  for(let j=1;j<roof.length;j++){
   const [a,r,h]=roof[j],other=belt(a,r);
   join(row,other,h);row=other
  }
  box(6.32,4.215,0,12.313,.056,1.478,0x555956);
  for(let j=1;j<row.length-1;j++)face(row[j],row[j+1],[6.38,4.26,0],null,plate);
  box(.221,3.06,0,.256,1.23,2.91,plate);
  box(6.23,3.639,0,12.33,.119,2.89,0x262322);
  for(const s of signs){
   const z=s*1.51;
   box(5.77,3.031,s*1.254,11.22,1.18,.12,coal);
   box(6.12,2.518,z,11.93,.088,.13,red);
   box(.39,3.04,z,.48,1.24,.125,red);
   box(8.675,3.05,z,.26,1.22,.124,red);
   for(let j=0;j<6;j++){
    const x=1.24+j*1.347;
    box(x,3.089,s*1.474,1.291,1.117,.087,black);
    const lit=j===1||j===4;
    kind=lit?LAMP:PANE;
    box(x,3.094,s*1.53,1.126,.963,.038,lit?0x9d6a3a:0x1b282c,lit?.62:1);
    kind=BODY;
    box(x+.673,3.085,z,.149,1.21,.157,oxide);
    box(x,3.326,s*1.558,1.166,.047,.034,steel);
    box(x+.575,3.083,s*1.556,.046,1.048,.059,steel);
    box(x,2.556,s*1.574,1.254,.043,.084,0x766c56);
    if(lit){
     box(x+.099,3.033,s*1.552,.037,.896,.026,0x47352c);
     for(const f of [-.47,.414]){
      const dark=0x544037;
      const off=x+f;
      // Empty cars. A few pleats of the old blackout curtains are still visible.
      face([off,2.629,s*1.552],[off+.166,2.629,s*1.552],[off+.104,3.301,s*1.552],[off-.026,3.301,s*1.552],dark);
      box(off+.062,3.232,s*1.565,.019,.141,.014,0xb59764)
     }
     box(x-.136,3.485,s*1.555,.523,.037,.022,cream)
    }else if(s>0&&j===3){
     // Radiating cracks terminate at the sash.
     for(const pts of [
      [[-.46,3.28],[-.14,3.11],[.017,3.136],[.125,3.033],[.266,3.122],[.36,3.091],[.57,3.182]],
      [[-.17,2.62],[.015,2.88],[.14,2.927],[.125,3.033],[.12,3.176],[.01,3.32]],
      [[.128,3.041],[.309,2.992],[.446,2.802]],
      [[-.14,3.11],[-.33,3.001],[-.4,2.827]],
      [[.12,3.176],[.23,3.242],[.31,3.225]]
     ])line(pts.map(([u,v])=>[x+u,v,1.56]),.009,0x95a8ae)
    }
    if(s<0)continue;
    box(x,1.681,1.566,1.143,.438,.019,0x7c3024);
    for(let i=0;i<4;i++)box(x,1.536+.098*i,1.593,1.053,.032,.042,0x542522);
    for(let i=0;i<3;i++)box(x+.55,1.44+.219*i,1.608,.038,.038,.029,0xaa8974)
   }
   // Recessed service door, steps, handrails and the driver's quarterlight.
   box(9.37,2.493,z,1.138,2.483,.163,0x372f2d);
   box(9.37,2.493,s*1.603,1.023,2.37,.044,oxide);
   box(9.37,2.064,s*1.634,1.022,.22,.046,cream);
   box(9.37,3.055,s*1.64,.751,1.036,.053,black);
   kind=PANE;box(9.37,3.055,s*1.68,.63,.926,.029,0x243338);
   kind=BODY;box(9.68,2.33,s*1.67,.227,.055,.059,steel);
   for(const x of [8.741,9.997]){
    line([[x,1.217,s*1.534],[x,1.217,s*1.713],[x,2.776,s*1.713],[x,2.786,z]],.035,cream,6)
   }
   for(let j=0;j<3;j++)box(9.383,1.21-.226*j,s*1.587,1.002,.068,.338,steel);
   box(10.255,3.065,z,.559,1.289,.097,red);
   box(11.26,3.075,s*1.478,1.493,1.183,.131,black);
   kind=PANE;box(11.173,3.087,s*1.55,1.285,1.031,.043,0x142428);
   kind=BODY;
   box(11.531,3.068,s*1.582,.064,1.077,.037,steel);
   box(11.246,2.54,s*1.599,1.504,.063,.113,cream);
   box(11.393,1.694,s*1.564,1.097,.362,.039,black);
   for(let j=0;j<9;j++)box(10.964+j*.107,1.694,s*1.598,.057,.34,.055,steel)
  }
  // Unit number 41 on the motor cover, narrow pipe seams and rivet lines.
  box(10.459,1.731,1.581,.73,.36,.046,0x291c18);
  for(const s of signs)box(10.459,1.731+s*.163,1.611,.729,.019,.02,0xbc9864);
  for(const x of [10.37,10.611])box(x,1.725,1.619,.049,.249,.018,cream);
  box(10.312,1.715,1.621,.197,.041,.022,cream);
  box(10.231,1.788,1.621,.039,.16,.022,cream);
  for(const x of [.497,8.57,10.078,11.968]){
   box(x,1.799,1.57,.023,1.083,.016,0x795341);
   for(let j=0;j<9;j++)box(x+.074,1.376+.117*j,1.583,.024,.027,.026,0x947868)
  }
  const windshield=(y,z,x=0)=>[bow(y)+x-.083*abs(z),y,z];
  const cab=(y,r)=>belt(y,r);
  const lo=cab(2.495,1.555),hi=cab(3.66,1.513);
  kind=BODY;
  for(let j=2;j<=9;j++)face(lo[j],lo[j+1],hi[j+1],hi[j],j===5||j===6?black:red);
  for(const s of signs){
   face([11.76,2.485,s*1.557],[12.39,2.485,s*1.557],[11.99,3.665,s*1.517],[11.76,3.665,s*1.517],red);
   const window=[windshield(2.595,s*.076,.035),windshield(2.595,s*1.029,.035),windshield(3.571,s*.99,.035),windshield(3.571,s*.076,.035)];
   kind=PANE;face(...window,0x192731);
   kind=BODY;
   line([...window,window[0]],.039,0x9e9c88,5);
   line([windshield(2.53,s*.84,.081),windshield(3.142,s*.38,.082)],.032,coal,5);
   line([windshield(2.854,s*.19,.081),windshield(3.386,s*.61,.081)],.044,coal,5);
   line([windshield(3.618,s*.04,.124),windshield(3.618,s*1.138,.124)],.089,plate);
   const lamp=(x,y,z,r)=>{
    kind=0;
    for(const [a,b,w,h] of [[-.19,.073,1.41,coal],[.073,.139,1.22,steel],[.139,.173,1.05,black],[.173,.201,.884,0xffc579]]){
     if(h===0xffc579)kind=LAMP;
     bar([x+a,y,z],[x+b,y,z],w*r,h,16,w*r,true)
    }
    kind=BODY
   };
   lamp(13.113,2.122,s*.911,.172);
   line([[13.108,2.361,s*.675],[13.273,2.361,s*.681],[13.259,2.361,s*1.096],[13.072,2.361,s*1.102]],.032,cream,5);
   for(let j=0;j<3;j++)bar([13.338,2.016+j*.098,s*.763],[13.329,2.016+j*.098,s*1.058],.017,coal);
   if(s>0)lamp(12.873,3.879,0,.228);
   bar([13.197,2.442,s*.018],[13.183,2.298,s*.191],.041,cream);
   bar([13.183,2.298,s*.191],[13.19,2.298,0],.041,cream);
   box(13.093,1.403,s*.819,.314,.103,.42,black);
   line([[13.3,1.12,s*.48],[13.64,.741,s*.47],[13.677,.47,s*.421],[13.62,.34,s*.27]],.047,coal,6);
   // Two bent wings of the snow plough leave the knuckle coupler exposed.
   const plough=[[13.26,1.068,s*.273],[12.813,1.08,s*1.546],[13.151,.329,s*1.537],[13.67,.17,s*.08]];
   face(...plough,0x522c21);line(plough,.075,plate);
   bar(plough[2],plough[3],.083,steel);
   for(let j=1;j<5;j++){
    const f=j/5;
    bar(mix(plough[0],plough[1],f),mix(plough[3],plough[2],f),.048,0x7c4f34)
   }
   bar([12.456,1.119,s*1.328],[13.096,.47,s*1.292],.12,coal);
   line([[12.344,3.24,s*1.36],[12.103,3.34,s*1.84],[11.917,3.379,s*1.87]],.047,steel);
   box(11.917,3.198,s*1.892,.154,.419,.087,plate)
  }
  kind=0;
  bar(windshield(2.48,0,.071),windshield(3.67,0,.071),.076,red);
  box(13.17,1.054,0,1.041,.255,.422,coal);
  box(13.676,1.06,.071,.334,.321,.433,plate);
  box(13.826,1.077,.212,.19,.243,.194,0x635443);
  // Slatted radiator housings and the crumpled end of the roof collector.
  for(const x of [3.77,7.11]){
   box(x,4.285,0,2.31,.331,1.862,plate);
   for(let j=0;j<9;j++)box(x-.98+j*.24,4.389,0,.081,.208,1.917,steel);
   drift(x,4.494,.14,1.32,.193,1.14,.33,.66,.37)
  }
  for(const s of signs){
   const z=s*.594;
   for(const x of [9.044,10.918]){
    bar([x,4.213,z],[x,4.639,z],.07,plate);
    for(let i=0;i<4;i++)bar([x,4.22+i*.089,z],[x,4.26+i*.089,z],.139,0x6d7767,7)
   }
   bar([8.92,4.584,z],[11.078,4.609,z],.073,plate);
   line([[10.743,4.595,z],[8.842,5.353,z],[10.433,5.317,z]],.084,0x824532);
   bar([8.911,4.579,z],[10.412,5.292,z],.042,plate)
  }
  bar([10.47,5.16,-1.367],[10.45,5.48,1.512],.069,coal);
  cable([7.942,4.43,.872],[9.486,4.662,.591],.227,.052,coal);
  for(let j=0;j<17;j++){
   const x=.54+rand()*11.85;
   drift(x,3.94,1.253,.37+rand()*.68,.14+.19*rand(),.43,.22,.48,.25);
   horn(x,3.907,1.57,.038+.069*rand(),.054+.43*rand(),.14+.62*rand(),0xabc7cf,5)
  }
  for(let j=0;j<9;j++)horn(12.94,3.754,-.94+.235*j,.043+.042*rand(),.08+.16*rand(),.18+.43*rand(),blue,5);
  // Two continuous snowfields. One banks up behind the front truck, the
  // other flows over the roof gutter and slumps onto the same bank. The toes
  // extend along the car and the lower edges stay attached to the metal.
  function snowfield(upper){
   kind=SNOW;
   const ring=26,N=48;
   function point(i,j,winter){
    const t=i/N,a=tau*j/ring,side=sin(a),up=cos(a);
    const wind=.54*sin(16.1*t+.33*side)+.26*sin(31.2*t+side)+.16*sin(48.1*t+4.1*side)+.04*cos(84*t)+.16*cos(53*t-3*a);
    const wave=wind+.17*sin(9*a+21.7*t);
    const tip=smooth(1-t,0,.16),neck=smooth(t,0,.13);
    const extent=Math.sqrt(tip*neck);
    const x=upper?lerp(-1.21,7.92+1.64*winter,t):lerp(-1.61,6.04+3.17*winter,t);
    const lean=t*side*(.41+.25*up)*extent;
    if(upper){
     const crest=.274+.17*wind+winter*(.25+.82*(1-t)+.29*wave);
     const z=.113+side*(1.54+.142*wave+.47*winter)*extent;
     const lip=smooth(side,.57,.99)*(.23+.08*wind+winter*(.35+(1.-t)*1.16+.43*wind));
     const y=4.19+extent*(up*(crest+.146)+.37*crest-lip);
     return [x+lean,y,z]
    }
    const rise=1.16+2.76*winter;
    const sideFill=1.31+.97*(1-t)+.19*wave;
    const h=extent*(.16+rise*(1.09-.76*t)+(.28+.18*winter)*wave)*(1+.135*sin(5.71*t+2.35));
    const y=.01+h*(.39+.63*up);
    const z=1.11+side*extent*(.93+.22*wave+.49*winter)+.22*(1-t)*extent;
    return [x+lean+extent*.15*sideFill,y,z]
   }
   let last;
   for(let i=0;i<=N;i++){
    const row=[];
    for(let j=0;j<ring;j++){
     const p=point(i,j,0),b=point(i,j,1),q=j*tau/ring;
     const along=cos(q),width=sin(q);
     p.axis=[.071+1.36*smooth(i/N,.88,1)-1.4*smooth(1-i/N,.9,1),along*(upper?1.6:.88)+.14*width,width];
     p.delta=[b[0]-p[0],b[1]-p[1],b[2]-p[2],0];
     row.push(p)
    }
    if(last)for(let j=0;j<ring;j++){
     const k=(j+1)%ring;
     if(i===1)face(last[j],row[j],row[k],null,snow);
     else if(i===N)face(last[j],row[j],last[k],null,snow);
     else face(last[j],row[j],row[k],last[k],snow)
    }
    last=row
   }
   // Slivers of scree ride on the snow surface. Each chip travels with
   // its own contact point, including at intermediate game days.
   const snowSeed=state;
   for(let k=0;k<(upper?27:78);k++){
    const i=4+Math.floor(41*rand()),j=upper?1+k%5:3+k%5;
    const a=point(i,j,0),b=point(i,j,1),s=.021+.14*rand()**2;
    const start=load.length;
    crag(...a,s*1.41,s*.68,s*.75,k%3?0x6a6863:0x484949,-.39,4);
    for(let n=start;n<load.length;n+=4){
     load[n]=b[0]-a[0];load[n+1]=b[1]-a[1];load[n+2]=b[2]-a[2]
    }
   }
   state=snowSeed;
   kind=0
  }
  snowfield(false);snowfield(true);
  for(let j=0;j<11;j++){
   const x=1.89+4.08*rand();
   drift(x,.02,1.56,.53+rand()*.73,.19+.32*rand(),.46+.16*rand(),2.14,.62+rand(),.46,.18*rand(),9);
   horn(x,-.1,1.83,.084,.16+rand()*.43,rand()*.58,blue,5)
  }
  flush(hinge,'Sinking span / railcar');

  // Wind loosens powder at the ice lip and the fault below the viaduct.
  // The broad, backlit sheets are *behind* the train, the smaller falling
  // clumps start at the near ledges. All quads write colour only.
  function puffs(parent,halos){
   const vd=[],data=[],quad=[],idx=[];
   function puff(p,w,h,type){
    const i=vd.length/3,t=rand();
    for(const [u,v] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
     vd.push(...p);data.push(w,h,type,t);quad.push(u,v)
    }
    idx.push(i,i+1,i+2,i,i+2,i+3)
   }
   if(halos){
    puff([13.39,3.83,.41],1.71,1.49,3);
    puff([13.14,3.88,.12],5.8,1.06,4);
    for(const s of signs)puff([13.64,2.12,.28+s*.911],.79,.72,3)
   }else{
    for(let j=0;j<10;j++)puff(axis(9+wiggle()*11,-3.87+wiggle()*7,-5.57),6.7+3*rand(),1.32+rand()*2,0);
    for(let j=0;j<13;j++)puff(axis(7.74+rand()*3.1,7.72,-2.8),2.9+rand()*1.7,.83+rand(),1);
    for(let j=0;j<12;j++)puff([-6.28+rand()*7,-.68+wiggle()*2,2.68],3.53,1.44,1);
    for(let j=0;j<328;j++){
     const b=.011+.05*rand()**3;
     puff(j%2?axis(7.1+rand()*5,7.67,-2.89):[-8.64+7.57*rand(),.46+wiggle()*1.02,2.16],b,b*1.36,2)
    }
   }
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(vd,3));
   geo.setAttribute('uv',new T.Float32BufferAttribute(quad,2));
   geo.setAttribute('phase',new T.Float32BufferAttribute(data,4));geo.setIndex(idx);
   geo.computeBoundingSphere();geo.boundingSphere.radius+=14;
   const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,uniforms:uni,blending:halos?T.AdditiveBlending:T.NormalBlending,
    vertexShader:`
     uniform float gale,windClock,time;
     attribute vec4 phase;
     varying vec2 v;varying vec3 data;
     void main(){
      v=uv;
      vec4 q=modelMatrix*vec4(position,1.);
      float f=phase.w,k=phase.z;
      float t=fract(f+windClock*(.076+.049*f)*(k==0.?.62:k==2.?3.3:1.));
      float life=sin(3.14159*t);
      vec2 size=phase.xy;
      if(k==0.){
       q.x-=11.*t;q.y+=t*.68;
      }else if(k<3.){
       q.x-=t*(2.+3.7*f)+.36*sin(5.*t+6.28*f);
       q.y+=.49*sin(5.*t+f)-t*t*(k==2.?9.:4.4);
       size*=.29+1.22*t;
      }
      vec4 p=viewMatrix*q;
      if(k==4.){
       vec2 dir=normalize(modelViewMatrix[0].xy);
       float fwd=.5+.5*v.x;
       p.xy+=dir*size.x*fwd+vec2(-dir.y,dir.x)*size.y*v.y*(.17+.83*fwd);
      }else p.xy+=size*v;
      data=vec3(k,f,life);
      gl_Position=projectionMatrix*p;
     }`,
    fragmentShader:environmentCode+`
     uniform vec4 age;varying vec2 v;varying vec3 data;
     void main(){
      if(data.x>3.5){
       float fwd=.5+.5*v.x;
       float scatter=wn(v*vec2(2.14,1.1)+windClock*.32);
       float beam=exp(-4.8*v.y*v.y)*pow(1.-fwd,1.6)*(.52+.63*scatter);
       gl_FragColor=vec4(vec3(1.,.56,.22),beam*age.w*(.062+.48*night+.14*rain));
       return;
      }
      float r=dot(v,v);
      if(r>1.)discard;
      if(data.x>2.5){
       gl_FragColor=vec4(vec3(1.,.45,.125),(.32+.63*night)*(exp(-7.*r)*.31+.67*exp(-45.*r))*age.w);
      }else{
       float a=1.-smoothstep(.01,1.,r);
       if(data.x<1.5){
        vec2 p=v*vec2(2.74,1.82)+vec2(windClock*.31,9.*data.y);
        float fold=wn(p+1.51*wn(p*1.65))*.62+.38*wn(p*5.12);
        a*=smoothstep(.24,.75,fold)*(data.x<.5?.29:.14);
       }
       a*=data.z*(.41+.75*gale+.47*shelterFront.x)*(1.-.82*rain);
       gl_FragColor=vec4(ambientFog()*1.18,a);
      }
     }`
   });
   const m=new T.Mesh(geo,mat);m.name=halos?'Pilot lamps':'Spindrift';parent.add(m);
   m.renderOrder=halos?.32:.23;
   return m
  }
  powder=puffs(root,false);lights=puffs(hinge,true)
 }
 return {aim,fov}
})();
