'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path')
// 支持工作区试编与复制到项目 tests 后的正式测试。路径均按测试文件定位。
const installed=fs.existsSync(path.resolve(__dirname,'../scripts/build.cjs'))
const base=path.resolve(__dirname,installed?'..':'../med')
const costPath=installed?path.join(base,'content','costs.js'):path.join(__dirname,'costs.js')
const oldDir=process.cwd()
const builder=require(base+'/scripts/build.cjs'),M=require(base+'/math.js'),A=require(base+'/advanced.js')
process.chdir(oldDir)
const incoming=fs.readFileSync(costPath,'utf8')
const ids=['unit5_2','unit5_4','unit5_5','unit5_6']
const close=(x,y,e=1e-8)=>assert.ok(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=e+1e-10,x+' != '+y)
const expected={
 unit5_2:{N:[400+300+80-400,.7*800+.3*2000,200*(2400-3000),(2200-1000)/(3000-1000)*100],M:['ACD','ABD']},
 unit5_4:{N:[800*135/120,1000+200-3*300,(1.05*1.04-1)*100,1050/1.05],M:['ABD','ACD']},
 unit5_5:{N:[180*10/60,90/300,4*Math.ceil(31/20),.4*1.5*50],M:['ABD','ABC']},
 unit5_6:{N:[150*18/60,(40*700+90*300)/1000,18000*40/60000,30000-30000/1500*1200],M:['ACD','AB']}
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
 if(installed)assert.equal(builder.all.find(x=>x.id===id)?.body,body.trim(),id+' 未加载')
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
// 从转出病例的成本合计和新策略开支之差核验预算公式。
const mixture=(600*1000+400*4000)/1000
close(mixture,2200)
close(M.budget(1000,.3,mixture,2600),300*2600-180*1000-120*4000)
close(M.budget(1000,.3,4000,2600),-420000)
close(160*4000+140*1000,300*2600)
// 分段累计成本和基年转换。
const horizon=[1200,200,-300,-300,-300,-300,-300]
const cum=n=>horizon.slice(0,n+1).reduce((a,b)=>a+b,0)
assert.deepEqual(horizon.map((_,i)=>cum(i)),[1200,1400,1100,800,500,200,-100])
close(cum(3)/(2*.02),20000)
close(cum(3)+3*200,1400)
close(M.pv(2000*110/100,.1,2),1818.18,.005)
close(M.pv(2200,.1,0),2200)
close(M.pv(2200,0,2),2200)
// 按资源汇总与按流程分支汇总。
const bill=200*12/60*100+50*20/60*180+(50+20)*30
close(bill,9100)
close(M.tree(.75,20,122),bill/200)
close(M.tree(.6,20,122),60.8)
// 同一费用池，按例数与按工时分配。
const pharmacist=(600*15+400*30)*2,assistant=600*10+400*20,supplies=600*5+400*10
close(pharmacist+assistant+supplies,63000)
const average=(pharmacist+assistant+supplies+12000)/1000
close(A.pricing(57,600,102,400),average)
close(A.pricing(45+12000/35000*25,600,90+12000/35000*50,400),average)
close(63+12000/800,78)
close(12000-12000/1200*1000,2000)
const views=[
 [7,[1000,.3,2200,2600],'120,000'],[7,[1000,.3,4000,2600],'-420,000'],
 [17,[2200,10,2],'1,818.18'],[17,[2200,10,0],'2,200'],[17,[2200,0,2],'2,200'],
 [2,[.75,20,122],'45.5'],[2,[.6,20,122],'60.8'],
 [40,[57,600,102,400],'75,000'],[40,[57,600,102,400],'预算等价单价 75 元']
]
for(const [i,args,key] of views)assert(builder.ctx.labs[i][4](...args).includes(key),key)
console.log('计量、时间、比较方案、分摊、实验显示与题库检查通过',views.length,counts)
