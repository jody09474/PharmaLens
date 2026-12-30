const reasonList=['基础知识缺失','概念混淆','公式理解错误','计算错误','单位错误','统计结果解释错误','研究设计错误','英文理解错误','其他']
const typeNames={B:'二选一',S:'单选',M:'多选 · 全对得分',N:'计算 · 核对单位'}
const shuffled=list=>{
 const a=list.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
let examTimer,examDeadline=0
function quizHTML(qs,limit=0){
 if(!qs.length)return empty('暂时没有符合条件的练习')
 if(qs.some(q=>!q.question)){
  const path=location.hash
  hydrateCourses(qs).then(()=>{
    if(path===location.hash&&$('#awaitQuiz'))$('#awaitQuiz').outerHTML=quizHTML(qs,limit)
  }).catch(()=>{if(path===location.hash&&$('#awaitQuiz'))$('#awaitQuiz').innerHTML='此练习需要尚未下载的模块。'+actionLink('offline','管理下载')})
  return '<p id="awaitQuiz">正在读取本组习题…</p>'
 }
 if(limit>0){
  examDeadline=Date.now()+limit*60000
  examTimer=setInterval(()=>{
   if(!$('#remaining'))return clearInterval(examTimer)
   const s=Math.max(0,Math.ceil((examDeadline-Date.now())/1000))
   $('#remaining').textContent='剩余 '+Math.floor(s/60)+' 分 '+s%60+' 秒'
   if(!s)finishExam()
  },300)
 }
 return `<div id="exam"><div class="line gap"><strong id="resultCount" aria-live="polite">已作答 0 / ${qs.length}</strong>${btn('reset','重新作答','link')}</div>${limit?'<div class="time"><b id="remaining"></b>'+btn('finish','提前交卷')+'</div>':''}${qs.map((q,j)=>{
 const options=shuffled(q.choices||[]),group='answer'+q.key
 const controls=q.type==='N'?`<div class="inputs"><label>答案<input type="number" step="any" aria-label="数值答案"></label><label>单位<select aria-label="单位"><option value="">请选择</option>${opts([...new Set([q.unit,'无量纲','%','个百分点','元','人','QALY','元/QALY','天','年'])].sort())}</select></label></div><small>允许绝对误差 ±${q.eps}，按题目所要求的单位输入。</small>`+btn('grade','核对答案','primary gap'):
 q.type==='M'?options.map(a=>`<label class="choice"><input type="checkbox" name="${group}" value="${q.choices.indexOf(a)}"><span>${esc(a)}</span></label>`).join('')+btn('grade','提交多选','primary gap'):options.map(a=>btn('grade',a,'answer','',a===q.correct?'1':'0')).join('')
 return `<section class="problem" data-key="${q.key}"><small>${typeNames[q.type]}　·　${levels[q.level]}　·　${esc(index.get(q.lesson)?.title||'')}</small><p><strong>${j+1}. ${esc(q.question)}</strong></p>${controls}<div role="status"></div></section>`
 }).join('')}<p id="testEnd"></p></div>`
}
function finishExam(){
 clearInterval(examTimer);examDeadline=0
 if(!$('#exam'))return
 const rows=Array.from(main.querySelectorAll('.problem'))
 rows.filter(t=>!t.dataset.result).forEach(t=>{
   t.dataset.result='skip'
   t.querySelectorAll('input,select,button').forEach(el=>el.disabled=true)
   let q=byQuestion[t.dataset.key]
   t.querySelector('[role=status]').innerHTML='<p>未作答 · '+esc(q.correct)+'</p>'+esc(q.why)
 })
 $('#testEnd').textContent='已交卷 · 答对 '+rows.filter(t=>t.dataset.result==='ok').length+' / '+rows.length+' 题。未答题不计入个人错题。'
 if($('.time'))$('.time').textContent='本次练习已结束'
}
function judge(q,b,block){
 if(q.type==='N'){
  const n=block.querySelector('input').valueAsNumber,u=block.querySelector('select').value
  if(!Number.isFinite(n)||!u)return null
  if(u!==q.unit)return '单位错误'
  return Math.abs(n-q.value)<=q.eps+Number.EPSILON*Math.max(1,Math.abs(n),Math.abs(q.value))*4?'':'计算错误'
 }
 if(q.type==='M'){
  const values=[...block.querySelectorAll('input:checked')].map(e=>'ABCD'[+e.value]).sort().join('')
  if(!values)return null
  return values===q.mask.split('').sort().join('')?'':'概念混淆'
 }
 return b.dataset.value==='1'?'':'概念混淆'
}
function gradeAnswer(b){
 const block=b.closest('.problem')
 if(!block||block.dataset.result)return
 if(examDeadline&&Date.now()>=examDeadline)return finishExam()
 const q=byQuestion[block.dataset.key],reason=judge(q,b,block)
 if(reason===null)return toast(q.type==='N'?'请填写数字并选择单位':'请至少勾选一项')
 let detail=''
 if(q.type==='M'&&reason){
  const missing=[],extra=[]
  block.querySelectorAll('input[type=checkbox]').forEach(el=>{
   const right=q.mask.includes('ABCD'[+el.value])
   if(right!==el.checked)(right?missing:extra).push(q.choices[+el.value])
  })
  detail=[missing.length?'漏选「'+missing.join('」「')+'」':'',extra.length?'误选「'+extra.join('」「')+'」':''].filter(Boolean).join('，')
 }
 const ok=!reason
 block.dataset.result=ok?'ok':'err'
 if(!ok)me.mistakes[q.key]=me.mistakes[q.key]||reason
 answer(q.key,ok)
 block.querySelectorAll('input,select,button').forEach(a=>{
   a.disabled=true
   if(a.dataset.value==='1')a.classList.add('active')
   if(a.type==='checkbox'&&q.mask.includes('ABCD'[+a.value]))a.closest('label').classList.add('correct')
 })
 b.classList.add(ok?'chosen':'missed')
 block.querySelector('[role=status]').innerHTML='<div class="inset">'+(ok?'回答正确':reason==='单位错误'?'注意单位':'再看一步')+' · '+esc(q.correct)+(detail?'<p>'+esc(detail)+'</p>':'')+'<p>'+esc(q.why)+'</p>'+
 (!ok?'<label>错因（可修改）<input list="reasons" data-reason="'+q.key+'" maxlength="90" value="'+esc(me.mistakes[q.key])+'"></label>':'')+
 '<small>复习日期 '+me.quiz[q.key].due+'</small> '+actionLink('item/'+q.lesson,'回到课程')+(!ok?actionLink('practice/variant-'+q.lesson,'换题巩固')+btn('explainExercise','讲解这道题','link','',q.key):'')+'</div>'
 const count=s=>main.querySelectorAll('#exam .problem'+s).length,n=count(''),answered=count('[data-result]'),right=count('[data-result=ok]')
 const result='已作答 '+answered+' / '+n+' · 答对 '+right+' 题'
 $('#resultCount').textContent=result
 if(answered===n){
  $('#testEnd').innerHTML=result+' · '+percent(right/n)+' '+actionLink('practice/wrong','错题重练')
  if(examDeadline)finishExam()
 }
}
function practice(){
 const tests=levels.map((l,i)=>['practice/'+i,l+'测试'])
 const head=title('题库与错题',actionLink('deck','术语卡','paper'))+
 tabsHTML([['practice','今日复习'],['practice/wrong','错题本'],['practice/frequent','反复出错'],['practice/calc','计算专项'],['practice/mix','随机测验'],['practice/timed','限时练习'],...tests],id?'practice/'+id:'practice')
 const errors=q=>(me.quiz[q.key]?.total||0)-(me.quiz[q.key]?.right||0)
 const max=Math.max(1,Math.min(10,Math.ceil(dayPlan().study/3)))
 const all=questions.filter(q=>q.module)
 let pool=questions.filter(q=>q.level===Number(id)),n=10
 if(!id){pool=scheduled();n=max}
 else if(id==='wrong'||id==='frequent'){pool=questions.filter(q=>errors(q)>=(id==='wrong'?1:2)).sort((a,b)=>errors(b)-errors(a));n=pool.length}
 else if(id.startsWith('variant-')){const unit=index.get(id.slice(8));pool=questions.filter(q=>q.lesson===unit?.id&&!errors(q));if(!pool.length)pool=all.filter(q=>q.module===unit?.m&&q.lesson!==unit?.id);n=3}
 else if(id.startsWith('module-'))pool=all.filter(q=>q.module===+id.slice(7))
 else if(id.startsWith('unit'))pool=all.filter(q=>q.lesson===id)
 else if(id==='calc')pool=all.filter(q=>q.type==='N')
 else if(['mix','timed'].includes(id))pool=all
 const selected=(!id||['wrong','frequent'].includes(id)?pool:shuffled(pool)).slice(0,n)
 return '<div class="narrow">'+head+panel('<p>题库共 '+questions.length+' 题，含旧版短课。每次随机抽取至多十题，限时练习为 12 分钟，离页结束。到期复习按今天的时间分批安排。</p><label>按模块组卷<select id="moduleExam"><option value="">选择模块</option>'+curricula.map((m,i)=>'<option value="'+(i+1)+'" '+(id==='module-'+(i+1)?'selected':'')+'>'+m.name+'</option>').join('')+'</select></label>'+quizHTML(selected,id==='timed'?12:0))+'</div>'
}
document.addEventListener('change',e=>{if(e.target.id==='moduleExam'&&e.target.value)location.hash='practice/module-'+e.target.value})
document.addEventListener('input',e=>{if(e.target.dataset.reason){me.mistakes[e.target.dataset.reason]=e.target.value;persist()}})
document.addEventListener('click',e=>{if(e.target.closest('[data-action=finish]'))finishExam()})

// Only the teaching question and published explanation go into this editable draft.
function exercisePrompt(q){
 const x=index.get(q.lesson)
 return ['我有医药英语基础，正在从头学管理药学。请像导师一样用中文引导我理解这道题。','课程　'+x.title+' / '+x.en,
  '题目　'+q.question,q.type==='N'?'目标单位　'+q.unit:'选项　'+q.choices.join('；'),
  '课程参考答案　'+q.correct,'课内解释　'+q.why,
  '请先问我打算如何推理，等待回答。再核对条件、术语、时间窗口和单位，指出各错误选项为何不成立或分步验算。最后换情境出一道难度相近的新题，先不要展示答案。题设为教学材料，区分模拟示例与可核实事实，勿编造文献。',
  '关联来源　'+x.url].join('\n')
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action]');if(!b)return
 if(b.dataset.action==='explainExercise'){
  const q=byQuestion[b.dataset.value]
  dialogs('错题讲解指令','<p>仅填入题目和公开的教学依据。未附私人错因、输入值或笔记。可先修改，再自行粘贴发送。</p><textarea id="exercisePrompt" rows="10" aria-label="错题提问草稿">'+esc(exercisePrompt(q))+'</textarea>'+btn('sendExercise','复制并打开 ChatGPT','primary'))
 }else if(b.dataset.action==='sendExercise'){
  const box=$('#exercisePrompt')
  try{
   const p=navigator.clipboard.writeText(box.value)
   window.open('https://chatgpt.com/','_blank','noopener,noreferrer')
   await p;b.textContent='已复制，请自行粘贴'
  }catch{box.select();b.textContent='请手动复制选中的文字'}
 }
})
