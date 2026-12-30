const fs = require('fs'),vm = require('vm'),assert=require('node:assert/strict')
const ids=[],paras=new Set(),questions=new Set(),nums=[]
vm.runInNewContext(fs.readFileSync('./content/nextstats.js','utf8'),{chapter:(key,en,goal,base,lab,links,body,test)=>{
assert(!ids.includes(key));ids.push(key)
const lines=body.trim().split('\n').filter(x=>x[0]!=='#'),han=lines.join('').match(/\p{Script=Han}/gu).length
const qs=test.split('\n').map(s=>s.split('|'))
console.log(key,han,'汉字',lines.length,'段',qs.length,'题',links.length,'来源')
assert(qs.length>=10 && links.length>=3)
for(const row of links)assert(row.length===5 && row.every(x=>x.length>0) && row[1].startsWith('https://'))
for(const p of lines){assert(p && !paras.has(p));paras.add(p)}
for(const [i,q] of qs.entries()){
const [t,stem,ans]=q
assert(!questions.has(stem));questions.add(stem)
assert(q.length===({S:7,M:8,N:6})[t] && q.every(x=>x.length>0),q)
if(t==='M')assert(/^(AB|AC|AD|BC|BD|CD|ABC|ABD|ACD|BCD|ABCD)$/.test(ans))
if(t==='N'){assert(Number.isFinite(+ans) && +q[3]>0);nums.push([key,i+1,+ans,+q[3]])}
else assert(new Set(q.slice(-5,-1)).size===4)
}
}})
console.log(nums)
const expect=[
12/240*100,.5*Math.exp(-.5),.22404*3/3,(1-5*Math.exp(-2))*100,
Math.ceil((1.96*8/2)**2),Math.sqrt(2*12**2/72),Math.ceil(90/.8),1/.5**2,
13.5-17.2,Math.sqrt(8**2/16+5**2/25),(6-2)/1.6,-2.01-(-1.86)]
assert.equal(expect.length,nums.length)
nums.forEach(([key,n,a,d],j)=>assert(Math.abs(expect[j]-a)<d,key+' '+n))
console.log(nums.length,'verified')
