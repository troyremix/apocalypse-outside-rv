'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const T=require('three'),{mergeGeometries}=require('three/addons/utils/BufferGeometryUtils.js');
const crowd=require('../../src/systems/roadside-crowd.mjs'),road=require('../../src/systems/layby-days.mjs');
const read=id=>fs.readFileSync(path.join(__dirname,'../../src/encounters',id+'.js'),'utf8');
const wet=read('flood-rescue');
const height=vm.runInNewContext('('+wet.slice(wet.indexOf('function height('),wet.indexOf('// A caged Fresnel')).trim()+')');
const shore=vm.runInNewContext(read('foreshore')+'\ntidalWalk',{
 T,mergeGeometries,dayPlanMod:{crowd},Q:Math.PI/2,rescueLight:{value:new T.Vector3()},floatLine:{height}
});
function scene(){
 const parent=new T.Group(),deck=new T.Group(),dry=new T.ShaderMaterial();
 const u={tidalSide:{value:0},seaLevel:{value:-.4},windNow:{value:.72},tide:{value:0},washCenter:{value:.24},burst:{value:0}};
 deck.add(new T.Mesh(new T.BoxGeometry(),dry));
 const api=shore.init(parent,deck,u,'');
 return {marks:parent.children[0],deck:deck.children[0],dry,u,...api}
}

test('the same tide can reach only one of two simultaneous footfalls',()=>{
 assert.equal(crowd.heelWater(.001),0);assert.equal(crowd.heelWater(.095),1);
 const {u,set,plant}=scene();
 for(const side of [-1,1]){
  const n=side===1?1:5;
  set(side,0);
  let crossed=0,fresh=0,under=0;
  for(const day of [1,4,100]){
   const {rise}=road.conditions(n,day);
   for(let frame=0;frame<600;frame++){
    const t=frame/30;
    u.seaLevel.value=road.surfaceLevel(rise,0,t);
    const a=plant(side*4,-3.33,.7,t),b=plant(side*5.1,-4.77,.7,t);
    if(day===1&&Math.abs(a-b)>.25)crossed++;
    if(day===1&&a===0)fresh++;
    if(day===4&&a>0&&a<1)under++;
    if(day===100)assert(a===1&&b===1)
   }
  }
  assert(crossed>25&&fresh>60&&under>70,[n,crossed,fresh,under].join('/'))
 }
});

test('contact rings stay at their heels and are released on exit, reversal or deep water',()=>{
 const {marks,deck,dry,u,set,plant}=scene(),m=new T.Matrix4();
 set(1,0);assert.notEqual(deck.material,dry);
 u.seaLevel.value=-.67;assert.equal(plant(4,-5,0,0),0);assert.equal(marks.count,0);
 u.seaLevel.value=-.222;
 assert(plant(4,-5,.72,.5)>0);
 assert.equal(marks.count,1);assert(marks.visible);marks.getMatrixAt(0,m);
 assert.deepEqual([m.elements[12],m.elements[14],m.elements[3]],[4,-5,.5]);
 assert(m.elements[7]>0&&m.elements[7]<=1);
 set(1,1.61);assert(marks.visible);set(1,1.64);assert(!marks.visible);
 for(let i=0;i<100;i++)plant(4+i/50,-5,.72,2+i/20);
 assert.equal(marks.count,24);assert(marks.instanceMatrix.array.every(Number.isFinite));
 set(-1,7);assert.equal(marks.count,0);
 u.seaLevel.value=.3;assert.equal(plant(-4,-5,0,7),1);assert.equal(marks.count,0);
 u.seaLevel.value=-.22;plant(-4,-5,0,8);assert.equal(marks.count,1);
 set(0,8.05);assert(!marks.visible);assert.equal(marks.count,0);assert.equal(deck.material,dry)
});
