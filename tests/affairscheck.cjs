const fs=require('fs'), vm=require('vm'), assert=require('assert')
const path=require('node:path')
const root=path.resolve(__dirname, '..')
const med=fs.existsSync(path.join(root,'med','labs.js'))?path.join(root,'med'):root
const source=fs.existsSync(path.join(__dirname,'affairs.js'))?path.join(__dirname,'affairs.js'):path.join(med,'content','affairs.js')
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
 ['2_1',2,[.7*40+.3*200,7500/25,100*(140+125-155)/160],['ABD','AC']],
 ['2_2',15,[73-45-(63-52),31-15+1,100*(120-20-10)/120],['ACD','AB']],
 ['2_3',19,[100*280/350,240*.925-210,100*90/(150-30)],['ABC','BD']],
 ['2_4',25,[100*(1-.05)**10,100*(1-(1-.2)**5),100*(250-180-40-20)/250],['ACD','BD']]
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
 [2,[.8,50,250],['期望成本 90 元']],
 [2,[.95,50,250],['期望成本 60 元']],
 [15,[60,80,55,63],['差分估计 12']],
 [15,[60,80,55,75],['差分估计 0']],
 [19,[300,210,180,153],['完成　153 · 占起点 51%','比上层少 27 · 条件比例 85%']],
 [19,[300,210,180,171],['完成　171 · 占起点 57%','比上层少 9 · 条件比例 95%']],
 [25,[20,.1,0],['恰好 0 次的概率 12.16%']],
 [25,[40,.1,0],['恰好 0 次的概率 1.48%']]
]
for(const [idx,args,expect] of cases){
 const html=labs[idx][4](...args)
 assert(expect.every(s=>html.includes(s)),idx+' '+html.slice(0,400))
}
assert.equal((90-60)*400-8000,4000)
assert.equal(80-60-(63-55),12)
assert.equal(80-60-(75-55),0)
assert.equal((100*180/210).toFixed(2),'85.71')
assert.equal((100*(1-.9**40)).toFixed(2),'98.52')
for (const [k,en,goal,base,lab,refs,body] of items){
 assert(refs.some(r=>r[2].includes('2026-05-15 施行')&&r[1].includes('7056256')))
 assert(refs.every(r=>r[2].includes('施行')||r[2].includes('第二次修正')))
 assert(body.includes('核')&&body.includes('条'))
}
console.log('PASS',items.length,'chapters',stems.size,'questions',single,'single',multiple,'multiple',num,'numeric',refsTotal,'references',cases.length,'lab scenarios')
