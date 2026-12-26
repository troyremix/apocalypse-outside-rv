// Reuse the real transaction and save/reload harness without running the routes suite.
'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
const setup=base.slice(base.indexOf('const dir='),base.indexOf('const report='));
const {g,act,fresh,saved,roundtrip}=new Function('require','__dirname','fs','path','assert',
 setup+'\nreturn {g,act,fresh,saved,roundtrip}')(require,__dirname,fs,path,assert);
const recipes={
 stew:[{food:2,water:1},42,12],bun:[{food:2,energy:3},57,22],
 pie:[{food:1,green:2,energy:4},90,55],salad:[{green:2,water:1},48,30]
};
function reject(...args){
 const before=structuredClone(g.s),disk=saved();
 assert.throws(()=>act(...args));assert.deepEqual(g.s,before);assert.deepEqual(saved(),disk)
}
function cook(id){
 const bag={...g.s.bag},{cooked,turn,hour,boxedDish}=g.s;
 for(const [k,n] of Object.entries(recipes[id][0]))bag[k]-=n;
 act('cook',id);assert.deepEqual(g.s.bag,bag);
 assert.deepEqual([g.s.cooked,g.s.turn,g.s.hour,g.s.dish,g.s.boxedDish],[cooked+1,turn+1,hour+1,id,boxedDish])
}
function move(verb,dish,boxedDish){
 const before=structuredClone(g.s);
 act(verb);
 assert.deepEqual(g.s,{...before,dish,boxedDish,boxedDay:boxedDish?before.day:0,log:g.s.log});
 reject(verb);roundtrip()
}
function eat(id,boxedDish){
 const [,food,morale]=recipes[id],before=structuredClone(g.s);
 assert.equal(before.dish,id);act('eat');
 assert.deepEqual(g.s,{...before,dish:'',boxedDish,hunger:Math.min(100,before.hunger+food),
  spirit:Math.min(100,before.spirit+morale),agenda:{...before.agenda,ate:true},log:g.s.log});
 reject('eat');roundtrip()
}
fresh();assert.equal(g.s.boxedDish,'');reject('packMeal');reject('unpackMeal');
act('cook','stew');
for(const v of [2,3]){
 const old={...saved(),v};delete old.boxedDish;
 const restored=g.validateRoad(old);assert.equal(restored.boxedDish,'');assert.equal(restored.dish,'stew')
}
for(const boxedDish of ['ration','unknown','constructor',null,0,false,{},['stew']])
 assert.throws(()=>g.validateRoad({...saved(),boxedDish}));
move('packMeal','','stew');g.s.bag.food=0;g.updateRoad();reject('cook','stew');
move('unpackMeal','stew','');eat('stew','');
// Two portions of the same recipe are valid when both were paid for.
for(const first of Object.keys(recipes))for(const second of Object.keys(recipes)){
 fresh();Object.assign(g.s,{quiet:true,gear:['bench','oven','garden'],hunger:10,spirit:12});
 g.s.bag.green=4;g.updateRoad();
 cook(first);move('packMeal','',first);reject('eat');
 cook(second);reject('packMeal');reject('unpackMeal');reject('cook',second);roundtrip();
 act('linger','day');assert.equal(g.s.day,2);roundtrip();
 act('go',1);assert.equal(g.s.site,1);roundtrip();
 assert.deepEqual([g.s.dish,g.s.boxedDish,g.s.cooked,g.s.legs],[second,first,2,1]);
 eat(second,first);move('unpackMeal',first,'');eat(first,'');reject('unpackMeal');
 assert.equal(g.s.cooked,2)
}
fresh();g.s.gear=['bench','oven'];g.s.bag.green=1;g.updateRoad();
cook('stew');move('packMeal','','stew');act('cook','ration');
assert.deepEqual([g.s.dish,g.s.boxedDish],['','stew']);reject('packMeal');roundtrip();
console.log('PASS 16 meal pairs, costs, overnight travel, single consumption, conflicts, legacy and invalid saves');
