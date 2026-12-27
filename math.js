'use strict'
const Econ=(()=>{
 const check=(b,message='请检查输入范围')=>{if(!b)throw Error(message)}
 function qaly(parts){
   return parts.reduce((sum,[u,t])=>{check(Number.isFinite(u)&&u<=1&&Number.isFinite(t)&&t>=0,'效用不能超过 1，时长不能小于 0');return sum+u*t},0)
 }
 function pv(value,r,t){check(r>=0&&t>=0);return value/(1+r)**t}
 function compare(a,b,c,d,w){
   check([a,b,c,d,w].every(Number.isFinite)&&w>=0)
   let m=b-a,q=d-c
   let note=q===0?'两组效果相同，ICER 无定义。'+(m===0?'成本也相同。':m>0?'原方案更省钱。':'新方案更省钱。'):
     q>0?(m<=0?'新方案效果更好，成本未增加，具有优势。':'新方案更贵且更有效，需权衡增量。'):
     m>=0?'新方案效果更低，成本未降，处于劣势。':'新方案节约成本但也损失健康收益。'
   return {m,q,note,ratio:q===0?null:m/q,nmb:w*q-m}
 }
 function tree(p,a,b){check(p>=0&&p<=1);return p*a+(1-p)*b}
 function partition(os,pfs){check(pfs>=0&&os>=pfs&&os<=1,'须满足 0 ≤ PFS ≤ OS ≤ 1');return [pfs,os-pfs,1-os]}
 function markov(p,n){
   check(p.length===3&&p.every(row=>row.length===3&&row.every(x=>x>=0&&x<=1)&&Math.abs(row.reduce((s,x)=>s+x,0)-1)<1e-9),'转移概率必须介于 0 和 1 之间，矩阵各行和应为 1')
   check(Number.isInteger(n)&&n>0&&n<=100)
   let state=[1,0,0],out=[state]
   for(let i=0;i<n;i++){state=state.map((_,j)=>state.reduce((s,v,k)=>s+v*p[k][j],0));out.push(state)}
   return out
 }
 function rng(seed){check(Number.isSafeInteger(seed)&&seed>=0&&seed<=4294967295,'随机种子应为 0 至 4294967295 的整数');return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
 function psa(cost,effect,sdC,sdE,w,seed,n=1000){
   check(sdE>=0&&sdC>=0&&w>=0)
   const rand=rng(seed),z=()=>Math.sqrt(-2*Math.log(1-rand()))*Math.cos(2*Math.PI*rand())
   let samples=Array.from({length:n},()=>[effect+sdE*z(),cost+sdC*z()])
   const prob=k=>samples.filter(([q,c])=>k*q-c>0).length/n
   return {samples,prob:prob(w),curve:Array.from({length:31},(_,i)=>prob(Math.max(w*2,60000)*i/30))}
 }
 function tornado(c,e,w,range){
   check(range>=0&&range<=1&&w>=0)
   const base=w*e-c
   return ['增量成本','增量效果','阈值'].map((k,i)=>{
     const v=[c,e,w],a=v.slice(),b=v.slice()
     a[i]*=1-range;b[i]*=1+range
     return [k,a[1]*a[2]-a[0]-base,b[1]*b[2]-b[0]-base]
   }).sort((a,b)=>Math.abs(b[2]-b[1])-Math.abs(a[2]-a[1]))
 }
 function budget(n,s,c,d){check(s>=0&&s<=1&&Number.isInteger(n)&&n>=0);return n*s*(d-c)}
 function micro(n,p,cycles,seed){
   check(Number.isInteger(n)&&n>=1&&n<=10000&&p>=0&&p<=1&&Number.isInteger(cycles)&&cycles>0&&cycles<=100)
   let r=rng(seed),out=[n]
   for(let t=1;t<=cycles;t++){let count=0;for(let i=0;i<out[t-1];i++)if(r()>=p)count++;out.push(count)}
   return out
 }
 function des(n,arrival,service,seed){
   check(Number.isInteger(n)&&n>0&&n<=1000&&arrival>0&&service>0)
   let r=rng(seed),end=0,time=0,waits=[]
   for(let i=0;i<n;i++){
     time+=-Math.log(1-r())*arrival
     let start=Math.max(time,end)
     waits.push(start-time);end=start+service
   }
   return waits
 }
 return {qaly,pv,compare,tree,partition,markov,psa,tornado,budget,micro,des}
})()
if(typeof module!=='undefined')module.exports=Econ

const Bench=(()=>{
 const need=(b,msg)=>{if(!b)throw Error(msg)}
 function market(a,b,c,d,p){
  need(a>0&&c>=0&&a>=c&&b>0&&d>0&&p>=0,'请输入正斜率绝对值，需求截距应不低于供给截距，价格与截距非负')
  const price=(a-c)/(b+d)
  return {price,qty:c+d*price,demand:Math.max(0,a-b*p),supply:c+d*p}
 }
 function arc(p,q,r,s){
  need(Math.min(p,q,r,s)>=0&&p!==r&&q+s>0,'价格、数量非负，两个价格要不同，总数量为正')
  return (s-q)/(q+s)*(p+r)/(r-p)
 }
 function km(n,d,c,e){
  need([n,d,c,e].every(Number.isInteger)&&n>0&&Math.min(d,c,e)>=0&&n>d+c&&e<=n-d-c,'人数须为非负整数，第二次观察时还需有风险人群，事件不超过风险人数')
  return [1,1-d/n,(1-d/n)*(1-e/(n-d-c))]
 }
 function logistic(a,b,x){return 1/(1+Math.exp(-(a+b*x)))}
 function match(t,a,b,c,w){
  need([t,a,b,c,w].every(v=>v>=0&&v<=1),'所有评分及卡钳限于 0–1')
  const scores=[a,b,c],dist=scores.map(v=>Math.abs(v-t)),min=Math.min(...dist)
  return {dist,pick:min<=w+1e-12?dist.findIndex(v=>v<=min+1e-12):-1}
 }
 const did=(a,b,c,d)=>(b-a)-(d-c)
 function risk(n,a,m,b){
  need([n,a,m,b].every(Number.isSafeInteger)&&n>0&&m>0&&a>=0&&b>=0&&a<=n&&b<=m,'人数需为整数，组人数为正，事件人数介于零与组人数之间')
  const delta=a/n-b/m
  return {diff:delta,ratio:a===0?null:(b/m)/(a/n),count:delta===0?null:Math.ceil(n*m/Math.abs(a*m-b*n))}
 }
 return {market,arc,km,logistic,match,did,risk}
})()
if(typeof module!=='undefined')module.exports.Bench=Bench
// 教学用的汇总量。两种漏斗均要求后一级是前一级的子集。
const StudyStats=(()=>{
 function funnel(a,b,c,d){
  const n=[a,b,c,d]
  if(!n.every(Number.isSafeInteger)||!(a>0&&a>=b&&b>=c&&c>=d&&d>=0))throw Error('起点需有对象，各层人数或机构数须为逐级不增的非负整数')
  return n.map((v,i)=>({n:v,ratio:v/a,conditional:!i?1:n[i-1]?v/n[i-1]:null,loss:i?n[i-1]-v:0}))
 }
 function pool(n,p,c,r,rho){
  if(!Number.isSafeInteger(n)||n<1||c<0||![p,r,rho].every(x=>x>=0&&x<=1))throw Error('人数须为正整数，费用非负，概率、赔付比例、相关系数在 0 到 1 之间')
  const sd=c*r*Math.sqrt(p*(1-p))
  const dev=m=>sd*Math.sqrt(rho+(1-rho)/m)
  return {cost:p*c,mean:p*c*r,individual:sd,sd:dev(n),dev}
 }
 function riskCI(n,a,m,b){
  if(![n,a,m,b].every(Number.isSafeInteger)||Math.min(a,b,n-a,m-b)<10)throw Error('正态近似演示要求两组事件数与非事件数各至少 10。稀疏样本需另选方法。')
  const x=a/n,y=b/m,rd=y-x,se=Math.sqrt(x*(1-x)/n+y*(1-y)/m)
  return {x,y,rd,se,low:rd-1.96*se,high:rd+1.96*se}
 }
 return {funnel,pool,riskCI}
})()
if(typeof module!=='undefined')module.exports.StudyStats=StudyStats
