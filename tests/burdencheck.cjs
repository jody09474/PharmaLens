const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const direct=fs.existsSync(path.join(__dirname,'burden.js'))
const root=path.join(__dirname,direct?'../med':'..')
const courseText=fs.readFileSync(path.join(__dirname,direct?'burden.js':'../content/burden.js'),'utf8')
const bodies=[],qs=new Set(),paras=new Set(),nums=[],types={S:0,M:0,N:0},choices=[],multi=[]
vm.runInNewContext(courseText,{chapter:(id,en,goal,base,lab,refs,body,questions)=>{
 const ls=body.trim().split('\n').filter(l=>l&&!l.startsWith('#'))
 const clean=ls.join('').replace(/[^\u4e00-\u9fff]/g,'')
 console.log(id,clean.length,refs.length,questions.trim().split('\n').length)
 for(const p of ls){assert(!paras.has(p));paras.add(p)}
 assert(refs.length>=3&&new Set(refs.map(r=>r[1])).size===refs.length)
 refs.forEach((r,i)=>assert(r.length===5&&r.every(t=>t)&&r[1].startsWith('https://')&&body.includes('['+(i+1)+']')))
 const rows=questions.trim().split('\n')
 assert(rows.length>=10)
 rows.forEach((s,i)=>{
 const q=s.split('|'),[t,stem,ans]=q
 assert(!qs.has(stem));qs.add(stem)
 assert(q.length===({S:7,M:8,N:6})[t]&&q.every(x=>x.length)&&q.at(-1).length>=12,q)
 if(t==='M'){assert(/^(AB|AC|AD|BC|BD|CD|ABC|ABD|ACD|BCD|ABCD)$/.test(ans));multi.push(ans)}
 if(t==='S')choices.push(ans)
 if(t==='N'){assert(Number.isFinite(+ans)&&+q[3]>0);nums.push([id,i+1,+ans,+q[3]])}
 else assert(new Set(q.slice(-5,-1)).size===4)
 types[t]++
 })
 bodies.push([id,clean.length,base,lab])
}})
console.log(types)
assert.deepEqual(bodies.map(b=>b[0]),['4_3','4_4','4_5','4_6'])
assert(bodies.every(([id,n,base,lab])=>n>=2000&&base.length&&Number.isInteger(lab)))
assert.deepEqual(bodies.map(b=>b[3]),[20,40,17,34])
assert.deepEqual(types,{S:16,M:8,N:16})
assert.deepEqual(multi,['AC','ABD','ABC','ABD','ACD','ABD','AD','BCD'])
assert.deepEqual(choices,[
 '门诊自付药费','这次结算的直接付款方','住户支付不变，其他经常性卫生支出减少','询问是否就诊、是否获全额补偿及放弃就诊的原因',
 '与费用同期的平均人口','600 万元','保留原数并记录差额，核查是否与舍入精度相容','同期名义 GDP 的相对增速超过卫生总费用的相对增速',
 '患病法，纳入既往与新发病例本年相关消费','有明确归因方法的费用估计','自下而上的资源计量','项目能改变的事件数量、相应费用及实施成本',
 '核对各自对间接成本的定义及项目','调查任务延迟、替补和补偿性劳动','列出照护时长、单价、规则及各情景总额','家庭与基金之间的支付分配发生变化'])
const near=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<=tol,x+' != '+y)
const expected=[
 860-540,100*360/(240+360),.12*5000*.8,510+9000/300-300,
 42*1e8/(120*1e4),100*150/(90+150+60),6.1-6.8,(25*80+55*20)/100,
 (600*900+100*1800)/1e4,2420/1.1**2,9200-(.4*3000+.6*6000),180*1600/240,
 5200-Math.min(2700,(4600-600)*.75),8+(40-8)*.25,(16-1)*260,900+400+70+260+6*30]
assert.equal(expected.length,nums.length)
nums.forEach(([id,i,ans,eps],j)=>near(expected[j],ans,eps))
const read=n=>fs.readFileSync(path.join(root,n+'.js'),'utf8')
const src=['math','labs','advanced'].map(read).join('\n')
const {Econ,Methods,StudyStats,labs}=vm.runInNewContext(src+'\n;({Econ,Methods,StudyStats,labs})')
const series=JSON.parse(read('project').match(/^const oopSeries=(\[.*\])/m)[1])
near(series[12],31.6276741);near(series[13],32.17354584)
near(series[13]-series[12],.546,.0005)
const revenue=200*(180+300)
near(revenue,96000);near(200*300/revenue,.625)
const [initial,high,extra]=[[200,.15,4000,.75,0],[200,.15,4000,.9,0],[200,.2,4000,.9,0]].map(args=>{
 assert(labs[20][4](...args).includes('人均赔付标准差'))
 return StudyStats.pool(...args)
})
near(initial.cost,600);near(initial.mean,450);near(revenue-initial.mean*200-6000,0)
near(high.cost-high.mean,60);near(high.mean*200+6000-revenue,18000)
near(high.mean+6000/200-180,390);near(extra.mean,720)
// 2025 China Statistical Yearbook, Table 22-18. Store each value as printed, including rounding discrepancies.
const nbs2023=[24147.89,41676.80,24751.13],nbs2024=[22608.01,43280.01,25007.53]
const total=a=>a.reduce((x,y)=>x+y,0)
near(total(nbs2023)-90575.81,.01)
near(total(nbs2024),90895.55)
nbs2024.forEach((x,i)=>near(100*x/90895.55,[24.87,47.62,27.51][i],.005))
near(90895.55-90575.81,319.74);near((90895.55/90575.81-1)*100,.353,.0005)
near(6.74-7,-.26);near(12*1e8/(60*1e4),2000);near(12*1e8/(20*1e4),6000)
for(const [a,n,b,m,unit,totalCost] of [[40,225,80,75,50,15000],[40,150,80,150,60,18000]]){
 assert(labs[40][4](a,n,b,m).includes('预算等价单价 '+unit+' 元'))
 near(Methods.pricing(a,n,b,m),unit);near(unit*(n+m),totalCost)
}
near(18000/15000-1,.2)
const prevalent=800*1300+200*1500
near(prevalent,1340000);near(prevalent/1000,1340)
for(const [years,target] of [[1,1000],[2,952.38]]){
 const pv=Econ.pv(1050,.05,years)
 near(pv,target,.005)
 assert(labs[17][4](1050,5,years).includes('现值 '+target.toLocaleString('zh-CN')+' 元'))
}
near((1500+Econ.pv(1050,.05,1))*200,500000)
near(100*12022/19736,60.9,.05);near(3066+1063,4129)
for(const [limit,reimb,oop] of [[2100,2100,1800],[3000,2400,1500]]){
 assert(labs[34][4](3200,200,.8,limit).includes('支付 '+reimb.toLocaleString('zh-CN')+' 元'))
 near(Methods.payment(3200,200,.8,limit),reimb)
 near(3600-reimb+120+180,oop)
 near(oop+reimb,3900)
}
const lost=(12+8*.25)*50
near(lost,700);near(20*300,6000);near(100*300,30000)
near(3900+lost+16*35,5160);near(3900+lost+8*40+8*25,5120)
console.log('Burden checks passed. 40 questions, 4 labs, NBS source table and WDI extract verified.')
