const assert=require('node:assert/strict')
const {all,ctx}=require('../scripts/build.cjs')
const expected={
 '9_1':[1472+450+13,240/320*100,160-130*.6,(100-40)/500*100],
 '9_2':[60100/664,62-58,80+25-10,4/2**4*100],
 '9_3':[(1-.75)*12,50000*.18-7600,5000*.12*(11000-8000),(3*6000+10000)/4]
}
for(const [k,answers] of Object.entries(expected)){
 const x=all.find(t=>t.id==='unit'+k),numeric=x.questions.filter(q=>q.type==='N')
 assert.equal(numeric.length,answers.length)
 for(const [i,q] of numeric.entries())assert(Math.abs(q.value-answers[i])<=q.eps+1e-9,k+' '+q.question)
 assert(x.refs.every((r,i)=>x.body.includes('['+(i+1)+']')&&r[5]==='2026-12-31'))
 console.log(k,x.questions.length,numeric.length,x.refs.length)
}
assert.equal(1472+1328+515+16,3331)
assert.equal(368+233,601)
assert.equal(Math.round(601/664*100),91)
assert.equal((45*.8**8*.2**2*100).toFixed(2),'30.20')
assert.equal(6000*6000+2000*10000+2000*12000-7600*10000,4000000)
for(const [id,inputs,label] of [[49,[200,120,30],'70.59%'],[49,[200,130,20],'65%'],[25,[10,.8,8],'30.2%'],[25,[4,.5,3],'25%'],[7,[10000,.2,10000,12000],'4000000'],[7,[10000,.2,7600,12000],'8800000']]){
 const result=ctx.labs[id][4](...inputs)
 assert(result.replaceAll(',','').includes(label),result.slice(0,200))
}
