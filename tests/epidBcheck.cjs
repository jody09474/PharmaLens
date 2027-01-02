const check=require('node:assert/strict')
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm')
const draft=fs.existsSync(path.join(__dirname,'epidB.js'))
const {all,ctx,parse}=require(draft?'../med/scripts/build.cjs':'../scripts/build.cjs')
const rows=[]
if(draft) vm.runInNewContext(fs.readFileSync(path.join(__dirname,'epidB.js'),'utf8'),{
 chapter:(id,en,goal,base,lab,refs,body,quiz)=>rows.push({id:'unit'+id,lab,base,refs,body,questions:quiz.trim().split('\n').map(q=>parse(q.split('|')))})
})
const records=draft?[...all.filter(u=>!rows.some(r=>r.id===u.id)),...rows]:all
const nSeq=(n,k)=>Array.from({length:2**n},(_,i)=>i.toString(2).replace(/0/g,'').length).filter(a=>a===k).length
const ppv=(p,lr)=>p*lr/(1-p+p*lr)
const obs=(p,s,f)=>p*s+(1-p)*f
const cases={
 '6_24':[30,[45*90/(30*60),100*ppv(.2,3),20/(80-35-15-20),6/3]],
 '6_25':[25,[100*nSeq(8,4)/2**8,100*3/(6-2),4*2*3,100*(nSeq(6,6)+nSeq(6,0))/2**6]],
 '6_26':[21,[Math.sqrt(6**2/9),(40+5)-(44+1),500*obs(.2,.8,.05),100*(obs(.1,.85,.15)-obs(.2,.85,.15))]],
 '6_27':[24,[100*84/(84+16),.72/(1-.92),100*ppv(.2,4),150*(180-120)/(45-40)]]
}
for(const [id,[lab,nums]] of Object.entries(cases)){
 const u=records.find(x=>x.id==='unit'+id)
 const size=u.body.replace(/^#.*$/gm,'').replace(/[^一-鿿]/g,'').length
 check.ok(size>=2000,id);check.equal(u.questions.length,10);check.equal(u.lab,lab);check.ok(ctx.labs[lab])
 check.ok(u.base.every(b=>records.some(x=>x.id===b)),id)
 check.ok(u.refs.length>=3&&u.refs.every((r,i)=>(draft||r[5]==='2027-01-02')&&u.body.includes('['+(i+1)+']')&&new URL(r[1]).protocol==='https:'),id)
 const nq=u.questions.filter(x=>x.type==='N')
 check.equal(nq.length,nums.length,id)
 nq.forEach((q,i)=>check(Math.abs(q.value-nums[i])<=q.eps+1e-10,q.question))
 console.log(id,size,'Han, 10 items, 4 numeric answers OK')
}
check.equal((80*135)/(60*80),(80*540)/(60*320))
check.equal(nSeq(10,5),252);check.equal(2*(nSeq(10,0)+nSeq(10,1)+nSeq(10,2)),112)
check.equal(Math.round((obs(.15,.9,.2)-obs(.2,.9,.1))*1000),45)
check.equal(Math.round((obs(.15,.9,.1)-obs(.2,.9,.1))*1000),-40)
check.equal(Math.round(ppv(.02,18)*1e4),2687)
check.equal(200*((36+98)-(32+49))/(36-32),2650)
