// Split-knuckle hinge on the bare end of the left arm. The bearings sit
// beyond the existing upholstery. All dimensions below are in metres.
function makeRockerTray(chair){
 const saved=seed;
 seed=310720;
 const root=new T.Group(),leaf=new T.Group();
 const wood=tex(0xeac799,wal,.42,.0026),hidePad=tex(0x996748,hide,.67,.0027);
 const trim=metal(0xb59864,.65,.37),patina=metal(0x665440,.62,.45);
 const axis=[.318,.715,.494],post=group(root,...axis);
 // Mortised saddle, two rivets and a swept neck on the fixed arm.
 const saddle=box(root,.31,.67,.331,.068,.011,.053,patina,.005,2);
 saddle.rotation.x=.048;
 for(const x of [.29,.33]){
  cyl(root,x,.677,.317,.005,.003,trim,.0046,14);
  box(root,x,.6785,.317,.0056,.00052,.001,iron).rotation.y=.74
 }
 rod(root,[.318,.671,.337],[.318,.715,.374],.013,patina,20);
 cyl(post,0,0,-.114,.015,.03,patina,.015,24,Q);
 cyl(post,0,0,-.007,.006,.233,iron,.006,20,Q);
 for(const z of [-.102,-.001,.097]){
  cyl(post,0,0,z,.0132,.022,patina,.0132,24,Q);
  for(const d of [-.011,.011])cyl(post,0,0,z+d,.0136,.0016,trim,.0136,24,Q)
 }
 cyl(post,0,0,.108,.008,.003,trim,.007,20,Q);
 box(post,0,0,.1095,.009,.0016,.0007,iron).rotation.z=.41;
 // A turned-down leaf swings through the clear space in front of the
 // cushion. The continuous spindle never has to move with the knuckles.
 for(const z of [-.052,.049]){
  cyl(leaf,0,0,z,.012,.074,patina,.012,24,Q);
  for(const d of [-.033,.033])cyl(leaf,0,0,z+d,.0125,.002,trim,.0125,24,Q);
  box(leaf,-.03,-.005,z,.054,.012,.037,patina,.003,2);
  box(leaf,-.055,-.012,z,.067,.004,.037,patina,.002);
  for(const x of [-.039,-.076]){
   cyl(leaf,x,-.0146,z,.0041,.002,trim,.0041,16);
   box(leaf,x,-.0156,z,.005,.0005,.001,iron).rotation.y=-.5
  }
 }
 // A routed quarter-sawn board with radiused corners, a rolled lower
 // edge and a narrow brass string line let into the upper surface.
 const panel=new T.ExtrudeGeometry(rectPath(0,0,.289,.205,.018),{
  depth:.018,bevelSize:.003,bevelThickness:.003,bevelSegments:3,curveSegments:7
 });
 const {position:p,uv}=panel.attributes;
 for(let i=0;i<p.count;i++)uv.setXY(i,.58+p.getX(i)*2.08,.37+(p.getY(i)+p.getZ(i))*2.08);
 mesh(leaf,panel,wood,-.1625,-.009,.003,-Q);
 rim(leaf,-.1625,.0119,.003,.279,.195,.015,.00125,.00046,trim).rotation.x=-Q;
 // Leather cup pad, burnished edge, impressed double seam and a small
 // stamped fir motif. The level centre lands at chair Y = .733.
 const pad=group(leaf,-.187,0,.002);
 cyl(pad,0,.0147,0,.058,.0062,hidePad,.0568,60);
 ring(pad,0,.0161,0,.057,.00136,patina,Q,0,tau,56);
 ring(pad,0,.0179,0,.052,.00056,trim,Q,0,tau,52);
 ring(pad,0,.0178,0,.049,.00058,patina,Q,0,tau,52);
 for(let i=0;i<3;i++){
  const w=.008+.004*i,z=.021-i*.011;
  for(const j of [-1,1])rod(pad,[0,.0172,z],[w*j,.0172,z-.013],.0008,patina,8)
 }
 rod(pad,[0,.0172,-.02],[0,.0172,.019],.0008,patina,8);
 // batch() bakes world transforms, so neither group is parented while
 // merging. Attach only once both reference frames have been preserved.
 batch(root);batch(leaf);leaf.position.set(...axis);
 root.add(leaf);chair.add(root);seed=saved;
 return {root,leaf}
}
