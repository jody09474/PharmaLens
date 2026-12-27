document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action]')
 if(!b)return
 const k=b.dataset.value
 switch(b.dataset.action){
 case 'heading':main.querySelectorAll('.lessonSection')[Number(k)]?.scrollIntoView();break
 case 'grade':gradeAnswer(b);break
 case 'mentor':
  $('#coachText').value=coachText(current(),+k)
  document.querySelectorAll('#mentor [data-action=mentor]').forEach(t=>t.classList.toggle('active',t===b))
  break
 case 'coachCopy':{
  const box=$('#coachText')
  try{
   const copy=navigator.clipboard.writeText(box.value)
   window.open('https://chatgpt.com/','_blank','noopener,noreferrer')
   await copy;toast('已复制，请粘贴并手动发送')
  }catch{box.select();toast('请手动复制已选文字')}
  break
 }
 case 'remember':{
  const [num,ok]=k.split('/').map(Number)
  answer(deckKey(num),!!ok)
  const other=dictionary.map((_,i)=>(num+1+i)%dictionary.length).find(i=>i!==num&&(!me.quiz[deckKey(i)]||me.quiz[deckKey(i)].due<=cnDay()))
  location.hash='deck/'+(other??(num+1)%dictionary.length)
  break
 }
 case 'newWork':{
  const title=$('#workTitle').value.trim()
  if(!title)return toast('请先填写研究问题')
  const key='work'+Date.now()
  me.work[key]={title,date:cnDay(),fields:{},paper:index.get(id)?.kind==='论文'?id:''};persist()
  location.hash='research/'+key
  break
 }
 case 'downloadWork':downloadText('PharmaLens-'+id+'.md',workText(me.work[id]));break
 case 'removeWork':
  if(confirm('确认删除此研究档案？如需保留，请先导出。')){delete me.work[id];persist();location.hash='research'}
  break
 case 'saveCode':downloadText('PharmaLens-INMB.'+k,$('#code'+k).textContent);break
 case 'checkCode':{
  const f=$('#repFeedback')
  f.textContent=Math.abs($('#repAnswer').valueAsNumber-Number(f.dataset.answer))<=.005?'与参考计算一致':'请检查效果差和成本差是否都用新方案减去原方案。'
  break
 }
 }
})
document.addEventListener('input',async e=>{
 const t=e.target
 if(['courseText','module','level'].includes(t.id))filterCourses()
 if(t.closest('#replicate'))codeExamples()
 if(!t.closest('#workspace'))return
 const w=me.work[id]
 if(t.dataset.work)w.fields[t.dataset.work]=t.value
 else if(t.id==='rename')w.title=t.value.trim()||'未命名课题'
 else if(t.id==='workPaper')w.paper=t.value
 else return
 w.date=cnDay()
 $('#workProgress').value=Object.values(w.fields).filter(Boolean).length
 if(t.id==='workPaper')draw(false)
 const status=$('#saveStatus')
 status.textContent='正在保存…'
 try{await write('academy',me);status.textContent='已保存到本机'}catch{status.textContent='本机写入失败，请立即导出备份'}
})
