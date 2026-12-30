'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path')
const base=path.resolve(__dirname,'..'),treePath=path.resolve(__dirname,'../content/trees.js')
const builder=require(base+'/scripts/build.cjs'),M=require(base+'/math.js'),A=require(base+'/advanced.js')
const incoming=fs.readFileSync(treePath,'utf8')
const ids=['unit7_5','unit7_6','unit7_7','unit7_9']
const close=(x,y,e=1e-8)=>assert.ok(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=e+1e-10,x+' != '+y)
const same=(x,y)=>{assert.equal(x.length,y.length); x.forEach((v,i)=>close(v,y[i]))}
const expected={
 unit7_5:{N:[500+.25*800,90/(.75-.6),.12*900-78,150/1000*100],M:['ABD','ACD']},
 unit7_6:{N:[(.76-.51)*100,800*(1-.85),3*2+1,[1,0,1,2,1,1].filter(n=>n===1).length],M:['ACD','ABD']},
 unit7_7:{N:[100*(1-Math.sqrt(1-.51)),100*(1-.9*.9),.5*(.9+.7)/2,2000*.81+100],M:['ACD','ABD']},
 unit7_9:{N:[400*.8+200*.1,130-90,100*(.7*.7+.2*.3),600*.12+400*.345],M:['ACD','AB']}
}
const clean=x=>x.replace(/[\p{P}\s]/gu,''),han=x=>x.split('\n').filter(s=>!s.startsWith('#')).join('').replace(/[^\u4e00-\u9fff]/g,'')
const older=builder.all.filter(x=>!ids.includes(x.id)),allIds=new Set([...older.map(x=>x.id),...builder.ctx.lessons.map(x=>x.id)])
const stems=new Set([...older.flatMap(x=>x.questions.map(q=>clean(q.question))),...builder.ctx.lessons.map(x=>clean(x.q))])
const paras=new Set(older.flatMap(x=>x.body.split('\n').filter(t=>!t.startsWith('#')&&t.length>55).map(clean)))
const texts=older.map(x=>han(x.body)),counts={S:0,M:0,N:0,han:0,refs:0},seen=[]
function chapter(k,en,goal,pre,lab,refs,body,tests){
 const id='unit'+k, title=builder.ctx.routeMap.find(x=>x.id===id)?.title
 assert(title&&goal&&en&&body.startsWith('#'));assert.equal(id,ids[seen.length]);assert(pre.every(p=>allIds.has(p)),id)
 assert(builder.ctx.labs[lab]);const txt=han(body)
 const lines=body.split('\n').filter(t=>!t.startsWith('#')&&t.length>55).map(clean)
 for(const p of lines){assert(!paras.has(p),p);paras.add(p)}
 assert(txt.length>=2000,id+' '+txt.length);counts.han+=txt.length
 const grams=new Set(Array.from({length:Math.floor((txt.length-9)/3)},(_,i)=>txt.slice(i*3,i*3+12)))
 for(const t of texts){let shared=0;for(let i=0;i<t.length-11;i+=3)if(grams.has(t.slice(i,i+12)))shared++;assert(shared/Math.min(grams.size,t.length/3)<.35)}
 texts.push(txt)
 assert(refs.length>=3&&new Set(refs.map(r=>r[1])).size===refs.length)
 refs.forEach((r,i)=>assert(r.length===5&&r.every(Boolean)&&new URL(r[1]).protocol==='https:'&&body.includes('['+(1+i)+']')))
 counts.refs+=refs.length
 const q=tests.trim().split('\n').map(row=>builder.parse(row.split('|')));assert.equal(q.length,10)
 for(const item of q){const s=clean(item.question);assert(!stems.has(s),s);stems.add(s);counts[item.type]++;assert(item.why.length>=28)}
 const nums=q.filter(z=>z.type==='N');assert.equal(nums.length,expected[id].N.length);nums.forEach((z,i)=>close(z.value,expected[id].N[i],z.eps))
 assert.deepEqual(q.filter(z=>z.type==='M').map(z=>z.mask),expected[id].M)
 console.log(id,title,txt.length,q.length+'题',refs.length+'来源',builder.ctx.labs[lab][0]);seen.push(id);allIds.add(id)
}
vm.runInNewContext(incoming,{chapter});assert.deepEqual(seen,ids)
const c0=M.tree(.7,400,1400),c1=M.tree(.85,620,1620)
same([c0,c1,c1-c0,(c1-c0)/.15,(c1-c0)/15,600*.15-(c1-c0),M.tree(.8,620,1620)],[700,770,70,466.66666666667,4.66666666666,20,820])
close(.7+220/1600,.8375);close(.7+220/1000,.92);close((1144.34-767.41)/(72.9-51.6),17.70,.01);close((1144.34-767.41)/(57.9-33.3),15.32,.01)
same(M.partition(.82,.57).map(x=>x*2000),[1140,500,360]);assert.throws(()=>M.partition(.82,.85))
close(A.convert(.36,1,.5).risk,.2);close(A.convert(.36,1,.25).risk,1-Math.pow(.64,.25));close((1-A.convert(.36,1,.25).risk)**4,.64);close(1-.82**2,.3276)
close((1+.8+.8+.64)*.25,.81);close(.81*.8,.648);close(.81*1200,972)
const P=[[.8,.15,.05],[.1,.7,.2],[0,0,1]],Q=[[.6,.3,.1],[.2,.5,.3],[0,0,1]]
const trace=M.markov(P,3)
const e=[[1000,0,0],[800,150,50],[655,225,120],[546.5,255.75,197.75]]
trace.forEach((v,i)=>same(v.map(x=>x*1000),e[i]))
const move=(v,p)=>[0,1,2].map(j=>v[0]*p[0][j]+v[1]*p[1][j]+v[2]*p[2][j])
const P2=P.map(v=>move(v,P))
same(P2[0],[.655,.225,.12]);same(P2[1],[.15,.505,.345]);same(move([600,400,0],P),[520,370,110]);same(move([600,400,0],P2),[453,337,210])
same(move(P[0],Q),[.51,.315,.175]);same(move(Q[0],P),[.51,.3,.19]);close(.8**2+.15**2+.05**2,.665);close(655*.15+150*.7,203.25)
for(const [i,args,key] of [[2,[.7,400,1400],'700'],[2,[.85,620,1620],'770'],[2,[.8,620,1620],'820'],[4,[.82,.57],'25%'],[29,[.36,1,.5],'20%'],[29,[.36,1,.25],'10.56%'],[3,[...P[0],...P[1],3],'54.65%'],[3,[...P[0],...P[1],3],'25.58%'],[3,[...P[0],...P[1],3],'19.78%']])assert(builder.ctx.labs[i][4](...args).includes(key),key)
console.log('模型、9组实验显示断言、题库与正文检查通过',counts)
