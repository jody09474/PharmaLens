// Independently verify causal pathway exercises and worked examples without reading generated answers.
const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const source=fs.existsSync(path.join(__dirname,'causal27.js'))?'causal27.js':'../content/causal27.js'
const arcs=['SD','DA','SA','SY','DY','AY']
const routes=(start,seen='')=>start==='Y'?[seen+start]:arcs.filter(edge=>edge.includes(start)).flatMap(edge=>{
 const to=edge.replace(start,'')
 return seen.includes(to)?[]:routes(to,seen+start)
})
const days=(t,n)=>Array.from({length:n},(_,i)=>i+t)
const ans={
 '8_11':[routes('A').filter(x=>arcs.includes(x[1]+'A')).length,100*12/(12+48),30*.25+70*.05,(-10*2-5*8)/10],
 '8_12':[100*180/(180+60),(35*.4+65*.1)-(65*.4+35*.1),(.8/.4)/(.5/.3),9-12],
 '8_13':[100/(100-90),70*3/20+30*6/15,(2*9+8)/10,1/((1/6)**2*2+(4/6)**2)],
 '8_14':[days(-205,40).filter(d=>d>=-180&&d<0).length,850-(120+70+10),100*(28/400-25/500),[.47,.55,.66].filter(x=>Math.abs(x-.52)<=.04).length]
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
a.equal(count,16)
const eq=(x,y)=>a.ok(Math.abs(x-y)<1e-9)
eq(.5*((16/80-6/20)+(1/20-8/80)),-.075)
eq(((200*.10+225*.30)/425-(25*.10+200*.30)/225)*100,-7.18954248366013)
eq((.2*.18+.8*.08)-(.6*.20+.4*.1),-.06)
eq((6*1.25+4*4-3*5-15*4/3)/100,-.115)
eq(30/600-26/650,.01)
