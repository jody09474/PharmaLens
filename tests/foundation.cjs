const fs=require('fs'), vm=require('vm'), assert=require('assert')
const items=[],stems=new Set(),paras=new Set()
vm.runInNewContext(fs.readFileSync('./foundation.js','utf8'),{chapter:(...a)=>items.push(a)})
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
const rows=[
[19,[500,200,160,120],['24%','75%']],
[3,[.8,.15,.05,0,.8,.2,2],['64%','24%','12%']],
[24,[.1,.9,.95],['66.67%','98.84%']],
[24,[.01,.9,.95],['15.38%']],
[1,[.60,.25,.8,.75,0,0,1],['0.75 QALY']],
[1,[.60,.25,.72,.75,0,0,1],['0.69 QALY']],
[35,[0,1,2,3,4],['斜率 1']],
[35,[0,1,2,3,-2],['斜率 -0.2']],
[21,[1000,20,1000,40],['0.51, 3.49']],
[21,[1000,25,1000,30],['-0.93, 1.93']],
[25,[50,.01,0],['60.5%']],
[25,[150,.01,0],['22.15%']]
]
for(const [i,inputs,expected] of rows){let h=labs[i][4](...inputs); assert(expected.every(s=>h.includes(s)),h)}
const checks=[
[15000/800,18000/240,60+15],[11-8,2000*.12*.75,24000/(560+240)],[4000*.05/2,108*10/180,4000/(40+60),2000*.03],[(-4+1-3)/3,2400/40,(.7+.9)/2],[(30-24)-(10-8),11-13,15/10],[20+5,60/400*100,(48/600-40/800)*100],[(74-80)/80*100,100*.9**10,100*(1-.99**50)]
]
for(const [i,[k,en,goal,pre,lab,refs,b,t]] of items.entries()){
 assert(labs[lab]&&refs.every((r,j)=>b.includes('['+(j+1)+']')))
 const vals=t.trim().split('\n').map(s=>s.split('|')).filter(r=>r[0]==='N')
 for(const [[,,v,tol],j] of vals.map((v,j)=>[v,j]))assert(Math.abs(+v-checks[i][j])<=+tol+1e-8)
 assert(vals.length===checks[i].length)
}
console.log('PASS',items.length,stems.size,'questions,',rows.length,'lab scenarios,',checks.flat().length,'numeric values, counts',items.map(x=>x[6].split('\n').filter(s=>!s.startsWith('#')).join('').replace(/[^一-龥]/g,'').length))
