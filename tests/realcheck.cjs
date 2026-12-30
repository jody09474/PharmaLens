const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const real=fs.readFileSync(fs.existsSync(path.join(__dirname,'real.js'))?path.join(__dirname,'real.js'):path.join(__dirname,'../content/real.js'),'utf8')
const answerKeys=[],bodies=[],qs=new Set(),paras=new Set(),nums=[],types={S:0,M:0,N:0},refNum=[]
vm.runInNewContext(real,{chapter:(id,en,goal,base,lab,refs,body,questions)=>{
 const ls=body.trim().split('\n').filter(l=>l&&!l.startsWith('#'))
 const clean=ls.join('').replace(/[^\u4e00-\u9fff]/g,'')
 console.log(id,clean.length,refs.length,questions.trim().split('\n').length)
 for(const p of ls){assert(!paras.has(p));paras.add(p)}
 assert(refs.length>=3&&new Set(refs.map(r=>r[1])).size===refs.length)
 refs.forEach((r,i)=>assert(r.length===5&&r.every(t=>t)&&r[1].startsWith('https://')&&body.includes('['+(i+1)+']')))
 refNum.push(refs.length)
 const rows=questions.trim().split('\n')
 assert(rows.length>=10)
 rows.forEach((s,i)=>{
 const q=s.split('|'),[t,stem,ans]=q
 assert(!qs.has(stem));qs.add(stem);if(t!=='N')answerKeys.push(t==='S'?ans:ans+':'+[...ans].map(c=>q[3+c.charCodeAt(0)-65]).join('；'))
 assert(q.length===({S:7,M:8,N:6})[t] && q.every(x=>x.length) && q.at(-1).length>=12,q)
 if(t==='M')assert(/^(AB|AC|AD|BC|BD|CD|ABC|ABD|ACD|BCD|ABCD)$/.test(ans))
 if(t==='N'){assert(Number.isFinite(+ans)&&+q[3]>0);nums.push([id,i+1,+ans,+q[3]])}
 else assert(new Set(q.slice(-5,-1)).size===4)
 types[t]++
 })
 bodies.push([id,clean.length,base,lab])
}})
console.log(types)
const expected=[
  850/1600*100,100*(345+500-460)/500,100*(.7*.90+.3*.8),
  14*6/3,100*(30+30-10)/60,48-42,100*(15/30+90/90)/2,
  100*(.75*.04+.25*.2),-12-(-3),1/(.5*.04+.5*.16),100*(12+28)/(300+100),
  100*(.18-.25),100*(-6+2)/20,1/(1-.80),(20*2+4/3*6)/(20+4/3)-4]
assert.equal(expected.length,nums.length)
nums.forEach(([id,i,ans,eps],j)=>assert(Math.abs(ans-expected[j])<=eps,id+'#'+i))
assert.deepEqual(bodies.map(e=>e[0]),['8_1','8_7','8_9','8_10'])
assert(bodies.every(([id,n,base,lab])=>n>=2000&&base.length&&Number.isInteger(lab)))
assert.deepEqual(refNum,[4,4,4,4])
assert.deepEqual(answerKeys.map(x=>x.split(':')[0]).filter(x=>/^[A-D]+$/.test(x)),['ABD','AC','AC','BD','ACD','BC','ACD','BD'])
const actual=[
  '包含有效状态和开具时点的处方表','没有检索到符合规则的本院发药记录','提供改进证据质量与透明度的实践指导','电子健康记录与保险理赔资料','接口覆盖、字段映射及补传时点',
  '第负一百八十天','零天','必须活到取药才有资格进入暴露组','基线协变量的检出情况会受回看长度影响',
  '需要评估的共同原因','相对尺度相同，绝对降低分别为 2 和 12 个百分点','不同处理组的层次构成与各层基线风险','区间覆盖无关联值一，仍须评估混杂和选择过程',
  '同一患者若当初接受另一策略时第七天的结局','前者在实际已治疗者中取平均，后者在目标总体中取平均','个体结局是否依赖其他人的处理分配','分别保留时间范围、分析策略和效应尺度']
assert.deepEqual(answerKeys.filter(x=>!x.includes(':')),actual)
assert.equal(648/810,.8)
assert.equal((648+90)/900,.82)
assert.equal((84+90+81+72+78)/5,81)
const coverage=(carry)=>{
 let last=0,total=0
 for(const day of [0,25,66]){
  const start=carry?Math.max(last,day):day
  total+=Math.max(0,Math.min(start+30,90)-Math.max(last,start))
  last=start+30
 }
 return total
}
assert.equal(coverage(true),84)
assert.equal(coverage(false),79)
const mix=(p,a,b)=>(1-p)*a+p*b
assert.equal(mix(.5,.05,.2),.125)
assert.equal(mix(.5,.1,.4),.25)
assert.equal(1/(mix(.5,.1,.4)-mix(.5,.05,.2)),8)
const weight=(score)=>(2/score+6/.75)/(1/score+1/.75)-4
assert.equal(weight(.25),-1)
assert.equal(weight(.05),-1.75)
console.log('Validated',bodies.reduce((n,a)=>n+a[1],0),'Han characters,',qs.size,'unique questions,',nums.length,'recalculations and 16 complete citations')
