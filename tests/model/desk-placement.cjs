const test=require('node:test'),assert=require('node:assert/strict');
test('desk offsets respect the usable strip, reserved lamp, rotations, storage and old saves',async()=>{
 const {deskPoint,zeroDesk,deskFits,restoreDesk}=await import('../../src/systems/settlements.mjs');
 const plan=[1,2,4,5,7,8],flat=zeroDesk(),moved=[[0,2,1],[0,0,1]];
 assert.deepEqual(restoreDesk(plan,undefined),flat);
 assert.deepEqual(restoreDesk(plan,moved),moved);
 assert.equal(deskPoint(1,moved[0])[1],-1.494);
 for(const pose of [[0,0,24],[0,.3,0],['0',1,1],[0,0,-1],[0,7,0],[-2,0,0],[3,0,0],[0,3,3]]){
  assert.deepEqual(restoreDesk(plan,[pose,flat[1]]),flat,JSON.stringify(pose))
 }
 assert.equal(deskFits([1,0,4,5,7,8],moved),false);
 assert.equal(deskFits([1,2,3,5,7,8],[flat[0],[4,0,0]]),false);
 for(let i=0;i<6;i++)for(let j=0;j<6;j++)for(let k=0;k<6;k++){
  if(new Set([i,j,k]).size<3)continue;
  const layout=Array(6).fill(0);layout[i]=1;layout[j]=2;layout[k]=3;
  assert.equal(deskFits(layout,flat),true)
 }
});
