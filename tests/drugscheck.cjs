const fs=require('fs'), vm=require('vm'), assert=require('assert')
const path=require('node:path')
const root=path.resolve(__dirname, '..')
const med=fs.existsSync(path.join(root,'med','labs.js'))?path.join(root,'med'):root
const source=fs.existsSync(path.join(__dirname,'drugs.js'))?path.join(__dirname,'drugs.js'):path.join(med,'content','drugs.js')
const items=[],stems=new Set(),paras=new Set()
vm.runInNewContext(fs.readFileSync(source,'utf8'),{chapter:(...a)=>items.push(a)})
for (const [k,en,goal,pre,lab,refs,b,t] of items){
 const clean=b.split('\n').filter(s=>s.trim()&&!s.startsWith('#'))

 for(const s of clean){assert(!paras.has(s));paras.add(s)}
 assert(refs.length>=3&&refs.every(a=>a.length===5&&a.every(Boolean)&&a[1].startsWith('https://')))
 for (const s of t.trim().split('\n')) {
  const a=s.split('|');assert.equal(a.length,{N:6,M:8,S:7}[a[0]],s)
  assert(!stems.has(a[1])&&a.at(-1).length>=30,s);stems.add(a[1])
  if(a[0]==='N'){assert(Number.isFinite(+a[2])&&+a[3]>=0&&a[4].length,s)}
  else {assert(new Set(a.slice(-5,-1)).size===4,s);if(a[0]==='M')assert(/^[A-D]{2,4}$/.test(a[2])&&[...new Set(a[2])].sort().join('')===a[2],s)}
 }
}
const labs=vm.runInNewContext(['math','labs','advanced'].map(f=>fs.readFileSync(path.join(med,f+'.js'),'utf8')).join('\n')+'\nlabs')
const checks=[
 ['1_10',22,[3/4*100,90+8,54/72*100],['ACD','BD']],
 ['1_11',26,[228/240*100,1/1.2,100*Math.exp(1.645*.08)],['AC','ABD']],
 ['1_12',7,[(53/202-61/206)*100,800*.25*(15600-18000),150*(4000*.5-600)-60000],['ACD','BC']],
 ['1_13',23,[125*8*3/1000,60/4*80*3,(180+420)/(12+48),500*40*10/1000],['ABC','BD']]
]
assert.equal(items.length,checks.length)
let num=0,single=0,multiple=0,refsTotal=0
for(const [j,[key,en,goal,base,lab,refs,body,qs]] of items.entries()){
 const [expected,idx,nums,masks]=checks[j]
 assert.equal(key,expected);assert.equal(lab,idx)
 assert(base.length>0&&goal&&en&&labs[lab])
 assert.equal(new Set(refs.map(r=>r[1])).size,refs.length)
 assert(refs.every((r,j)=>body.includes('['+(j+1)+']')))
 const count=body.replace(/^#.*$/gm,'').replace(/[^\u4e00-\u9fff]/g,'').length
 assert(count>=2000,key+' insufficient Han count '+count)
 refsTotal+=refs.length
 const q=qs.trim().split('\n').map(line=>line.split('|'))
 assert.equal(q.length,10)
 const multi=q.filter(a=>a[0]==='M')
 assert.deepEqual(multi.map(a=>a[2]),masks)
 multiple+=multi.length
 const values=q.filter(a=>a[0]==='N')
 assert.equal(nums.length,values.length)
 values.forEach((a,i)=>assert(Math.abs(nums[i]-Number(a[2]))<=Number(a[3])+1e-8,a[1]))
 num+=values.length
 single+=q.filter(a=>a[0]==='S').length
 console.log(key,count,'Han excluding headings')
}
const cases=[
 [22,[100,80,60,45],['已到货　45 · 占起点 45%','比上层少 15 · 条件比例 75%']],
 [22,[100,80,60,54],['已到货　54 · 占起点 54%','比上层少 6 · 条件比例 90%']],
 [26,[0,1,-1.645,1.645],['区间概率 90%']],
 [26,[0,1,-1.96,1.96],['区间概率 95%']],
 [7,[500,.4,30000,24000],['年度增支 -1,200,000 元']],
 [7,[500,.4,30000,25200],['年度增支 -960,000 元']],
 [23,[2,4,6,8,10],['均值 6 · 中位数 6']],
 [23,[2,4,6,8,10000],['均值 2,004 · 中位数 6']]
]
for(const [idx,args,expect] of cases){
 const html=labs[idx][4](...args)
 assert(expect.every(s=>html.includes(s)),idx+' '+html.slice(0,400))
}
assert.equal(70+6*2+4,86)
assert.equal(70/80*100,87.5)
for(const [se,expected] of [[.10,[84.83,117.88]],[.15,[78.13,127.99]]]){
 assert.deepEqual([-1,1].map(s=>+(100*Math.exp(s*1.645*se)).toFixed(2)),expected)
}
assert.equal(500*.4*(6000-1200)-100000,860000)
assert.equal(500*.4*(3000-1200)-100000,260000)
assert.equal((100*12+50*15)/(100*1+50*2),9.75)
assert.equal((100*12+100*15)/(100*1+100*2),9)
assert.equal(10/(1/1000),10000)
console.log('PASS',items.length,'chapters',stems.size,'questions',single,'single',multiple,'multiple',num,'numeric',refsTotal,'references',cases.length,'lab scenarios')
