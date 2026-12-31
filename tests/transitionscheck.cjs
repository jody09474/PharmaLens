const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const direct=fs.existsSync(path.join(__dirname,'transitions.js'))
const root=path.join(__dirname,direct?'../med':'..')
const courseText=fs.readFileSync(path.join(__dirname,direct?'transitions.js':'../content/transitions.js'),'utf8')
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
assert.deepEqual(bodies.map(x=>x[0]),['7_10','7_11','7_12'])
assert.deepEqual(bodies.map(x=>x[3]),[3,29,47])
assert(bodies.every(x=>x[1]>=3000))
assert.deepEqual(types,{S:12,M:6,N:12})
assert.deepEqual(multi,['ACD','BD','ABD','AC','ACD','BD'])
const near=(a,b,t=1e-9)=>assert(Math.abs(a-b)<t,JSON.stringify({actual:a,expected:b,t}))
const numeric={
 '7_10':[1/(1-.75),100*(.8**3-.8**4),100*.24/(.24+.06),1+.9+.72],
 '7_11':[30/250,100*(1-Math.exp(-.4*3/12)),100*(1-Math.sqrt(1-.51)),100*(1-Math.exp(.5*Math.log(.81)))],
 '7_12':[100*Math.exp(-(.16+.24)/2),100*.15/.2*(1-Math.exp(-.2*2)),12+20*(1-.12-.18),100*.72*5/90]
}
for(const [id,no,value,eps] of nums){assert([2,4,6,9].includes(no));near(value,numeric[id].shift(),eps)}
assert(Object.values(numeric).every(a=>!a.length))
const A=require(path.join(root,'advanced.js'))
const E=require(path.join(root,'math.js'))
// 累计 100 周期期初占用，和正文的基本矩阵第一行对照。长期尾项另以角点检验。
const T=[[.6,.3,.1],[.2,.5,.3],[0,0,1]]
const V=E.markov(T,100)
const col=(v,i)=>v.reduce((s,r)=>s+r[i],0)
for(const [i,w] of [[0,25/7],[1,15/7]])near(col(V,i),w,1e-7)
V[3].forEach((p,i)=>near(p,[.318,.291,.391][i]))
near(V.slice(0,3).reduce((s,r)=>s+r[0]+r[1],0),2.65)
near(.318*40/7+.291*30/7+2.65,40/7)
near(2.65-.391/2,2.4545)
near((25*20+10*35)/7,121.43,.005)
near(35*(10/7-1),15)
// 率转换及存留概率复合，检查时间单位、精度和边界。
for(const p of [0,.36,.4272,.999])for(const n of [2,12,365]){
 const {risk}=A.convert(p,1,1/n)
 near((1-risk)**n,1-p)
 near(A.convert(risk,1/n,1).risk,p)
}
near(A.convert(.36,1,.5).risk,.2)
near(A.convert(.36,1,2).risk,.5904)
near(A.convert(.4272,1,1/12).risk,.04537,.000005)
near(10000*(Math.exp(-.01)-Math.exp(-.02)),98.51,.005)
near(1-Math.exp(-72/1862),.03793,.000005)
near(1-.64**.7,.2683,.00005)
near(1-.5**.2,.12945,.000005)
near(1-(1-.03)**12,.3062,.00005)
assert.throws(()=>A.convert(1,1,.25))
assert.throws(()=>A.convert(.25,0,.25))
// 数值积分中点法，独立核对两个竞争出口的累积发生概率。
function integrate(a,b,t){
 const width=t/10000
 let first=0,second=0
 for(let i=0;i<10000;i++){
  const u=(i+.5)*width,atRisk=Math.exp(-a*u)*Math.exp(-b*u)
  first+=atRisk*a*width;second+=atRisk*b*width
 }
 return {first,second,stay:1-first-second}
}
for(const [a,b,t] of [[.2,.1,1],[.2,.4,1],[.2,.1,.5],[.1,.4,.5],[.15,.25,1],[.16,.24,.5],[.15,.05,2],[.6,.9,1],[0,0,1],[.2,0,1],[0,.2,1],[.2,.1,0]]){
 const r=A.competing(a,b,t),other=integrate(a,b,t)
 for(let k of ['stay','first','second'])near(r[k],other[k],1e-8)
 near(r.stay+r.first+r.second,1)
}
const old=A.competing(.2,.1,.5),next=A.competing(.1,.4,.5)
near(old.stay*next.stay,.670320,.000001)
near(old.first+old.stay*next.first,.130939,.000001)
near(old.second+old.stay*next.second,.198741,.000001)
near(800*A.competing(.2,.1,1).first,138.23,.005)
near(800*A.competing(.2,0,1).first,145.02,.005)
near(.2+.7/6+.1+.7*2/6+.7*3/6,1)
near(1-.8*(1-1/6),1/3)
near(5970+4245,10215)
const labs=vm.runInNewContext(['math','labs','advanced'].map(k=>fs.readFileSync(path.join(root,k+'.js'),'utf8')).join('\n')+'\nlabs')
for(const [i,args,labels] of [
 [3,[.6,.3,.1,.2,.5,.3,1],['60%','30%','10%']],
 [3,[.6,.3,.1,.2,.5,.3,2],['42%','33%','25%']],
 [3,[.6,.3,.1,.2,.5,.3,3],['31.8%','29.1%','39.1%']],
 [29,[.36,1,.5],['20%']],[29,[.36,1,2],['59.04%']],[29,[.36,1,.08333333],['3.65%']],
 [47,[.2,.1,1],['17.28%','8.64%','74.08%']],
 [47,[.2,.4,1],['15.04%','30.08%']],
 [47,[.17851,.04463,1],['16%','4%','80%']],
 [47,[0,0,1],['100%','0%']]
]){
 const h=labs[i][4](...args)
 assert(h.includes('<svg')&&!/NaN|Infinity|undefined/.test(h))
 for(const k of labels)assert(h.includes(k),k+' '+h.slice(0,210))
}
console.log('PASS 3 chapters, 30 questions, 12 numeric answers, 10 lab readouts, 12 independent integrations')
