// Unified 3D RV Exterior Shell & Expansion Room Proxies inside skyScene.
// Because every windowPane renders worldRT (skyScene) with refraction/rain/frost,
// placing a millimeter-aligned exterior model of Rover 07 and all installed modules
// into skyScene ensures every room (1F Cabin, 2F Sky-Loft, 1F K07 Terrace, Rear Veranda)
// sees the rest of the actual RV hull, roof, windows, tires, and neighboring glass rooms
// with zero floating-in-midair illusion and zero doorway self-occlusion.
const rvExterior=(()=>{
 const root=group(skyScene);

 // Matte armored expedition aluminum skin, structural steel, bronze trim & solar cells
 const armorMat=mat(0x2a2e33,{roughness:.54,metalness:.36});
 const armorLight=mat(0x363b41,{roughness:.48,metalness:.32});
 const steelMat=pbrCastIron;
 const bronzeTrim=metal(0x8a7555,.64,.36);
 const rubberTire=mat(0x17181a,{roughness:.90,metalness:.05});
 const wheelRim=metal(0x52575e,.55,.45);
 const amberMarker=basic(0xffa448);
 const redMarker=basic(0xd8402a);
 const moodHex=[0xffcf88,0xff8e4a,0x7cb4ee,0xb6de8c];

 // Procedural monocrystalline solar panel texture for the RV roof deck
 const solarTex=canvasMap(256,256,(c)=>{
  c.fillStyle='#141b24';c.fillRect(0,0,256,256);
  c.strokeStyle='rgba(125,160,195,0.22)';c.lineWidth=2;
  for(let i=0;i<=8;i++){
   const p=i*32;
   c.beginPath();c.moveTo(p,0);c.lineTo(p,256);c.stroke();
   c.beginPath();c.moveTo(0,p);c.lineTo(256,p);c.stroke()
  }
  c.strokeStyle='rgba(200,220,240,0.14)';c.lineWidth=1;
  for(let i=0;i<32;i++){
   c.beginPath();c.moveTo(0,i*8);c.lineTo(256,i*8);c.stroke()
  }
 });
 const solarMat=mat(0xffffff,{map:solarTex,roughness:.24,metalness:.62});

 // Procedural glazed interior-depth glass textures (dark tinted glass + frosted rim + warm practical lamp depth + mullions)
 function makeGlazeTex(accent,subtleGrid=true){
  return canvasMap(256,256,(c)=>{
   c.fillStyle='#0c0e11';c.fillRect(0,0,256,256);
   const g=c.createRadialGradient(128,128,12,128,128,136);
   g.addColorStop(0,accent);g.addColorStop(.52,'rgba(44,34,24,0.42)');g.addColorStop(1,'rgba(8,10,13,0.92)');
   c.fillStyle=g;c.fillRect(0,0,256,256);
   // Subtle soft interior shadow bands (wood beams / shelves / furniture depth)
   c.fillStyle='rgba(8,10,14,0.34)';
   c.fillRect(0,0,256,24);c.fillRect(0,224,256,32);
   if(subtleGrid){
    c.strokeStyle='rgba(28,24,20,0.46)';c.lineWidth=4;
    c.strokeRect(4,4,248,248);
    c.beginPath();c.moveTo(128,0);c.lineTo(128,256);c.stroke()
   }
   // Delicate frost rim near outer gasket edges
   const rimG=c.createRadialGradient(128,128,88,128,128,150);
   rimG.addColorStop(0,'rgba(220,235,245,0)');rimG.addColorStop(1,'rgba(195,212,226,0.22)');
   c.fillStyle=rimG;c.fillRect(0,0,256,256)
  })
 }
 const warmGlazeTex=makeGlazeTex('rgba(255,204,138,0.88)',true);
 const terGlazeTex=makeGlazeTex('rgba(182,214,148,0.82)',true);
 const winGlazeTex=makeGlazeTex('rgba(255,196,126,0.85)',false);

 // Dynamic warm interior glass materials (emissive glow synced live with cabin lights & mood)
 const cabinWinMat=new T.MeshStandardMaterial({color:0x0e1114,map:winGlazeTex,emissive:0xffc682,emissiveMap:winGlazeTex,emissiveIntensity:.55,roughness:.14,metalness:.62});
 const bedSkyMat=new T.MeshStandardMaterial({color:0x0e1114,map:warmGlazeTex,emissive:0xffc682,emissiveMap:warmGlazeTex,emissiveIntensity:.48,roughness:.14,metalness:.65});
 const loftGlassMat=new T.MeshStandardMaterial({color:0x0f1216,map:warmGlazeTex,emissive:0xffc47d,emissiveMap:warmGlazeTex,emissiveIntensity:.52,roughness:.14,metalness:.60,transparent:true,opacity:.84});
 const terraceGlassMat=new T.MeshStandardMaterial({color:0x0e1312,map:terGlazeTex,emissive:0xb8d48c,emissiveMap:terGlazeTex,emissiveIntensity:.46,roughness:.15,metalness:.58,transparent:true,opacity:.84});
 const verandaGlassMat=new T.MeshStandardMaterial({color:0x0f1215,map:warmGlazeTex,emissive:0xffc682,emissiveMap:warmGlazeTex,emissiveIntensity:.50,roughness:.14,metalness:.62,transparent:true,opacity:.84});

 // Helper for outward-facing single-sided glass plane (naturally backface-culled from inside the room!)
 function outerGlass(parent,x,y,z,w,h,m,ry=0,rx=0){
  const a=new T.Mesh(new T.PlaneGeometry(w,h),m);
  a.position.set(x,y,z);a.rotation.set(rx,ry,0);
  parent.add(a);return a
 }

 // ---------------------------------------------------------------------------
 // 1. MAIN RV ROOF DECK (y = 2.48..2.62, x = -5.66..+5.66, z = -1.86..+1.86)
 //    Visible from 2F Sky-Loft (front & rear roof below your feet!), K07 Terrace, & Rear Veranda.
 // ---------------------------------------------------------------------------
 const roofDeck=group(root);
 // Solid front roof section (x = -5.64 .. -1.36, length 4.28m — seen forward from Sky-Loft!)
 box(roofDeck,-3.50,2.50,0,4.28,.12,3.70,armorMat,.03);
 // Solid rear roof section (x = +2.36 .. +5.64, length 3.28m — seen backward from Sky-Loft!)
 box(roofDeck,4.00,2.50,0,3.28,.12,3.70,armorMat,.03);
 // Side roof strips alongside the Sky-Loft footprint (z = ±1.65, x = -1.36 .. +2.36)
 for(const sz of [-1,1])box(roofDeck,.50,2.50,sz*1.65,3.76,.12,.40,armorMat,.02);
 // Perimeter expedition roof guardrail & rain gutter eaves
 for(const sz of [-1,1]){
  box(roofDeck,0,2.58,sz*1.82,11.24,.065,.07,steelMat,.012);
  box(roofDeck,0,2.63,sz*1.76,11.10,.03,.03,bronzeTrim,.005);
  for(let x=-5.2;x<=5.2;x+=1.3)box(roofDeck,x,2.59,sz*1.76,.04,.09,.04,steelMat)
 }
 // Front brow aerodynamic fairing & 5 amber roof clearance marker lights (x = -5.62)
 box(roofDeck,-5.62,2.42,0,.16,.24,3.62,armorLight,.04);
 for(const mz of [-1.25,-.62,0,.62,1.25])box(roofDeck,-5.71,2.46,mz,.03,.04,.11,amberMarker);
 // Rear tail brow flush with x = +5.60 (never overhangs into Rear Veranda skylight!)
 box(roofDeck,5.54,2.46,0,.12,.16,3.62,armorLight,.03);
 for(const mz of [-1.52,1.52])box(roofDeck,5.605,2.50,mz,.02,.035,.10,redMarker);

 // Front roof equipment: 3 monocrystalline solar panels + low-profile expedition AC pod + Pelican dry cases
 const panels=group(root),winterProxy=group(root,-3,2.6,0);
 box(winterProxy,0,1.087,0,3.31,2.19,2.82,steelMat,.039);
 for(const s of [-1,1]){
  const height=s<0?1.775:1.094;
  outerGlass(winterProxy,.16,2.014-height*.5,s*1.415,2.64,height,loftGlassMat,s>0?0:pi);
  box(winterProxy,0,2.061,s*1.418,3.27,.025,.03,bronzeTrim)
 }
 for(const sx of [-4.65,-3.35,-2.15]){
  box(panels,sx,2.595,0,.98,.045,2.48,steelMat,.008);
  outerGlass(panels,sx,2.621,0,.92,2.40,solarMat,0,-Q)
 }
 // Low-profile rooftop HVAC unit on front-right roof (x = -4.2, z = 0) -> moved beside panels cleanly at x = -2.75?
 // Place HVAC & gear cases on the rear roof (x = 2.95) and front-left edge so solar array stays super crisp!
 box(roofDeck,-5.18,2.64,-.95,.58,.15,.92,armorLight,.025);
 box(roofDeck,-5.18,2.64,.95,.58,.15,.92,armorLight,.025);
 // Rear roof HVAC shroud, spare tire cradle & radio mast (x = 2.95..5.15, leaving z = -0.77 at x = 4.35 clear for bed skylight!)
 box(roofDeck,3.02,2.67,.78,.88,.22,.96,armorLight,.03);
 box(roofDeck,3.02,2.67,-.78,.92,.05,1.18,steelMat,.008);
 outerGlass(roofDeck,3.02,2.698,-.78,.86,1.12,solarMat,0,-Q);
 box(roofDeck,4.45,2.61,.88,1.55,.045,1.18,steelMat,.008);
 outerGlass(roofDeck,4.45,2.636,.88,1.48,1.12,solarMat,0,-Q);
 // Rear shortwave antenna mast
 cyl(roofDeck,5.28,3.25,-1.48,.014,1.35,steelMat,.006,8);
 // Bedroom Overhead Skylight exterior glass frame (sibling of roofDeck so batch(roofDeck) won't absorb it!)
 const bedSkyProxy=group(root,4.35,2.57,-.77);
 box(bedSkyProxy,0,0,0,1.98,.075,1.42,steelMat,.012);
 box(bedSkyProxy,0,.042,0,1.92,.018,1.36,bronzeTrim,.005);
 outerGlass(bedSkyProxy,0,.054,0,1.82,1.26,bedSkyMat,0,-Q);

 // ---------------------------------------------------------------------------
 // 2. MAIN RV LOWER HULL SIDES, GLOWING WINDOWS & EXPEDITION TIRES
 //    Split into front-right, rear-right, left flank, and cab nose so each room
 //    sees the real RV body around it without ever occluding its own windows!
 // ---------------------------------------------------------------------------
 const sideRightFront=group(root);
 // Right flank forward of K07 terrace (x = -5.66 .. -4.11, z = +1.85)
 box(sideRightFront,-4.885,1.18,1.83,1.55,2.66,.08,armorMat,.015);
 // Lower armor rub-rail & side mirror arm on passenger front cab
 box(sideRightFront,-4.885,.28,1.88,1.55,.46,.04,steelMat,.01);
 box(sideRightFront,-5.52,1.56,2.08,.07,.32,.14,steelMat,.015);
 rod(sideRightFront,[-5.48,1.66,1.85],[-5.52,1.66,2.04],.014,steelMat,8);
 rod(sideRightFront,[-5.48,1.46,1.85],[-5.52,1.46,2.04],.014,steelMat,8);
 // Warm glowing cockpit right window exterior pane (x = -5.42..-4.16, y = 0.89..2.16)
 box(sideRightFront,-4.79,1.525,1.878,1.26,1.28,.025,steelMat,.01);
 outerGlass(sideRightFront,-4.79,1.525,1.894,1.18,1.20,cabinWinMat,0);

 const sideRightRear=group(root);
 // Right flank aft of K07 terrace (x = -0.82 .. +5.66, z = +1.85) — 6.48m of armored RV side wall!
 box(sideRightRear,2.42,1.18,1.83,6.48,2.66,.08,armorMat,.015);
 box(sideRightRear,2.42,.28,1.88,6.48,.46,.04,steelMat,.01);
 // Exterior storage bay locker seams along lower body
 for(const lx of [.25,1.55,4.55])box(sideRightRear,lx,.28,1.905,1.02,.34,.014,armorLight,.006);
 // Warm glowing kitchen right window (x = -0.09..+2.52, y = 1.04..1.75)
 box(sideRightRear,1.215,1.395,1.878,2.62,.74,.026,steelMat,.01);
 outerGlass(sideRightRear,1.215,1.395,1.895,2.52,.66,cabinWinMat,0);
 // Warm glowing bedroom right window (x = +3.36..+5.25, y = 1.01..2.08)
 box(sideRightRear,4.305,1.545,1.878,1.92,1.10,.026,steelMat,.01);
 outerGlass(sideRightRear,4.305,1.545,1.895,1.82,1.02,cabinWinMat,0);
 // Rear wheel arch & heavy expedition tire on +Z side (x = +3.35, grounded to y = -1.06)
 cyl(sideRightRear,3.35,-.50,1.62,.56,.36,rubberTire,.56,24,Q);
 cyl(sideRightRear,3.35,-.50,1.81,.31,.05,wheelRim,.31,18,Q);

 const sideLeft=group(root);
 // Full left (-Z) RV flank (x = -5.66 .. +5.66, z = -1.85) — seen from Sky-Loft & Rear Veranda!
 box(sideLeft,0,1.18,-1.83,11.32,2.66,.08,armorMat,.015);
 box(sideLeft,0,.28,-1.88,11.32,.46,.04,steelMat,.01);
 // Glowing exterior panoramic windows on -Z side (matching structure.js exact coordinates)
 for(const [l,r,b,t] of [[-5.43,-3.27,.89,2.16],[-1.59,2.63,.797,2.24],[3.23,5.35,.68,2.12]]){
  const cx=(l+r)*.5,cy=(b+t)*.5,w=r-l,h=t-b;
  box(sideLeft,cx,cy,-1.878,w+.06,h+.06,.026,steelMat,.01);
  outerGlass(sideLeft,cx,cy,-1.895,w-.04,h-.04,cabinWinMat,pi)
 }
 // Front & rear heavy expedition tires on -Z side (grounded to road y = -1.06)
 for(const wx of [-3.65,3.35]){
  cyl(sideLeft,wx,-.50,-1.62,.56,.36,rubberTire,.56,24,Q);
  cyl(sideLeft,wx,-.50,-1.81,.31,.05,wheelRim,.31,18,Q)
 }

 const cabFront=group(root);
 // Armored front cab nose & wheel arch at x = -5.66 (seen from Sky-Loft looking down & K07 Terrace looking -X)
 box(cabFront,-5.72,1.12,0,.18,2.56,3.66,armorMat,.04);
 box(cabFront,-5.84,.36,0,.22,.72,3.72,steelMat,.03);
 // Front heavy tire on +Z side (x = -3.65, tucked cleanly under front fender)
 cyl(cabFront,-4.65,-.50,1.62,.56,.36,rubberTire,.56,24,Q);
 cyl(cabFront,-4.65,-.50,1.81,.31,.05,wheelRim,.31,18,Q);

 // ---------------------------------------------------------------------------
 // 3. K07 SIDE GLASS TERRACE EXTERIOR PROXY (x = -4.11..-0.82, z = +1.80..+4.72, y = -0.14..+2.38)
 //    Split into outward-facing sides & roof so looking through the open K07 door from 1F
 //    NEVER sees any interior obstruction, while Kitchen/Cockpit windows, Sky-Loft, and Rear Veranda
 //    all see the real protruding glass greenhouse/tea-room/onsen!
 // ---------------------------------------------------------------------------
 const terraceProxy=group(root,-2.465,0,1.80);
 const terLeft=group(terraceProxy),terRight=group(terraceProxy),terRoof=group(terraceProxy),terOuter=group(terraceProxy);
 // Left glass wall (local x = -1.645 -> world -4.11, facing -X)
 box(terLeft,-1.645,.16,1.46,.08,.40,2.92,steelMat,.01);
 box(terLeft,-1.645,2.28,1.46,.10,.22,2.92,steelMat,.01);
 for(const tz of [.08,2.86])box(terLeft,-1.645,1.18,tz,.14,2.38,.14,steelMat,.015);
 outerGlass(terLeft,-1.66,1.27,1.46,2.62,1.80,terraceGlassMat,-Q);
 // Right glass wall (local x = +1.645 -> world -0.82, facing +X — seen from Kitchen, Rear Veranda & Sky-Loft!)
 box(terRight,1.645,.16,1.46,.08,.40,2.92,steelMat,.01);
 box(terRight,1.645,2.28,1.46,.10,.22,2.92,steelMat,.01);
 for(const tz of [.08,2.86])box(terRight,1.645,1.18,tz,.14,2.38,.14,steelMat,.015);
 outerGlass(terRight,1.66,1.27,1.46,2.62,1.80,terraceGlassMat,Q);
 // Far outer glass wall (local z = +2.92 -> world +4.72, facing +Z)
 box(terOuter,0,.16,2.92,3.38,.36,.10,steelMat,.01);
 box(terOuter,0,2.28,2.92,3.38,.22,.12,steelMat,.01);
 outerGlass(terOuter,0,1.27,2.935,3.04,1.82,terraceGlassMat,0);
 // Dual glass skylight roof (local y = 2.36 — seen from 2F Sky-Loft looking down-right!)
 box(terRoof,0,2.35,1.46,3.38,.08,2.94,steelMat,.012);
 box(terRoof,0,2.39,1.46,.14,.05,2.82,bronzeTrim,.006);
 for(const sx of [-.75,.75])outerGlass(terRoof,sx,2.405,1.46,1.38,2.60,terraceGlassMat,0,-Q);
 // Solid dark under-chassis plinth visible from outside
 box(terRoof,0,-.12,1.46,3.40,.18,2.96,steelMat,.012);

 // ---------------------------------------------------------------------------
 // 4. 2ND-FLOOR ROOFTOP 360° SKY-LOFT EXTERIOR PROXY (x = -1.35..+2.35, z = -1.45..+1.45, y = 2.54..4.80)
 //    Visible when looking UP from 1F K07 Side Terrace or forward-up from Rear Veranda!
 // ---------------------------------------------------------------------------
 const loftProxy=group(root,.50,2.60,0);
 const LW=3.70,LD=2.90,LH=2.18,lhw=LW*.5,lhd=LD*.5;
 // Base plinth & top roof perimeter frame
 box(loftProxy,0,-.06,0,LW+.10,.14,LD+.10,steelMat,.02);
 box(loftProxy,0,LH-.02,0,LW+.08,.12,LD+.08,steelMat,.02);
 box(loftProxy,0,LH+.05,0,.12,.06,LD-.06,bronzeTrim,.006);
 // Four corner columns + warm brass mullions
 for(const sx of [-1,1])for(const sz of [-1,1]){
  box(loftProxy,sx*(lhw-.05),LH*.5,sz*(lhd-.05),.13,LH+.04,.13,steelMat,.015);
  box(loftProxy,sx*(lhw-.01),LH*.5,sz*(lhd-.01),.025,LH-.18,.025,bronzeTrim)
 }
 // Outward-facing glowing 360° glass walls & roof skylights
 outerGlass(loftProxy,0,1.12,-lhd-.01,LW-.24,1.88,loftGlassMat,pi);
 outerGlass(loftProxy,0,1.12,lhd+.01,LW-.24,1.88,loftGlassMat,0);
 outerGlass(loftProxy,-lhw-.01,1.12,0,LD-.24,1.88,loftGlassMat,-Q);
 outerGlass(loftProxy,lhw+.01,1.12,0,LD-.24,1.88,loftGlassMat,Q);
 for(const sx of [-LW*.245,LW*.245])outerGlass(loftProxy,sx,LH+.055,0,LW*.45,LD-.24,loftGlassMat,0,-Q);
 // Cast-iron wood stove exterior chimney stack rising cleanly through the Sky-Loft roof (local x=1.32, z=-0.94)
 cyl(loftProxy,1.32,LH+.36,-.94,.065,.72,steelMat,.065,14);
 cyl(loftProxy,1.32,LH+.74,-.94,.11,.05,steelMat,.03,14);

 // ---------------------------------------------------------------------------
 // 5. REAR CANTILEVERED 270° GLASS VERANDA EXTERIOR PROXY (x = +5.60..+8.06, z = -1.56..+1.74, y = -0.14..+2.38)
 //    Visible when looking BACK (+X) from 2F Sky-Loft or RIGHT (+X) from 1F K07 Side Terrace!
 // ---------------------------------------------------------------------------
 const verandaProxy=group(root,5.60,0,0);
 const VD=2.46,VZMIN=-1.56,VZMAX=1.74,VW=VZMAX-VZMIN,VCZ=(VZMIN+VZMAX)*.5,VH=2.36;
 // Cantilevered under-chassis & steel beams
 box(verandaProxy,VD*.5,-.12,VCZ,VD+.12,.14,VW+.12,steelMat,.015);
 for(const vz of [VZMIN+.22,VCZ,VZMAX-.22])box(verandaProxy,VD*.5,-.20,vz,VD+.04,.06,.08,steelMat,.006);
 // Top perimeter frame & corner columns
 box(verandaProxy,VD*.5,VH-.04,VCZ,VD+.08,.12,VW+.08,steelMat,.015);
 box(verandaProxy,VD*.5,VH+.03,VCZ,VD-.08,.05,.12,bronzeTrim,.006);
 for(const vx of [.05,VD-.04])for(const vz of [VZMIN+.05,VZMAX-.05]){
  box(verandaProxy,vx,VH*.5,vz,.13,VH+.04,.13,steelMat,.015)
 }
 // Outward-facing glowing 270° panoramic glass walls & dual roof skylights
 outerGlass(verandaProxy,VD+.01,1.20,VCZ,VW-.24,1.94,verandaGlassMat,Q);
 outerGlass(verandaProxy,VD*.5,1.20,VZMIN-.01,VD-.24,1.94,verandaGlassMat,pi);
 outerGlass(verandaProxy,VD*.5,1.20,VZMAX+.01,VD-.24,1.94,verandaGlassMat,0);
 for(const dz of [-VW*.245,VW*.245])outerGlass(verandaProxy,VD*.5,VH+.04,VCZ+dz,VD-.24,VW*.45,verandaGlassMat,0,-Q);

 batch(roofDeck);batch(sideRightFront);batch(sideRightRear);batch(sideLeft);batch(cabFront);

 const tmpCol=new T.Color(),terCol=new T.Color();
 const terThemeHex=[0xbad894,0xffa85e,0xd6cbb6];
 animators.push(()=>{
  const inLoft=typeof skyLoft!=='undefined'&&skyLoft.active;
  const inVeranda=typeof rearVeranda!=='undefined'&&rearVeranda.active;
  const inTerrace=typeof terrace!=='undefined'&&terrace.inside;
  const hideAll=!!S.travel||flight.active;
  root.visible=!hideAll;
  if(hideAll)return;

  const r=typeof activeRig==='function'?activeRig():S.rig;
  const moodIdx=r?.mood||0,dimMul=[1,.68,.38][r?.dim||0]||1;
  const glow=Math.max(.18,level)*dimMul*(.55+.45*horizon.night.value);
  tmpCol.setHex(moodHex[moodIdx]||moodHex[0]);
  cabinWinMat.emissive.copy(tmpCol);cabinWinMat.emissiveIntensity=glow*.68;
  bedSkyMat.emissive.copy(tmpCol);bedSkyMat.emissiveIntensity=glow*.56;
  loftGlassMat.emissive.copy(tmpCol);loftGlassMat.emissiveIntensity=glow*.62;
  verandaGlassMat.emissive.copy(tmpCol);verandaGlassMat.emissiveIntensity=glow*.62;
  terCol.setHex(terThemeHex[r?.terraceTheme||0]||terThemeHex[0]);
  terraceGlassMat.emissive.copy(terCol);terraceGlassMat.emissiveIntensity=glow*.54;

  // 1. Main RV Roof Deck & Exterior Flanks (visible from outside-facing rooms, NEVER blocks 1F cabin's own windows!)
  roofDeck.visible=inLoft||inTerrace||inVeranda;
  winterProxy.visible=winterRoom.enabled&&!inLoft;
  panels.visible=roofDeck.visible;panels.position.y=winterRoom.enabled?2.27:0;
  panels.position.x=winterRoom.enabled?-.052:0;
  panels.scale.x=winterRoom.enabled?.88:1;
  bedSkyProxy.visible=roofDeck.visible&&typeof rearVeranda!=='undefined'&&rearVeranda.skyEnabled;
  sideRightFront.visible=inTerrace||inLoft||inVeranda;
  sideRightRear.visible=inTerrace||inLoft||inVeranda;
  sideLeft.visible=inLoft||inVeranda;
  cabFront.visible=inLoft||inTerrace;

  // 2. K07 Side Glass Terrace Proxy (tracks live slide-out stretch via deckSeal.value!)
  const stretch=deckSeal.value;
  const terShow=stretch>.02&&!inTerrace;
  terraceProxy.visible=terShow;
  if(terShow){
   terraceProxy.scale.z=stretch;
   // Only render exterior faces visible from the viewer's side so looking through the open K07 door from 1F stays 100% clear!
   terLeft.visible=inLoft||pos.x<-4.05;
   terRight.visible=inLoft||inVeranda||pos.x>-.85;
   terRoof.visible=inLoft;
   terOuter.visible=inLoft||pos.z>4.65
  }

  // 3. 2F Sky-Loft Proxy (visible from K07 Terrace looking up, Rear Veranda looking forward-up!)
  loftProxy.visible=typeof skyLoft!=='undefined'&&skyLoft.enabled&&!inLoft;

  // 4. Rear Veranda Proxy (visible from 2F Sky-Loft looking back +X, & K07 Terrace looking right +X!)
  verandaProxy.visible=typeof rearVeranda!=='undefined'&&rearVeranda.enabled&&!inVeranda&&(inLoft||inTerrace)
 });

 return {root}
})();
