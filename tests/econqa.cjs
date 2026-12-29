const {all,ctx}=require('../scripts/build.cjs'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs')
const expected={
'3_4':[Math.floor((9000-7*500)/300),6*5-8*4,12/4],
'3_5':[(4400-3000)/20,900/3,60000-(10000-20000),500*4-2300],
'5_1':[210/300*100,3000*.4*.75,8-8*.75],
'5_3':[20/60*150,110-90-30,11195-11213,500*.4*30],
'5_10':[1102.5/1.05**2,300-220/1.1,.22/1.1+.242/1.1**2,(1.04*1.03-1)*100],
'5_11':[6/9,3**5,.4*.9+.6*.5,.25*.2*.5],
'7_3':[15/300*100,70*.9,6+.4*30,80+.15*800]}
const masks={'3_4':['ACD','ABD'],'3_5':['BCD','AC'],'5_1':['ABD','BCD'],'5_3':['ACD','AB'],'5_10':['ABD','ACD'],'5_11':['ACD','BD'],'7_3':['AC','ABD']}
for (const [id,arr] of Object.entries(expected)){
 const x=all.find(y=>y.id=='unit'+id),q=x.questions,N=q.filter(z=>z.type=='N'),m=q.filter(z=>z.type==='M').map(z=>z.mask)
 const h=x.body.split('\n').filter(s=>!s.startsWith('#')).join('').replace(/[^\u4e00-\u9fff]/g,'').length
 assert.equal(N.length,arr.length,id)
 assert.deepEqual(m,masks[id]);N.forEach(({value,eps},i)=>assert(Math.abs(value-arr[i])<=eps+1e-12,id+' '+i))
 console.log(x.id,h,q.length,'Q',x.refs.length,'refs',x.lab,ctx.labs[x.lab][0])
}
for(const [i,input,out] of [[27,[12000,600,400,3,2.4,10],'66'],[27,[12000,600,400,3,2.4,1],'70.2'],[7,[100,0.4,100,150],'2,000'],[19,[500,300,240,180],'180'],[7,[1000,.2,350,300],'10,000'],[17,[1210,10,2],'1,000'],[1,[.8,.75,.6,.25,1210,10,2],'0.75'],[2,[.89,50,1050],'160'],[5,[15000,.7,30000,20],'4,200']]){
 assert(ctx.labs[i][4](...input).includes(out),i)
}
console.log('Build validation, independent arithmetic and nine lab cases OK')
