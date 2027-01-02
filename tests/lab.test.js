const test=require('node:test'),a=require('node:assert/strict'),m=require('../math.js')
const eq=(u,v)=>a.ok(Math.abs(u-v)<1e-7)
test('QALY 按时长和负效用加权',()=>{eq(m.qaly([[.8,.5],[.6,2]]),1.6);eq(m.qaly([[-.2,2]]),-.4);a.throws(()=>m.qaly([[2,1]]))})
test('折现和决策树',()=>{eq(m.pv(1210,.1,2),1000);eq(m.tree(.8,1000,4000),1600);a.throws(()=>m.tree(-1,1,1))})
test('ICER 和 INMB',()=>{let r=m.compare(20000,35000,3.5,4.2,30000);eq(r.ratio,15000/.7);eq(r.nmb,6000);a.equal(m.compare(1,2,3,3,4).ratio,null)})
test('负比值与双负增量',()=>{a.match(m.compare(2,1,1,2,5).note,/优势/);a.match(m.compare(1,2,2,1,5).note,/劣势/);a.equal(m.compare(20,10,4,2,6).nmb,-2)})
test('矩阵守恒',()=>{let v=m.markov([[.7,.2,.1],[0,.6,.4],[0,0,1]],2);eq(v[2][0],.49);eq(v[2][2],.25);a.throws(()=>m.markov([[.7,.2,.2],[0,0,1],[0,0,1]],1))})
test('分区生存与预算',()=>{eq(m.partition(.7,.4)[1],.3);a.throws(()=>m.partition(.2,.3));eq(m.budget(1000,.2,200,1000),160000)})
test('模拟可复现和极值',()=>{for(let f of [()=>m.psa(1,1,2,2,1,5),()=>m.micro(200,.1,5,3),()=>m.des(100,2,5,7)])a.deepEqual(f(),f());a.deepEqual(m.micro(10,1,2,4),[10,0,0]);a.equal(m.psa(2,1,0,0,3,4).prob,1);a.equal(m.des(1,2,3,2)[0],0)})
test('龙卷风幅度',()=>{eq(m.tornado(100,1,50,.2)[0][1],20)})
const B=m.Bench
test('供需',()=>{a.deepEqual(B.market(120,2,20,2,20),{price:25,qty:70,demand:80,supply:60});a.throws(()=>B.market(1,0,1,0,0))})
test('中点弹性',()=>{eq(B.arc(10,100,12,80),-11/9);eq(B.arc(12,80,10,100),-11/9);a.throws(()=>B.arc(1,3,1,4))})
test('删失',()=>{eq(B.km(10,2,1,1)[2],.8*6/7);a.throws(()=>B.km(4,2,2,1))})
test('Logistic',()=>{eq(B.logistic(0,0,1),.5);eq(B.logistic(0,Math.log(3),1),.75)})
test('匹配边界',()=>{a.equal(B.match(.5,.4,.6,.1,.1).pick,0);a.equal(B.match(.5,.4,.6,.1,.01).pick,-1)})
test('双重差分',()=>eq(B.did(100,80,90,85),-15))
test('阈值和 CEAC',()=>{eq(m.compare(0,15000,0,.5,30000).nmb,0);let r=m.psa(15000,.5,0,0,30000,1);a.equal(r.curve[15],0);a.equal(r.curve[16],1)})
test('NNT',()=>{a.equal(B.risk(100,12,100,8).count,25);a.equal(B.risk(100,6,100,3).count,34);a.equal(B.risk(20,0,20,2).ratio,null)})
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path')
const {all,ctx}=require('../scripts/build.cjs')
const code=['course','evidence','glossary','catalog','library','academy'].map(k=>fs.readFileSync(path.resolve(__dirname,'..',k+'.js'),'utf8')).join('\n')
const C=vm.runInNewContext(code+'\n;for(const x of editions){const d=raw[x.id];x.body=d.body;x.refs=d.refs;x.questions.forEach((q,j)=>Object.assign(q,d.questions[j]))};({routeMap,editions,questions,lessons,curricula,coachText,levels,mentorModes})',{raw:Object.fromEntries(all.map(x=>[x.id,x]))})
test('模块包及进度与实际源文件一致',()=>require('node:child_process').execFileSync(process.execPath,['scripts/build.cjs','--check']))
test('320 项课程路线，前置关系有序且唯一',()=>{
 a.deepEqual(Array.from(C.curricula,m=>m.items.length),[30,30,25,30,45,35,40,30,25,30])
 const seen=new Set(),titles=new Set()
 for(const x of C.routeMap){
  a.ok(x.pre.every(k=>seen.has(k))&&C.levels[x.stage])
  seen.add(x.id);titles.add(x.title)
 }
 a.equal(seen.size,320);a.equal(titles.size,320)
})
test('正式课字数、题目解析、链接结构、提问和引用完整性',()=>{
 const ids=new Set([...C.lessons,...C.editions].map(x=>x.id)),bodies=new Set()
 a.equal(C.lessons.length,32)
 for(const x of C.editions){
  a.ok(x.body.replace(/^#.*$/gm,'').match(/[\u4e00-\u9fff]/g).length>=2000,x.id)
  a.ok(x.body.startsWith('#')&&!bodies.has(x.body));bodies.add(x.body)
  a.ok(x.goal&&x.en&&x.base.length&&x.base.every(k=>ids.has(k)&&k!==x.id))
  a.ok(x.refs.length>=2&&x.refs.every(([n,u])=>n&&new URL(u).protocol==='https:'))
  a.ok(x.lab>=0&&x.lab<ctx.labs.length&&x.questions.length>=10)
  for(const q of x.questions)a.ok(q.question&&q.why&&q.correct&&q.correct!==q.other&&(!q.choices||new Set(q.choices).size===(q.type==='B'?2:4)),x.id)
 }
 for(const x of [...C.lessons,...C.editions]){
  const prompts=new Set(Array.from({length:C.mentorModes.length},(_,i)=>C.coachText(x,i)))
  a.equal(prompts.size,22)
  for(const v of prompts)a.ok(v.includes(x.title)&&!v.includes('undefined'))
 }
 a.equal(new Set(C.questions.map(x=>x.key)).size,C.questions.length)
 a.equal(new Set(C.questions.map(x=>x.question)).size,C.questions.length)
})
const S=m.StudyStats
test('试验入组与获取漏斗，零分母',()=>{
 let rows=S.funnel(500,300,240,180)
 eq(rows[3].ratio,.36);eq(rows[3].conditional,.75)
 a.equal(S.funnel(30,0,0,0)[3].conditional,null)
 a.throws(()=>S.funnel(10,11,0,0))
})
test('同质保险池与相关极限',()=>{
 let r=S.pool(100,.1,10000,.8,0)
 eq(r.mean,800);eq(r.sd,240);eq(r.individual,2400)
 eq(S.pool(100,.1,10000,.8,1).sd,2400);a.throws(()=>S.pool(0,.5,100,1,0))
})
test('风险差置信区间及样本量效应',()=>{
 let r=S.riskCI(1000,200,1000,150)
 eq(r.rd,-.05);eq(r.se,Math.sqrt(.0002875));eq(r.low+r.high,-.1)
 eq(S.riskCI(4000,800,4000,600).se,r.se/2)
 a.throws(()=>S.riskCI(100,1,100,25))
})
test('医院渠道转化率',()=>{
 const r=S.funnel(120,100,60,48)
 eq(r[3].ratio,.4);eq(r[3].conditional,.8);a.equal(r[2].loss,40)
})
const M=require('../advanced.js')
test('描述统计、阳性预测值与极端患病率',()=>{
 let v=M.describe(1,2,3,4,10)
 eq(v.sd,Math.sqrt(12.5));eq(v.mean,4);eq(v.median,3);eq(v.se,Math.sqrt(2.5))
 eq(M.predict(.01,.9,.95).ppv,90/585)
 a.equal(M.predict(0,1,1).ppv,null);a.throws(()=>M.predict(-.01,1,1))
})
test('二项分布全概率和正态积分',()=>{
 let v=M.bin(5,.2,2);eq(v[2],10*.04*.8**3);eq(v.reduce((n,x)=>n+x),1)
 eq(M.bin(5,0,0)[0],1);a.throws(()=>M.bin(5,.4,6));a.throws(()=>M.bin(2,1.1,1))
 eq(M.normal(0,1,-1,1),.682689492137086);eq(M.normal(2,3,-100,2),.5);a.throws(()=>M.normal(0,0,0,1))
})
test('预算约束、半周期修正与概率换算',()=>{
 a.deepEqual(M.allocate(105,30,20,6,2,2),{B:2,res:5,total:16,loss:6});a.throws(()=>M.allocate(10,30,20,6,2,2))
 const t=M.cohort(2,.2,100,.8,0)
 eq(t[1][2]+t[1][3],1);eq(t[1][7],162);eq(t[1][8],1.296)
 eq(M.cohort(1,1,110,1,.21)[0][7],50);a.throws(()=>M.cohort(0,.1,110,1,.21))
 eq(M.convert(.36,2,1).risk,.2);a.throws(()=>M.convert(1,2,1))
})
test('关联指标、信息价值与情景支付',()=>{
 const v=M.ratios(.5,.25);eq(v[0],.5);eq(v[1],1/3);eq(v[2],Math.log(.75)/Math.log(.5));a.throws(()=>M.ratios(0,.1))
 eq(M.info(.5,10,-20),5);a.deepEqual(M.value(.5,20,-10,-10,-20),[2.5,2.5])
 a.deepEqual(M.daly(2,5,100,2,.25),[10,50]);eq(M.payment(1000,100,.8,500),500);eq(M.payment(100,500,.8,500),0);a.throws(()=>M.payment(-1,0,0,10))
})
test('回归、IPTW与固定种子 Bootstrap',()=>{
 const reg=M.regression(3,5,7,9,11);eq(reg.alpha,3);eq(reg.beta,2)
 eq(M.didW(2,.25,8,.5,4,.5,6,.75).effect,4-16/3);a.throws(()=>M.didW(1,0,2,.5,3,.5,4,.5))
 a.deepEqual(M.bootstrap(42,1,2,3,4,5),M.bootstrap(42,1,2,3,4,5));eq(M.bootstrap(7,3,3,3,3,3).lo,3)
})
test('外推、双因素敏感性与多适应症加权',()=>{
 eq(M.extrapolate(.8,2,1,4)(4),.64);a.throws(()=>M.extrapolate(1,1,1,5))
 const v=M.sensitivity(200,.1,2000,20,.02);eq(v[1][1],0);eq(v[2][0],-60);eq(v[0][2],60)
 eq(M.pricing(100,2,40,1),80);a.throws(()=>M.pricing(100,0,40,0))
})
test('逐项独立复算旧课增加的19道计算题',()=>{
 const fx={'1_7':[(60-40)/60*100,1/.04],'2_5':[60/240*100],'3_9':[(20/100)/(-4/18),13*900-12000],'4_10':[1800/Math.sqrt(324),1000*.04*5000],'5_12':[.4/4+.8*.75,-.15/3+.6*2/3],'5_17':[.3*50000-9000,-6000/-.2],'7_8':[1000*.7**2,(.6*.9+.3*.5)/2],'8_15':[50-20],'10_1':[10-3+1],'6_9':[.04-1.96*.01,(.03+.07)*100],'9_6':[150/30,70/100*100]}
 for(let [k,num] of Object.entries(fx)){
 const qs=all.find(x=>x.id==='unit'+k).questions.filter(q=>q.type==='N')
 a.equal(qs.length,num.length)
 for(const [i,v] of num.entries())a.ok(Math.abs(v-qs[i].value)<=qs[i].eps+1e-10,k)
 }
})
test('专业课首批及续批复算脚本均正常退出',()=>{
 const {execFileSync}=require('node:child_process')
 for(const name of ['econqa','foundation','foundation_next','statscheck','statsnext','treecheck','realcheck','readcheck','costcheck','drugscheck','pricescheck','inferencecheck','marketcheck','affairscheck','burdencheck','preferencescheck','transitionscheck','recordscheck','accesscheck','pathcheck','epid27check','causal27check','methodsBcheck','causalBcheck','epidBcheck','methodsCcheck','methods27check'])execFileSync(process.execPath,['tests/'+name+'.cjs'])
})
test('公开数据子集与独立复算、公式跳转、术语与路径',()=>{
 const script=['course','evidence','glossary','catalog','library','academy','planner','formulas','project','papers'].map(k=>fs.readFileSync(k+'.js','utf8')).join('\n')
 const d=vm.runInNewContext(script+'\n;({summarizeOOP,formulas,progression,milestone,tutorials,bridgeFor,prepBefore,closeReads,dictionary,monographs})',{document:{addEventListener(){}}})
 const z=d.summarizeOOP(2010,2023);eq(z.mean,36.145560946428574);eq(z.median,35.82832718);eq(z.diff,-8.62646866)
 a.throws(()=>d.summarizeOOP(2011,2010))
 for(let x of d.formulas){a.ok(ctx.labs[x.lab]);a.ok([...C.lessons,...all].some(v=>v.id===x.course),x.name)}
 a.equal(new Set(d.formulas.map(t=>t.id)).size,20)
 a.equal(d.closeReads.length,9)
 const visited=new Set()
 for(const step of d.progression){
  const entries=d.milestone(step)
  if(step[3]!=='project')a.ok(entries.length>0)
  a.ok(['project','papers','prep/0'].includes(step[3])||ctx.labs[+step[3].split('/')[1]],step[0])
  for(const x of entries){
   a.ok(!visited.has(x.id),'路径重复 '+x.id)
   for(const pre of x.base.filter(k=>k.startsWith('unit')))a.ok(visited.has(pre),x.id+' 应在 '+pre+' 之后学习')
   visited.add(x.id)
  }
 }
 a.equal(visited.size,all.length,'主线缺课')
 a.equal(d.tutorials.length,22)
 a.equal(d.prepBefore.length,d.tutorials.length)
 d.prepBefore.forEach((list,i)=>a.ok(list.every(v=>Number.isInteger(v)&&v>=0&&v<i)))
 a.equal(d.bridgeFor(d.monographs.unit6_20),16)
 a.equal(d.bridgeFor(d.monographs.unit8_11),21)
 a.ok(all.every(x=>d.tutorials[d.bridgeFor(x)]))
 a.equal(new Set(d.dictionary.map(x=>x[0])).size,120)
 a.ok(d.tutorials.every(t=>d.monographs['unit'+t[4]]))
 a.ok(d.dictionary.every(([n,e,t,i,u])=>n&&e&&t&&C.lessons[i]&&(!u||d.monographs[u])))
})
test('编程实训数据完整性，默认 Python 输出核对',()=>{
 const exercises=require('../programming.js')
 a.equal(exercises.length,17)
 for(const x of exercises){
  a.ok(ctx.labs[x.lab]&&all.some(t=>t.id===x.lesson))
  a.equal(x.py.length,x.pyHelp.length)
  a.equal(x.r.length,x.rHelp.length)
  a.ok(x.xl.at(-1).includes('=')&&x.xlHelp&&x.issue&&x.question)
  a.ok(Number.isFinite(x.variant)&&x.variant!==x.answer)
  eq(Number(require('node:child_process').execFileSync('python3',['-c',x.py.join('\n')],{encoding:'utf8'})),x.answer)
 }
})
test('每日学习只匹配原题名或病种，去掉重复推荐',()=>{
 const source=['library','research'].map(k=>fs.readFileSync(k+'.js','utf8')).join('\n')
 const suggest=vm.runInNewContext(source+'\ndailyLessons')
 const a1=suggest({title:'Cost estimates using Markov and QALY models'},['unit5_12'])
 a.equal(a1.length,1);a.equal(a1[0].id,'unit7_8')
 a.equal(suggest({title:'医保挂网政策'},[])[0].id,'unit3_9')
 a.equal(suggest({title:'药品目录调整的形式审查'},[])[0].id,'unit9_2')
 a.equal(suggest({title:'EQ-5D in electronic health records'},['unit5_13'])[0].id,'unit8_2')
 a.equal(suggest({title:'General update',tags:['price']},[]).length,0)
})
test('双方案项目同独立几何级数及 Python 逐周期输出一致',()=>{
 const code=fs.readFileSync('project.js','utf8')
 const {cohortProject,cohortPY}=vm.runInNewContext(code+'\n;({cohortProject,cohortPY})',{Methods:M,document:{addEventListener(){}}})
 const exp=(p,r,t)=>(1-p/2)/Math.sqrt(1+r)*(1-((1-p)/(1+r))**t)/(1-(1-p)/(1+r))
 for(const [p,fee,n,r,w] of [[.14,300,10,.03,10000],[.1,0,2,0,12000],[.2,300,10,.03,1],[1,500,10,.1,30000]]){
  const z=cohortProject(p,fee,n,r,w),ea=exp(.2,r,n),eb=exp(p,r,n)
  eq(z.dc,eb*(1500+fee)-ea*1500);eq(z.dq,(eb-ea)*.75)
  eq(z.inmb,w*(eb-ea)*.75-z.dc)
  if(z.limit>=0)eq(cohortProject(p,z.limit,n,r,w).inmb,0)
 }
 a.throws(()=>cohortProject(1.1));a.throws(()=>cohortProject(.5,NaN));a.equal(cohortProject(.2).ratio,null)
 const tmp=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'pl-model-'))
 try{
 const output=require('node:child_process').execFileSync('python3',['-c',cohortPY],{cwd:tmp,encoding:'utf8'})
 const cases=[cohortProject(),cohortProject(.14,300,5),cohortProject(.14,300,10,0),cohortProject(.2)]
 output.trim().split('\n').forEach((s,i)=>{
 const parts=JSON.parse(s.slice(s.indexOf('(')).replace('(','[').replace(')',']').replace('None','null'))
 const z=cases[i]
 eq(parts[0],z.dc);eq(parts[1],z.dq);if(z.ratio!=null)eq(parts[2],z.ratio);else a.equal(parts[2],null);eq(parts[3],z.inmb)
 })
 const rows=fs.readFileSync(path.join(tmp,'cycles.csv'),'utf8').trim().split(/\r?\n/).slice(1)
 a.equal(rows.length,20)
 rows.forEach(r=>{
 const [arm,year,start,alive,dead,cost,qaly]=r.split(','),z=cases[0][arm.toLowerCase()][year-1]
 eq(+start,z[1]);eq(+alive,z[2]);eq(+dead,z[3]);eq(+cost,z[7]);eq(+qaly,z[8])
 })
 }finally{fs.rmSync(tmp,{recursive:true})}
})
test('Beta、Gamma 与对数正态分布函数的已知值及边界',()=>{
 eq(M.beta(1,1).cdf(.3),.3);eq(M.beta(2,3).cdf(.5),.6875);eq(M.beta(5,5).cdf(1),1)
 eq(M.gamma(1,500).cdf(500),1-Math.exp(-1));eq(M.gamma(2,500).cdf(1000),1-3*Math.exp(-2))
 eq(M.lognormal(0,1).cdf(1),.5);eq(M.lognormal(2,.5).mean,Math.exp(2.125))
 a.throws(()=>M.beta(.5,1));a.throws(()=>M.gamma(2,-2));a.throws(()=>M.lognormal(0,0))
})
test('Cox 模型预测、锐断点局部均值与工具变量边界',()=>{
 eq(M.cox(.64,Math.log(.5),1).survival,.8);eq(M.cox(.7,0,10).survival,.7);a.throws(()=>M.cox(1.01,0,1))
 const d=M.discontinuity(100,85,2,1,10);eq(d.tau,-15);eq(d.naive,0);a.throws(()=>M.discontinuity(1,0,1,1,-1))
 eq(M.wald(.25,.55,12,15).estimate,10);a.throws(()=>M.wald(.25,.25,12,15))
})
test('两种原因别风险的竞争，积分、无事件与极小风险',()=>{
 const v=M.competing(.2,.1,1)
 const integral=rate=>Array.from({length:10000},(_,j)=>rate*Math.exp(-.3*(j+.5)/10000)/10000).reduce((x,y)=>x+y,0)
 eq(v.first,integral(.2));eq(v.second,integral(.1))
 for(const r of [[0,0,1],[0,2,1],[.1,0,.1],[100,100,100],[10,10,0],[.2,.1,1]]){
  const w=M.competing(...r)
  eq(w.stay+w.first+w.second,1);eq(w.exit,1-w.stay)
 }
 a.ok(M.competing(1e-20,1e-20,1).first>0)
 a.ok(M.competing(.2,.2,1).first<v.first)
 a.throws(()=>M.competing(-1,.2,3));a.throws(()=>M.competing(.3,NaN,1))
})
test('两种效用测量的无差异点与解释边界',()=>{
 const x=M.elicit(10,7,.8)
 eq(x.tto,.7);eq(x.sg,.8);eq(x.delta,-1);eq(x.diff,-.1)
 eq(M.elicit(20,12,.6).delta,0);eq(M.elicit(10,0,1).diff,-1)
 for(const r of [[0,0,1],[10,12,1],[4,-1,0],[10,4,1.1]])a.throws(()=>M.elicit(...r))
})
test('限定条款核查的最宽可行区间与极端缺失',()=>{
 const v=M.evidenceBounds(200,120,30)
 eq(v.lower,.6);eq(v.upper,.75);eq(v.observed,12/17);a.equal(v.no,50)
 const w=M.evidenceBounds(200,121,29)
 eq(w.upper,v.upper);eq(w.lower-v.lower,.005)
 a.equal(M.evidenceBounds(200,0,200).observed,null)
 a.throws(()=>M.evidenceBounds(10,7,4));a.throws(()=>M.evidenceBounds(0,0,0));a.throws(()=>M.evidenceBounds(6,.5,1))
})
test('排序后剔除扩展支配，保留共线方案与净货币收益并列',()=>{
 const data=[10000,1,22000,1.2,27000,1.5,51000,2]
 const f=M.frontier(...data,45000)
 a.deepEqual(f.edge,['A','C','D']);a.deepEqual(f.best,['C'])
 a.equal(f.rows[1].reason,'扩展支配');a.equal(f.rows[1].icer,null);eq(f.rows[2].icer,34000);eq(f.rows[3].icer,48000)
 a.deepEqual(M.frontier(...data,48000).best,['C','D'])
 const col=M.frontier(3,3,1,1,2,2,4,4,1)
 a.deepEqual(col.edge,['B','C','A','D']);a.equal(col.best.length,4)
 const x=M.frontier(3,1,2,2,2,2,4,2,5)
 a.deepEqual(x.edge,['B']);a.equal(x.rows[0].reason,'严格支配');a.equal(x.rows[2].reason,'完全相同');a.equal(x.rows[3].reason,'弱支配')
 a.deepEqual(M.frontier(0,-2,2,-1,3,0,5,1,0).best,['A'])
 a.throws(()=>M.frontier(...data,-1))
})
test('隧道模型的逐期人数与独立生存乘积一致',()=>{
 for(const [p,q,r] of [[.2,.1,.05],[0,0,0],[.2,.2,.2],[1,0,0],[0,1,0],[0,0,1]]){
   const states=M.tunnel(1000,p,q,r,12)
   for(const [t,s] of states.entries()){
    eq(s.reduce((x,y)=>x+y),1000)
    eq(1000-s[3],1000*(t?1-p:1)*(t>1?1-q:1)*(1-r)**Math.max(0,t-2))
   }
 }
 a.throws(()=>M.tunnel(20,.1,.2,.2,.5));a.throws(()=>M.tunnel(1,1.1,0,0,6))
})
test('协议到期按月预算与独立等差数列对照，含零过渡、节约和非法值',()=>{
 for(const n of [1,120,311]){
  for(const k of [0,1,2,3,4,5,6]){
   const v=M.transition(n,800,600,k),old=k?n*(k+1)/2:0
   eq(v.monthsOld,old);eq(v.total,600*n*12+old*200);eq(v.difference,old*200)
   for(const r of v.months)eq(r.old+r.replaced,n)
   eq(M.transition(n,600,800,k).difference,-v.difference)
  }
 }
 a.throws(()=>M.transition(3,.1,-1,3));a.throws(()=>M.transition(1,2,3,7));a.throws(()=>M.transition(1,2,3,1.5))
 a.match(ctx.labs[52][4](120,800,600,6),/94[8],000 元/)
 a.match(ctx.labs[52][4](120,800,600,3),/48,000 元/)
})
test('操作指引第一章分档的边界及无效分项',()=>{
 for(const [p,c,e,b] of [[0,0,0,'低'],[20,20,19,'低'],[20,20,20,'较高'],[35,30,24,'较高'],[35,30,25,'高'],[60,50,40,'高']]){
  a.equal(M.band(p,c,e).level,b)
  a.ok(ctx.labs[53][4](p,c,e).includes('自评点数'+b))
 }
 a.throws(()=>M.band(61,20,20));a.throws(()=>M.band(20,20,-1));a.throws(()=>M.band(10,60,40))
})
test('续约与首发价格课八道数值题复算，先修及题名匹配',()=>{
 const cases={'9_4':[180+120+60,(60+30)*150,200-120,90*700*12],'9_5':[90-38-21-27,960*36/24,Math.ceil(45/20)*750,100*(1200/900-1)]}
 const source=['library','research'].map(k=>fs.readFileSync(k+'.js','utf8')).join('\n')
 const suggest=vm.runInNewContext(source+'\ndailyLessons')
 for(const [id,expected] of Object.entries(cases)){
  const x=all.find(y=>y.id==='unit'+id),qs=x.questions.filter(q=>q.type==='N')
  a.equal(qs.length,4)
  qs.forEach((q,i)=>a.ok(Math.abs(q.value-expected[i])<=q.eps+1e-9,q.question))
  a.ok(x.refs.every((r,i)=>r[5]==='2026-12-31'&&x.body.includes('['+(i+1)+']')))
  a.equal(suggest({title:x.title},[])[0].id,x.id)
 }
})
test('PMID 36112849 表 3 与修订版的决策边界及输入',()=>{
 const {darthRuns:r,darthDecision:decide}=vm.runInNewContext(fs.readFileSync('replication.js','utf8')+'\n;({darthRuns,darthDecision})',{document:{addEventListener(){}}})
 const expected=[[116374,18.879],[202536,20.199],[296300,21.097],[218789,19.636]]
 expected.forEach(([c,q],i)=>{eq(Math.round(r[0][i][0]),c);eq(+r[0][i][1].toFixed(3),q)})
 for(const [w,o,n] of [[0,'SoC','SoC'],[65400,'B','SoC'],[100000,'B','B'],[104300,'B','AB'],[105000,'AB','AB']]){
  a.equal(decide(r[0],w).best,o);a.equal(decide(r[1],w).best,n)
 }
 for(const w of [NaN,-1,300001,Infinity])a.throws(()=>decide(r[1],w))
 for(const [i,x,y] of [[0,65288,104461],[1,65611,104125]]){
  const z=decide(r[i],0)
  eq(Math.round(z.icers[0]),x);eq(Math.round(z.icers[1]),y)
  a.equal(decide(r[i],z.icers[0]).best,'SoC 与 B')
  a.equal(decide(r[i],z.icers[1]).best,'B 与 AB')
 }
})
test('相关系数与带截距回归、两组平行线和残差',()=>{
 const ordinary=M.regression(1,4,4,6,10)
 eq(ordinary.r,20/Math.sqrt(440));eq(ordinary.r2,40/44);eq(ordinary.sse,4)
 a.equal(M.regression(3,3,3,3,3).r,null)
 eq(M.regression(1,4,9,6,10).beta,2);eq(M.regression(1,4,4,6,15).beta,3)
 const z=M.trialANCOVA(5,6,10,9,13,14)
 eq(z.b,1.25);eq(z.a,2);eq(z.c,2.5);eq(z.se,Math.sqrt(11/12));eq(z.sse,3)
 a.deepEqual(z.res,[.5,-1,.5,-.5,1,-.5])
 const alt=M.trialANCOVA(5,9,10,9,13,14)
 eq(alt.b,z.b);eq(alt.c,1.5)
 a.throws(()=>M.trialANCOVA(5,6,10,9,13,25))
})
test('统计 16 至 17 的练习复算与引文登记',()=>{
 const cases={'6_16':[-12/Math.sqrt(16*25),30/12,11-2*3,1-18/60],'6_17':[9-.75*4,(8+13)/(6+8),80/(23-3),4-.3*(10-6)]}
 for(const [k,nums] of Object.entries(cases)){
  const x=all.find(v=>v.id==='unit'+k)
  const qs=x.questions.filter(q=>q.type==='N')
  a.equal(nums.length,qs.length)
  qs.forEach((q,i)=>a.ok(Math.abs(q.value-nums[i])<=q.eps+1e-10))
  x.refs.forEach((r,i)=>a.ok(r[5]==='2026-12-31'&&x.body.includes('['+(i+1)+']')))
 }
})
test('二项模型从优势回到风险，核对两部预算两种顺序和边界',()=>{
 const alpha=Math.log(.25),b=Math.log(12/7)
 eq(B.logistic(alpha,b,0),.2);eq(B.logistic(alpha,b,1),.3)
 const z=M.twoPartBudget(1000,.4,2000,.5,1800)
 eq(z.delta,100);eq(z.total,100000);eq(z.coverage,200);eq(z.intensity,-100);eq(z.first,-80);eq(z.second,180)
 for(const p of [0,.3,1])for(const q of [0,.75,1]){
  const w=M.twoPartBudget(240,p,600,q,400)
  eq(w.coverage+w.intensity,w.first+w.second);eq(w.total,240*(w.alt-w.base))
 }
 for(const v of [[0,.2,1,0,2],[1.2,.5,1,0,2],[1,.1,0,0,1],[10,.3,20,1.1,20],[10,-.1,50,.1,60]])a.throws(()=>M.twoPartBudget(...v))
})
test('逐题复核统计学 18、19 课的八项计算及引文',()=>{
 const cases={'6_18':[(60/40)/(40/60),1/(1+Math.exp(-Math.log(.25/.75)-Math.log(3))),100*((.2+.6)-(.1+.5))/2,Math.sqrt(4/100)],
  '6_19':[Math.exp((Math.log(400)+Math.log(1600))/2),.35*2400,(.4*3000-.25*4000)*500,.45*(1600-2000)]}
 for(const [k,nums] of Object.entries(cases)){
  const x=all.find(v=>v.id==='unit'+k),qs=x.questions.filter(q=>q.type==='N')
  a.equal(nums.length,qs.length)
  qs.forEach((q,i)=>a.ok(Math.abs(q.value-nums[i])<=q.eps+1e-10))
  x.refs.forEach((r,i)=>a.ok(r[5]==='2026-12-31'&&x.body.includes('['+(i+1)+']')))
 }
})
test('中英文动态研习连接回归四课并排除已有推荐',()=>{
 const daily=vm.runInNewContext(['library','research'].map(k=>fs.readFileSync(k+'.js','utf8')).join('\n')+'\ndailyLessons')
 for(const [i,title] of ['Pearson correlation','协方差分析','adjusted odds ratios','Health care costs'].entries()){
  const id='unit6_'+(16+i)
  a.equal(daily({title},[])[0].id,id)
  a.equal(daily({title},[id]).length,0)
 }
 a.equal(daily({title:'回归校园'},[]).length,0)
})
test('病例选择前后四格，独立选择和不可比人群',()=>{
 const z=M.selection(.1,.8,.8,.9)
 eq(z.u0,2000/2250);eq(z.u1,2250/4250);eq(z.diff,(2250/4250-2000/2250)*100)
 eq(M.selection(.25,.5,.5,1).diff,0);eq(M.selection(1,0,0,1).diff,100)
 a.throws(()=>M.selection(.1,0,0,0));a.throws(()=>M.selection(1.01,1,0,1))
})
test('论文粗 RR 舍入、反向和零分母',()=>{
 const z=M.rrAudit(12,110,20,120,.65,2)
 eq(z.rr,36/55);eq(z.rd,-190/33);a.ok(z.match)
 a.ok(!M.rrAudit(12,110,20,120,.66,2).match)
 a.ok(M.rrAudit(1,8,1,1,.13,2).match);a.ok(M.rrAudit(0,1,1,1,0,2).match)
 for(const x of [[3,2,1,2,1,2],[1,2,0,2,1,2],[1,2,1,2,1.25,1],[1,2,1,2,1,7]])a.throws(()=>M.rrAudit(...x))
})
test('独立分母、人时和患病率边界',()=>{
 const z=M.rates(24,800,72,900)
 eq(z.rate,30);eq(z.prev,8);eq(M.rates(0,.5,1,1).prev,100)
 a.throws(()=>M.rates(3,0,0,1));a.throws(()=>M.rates(2,.5,4,3))
})
test('直接标化和人口权重反转',()=>{
 const z=M.standard(10,80,20,90,.8,.2,.4)
 eq(z.ca,66);eq(z.cb,34);eq(z.sa,38);eq(z.sb,48)
 for(const x of [0,1])eq(M.standard(10,80,20,90,.8,.2,x).sa,x?80:10)
 a.throws(()=>M.standard(-1,80,20,90,.8,.2,.4));a.throws(()=>M.standard(0,80,20,90,.8,.2,1.1))
})
test('精读的来源、报告段落及五项原表复算',()=>{
 const p=vm.runInNewContext(fs.readFileSync('papers.js','utf8')+'\n;closeReads',{document:{addEventListener(){}}})
 a.equal(new Set(p.map(x=>x.pmid)).size,p.length)
 for(const x of p){
  a.ok(x.pmc||x.fullUrl?.startsWith('https://www.bmj.com/content/'))
  a.ok(x.doi.startsWith('10.')&&x.authors&&x.scope&&x.sensitivity&&x.result&&x.figure&&x.drill.length===2&&x.talk.length===6&&x.qa.length>=2,x.pmid)
  a.ok(ctx.labs[x.lab]&&[...C.lessons,...all].some(y=>y.id===x.lesson))
 }
 for(const [id,v,k] of [['42726482',168/305*100,2],['43056120',12.79-20.19,2],['42867867',100*(85/106-1),2],['32345662',9772/75880*100,4],['20228141',2174/3221*100,3]]){
  const answer=p.find(x=>x.pmid===id).drill[1].replaceAll('−','-')
  a.ok(answer.includes(v.toFixed(k)),id+' '+v)
 }
})
test('政策实战核对组均值、安慰剂和逐一排除',()=>{
 const {policyEstimate}=vm.runInNewContext(fs.readFileSync('project.js','utf8')+'\n;({policyEstimate})',{document:{addEventListener(){}}})
 const base=policyEstimate()
 eq(base.placebo,.5);eq(base.did,-27.5);eq(base.series[0][1],100);eq(base.series[1][2],66)
 for(const [k,r] of Object.entries({A:-80/3,B:-30,C:-30,D:-70/3}))eq(policyEstimate(k).did,r)
 a.throws(()=>policyEstimate('E'))
})
