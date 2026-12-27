const fs=require('node:fs'),assert=require('node:assert/strict'),T=require('three');
const part=(name,a,b)=>{const txt=fs.readFileSync(require('node:path').join(__dirname,'../..',name),'utf8');return txt.slice(txt.indexOf(a),txt.indexOf(b))};
const source=part('src/core/materials.js',' const pillowCover',' function blanket')+part('src/cabin/furniture.js',' function collectTextile',' function deskParts')+part('src/cabin/furniture.js',' const tints',' let style=')+`
const materials=new Map(),lin=new T.Texture(),check=new T.Texture(),group=()=>new T.Group(),tau=2*Math.PI,rng=()=>.25,mesh=(o,g,m)=>o.add(new T.Mesh(g,m)),rod=()=>{},tube=()=>{},lerp=T.MathUtils.lerp,stitch={};
const [pale,taupe,sage,plaid]=[0xf5ede3,0xb7aca3,0x69736c,0xf9ecde].map((color,i)=>new T.MeshStandardMaterial({color,map:i===3?check:lin}));
for(const m of [pale,taupe,sage,plaid]){
 const o=pillow(null,0,0,0,.46,.39,.23,m);
 o.add(new T.Mesh(new T.BufferGeometry(),m));collectTextile(o);
 assert.equal(materials.get(m).amt,materials.get(pillowCover.get(m)).amt);
 for(const style of [1,2,0]){
  for(const [n,v] of materials)tintCloth(n,v.base,style,v.amt);
  assert(m.color.equals(pillowCover.get(m).color));
  assert.equal(!style,m.color.equals(materials.get(m).base))
 }
}
console.log('PASS four fabric pairs, 3 colour changes');`;
Function('T','assert',source)(T,assert)
