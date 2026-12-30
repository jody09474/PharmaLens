const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const direct=fs.existsSync(path.join(__dirname,'inference.js'))
const root=path.join(__dirname,direct?'../med':'..')
const courseText=fs.readFileSync(path.join(__dirname,direct?'inference.js':'../content/inference.js'),'utf8')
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
assert.deepEqual(bodies.map(b=>b[0]),['6_12','6_13','6_14','6_15'])
assert(bodies.every(([id,n,base,lab])=>n>=2000&&Number.isInteger(lab)&&base.length))
assert.deepEqual(bodies.map(b=>b[3]),[23,21,23,21])
assert.deepEqual(types,{S:16,M:8,N:16})
assert.deepEqual(multi,['ACD','BD','ACD','ABD','ABD','ACD','ACD','ABD'])
assert.deepEqual(choices,[
 '同一患者在两种规定条件下各有一次评分且编号可核对','配对差值的算术平均数','检验时将该对排除','同一人贡献多天评分且依次接触不同处理',
 '10 人','chisq.test(tab,correct=FALSE)','正负偏差都经过平方，大偏离对应大统计量','分别保留估计名称、调整方式与结果',
 '各笔费用的实际金额及距离','26','两个总体可用共同分布形状的平移描述','通常不能，需要合并排名或等价的频数资料',
 '在任一原假设为真时，错误宣称整体成功必然误拒该假设','一项','反复研究时错误发现比例的期望至多为 5%','按方案报告达标情况，剂量间差异需要另外的直接对比'])
const near=(x,y,tol=1e-8)=>assert(Math.abs(x-y)<=tol,x+' != '+y)
const expected=[
 (3-1+4+2)/4,9/Math.sqrt(36),16+9-2*6,48-5-3-1,
 60*36/240,(18-12)**2/12,(4-1)*(3-1),100*(18/120-20/80),
 (2+3+4)/3,16-4*5/2,4+1,100*2/(2**6),
 100*(1-.95**6),.04/10,Math.max(.01*3,.011*2),18-30-(7-10)]
assert.equal(nums.length,expected.length)
nums.forEach(([id,i,ans,eps],j)=>near(ans,expected[j],eps))
const src=['math','labs','advanced'].map(n=>fs.readFileSync(path.join(root,n+'.js'),'utf8')).join('\n')
const {Methods,StudyStats,labs}=vm.runInNewContext(src+'\n;({Methods,StudyStats,labs})')
const observations=[[1,3,2,4,5],[-1,0,2,7,7],[2,5,9,12,16],[2,5,9,12,160],[2,5,9,12,5]]
const [right,wrong,base,tail,tie]=observations.map(a=>{
 assert(labs[23][4](...a).includes('中位数'))
 return Methods.describe(...a)
})
near(right.mean,3);near(right.sd,Math.sqrt(2.5));near(right.se,Math.sqrt(.5))
near(wrong.mean,3);near(wrong.sd,Math.sqrt(14.5));near(wrong.se,Math.sqrt(2.9))
near(base.mean,8.8);near(tail.mean,37.6);near(base.median,9);near(tail.median,9);near(tie.median,5)
// The two-tailed t probability for four degrees of freedom has a closed form.
function df4(d){const t=d.mean/d.se,u=Math.abs(t)/Math.sqrt(4+t*t);return 1-1.5*u+u**3/2}
near(df4(right),.0132356,1e-6);near(df4(wrong),.15292015,1e-6)
near(right.mean-2.7764451*right.se,1.03675684,1e-6)
near(right.mean+2.7764451*right.se,4.96324316,1e-6)
const [small,large,old,young]=[[100,20,100,10],[1000,200,1000,100],[500,100,500,60],[100,20,100,16]].map(a=>{
 assert(labs[21][4](...a).includes('置信区间'))
 return StudyStats.riskCI(...a)
})
near(small.rd,-.1);near(small.se,.05);near(small.low,-.198);near(small.high,-.002)
near(large.rd,-.1);near(large.low,-.13099032);near(large.high,-.06900968)
near((482/2104)/(1110/4321),.892,.0005)
function chi(yates){return [15,85,15,85].reduce((s,e,i)=>s+(Math.abs([10,90,20,80][i]-e)-yates)**2/e,0)}
near(chi(0),3.921568627);near(chi(.5),3.176470588)
function choose(n,k){let x=1;for(let i=1;i<=k;i++)x*=(n-i+1)/i;return x}
const hyper=Array.from({length:31},(_,j)=>choose(30,j)*choose(170,100-j)/choose(200,100))
near(hyper.filter(p=>p<=hyper[10]+1e-12).reduce((a,b)=>a+b,0),.07342759)
const ranks=[]
for(let a=1;a<=4;a++)for(let b=a+1;b<=5;b++)for(let c=b+1;c<=6;c++)ranks.push(a+b+c-6)
near(ranks.filter(u=>u<=1||u>=8).length/ranks.length,.2)
const signed=[1,2,3,4,5].reduce((a,r)=>a.concat(a.map(x=>x+r)),[0])
near(signed.filter(s=>s<=3||s>=12).length/signed.length,.3125)
assert.deepEqual([1,2,20].flatMap(a=>[0,2,3].map(b=>a-b)).sort((a,b)=>a-b),[-2,-1,-1,0,1,2,17,18,20])
near(1-.95**8,.33657957)
const p=[.018,.004,.046,.012], order=[0,1,2,3].sort((i,j)=>p[i]-p[j])
let prev=0
for(const [j,i] of order.entries()){
 prev=Math.max(prev,p[i]*(4-j))
 near(prev,[.036,.016,.046,.036][i])
 near(4*p[i],[.072,.016,.184,.048][i])
}
near(old.rd,-.08);near(old.low,-.12517364);near(old.high,-.03482636)
near(young.rd,-.04);near(young.low,-.14634693);near(young.high,.06634693)
const diff=old.rd-young.rd,se=Math.hypot(old.se,young.se)
near(diff,-.04);near(se,.058950827)
near(diff-1.96*se,-.155543621);near(diff+1.96*se,.075543621)
console.log('Inference checks passed. All 40 items and lab examples verified.')
