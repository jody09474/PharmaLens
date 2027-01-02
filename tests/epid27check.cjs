// Numerical questions in display order. Do not import the lab implementation.
const check=require('node:assert/strict')
const {all}=require('../scripts/build.cjs')
const expected={
 '6_20':[(3+9+12+6)/12,12/(9600/12)*1000,46/(1000-80)*100,-Math.expm1(-.1*2)],
 '6_21':[(8*5+2*25)/10,(600*20+400*80)/1000,100*12/(12+18),90/72],
 '6_22':[3600/120,100*(16*5+16*15)/(80*5+40*15),100*(105+800-700)/800,.24/.16],
 '6_23':[14-5,8*900/(400*12),6000/(150-30),(2400-1500)/12]
}
for(const [key,nums] of Object.entries(expected)){
 const u=all.find(x=>x.id==='unit'+key)
 check.equal(u.questions.length,10,key)
 check.equal(u.lab,['6_20','6_23'].includes(key)?58:59)
 check(u.refs.every((r,i)=>r[5]==='2027-01-01'&&u.body.includes('['+(i+1)+']')))
 const nq=u.questions.filter(x=>x.type==='N')
 check.equal(nq.length,nums.length,key)
 nq.forEach((q,i)=>check(Math.abs(q.value-nums[i])<=q.eps+1e-10,q.question))
}
const rows=[[3,0,0],[6,1,1],[6,0,1],[6,0,0],[6,1,0],[12,0,0]]
const time=g=>rows.filter(x=>x[1]===g).reduce((a,x)=>a+x[0],0)
check.equal(time(0)+time(1),39)
check.equal(time(0)/time(1),2.25)
check.equal((time(0)-9)/(time(1)+9),18/21)
check.equal(10*.7+60*.3,25)
check.equal(15*.7+70*.3,31.5)
check.equal(20*.75+50*.25,10*.75+80*.25)
check.equal(Number((100*9772/75880).toFixed(2)),12.88)
check.equal(Number((100*2174/3221).toFixed(1)),67.5)
console.log('Epidemiology 6.20–23: 16 numerical exercises, rates, survey and immortal-time cases OK')
