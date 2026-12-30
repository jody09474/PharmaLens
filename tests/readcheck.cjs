const fs=require('fs'), vm=require('vm'), assert=require('assert')
const path=require('node:path')
const root=path.resolve(__dirname, '..')
const med=fs.existsSync(path.join(root,'med','labs.js'))?path.join(root,'med'):root
const source=fs.existsSync(path.join(__dirname,'reading.js'))?path.join(__dirname,'reading.js'):path.join(med,'content','reading.js')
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
 ['10_2',30,[14.5-9.2,.30/.60,(20/80)/(40/60)],['ACD','BD']],
 ['10_3',15,[(180+420)/(1+2),-12-(-5),160+95-110],['AC','ABD']],
 ['10_4',24,[9600/120,7500/500,6000*(1-.97)],['AC','ABD']],
 ['10_5',19,[920-180,100*(160-12)/160,90-18-22-15,4+24-4*3],['ACD','ABD']]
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
 [30,[.50,.25],['RR 0.5','OR 0.33','推算 HR 0.42']],
 [30,[.05,.025],['RR 0.5','OR 0.49']],
 [15,[120,100,90,82],['差分估计 -12','预测值为 112']],
 [15,[120,100,90,60],['差分估计 10','预测值为 90']],
 [24,[.01,.90,.95],['阳性预测值 15.38%']],
 [24,[.01,.90,.98],['阳性预测值 31.25%']],
 [19,[800,640,120,110],['13.75%','91.67%']]
]
for(const [idx,args,expect] of cases){
 const html=labs[idx][4](...args)
 assert(expect.every(s=>html.includes(s)),idx+' '+html.slice(0,220))
}
assert.equal(4304/2,2152)
assert.equal(312105-63726,248379)
assert.equal(110-35-20-15,40)
assert.equal(10*2+20,40)
console.log('PASS',items.length,'chapters',stems.size,'questions',single,'single',multiple,'multiple',num,'numeric',refsTotal,'references',cases.length,'lab scenarios')
