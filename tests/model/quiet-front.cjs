const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const base=fs.readFileSync(path.join(__dirname,'routes.cjs'),'utf8');
const setup=base.slice(base.indexOf('const dir='),base.indexOf('const copy='));
const g=new Function('require','__dirname','fs','path','assert',setup+'\nreturn g')(require,__dirname,fs,path,assert);
// Weather clocks own the protected viewing interval. Resuming random events
// must neither interrupt an active front nor protect a completed one.
const result=[];
for(const [name,wet,snowTime,watch] of [
 ['snow-ended',false,1800,false],['snow-active',false,876,true],
 ['rain-playing',true,0,true],['rain-normal',true,0,false]
]){
 g.s=g.newRoad();Object.assign(g.s,{wet,snowTime,weatherWatch:watch,shower:490});
 g.transact('quiet');g.transact('quiet');
 const protectedNow=g.s.weatherWatch;
 for(let i=0;i<3;i++)g.transact('power');
 result.push({name,protectedNow,event:!!g.s.event,expected:watch});
}
console.table(result);
for(const r of result){assert.equal(r.protectedNow,r.expected,r.name);assert.equal(r.event,!r.expected,r.name)}
