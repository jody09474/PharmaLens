const fs = require('fs'),vm = require('vm'),assert=require('node:assert/strict')
const ids=[],paras=new Set(),questions=new Set(),nums=[]
vm.runInNewContext(fs.readFileSync('./statistics.js','utf8'),{chapter:(key,en,goal,base,lab,links,body,test)=>{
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
const expected = [
  3/6*100,4/(2+3+5)*100,(40-27)/40*100,
  (13+17)/2, 40+.25*(80-40),(25*40+75*80)/100,.3*240,
  ((3-5)**2+(7-5)**2)/2,14/Math.sqrt(49),3**2,1.5*Math.sqrt(64),
  54/(54+36)*100,.04*.75*100,980/(980+20)*100,2000*(.05*.8+.95*.1),
  4*.25*.75**3,100*(1-.8**8),50*.10*.90,6*5/2,
  (84-90)/4,18/Math.sqrt(36),100*(.97725-.84134),(10/2)**2,
  (53-50)/(12/Math.sqrt(64)),100*(1-.28),1-.968,100*(1-.95**4)]
assert.equal(nums.length,expected.length)
nums.forEach(([key,n,a,d],j)=>assert(Math.abs(expected[j]-a)<d,key+' '+n))
console.log(nums.length,'verified')
