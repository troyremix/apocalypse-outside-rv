'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {bedPreferences}=require('../../src/systems/rv-mods.mjs');
const night={lights:true,mood:0,dim:2,blinds:false,shade:false};
const personal={lights:false,mood:3,dim:1,blinds:true,shade:true};
const invalid=[null,0,true,[],{},'0',{...night,mode:5},{...night,dim:3},{...night,dim:-1},
 {...night,dim:'0'},{...night,dim:.5},{...night,mood:4},{...night,mood:-1},{...night,mood:null},
 {...night,mood:'0'},{...night,blinds:0},{...night,shade:1},{...night,lights:1}];

test('bedside preferences preserve the last brightness even with lamps off',()=>{
 assert.deepEqual(bedPreferences(),night);
 for(let mood=0;mood<4;mood++)for(let dim=0;dim<3;dim++)for(let n=0;n<8;n++){
  const pref={lights:!!(n&1),mood,dim,blinds:!!(n&2),shade:!!(n&4)};
  const value=bedPreferences(pref);
  assert.deepEqual(value,pref);assert.notEqual(value,pref)
 }
 for(const item of invalid)assert.throws(()=>bedPreferences(item),/床边/)
});

test('v2 and v3 trips, damage checks, packing the skylight and sleeping preserve independent settings',()=>{
 const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
 const setup=base.slice(base.indexOf('const dir='),base.indexOf('const report='));
 const {g,act,fresh,saved,roundtrip}=new Function('require','__dirname','fs','path','assert',
  setup+'\nreturn {g,act,fresh,saved,roundtrip}')(require,__dirname,fs,path,assert);
 fresh();g.s.quiet=true;act('rig','craft:bedskylight');
 const original=saved();
 for(const v of [2,3]){
  const old={...original,v};delete old.bedPreset;delete old.skyShade;
  const s=g.validateRoad(old);
  assert.deepEqual(s.bedPreset,night);assert.equal(s.skyShade,false);
  assert.deepEqual(s.rig,original.rig);assert.deepEqual(s.bag,original.bag)
 }
 for(const bedPreset of invalid)assert.throws(()=>g.validateRoad({...original,bedPreset}));
 for(const skyShade of [null,1,'true',[],{}])assert.throws(()=>g.validateRoad({...original,skyShade}));
 assert.deepEqual(saved(),original);
 Object.assign(g.s,{skyShade:true,bedPreset:{...personal,shade:false}});
 g.updateRoad();roundtrip();
 for(const [op,ref] of [['rig','toggle:bedskylight'],['nap'],['rig','toggle:bedskylight'],['sleep']]){
  act(op,ref);roundtrip();assert.deepEqual(g.s.bedPreset,{...personal,shade:false});
  assert.equal(g.s.skyShade,true);assert.equal(g.s.lights,original.lights);assert.equal(g.s.blinds,original.blinds)
 }
});
