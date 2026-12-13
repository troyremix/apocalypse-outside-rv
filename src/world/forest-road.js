// The greenhouse looks across a tree line at the quiet side of the road.
// One mesh for all branch fans. Wind bends the tips in world space.
function backRoad(pack,glowMap,stencil){
 const bank=group(far),equipment=group(bank),boughs=[],texs=[],gusts=[],lights=[],stations=[];
 let seed=3709,created=false;
 const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
 const dark=0x252b2e,steel=0x4c5a5e,stone=0x777970,paint=0x706351,oxide=0x67483b,white=0xbeb6a1;
 function fogLight(g,x,y,z,lit,scale=1.62,rad=.072){
  const bulb=basic(0xffc780),glow=new T.SpriteMaterial({map:glowMap,color:0xffae50,transparent:true,blending:T.AdditiveBlending,depthWrite:false});
  const o=new T.Sprite(glow);o.position.set(x,y,z-.035);o.scale.set(scale,scale,1);g.add(o);
  if(rad)ball(g,x,y,z,rad,rad,rad,bulb,8);
  lights.push([bulb,glow,lit]);return bulb
 }
 function needles(c,W,H){
  // Each bough fans out into irregular branchlets and needle clusters.
  c.scale(W/256,H/256);c.lineCap='round';
  function draw(x,y,a,d,w,v){
   const X=x+Math.cos(a)*d,Y=y+Math.sin(a)*d;
   c.strokeStyle='rgb('+v+','+(v*.79|0)+','+(v*.63|0)+')';c.lineWidth=w;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
   return [X,Y]
  }
  for(let n=-2;n<=2;n++){
   const angle=-Q+n*.272;
   let x=128,y=247;
   for(let i=0;i<20;i++){
    const frac=i/20;
    const a=angle+.315*Math.sin(frac*3.2)*Math.sign(n)+.21*(rand()-.5);
    const w=(1-.15*Math.abs(n));
    [x,y]=draw(x,y,a,11.86*w,5.6-4.9*frac,53);
    for(let dir of [-1,1]){
     const b=a+dir*(.56+rand()*.43);
     const r=(1.13-frac*.78)*(18+rand()*27);
     draw(x,y,b,r,1.9,71);
     for(let k=0;k<10;k++){
      const q=k*.093,off=rand()*1.5-.72;
      draw(x+Math.cos(b)*r*q,y+Math.sin(b)*r*q,b+off,(1.5-q)*rand()*8+5,1.87+rand(),91+Math.floor(rand()*160))
     }
    }
   }
  }
 }
 function fir(x,ground,z,H){
  const trunk=H*.0167;
  cyl(equipment,x,ground+H*.485,z,trunk,H,0x49423a,.017,8);
  const turns=14+Math.ceil(H*.98);
  for(let i=0;i<turns;i++){
   const t=i/turns;
   for(let j=0;j<6;j++){
    const a=j*1.0472+i*.721+rand()*.35,l=(1.-t*.86)*H*(.153+.139*rand()),w=l*(.39+.21*rand());
    const dx=Math.sin(a),dz=Math.cos(a),y=ground+(.166+.841*t+.036*rand())*H,hang=l*(.115+.326*rand()),twist=l*(rand()-.5)*.42;
    function point(p,r){
     const q=Math.sin(p*pi*.555)*hang;
     boughs.push(x+dx*l*p-dz*r*w,y-q+.26*p*t-.27*Math.abs(r)*l+r*twist,z+dz*l*p+dx*r*w);
     texs.push(.5+r*.5,p);gusts.push(p*(.32+.68*t))
    }
    for(let sign of [-1,1]){point(0,sign*.45);point(1,sign);point(1,0);point(0,sign*.45);point(1,0);point(0,0)}
   }
  }
 }
 function forestLine(){
  for(let i=0;i<29;i++){
   const x=-22+i*1.61+rand()*.85,z=12.85+rand()*6.27;
   if(x> -6.7&&x<.4&&z<16.95)continue;
   fir(x,-1.46,z,3.5+rand()*8.35)
  }
  const tex=canvasMap(512,512,needles);tex.colorSpace=T.NoColorSpace;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(boughs,3));g.setAttribute('uv',new T.Float32BufferAttribute(texs,2));g.setAttribute('bend',new T.Float32BufferAttribute(gusts,1));
  const m=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{...horizon,branches:{value:tex},time:tm,gale,rain:climate},
   vertexShader:`uniform float gale,time;attribute float bend;varying vec2 v;varying vec3 wp;
    void main(){v=uv;float g=sin(time*1.8+position.x*.57)+.43*sin(time*3.34+position.z*.96);wp=position;wp.x-=bend*gale*(.21+.127*g);wp.y+=bend*gale*.11*g;gl_Position=projectionMatrix*viewMatrix*vec4(wp,1.);}`,
   fragmentShader:skyParams+`uniform sampler2D branches;uniform float rain;varying vec2 v;varying vec3 wp;
    void main(){
     vec4 t=texture2D(branches,v);if(t.a<.48)discard;
     float d=length(cameraPosition-wp);float ice=smoothstep(.38,1.02,t.r*.61+.39*wn(wp.xz*7.))*(.39+.51*wn(wp.xz*1.7));
     vec3 c=mix(vec3(.014,.025,.02),vec3(.062,.081,.064),t.r);
     c=mix(c,vec3(.508,.542,.57),ice*(1.-rain)*(1.-cinder)*(1.-pall.z));
     float mist=(.11+.39*smoothstep(6.,22.,d))*(.78+.3*wn(wp.xz))+.16*(1.-smoothstep(.25,2.1,wp.y));
     c=mix(c,mix(vec3(.44,.49,.52),vec3(.096,.115,.132),rain),clamp(mist,0.,.91));
     c*=.79+.17*v.y;c=mix(c,c*vec3(.56,.38,.27),max(cinder,pall.z));gl_FragColor=vec4(noct(c)+arc*vec3(.165,.214,.24),1.);
    }`});
  const p=new T.Mesh(g,m);bank.add(p);
  boughs.length=texs.length=gusts.length=0
 }
 function layGround(){
  for(let i=0;i<51;i++){
   const x=i*.86-21.9,z=9.63+rand()*2.79;
   ball(equipment,x,-1.24+rand()*.12,z,1.41+rand()*.93,.41+rand()*.65,1.58+rand()*1.45,0x53504a,9)
  }
  for(let i=0;i<105;i++){
   let x=rand()*31-16.5,y=-.85,z=9.04+rand()*2.57;
   const h=.16+rand()*1.14;
   rod(equipment,[x,y-.31,z],[x+.22,y+h,z+.17],.019,paint,5);
   for(let j=0;j<3;j++)rod(equipment,[x+.11,y+h*.44,z+.097],[x+.12+rand()*.54-.17,y+h*(.55+.62*rand()),z+.156-rand()*.21],.011,0x4e463a,5)
  }
  for(let j=-8;j<=8;j++){
   const x=j*1.98;
   box(equipment,x,-.214,8.586,.133,.167,.046,j%3?0x926349:white);
   box(equipment,x,-.479,8.629,.044,.478,.044,oxide)
  }
  for(let p of [-.99,-.38,.48,1.04]){
   tube(equipment,[[0,4.24,9.42+p],[2.1,3.83,9.462+p],[4.4,3.881,9.48+p],[6,4.24,9.42+p]],.012,dark,16)
  }
  for(let s of [-1,1]){
   const x=-2.92+s*2.89;
   box(equipment,x,.188,9.36,.104,2.397,.114,steel);
   box(equipment,x,1.28,9.36,.272,.094,.279,steel);
   fogLight(bank,x,1.19,9.299,()=>.51+.28*skyNight(),1.315)
  }
  pack(equipment)
 }
 function relayHut(id){
  const root=group(bank,[-2.4,-3.59,-1.445][id],-.667,[13.62,14.47,12.99][id],[-.207,.174,.069][id]);
  stations.push(root);
  const house=group(root),roof=group(root),clad=[oxide,steel,0x5f594e][id];
  const lit=()=>here().restored||S.linked&(1<<id)?1:.015;
  const windows=group(root);
  box(house,0,.34,0,4.1,2.65,2.95,stone);
  box(house,0,1.378,0,4.058,2.317,2.82,clad);
  for(let k=-16;k<=16;k++)box(house,k*.12,1.49,-1.433,.036,2.04,.089,clad);
  box(house,1.277,1.14,-1.51,.901,2.01,.13,dark);
  box(house,1.275,1.12,-1.591,.742,1.92,.071,paint);box(house,1.577,1.09,-1.695,.118,.023,.096,white);
  for(let n=0;n<4;n++)box(house,1.26,.08-n*.129,-1.801-n*.187,1.25,.151,.35,stone);
  for(let i=0;i<3;i++){
   const x=i*.663-1.504;
   box(house,x,1.569,-1.52,.689,.953,.13,steel);
   const a=fogLight(windows,x,1.572,-1.635,lit,1.52,0);
   a.map=canvasMap(140,192,(c,w,h)=>{
    const grad=c.createRadialGradient(61-i*28,83,6,-4,44,216);
    grad.addColorStop(0,'#fffbea');grad.addColorStop(.49,'#cfc2b1');grad.addColorStop(1,'#65524a');
    c.fillStyle=grad;c.fillRect(0,0,w,h);
    for(let k=0;k<96;k++){
     c.fillStyle='rgba(14,15,23,'+(.034+rand()*.105)+')';c.fillRect(rand()*w,0,.7+rand()*1.65,h)
    }
    for(let k=0;k<40;k++){
     c.fillStyle='rgba(39,28,22,'+(.13+rand()*.31)+')';c.fillRect(i===2?w-47+(k%25):k,0,2,h)
    }
    c.fillStyle='#5b4d40';c.fillRect(0,0,w,8);
    if(i===1){
     c.fillRect(61,0,4,55);c.beginPath();c.ellipse(63,57,29,17,0,pi,tau);c.fill();
     c.fillStyle='#fffdf2';c.fillRect(45,57,35,5)
    }else if(i===2){
     c.fillRect(0,136,w,5);
     for(let j=0;j<7;j++){let bh=12+rand()*26;c.fillRect(j*9+56,136-bh,7,bh)}
    }else{
     c.fillRect(38,168,35,24);c.fillStyle='#68513e';
     for(let j=0;j<14;j++){const a=rand()*2-1;c.beginPath();c.ellipse(56-a*21,138+rand()*28,6,26,a,0,tau);c.fill()}
    }
   });
   box(windows,x,1.564,-1.603,.57,.786,.014,a);
   for(let j of [-1,0,1])box(house,x+j*.289,1.563,-1.625,.036,.87,.056,dark);
   box(house,x,1.608,-1.628,.641,.04,.057,dark)
  }
  for(let s of [-1,1]){
   const angle=s*.322;
   box(roof,0,2.714,s*.859,4.77,.177,1.96,steel).rotation.x=angle;
   for(let j=-11;j<=11;j++)box(roof,.207*j,2.824,s*.869,.032,.06,1.975,0x56473c).rotation.x=angle
  }
  box(roof,0,2.89,0,4.38,.329,1.19,clad);
  cyl(roof,1.67,3.062,.533,.123,1.51,dark,.122,12);cyl(roof,1.67,3.878,.533,.231,.106,steel,.212,14);
  if(id===0){
   cyl(roof,-1.503,4.128,.442,.035,3.304,steel,.024,10);
   for(let i=0;i<6;i++)box(roof,-1.506,5.682-i*.123,.441,1.52-.138*i,.032,.046,white);
   fogLight(root,-1.5,5.89,.435,t=>.18+.77*Math.max(0,Math.sin(t*1.07))**5)
  }else if(id===1){
   for(let s of [-1,1])for(let n of [-1,1])cyl(roof,s*1.16,1.65,n*.86,.119,5.012,oxide,.095,9);
   cyl(roof,0,4.709,0,1.534,2.309,0x575f61,1.534,23);
   for(let i=0;i<5;i++)cyl(roof,0,3.715+i*.498,0,1.578,.088,dark,1.577,24);
   cyl(roof,0,6.105,0,1.638,.508,oxide,.315,21)
  }else{
   for(let i=0;i<3;i++){
    const x=-1.85+i*1.56;
    cyl(roof,x,4.184,.17,.112,3.04,dark,.076,9);
    for(let n=0;n<6;n++)cyl(roof,x,5.642-n*.132,.17,.216,.086,white,.11,9)
   }
   box(roof,-.243,4.666,.17,4.321,.114,.27,steel);
  }
  pack(house);pack(roof);
  stencil(root,.05,.741,-1.541,1.45,.374,['松 岭　07','北 港　09','枞 林　03'][id],'#37433f','#dfd2aa',pi)
 }
 animators.push(t=>{
  bank.visible=!!S.deck&&!S.travel&&!tour.active;
  if(!bank.visible)return;
  if(!created){created=true;forestLine();layGround();for(let i=0;i<3;i++)relayHut(i)}
  for(let j=0;j<stations.length;j++)stations[j].visible=j===S.site;
  for(const [bulb,glow,lit] of lights){
   const factor=lit(t);bulb.color.setHex(0xffc17a).multiplyScalar(.029+1.43*factor);glow.opacity=factor*.85
  }
 })
}
