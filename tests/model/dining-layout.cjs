'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const {defaultDining,diningBlock,restoreDining}=require('../../src/systems/settlements.mjs');
const original={lamp:[-576,-1156],tray:[-364,-1154]};
const lampRight={...original,lamp:[559,-1156]},trayRight={...original,tray:[561,-1144]};
const blocked=[
 {lamp:[-650,-1156]}, {tray:[640,-1110]}, // The centre is on the table but the base would hang over its edge.
 {lamp:[559,-1320]}, {tray:[553,-820]},
 {lamp:[0,-1046]}, {tray:[0,-1046]}, // Empty and occupied place settings both reserve the same space.
 {lamp:[-452,-903]}, {tray:[-378,-944]}, // Folded napkins.
 {lamp:[367,-936]}, {tray:[367,-944]}, // Mug and coaster.
 {lamp:[571,-967]}, {tray:[553,-1110]}, // Clear of the mug, but in the hand path.
 {tray:[-553,-1154]}, {lamp:[545,-1140],tray:[553,-1110]}
].map(change=>({...original,...change}));
const malformed=[null,false,0,[],{}, {lamp:original.lamp}, {...original,rotation:1},
 {...original,lamp:['-576',-1156]}, {...original,tray:[-364.1,-1154]},
 {...original,lamp:[-576,-1156,0]}, {...original,tray:[Number.MAX_SAFE_INTEGER+1,-1154]}];

test('dining furniture respects the rim, place setting, napkins, mug and the other object',()=>{
 assert.deepEqual(defaultDining(),original);
 assert.deepEqual(restoreDining(undefined),original);
 for(const layout of [original,lampRight,trayRight]){
  assert.equal(diningBlock(layout),'');
  const copy=restoreDining(layout);
  assert.deepEqual(copy,layout);
  assert.notEqual(copy.lamp,layout.lamp);assert.notEqual(copy.tray,layout.tray)
 }
 for(const layout of blocked)assert.match(diningBlock(layout),/[\u4e00-\u9fff]/,JSON.stringify(layout));
 for(const layout of [...malformed,...blocked])assert.throws(()=>restoreDining(layout),JSON.stringify(layout))
});

test('old trips, removal, overnight travel and reload preserve the dining layout independently of the desk',()=>{
 // Reuse the game transactions and in-memory browser storage from the route tests.
 const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
 const setup=base.slice(base.indexOf('const dir='),base.indexOf('const report='));
 const {g,act,fresh,saved,roundtrip}=new Function('require','__dirname','fs','path','assert',
  setup+'\nreturn {g,act,fresh,saved,roundtrip}')(require,__dirname,fs,path,assert);
 fresh();assert.deepEqual(g.s.diningLayout,original);
 g.s.quiet=true;g.s.deskPose=[[0,2,1],[0,0,1]];
 act('rig','craft:winterroom');act('rig','craft:winterseat');act('cook','stew');
 const before=saved();
 for(const v of [2,3]){
  const old={...before,v};delete old.diningLayout;
  const trip=g.validateRoad(old);
  assert.deepEqual(trip.diningLayout,original);assert.equal(trip.dish,'stew');
  assert.deepEqual(trip.deskPose,before.deskPose);assert.deepEqual(trip.rig,before.rig)
 }
 for(const diningLayout of [...malformed,...blocked])assert.throws(()=>g.validateRoad({...before,diningLayout}));
 assert.deepEqual(saved(),before);
 g.s.diningLayout=structuredClone(trayRight);g.updateRoad();roundtrip();
 for(const op of ['toggle:winterseat','toggle:winterroom','toggle:winterroom','toggle:winterseat']){
  act('rig',op);roundtrip();assert.deepEqual(g.s.diningLayout,trayRight)
 }
 act('linger','day');roundtrip();act('go',1);roundtrip();
 assert.deepEqual([g.s.day,g.s.site,g.s.dish],[2,1,'stew']);
 assert.deepEqual(g.s.diningLayout,trayRight);assert.deepEqual(g.s.deskPose,before.deskPose)
});
