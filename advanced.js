// Independent didactic calculations. Interface follows labs.js. No clinical or payment recommendations.
const Methods=(()=>{
 const check=(ok,msg)=>{if(!ok)throw Error(msg||'输入超出实验范围')}
 const prob=p=>check(p>=0&&p<=1,'概率或比例必须在 0 至 1 之间')
 const int=(v,max=1000000)=>check(Number.isInteger(v)&&v>=0&&v<=max,'请输入 0 至 '+max+' 的整数')
 const sums=a=>a.reduce((s,v)=>s+v,0)
 function describe(...a){
  const mean=sums(a)/a.length,median=a.slice().sort((a,b)=>a-b)[2],sd=Math.sqrt(sums(a.map(x=>(x-mean)**2))/4)
  return {mean,median,sd,se:sd/Math.sqrt(5)}
 }
 function predict(p,se,sp){
  ;[p,se,sp].forEach(prob)
  const tp=p*se,fp=(1-p)*(1-sp),tn=(1-p)*sp,fn=p*(1-se)
  return {tp,fp,tn,fn,ppv:tp+fp?tp/(tp+fp):null,npv:tn+fn?tn/(tn+fn):null}
 }
 function bin(n,p,k){
  int(n,150);prob(p);int(k,n);check(n>0,'至少一次试验')
  let arr=[1]
  for(let i=0;i<n;i++)arr=Array.from({length:i+2},(_,j)=>(arr[j]||0)*(1-p)+(arr[j-1]||0)*p)
  return arr
 }
 // Simpson quadrature over the bounded standard normal range; excludes < 4e−33 total tail.
 function normal(m,s,l,h){
  check(s>0&&h>l,'标准差须为正，区间上界须大于下界')
  const a=Math.max(-12,(l-m)/s),b=Math.min(12,(h-m)/s)
  if(a>=b)return 0
  const d=(b-a)/1200,f=z=>Math.exp(-z*z/2)/Math.sqrt(2*Math.PI)
  let sum=f(a)+f(b)
  for(let i=1;i<1200;i++)sum+=(i%2?4:2)*f(a+i*d)
  return Math.min(1,sum*d/3)
 }
 function allocate(w,ca,cb,a,b,n){
  int(n);check(w>=0&&ca>0&&cb>0&&n*ca<=w&&a>=0&&b>=0,'成本须为正，收益非负，A 的支出不得超过预算')
  const B=Math.floor((w-n*ca)/cb)
  return {B,res:w-ca*n-cb*B,total:n*a+B*b,loss:(Math.floor(w/cb)-B)*b}
 }
 function cohort(n,p,c,u,r){
  int(n,60);prob(p);check(n>0&&c>=0&&u<=1&&r>=0&&r<=1,'周期 1–60，年费非负，效用不超过 1，贴现率用 0–1 小数')
  let alive=1,cost=0,q=0,early=0
  return Array.from({length:n},(_,i)=>{
    let end=alive*(1-p),mid=(alive+end)/2,df=(1+r)**(-i-.5)
    const row=[i+1,alive,end,1-end,df,mid*c*df,mid*u*df,cost+=mid*c*df,q+=mid*u*df,early+=alive*u*df]
    alive=end;return row
  })
 }
 function convert(p,t,h){
  prob(p);check(p<1&&t>0&&h>=0,'原时长为正，目标时长非负，概率小于 1')
  const rate=-Math.log1p(-p)/t
  return {rate,risk:-Math.expm1(-rate*h)}
 }
 function ratios(a,b){
  prob(a);prob(b);check(a>0&&a<1&&b<1,'对照风险须在 0 和 1 之间，新组风险须小于 1')
  return [b/a,b*(1-a)/(a*(1-b)),Math.log1p(-b)/Math.log1p(-a)]
 }
 function info(p,a,b){
  prob(p)
  return p*Math.max(0,a)+(1-p)*Math.max(0,b)-Math.max(0,p*a+(1-p)*b)
 }
 function value(p,a,b,c,d){
  prob(p)
  const row1=(a+b)/2,row2=(c+d)/2
  return [info(p,row1,row2),p*info(.5,a,b)+(1-p)*info(.5,c,d)]
 }
 function daly(n,y,m,t,w){int(n);int(m);prob(w);check(y>=0&&t>=0);return [n*y,m*t*w]}
 function payment(price,deduct,rate,limit){
  prob(rate);check(Math.min(price,deduct,limit)>=0,'费用和限额不能为负')
  return Math.min(limit,Math.max(0,price-deduct)*rate)
 }
 function regression(a,b,c,d,e){
  const v=[a,b,c,d,e],mean=sums(v)/5,beta=sums(v.map((y,i)=>(i-2)*y))/10
  const pred=v.map((_,i)=>mean+beta*(i-2))
  const syy=sums(v.map(y=>(y-mean)**2)),sse=sums(v.map((y,i)=>(y-pred[i])**2))
  return {beta,alpha:mean-2*beta,pred,sse,r:syy?beta*Math.sqrt(10/syy):null,r2:syy?1-sse/syy:null}
 }
 function didW(y1,p1,y2,p2,y3,p3,y4,p4){
  const ps=[p1,p2,p3,p4]
  check(ps.every(x=>x>0&&x<1),'教学中四个评分均须严格介于零和一之间')
  const w=[1/p1,1/p2,1/(1-p3),1/(1-p4)]
  const a=(w[0]*y1+w[1]*y2)/(w[0]+w[1]),b=(w[2]*y3+w[3]*y4)/(w[2]+w[3])
  return {w,a,b,effect:a-b}
 }
 function bootstrap(seed,...data){
  int(seed,4294967295)
  let s=seed,rand=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296)
  const draws=Array.from({length:2000},()=>sums(data.map(()=>data[Math.floor(rand()*5)]))/5).sort((a,b)=>a-b)
  return {mean:sums(data)/5,lo:draws[49],hi:draws[1949],curve:draws.filter((_,i)=>i%20===0)}
 }
 function extrapolate(s,t,k,h){
  check(s>0&&s<1&&t>0&&k>0&&k<=8&&h>=t,'锚点生存率介于零和一，锚点时间正，形状在 (0,8]，预测期不短于锚点')
  return x=>s**((x/t)**k)
 }
 function sensitivity(c,e,w,dc,de){
  check(w>=0&&dc>=0&&de>=0)
  return [-1,0,1].map(i=>[-1,0,1].map(j=>w*(e+j*de)-(c+i*dc)))
 }
 function pricing(a,n,b,m){
  int(n);int(m);check(n+m>0&&Math.min(a,b)>=0)
  return (a*n+b*m)/(n+m)
 }
 return {describe,predict,bin,normal,allocate,cohort,convert,ratios,info,value,daly,payment,regression,didW,bootstrap,extrapolate,sensitivity,pricing}
})()
if(typeof module!=='undefined')module.exports=Methods
if(typeof labs!=='undefined'){
 const M=Methods,show=n=>n===null?'分母为零':percent(n)
 const bar=(k,x)=>'<p>'+k+'　'+show(x)+'</p><progress value="'+(x||0)+'" max="1"></progress>'
 function block(title,stepsText,chartText,guide){return '<strong>'+title+'</strong>'+steps(stepsText,guide)+chartText}
 const table=(head,rows)=>'<div class="wide" tabindex="0"><table><thead><tr>'+head.split('|').map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+(typeof x==='number'?Number(x.toPrecision(6)):x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>'
 labs.push(
 ['描述统计与离群值',10,'观测一|观测二|观测三|观测四|观测五',[2,4,6,8,10],(...v)=>{
  const d=M.describe(...v)
  return block('均值 '+fmt(d.mean)+' · 中位数 '+fmt(d.median),'总和 '+fmt(5*d.mean)+' ÷ 5。离均差平方和除以 4 再开方，样本标准差 '+fmt(d.sd)+'。除以 √5 得均值标准误 '+fmt(d.se),plot([v,v.map(()=>d.mean)],['观测值','均值'],'横轴按输入顺序；纵轴为原单位。'),'把末值换成 200。比较均值与中位数的移动幅度。')
 },'五个等权数值，标准误按独立同分布抽样解释。'],
 ['贝叶斯公式与筛查预测值',9,'患病率（0–1）|灵敏度（0–1）|特异度（0–1）',[.1,.9,.95],(...v)=>{
  const d=M.predict(...v)
  return block('阳性预测值 '+show(d.ppv)+' · 阴性预测值 '+show(d.npv),'真阳性比例 ÷ 全部阳性比例。阴性同理。下表显示对全人群的占比。',bar('真阳性',d.tp)+bar('假阳性',d.fp)+bar('真阴性',d.tn)+bar('假阴性',d.fn),'患病率降至 0.01 时，少数真阳性更容易被假阳性淹没。')
 },'给定人群准确度稳定，忽略验证偏倚。只演示概率。'],
 ['二项分布与事件计数',10,'试验次数 n（1–150）|事件概率 p（0–1）|指定事件数 k',[5,.2,1],(n,p,k)=>{
  const a=M.bin(n,p,k)
  return block('恰好 '+k+' 次的概率 '+show(a[k]),'C(n,k) × pᵏ × (1−p)ⁿ⁻ᵏ。逐次累加成功与失败两条路径，期望 np＝'+fmt(n*p),plot([a],['概率质量'],'横轴为 0 到 '+n+' 次，折线仅连接离散点。'),'比较 k 为 0 和 2 的情况。期望不一定是必然结果。')
 },'独立试验，事件概率恒定。'],
 ['正态分布与区间概率',10,'均值 μ|标准差 σ|区间下界|区间上界',[100,10,98,102],(m,s,l,h)=>{
  let p=M.normal(m,s,l,h)
  return block('区间概率 '+show(p),'两端减均值再除标准差，得 '+fmt((l-m)/s)+' 到 '+fmt((h-m)/s)+'。数值积分求曲线下面积。',plot([steps31(x=>Math.exp(-((8*x-4)**2)/2)/(s*Math.sqrt(2*Math.PI)))],['概率密度'],'横轴 '+fmt(m-4*s)+' 至 '+fmt(m+4*s)+'，高度是密度。')+bar('区间面积',p),'固定区间并缩小标准差。中心附近的概率怎样变化？')
 },'连续变量服从正态分布。超过 12 个标准差的极小尾部舍去。'],
 ['预算约束与机会成本',6,'预算（元）|A 单人成本|B 单人成本|A 人均获益（天）|B 人均获益（天）|A 人数',[12000,600,400,3,2.4,10],(w,a,b,x,y,n)=>{
  let r=M.allocate(w,a,b,x,y,n),mx=Math.floor(w/a)
  return block('B 可覆盖 '+r.B+' 人 · 合计 '+fmt(r.total)+' 天','剩余预算除以 B 单价取整。结余 '+fmt(r.res)+' 元。相对于全选 B，放弃 '+fmt(r.loss)+' 天。',plot([steps31(s=>M.allocate(w,a,b,x,y,Math.min(1000000,Math.floor(Math.min(1000000,mx)*s))).total)],['总获益'],'横轴为 A 人数从 0 至 '+Math.min(1000000,mx)+' 的整数抽样。'),'逐一增加 A 数量，整人约束可能带来不连续的变化。')
 },'两方案服务不同人，收益可加，需求充足。只比较健康获益。'],
 ['Markov 逐周期成本与半周期校正',20,'年数（1–60）|年死亡概率|年成本（元）|存活效用|年贴现率（小数）',[5,.1,10000,.8,.03],(...v)=>{
   let a=M.cohort(...v),r=a.at(-1)
   return block('累计 '+fmt(r[7])+' 元 · '+fmt(r[8])+' QALY','期末存活＝期初×(1−死亡概率)。平均存活乘年奖励，再乘期中贴现因子。相同期中贴现下，按期初存活累计 '+fmt(r[9])+' QALY。',plot([[1,...a.map(r=>r[2])],[0,...a.map(r=>r[3])]],['存活','死亡'],'横轴 0 至 '+a.length+' 年。')+table('年|年初存活|年末存活|累计死亡|贴现因子|本期元|本期QALY|累计元|累计QALY',a.map(row=>row.slice(0,9))),'首年死亡率改为零并检查两种积分方法是否相同。')
 },'两状态、死亡吸收、固定风险。半周期校正用梯形近似，贴现独立按年中处理。'],
 ['转移概率与风险率换算',20,'原区间概率|原时长（年）|目标时长（年）',[.36,1,.5],(p,t,h)=>{
  const v=M.convert(p,t,h)
  return block('目标概率 '+show(v.risk),'年风险率＝−ln(1−p)/t＝'+fmt(v.rate)+'。累计风险＝1−exp(−风险率×时长)。',plot([steps31(x=>M.convert(p,t,x*h).risk)],['累计风险'],'横轴 0 至 '+h+' 年。'),'将区间减半，比较结果与直接除以二的差异。')
 },'风险率不随时间变化，单一出口，不适用于竞争风险。'],
 ['OR、RR 与恒定风险率下的 HR',9,'对照累计风险|新组累计风险',[.4,.2],(a,b)=>{
  let [rr,or,hr]=M.ratios(a,b)
  return block('RR '+fmt(rr)+' · OR '+fmt(or)+' · 推算 HR '+fmt(hr),'RR＝新风险/旧风险。OR 比较两组 p/(1−p)。恒定风险率假设下，HR＝ln(1−新风险)/ln(1−旧风险)。',plot([[rr,or,hr]],['比值'],'横轴依次为 RR、OR、HR，连线不代表时间。'),'将两组风险同时缩小十倍，观察 OR 如何接近 RR。')
 },'相同随访时间，无删失。只作指数生存假设下的比较，未拟合 Cox 模型。'],
 ['完全信息价值 EVPI',25,'状态一概率|状态一增量净收益（元）|状态二增量净收益（元）',[.4,10000,-5000],(p,a,b)=>{
  const v=M.info(p,a,b)
  return block('人均 EVPI '+fmt(v)+' 元','先逐状态选较优方案再取期望，减去当前按期望决策的净收益 '+fmt(Math.max(0,p*a+(1-p)*b))+' 元。',plot([steps31(x=>M.info(x,a,b))],['元'],'横轴为状态一概率 0–1。'),'让两种状态均偏好同一方案，查看有无消除不确定性的收益。')
 },'两方案、两个互斥状态。对照增量净收益为零。'],
 ['部分完美信息价值 EVPPI',25,'分层一概率|层一情形甲 INMB|层一情形乙 INMB|层二情形甲 INMB|层二情形乙 INMB',[.5,12000,-4000,3000,-9000],(p,...v)=>{
  const [a,b]=M.value(p,...v)
  return block('分层信息价值 '+fmt(a)+' 元','每层两种情形各占一半，先在层内求平均后决策。完全信息价值 '+fmt(a+b)+' 元，剩余 '+fmt(b)+' 元。',plot([steps31(x=>M.value(x,...v)[0])],['EVPPI'],'横轴为第一层概率。'),'若两层平均净收益均为正，获知所属层还能改变决策吗？')
 },'仅展示二层离散情景。假设只揭示分层，层内情形仍未知。'],
 ['伤残调整生命年 DALY',15,'死亡人数|人均损失年|患病人数|人均病程（年）|伤残权重',[2,10,100,.5,.2],(...v)=>{
  let [a,b]=M.daly(...v)
  return block('DALY '+fmt(a+b)+' 年','早死损失 YLL＝人数乘损失年。伤残损失 YLD＝人数乘病程乘权重。',plot([[a,b]],['损失年'],'左侧 YLL，右侧 YLD。'),'将伤残权重改为零。健康损失越小越好，方向与 QALY 不同。')
 },'简化发病法，假设无重复计量且权重不变，不代替正式疾病负担研究。'],
 ['起付线、报销与封顶',18,'合规费用（元）|起付线（元）|报销比例|赔付上限（元）',[12000,2000,.7,6000],(p,d,r,l)=>{
  const a=M.payment(p,d,r,l)
  return block('支付 '+fmt(a)+' 元 · 自付 '+fmt(p-a)+' 元','扣除起付线后乘报销比例，再与赔付上限比较取较小值。',plot([steps31(x=>M.payment(x*p*2,d,r,l)),steps31(x=>x*p*2-M.payment(x*p*2,d,r,l))],['支付','自付'],'横轴费用从零至 '+fmt(p*2)+' 元。'),'分别降低起付线和提高封顶线，观察哪一段响应。')
 },'单次结算教学假设。无目录外费用，非官方待遇计算。'],
 ['线性回归最小二乘',11,'x=0 时 y|x=1 时 y|x=2 时 y|x=3 时 y|x=4 时 y',[1,4,4,6,10],(...v)=>{
   const r=M.regression(...v)
   return block('截距 '+fmt(r.alpha)+' · 斜率 '+fmt(r.beta),'固定 x 的均值为 2，离均差平方和为 10。交叉离均差之和除以 10 求斜率，再由均值求截距。',plot([v,r.pred],['观察值','拟合值'],'横轴 0 至 4。'),'改变中间点与末点，比较杠杆作用。此处不进行因果推断。')+'<p>残差平方和 '+fmt(r.sse)+' · '+(r.r===null?'结局没有变异，r 和 R² 无定义。':'相关系数 '+fmt(r.r)+' · R² '+fmt(r.r2))+'</p>'
 },'仅五个观测，含截距，拟合条件均值。'],
 ['逆概率加权 IPTW',27,'治疗1结局|治疗1评分|治疗2结局|治疗2评分|对照1结局|对照1评分|对照2结局|对照2评分',[2,.25,6,.75,3,.5,5,.5],(...v)=>{
  const r=M.didW(...v)
  return block('标准化加权差 '+fmt(r.effect),'治疗权重为 1/e，对照为 1/(1−e)。组内加权均值 '+fmt(r.a)+' 减 '+fmt(r.b)+'。',plot([r.w],['权重'],'输入顺序的四个权重。'),'将第一位治疗者的评分降至 0.01，观察极端权重。')
 },'四人已知倾向评分，组内归一化。因果解释还需可交换性、正值性和一致性。'],
 ['Bootstrap 均值区间',10,'随机种子|观测一|观测二|观测三|观测四|观测五',[42,2,3,4,6,15],(...v)=>{
  const r=M.bootstrap(...v)
  return block('均值 '+fmt(r.mean)+' · 近似 95% 区间 ['+fmt(r.lo)+', '+fmt(r.hi)+']','每次有放回抽 5 个值求均值，共 2000 次。排序后取第 50、1950 个值。',plot([r.curve],['均值分位数'],'横轴 0 至 99% 排位，每隔 20 个抽取一项。'),'更换种子，观察模拟不确定性。小样本的百分位区间覆盖可能很差。')
 },'独立同分布教学样本，确定性伪随机序列，可重复计算。'],
 ['Weibull 生存外推',12,'锚点生存率|锚点（年）|形状 k|外推至（年）',[.7,2,1.5,8],(s,t,k,h)=>{
  const f=M.extrapolate(s,t,k,h)
  return block('末期生存率 '+show(f(h)),'S(x)＝S(t) 的 (x/t)ᵏ 次方。固定同一锚点，k=1 是指数情境。',plot([steps31(x=>f(h*x)),steps31(x=>s**(h*x/t))],['Weibull','指数'],'横轴 0 至 '+h+' 年。'),'分别以 k 小于和大于 1 进行外推。远期结果有多敏感？')
 },'锚点法展示结构假设，不是从个体数据拟合或验证的生存模型。'],
 ['双因素敏感性分析',24,'增量成本|增量 QALY|阈值|成本上下差|QALY 上下差',[15000,.5,30000,5000,.2],(...v)=>{
  const m=M.sensitivity(...v)
  return block('九种情景下的增量净收益（元）','成本、效果各取低中高，逐格计算阈值乘增量效果减增量成本。',table('成本／效果|低|中|高',m.map((r,i)=>[['低','中','高'][i],...r]))+plot([m[0],m[2]],['低成本','高成本'],'横轴为低、中、高效果。'),'正值支持新方案。增加成本波动，判断哪些格子翻转。')
 },'情景组合不代表联合发生概率。'],
 ['多适应症价格情景',18,'甲参考价（元）|甲用量|乙参考价（元）|乙用量',[120,100,60,300],(a,n,b,m)=>{
   const w=M.pricing(a,n,b,m)
   return block('预算等价单价 '+fmt(w)+' 元','两组总支出 '+fmt(a*n+b*m)+' 元，除以总用量 '+(n+m)+'。',plot([steps31(x=>a*x+b*(1-x))],['加权单价'],'横轴为甲的用量份额。'),'改变用量结构，检验简单算术均值是否维持总支出。')
 },'仅为同品规教学情境，价格与用量独立，非医保部门测算或谈判算法。']
 )
}

// Simple, explicitly bounded teaching distributions and identification examples.
const PracticeMath=(()=>{
 function expect(b,msg){if(!b)throw Error(msg)}
 function shape(n){expect(Number.isInteger(n)&&n>0&&n<=30,'形状参数限 1–30 的整数')}
 function probability(p){expect(p>=0&&p<=1,'请输入 0 到 1 之间的概率')}
 function beta(a,b){
  shape(a);shape(b)
  const n=a+b
  return {mu:a/n,sd:Math.sqrt(a*b/(n*n*(n+1))),cdf(x){
   probability(x)
   // For integer shapes I_x(a,b) equals the binomial upper tail.
   return Methods.bin(n-1,x,a).slice(a).reduce((s,v)=>s+v,0)
  }}
 }
 function gamma(k,t){
  shape(k);expect(t>=.01&&t<=1e6,'尺度需在 0.01 至 100 万元之间')
  return {mu:k*t,sd:t*Math.sqrt(k),cdf(x){
   expect(x>=0&&x<=1e9,'费用需在 0 至十亿元之间')
   const y=x/t
   if(y>720)return 1
   let term=Math.exp(-y),sum=term
   for(let j=1;j<k;j++){term*=y/j;sum+=term}
   return Math.max(0,Math.min(1,1-sum))
  }}
 }
 function lognormal(mu,sd){
  expect(Math.abs(mu)<=16&&sd>=.01&&sd<=3,'对数均值限 −16 至 16，标准差限 0.01 至 3')
  return {median:Math.exp(mu),mean:Math.exp(mu+sd*sd/2),cdf(x){
   expect(x>0,'费用必须大于零')
   const z=(Math.log(x)-mu)/sd
   return z<=-12?0:z>=12?1:Methods.normal(0,1,-12,z)
  }}
 }
 function cox(s,b,x){
  probability(s);expect(Math.abs(b*x)<=10,'β 与协变量差之积的绝对值不能超过 10')
  const hr=Math.exp(b*x)
  return {hr,survival:s**hr}
 }
 function discontinuity(left,right,s1,s2,h){
  expect(h>0&&h<=100,'窗口半宽需大于 0 且不超过 100')
  const tau=right-left
  return {tau,naive:tau+(s1+s2)*h/2}
 }
 function wald(p0,p1,y0,y1){
  probability(p0);probability(p1)
  const first=p1-p0
  expect(Math.abs(first)>1e-10,'两组接受干预的概率差为零或过小，无法计算')
  return {first,reduced:y1-y0,estimate:(y1-y0)/first}
 }
 function competing(a,b,t){
  expect([a,b,t].every(x=>Number.isFinite(x)&&x>=0&&x<=100),'两个原因别风险率和年数都需介于 0 与 100 之间')
  const total=a+b,stay=Math.exp(-total*t),exit=total*t===0?0:-Math.expm1(-total*t)
  return {stay,first:total?exit*(a/total):0,second:total?exit*(b/total):0,total,exit}
 }
 function elicit(years,full,p){
  expect(Number.isFinite(years)&&years>0&&years<=100,'健康状态持续时间需大于 0 且不超过 100 年')
  expect(full>=0&&full<=years,'等价完全健康年数需在 0 与总年数之间')
  probability(p)
  return {tto:full/years,sg:p,diff:full/years-p,delta:full-years*p}
 }
 function evidenceBounds(n,yes,unknown){
  expect([n,yes,unknown].every(x=>Number.isSafeInteger(x)&&x>=0&&x<=1e9)&&n>0,'请填写非负整数，总数必须大于零且不超过十亿')
  expect(yes+unknown<=n,'已确认符合和证据不足的合计不能超过总数')
  return {no:n-yes-unknown,lower:yes/n,upper:(yes+unknown)/n,observed:n===unknown?null:yes/(n-unknown)}
 }
 return {beta,gamma,lognormal,cox,discontinuity,wald,competing,elicit,evidenceBounds}
})()
if(typeof module!=='undefined')Object.assign(module.exports,PracticeMath)
if(typeof labs!=='undefined'){
 const D=PracticeMath
 const cumulative=(d,t,right)=>'<strong>不超过 '+fmt(t)+' 的概率为 '+percent(d.cdf(t))+'</strong>'+plot([steps31(z=>z?d.cdf(z*right):0)],['累积概率'],'横轴从 0 到 '+fmt(right)+'，图示有限范围。纵轴是累积概率，非密度。')
 labs.push(
 ['Beta 分布与参数不确定性',24,'成功形状 α（整数）|失败形状 β（整数）|关注概率上界',[3,7,.5],(a,b,t)=>{
  const d=D.beta(a,b)
  return cumulative(d,t,1)+steps('均值 α/(α+β)＝'+fmt(d.mu)+'，标准差 '+fmt(d.sd)+'。整数参数下累积分布等于成功率为上界时，α+β−1 次独立试验至少成功 α 次的概率。','把两个形状参数同时翻倍。均值不变，但分布会更集中。若从数据估计，参数的构造还取决于先验。')
 },'模拟比例参数的取值分布，限正整数形状，不能直接当作某位患者结局的分布。'],
 ['Gamma 分布与正费用',24,'形状 k（整数）|尺度 θ（元）|费用上界（元）',[2,500,1000],(k,t,x)=>{
  const d=D.gamma(k,t)
  return cumulative(d,x,d.mu+4*d.sd)+steps('期望 kθ＝'+fmt(d.mu)+' 元，标准差 √k θ＝'+fmt(d.sd)+' 元。令 z＝费用上界/θ，累积概率为 1−exp(−z)Σ zʲ/j!，j 从 0 到 k−1。','将 θ 加倍，观察固定上界内的概率。使用率参数的软件里应输入 1/θ。')
 },'正费用，整数形状的 Gamma 特例。存在大量零费用时需要另行处理零值机制。'],
 ['对数正态分布与费用右偏',24,'自然对数均值 μ|自然对数标准差 σ|费用上界（元）',[6,.7,600],(mu,s,x)=>{
  const d=D.lognormal(mu,s)
  return cumulative(d,x,Math.exp(mu+2*s))+steps('把 ln(金额/1元) 标准化，查标准正态累积概率。中位数 exp(μ)＝'+fmt(d.median)+' 元，均值 exp(μ＋σ²/2)＝'+fmt(d.mean)+' 元。','固定 μ 增大 σ。比较均值和中位数的不同反应。直接指数化对数均值通常低估算术均值。')
 },'正值且自然对数服从正态。仅在假设成立时适用，不允许直接对零取对数。'],
 ['Cox 比例风险与基线生存',12,'基线期末存活概率|回归系数 β|协变量差 Δx',[.7,-.4,1],(s,b,x)=>{
  const z=D.cox(s,b,x)
  return '<strong>HR '+fmt(z.hr)+' · 比较组期末存活 '+percent(z.survival)+'</strong>'+plot([steps31(t=>s**t),steps31(t=>z.survival**t)],['基线','比较组'],'横轴为从基线到期末的相对时间，画线额外假设基线风险率恒定。')+steps('HR＝exp(βΔx)。累积风险乘 HR，生存概率因此变为 S₀(t) 的 HR 次方。期末风险差 '+fmt(100*(s-z.survival))+' 个百分点。','令 β 为零再改变基线存活。HR 相同不意味着绝对风险差相同。')
 },'给定单一协变量效应与比例风险假设。只演示预测，不拟合数据。曲线额外假设恒定基线风险率，期末公式无需该假设。'],
 ['断点回归与带宽',30,'断点左极限（元）|断点右极限（元）|左斜率|右斜率|窗口半宽 h',[100,85,2,1,10],(l,r,a,b,h)=>{
  const z=D.discontinuity(l,r,a,b,h)
  return '<strong>局部跳跃 '+fmt(z.tau)+' 元 · 窗口均值差 '+fmt(z.naive)+' 元</strong>'+plot([steps31(t=>l-a*h*(1-t)),steps31(t=>r+b*h*(1-t))],['左侧从远到近','右侧从远到近'],'横轴由距离断点 h 到距离 0，左右两侧镜像叠放，最右端的垂直差表示跳跃。')+steps('右极限减左极限。若运行变量在窗口内均匀分布，右均值为右极限加右斜率×h/2，左均值为左极限减左斜率×h/2。','逐渐缩小窗口，观察均值差如何接近局部跳跃。真实数据需权衡精度，并检查操控和同时实施的其他政策。')
 },'锐断点、两侧线性、均匀分布的预期费用。仅当其他潜在结果连续且无精确操纵等假设成立，才作局部因果解释。'],
 ['工具变量与 Wald 比值',27,'Z＝0 时治疗概率|Z＝1 时治疗概率|Z＝0 时平均结局|Z＝1 时平均结局',[.25,.55,12,15],(p,q,u,v)=>{
  const z=D.wald(p,q,u,v)
  return '<strong>Wald 比值 '+fmt(z.estimate)+' 结局单位</strong>'+plot([[p,q]],['接受治疗的概率'],'横轴依次为工具变量取 0、1 的两组。第一阶段差异接近零时比值很不稳定。')+steps('第一阶段 '+fmt(z.first)+'，简化式结局差 '+fmt(z.reduced)+'。结局差除以治疗概率差，得到 '+fmt(z.estimate)+'。','固定结局差，把第二组治疗概率调近第一组。即使比值很大，也不能据此证明强相关或排除直接作用。')
 },'二元工具与二元治疗。需相关性、独立性、排除限制、单调性和一致性等条件才解释为依从者局部平均效应。组均值无法验证全部条件。'],
 ['竞争风险与首次事件',20,'事件 A 风险率（每人年）|事件 B 风险率（每人年）|观察年数',[.2,.1,1],(a,b,t)=>{
  const v=D.competing(a,b,t),single=-Math.expm1(-a*t)
  const curve=key=>steps31(x=>D.competing(a,b,x*t)[key])
  return '<strong>先发生 A '+percent(v.first)+' · 先发生 B '+percent(v.second)+'</strong><p>期末均未发生 '+percent(v.stay)+'，至少一种发生 '+percent(v.exit)+'。</p>'+
   plot([curve('first'),curve('second')],['A 的累积发生概率','B 的累积发生概率'],'横轴从 0 到 '+fmt(t)+' 年，纵轴为概率。风险率相同时两条曲线重合。')+
   steps('先合计风险率 λ＝'+fmt(v.total)+' /人年。离开概率为 1−exp(−λt)。'+(v.total?'按原因别风险率占比分配，A 占 '+percent(a/v.total)+'，B 占 '+percent(b/v.total)+'。':'没有出口，所有人均留在起始状态。')+'三项概率相加为 '+fmt(v.first+v.second+v.stay)+'。','若只用 A 的风险率计算，得到 '+percent(single)+'，比有竞争时高 '+fmt(100*(single-v.first))+' 个百分点。保持 A 不变，增加 B，检查 A 的累积发生概率。')
 },'教学模拟。两类事件相互竞争，只记录先发生的一种。两种原因别风险率恒定，起点相同。不能直接套用于重复事件、变化的风险率或周期中途再次转移。'],
 ['时间权衡与标准赌局',14,'目标状态持续年数 T|等价完全健康年数 x|赌局无差异概率 p',[10,7,.8],(t,x,p)=>{
  const v=D.elicit(t,x,p)
  return '<strong>时间权衡 '+fmt(v.tto)+' · 标准赌局 '+fmt(v.sg)+'</strong>'+
   chart('<path stroke="currentColor" d="M35 12V149H318" fill="none"/><path stroke="#138d82" stroke-width="3" d="M35 149L315 25"/><path d="M35 '+(149-124*v.tto)+'h280" stroke="#5989e3" stroke-width="3" stroke-dasharray="6 3"/><circle cx="'+(35+p*280)+'" cy="'+(149-124*p)+'" r="5" fill="currentColor"/><text x="3" y="24">'+fmt(t)+'</text><text x="30" y="170">0</text><text x="302" y="170">1</text>','概率与等价年数。无差异点 p 对应 '+fmt(t*p)+' 年。')+
   '<p class="muted">横轴为完全健康概率，纵轴为健康等价年数。斜线为赌局期望，圆点标记输入的 p。水平虚线为 x，交点的横坐标为 x/T。</p>'+
   steps('在两次独立的无差异回答下，时间权衡 u＝x/T＝'+fmt(v.tto)+'。标准赌局 u＝p×1＋(1−p)×0＝'+fmt(v.sg)+'。将两种效用分别乘以 T，前者减后者相差 '+fmt(v.delta)+' QALY。','若令 p 等于 x/T，两种方法的结果相同。保持 x 不变、改动 p，观察差异。两者不一致时应探究风险态度、时间偏好和提问方式，不能简单求平均。')
 },'教学模拟。完全健康为 1，死亡为 0。限不劣于死亡的状态、时长线性、不贴现，赌局假定满足期望效用。输入是假设受访者给出的无差异点，未使用真实量表。'],
 ['限定支付与证据缺失',0,'待核对的药品费用记录数|确认符合的记录数|证据不足的记录数',[200,120,30],(n,k,u)=>{
  const v=D.evidenceBounds(n,k,u)
  return '<strong>全部记录的符合比例介于 '+percent(v.lower)+' 与 '+percent(v.upper)+' 之间</strong><p>已确认不符合 '+v.no+' 条。仅看证据完备记录，符合比例为 '+(v.observed==null?'无法计算':percent(v.observed))+'。</p>'+
   plot([steps31(z=>(k+u*z)/n)],['全部记录的符合比例'],'横轴是假定的缺失组符合比例，从 0 到 1。纵轴是该情景下全部记录的符合比例。')+
   steps('下界＝确认符合数 ÷ 总数。上界＝（确认符合数＋证据不足数）÷ 总数。上下界相差 '+fmt(100*u/n)+' 个百分点。','若补到一份证明确实符合的材料，应同时给符合数加一、证据不足数减一。留意哪个界限改变。')
 },'同一险种、同一时段、同一限定条款。每条记录属于且只属于一种审核状态。界限来自缺失信息，不代表统计置信区间或个人报销承诺。']
 )
}
// Finite strategy set. Collinear options are retained as ties at their common switching value.
const StrategyMath=(()=>{
 function frontier(...input){
  const w=input.pop()
  if(input.length!==8||!Number.isFinite(w)||w<0||w>1e9)throw Error('请输入四组方案和 0 至十亿元的支付意愿')
  const rows=Array.from('ABCD',(name,i)=>{
   const [c,q]=input.slice(i*2,i*2+2)
   if(!Number.isFinite(c)||!Number.isFinite(q)||c<0||c>1e9||Math.abs(q)>150)throw Error('成本限 0 至十亿元，QALY 限 −150 至 150')
   return {name,c,q,reason:'前沿',icer:null,nmb:w*q-c}
  })
  for(const x of rows){
   if(rows.some(y=>y.q===x.q&&y.c===x.c&&y.name<x.name))x.reason='完全相同'
   else if(rows.some(y=>y.q>x.q&&y.c<x.c))x.reason='严格支配'
   else if(rows.some(y=>y.q===x.q&&y.c<x.c||y.c===x.c&&y.q>x.q))x.reason='弱支配'
  }
  const hull=[]
  for(const z of rows.filter(x=>x.reason==='前沿').sort((x,y)=>x.q-y.q)){
   while(hull.length>=2){
    const x=hull.at(-2),y=hull.at(-1)
    const l=(y.c-x.c)*(z.q-y.q),r=(z.c-y.c)*(y.q-x.q)
    if(l<=r+Number.EPSILON*64*Math.max(1,l,r))break
    y.icer=null;hull.pop().reason='扩展支配'
   }
   const prev=hull.at(-1)
   if(prev)z.icer=(z.c-prev.c)/(z.q-prev.q)
   hull.push(z)
  }
  const max=Math.max(...rows.map(x=>x.nmb))
  return {edge:hull.map(x=>x.name),rows,best:rows.filter(x=>Math.abs(max-x.nmb)<=Number.EPSILON*8*Math.max(1,Math.abs(x.c),Math.abs(x.q*w))).map(x=>x.name)}
 }
 function tunnel(n,r1,r2,r3,t){
  if(!Number.isInteger(n)||n<1||n>1e7||!Number.isInteger(t)||t<1||t>120)throw Error('人数限 1 至一千万的整数，周期限 1 至 120 的整数')
  if([r1,r2,r3].some(p=>!(p>=0&&p<=1)))throw Error('每个死亡概率必须在 0 与 1 之间')
  const rows=[[n,0,0,0]]
  for(let i=1;i<=t;i++){
   const [a,b,c,d]=rows.at(-1)
   rows.push([0,a*(1-r1),b*(1-r2)+c*(1-r3),d+a*r1+b*r2+c*r3])
  }
  return rows
 }
 return {frontier,tunnel}
})()
if(typeof module!=='undefined')Object.assign(module.exports,StrategyMath)
if(typeof labs!=='undefined'){
 const {frontier,tunnel}=StrategyMath
 labs.push(
 ['多方案成本效果前沿',16,'A 成本（元）|A QALY|B 成本（元）|B QALY|C 成本（元）|C QALY|D 成本（元）|D QALY|支付意愿（元/QALY）',[10000,1,22000,1.2,27000,1.5,51000,2,45000],(...v)=>{
   const {edge,rows,best}=frontier(...v)
   const scaler=(k,b,z)=>{
    const vals=rows.map(x=>x[k]),lo=Math.min(...vals),hi=Math.max(...vals)
    return x=>hi===lo?(b+z)/2:b+(x[k]-lo)/(hi-lo)*(z-b)
   }
   const X=scaler('q',45,299),Y=scaler('c',140,26)
   const shape=edge.map(key=>rows.find(r=>r.name===key)).map((r,i)=>(i?'L':'M')+X(r)+' '+Y(r)).join('')
   const points=rows.map(r=>'<circle cx="'+X(r)+'" cy="'+Y(r)+'" r="'+(best.includes(r.name)?7:4)+'" fill="'+(edge.includes(r.name)?'#138d82':'#d18027')+'"/><text x="'+(X(r)+8)+'" y="'+(Y(r)-7)+'">'+r.name+'</text>').join('')
   return '<strong>前沿 '+edge.join(' → ')+' · 净收益最高 '+best.join('、')+'</strong>'+
    chart('<path d="M28 15V156H319" fill="none" stroke="currentColor"/><path d="'+shape+'" fill="none" stroke="#138d82" stroke-width="2.5"/>'+points+'<text x="1" y="12">元</text><text x="257" y="179">QALY</text>','四个成本效果坐标及前沿。大圆标出最大净货币收益。')+
    '<small>从左到右效果增加，向上成本增加。轴按输入缩放，坐标相同的点重合。大圆为当前支付意愿下的最优解。</small>'+
    rows.map(x=>'<p><b>'+x.name+' · '+x.reason+'</b>　'+fmt(x.c)+' 元 / '+fmt(x.q)+' QALY<br>净货币收益 '+fmt(x.nmb)+' 元'+(x.icer==null?'':'，与上一前沿方案相比 ICER '+fmt(x.icer)+' 元/QALY')+'</p>').join('')+
    steps('按效果排序，先去除被单个方案支配的选择。若相邻两段的增量成本效果比下降，中间点位于连线之上，剔除后重新计算，直到斜率不再下降。','保持坐标不变，只调整支付意愿 λ。逐项比较 λ×效果−成本，观察推荐方案在哪个增量比处改变。')
 },'四个互斥方案，同一人群、视角、时限及币值。成本和效果均为人均期望值。相同坐标只保留一个代表，斜率相同的共线点保留。代表点状态和净收益并列分别展示。'],
 ['隧道状态与病程记忆',20,'初始人数|首周期死亡概率|第二周期死亡概率|第三周期起死亡概率|周期数',[1000,.2,.1,.05,6],(...v)=>{
   const [n,p,q,r,t]=v,trace=tunnel(...v),last=trace.at(-1)
   const alive=trace.map(row=>row[0]+row[1]+row[2])
   const flat=trace.map((_,j)=>n*(1-r)**j)
   return '<strong>期末存活 '+fmt(alive[t])+' 人 · 累计死亡 '+fmt(last[3])+' 人</strong>'+
    plot([alive,flat],['分段死亡概率','全程按长期死亡概率'],'纵轴为预期存活人数，横轴为周期末，含起点。曲线重叠可通过下表判断。')+
    steps('每周期把第一状态的存活者全部移入第二状态；第二状态的存活者进入长期状态，与该状态原有存活者合并。各状态死亡人数相加后累计。','只把首周期死亡概率改成长期死亡概率，比较两条曲线。若三个概率相等，结果与全程固定概率相同。')+
    '<details><summary>逐期核对人数（含第 0 期）</summary>'+trace.map(([a,b,c,d],i)=>'<p>'+i+' 期 · 首期 '+fmt(a)+'，次期 '+fmt(b)+'，长期 '+fmt(c)+'，死亡 '+fmt(d)+'。合计 '+fmt(a+b+c+d)+'。</p>').join('')+'</details>'
 },'封闭队列同时起病，无复发、康复和新增患者。按进入状态后的时长更新死亡概率，死亡后不能返回。显示的是期望人数，计算时不逐期取整。'])
}

// Policy teaching scenarios. These functions do not determine individual benefits or any real drug price.
const PolicyPractice=(()=>{
 function transition(n,oldCost,newCost,k){
  if(!Number.isInteger(n)||n<1||n>1e7)throw Error('人数须为 1 至一千万的整数')
  if(![oldCost,newCost].every(x=>Number.isFinite(x)&&x>=0&&x<=1e7))throw Error('每人每月支出须在 0 至一千万元之间')
  if(!Number.isInteger(k)||k<0||k>6)throw Error('过渡期月数限 0 至 6 的整数')
  const months=Array.from({length:12},(_,i)=>{
   const old=k&&i<k?n*(k-i)/k:0
   return {old,replaced:n-old,cost:old*oldCost+(n-old)*newCost}
  })
  const total=months.reduce((s,x)=>s+x.cost,0)
  return {months,total,monthsOld:months.reduce((s,x)=>s+x.old,0),difference:total-12*n*newCost}
 }
 function band(p,c,e){
  if(![p,c,e].every((x,i)=>Number.isFinite(x)&&x>=0&&x<=[60,50,40][i]))throw Error('请依次输入 0–60、0–50、0–40 内的教学点数')
  const sum=+(p+c+e).toFixed(8)
  return {sum,level:sum>=90?'高':sum>=60?'较高':'低',gap:sum>=90?0:+((sum>=60?90:60)-sum).toFixed(8)}
 }
 return {transition,band}
})()
if(typeof module!=='undefined')Object.assign(module.exports,PolicyPractice)
if(typeof labs!=='undefined'){
 const {transition,band}=PolicyPractice
 labs.push(
 ['协议到期与过渡期预算',18,'基线人数|原方案基金支出（元/人月）|替代方案基金支出（元/人月）|模拟过渡期月数',[120,800,600,6],(n,a,b,k)=>{
   const x=transition(n,a,b,k)
   return '<strong>全年基金支出 '+fmt(x.total)+' 元</strong><p>原方案 '+fmt(x.monthsOld)+' 人月 · 相对立即切换的增支 '+fmt(x.difference)+' 元</p>'+
    plot([x.months.map(z=>z.cost),x.months.map(()=>b*n)],['逐月切换','立即切换'],'横轴为第 1 至 12 月，纵轴为月支出（元）。差额为负表示节约。')+
    steps('每月费用＝原方案人数×原方案月支出＋已转用人数×替代月支出。十二个月逐月相加，再减去全员立即转用的全年支出。','改变月数或交换两种支出，观察差额符号。过渡期为零时两个情景重合。')+
    '<details><summary>检查每月人数和支出</summary>'+x.months.map((z,j)=>'<p>'+(j+1)+' 月 · 原方案 '+fmt(z.old)+' 人，替代 '+fmt(z.replaced)+' 人，共 '+fmt(z.cost)+' 元</p>').join('')+'</details>'
 },'假设固定队列，年初起算，过渡期内每月末等量转用，允许小数期望人数。月均支出为模拟基金金额，忽略退出和新增。这是情景比较，实际安排以对应文件为准。'],
 ['企业自评点数与分档边界',0,'药学基础点数（0–60）|临床需求点数（0–50）|循证证据点数（0–40）',[35,30,24],(p,c,e)=>{
   const z=band(p,c,e)
   return '<strong>教学合计 '+fmt(z.sum)+' 点 · 自评点数'+z.level+'</strong>'+
    chart('<rect x="20" y="66" width="120" height="28" fill="#8c94aa"/><rect x="140" y="66" width="60" height="28" fill="#b97723"/><rect x="200" y="66" width="120" height="28" fill="#15877a"/><path d="M'+(20+z.sum*2)+' 48v60" stroke="currentColor" stroke-width="4"/><text x="16" y="126">0</text><text x="132" y="126">60</text><text x="192" y="126">90</text><text x="298" y="126">150</text><text x="54" y="152">低</text><text x="150" y="152">较高</text><text x="254" y="152">高</text>','总点数 '+z.sum+'，竖线标出当前分档位置')+
    steps('三项相加。低于 60 为低，60 至不足 90 为较高，90 至 150 为高。'+(z.gap?'距更高一档的数值边界还差 '+fmt(z.gap)+' 点。':'已进入最高一档。'),'保持前两项，把第三项依次改为 24、25。跨过边界会改变分档，不会确定价格、医保支付资格或治疗效果。')+
    '<a target="_blank" rel="noopener noreferrer" href="https://www.nhsa.gov.cn/art/2026/12/23/art_104_23732.html">核查试行操作指引第一章 ↗</a>'
 },'2027 年 1 月 1 日起试行的操作指引。仅演示三个汇总数的分档，未模拟单项选择、组内互斥、减点、书证审核或品种适用性。假设输入已核定，不用于企业正式申报。'])
}

// Six-subject parallel lines experiment with a fixed, overlapping baseline design.
function trialANCOVA(...y){
 if(y.length!==6||y.some(v=>!Number.isFinite(v)||v<0||v>20))throw Error('六个随访分数均须在 0 到 20 之间。')
 const x=[2,4,6,4,6,8],g=i=>i<3?0:1
 const mean=[(y[0]+y[1]+y[2])/3,(y[3]+y[4]+y[5])/3]
 const cross=y.reduce((s,v,i)=>s+(x[i]-(4+2*g(i)))*(v-mean[g(i)]),0)
 const b=cross/16,raw=mean[1]-mean[0],c=raw-2*b,a=mean[0]-4*b
 const fitted=x.map((v,i)=>a+b*v+c*g(i)),res=y.map((v,i)=>v-fitted[i])
 const sse=res.reduce((s,e)=>s+e*e,0),se=Math.sqrt(sse/3*(2/3+4/16))
 return {x,mean,b,c,a,raw,fitted,res,sse,se}
}
if(typeof module!=='undefined')module.exports.trialANCOVA=trialANCOVA
if(typeof labs!=='undefined')labs.push(['基线调整与残差诊断',11,'常规组 · 基线 2|常规组 · 基线 4|常规组 · 基线 6|教育组 · 基线 4|教育组 · 基线 6|教育组 · 基线 8',[5,6,10,9,13,14],(...y)=>{
 const z=trialANCOVA(...y)
 return '<strong>调整差 '+fmt(z.c)+' 分 · 标准误 '+fmt(z.se)+' 分</strong><p>随访均值差 '+fmt(z.raw)+' 分 · 变化量均值差 '+fmt(z.raw-2)+' 分</p>'+
 plot([[4,5,6].map(x=>z.a+z.b*x),[4,5,6].map(x=>z.a+z.b*x+z.c)],['常规','教育'],'横轴为重叠的基线区间 4 至 6 分，纵轴为拟合均值。两条线的垂直差即组别系数。')+
 steps('组内交叉和 '+fmt(z.b*16)+' ÷ 16 得共同斜率 '+fmt(z.b)+'。随访均值差 − 2 × 斜率得到调整差。','残差平方和 '+fmt(z.sse)+'，除以 3 估计残差方差，再乘 11/12 后开方得组别标准误。试着只调基线为 4 的常规组患者。')+
 '<div class="wide"><table><tr><th>组别</th><th>基线</th><th>随访</th><th>拟合</th><th>残差</th></tr>'+y.map((v,i)=>'<tr><td>'+(i<3?'常规':'教育')+'</td><td>'+z.x[i]+'</td><td>'+fmt(v)+'</td><td>'+fmt(z.fitted[i])+'</td><td>'+fmt(z.res[i])+'</td></tr>').join('')+'</table></div>'
},'教学模拟。请填写六名患者的随访分数（0–20）。假设独立同方差、斜率相同。直线可能超出量表范围，零残差不代表真实误差为零。'])

function twoPartBudget(n,p,a,q,b){
 if(!Number.isInteger(n)||n<1||n>1e7)throw Error('人数请填 1 至 10000000 的整数。')
 if(![p,q].every(x=>x>=0&&x<=1))throw Error('费用发生概率在 0 到 1 之间。')
 if(![a,b].every(x=>x>0&&x<=1e8))throw Error('正费用均值须大于 0，不超过一亿元。')
 const base=p*a,alt=q*b,delta=alt-base
 return {base,alt,delta,total:n*delta,coverage:(q-p)*a,intensity:q*(b-a),first:p*(b-a),second:(q-p)*b}
}
if(typeof module!=='undefined')module.exports.twoPartBudget=twoPartBudget
if(typeof labs!=='undefined')labs.push(['两部模型与覆盖变化',18,'参保人数|常规 · 费用发生概率|常规 · 正费用均值（元）|新方案 · 费用发生概率|新方案 · 正费用均值（元）',[1000,.4,2000,.5,1800],(...v)=>{
 const [n,p,a,q,b]=v,z=twoPartBudget(...v)
 return '<strong>全体人均差 '+fmt(z.delta)+' 元 · 总预算差 '+fmt(z.total)+' 元</strong><p>常规 '+fmt(z.base)+' 元/人，新方案 '+fmt(z.alt)+' 元/人。正值为增支。</p>'+
 plot([[z.base,q*a,z.alt],[z.base,p*b,z.alt]],['先改发生概率','先改正费用均值'],'横轴依次为常规、只替换一项、新方案，纵轴为全体人均费用（元）。两条线的首尾相同。')+
 steps('每人差额＝'+fmt(q)+' × '+fmt(b)+' − '+fmt(p)+' × '+fmt(a)+'。再乘 '+n+' 人。','先改变覆盖，分项为 '+fmt(z.coverage)+' 与 '+fmt(z.intensity)+' 元。先改变强度，分项为 '+fmt(z.first)+' 与 '+fmt(z.second)+' 元。顺序改变分项归属，总差相同。')+
 '<p>'+(z.base>b?'即使新方案全员发生费用，预算仍低于常规。':'两方案期望支出相等时，新方案发生概率为 '+(100*z.base/b).toFixed(3)+'%。')+'</p>'
},'同质教学人群，费用定义及观察窗一致。正费用均值为给定参数，发生概率为零时不是可从该组估算的均值。演示两部模型的合成与分解，不拟合实际数据。'])

// Four independent evidence exercises. All proportions are fractions, not percentages.
const EvidenceLab=(()=>{
 const check=(p,msg)=>{if(!p)throw RangeError(msg)}
 const count=(x,positive=false)=>check(Number.isSafeInteger(x)&&x>=(positive?1:0)&&x<=1e9,'人数请填'+(positive?'正':'非负')+'整数，不超过十亿。')
 const probability=p=>check(Number.isFinite(p)&&p>=0&&p<=1,'比例或概率应在 0 至 1 之间。')
 function selection(a,b,c,d){
  ;[a,b,c,d].forEach(probability)
  check(a+b>0&&c+d>0,'至少一组无人入选，无法比较。')
  const u0=b/(a+b),u1=d/(c+d)
  return {u0,u1,diff:100*(u1-u0),kept:[a,b,c,d].map(p=>2500*p)}
 }
 function rrAudit(a,n,b,m,reported,digits){
  count(a);count(b);count(n,true);count(m,true)
  check(a<=n&&b<=m,'事件人数不能超过该组样本量。')
  check(b>0,'对照组风险为零，风险比没有定义。')
  check(Number.isFinite(reported)&&reported>=0&&reported<=1e9&&Number.isInteger(digits)&&digits>=0&&digits<=6,'原文 RR 须在 0 至十亿，保留位数为 0 至 6 的整数。')
  const scale=10**digits,shown=Math.round(reported*scale)
  check(Math.abs(shown/scale-reported)<1e-8,'请检查原文 RR 与小数位数。')
  // Round the nonnegative ratio as a rational number, ties away from zero.
  const top=BigInt(a)*BigInt(m)*BigInt(scale),bottom=BigInt(n)*BigInt(b)
  const rounded=Number((2n*top+bottom)/(2n*bottom))
  const rr=(a*m)/(n*b)
  return {rr,rd:100*(a/n-b/m),match:rounded===shown,delta:rr-reported}
 }
 function rates(k,py,c,n){
  count(k);count(c);count(n,true)
  check(Number.isFinite(py)&&py>=.001&&py<=1e10,'观察人年应在 0.001 至一百亿之间。')
  check(c<=n,'截面患病人数不能超过调查人数。')
  return {rate:1000*k/py,prev:100*c/n}
 }
 function standard(a,b,c,d,x,y,z){
  ;[a,b,c,d].forEach(t=>check(Number.isFinite(t)&&t>=0&&t<=1000,'每千人的风险须在 0 至 1000。'))
  ;[x,y,z].forEach(probability)
  const mix=(l,h,w)=>l*(1-w)+h*w
  return {ca:mix(a,b,x),cb:mix(c,d,y),sa:mix(a,b,z),sb:mix(c,d,z)}
 }
 return {selection,rrAudit,rates,standard}
})()
if(typeof module!=='undefined')Object.assign(module.exports,EvidenceLab)
if(typeof labs!=='undefined'){
 const bars=(labels,values,unit)=>{
  const max=Math.max(...values)||1
  return chart(values.map((v,i)=>{
   const y=12+i*160/values.length
   return `<text x="4" y="${y+17}">${labels[i]}</text><rect x="92" y="${y}" width="${146*v/max}" height="21" rx="3" fill="${i%2?'#5989e3':'#138d82'}"/><text x="246" y="${y+17}">${fmt(v)}</text>`
  }).join(''),labels.map((s,i)=>s+' '+fmt(values[i])).join('，')+'，单位'+unit)+'<small>单位为'+unit+'，各条从零起算。</small>'
 }
 labs.push(
 ['碰撞点与样本选择',27,'A0 U0 选择概率|A0 U1 选择概率|A1 U0 选择概率|A1 U1 选择概率',[.1,.8,.8,.9],(...v)=>{
  const z=EvidenceLab.selection(...v)
  return '<strong>入选后 U 阳性率差（A1 减 A0） '+fmt(z.diff)+' 个百分点</strong>'+
   bars(['总体 A0','总体 A1','入选 A0','入选 A1'],[50,50,100*z.u0,100*z.u1],'%')+
   steps('A → 入选 ← U。每格原有 2500 人，按输入顺序乘入选概率，期望入选人数为 '+z.kept.map(fmt).join('、')+'。两组分别用第二格除以前两格之和、第四格除以后两格之和。','因两组入选时对 U 的筛选强度不同，条件关联可能偏离总体。若 U 也影响结局，单看入选者可能误判治疗关联。将四个概率改成相同值，再只提高第三格，解释方向。')
 },'模拟一万人，暴露 A 和风险特征 U 独立且各占一半。选择样本后还能维持独立吗？期望人数允许小数。'],
 ['从原表核对风险比',11,'干预组事件人数|干预组总人数|对照组事件人数|对照组总人数|原文 RR（教学示例）|保留小数位数',[12,110,20,120,.65,2],(a,n,b,m,r,d)=>{
  const z=EvidenceLab.rrAudit(a,n,b,m,r,d)
  return '<strong>粗 RR '+z.rr.toPrecision(7)+' · 风险差 '+fmt(z.rd)+' 个百分点</strong>'+
   bars(['干预','对照'],[100*a/n,100*b/m],'%')+
   steps('RR = ('+a+' / '+n+') ÷ ('+b+' / '+m+')。复算减原文为 '+Number(z.delta.toPrecision(6))+'。'+(z.match?'按给定位数四舍五入一致。':'四舍五入无法解释差异。'),'风险差是两组比例相减再乘 100。把示例 RR 改为 0.66，检查方向、事件口径、分析人群及调整变量。不能把粗比与校正比不等直接判为论文错误。')
 },'相同随访期的二分类结局，干预相对对照。舍入能否解释差异？不适用于优势比、风险率比或含删失的时间分析。'],
 ['人时与截面分母',11,'随访新病例数|累计在险人年|截面患病人数|截面调查人数',[24,800,72,900],(k,py,c,n)=>{
  const z=EvidenceLab.rates(k,py,c,n)
  return '<strong>'+fmt(z.rate)+' 例/千人年 · 患病率 '+fmt(z.prev)+'%</strong>'+
   plot([[.5,1,1.5,2].map(x=>z.rate/x)],['发病密度'],'固定新发数，横轴依次为当前人年的 0.5、1、1.5、2 倍，纵轴为例/千人年。')+
   steps('新发 '+k+' ÷ '+py+' 人年 × 1000。截面 '+c+' ÷ '+n+' 人 × 100%。','把累计人年翻倍，观察截面患病率是否改变。相同存量可以对应不同发病速度和病程，不能把每千人年的率直接当成一年风险。')
 },'分开统计同一疾病的随访新发事件和截面现患人数。人年按实际在险时间求和，两份资料分母独立。'],
 ['年龄结构与直接标准化',11,'甲年轻层每千人|甲老年层每千人|乙年轻层每千人|乙老年层每千人|甲老年比例|乙老年比例|标准老年比例',[10,80,20,90,.8,.2,.4],(...v)=>{
  const z=EvidenceLab.standard(...v)
  return '<strong>甲减乙 · 粗差 '+fmt(z.ca-z.cb)+'，标化差 '+fmt(z.sa-z.sb)+' /千人</strong>'+
   bars(['甲粗','乙粗','甲标化','乙标化'],[z.ca,z.cb,z.sa,z.sb],'例/千人')+
   steps('每地年轻层风险 × (1−老年比例) ＋ 老年层风险 × 老年比例。粗值用各地权重，标化时都用 '+v[6]+'。甲标化为 '+v[0]+' × '+fmt(1-v[6])+' ＋ '+v[1]+' × '+v[6]+'。','把标准老年比例分别改为 0 和 1，再将甲乙老年比例设成相同值。粗值反映实际人口负担，标化值回答人群结构相同时的比较问题。')
 },'两地区两年龄层同一观察期的风险。分层风险给定，零权重是外部情景，标化不处理层内混杂。']
 )
}
