// Course authors use publish (2.0 legacy) or chapter (3.0). Release bundles are data, never evaluated by the app.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto')
process.chdir(path.resolve(__dirname,'..'))
const read=f=>fs.readFileSync(f,'utf8')
const date='2027-01-02'
// Dates apply to source review. Rebuilding a release must not mark older material as newly read.
const newIds=new Set('2_1 2_2 2_3 2_4 3_6 3_7 3_8 3_10 4_3 4_4 4_5 4_6 1_10 1_11 1_12 1_13 5_7 5_8 5_9 5_16 6_12 6_13 6_14 6_15 5_2 5_4 5_5 5_6 7_5 7_6 7_7 7_9 8_1 8_7 8_9 8_10 10_2 10_3 10_4 10_5'.split(' '))
const december31=new Set('6_18 6_19 6_16 6_17 9_4 9_5 5_18 5_19 5_20 7_13 7_14 7_15 8_5 8_6 8_8 5_13 5_14 5_15 7_10 7_11 7_12 8_2 8_3 8_4 9_1 9_2 9_3'.split(' '))
const january1=new Set('6_20 6_21 6_22 6_23 8_11 8_12 8_13 8_14 10_6 10_7 10_8 10_9 10_10'.split(' '))
const january2=new Set('10_12 10_13 10_14 6_24 6_25 6_26 6_27 8_16 8_17 8_18 10_11 '.split(' '))
const reviewed=k=>january2.has(k)?'2027-01-02':january1.has(k)?'2027-01-01':december31.has(k)?'2026-12-31':newIds.has(k)?'2026-12-30':'2026-12-29'
function parse(q) {
 const [type,question,...tail]=q
 const why=tail.pop()
 let extra={}
 if(type==='S'){
  assert.equal(tail.length,4,question)
  extra={choices:tail,correct:tail[0]}
 }else if(type==='M'){
  const mask=tail.shift()
  assert.equal(tail.length,4,question)
  assert.ok(/^[ABCD]{2,4}$/.test(mask)&&new Set(mask).size===mask.length,mask)
  extra={choices:tail,mask,correct:[...mask].map(c=>tail[c.charCodeAt(0)-65]).join('；')}
 }else if(type==='N'){
  const [value,eps,unit]=tail
  assert.ok(tail.length===3&&Number.isFinite(+value)&&Number.isFinite(+eps)&&+eps>=0&&unit,question)
  extra={value:+value,eps:+eps,unit,correct:value+' '+unit}
 }else throw Error(type+' '+question)
 if(extra.choices)assert.equal(new Set(extra.choices).size,4,question)
 assert.ok(q.every(x=>x?.trim())&&why.length>=12,question)
 return {type,question,why,...extra}
}
function lines(s){return s.trim().split(/\r?\n/).filter(x=>x.trim()).map(row=>parse(row.split('|').map(x=>x.trim())))}
const updates={}
function chapter(k,en,goal,base,lab,refs,body,q){
 const key='unit'+k
 assert(!updates[key],key)
 updates[key]={en,goal,base,lab,refs:refs.map(([n,u,d,t,s])=>[n,u,d,t,s,reviewed(k)]),body:body.trim(),questions:lines(q)}
}
const supplements={}
function extend(k,q){supplements['unit'+k]=lines(q)}
const selected=['foundation','statistics','economics','extensions',...(fs.existsSync('content')?fs.readdirSync('content'):[]).filter(k=>k.endsWith('.js')).map(k=>'content/'+k.slice(0,-3))].filter(x=>fs.existsSync(x+'.js')&&!process.argv.includes('--draft')||x==='extensions'&&fs.existsSync(x+'.js'))
const load=x=>read(x+'.js')
const src=['catalog','course','evidence','glossary','math','labs','advanced','texts','studies',...selected].filter(n=>fs.existsSync(n+'.js')).map(load).join('\n')
const ctx=vm.runInNewContext(src+'\n;({monographs,routeMap,curricula,lessons,dictionary,levels,labs})',{chapter,extend})
const {monographs,routeMap,lessons,curricula,levels,dictionary,labs}=ctx
const older=JSON.parse(read('references.json'))
for(const x of Object.values(monographs)){
 x.questions=x.questions.map(([question,correct,other,why])=>({type:'B',question,correct,other,why,choices:[correct,other]})).concat(supplements[x.id]||[])
 x.refs=x.refs.map(([n,u])=>{
  const [d,t,s,name]=older[u]||['未注明',x.title,'待核实']
  return [name||n,u,d,t,s,'2026-12-27']
 })
}
const annotations=JSON.parse(read('reading-notes.json'))
for(const [id,r] of Object.entries(annotations)){
 const x=monographs[id]
 assert(x&&x.refs.length===2&&r.text.includes('[3]'))
 x.body+='\n#'+r.name+'\n'+r.text
 x.refs.push(r.reference)
}
for(const [id,x] of Object.entries(updates)){
 const a=routeMap.find(y=>y.id===id)
 assert(a&&!monographs[id],id)
 monographs[id]={...a,...x,kind:'课程',tags:[curricula[a.m-1].name,levels[a.stage]],url:x.refs[0][1]}
}
const bundles={},metadata={},types={B:lessons.length},paragraphs=new Set(),questions=new Set(lessons.map(x=>x.q.replace(/[\p{P}\s]/gu,''))),parts={},versions={}
const all=routeMap.map(x=>monographs[x.id]).filter(Boolean)
const totals=[],graph=new Map(all.map(x=>[x.id,x.base]))
function acyclic(id,prev=[]){
 assert(!prev.includes(id),prev.join('+')+'->'+id)
 if(!graph.has(id)){assert(lessons.some(x=>x.id===id),id);return}
 for(let p of graph.get(id))acyclic(p,[...prev,id])
}
const issue=(id,x)=>{throw Error(id+' '+x)}
for(const x of all){
 const {id,m,body,questions:qs,refs,...rest}=x
 acyclic(id)
 assert(body.startsWith('#')&&rest.en&&rest.goal&&labs[x.lab]&&Number.isInteger(x.lab),id)
 const lines=body.split('\n').filter(t=>t&&!t.startsWith('#'))
 const clean=lines.map(t=>t.replace(/[^\u4e00-\u9fff]/g,'')).join('')
 for(const t of lines.filter(t=>t.length>55)){
  const s=t.replace(/[\p{P}\s]/gu,'')
  if(paragraphs.has(s))issue(id,'重复段落 '+t.slice(0,24))
  paragraphs.add(s)
 }
 const grams=new Set()
 for(let i=0;i<clean.length-11;i+=3)grams.add(clean.slice(i,i+12))
 for(let [key,dict] of Object.entries(parts)){
  const shared=[...grams].filter(g=>dict.has(g)).length
  if(shared/Math.min(grams.size,dict.size)>.35)issue(id,'近似 '+key)
 }
 parts[id]=grams
 assert(clean.length>=2000,id+' '+clean.length);assert(qs.length>=10||process.argv.includes('--draft'),id+' '+qs.length)
 assert(refs.length>=3&&new Set(refs.map(r=>r[1])).size===refs.length,id+' refs')
 for(let ref of refs){
  assert(ref.length===6&&ref.every(v=>typeof v==='string'&&v.trim())&&new URL(ref[1]).protocol==='https:',id+' '+ref)
 }
 for(let q of qs){
  const stem=q.question.replace(/[\p{P}\s]/gu,'')
  if(questions.has(stem))issue(id,'重复题 '+stem)
  questions.add(stem)
  types[q.type]=(types[q.type]||0)+1
  assert(q.correct&&q.why&&(!q.choices||q.type==='M'||q.choices.includes(q.correct)),id+' '+q.question)
 }
 const revision=crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex').slice(0,12)
 metadata[id]={...rest,m,id,revision,count:clean.length,keys:qs.map(q=>q.type),headings:body.match(/^#.+$/gm).join(' ')}
 ;(bundles[m]??={})[id]={revision,body,refs,questions:qs}
}
for(let m in bundles){
 const b=JSON.stringify(bundles[m])
 versions[m]={size:Buffer.byteLength(b),hash:crypto.createHash('sha256').update(b).digest('hex').slice(0,12)}
}
const rows=routeMap.map(({id,title,m,n,pre})=>{
 const x=monographs[id]
 return {id,title,module:m,sequence:n,catalogPre:pre,links:x?.base||[],hanzi:metadata[id]?.count||0,questions:x?.questions.length||0,references:x?.refs.length||0,lab:x?.lab??null,status:x?'已入库':'目录',math:x?'已测关联实验，正文未独立双审':'待编写',evidence:x?[...new Set(x.refs.map(r=>r[4]))]:[],updated:x?(annotations[id]?'2026-12-30':reviewed(id.slice(4))):null,todo:x?'未完成专家审稿':'编写正文及独立题，验证引用、计算和实验'}
})
const summary={date,planned:rows.length,released:all.length,percent:+(100*all.length/rows.length).toFixed(2),modules:curricula.map((m,i)=>[m.name,all.filter(x=>x.m===i+1).length,m.items.length]),types,questions:Object.values(types).reduce((a,b)=>a+b),hanzi:rows.reduce((n,r)=>n+r.hanzi,0),dictionary:dictionary.length,labs:labs.length}
const manifest='const monographs='+JSON.stringify(metadata)+'\nconst volumes='+JSON.stringify(versions)+'\n'
const outputs={'library.js':manifest,'COURSE_PROGRESS.json':JSON.stringify({summary,rows},null,1)+'\n'}
for(const m of Object.keys(bundles))outputs['volume'+m+'.js']='('+JSON.stringify(bundles[m])+')\n'
if(require.main===module){
 for(let [f,s] of Object.entries(outputs)){
  if(process.argv.includes('--check'))assert.equal(read(f)===s,true,'请先运行 node scripts/build.cjs 更新 '+f)
  else fs.writeFileSync(f,s)
 }
 console.log(JSON.stringify(summary))
}
module.exports={all,summary,ctx,bundles,parse}
