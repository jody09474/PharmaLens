const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const expected={
 '10_12':[Math.ceil((1.96/.04)**2*.2*.8),210/(.7*.8*.75),Math.max(8,5)+10+6+3,12*60-60*7-15*12],
 '10_13':[83-34-27-19,1200*.7,100*600*.6/(900*.4+600*.6),100*(42/120-40/80)],
 '10_14':[100*.75**2,8000*(1+.7)/2,.8*((1+.75)/2+.9),(1+4*.7+.55)/3]
}
const fn=path.resolve(__dirname,'methodsC.js')
const src=fs.readFileSync(fs.existsSync(fn)?fn:path.resolve(__dirname,'../content/methodsC.js'),'utf8')
const seen=new Set()
vm.runInNewContext(src,{chapter:(k,en,goal,base,lab,refs,body,q)=>{
 a.ok(!seen.has(k)&&expected[k]);seen.add(k)
 const n=body.replace(/^#.*$/gm,'').replace(/[^\u4e00-\u9fff]/g,'').length
 a.ok(n>=2000, k+' '+n)
 const qs=q.trim().split('\n').map(x=>x.split('|'))
 a.equal(qs.length,10)
 a.ok(refs.length>=3)
 refs.forEach(([name,url,date,topic,scope],i)=>{a.ok(name&&/^https:/.test(url)&&date&&topic&&scope&&body.includes('['+(i+1)+']'))})
 for(const line of qs){a.equal(line.length,({M:8,S:7,N:6})[line[0]]);a.ok(line.every(Boolean));a.ok(line.at(-1).length>=20)}
 const numeric=qs.filter(q=>q[0]==='N')
 a.equal(numeric.length,expected[k].length)
 numeric.forEach((q,i)=>a.ok(Math.abs(+q[2]-expected[k][i])<=+q[3]+1e-9,q[1]))
 console.log(k,lab,n,qs.length,numeric.length)
}})
a.equal(seen.size,3)


const plan=[180,144].map(n=>Math.ceil(385/(n/500)))
a.deepEqual(plan,[1070,1337])
a.deepEqual(plan.map(n=>Math.ceil(n/50)+6+12+3+4),[47,52])
const kept=[.2,.6,.8,.8].map(p=>2500*p)
a.equal(100*(kept[3]/(kept[2]+kept[3])-kept[1]/(kept[0]+kept[1])),-25)
const s=[1,.8,.64],area=(s[0]+s[1])/2+(s[1]+s[2])/2
a.ok(Math.abs(.8*area-1.296)<1e-10)
a.equal(Math.round(10000*area),16200)
a.equal(Math.round((1+4*.8+.64)*1e6/3),1613333)
