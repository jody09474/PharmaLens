const fs=require('fs'), vm=require('vm'), assert=require('assert')
const items=[],stems=new Set(),paras=new Set()
vm.runInNewContext(fs.readFileSync('./content/nextmed.js','utf8'),{chapter:(...a)=>items.push(a)})
for (const [k,en,goal,pre,lab,refs,b,t] of items){
 const clean=b.split('\n').filter(s=>s.trim()&&!s.startsWith('#'))
 console.log(k,'han',clean.join('').match(/\p{Script=Han}/gu).length,'longest',Math.max(...clean.map(p=>p.length)),'refs',refs.length,'lab',lab,'test',t.trim().split('\n').map(x=>x[0]).join(''))
 for(const s of clean){assert(!paras.has(s));paras.add(s)}
 assert(refs.length>=3&&refs.every(a=>a.length===5&&a.every(Boolean)&&a[1].startsWith('https://')))
 for (const s of t.trim().split('\n')) {
  const a=s.split('|');assert.equal(a.length,{N:6,M:8,S:7}[a[0]],s)
  assert(!stems.has(a[1])&&a.at(-1).length>=30,s);stems.add(a[1])
  if(a[0]==='N'){assert(Number.isFinite(+a[2])&&+a[3]>=0&&a[4].length,s)}
  else {assert(new Set(a.slice(-5,-1)).size===4,s);if(a[0]==='M')assert(/^[A-D]{2,4}$/.test(a[2])&&[...new Set(a[2])].sort().join('')===a[2],s)}
 }
}
const labs=vm.runInNewContext(['math','labs','advanced'].map(f=>fs.readFileSync('./'+f+'.js','utf8')).join('\n')+'\nlabs')
const rows=[[12,[100,10,10,8],['81%','90%']],[4,[.80,.55],['55%','25%','20%']],[4,[.80,.45],['45%','35%','20%']],[2,[.8,3,15],['5.4']],[2,[.95,3,15],['3.6']]]
for(const [i,inputs,expected] of rows){let h=labs[i][4](...inputs); assert(expected.every(s=>h.includes(s)),h)}
const checks=[[(12+3)/2,15+4*3,80-8-12,95*.8],[24.8-14.5,74-49,1200*(1-.85)],[150*20*12/1000,(100+200)/(20+80),4+.1*10,300+80]]
for(const [i,[k,en,goal,pre,lab,refs,b,t]] of items.entries()){
 assert(labs[lab]&&refs.every((r,j)=>b.includes('['+(j+1)+']')))
 const vals=t.trim().split('\n').map(s=>s.split('|')).filter(r=>r[0]==='N')
 for(const [[,,v,tol],j] of vals.map((v,j)=>[v,j]))assert(Math.abs(+v-checks[i][j])<=+tol+1e-8)
 assert(vals.length===checks[i].length)
}
console.log('PASS',items.length,stems.size,'questions,',rows.length,'lab scenarios,',checks.flat().length,'numeric values, counts',items.map(x=>x[6].split('\n').filter(s=>!s.startsWith('#')).join('').replace(/[^\u4e00-\u9fff]/g,'').length))
