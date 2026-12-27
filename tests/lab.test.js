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
const code=['course','evidence','catalog','texts','studies','academy'].map(k=>fs.readFileSync(path.resolve(__dirname,'..',k+'.js'),'utf8')).join('\n')
const C=vm.runInNewContext(code+'\n;({routeMap,editions,questions,lessons,curricula,coachText,levels})')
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
  a.ok(x.lab>=0&&x.lab<23&&x.questions.length>=5)
  for(const q of x.questions)a.ok(q.length===4&&q.every(v=>v.trim())&&q[1]!==q[2],x.id)
 }
 for(const x of [...C.lessons,...C.editions]){
  const prompts=new Set(Array.from({length:12},(_,i)=>C.coachText(x,i)))
  a.equal(prompts.size,12)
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
