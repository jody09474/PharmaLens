const a=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
const expected={
 '10_6':[720000/300,(16800-10500)/(1.55-1.2),43752.68-43760,4*2*3],
 '10_7':[27*900/(54*600),74-91,Math.exp((Math.log(.8)+Math.log(1.8))/2),1e4*(.04-.7*.04)],
 '10_8':[100*18/(18+117),14-19-3,31+4-22,100*(35/500)]
}
const fn=path.resolve(__dirname,'methods27.js')
const src=fs.readFileSync(fs.existsSync(fn)?fn:path.resolve(__dirname,'../content/methods27.js'),'utf8')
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
a.equal(Math.round(93764/.898*100),10441425)
a.equal(Math.round(86162/1.320*100),6527424)
a.equal(Math.round((482/2104)/(1110/4321)*1e5),89179)
a.equal(Math.round((482/2104-1110/4321)*1e4),-278)
const diffs=[]
for(let u=0;u<=20;u++)for(let v=0;v<=5;v++)diffs.push(100*((30+u)/200-(40+v)/200))
a.ok(Math.abs(Math.min(...diffs)+7.5)<1e-9)
a.ok(Math.abs(Math.max(...diffs)-5)<1e-9)
