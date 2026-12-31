// Reconstruct the teaching examples independently and test their links to the browser labs.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict')
const staged=fs.existsSync(path.join(__dirname,'records.js'))
const med=path.resolve(__dirname,staged?'../med':'..')
const file=staged?path.join(__dirname,'records.js'):path.join(med,'content','records.js')
const modules=['math','labs','advanced'].map(f=>fs.readFileSync(path.join(med,f+'.js'),'utf8')).join('\n')
const labs=vm.runInNewContext(modules+'\nlabs')
const lessons=[],seen=new Set(),paragraphs=new Set()
vm.runInNewContext(fs.readFileSync(file,'utf8'),{chapter:(...x)=>lessons.push(x)})
const total=a=>a.reduce((s,v)=>s+v,0)
const frames=[
 ['8_2',24,['ACD','BCD'],[(4*5-1)*300,100*(600+80)/1000,100*120/150,100*80/(80+900*.05)]],
 ['8_3',34,['ABD','AC'],[total([280,160,-280,240]),84-47,Math.min(2100,.7*(4000-500))-.7*(1500-500),115200/(60*12+40*6)]],
 ['8_4',12,['ABC','BD'],[100*180/320,100*96/(150-20-10),100*(48/60)*(21/30),100*(12/.4)/(72/.8+12/.4)]]
]
assert.equal(lessons.length,frames.length)
let refcount=0
for(const [i,[k,en,goal,pre,lab,refs,b,qs]] of lessons.entries()){
 const [id,idx,mask,expected]=frames[i]
 assert.equal(k,id);assert.equal(idx,lab);assert(en&&goal&&pre[0]==='unit8_'+(i+1))
 const body=b.split('\n').filter(t=>t.trim()&&!t.startsWith('#'))
 for(const t of body){assert(!paragraphs.has(t));paragraphs.add(t)}
 const han=body.join('').replace(/[^\u4e00-\u9fff]/g,'').length
 assert(han>=2000,k+' too short: '+han)
 assert(refs.length>=3&&new Set(refs.map(a=>a[1])).size===refs.length)
 refs.forEach((ref,n)=>{
  assert(ref.length===5&&ref.every(v=>v.trim())&&new URL(ref[1]).protocol==='https:'&&ref[4].startsWith('已核读'))
  assert(b.includes('['+(n+1)+']'))
 })
 refcount+=refs.length
 const q=qs.trim().split('\n').map(line=>line.split('|'))
 assert.equal(q.length,10)
 for(const row of q){
  const [type,stem]=row
  assert(!seen.has(stem));seen.add(stem)
  assert.equal(row.length,{S:7,M:8,N:6}[type],stem)
  assert(row.every(v=>v.trim())&&row.at(-1).length>=30,stem)
  if(type!=='N')assert.equal(new Set(row.slice(-5,-1)).size,4,stem)
 }
 assert.deepEqual(q.filter(x=>x[0]==='M').map(x=>x[2]),mask)
 const numbers=q.filter(x=>x[0]==='N')
 assert.equal(numbers.length,expected.length)
 numbers.forEach(([,stem,result,eps],j)=>{
  assert(Number(eps)>=0&&Number(eps)<=.01)
  assert(Math.abs(expected[j]-Number(result))<=Number(eps)+1e-8,stem)
 })
 console.log(k,han,'Han',q.length,'questions',refs.length,'sources')
}
const scenarios=[
 [24,[.2,.9,.95],'阳性预测值 81.82%'],
 [24,[.05,.9,.95],'阳性预测值 48.65%'],
 [34,[6500,1000,.8,4000],'支付 4,000 元 · 自付 2,500 元'],
 [34,[2000,1000,.8,4000],'支付 800 元 · 自付 1,200 元'],
 [34,[4500,1000,.8,4000],'支付 2,800 元'],
 [12,[50,5,20,5],'两年生存率 72%'],
 [12,[50,5,0,5],'两年生存率 80%'],
 [12,[60,12,18,9],'两年生存率 56%']
]
for(const [idx,args,expected] of scenarios){
 const html=labs[idx][4](...args)
 assert(html.includes(expected),expected)
 assert(!/undefined|NaN|Infinity/.test(html))
}
// Match candidate specimens to the index dose at hour zero using collection and release time.
const reports=[[-25,-24],[-4,-3],[-2,2]]
assert.deepEqual(reports.filter(([col,issued])=>col>=-24&&col<0&&issued<0),[[-4,-3]])
assert.equal(600*(2*3),3600)
assert.equal((100*1800/(1800+400)).toFixed(2),'81.82')
assert.equal((100*450/(450+475)).toFixed(2),'48.65')
assert.equal(total([400,-400,360]),360)
assert.equal(Math.min(4000,(6500-1000)*.8)-Math.min(4000,(2000-1000)*.8)-Math.min(4000,(4500-1000)*.8),400)
assert.equal(6000/30,200)
assert.equal((6000/18).toFixed(2),'333.33')
assert.equal((100*73/92).toFixed(2),'79.35')
for(const [month,date,days,months] of [[10,17,32,1],[12,31,107,3]]){
 const observed=(Date.UTC(2011,month-1,date)-Date.UTC(2011,8,15))/86400000
 assert.equal(observed,days)
 assert.equal(Math.floor(observed/(365.24/12)),months)
}
assert.equal(45/50*20/25,.72)
assert.equal(45/50*40/45,.8)
assert.equal(total([64*1.25,16*2.5]),120)
console.log('PASS',seen.size,'questions, 12 independent numeric checks,',refcount,'sources,',scenarios.length,'lab scenarios')
