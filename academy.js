const editions=routeMap.map(x=>monographs[x.id]).filter(Boolean)
const quickLevels=[0,0,1,1,1,2,3]
for(const x of editions)x.questions=x.keys.map((type,j)=>({key:'exercise'+x.id+'_'+j,lesson:x.id,module:x.m,level:x.stage,type}))
const questions=[...editions.flatMap(x=>x.questions),...lessons.map(x=>({key:x.id,lesson:x.id,level:quickLevels[x.stage-1],type:'B',question:x.q,correct:x.ok,other:x.bad,choices:[x.ok,x.bad],why:x.why}))]
const byQuestion=Object.fromEntries(questions.map(x=>[x.key,x]))
const forUnit=x=>x.questions||questions.filter(q=>q.lesson===x.id)
function grade(x){
 const qs=forUnit(x),n=qs.filter(q=>me.quiz[q.key]?.streak>0).length
 const t=qs.reduce((s,q)=>s+(me.quiz[q.key]?.total||0),0),r=qs.reduce((s,q)=>s+(me.quiz[q.key]?.right||0),0)
 const mastered=n===qs.length
 const durable=mastered&&qs.every(q=>me.memory[q.key]?.dates>=3&&me.quiz[q.key].due>cnDay())
 const numbers=qs.filter(q=>q.type==='N')
 const calculated=numbers.length&&numbers.every(q=>me.quiz[q.key]?.streak>0)
 const label=durable?'长期巩固':mastered?'全题通过':calculated?'计算题通过':n?'初步理解':me.log.some(r=>r[1]===x.id)?'已打开':'未学习'
 return {n,total:qs.length,mastered,durable,label,accuracy:t?r/t:null}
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
 return learningOrder().find(x=>!grade(x).mastered)||lessons.find(x=>!grade(x).mastered)||index.get(scheduled()[0]?.lesson)||last||lessons[0]
}
const jump=(x)=>row('item/'+x.id,x.title,(x.questions?levels[x.stage]+' · '+curricula[x.m-1].name:'短课')+' · '+grade(x).label+' '+grade(x).n+'/'+grade(x).total,tile(grade(x).mastered?'check':'paper'))
function academy(){
 return title('系统课程',actionLink('study','旧版短课','paper'))+
 courseLinks()+`<div class="panel"><div class="line"><h2>研习路线</h2><small>${editions.length} 节正式课已发布</small></div>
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
 ['生成组会汇报思路','设计六页组会汇报，逐页列关键论点、图表、证据出处、可能的反对意见和回应边界。'],
 ['苏格拉底式提问','逐轮用反例追问我的隐含前提，从一个可证伪命题开始，等我回答。'],
 ['错题复盘','我会粘贴一道脱敏的错题，请先定位错误步骤，再提供一道不同数字或情境的变式，不提前揭晓答案。'],
 ['研究方法选择','围绕本课场景对比两种可行研究设计，列出最小数据字段、目标量、识别条件和失效信号。'],
 ['代码逐行解读','请我提供不含敏感数据的代码片段，按行解释类型、单位、输入输出和向量维度，再手算一个测试。'],
 ['报错排查','引导我提供脱敏最小复现和环境版本，按错误信息验证假说并给出修复前后测试。'],
 ['政策分析','选一个可追溯的公开政策原文，分列适用对象、时间、传导机制、可观察指标和反事实，注明不确定处。'],
 ['英语口语练习','用英语请我在 60 秒内向研究组解释本课方法，待回答后校正搭配和因果语气。'],
 ['面试模拟','扮演医药市场准入岗位面试官，围绕本课决策给出信息不全的情境，逐轮追问并按证据评分。'],
 ['知识点对比','选择最易混淆的一对概念，按分母、时间、单位和使用目的对照，各给一个错误应用的反例。'],
 ['研究设计审查','作为审稿人依次审查人群、对照、时间、结局、偏倚、伦理和可复现性，区分必须修改与可讨论的意见。']
]
function mentor(x){
 return `<details id="mentor"><summary>深度研习助手 · ${mentorModes.length} 种提问</summary><p>选择角度后预览。仅使用公开课文，自行发送，不附笔记。</p>
 <div class="actions">${mentorModes.map(([n],i)=>btn('mentor',n,'','',i)).join('')}</div>
 <textarea aria-label="学习指令预览" id="coachText"></textarea>${btn('coachCopy','复制并打开 ChatGPT','primary','copy')} <small>若窗口受限可手动复制并</small> ${ext('https://chatgpt.com/','打开 ChatGPT')}</details>`
}
function coachText(x,i){
 const context=x.body?x.body.split('\n').filter(s=>s&&!s.startsWith('#')):[x.def,x.plain,x.example,x.pit]
 const example=context.find(s=>/[＝×÷]/.test(s))||context.find(s=>/教学数字|百分之|教学算例|教学情境/.test(s))||context[2]
 return ['我有医药英语阅读基础，刚开始学习管理药学。请使用中文，保留英文术语，从数学与统计基础讲起。','本节　'+x.title+' / '+x.en,'目标　'+(x.goal||x.plain),'课内材料　'+context[0], '本课案例或推导　'+example,'参考　'+x.url,mentorModes[i][1],'区分事实与推测，标注可核查依据，不得编造文献、数据和政策。'].join('\n')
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
 return panel('<h2>正式课练习进度</h2><small>各题最近一次均答对计作全题通过，不代表长期掌握。进度只含已发布课。</small><details><summary>如何计算掌握程度？</summary><p>打开页面记为已打开。至少答对一题记为初步理解。数值题全部通过记为计算题通过。每题至少在三个不同日期成功作答，且均未到期才标记长期巩固。真实应用能力需要结合研究作业评价。当前长期巩固 '+editions.filter(x=>grade(x).durable).length+' 节。</p><p>采用简化 SM-2。正确对应自评 4，错误对应 2。易度从 2.5 起，最低 1.3。首次成功间隔 1 天，第二次为 6 天，以后按上次间隔乘易度取整。错误可当日重练，同日重复答对不延长间隔。</p></details><small>高频错因 · '+esc(frequentReasons())+'</small>'+curricula.map((m,i)=>{
 const xs=editions.filter(x=>x.m===i+1),n=xs.filter(x=>grade(x).mastered).length
 return `<div class="line gap"><span>${m.name}</span><small>${xs.length?n+'/'+xs.length:'未发布'}</small></div>${xs.length?'<progress value="'+n+'" max="'+xs.length+'"></progress>':''}`
 }).join(''))
}
function weakPanel(){
 return panel('<h2>薄弱知识点</h2><small>按历次作答正确率低于 80% 筛选</small>'+(weakAreas().slice(0,4).map(x=>row('item/'+x.id,x.title,'累计正确率 '+percent(grade(x).accuracy))).join('')||'<p>尚无薄弱记录</p>')+row('practice','到期练习 · '+scheduled().length,'查看复习任务',tile('check')))
}
function agendaPlus(){
 const due=scheduled().length,mins=dayPlan().study,review=due?Math.min(mins,Math.max(1,Math.min(Math.ceil(mins*.5),due*3))):0
 const last=previousLesson()
 return dailyChoices()+`<section class="actions shortcuts">${actionLink("path","连续学习","study")}${actionLink("practice","题库","check")}${actionLink("experiments","实验室","lab")}${actionLink("formula","公式手册","paper")}${actionLink('daily','每日研习','news')}${actionLink('find','政策与行业','bank')}${actionLink('paper','学术论文','paper')}${actionLink('progress','学习进度','ind')}${actionLink('mine/plan',me.minutes+' 分钟计划','clock')}</section>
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

function frequentReasons(){
 const counts=new Map()
 for(let [key,v] of Object.entries(me.mistakes))if(v)counts.set(v,(counts.get(v)||0)+1)
 return [...counts].sort((a,b)=>b[1]-a[1]).slice(0,3).map(([r,n])=>r+' '+n+' 题').join('，')||'暂无记录'
}
