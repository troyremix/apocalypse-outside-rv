// Reuse the same game-code harness as routes-model, without simulated rendering.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=fs.readFileSync(path.join(__dirname,'routes-model.cjs'),'utf8');
const setup=base.slice(base.indexOf('const dir='),base.indexOf('const copy=')).replace('tripCost,updateRoad,','tripCost,updateRoad,incidentHeating,lossFor,');
const g=new Function('require','__dirname','fs','path','assert',setup+'\nreturn g')(require,__dirname,fs,path,assert);
let total=0,blocked=0,empty=0,replay=0;
for(const way of ['wait','aid','device'])for(const hull of [35,36,54,55,56,63,64,66,67,100])for(let power=0;power<=17;power++){
 g.s=g.newRoad();g.s.hull=hull;g.s.bag.energy=power;g.s.quiet=true;
 if(way==='device')g.s.gear.push('shutter');
 g.transact('warn','storm');const peek=g.incidentHeating(way);
 const after=Math.max(35,hull-g.lossFor(way)),cost=way==='device'?8:0;
 if(power<cost){const init=structuredClone(g.s);assert.throws(()=>g.transact('respond',way));assert.deepEqual(g.s,init);blocked++;continue}
 const left=power-cost,heat=after<55?Math.min(6,left):0,now=g.transact('respond',way);
 assert.equal(g.s.hull,after);assert.equal(peek.cost,heat);assert.equal(g.s.bag.energy,left-heat);
 const expected=after>=55?'':heat===6?'备用供暖耗电 6':heat?'备用供暖用完余电 '+heat:'储能已空，备用供暖未启动';
 assert.equal(peek.note,expected);assert.equal(now.line.includes('备用供暖'),!!expected);if(expected)assert(now.line.endsWith(expected));if(heat<6&&after<55)empty++;
 const before=structuredClone(g.s);g.transact('warn','storm');assert.equal(g.incidentHeating('wait').cost,0);g.transact('respond','wait');assert.deepEqual(before,g.s);replay++;total++
}
console.log(JSON.stringify({total,blocked,empty,replay,ok:true}))