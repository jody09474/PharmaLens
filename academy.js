const editions=routeMap.map(x=>monographs[x.id]).filter(Boolean)
const quickLevels=[0,0,1,1,1,2,3]
const questions=[...editions,...lessons].flatMap(x=>(x.questions||[[x.q,x.ok,x.bad,x.why]]).map(([question,correct,other,why],j)=>({
 key:x.questions?'exercise'+x.id+'_'+j:x.id,lesson:x.id,level:x.questions?x.stage:quickLevels[x.stage-1],question,correct,other,why
})))
const byQuestion=Object.fromEntries(questions.map(x=>[x.key,x]))
const forUnit=x=>questions.filter(q=>q.lesson===x.id)
function grade(x){
 const qs=forUnit(x),n=qs.filter(q=>me.quiz[q.key]?.streak>0).length
 const t=qs.reduce((s,q)=>s+(me.quiz[q.key]?.total||0),0),r=qs.reduce((s,q)=>s+(me.quiz[q.key]?.right||0),0)
 return {n,total:qs.length,mastered:n===qs.length,accuracy:t?r/t:null}
}
function weakAreas(){
 return [...editions,...lessons].filter(x=>grade(x).accuracy!==null&&grade(x).accuracy<.8).sort((a,b)=>grade(a).accuracy-grade(b).accuracy)
}
const scheduled=()=>questions.filter(q=>me.quiz[q.key]?.due<=cnDay()).sort((a,b)=>me.quiz[a.key].due.localeCompare(me.quiz[b.key].due))
function studySuggestions(){
 const q=scheduled()[0]
 const selected=weakAreas().find(x=>!grade(x).mastered)
 const target=selected||index.get(q?.lesson)
 if(!target)return ''
 const n=grade(target).n
 return row('item/'+target.id,(selected?'重点巩固 · ':'到期回顾 · ')+target.title,'最近答对 '+n+' / '+grade(target).total+' 题',tile('check'))
}
const previousLesson=()=>index.get(me.bookmarks.lastLesson)?.kind==='课程'?index.get(me.bookmarks.lastLesson):me.log.slice().reverse().map(([,k])=>index.get(k)).find(x=>x?.kind==='课程')
function recommend(){
 let last=previousLesson()
 if(last&&!grade(last).mastered)return last
 const weak=weakAreas().find(x=>!grade(x).mastered)
 if(weak)return weak
 return editions.find(x=>!grade(x).mastered)||lessons.find(x=>!grade(x).mastered)||index.get(scheduled()[0]?.lesson)||last||lessons[0]
}
const jump=(x)=>row('item/'+x.id,x.title,(x.questions?levels[x.stage]+' · '+curricula[x.m-1].name:'短课')+' · 已答对 '+grade(x).n+'/'+grade(x).total,tile(grade(x).mastered?'check':'paper'))
function academy(){
 return title('系统课程',actionLink('study','旧版短课','paper'))+
 `<div class="panel"><div class="line"><h2>研习路线</h2><small>${editions.length} 节正式课已发布</small></div>
 <p class="muted">共 320 个选题。未发布的选题仅在路线图列出，不计入学习进度。可自由跳转。</p>
 <div class="controls"><label>搜索正文与标题<input id="courseText" type="search" placeholder="例如 时间零点、效用"></label>
 <label>所属模块<select id="module"><option value="">全部模块</option>${opts(curricula.map(m=>m.name))}</select></label>
 <label>难度<select id="level"><option value="">所有阶段</option>${opts(levels)}</select></label></div>
 <div id="published">${editions.map(jump).join('')}</div></div>
 <div class="gap stack" id="outline">${curricula.map((m,i)=>`<details class="panel"><summary>${i+1}　${m.name}　<small>${levels[m.stage]} · ${m.items.length} 个选题</small></summary>
 <p class="muted">按编号由浅入深，每节承接上一节。首课建议基础　${m.items[0].pre.map(k=>routeMap.find(a=>a.id===k).title).join('、')||'可直接入门'}</p>
 ${m.items.map(x=>monographs[x.id]?row('item/'+x.id,x.n+'　'+x.title,'正式课 · 进入学习'):`<p class="muted">${x.n}　${x.title}　· 待编写</p>`).join('')}</details>`).join('')}</div>`
}
function filterCourses(){
 const q=$('#courseText').value.trim().toLowerCase(),m=$('#module').value,l=$('#level').value
 const hit=x=>(!m||curricula[x.m-1].name===m)&&(!l||levels[x.stage]===l)&&[x.title,x.en,x.body].join(' ').toLowerCase().includes(q)
 $('#published').innerHTML=editions.filter(hit).map(jump).join('')||empty('此筛选条件下暂无已发布长课，可查看下方路线或短课。')
 document.querySelectorAll('#outline details').forEach((el,i)=>el.hidden=!curricula[i].items.some(x=>hit(monographs[x.id]||x)))
}
const mentorModes=[
 ['我没听懂','先用生活语言解释一个关键概念，补上最小前置知识，再回到专业定义，请我用自己的话复述。'],
 ['换一个例子解释','换成另一种疾病或支付情境。明确哪些是教学假设，哪些结论会随人群改变。'],
 ['继续深入学习','分析关键假设，构造反例，解释一个进阶方法如何解决局限，并说明新假设的代价。'],
 ['逐步推导公式','逐行标记符号、分母、时间窗和单位，再用数值复核边界。无公式时拆解政策的条件与例外。'],
 ['结合真实论文讲解','从可核实的原始论文选一个案例，给出题名、原始链接、依据段落及证据范围。无访问权时说明缺口。'],
 ['模拟导师提问','作为组会导师，每次只问一题。等我作答后指出证据不足之处再追问。'],
 ['寻找科研创新点','提出三个可证伪问题，分别给出检索式、替代解释、数据入口、许可与一周内可完成的验证。空白仅作假设。'],
 ...['Python','R','Excel'].map(n=>['用 '+n+' 实现','给出可重复运行的 '+n+' 实操。逐步解释输入、代码或单元格引用、预期输出、校验和常见错误。只用教学数据。']),
 ['检验我是否真正理解','先出一道新情境迁移题，等我回答再反馈。分别评价概念、计算与解释，不直接公布答案。'],
 ['生成组会汇报思路','设计六页组会汇报，逐页列关键论点、图表、证据出处、可能的反对意见和回应边界。']
]
function mentor(x){
 return `<details id="mentor"><summary>深度研习助手 · 12 种提问</summary><p>选择角度后预览。仅使用公开课文，自行发送，不附笔记。</p>
 <div class="actions">${mentorModes.map(([n],i)=>btn('mentor',n,'','',i)).join('')}</div>
 <textarea readonly aria-label="学习指令预览" id="coachText"></textarea>${btn('coachCopy','复制并打开 ChatGPT','primary','copy')} <small>若窗口受限可手动复制并</small> ${ext('https://chatgpt.com/','打开 ChatGPT')}</details>`
}
function coachText(x,i){
 const context=x.body?x.body.split('\n').filter(s=>s&&!s.startsWith('#')):[x.def,x.plain,x.example,x.pit]
 const example=context.find(s=>/[＝×÷]/.test(s))||context.find(s=>/教学数字|百分之|教学算例|教学情境/.test(s))||context[2]
 return ['我有医药英语阅读基础，刚开始学习管理药学。请使用中文，保留英文术语，从数学与统计基础讲起。','本节　'+x.title+' / '+x.en,'目标　'+(x.goal||x.plain),'课内材料　'+context[0], '本课案例或推导　'+example,'参考　'+x.url,mentorModes[i][1],'区分事实与推测，标注可核查依据，不得编造文献、数据和政策。'].join('\n')
}
function longLesson(x){
 let sections=x.body.split(/^#(.+)$/m),html=''
 for(let i=1;i<sections.length;i+=2)html+='<h2 class="lessonSection">'+esc(sections[i])+'</h2>'+sections[i+1].trim().split('\n').map(t=>'<p>'+esc(t)+'</p>').join('')
 const next=editions[editions.indexOf(x)+1]
 return `<div class="inset"><strong>学习目标</strong><p>${esc(x.goal)}</p></div>
 <details><summary>前置阅读与关联课程</summary>${linked(x.base)}</details>${mentor(x)}<details><summary>本课目录</summary><div class="stack">${sections.filter((_,i)=>i%2).map((t,j)=>btn('heading',t,'link','',j)).join('')}${btn('heading','交互练习、参考与习题','link','',sections.length>>1)}</div></details>${html}
 <h2 class="lessonSection">交互练习</h2>${row('lab/'+x.lab,labs[x.lab][0],'修改参数，返回后继续作答',tile('lab'))}
 <h2>参考与证据</h2>${x.refs.map(([n,u])=>'<p>'+ext(u,n)+'</p>').join('')}
 <h2>课后练习</h2>${quizHTML(forUnit(x))}
 ${next?row('item/'+next.id,'下一节已发布课程',next.title):actionLink('academy','课程路线')}`
}
function quizHTML(qs){
 if(!qs.length)return empty('当前没有待做题目')
 return `<div id="exam"><div class="line gap"><strong id="resultCount" aria-live="polite">已作答 0 / ${qs.length}</strong>${btn('reset','重新作答','link')}</div>${qs.map((q,j)=>{
 const choices=Math.random()<.5?[q.correct,q.other]:[q.other,q.correct]
 return `<section class="problem" data-key="${q.key}"><p><strong>${j+1}. ${esc(q.question)}</strong></p>${choices.map(a=>btn('grade',a,'answer','',a===q.correct?'1':'0')).join('')}<div role="status"></div></section>`
 }).join('')}<p id="testEnd"></p></div>`
}
function gradeAnswer(b){
 const block=b.closest('.problem')
 if(!block||block.dataset.result)return
 const q=byQuestion[block.dataset.key],ok=b.dataset.value==='1'
 block.dataset.result=ok?'ok':'err';answer(q.key,ok)
 block.querySelectorAll('button').forEach(a=>{a.disabled=true;if(a.dataset.value==='1')a.classList.add('active')})
 block.querySelector('div').innerHTML='<div class="inset">'+(ok?'回答正确':'再看一步')+' · '+esc(q.correct)+'<p>'+esc(q.why)+'</p><small>复习日期 '+me.quiz[q.key].due+'</small> '+actionLink('item/'+q.lesson,'回到课程')+'</div>'
 const count=s=>main.querySelectorAll('#exam .problem'+s).length,n=count(''),answered=count('[data-result]'),right=count('[data-result=ok]')
 const result='已作答 '+answered+' / '+n+' · 答对 '+right+' 题'
 $('#resultCount').textContent=result
 if(answered===n)$('#testEnd').innerHTML=result+' · '+percent(right/n)+' '+actionLink('practice/wrong','错题重练')
}
function practice(){
 const tests=levels.map((l,i)=>['practice/'+i,l+'测试'])
 const head=title('题库与错题',actionLink('deck','术语卡','paper'))+
 tabsHTML([['practice','今日复习'],['practice/wrong','错题本'],...tests],id?'practice/'+id:'practice')
 const wrong=questions.filter(q=>me.quiz[q.key]?.total>me.quiz[q.key]?.right)
 const qs=!id?scheduled():id==='wrong'?wrong:questions.filter(q=>q.level===Number(id))
 const selected=qs.slice()
 if(tests.some(([p])=>p==='practice/'+id)){
  for(let i=selected.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[selected[i],selected[j]]=[selected[j],selected[i]]}
 }
 return '<div class="narrow">'+head+panel('<p class="muted">题库共 '+questions.length+' 题，含旧版短课。阶段测试从对应题中抽取最多 10 题。曾答错的题保留在错题本内，答错后当日可复习。</p>'+quizHTML(id==='wrong'||!id?selected:selected.slice(0,10)))+'</div>'
}
const deckKey=i=>'flash'+i
function deck(){
 const due=dictionary.map((_,i)=>i).filter(i=>!me.quiz[deckKey(i)]||me.quiz[deckKey(i)].due<=cnDay())
 const num=id!==''&&dictionary[Number(id)]?Number(id):due[0]??0
 const [n,en,d,l]=dictionary[num],key=deckKey(num)
 return '<div class="narrow">'+title('术语记忆卡',actionLink('study/terms','双语词典'))+panel(`<span class="tag">${due.length} 张新卡或到期卡</span>
 <div class="flash"><small>先尝试说出中文名称与定义</small><h2>${esc(en)}</h2><details><summary>查看释义</summary><h3>${esc(n)}</h3><p>${esc(d)}</p>${actionLink('item/l'+l,'相关课程')}
 <div class="actions gap">${btn('remember','还没记住','','',num+'/0')}${btn('remember','已经记住','primary','',num+'/1')}</div></details></div>
 ${me.quiz[key]?'下次复习 '+me.quiz[key].due:''}${row('deck/'+((num+1)%dictionary.length),'换一张')}`)+'</div>'
}
function progressView(){
 const days=new Set(me.log.map(x=>x[0]))
 let streak=0,offset=days.has(cnDay())?0:-1
 while(days.has(cnDay(offset-streak)))streak++
 const calendar=Array.from({length:35},(_,i)=>cnDay(i-34))
 return title('学习日历',actionLink('mine/plan','计划时长'))+`<div class="grid"><div class="stack">${panel('<h2>最近 35 天 · 连续 '+streak+' 天</h2><p class="muted">截至今天或昨天，按北京时间统计阅读和练习。</p><div class="calendar">'+calendar.map(d=>'<a href="#progress/'+d+'" class="'+(days.has(d)?'lit':'')+'">'+d.slice(5)+'</a>').join('')+'</div>'+dayReport(validDay(id)?id:cnDay()))}${report()}</div><aside class="stack">${mastery()}${weakPanel()}</aside></div>`
}
function dayReport(d){
 const rows=me.log.filter(x=>x[0]===d)
 const ids=unique(rows.map(([,k])=>byQuestion[k]?.lesson||k))
 return '<h3 class="gap">'+d+' · '+rows.length+' 次活动</h3>'+linked(ids)+'<p class="muted">术语自评 '+rows.filter(x=>x[1].startsWith('flash')).length+' 次</p>'
}
function mastery(){
 return panel('<h2>正式课掌握情况</h2><small>每道题最近一次均答对才算掌握。进度分母只含已发布课。</small>'+curricula.map((m,i)=>{
 const xs=editions.filter(x=>x.m===i+1),n=xs.filter(x=>grade(x).mastered).length
 return `<div class="line gap"><span>${m.name}</span><small>${xs.length?n+'/'+xs.length:'未发布'}</small></div>${xs.length?'<progress value="'+n+'" max="'+xs.length+'"></progress>':''}`
 }).join(''))
}
function weakPanel(){
 return panel('<h2>薄弱知识点</h2><small>按历次作答正确率低于 80% 筛选</small>'+(weakAreas().slice(0,4).map(x=>row('item/'+x.id,x.title,'累计正确率 '+percent(grade(x).accuracy))).join('')||'<p>尚无薄弱记录</p>')+row('practice','到期练习 · '+scheduled().length,'查看复习任务',tile('check')))
}
function agendaPlus(){
 const due=scheduled().length,mins=me.plan[2],review=due?Math.min(mins,Math.max(1,Math.min(Math.ceil(mins*.5),due*3))):0
 const last=previousLesson()
 return `<section class="actions shortcuts">${actionLink('daily','每日研习','news')}${actionLink('find','政策与行业','bank')}${actionLink('paper','学术论文','paper')}${actionLink('progress','学习进度','ind')}${actionLink('mine/plan',me.minutes+' 分钟计划','clock')}</section>
 ${studySuggestions()}${review||last?'<div class="inset line wrapline">'+(review?actionLink('practice','复习 '+due+' 题 · 建议 '+review+' 分钟','check')+'<small>课程剩余 '+(mins-review)+' 分钟</small>':'')+(last?actionLink('item/'+last.id,'上次 · '+last.title,'paper'):'')+'</div>':''}`
}
function labIndex(){
 return title('交互实验室',actionLink('academy','系统课程','study'))+
 '<p class="muted">全部为可调整的教学参数。同一组假设的指标与图表共用一个实验。</p><div class="labgrid gap">'+labs.map(([name,i],k)=>row('lab/'+k,name,lessons[i].title,tile('lab',k%2?'sky':''))).join('')+'</div>'
}
function labExtras(k,v){
 const [a,b,c,d]=v
 const extra={
  1:()=>plot([[0,a*b,a*b+c*d]],['累计 QALY'],'横轴依次为起点、首段末、第二段末，间距只代表顺序。'),
  2:()=>plot([steps31(p=>Econ.tree(p,b,c))],['期望费用（元）'],'横轴成功概率 0 至 1。两分支费用固定。'),
  7:()=>plot([steps31(p=>Econ.budget(a,p,c,d))],['增支（元）'],'横轴转用比例从零至全部。')
 }
 return (extra[k]?.()||'')+(benchSteps[k]?'<div class="inset">'+benchSteps[k]+'</div>':'')
}
