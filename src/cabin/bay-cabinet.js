// Free-standing walnut sideboard, 640 × 360 × 640 mm. Both local origins
// are on the floor. Pull the drawer along +Z, leaving the case stationary.
function makeBayCabinet(){
 const saved=seed;
 seed=714063;
 const root=new T.Group(),drawer=new T.Group();
 const walnut=tex(0xb29a81,wal,.42,.0021),burl=tex(0xf2cf9c,wal,.43,.0028);
 const recess=tex(0x706155,wal,.52,.0021),trim=metal(0xb59864,.65,.37);
 // Turned legs with short brass ferrules and felt pads at floor level.
 for(const x of [-.257,.257])for(const z of [-.126,.107]){
  cyl(root,x,.002,z,.017,.004,recess,.017,16);
  cyl(root,x,.014,z,.017,.02,trim,.018,16);
  lathe(root,x,0,z,[[.018,.024],[.025,.09],[.027,.096],[.027,.109]],walnut,16)
 }
 // A continuous back and framed ends so the cabinet can face away from a wall.
 grainBox(root,0,.115,-.011,.604,.028,.314,walnut,.006);
 grainBox(root,0,.365,-.154,.561,.478,.016,walnut,.003,1,.86);
 for(const s of [-1,1]){
  const x=s*.289;
  grainBox(root,x,.365,-.017,.018,.478,.24,walnut,.004,1,.87);
  for(const z of [-.148,.114])grainBox(root,x,.365,z,.026,.478,.035,burl,.005,1,.78);
  for(const y of [.146,.584])grainBox(root,x,y,-.017,.026,.037,.234,burl,.004,0,.76)
 }
 grainBox(root,0,.421,-.01,.555,.016,.281,walnut,.002);
 // Recessed tambour fronts with a shadow reveal between the two doors.
 grainBox(root,0,.271,.094,.554,.286,.016,recess,.002);
 for(const s of [-1,1]){
  const x=s*.138;
  grainBox(root,x,.271,.11,.272,.278,.018,walnut,.003,1,.8);
  for(const d of [-1,1]){
   grainBox(root,x+d*.121,.271,.126,.03,.278,.021,burl,.004,1,.67);
   grainBox(root,x,.271+d*.126,.126,.212,.026,.021,burl,.004,0,.67)
  }
  for(let i=-5;i<=5;i++)grainBox(root,x+i*.019,.271,.122,.017,.225,.014,burl,.006,1,.72);
  const k=s*.032;
  cyl(root,k,.298,.138,.015,.005,trim,.014,20,Q);
  cyl(root,k,.298,.15,.006,.02,trim,.006,14,Q);
  cyl(root,k,.298,.161,.013,.009,trim,.012,20,Q);
  cyl(root,k,.298,.166,.009,.003,walnut,.008,20,Q)
 }
 // The tray is open at the top. Its inside floor is at y=.450 and the
 // front wall starts at z=.113, leaving space for visible supplies.
 grainBox(drawer,0,.444,-.009,.528,.012,.25,walnut,.002);
 grainBox(drawer,0,.512,-.128,.528,.127,.012,burl,.002);
 for(const x of [-.258,.258])grainBox(drawer,x,.512,-.004,.012,.127,.236,burl,.002);
 grainBox(drawer,0,.515,.125,.548,.165,.024,burl,.006,0,.8,2);
 // A leather-wrapped pull, radiused shoulders and two flanged mounts.
 for(const s of [-1,1]){
  cyl(drawer,s*.083,.515,.139,.017,.005,trim,.014,24,Q);
  tube(drawer,[[s*.083,.515,.14],[s*.083,.515,.16],[s*.074,.515,.169],
   [s*.057,.515,.17]],.006,trim,12);
  cyl(drawer,s*.059,.515,.17,.0094,.005,trim,.0094,24,0,Q)
 }
 cyl(drawer,0,.515,.17,.009,.116,tex(0x996748,hide,.67,.0027),.009,24,0,Q);
 // Fine stringing follows the rounded corners of the overhanging top.
 grainBox(root,0,.604,-.01,.609,.012,.32,recess,.003);
 grainBox(root,0,.6247,0,.64,.0294,.36,burl,.011,0,.83,3);
 rim(root,0,.6392,0,.601,.321,.016,.0016,.0008,trim).rotation.x=-Q;
 batch(root);batch(drawer);
 // Bake the four contact shadows and the broader penumbra into one plane
 // so the feet stay grounded even with screen-space occlusion disabled.
 const ao=canvasMap(256,144,c=>{
  function shade(x,z,w,d,opacity){
   c.save();c.translate(128+400*x,72+400*z);c.scale(w*400,d*400);
   const grad=c.createRadialGradient(0,0,0,0,0,1);
   grad.addColorStop(0,'rgba(19,12,8,'+opacity+')');grad.addColorStop(1,'rgba(19,12,8,0)');
   c.fillStyle=grad;c.fillRect(-1,-1,2,2);c.restore()
  }
  shade(0,-.008,.322,.17,.66);
  for(const x of [-.257,.257])for(const z of [-.126,.107])shade(x,z,.052,.052,.92)
 });
 surface(root,0,.0024,0,.64,.36,basic(0xffffff,{map:ao,transparent:true,depthWrite:false}),0,-Q);
 root.add(drawer);seed=saved;
 return {root,drawer}
}
