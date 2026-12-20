// 11.2 m coach with both side extensions deployed, positive Y is up.
 const A=onfloor,deskX=-.255;
 // Only the thumb lever above the desk can move. The plate stays in the wall batch.
 const deskCatch=group(scene);
 let paneTrial=null;
 function wall(g,l,r,bot,top){grainBox(g,(l+r)/2,(bot+top)/2,-.038,r-l,top-bot,.09,wood,.001,1)}
 function win(g,l,r,b,t,k=.119){
  let w=r-l,h=t-b,x=(l+r)/2,y=(t+b)/2;
  wall(g,l,r,0,b);wall(g,l,r,t,2.39);
  const s=rectPath(0,0,w+.002,h+.002,0.001);s.holes.push(rectPath(0,0,w-.006,h-.006,k));
  mesh(g,new T.ExtrudeGeometry(s,{depth:.076,bevelEnabled:false,curveSegments:9}),wood,x,y,-.065);
  rim(g,x,y,.002,w+.036,h+.036,k+.018,.04,.034,bronze);
  rim(g,x,y,.007,w-.023,h-.023,k-.011,.033,.026,rubber);
  rim(g,x,y,.034,w-.004,h-.004,k,.01,.009,nickel);
  windowPane(g,x,y,.009,w-.06,h-.06,k-.028);
  for(let i=-1;i<=1;i+=2){
   for(let j=0;j<7;j++)cyl(g,x+(j-3)*(w-.49)/6,y+i*(h/2-.009),.04,.005,.004,brass,.005,8,Q);
   const u=x+i*w*.268;
   box(g,u,b+.011,.052,.096,.048,.034,bronze,.005);
   if(g===left&&l===-1.59&&i<0){
    deskCatch.position.set(u,b+.018,g.position.z+.054);
    box(deskCatch,0,0,.02,.071,.02,.041,brass,.004)
   }else box(g,u,b+.018,.074,.071,.02,.041,brass,.004)
  }
  grainBox(g,x,b-.027,.055,w+.05,.04,.129,oak,.008);
  box(g,x,b-.021,.118,w+.039,.005,.004,bronze);
  for(let s of [-1,1]){
   const handle=x+s*(w*.5-.019);
   box(g,handle,y,.045,.034,.173,.013,bronze,.006);
   for(let j of [-1,1])cyl(g,handle,y+j*.066,.054,.004,.008,nickel,.004,9,Q)
  }
 }
 for(let i=0;i<20;i++){
  grainBox(A,0,-.034,-1.71+.18*i,11.24,.067,.1793,floorM,.001,0,1.83);
  grainBox(A,0,2.42,-1.71+.18*i,11.24,.069,.177,dark,.003,0,1.3)
 }
 box(A,0,-.115,0,11.32,.16,3.71,ebony);box(A,0,2.474,0,11.3,.12,3.76,ebony);
 // Main street-side and galley walls
 const left=group(A,0,0,-1.8),right=group(A,0,0,1.8,pi),front=group(A,-5.6,0,0,Q),rear=group(A,5.6,0,0,-Q);
 for(let g of [left,right]){
  for(let h of [.07,2.32]){
   if(g===right&&h<.1){
    for(const [a,b] of [[-5.61,1.998],[2.932,5.61]])grainBox(g,(a+b)/2,h,.025,b-a,.128,.09,dark,.008);
   }else grainBox(g,0,h,.025,11.22,.128,.09,dark,.008)
  }
  grainBox(g,0,2.335,.112,11.22,.083,.14,wood,.008);
  box(g,0,2.286,.108,11.15,.012,.013,strip)
 }
 wall(left,-5.7,-5.43,0,2.39);win(left,-5.43,-3.27,.89,2.16);wall(left,-3.27,-1.59,0,2.39);
 win(left,-1.59,2.63,.797,2.24,.16);wall(left,2.63,3.23,0,2.39);
 win(left,3.23,5.35,.68,2.12);wall(left,5.35,5.7,0,2.39);
 wall(right,-5.7,-5.25,0,2.39);win(right,-5.25,-3.36,1.01,2.08);
 wall(right,-3.36,-2.52,0,2.39);win(right,-2.52,.09,1.04,1.749,.083);
 // Keep the existing K07 entry as a real opening behind its travelling door.
 wall(right,.09,1.998,0,2.39);wall(right,1.998,2.932,2.213,2.39);wall(right,2.932,3.26,0,2.39);
 win(right,3.26,5.43,.89,2.16);wall(right,5.43,5.7,0,2.39);
 wall(front,-1.84,-1.69,0,2.39);win(front,-1.69,1.69,.826,2.19,.173);wall(front,1.69,1.84,0,2.39);
 // Keep the rear-right corridor (z = 0.92..1.72) as a convertible opening for the cantilevered glass veranda.
 wall(rear,-1.83,.92,0,2.39);wall(rear,.92,1.72,2.18,2.39);wall(rear,1.72,1.83,0,2.39);
 const rearDoorCover=group(scene),rearDoorLocal=group(rearDoorCover,5.6,0,0,-Q);
 wall(rearDoorLocal,.92,1.72,0,2.18);
 for(let x of [-5.51,-3.144,-1.672,2.82,3.116,5.48]){
  for(let s of [-1,1]){
   grainBox(A,x,1.179,s*1.757,.099,2.372,.109,dark,.011,1);
   box(A,x,1.176,s*1.697,.018,2.3,.007,bronze)
  }
 }
 for(let x of [-5.38,-3.1,-1.705,2.82,5.38]){
  grainBox(A,x,2.35,0,.095,.09,3.55,wood,.012,2);
  for(let dx of [-.034,.034])box(A,x+dx,2.305,0,.004,.002,3.184,bronze);
  for(let s of [-1,1])box(A,x,2.26,s*1.65,.085,.105,.34,bronze,.016).rotation.x=-s*.74
 }
 const bedCeilingLamp=group(scene);
 for(let x of [-4.27,-1.96,.12,2.22,4.1]){
  for(let z of [-.845,.845]){
   const host=(x===4.1&&z===-.845)?bedCeilingLamp:A;
   cyl(host,x,2.374,z,.08,.034,iron);ring(host,x,2.356,z,.071,.006,brass,Q);
   cyl(host,x,2.353,z,.059,.008,sheen);
   goldBand(host,x,2.354,z,.061,.0021,inlay);goldBand(host,x,2.35,z,.048,.0014,bronze)
  }
 }
 batch(bedCeilingLamp);
 for(let x of [-3.028,2.966])for(let s of [-1,1]){
  grainBox(A,x,1.186,s*1.422,.115,2.373,.742,wood,.014,1);
  box(A,x,1.21,s*1.046,.124,2.34,.023,bronze,.004);
 }
 for(let x of [-3.028,2.966]){
   box(A,x,2.311,0,.114,.089,2.106,wood,.01);
   for(let s of [-1,1]){
    box(A,x,2.259,s*.924,.119,.016,.258,bronze,.005).rotation.x=-s*.432;
    box(A,x,2.205,s*1.031,.12,.184,.029,bronze,.004)
   }
 }
 // Skylight
 rim(A,.5,2.36,0,1.73,.81,.12,.056,.036,bronze).rotation.x=Q;
 face(A,.5,2.353,0,1.637,.715,.07,mat(0xb1a592,{emissive:0x5f6260})).rotation.x=Q;
 for(let j=-7;j<=7;j++)box(A,.5+j*.103,2.344,0,.073,.02,.677,dark,.004).rotation.z=.14;
 for(let s of [-1,1])rod(A,[-.224,2.315,s*.324],[1.217,2.315,s*.324],.004,bronze);
 // A hand-woven runner along the center aisle.
 grainBox(A,-.26,.012,.555,5.3,.021,.81,sage,.008,0,.38);
 for(let z of [.19,.91,.218,.886])box(A,-.26,.023,z,5.25,.001,.007,taupe);
 for(let x of [-2.845,2.325])for(let j=0;j<78;j++)box(A,x,.013,.18+j*.0097,.17+rng()*.04,.007,.004,taupe);
 curtains(left,5.36,1.44,.101,.24,1.38);curtains(right,4.95,1.56,.101,.27,1.22);
 for(let g of [left,right])curtains(g,-5.02,1.56,.101,.28,1.22);
 // Photo prints mounted cleanly flush on the unobstructed right outer walnut face of the bookcase (x = -1.808).
 const leftPrints=group(A,-1.808,0,-1.59,Q);
 print(leftPrints,-.03,1.65,0,.18,.21,ice,.035);print(leftPrints,.02,1.37,0,.184,.175,flood,-.042);
