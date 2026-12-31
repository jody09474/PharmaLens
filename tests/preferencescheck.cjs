'use strict'
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict')
const installed=fs.existsSync(path.resolve(__dirname,'../scripts/build.cjs'))
const base=path.resolve(__dirname,installed?'..':'../med')
const src=installed?path.join(base,'content/preferences.js'):path.join(__dirname,'preferences.js')
const working=process.cwd()
const {all,ctx,parse}=require(base+'/scripts/build.cjs'),M=require(base+'/math.js'),A=require(base+'/advanced.js')
process.chdir(working)
const close=(x,y,eps=1e-10)=>assert(Number.isFinite(x)&&Math.abs(x-y)<=eps+1e-12,x+' vs '+y)
const lessons=['5_13','5_14','5_15']
const calculated=[
 [96/120*100,70+9,(36+120-100)/120*100,.4/4+.8*3/4],
 [(12-3)/12,1-.12,.6+.4*.3,5*.60-5*.75],
 [.96-3*.08,(12+6+3)/300,Math.sqrt(.04/4),(.82-.7)/2]
]
const masks=[['ACD','ABD'],['ABD','ACD'],['ABC','ACD']]
const history=all.filter(x=>!lessons.includes(x.id.slice(4)))
const before=new Set([...history,...ctx.lessons].map(x=>x.id))
const clean=s=>s.replace(/[\p{P}\s]/gu,'')
const stems=new Set(history.flatMap(x=>x.questions.map(q=>clean(q.question))))
const blocks=new Set(history.flatMap(x=>x.body.split('\n').filter(t=>!t.startsWith('#')&&t.length>55).map(clean)))
let n=0
function chapter(k,en,goal,pre,lab,refs,body,questions){
 const id='unit'+k, title=ctx.routeMap.find(x=>x.id===id).title
 assert.equal(lessons[n],k);assert(title&&en&&goal&&body.startsWith('#'))
 for(const p of pre)assert(before.has(p),k+' unknown prerequisite '+p)
 assert.equal(lab,[1,48,35][n]);assert(ctx.labs[lab])
 const lines=body.split('\n').filter(x=>x&&!x.startsWith('#'))
 const len=lines.join('').replace(/[^\u4e00-\u9fff]/g,'').length
 assert(len>=2000,k+' '+len)
 for(const t of lines.filter(t=>t.length>55)){const line=clean(t);assert(!blocks.has(line));blocks.add(line)}
 assert(refs.length>=3&&new Set(refs.map(r=>r[1])).size===refs.length)
 refs.forEach((r,j)=>assert(r.length===5&&r.every(Boolean)&&new URL(r[1]).protocol==='https:'&&body.includes('['+(j+1)+']')))
 const qs=questions.trim().split('\n').map(line=>parse(line.split('|')))
 assert.equal(qs.length,10)
 for(const q of qs){const stem=clean(q.question);assert(!stems.has(stem)&&q.why.length>28,stem);stems.add(stem)}
 assert.deepEqual(qs.filter(q=>q.type==='M').map(q=>q.mask),masks[n])
 const nums=qs.filter(q=>q.type==='N');assert.equal(nums.length,4)
 nums.forEach((q,j)=>close(q.value,calculated[n][j],q.eps))
 if(installed)assert.equal(all.find(x=>x.id===id).body,body.trim())
 before.add(id);n++
 console.log(k,title,len+' 正文汉字',refs.length+' 条引用',qs.length+' 题')
}
vm.runInNewContext(fs.readFileSync(src,'utf8'),{chapter})
assert.equal(n,3)
let checked=0
function ui(id,args,s){
 const html=ctx.labs[id][4](...args)
 assert(html.includes(s),html.slice(0,100)+' missing '+s)
 checked++
}
// 5.13 核对分母、转归、缺失与阶段权重。模拟值不对应任何真实量表的计分系数。
close(80/92*100,86.96,.005);close(76+8,84);close(32/80,.4);close((32+20)/100,.52)
close(72/80,.90);close(40-10-6-6,18);close(6/24,.25);close(6/16,.375);close(12/40,.3)
close((80*.75+20*.4)/100,.68);close(.2*(.75-.4),.07)
for(const [a,b,q] of [[.54,.72,.63],[.6,.8,.7]]){
 close(M.qaly([[a,.5],[b,.5]]),q);ui(1,[a,.5,b,.5,0,0,0],q+' QALY')
}
// 5.14 期望效用锚点与持续时间的乘积。
for(const [years,x,p,v,delta] of [[10,7,.8,.7,-1],[10,7,.7,.7,0],[20,7,.7,.35,-7],[20,14,.7,.7,0],[5,3,.75,.6,-.75]]){
 const r=A.elicit(years,x,p)
 close(r.tto,v);close(r.sg,p);close(r.diff,v-p);close(r.delta,delta)
 ui(48,[years,x,p],delta+' QALY')
}
close(.8+.2*.2,.84);close((8/10+10/20)/2,.65);close((8+10)/(10+20),.6)
close(1-.74,.26);close(1-.83,.17)
// 5.15 用拟合后残差与横坐标正交这一条件交叉验证最小二乘解。
const model=[.9,.8,.6,.7,.3]
for(const [v,intercept,slope] of [[model,.92,-.13],[[.9,.8,.8,.7,.3],.96,-.13],[[.9,.8,.6,.7,.5],.88,-.09]]){
 const r=A.regression(...v)
 close(r.alpha,intercept);close(r.beta,slope)
 const err=v.map((y,i)=>r.pred[i]-y)
 close(err.reduce((s,e)=>s+e,0),0);close(err.reduce((s,e,i)=>s+e*i,0),0)
 ui(35,v,'截距 '+intercept+' · 斜率 '+slope)
}
const hold=[.98,.93,.66,.45,.28],fit=A.regression(...model).pred,err=fit.map((f,i)=>f-hold[i])
close(err.reduce((s,v)=>s+v,0),0)
close(err.reduce((s,v)=>s+Math.abs(v),0)/5,.08)
close(err.reduce((s,v)=>s+v*v,0),.044)
close(Math.sqrt(.044/5),.0938,.00005)
close((fit[1]-fit[3])*.5,.13);close((hold[1]-hold[3])*.5,.24)
close(.5*.1,.05)
console.log('12 数值题及 '+checked+' 个实验场景复核通过')
