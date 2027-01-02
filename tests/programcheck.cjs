// Optional development-only checks. Use WebR 0.6.1 and HyperFormula 3.1.0 with NODE_PATH set to the test environment.
const {WebR}=require('webr'),{HyperFormula}=require('hyperformula'),{execFileSync}=require('node:child_process'),assert=require('node:assert/strict')
const all=require('../programming.js')
const changes=[
 [['None','40'],['NA','40'],[[2,0,'40']]],
 [['2, 60','5, 60'],['1,2,3,4','1,5,3,4'],[[2,1,'5']]],
 [['50','65'],['50','65'],[[1,1,'65']]],
 [['0.10','0'],['.10','0'],[[1,2,'0']]],
 [['0.6, 0.3, 0.1','0.5, 0.3, 0.2'],['.6,.3,.1','.5,.3,.2'],[[1,0,'0.5'],[3,0,'0.2']]],
 [['.2','.1'],['.2','.1'],[[1,3,'0.1']]],
 [['0.12','0.32'],['0.12','0.32'],[[1,1,'0.32']]],
 [['YUNYYUN','YNNYYUN'],['YUNYYUN','YNNYYUN'],[[2,0,'N']]],
 [['0.6','0.25'],['0.6','0.25'],[[1,0,'0.25']]],
 [['45000','48000'],['45000','48000'],[[1,2,'48000']]],
 [['1,4,4,6','1,4,4,8'],['1,4,4,6','1,4,4,8'],[[4,1,'8']]],
 [['5,6,10','5,9,10'],['5,6,10','5,9,10'],[[2,1,'9']]],
 [['ratio = 2','ratio = 3'],['ratio <- 2','ratio <- 3'],[[1,1,'3']]],
 [['low = 0.7','low = 0.4'],['low <- 0.7','low <- 0.4'],[[1,0,'0.4']]],
 [['10,80','10,100'],['10,80','10,100'],[[2,2,'100']]],
 [['wait = 30','wait = 60'],['wait <- 30','wait <- 60'],[[1,3,'60']]],
 [['mild = 0.2','mild = 0.8'],['mild <- 0.2','mild <- 0.8'],[[1,4,'0.8']]]
]
async function run(){
 const w=new WebR()
 await w.init()
 try{
 for(let [i,x] of all.entries()){
   for(let variant of [false,true]){
    const [p,r,changeset]=changes[i],mod=(lines,a)=>variant?lines.join('\n').replace(...a):lines.join('\n')
    const py=Number(execFileSync('python3',['-c',mod(x.py,p)],{encoding:'utf8'}).trim())
    const wr=await (await w.evalR(mod(x.r,r))).toJs()
    let table=x.xl.map(s=>s.split('\t').map(z=>z||null))
    if(variant)for(let [row,col,val] of changeset)table[row][col]=val
    const sheet=HyperFormula.buildFromArray(table,{licenseKey:'gpl-v3'}),xl=sheet.getSheetValues(0).at(-1)[table.at(-1).length-1]
    sheet.destroy()
    const values=[py,wr.values[0],xl],expected=variant?x.variant:x.answer
    console.log(i+1,expected,values)
    assert(values.every(v=>Number.isFinite(v)&&Math.abs(v-expected)<1e-7))
   }
 }
 }finally{w.close()}
}
run().catch(err=>{console.error(err);process.exitCode=1})
