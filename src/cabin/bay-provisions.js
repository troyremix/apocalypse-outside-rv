// The six display positions ride with the drawer. Their contents are a view
// of the shared pantry, with no separate stock or per-frame bookkeeping.
function makeBayProvisions(drawer){
 const red=mat(0xa84a36,{roughness:.47}),gold=metal(0xd2ac68,.58,.35);
 const aqua=mat(0x438b91,{roughness:.24}),cap=mat(0xbcd5c9,{roughness:.53});
 const fresh=mat(0xffffff,{vertexColors:true,roughness:.58,side:T.DoubleSide});
 function canister(g){
  // Rolled seams, stamped lid and an oval pull tab on a rivet.
  cyl(g,0,.054,0,.034,.104,red,.034,28);
  cyl(g,0,.002,0,.0355,.004,gold,.0355,28);
  lathe(g,0,0,0,[[.034,.103],[.0355,.104],[.0355,.11],[.034,.111],
   [.032,.11],[.031,.108],[.029,.108],[.028,.109],[.025,.109],[.024,.108],[0,.108]],gold,28);
  cyl(g,0,.1085,.006,.003,.003,red,.003,12);
  ring(g,0,.111,-.005,.008,.002,red,Q,0,tau,18).scale.y=1.35
 }
 function flask(g){
  // Glazed blue-green shoulders and a pale screw cap with a water drop.
  lathe(g,0,0,0,[[0,0],[.026,0],[.031,.005],[.031,.012],[.03,.014],
   [.03,.083],[.031,.086],[.029,.092],[.016,.105],[.014,.11],[.014,.121]],aqua,28);
  cyl(g,0,.115,0,.016,.003,cap,.016,24);
  cyl(g,0,.125,0,.017,.014,cap,.016,24);
  cyl(g,0,.132,0,.014,.001,aqua,.014,24);
  const drop=new T.Shape();
  drop.moveTo(0,.009);
  drop.bezierCurveTo(.013,-.012,-.013,-.012,0,.009);
  mesh(g,new T.ShapeGeometry(drop,16),cap,0,.133,0,-Q)
 }
 function radish(g){
  const bulb=lathe(g,0,0,0,[[0,0],[.012,0],[.024,.008],[.031,.024],
   [.03,.038],[.025,.051],[.014,.059],[0,.061]],fresh,20).geometry;
  const points=bulb.attributes.position,tint=new Float32Array(points.count*3);
  const white=new T.Color(0xffe4b3),ruby=new T.Color(0xbc4242);
  for(let i=0;i<points.count;i++){
   const t=T.MathUtils.smoothstep(points.getY(i),.003,.04);
   white.clone().lerp(ruby,t).toArray(tint,i*3)
  }
  bulb.setAttribute('color',new T.BufferAttribute(tint,3));
  // Each folded leaf grows from the crown, with a lighter central rib.
  for(let j=0;j<7;j++){
   const leaf=new T.PlaneGeometry(1,1,6,9),{position:p,uv}=leaf.attributes;
   const colors=new Float32Array(p.count*3),rib=new T.Color(0xafbd61);
   const green=new T.Color([0x648339,0x859f46,0x557437][j%3]);
   for(let i=0;i<p.count;i++){
    const u=uv.getX(i)*2-1,v=uv.getY(i),edge=Math.abs(u);
    const width=.0017+.012*Math.pow(Math.sin(pi*v),.71)*(1+.13*Math.sin(j+v*27));
    const rise=v*(.055+j*.003)+.004*edge*v+.009*Math.sin(pi*v);
    p.setXYZ(i,u*width,rise,(.036-j*.003)*v*v+.002*v*edge);
    rib.clone().lerp(green,Math.min(1,v*1.9)*(edge<.08?.35:1)).toArray(colors,i*3)
   }
   leaf.setAttribute('color',new T.BufferAttribute(colors,3));leaf.computeVertexNormals();
   mesh(g,leaf,fresh,0,.058,0,0,j*2.4)
  }
 }
 const slots=[];
 for(const [key,build,center] of [['food',canister,-.166],['water',flask,0],['green',radish,.166]]){
  const unit=new T.Group();
  build(unit);batch(unit);
  for(const i of [0,1]){
   const item=i?unit.clone():unit;
   item.position.set(center+(i? .041:-.041),.45,i? .069:.071);
   item.rotation.y=i?-.24:.13;
   item.visible=false;drawer.add(item);
   slots.push({key,i,item})
  }
 }
 return function update(bag){
  for(const {key,i,item} of slots)item.visible=bag[key]>=i+1
 }
}
