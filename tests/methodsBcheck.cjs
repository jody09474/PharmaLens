const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const expected={
 '10_9':[(12-3)*60-90,39.8-34.2,100*(20/250-24/400),Math.ceil(1/(.11-.075))],
 '10_10':[4*3/2,900-.015*5e4,480/.008,(4*20-130)/5],
 '10_11':[72/.4,(55-80)*5,36*12-50*7,(285-260)-(230-190)]
}
const fn=path.resolve(__dirname,'methodsB.js')
const src=fs.readFileSync(fs.existsSync(fn)?fn:path.resolve(__dirname,'../content/methodsB.js'),'utf8')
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

a.equal(Math.round(51/.5191*100),9825)
a.equal((40-60)*6+40*(10-6),40)
a.deepEqual([350,320].map(y=>400-(360+y-300)),[-10,20])
