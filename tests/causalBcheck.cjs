// Independently verify causal pathway exercises and worked examples without reading generated answers.
const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.existsSync(path.join(__dirname,'causalB.js'))?'causalB.js':'../content/causalB.js'
const ans={
 '8_16':[7-2.5,(3/60/(4/60))/(3/40/(4/80)),3*1000/150,2/50/(3/100)],
 '8_17':[(180-63)/180,1/(1+Math.exp(Math.log(4))),80*(1-.6),(.5/.5)/(.2/.8)],
 '8_18':[Math.min(...[.59,.66,.73].map(p=>Math.abs(.61-p))),.2*1.35,[1,2,4].reduce((sum,k)=>sum+1/k,0),((8-(3+7)/2)+(12-13))/2]
}
let count=0
vm.runInNewContext(fs.readFileSync(path.join(__dirname,source),'utf8'),{chapter:(id,en,goal,base,lab,refs,body,q)=>{
 const items=q.trim().split('\n').map(s=>s.split('|'))
 const digits=body.split('\n').filter(l=>!l.startsWith('#')).join('').replace(/[^\u4e00-\u9fff]/g,'').length
 a.ok(digits>=2000);a.equal(items.length,10);a.ok(refs.length>=3)
 refs.forEach((r,i)=>{a.equal(r.length,5);a.ok(body.includes('['+(i+1)+']'));a.ok(/^https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/\d+\/$/.test(r[1]))})
 items.forEach(t=>{a.equal(t.length,({S:7,M:8,N:6})[t[0]]);a.ok(t.at(-1).length>=12);if(t[0]==='M')a.match(t[2],/^(AB|AC|AD|BC|BD|CD|ABC|ABD|ACD|BCD)$/)})
 const num=items.filter(x=>x[0]==='N')
 a.equal(num.length,ans[id].length)
 num.forEach((x,i)=>a.ok(Math.abs(+x[2]-ans[id][i])<=+x[3]+1e-10,x[1]))
 count+=num.length
 console.log(id,digits,items.length,num.length)
}})
a.equal(count,12)
const eq=(x,y)=>a.ok(Math.abs(x-y)<1e-9)
const times=[5,4,2,5],starts=[2,1,Infinity,Infinity],sum=items=>items.reduce((a,b)=>a+b)
const treated=sum(times.map((t,i)=>Math.max(0,t-starts[i])))
eq(treated,6)
eq((sum(times)-treated)/treated*(1-3/10)/(1+3/6),7/9)
const odds=(k,n)=>k/(n-k)
eq(odds(90,120)/odds(20,80),9)
eq(1/(1+Math.exp(-Math.log(1/3)-Math.log(9))),.75)
const match=order=>{
 let pool=[.50,.44,.71],out=[]
 for(const p of order){
  pool.sort((a,b)=>Math.abs(a-p)-Math.abs(b-p))
  if(Math.abs(pool[0]-p)<=.05)out.push(pool.shift())
 }
 return out
}
a.deepEqual(match([.48,.54]),[.50])
a.deepEqual(match([.54,.48]),[.50,.44])
const z=p=>Math.log(p/(1-p))
a.ok(z(.53)-z(.5)<.16&&z(.93)-z(.90)>.16)
eq((800+1000-(600+700)/2-1100)/2,25)
