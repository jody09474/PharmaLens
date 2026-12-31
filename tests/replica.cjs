// Optional standalone test: node tests/replica.cjs <path to original LifeTable_USA_Mx_2015.csv>
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),{WebR}=require('webr')
const {darthR,darthRuns}=vm.runInNewContext(fs.readFileSync('replication.js','utf8')+'\n;({darthR,darthRuns})',{document:{addEventListener(){}}})
;(async()=>{
 const input=fs.readFileSync(process.argv[2])
 assert.equal(require('crypto').createHash('sha256').update(input).digest('hex'),'b6599a1521081ae7630ef79d81f93c01d8884153fdbba045566f8c9dd6802390')
 const w=new WebR()
 await w.init()
 try{
  await w.FS.writeFile('/home/web_user/LifeTable_USA_Mx_2015.csv',new Uint8Array(input))
  const result=await w.evalR(darthR+'\nunlist(lapply(list(original,revised),function(x)c(t(as.matrix(x[,c("cost","qaly")])),x$icer[2:3],x$weight_sum[1])))')
  const actual=(await result.toJs()).values
  const expected=[...darthRuns[0].flat(),65287.5952598714,104460.51413103247,224/3,...darthRuns[1].flat(),65611.24796875955,104124.84050205309,75]
  assert.equal(actual.length,22)
  expected.forEach((x,i)=>assert.ok(Math.abs(x-actual[i])<1e-7,'output '+i))
  console.log('WebR 22/22 OK')
 }finally{w.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
