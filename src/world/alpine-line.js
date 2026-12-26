// One instanced batch for the old interconnect. Run once per travel day.
// The local switchboard and the cable cars use a separate, protected feeder.
function buildAlpineLine(parent,steelMat,beacons){
 const {support,pins,lineShape}=dayPlanMod.alpine;
 const pole=0x38434a,iron=0x44494c,oxide=0x674938,glass=0x6b847b,conductor=0x2a3132;
 const lineGlow=firAge.towers.map(({x,z,h,base},i)=>{
  const lane={};
  beacons.push({g:parent,x,y:h+base,z,ph:i*1.3,lane});return lane
 });
 const axis=V(0,1,0),diff=V(),pos=V(),q=new T.Quaternion(),scale=V(),matrix=new T.Matrix4(),color=new T.Color();
 let forest,index=0,previous=-1;
 const ab=(a,b,w,c)=>{
  if(forest){
   diff.fromArray(b);pos.fromArray(a);diff.sub(pos);pos.addScaledVector(diff,.5);
   scale.set(w,diff.length()+Math.min(.035,w*.36),w);
   q.setFromUnitVectors(axis,diff.normalize());
   forest.setMatrixAt(index,matrix.compose(pos,q,scale));forest.setColorAt(index,color.setHex(c))
  }
  index++
 };
 function pylon(t,i){
  const {h}=t;
  const pin=(x,y,z)=>support(t,x,y,z);
  const joint=(u,v,j)=>{
   const y=j*(h-5.52)/10,k=1.945-1.51*j/10;
   return pin(u*k,y,v*k*.76)
  };
  const sides=[-1,1];
  for(let j=0;j<10;j++){
   for(const u of sides)for(const v of sides){
    const a=joint(u,v,j),b=joint(u,v,j+1);
    ab(a,b,.207-j*.007,pole);
    ab(a,joint(-u,v,j+1),.091,iron);ab(a,joint(u,-v,j+1),.078,iron);
    if(j%2===1&&u===1)ab(b,joint(-u,v,j+1),.095,oxide);
    if(j===0)ab(pin(u*1.945,-1.7,v*1.478),a,.616,iron)
   }
  }
  const tip=pin(0,h,0),drop=pins(t);
  for(const u of sides)for(const v of sides)ab(joint(u,v,10),tip,.109,pole);
  for(let j=0;j<4;j++){
   // The line runs diagonally across the ridge. Insulators hang vertically.
   const p=drop[j],high=j>1,side=j%2?1:-1,len=high?.79:1.035;
   const y=h-(high?2.66:5.52),eye=[p[0],p[1]+len,p[2]];
   for(const s of sides){
    const heel=pin(.49*s,y,0);
    ab(heel,eye,.125,iron);
    ab(pin(0,y+.972,s*.244),eye,.063,pole);
    ab(pin(s*.38,y,0),pin(-s*.21,y+1.23,0),.063,pole)
   }
   ab(pin(.51,y,0),pin(-.51,y,0),.101,oxide);
   for(const u of [.23,.48,.73]){
    const x=(high?1.96:2.59)*side*u,z=(high?2.64:3.48)*side*u;
    ab(pin(x,y,z),pin(x,y+.927*(1-u),z),.053,pole)
   }
   ab(eye,p,.095,pole);
   for(let n=1;n<6;n++){
    const a=[p[0],p[1]+len*n/6,p[2]];
    ab(a,[a[0],a[1]+.061,a[2]],.292,glass)
   }
  }
  ab(pin(0,h-.71,0),tip,.166,oxide);
  const sp=lineGlow[i].sp;
  if(sp){sp.position.fromArray(tip);sp.visible=t.lit}
 }
 function string(a,b,mid,r,c){
  let prev=a;
  for(let j=1;j<=22;j++){
   const t=j/22;
   const p=[lerp(a[0],b[0],t),lerp(a[1],b[1],t)-4*t*(1-t)*mid,lerp(a[2],b[2],t)];
   ab(prev,p,r,c);prev=p
  }
 }
 function loose(a,side,length,r,c){
  let prev=a;
  for(let j=1;j<=11;j++){
   const t=j/11;
   const p=[a[0]+side*.69*t-.338*t*t,a[1]-length*t*.996,a[2]+.514*Math.sin(1.8*t)];
   ab(prev,p,r,c);prev=p
  }
 }
 function draw(state){
  index=0;
  state.towers.forEach(pylon);
  for(let i=0;i<state.towers.length-1;i++)for(let k=0;k<5;k++){
   const {a,b,sag,broken,length}=lineShape(state,i,k);
   const thickness=(k===4?.047:.059)+state.ridge*.062;
   const c=state.ridge>.64?0x818b91:conductor;
   if(broken){
    const part=.39+.039*k;
    loose(a,1,length*part,thickness,c);loose(b,-1,length*(1-part),thickness,c)
   }else string(a,b,sag,thickness,c)
  }
 }
 draw(firAge);
 forest=new T.InstancedMesh(new T.CylinderGeometry(.5,.5,1,6),steelMat,index);
 forest.frustumCulled=false;draw(firAge);parent.add(forest);
 animators.push(()=>{
  if(firAge.day===previous)return;
  previous=firAge.day;draw(firAge);
  forest.instanceMatrix.needsUpdate=forest.instanceColor.needsUpdate=true
 })
}

// Each tree is one volume with long, weight-bearing fans and uneven tips.
// The valley's own geometry avoids changing the position or shape of Songling.
function firCrown(){
 const p=[],n=[];
 for(let layer=0;layer<16;layer++){
  const y=-.356+layer*.053,h=.156-layer*.0072,fan=[],r=.48*(1-layer/16)**.81;
  for(let j=0;j<36;j++){
   const a=(j*.0555556+.241*layer)*pi;
   const radius=r*(j%2?.476:1)*(.89+.109*Math.cos(45*j+layer*7));
   fan.push([radius*Math.cos(a),y-radius*(.179+.144*Math.sin(2*j+layer)),radius*Math.sin(a)])
  }
  for(let j=0;j<36;j++){
   const a=((j+.5)*.0555556+.241*layer)*pi;
   p.push(0,y+h,0,...fan[(j+1)%36],...fan[j]);
   for(const up of [.76,.42,.58])n.push(Math.cos(a),up,Math.sin(a))
  }
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('normal',new T.Float32BufferAttribute(n,3));
 return geo
}
