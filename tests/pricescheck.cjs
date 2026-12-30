'use strict'
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path')
// 支持工作区试编与复制到项目 tests 后的正式测试。路径均按测试文件定位。
const installed=fs.existsSync(path.resolve(__dirname,'../scripts/build.cjs'))
const base=path.resolve(__dirname,installed?'..':'../med')
const pricesPath=installed?path.join(base,'content','prices.js'):path.join(__dirname,'prices.js')
const oldDir=process.cwd()
const builder=require(base+'/scripts/build.cjs'),M=require(base+'/math.js'),A=require(base+'/advanced.js')
process.chdir(oldDir)
const incoming=fs.readFileSync(pricesPath,'utf8')
const ids=['unit5_7','unit5_8','unit5_9','unit5_16']
const close=(x,y,e=1e-8)=>assert.ok(Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=e+1e-10,x+' != '+y)
const expected={
 unit5_7:{N:[288/(4*12),200*.8,400/500*2000,Math.min((9000-1000)*.7,5000)],M:['ACD','ABD']},
 unit5_8:{N:[3450/3000*100,900*180/150,2400/8,1800/4.5],M:['ACD','ABD']},
 unit5_9:{N:[10+(40-10)*.2,12*60,15*8*40,(0+2+4+6+28)*30/5],M:['ACD','ABD']},
 unit5_16:{N:[600000/50-800000/80,.3*40000,-.2*40000+7000,300*2500],M:['AC','ABD']}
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
// 5.7 起付线、比例和封顶的三段结算，采购、计价分母与成本收费比。
close(3000000/(50*365),164.38,.005)
close(180*.95,171)
close(10000*180/300,6000)
for(const [price,amount] of [[1500,0],[8000,4200],[12000,6000]])close(A.payment(price,2000,.7,6000),amount)
// 5.8 固定数量价格指数、实际组合和币种方向。
const original=A.pricing(10,100,50,20),fixed=A.pricing(12,100,55,20),changed=A.pricing(12,150,55,10)
close(original*120,2000);close(fixed*120,2300);close(fixed/original*100,115);close(changed*160,2350)
assert(changed<original);close(1.03*1.04,1.0712)
const lcu=1200*132/120
close(lcu,1320);close(lcu/6,220);close(1200/5*1.05,252);close(lcu/4,330);close(lcu/4*5,1650)
// 5.9 以实际产出与计划产出之差核对等效损失工时。
close(40-32*.75,16);close(16*50,800);close(60*8*50,24000);close(20*8*50,8000)
for(const [tail,average] of [[32,12],[92,24]]){
 const x=A.describe(0,4,8,16,tail)
 close(x.mean,average);close(x.median,8)
}
// 5.16 四组坐标、比值同号的不同象限、调换比较方向及阈值。
const scenario=[
 [25000,2.25,.25,5000,2500,-2500],
 [15000,2.25,.25,-5000,12500,7500],
 [15000,1.75,-.25,-5000,-2500,2500],
 [25000,1.75,-.25,5000,-12500,-7500]
]
for(const [cost,effect,x,y,base,lower] of scenario){
 const r=M.compare(20000,cost,2,effect,30000)
 close(r.m,y);close(r.q,x);close(r.nmb,base);close(r.ratio,y/x)
 close(M.compare(20000,cost,2,effect,10000).nmb,lower)
 close(M.compare(cost,20000,effect,2,30000).nmb,-base)
}
assert.equal(M.compare(20000,15000,2,2,30000).ratio,null)
close(2000000/80-2000000/100,5000);close(180/80-200/100,.25)
const views=[
 [34,[12000,2000,.7,6000],'支付 6,000 元 · 自付 6,000 元'],
 [34,[8000,2000,.7,6000],'支付 4,200 元 · 自付 3,800 元'],
 [34,[1500,2000,.7,6000],'支付 0 元 · 自付 1,500 元'],
 [40,[10,100,50,20],'16.67 元'],[40,[12,100,55,20],'19.17 元'],[40,[12,150,55,10],'14.69 元'],
 [23,[0,4,8,16,32],'均值 12 · 中位数 8'],[23,[0,4,8,16,92],'均值 24 · 中位数 8'],
 ...scenario.map(([cost,effect,x,y,nmb])=>[0,[20000,cost,2,effect,30000],'增量净货币收益 '+nmb.toLocaleString('zh-CN')+' 元'])
]
for(const [i,args,key] of views)assert(builder.ctx.labs[i][4](...args).includes(key),key)
console.log('单位成本、币值、生产力、成本效果平面、实验与题库检查通过',views.length,counts)
