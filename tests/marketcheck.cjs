'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path')
// 支持工作区试编与复制到项目 tests 后的正式测试。路径均按测试文件定位。
const installed=fs.existsSync(path.resolve(__dirname,'../scripts/build.cjs'))
const base=path.resolve(__dirname,installed?'..':'../med')
const marketPath=installed?path.join(base,'content','market.js'):path.join(__dirname,'market.js')
const oldDir=process.cwd()
const builder=require(base+'/scripts/build.cjs'),M=require(base+'/math.js')
process.chdir(oldDir)
const incoming=fs.readFileSync(marketPath,'utf8')
const ids=['unit3_6','unit3_7','unit3_8','unit3_10']
const close=(x,y,e=1e-8)=>assert.ok(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=e+1e-10,x+' != '+y)
const expected={
 unit3_6:{N:[[10,15,20,30].filter(x=>x>=15).length,180-3*25,80*(.5-.25),300*(1.6-1.2)],M:['ACD','ABD']},
 unit3_7:{N:[75+45,12+4*(20-3),(170-20)/5,(40+90-10)/150*100],M:['ACD','ABD']},
 unit3_8:{N:[(240-60)/(4+2),132-87,50*(140-100),90-Math.min(115,78)],M:['ABC','ABD']},
 unit3_10:{N:[.12/(-.2),(20/100)/(20/50),(50/100-60/300)*100,(200-140-30-10)/200*100],M:['AC','BCD']}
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
// 对照课内手算逐点核查模型返回值和可见文本。供需表的第六、七项为手算需求和供给。
const views=[]
function market(a,b,c,d,p,D,S,eqP,eqQ){
 const args=[a,b,c,d,p], r=M.Bench.market(...args)
 close(r.demand,D);close(r.supply,S);close(r.price,eqP);close(r.qty,eqQ)
 close(a-b*r.price,r.qty);close(c+d*r.price,r.qty)
 views.push([10,args,'当前价需求 '+D+' 盒，供给 '+S+' 盒，差额 '+(D-S)+' 盒'])
 return r
}
// 3.6 个人保留价格、同一曲线与两条不同曲线、实际自付不同的需求。
for(const [p,n] of [[35,1],[25,2],[15,3],[10,4]])close([10,20,30,40].filter(x=>x>=p).length,n)
market(160,4,20,2,20,80,60,140/6,20+280/6)
market(160,4,20,2,25,60,70,140/6,20+280/6)
market(200,4,20,2,25,100,70,30,80)
market(200,4,20,2,20,120,60,30,80)
close(160-4*50*.4,80);close(160-4*50*.2,120)
close(40*2/(50*2)-1,-.2);close((40+10)*2,100)
// 3.7 固定运费、价格变化、按期可分配量及在模型之外施加的容量。
for(const [p,D,S,L] of [[20,160,90,90],[30,140,120,120],[40,120,150,120]]){
 const x=market(200,2,30,3,p,D,S,34,132)
 close(Math.min(x.supply,120),L)
}
const fee=market(200,2,15,3,20,160,75,37,126)
close(fee.supply,30+3*(20-5))
const stock=50+100,ready=stock-5-15
close(ready,130);close(stock-ready,20);close(180-ready,50);close(ready/180*100,72.22,.005)
// 3.8 两种管制、卖方与买方缺口、收购及比较基准。
const free=market(180,3,30,2,30,90,90,30,90)
const lo=market(180,3,30,2,20,120,70,30,90)
const hi=market(180,3,30,2,40,60,110,30,90)
close(lo.demand-lo.supply,50);close(free.qty-lo.supply,20);close(free.qty*30-lo.supply*20,1300)
close((hi.supply-hi.demand)*40,2000)
const shock=market(210,3,15,2,35,105,85,39,93)
close(shock.qty-shock.supply,8);close(free.qty-shock.supply,5)
market(210,3,0,2,42,84,84,42,84)
// 3.10 以 Y 的价格与 X 的数量交叉配对，用中点变化率独立复算。
for(const args of [[20,100,30,150,1],[20,100,30,80,-.56],[20,100,30,100,0],[30,150,20,100,1]]){
 const [p,q,r,s,key]=args
 const mid=(start,end)=>(end-start)/((start+end)/2)
 close(M.Bench.arc(p,q,r,s),mid(q,s)/mid(p,r))
 views.push([11,[p,q,r,s],'弧弹性 '+key+'<'])
}
for(const args of [[20,100,20,150],[20,0,30,0]])assert.throws(()=>M.Bench.arc(...args))
close(90/(90+110)-100/(100+300),.2);close(70+20-100,-10)
for(const [i,args,key] of views)assert(builder.ctx.labs[i][4](...args).includes(key),key)
console.log('需求、供给、均衡、交叉弹性实验与题库核验通过',views.length,counts)
