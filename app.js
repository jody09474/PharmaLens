'use strict'
const main=document.querySelector('main'),nav=document.querySelector('nav')
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')

const $=q=>document.querySelector(q)
const paths={
 home:'M3 10 12 3l9 7v10H15v-7H9v7H3Z',find:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M16 8l-2.5 5.5L8 16l2.5-5.5Z',
 paper:'M3 4q6-2 9 1 3-3 9-1v16q-6-2-9 1-3-3-9-1ZM12 5v16',study:'m2 9 10-5 10 5-10 5Zm4 2v6q6 5 12 0v-6m4-2v7',
 mine:'M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0M4 21v-2q0-5 8-5t8 5v2',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5',moon:'M21 14A9 9 0 0 1 10 3a9.2 9.2 0 1 0 11 11Z',
 sun:'M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',
 archive:'M3 4h18v5H3zM5 9v11h14V9m-9 5h4',reload:'M20 10a8 8 0 1 0-1 7m1-13v6h-6',
 calendar:'M4 5h16v16H4ZM8 3v4m8-4v4M4 10h16M8 14h1m5 0h1m-7 3h1',
 clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
 save:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z',next:'m9 6 6 6-6 6',back:'m15 6-6 6 6 6',
 check:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0m-14 0 3 3 5-6',
 news:'M5 19V4h16v15q0 2-2 2H5q-2 0-2-2V9m6 0h8m-8 4h8m-8 4h4',
 bank:'M2 9 12 3l10 6H2Zm3 3v6m5-6v6m4-6v6m5-6v6M2 21h20',
 ind:'M3 19V5m0 14h18M7 15l4-5 4 2 6-7m-5 0h5v5',bulb:'M9 17c0-3-4-4-4-8a7 7 0 1 1 14 0c0 4-4 5-4 8ZM10 21h4',
 lab:'M9 3h6m-5 0v7L4 19q-1 2 1 2h14q2 0 1-2l-6-9V3M8 14h8',play:'M6 4v16l13-8Z',
 copy:'M9 9h12v12H9zM5 15H3V3h12v2',hot:'M13 2c1 7 8 8 7 14a8 8 0 0 1-16-1c0-4 2-7 4-8-1 4 1 5 1 5s5-3 4-10Z',
 list:'M9 5h12M9 12h12M9 19h12M3 5h1m-1 7h1m-1 7h1'
}
const icon=(n,fill=false)=>`<svg class="ico" aria-hidden="true" viewBox="0 0 24 24" fill="${fill?'currentColor':'none'}" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[n]}"/></svg>`
const btn=(action,label,cl='',ico='',value='')=>`<button class="${cl}" data-action="${action}" data-value="${esc(value)}">${ico?icon(ico):''}${esc(label)}</button>`
const ib=(action,label,ico,value='',on=false)=>`<button class="icon ${on?'on':''}" title="${label}" aria-label="${label}" data-action="${action}" data-value="${esc(value)}">${icon(ico,on)}</button>`
const ext=(url,name)=>/^https:\/\/[^\s\\"]+$/i.test(url)?`<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(name)} ↗</a>`:''
const title=(s,extra='')=>`<div class="title"><h1>${esc(s)}</h1>${extra}</div>`
const panel=(s,cl='')=>`<section class="panel ${cl}">${s}</section>`
const empty=s=>`<div class="empty">${s||'暂无条目'}</div>`
const when=s=>s?esc(s.slice(0,16).replace('T',' ')):'暂无'
const routes=[['home','首页','home'],['academy','课程','study'],['daily','研习','news'],['research','科研','paper'],['mine','我的','mine']]
const tabsHTML=(links,active)=>'<div class="tabs">'+links.map(([path,label])=>`<a href="#${esc(path)}" class="btn ${path===active?'active':''}">${esc(label)}</a>`).join('')+'</div>'
const actionLink=(url,name,i='',cl='')=>`<a class="btn ${cl}" href="#${esc(url)}">${i?icon(i):''}${esc(name)}</a>`
const chips=arr=>`<div class="chips">${arr.join('')}</div>`
const row=(url,s,sub='',prefix='')=>`<a class="row" href="#${esc(url)}">${prefix}<span>${esc(s)}${sub?'<small>'+esc(sub)+'</small>':''}</span>${icon('next')}</a>`
const tile=(ico,cl='')=>`<span class="tile ${cl}">${icon(ico)}</span>`
const opts=(arr,sel)=>arr.map(x=>`<option ${sel===x?'selected':''} value="${esc(x)}">${esc(x)}</option>`).join('')
const unique=a=>[...new Set(a.filter(Boolean))]
let index=new Map(),route='',id='',timer,filters={},shown=16
function reindex(){index=new Map([...data.items,...editions,...lessons,...topics].map(x=>[x.id,x]))}
function toast(s){$('#toast').textContent=s;clearTimeout(timer);timer=setTimeout(()=>$('#toast').textContent='',3500)}
function notice(){
 const messages=[]
 if(!db)messages.push('本地存储不可用，离开前请导出备份')
 if(!navigator.onLine||networkError)messages.push((navigator.onLine?networkError:'当前离线')+' · 快照 '+when(data.updated_at))
 $('#notice').textContent=messages.join(' · ')
}
const names={'政策':['bank',''],'行业':['ind','ind'],'论文':['paper','paper'],'课程':['study',''],'选题':['lab','ind']}
function tag(kind){let [ico,c]=names[kind];return `<span class="tag ${c}">${icon(ico)}${kind}</span>`}
const heading=x=>(guide[x.id]||readings[x.id])?.[0]||x.title
const sourceName=x=>x.journal||data.sources[x.source]?.name||x.en||x.words||''
const explain=x=>x.kind==='政策'?'结合原文核对执行时间与适用对象':x.kind==='行业'?(x.source==='epar'?'审评意见和上市授权须分别核对':x.source==='ct'?'对照入组标准和随访计划，登记不代表获批':'核对公告中的研究人群、适应症和证据范围'):x.kind==='论文'?'研读研究设计与数据可及性':''
const markButton=x=>ib('save',me.marks.includes(x.id)?'取消收藏':'收藏','save',x.id,me.marks.includes(x.id))
function card(x,rec=false){
 const custom=heading(x)!==x.title
 return `<article class="card"><div class="meta">${tag(x.kind)}<span>${esc(sourceName(x).split(' · ')[0])}</span>${x.date?' · '+esc(x.date):''}${x.source&&data.sources[x.source]?.enabled===false?'<span>历史快照</span>':''}${x.study&&!rec?' · '+esc(x.study):''}</div>${markButton(x)}
 <h3><a href="#item/${x.id}">${esc(heading(x))}</a></h3>${custom?'<p>'+esc(x.title)+'</p>':x.authors?'<p>'+esc(x.authors)+'</p>':''}
 ${rec?'<div class="tip">'+icon('bulb')+'<span>'+esc((x.tags[0]?x.tags[0]+' · ':'')+explain(x))+'</span></div>':''}
 ${x.kind==='论文'&&!rec?'<div class="line"><small>'+esc(x.doi||'未提供 DOI')+'</small>'+ext(x.url,'PubMed')+'</div>':''}</article>`
}
const list=(xs,rec=false)=>'<div class="stack">'+(xs.length?xs.map(x=>card(x,rec)).join(''):empty())+'</div>'
const byIds=ids=>ids.map(i=>index.get(i)).filter(Boolean)
const linked=ids=>byIds(unique(ids)).map(x=>row('item/'+x.id,heading(x),x.kind+' · '+(x.date||x.tags[0]))).join('')
const lessonsDone=()=>lessons.filter(x=>me.quiz[x.id]?.right)
const due=()=>lessons.filter(x=>me.quiz[x.id]?.due<=cnDay())
const daily=()=>me.log.filter(x=>x[0]===cnDay())
const nextLesson=()=>lessons.find(x=>!me.quiz[x.id]?.right)||due()[0]||lessons[0]
const current=()=>index.get(id)
function agenda(){
 const log=daily(),done=[log.some(x=>['政策','行业'].includes(index.get(x[1])?.kind)),log.some(x=>index.get(x[1])?.kind==='论文'),log.some(x=>x[2]==='答对'&&byQuestion[x[1]])]
 const papers=byIds(data.today).find(x=>x.kind==='论文')
 const dp=dayPlan(),enabled=dp.times.map((m,j)=>m>0&&j).filter(x=>x!==false),progress=enabled.filter(i=>done[i]).length,total=enabled.length
 return panel(`<div class="line"><div><h2>今日计划</h2><small>已完成 ${progress} / ${total} 项</small></div><a href="#mine/plan" aria-label="调整每日计划" class="ring" style="--progress:${progress/total*100}%"><strong>${Math.round(progress/total*100)}%</strong></a></div>`+
 [['阅读早报','sun','sun','find'],['研读论文','paper','paper',papers?'item/'+papers.id:'paper'],[dp.action,'study','',dp.url]].map(([n,i,c,u],j)=>!dp.times[j]?'':`<a class="task ${done[j]?'done':''}" href="#${u}">${tile(done[j]?'check':i,c)}${n}<small>${done[j]?'已完成':dp.times[j]+' 分钟'}</small>${icon(done[j]?'check':'next')}</a>`).join(''),'plan')
}
function weekTags(){
 const m=new Map()
 for(let x of data.items.filter(x=>x.date>=cnDay(-6)&&x.date<=cnDay()))for(let t of new Set(x.tags))m.set(t,(m.get(t)||0)+1)
 return [...m].sort((a,b)=>b[1]-a[1])
}
function hot(){
 const t=weekTags().slice(0,5)
 return panel(`<div class="line"><h2 class="flex">${icon('hot')}本周热点</h2><small>近 7 天</small></div>`+(t.length?t.map(([n,c],i)=>`<div class="rank"><em>0${i+1}</em><a href="#search/${encodeURIComponent(n)}">${esc(n)}</a><small>${c} 条</small></div>`).join(''):empty('近期无可统计的主题')))
}
function summary(){
 let a=Object.values(data.sources).filter(s=>s.enabled),err=a.filter(s=>s.error).length,ok=a.filter(s=>s.success&&!s.error).length
 let count=data.items.filter(x=>x.added?.startsWith(cnDay())).length
 let stale=!data.checked_at||Date.now()-Date.parse(data.checked_at)>36*3600000
 return panel(`<div class="line"><h2>数据更新</h2>${btn('refresh','刷新快照','link','reload')}</div>
 <p class="status">${ok} / ${a.length} 个启用来源最近采集成功 · ${data.items.length} 条记录<br>${Object.values(data.sources).filter(s=>!s.enabled).length||0} 个来源暂停，详见记录<br>${count?'今日入库 '+count+' 条':err?'部分来源失败，其余暂无新增':stale?'快照可能过期':'今日暂无新增'}<br>快照 ${when(data.updated_at)}（北京时间）</p>
 ${err||stale?'<p class="warning">'+(stale?'请检查云端任务，快照未及时更新。':err+' 个来源采集失败，保留原内容。')+'</p>':''}${row('sources','查看来源与更新记录')}`)
}
function home(){
 let x=recommend(),day=new Date(cnDay()+'T12:00:00'),dayStr=(day.getMonth()+1)+' 月 '+day.getDate()+' 日　星期'+'日一二三四五六'[day.getDay()]
 const selected=byIds(data.today),kinds=['政策','行业','论文'],k=Number(id)||0
 const picks=[0,1,2].flatMap(i=>kinds.map(t=>selected.filter(x=>x.kind===t)[i])).filter(Boolean)
 return `<div class="title"><div class="flex"><h1>今日研习</h1><span class="date">${dayStr}</span></div><div class="actions">${actionLink('archive','简报归档','archive')}</div></div>
 <div class="grid"><section class="hero"><img src="cover.svg" alt=""><span class="tag">${icon('study')}今日课程</span>
 <h2>${x.i===0?'药品挂网后，<br>医保就能报销吗？':esc(x.title)}</h2>
 <div class="meta">${esc(x.questions?levels[x.stage]+' · '+curricula[x.m-1].name:x.i===0?'定价、挂网、采购与医保准入':stages[x.stage-1]+' · 第 '+(x.i+1)+' 课')}</div>${actionLink('item/'+x.id,previousLesson()?.id===x.id?'继续学习':'开始学习','play')}</section>${agenda()}</div>
 ${agendaPlus()}<div class="grid lower"><div><div class="line sectionhead"><h2>重点速览</h2>${tabsHTML(['精选',...kinds].map((n,i)=>['home/'+i,n]),'home/'+k)}</div>
 ${list(k?picks.filter(z=>z.kind===kinds[k-1]):picks.slice(0,3),true)}
 ${!data.items.length?btn('refresh','重新加载','primary','reload'):''}
 ${linked(due().slice(0,1).map(z=>z.id))}</div>
 <aside class="stack">${panel('<h2>长课学习进度</h2><progress value="'+editions.filter(x=>grade(x).mastered).length+'" max="'+editions.length+'"></progress>'+row('progress','全题通过 '+editions.filter(x=>grade(x).mastered).length+' / '+editions.length+' 节','查看学习日历与模块进度'))}${weakPanel()}${panel('<h2>科研专题 · 待验证</h2>'+linked(['t'+(Math.floor(Date.parse(cnDay())/86400000)%topics.length)])+row('research','我的科研训练'))}${panel(row("lab/"+(x.lab??1),"今日实验",labs[x.lab??1][0],tile("lab"))+row("papers","英文精读","从方法到结论，核对原文")+row("project","公开数据实战","中国卫生支出分析"))}${me.marks.length?panel("<h2>最近收藏</h2>"+linked(me.marks.slice(0,3))):""}${hot()}${summary()}${panel(row('experiments','交互实验室',labs.length+' 组可交互实验',tile('lab','sky'))+row('study/terms','双语术语库','课程和证据关联',tile('paper')))}</aside></div>`
}
function sources(){
 return title('来源与更新',btn('refresh','刷新快照','', 'reload'))+
 '<p class="muted">北京时间。手机只读取已发布快照。云端采集由 GitHub Actions 定时运行，维护者可在 Actions 中手动运行。</p><div class="stack gap">'+
 Object.entries(data.sources).map(([k,s])=>panel(`<div class="line"><h3>${ext(s.url,s.name)}</h3>${tag(s.kind)}</div><p>${!s.enabled?'已暂停 · '+esc(s.error||'手动停用')+'，仅保留历史记录':s.error?'失败 · '+esc(s.error)+'，保留上次结果':s.success?(s.new?'新增 '+Number(s.new)+' 条':'无新增')+' · 修订 '+Number(s.revised)+' 条':'尚未采集'} · 共 ${data.items.filter(x=>x.source===k).length} 条</p><small>上次尝试 ${when(s.attempt)}　上次成功 ${when(s.success)}${s.failures?' · 连续失败 '+Number(s.failures)+' 次':''}${s.lastPublication?'<br>上次成功批次中最新资料日期 '+esc(s.lastPublication):''}</small>`)).join('')+
 panel('<h2>更多原始来源</h2><p>下列站点仅提供查询链接。</p>'+portals.map(([n,url,t])=>'<div class="row">'+ext('https://'+url,n)+'<small>'+esc(t||'仅链接')+'</small></div>').join(''))+'</div>'
}
function archives(){
 let dates=Object.keys(data.archive).reverse(),v=data.archive[id]||data.archive[dates[0]]
 return title('简报归档',actionLink('mine/week','学习周报','list'))+`<div class="grid"><section class="stack">${v?'<p class="muted">'+when(v.at)+' · 当日入库 '+Number(v.new)+' 条'+(v.weekly?' · 周日汇总':'')+'</p>'+list(byIds(v.ids),true)+(v.week?.length?'<h2>一周精选</h2>'+linked(v.week):''):empty('还没有简报')}</section><aside class="stack">${panel('<h2>按日期查阅</h2>'+dates.map(k=>row('archive/'+k,k,data.archive[k].weekly?'周日汇总':'')).join(''))}${hot()}</aside></div>`
}
const topicLabels=['新颖性假设','政策价值','数据可及性','方法可行性','硕士工作量','局限','发表潜力','下一步验证']
const access=x=>x.id==='35017145'?'公开材料':'未知'
const range=x=>x.kind==='论文'?(readings[x.id]?(x.id==='35017145'?'已核指南页面':'仅基于摘要分析'):'仅题录'):(guide[x.id]?'原文要点与教学注释':x.kind==='课程'?'教学案例':x.kind==='选题'?'未经系统检索的假设':'标题与公开元数据')
const searchable=x=>[...(data.journals.find(r=>r[0]===x.journal)||[]),x.title,heading(x),x.journal,x.authors,x.doi,x.alias,x.issn,x.id,x.kind,x.words,x.en,x.body,x.goal,x.def,x.plain,x.example,x.pit,x.number,x.status,x.condition,x.sponsor,x.date,...x.tags,...(guide[x.id]||[]),...(readings[x.id]||[])].join(' ').toLowerCase()
const searchInput=placeholder=>`<input type="search" id="query" placeholder="${placeholder}" aria-label="${placeholder}" value="${esc(filters.query||'')}">`
const select=(key,label,arr)=>`<label>${label}<select id="${key}" data-filter><option value="">不限</option>${opts(arr,filters[key])}</select></label>`
function browse(){
 const academic=route==='paper',global=route==='search'
 if(global)return title('全站搜索')+searchInput('搜索政策、文号、论文、术语、课程或选题')+'<div id="results"></div>'
 const tabs=academic?['原创候选','全部','经典方法','指南','综述','选题库']:['政策','行业']
 const tab=Number(id)||0
 const head=title(academic?'学术追踪':'政策与行业',academic?actionLink('journals','重点期刊','list'):actionLink('sources','数据来源','list'))+
 tabsHTML(tabs.map((x,i)=>[route+'/'+i,x]),route+'/'+tab)
 if(academic&&tab===5)return head+'<p class="muted">以下选题是待验证的研究假设。点击查看检索词、可行性和下一项验证行动。</p>'+list(topics)
 const rows=data.items.filter(x=>x.kind===(academic?'论文':tabs[tab]))
 return head+searchInput(academic?'搜索英文题名、作者、期刊、PMID 或 DOI':'搜索标题、文号或主题')+
 `<details class="gap" ${Object.keys(filters).some(k=>k!=='query'&&filters[k])?'open':''}><summary>筛选与排序</summary><div class="controls">${select('period','发布时间',['近 7 天','近 30 天','近 365 天'])}
 ${academic?select('journal','期刊',unique(rows.map(x=>x.journal)).sort())+select('disease','疾病',['肿瘤','糖尿病','心血管','感染','罕见病'])+select('method','研究方法',['经济评价','模型','队列研究','回归分析','随机试验','真实世界','因果推断','综述'])+select('access','数据可及性',['公开材料','需申请','受限','未知'])+select('full','证据入口',['仅题录','有摘要','有 PMC 入口']):select('source','来源',unique(rows.map(x=>x.source)).map(k=>data.sources[k].name))}
 ${select('tag','主题',unique(rows.flatMap(x=>x.tags)))}${select('order','排序',['最早优先','最新优先'])}</div>${btn('reset','清除筛选')}</details>
 <p class="muted">${academic?'优先用电子发表日，缺失时用刊期，可能含预排日期。研究类型由规则初筛，数据许可须另核。':'按发布日期排序。生效、修订及审批范围请核对原文。'}</p><div id="results"></div>`
}
function results(){
 const q=(filters.query||'').toLowerCase().trim(),tab=Number(id)||0
 let rows=[...index.values()].filter(x=>{
  if(route==='paper'&&(x.kind!=='论文'||tab!==1&&x.study!==['原创候选','','经典方法','指南','综述'][tab]||me.journals&&!me.journals.includes(x.journal)))return false
  if(route==='find'&&x.kind!==['政策','行业'][tab])return false
  if(q&&!searchable(x).includes(q))return false
  for(const k of ['disease','method','tag'])if(filters[k]&&!x.tags.includes(filters[k]))return false
  if(filters.journal&&filters.journal!==x.journal||filters.source&&data.sources[x.source]?.name!==filters.source||filters.access&&access(x)!==filters.access)return false
  if(filters.full==='有 PMC 入口'&&!x.pmc||filters.full==='有摘要'&&!x.abstract||filters.full==='仅题录'&&(x.pmc||x.abstract))return false
  if(filters.period&&(x.date<cnDay(1-parseInt(filters.period.slice(2)))||x.date>cnDay()))return false
  return true
 })
 if(filters.order==='最早优先')rows.reverse()
 const terms=route==='search'&&q?dictionary.filter(x=>x.join(' ').toLowerCase().includes(q)).slice(0,5):[]
 $('#results').innerHTML=chips(terms.map(t=>`<a href="#item/l${t[3]}">${esc(t[0])}</a>`))+`<p class="muted">共 ${rows.length} 条</p>`+
 (rows.length?list(rows.slice(0,shown)):empty('没有匹配结果，请更换关键词或放宽筛选。')+(route==='paper'?actionLink('paper/1','查看全部题录'):''))
 +(rows.length>shown?'<div class="gap">'+btn('more','加载更多')+'</div>':'')
}
function journals(){
 const rows=data.journals.concat(unique(data.items.map(x=>x.journal)).filter(n=>!data.journals.some(j=>j[0]===n)).map(n=>[n,'扩展方法文献','']))
 return title('重点期刊')+panel('<p>勾选学术页关注的期刊。仅影响本机显示，云端采集范围由期刊表配置。</p>'+rows.map(([n,a,i])=>`<label class="row"><span>${esc(n)}<small>${esc(a)} · ${esc(i)}</small></span><input type="checkbox" style="width:24px" value="${esc(n)}" ${!me.journals||me.journals.includes(n)?'checked':''}></label>`).join('')+btn('journals','保存选择','primary')+' '+btn('alljournals','全部恢复'))
}
const prompts=['零基础解读','政策影响','研究方法','科研创新点','复现难度','相关选题']
const asks=['中英文解释核心术语，用生活案例说明机制和容易混淆之处。','找出适用对象、发布日期与执行时间，逐一讨论对患者、医院、企业和基金的影响。','分析研究问题、对照、视角、数据、模型、偏倚和局限。','对照既有研究指出潜在创新和核查办法，不能凭题名判断创新性。','列数据入口、许可、缺失参数、软件、算法和最小可复现步骤。','给出可在硕士阶段验证的研究问题、检索式、可行性与第一步。']
function promptText(x,n){
 const u=x.url||byIds(x.related||[]).find(y=>y.url)?.url||''
 return '请核实'+(x.kind==='选题'?'下列研究假设及参考材料':'这条公开学习材料')+'。\n题名　'+x.title+'\n'+(x.kind==='课程'||x.kind==='选题'?'参考链接　':'原文　')+u+'\n本站证据范围　'+range(x)+'\n请用中文为跨专业研一学生做「'+prompts[n]+'」。'+asks[n]+'区分事实、教学说明、推断与假设，注明来源和不确定性。无法获取全文时说明依据，不编造数字、文献或政策。'
}
function toolsFor(x){
 return `<h2>个人笔记</h2><textarea id="note" maxlength="12000" aria-label="个人笔记" placeholder="仅在当前设备保存，不会加入研读提问。">${esc(me.notes[x.id]||'')}</textarea><small id="noteState">本机自动保存 · 请定期导出备份</small>
 <div class="rule"></div><details><summary>${x.kind==='论文'?'文献研读提问':'研读提问'} · 6 种角度</summary><label>选择提问方向<select id="promptMode">${opts(prompts,prompts[0])}</select></label>
 <textarea id="promptBox" aria-label="提问预览">${esc(promptText(x,0))}</textarea><div class="line">${btn('copy','复制提问','primary','copy')}${ext('https://chatgpt.com/','打开 ChatGPT')}</div>
 <p class="muted">只复制题名、公开链接与证据范围。由你自行粘贴发送，本站不调用付费接口。模型输出需回原文核查。</p></details>`
}
const section=(h,p)=>p?'<h2>'+esc(h)+'</h2><p>'+esc(p)+'</p>':''
const paras=(pairs)=>pairs.map(([k,v])=>v?'<p><strong>'+esc(k)+'</strong>　'+esc(v)+'</p>':'').join('')
function lessonBody(x){
 let pre=lessons[x.i-1],lab=labs.findIndex(v=>v[1]===x.i)
 const choices=x.i%2?[x.bad,x.ok]:[x.ok,x.bad],q=me.quiz[x.id]
 let refsHere=x.i===0?['nh23718','nh23732','nh23384']:x.i===28?['26994063']:x.i===20?['43217963']:x.i===31?['35017145']:[]
 return (pre?row('item/'+pre.id,'前置课 · '+pre.title):'<p class="muted">零基础起点 · 从患者拿到药的场景出发</p>')+section('概念与适用场景',x.def)+section('怎么理解',x.plain)+
 (x.i===0?paras([['定价','企业提出价格。还要分清首发价格、实际采购价和医保支付标准。'],['挂网','采购平台受理、审核与公示，为交易提供条件。具体路径因产品和地区而异。'],['采购','医疗机构根据临床需求、院内管理和采购规则选择、下单与配备。'],['医保准入','核对目录、限定支付范围、协议期限及当地结算政策。自费市场也可能已有采购。']]):'')+
 '<div class="inset"><strong>教学案例</strong><p>'+esc(x.example)+'</p></div>'+section('常见误区',x.pit)+
 (lab>=0?actionLink('lab/'+lab,'动手做实验','lab'):'')+
 '<h2>随堂练习</h2><p>'+esc(x.q)+'</p><div id="answers">'+choices.map(a=>btn('answer',a,'answer','',a===x.ok?'yes':'no')).join('')+'</div><div id="feedback" aria-live="polite"></div>'+
 (q?'<p class="muted">答对 '+q.right+' / '+q.total+' 次 · 下次复习 '+q.due+'</p>':'')+
 '<h2>延伸阅读</h2>'+ext(refs[x.stage-1][1],refs[x.stage-1][0])+linked(refsHere)+(x.i<lessons.length-1?row('item/l'+(x.i+1),'下一课 · '+lessons[x.i+1].title):'')
}
function paperBody(x){
 const r=readings[x.id],pmc=/^PMC\d+$/.test(x.pmc)?ext('https://pmc.ncbi.nlm.nih.gov/articles/'+x.pmc+'/','PMC 全文入口'):''
 return paras([['作者',x.authors||'题录未提供'],['期刊',x.journal+' · '+x.date],['刊期',x.issue],['PMID',x.id],['DOI',x.doi||'题录未提供'],['研究类型',x.study+'（请核对原文）']])+
 `<div class="actions">${ext(x.url,'PubMed')} ${pmc} ${x.doi?ext('https://doi.org/'+encodeURI(x.doi),'DOI 原文'):''}</div>
 <p class="muted">${x.abstract?'有摘要':'仅题录'} · ${pmc?'有 PMC 编号，开放状态和许可须核实':'全文权限未核'} · 数据可及性 ${access(x)}</p>`+
 (r?section('研究问题与价值',r[1])+section('设计、视角与数据',r[2])+section('主要结论',r[3])+section('创新与局限',r[4])+section('复现条件与中国应用',r[5])+linked(r[6]):
 '<div class="inset">只收录公开题录。本站尚未核读这篇文章的摘要或全文，未填写中文译名、视角、结论、创新、数据入口和复现许可。请查原文及补充材料。</div>')
}
function newsBody(x){
 const g=guide[x.id],policy=x.kind==='政策'
 let state=x.status
 if(policy&&g?.[2])state=cnDay()<g[2]?'正式发布 · 尚未执行':'已到原文规定的执行日，现行效力待核'
 if(x.source==='epar'||x.source==='ema'){
  const s=data.sources[x.source]
  return paras([['来源',s.name],['订阅发布日期',x.date],['资料类型',x.status],['最近成功采集',when(s.success)],['采集异常',s.error]])+ext(x.url,'查阅 EMA 原文')+section('阅读边界','Opinion 代表审评意见。欧盟集中程序的上市授权由欧盟委员会决定，须另核决定日期及适应症。不能把订阅发布日期当作获批、开售或医保支付时间。')
 }
 if(x.source==='recall')return paras([['来源','openFDA · 药品召回报告'],['召回编号',x.number],['报告日',x.date],['召回启动日',x.event],['企业',x.sponsor],['级别与状态',x.status],['原文所列原因',x.detail],['数据库更新',x.updated],['采集异常',data.sources.recall.error]])+ext(x.url,'按召回编号查原始记录')+section('核查范围','同一事件可能有多个召回编号。请核对产品、批号、地区和最新状态。只用于研习，不据此自行停药或更改治疗。')
 if(x.source==='usapp')return paras([['依据','openFDA · Drugs@FDA 原始申请状态 AP'],['申请号',x.number],['批准日期',x.event],['申报方（当前数据库）',x.sponsor],['数据库更新',x.updated],['报道日期','数据库记录，无单独报道日']])+ext(x.url,'查阅 Drugs@FDA 申请档案')+section('记录边界','在最近变动的申请中筛出原始申请批准日期，未覆盖全部获批品种。这里的日期不能推断实际开售时间、适应症变更或目前在售状态。一个申请若含多个产品，仅列首个商品名。请以监管原始档案为准。')
 if(x.id==='nh18970')state=cnDay()>='2027-01-01'?'已废止 · 见新版通知及过渡条款':'将于 2027-01-01 废止'
 const stateInfo=data.sources[x.source]
 return (stateInfo.enabled&&!stateInfo.error?'':'<p class="warning">该来源'+(stateInfo.enabled?'更新失败':'采集已暂停')+'，最后成功时间为 '+when(stateInfo.success)+'，最新情况请查原文。</p>')+paras([['来源',stateInfo.name],['文号 / 编号',x.number||(x.source==='ct'?x.id:'')],[policy?'发布日':x.source==='ct'?'首次公开日':'报道 / 公告日',x.date],
 [policy?'生效 / 执行日':x.source==='ct'?'登记的研究开始日（可能为预计）':'事件日',policy?(g?.[2]||'未核实或不适用'):(x.event||'待核实')],['状态',state],['登记申办方',x.sponsor],['分期',x.phase],['疾病',x.condition],['指南更新',x.updated]])+ext(x.url,'查阅原文')+
 (g?section('原文事实',g[1])+section('依据与边界',g[3])+section('教学解读 · 潜在影响',g[4])+linked(g[5]):
 section('阅读提示',policy?'以上状态取自栏目或标题，未核对全文和现行效力。查阅原文时请分别记录执行主体、适用范围、过渡期和旧条文。':x.source==='ct'?'登记包含研究方案与现阶段状态，不能据此推断疗效、安全性或获批。请核对分组、终点和结果上传情况。':['fda','press'].includes(x.source)?'请核对获批适应症、治疗线次和批准路径。美国监管决定不能外推为中国上市或医保准入。':'报道仅作线索，交易、试验、融资与商业化结论请回到企业公告或监管披露核实。'))
}
function topicBody(x){
 const all=unique([...x.related,...(me.links[x.id]||[])])
 return '<div class="inset">研究空白尚未完成系统检索，以下为待验证假设。</div>'+paras([['检索词',x.words],...x.info.map((v,i)=>[topicLabels[i],v])])+
 ext('https://pubmed.ncbi.nlm.nih.gov/?term='+encodeURIComponent(x.words),'到 PubMed 查证')+'<h2>关联资料</h2>'+linked(all)+
 '<label>从站内关联论文<select id="attach">'+data.items.filter(r=>r.kind==='论文'&&!all.includes(r.id)).map(r=>'<option value="'+r.id+'">'+esc(r.title)+'</option>').join('')+'</select></label>'+btn('attach','添加关联','link')+
 (me.links[x.id]||[]).map(k=>btn('detach','移除 PMID '+k,'link','',k)).join('')
}
function connections(x){
 const text=searchable(x)
 let related=dictionary.filter(([n,en,d,i])=>x.id!=='l'+i&&[n,en,...n.split(' ').filter(a=>/^[A-Z]+$/.test(a))].some(k=>text.includes(k.toLowerCase())))
 if(!related.length)related=[dictionary[x.kind==='行业'?14:x.kind==='政策'?3:dictionary.length-1]]
 const matches=data.items.filter(y=>y.id!==x.id&&x.tags.some(t=>y.tags.includes(t)))
 let ids=unique([matches.find(y=>y.kind==='政策')?.id,matches.find(y=>y.kind==='论文')?.id,topics.find(y=>y.related.includes(x.id))?.id])
 return '<details open><summary>相关术语与知识路径</summary>'+chips(related.slice(0,6).map(t=>`<a href="#item/l${t[3]}">${esc(t[0])}</a>`))+linked(ids)+'</details>'
}
function detail(x){
 if(!x)return empty('该条目暂未出现在当前快照中。')+actionLink('search','检索历史')
 record(x.id,'阅读')
 return `<div class="narrow line">${btn('back','返回','link','back')}${btn('save',me.marks.includes(x.id)?'已收藏':'收藏','link','save',x.id)}</div>
 <article class="sheet gap"><div class="meta">${tag(x.kind)} ${x.questions?esc(levels[x.stage]):x.stage?esc(stages[x.stage-1]):esc(range(x))}</div><h1>${esc(heading(x))}</h1>
 ${x.en?'<p class="muted">'+esc(x.en)+'</p>':''}${heading(x)!==x.title?'<p>'+esc(x.title)+'</p>':''}
 <div class="actions">${x.source?actionLink('daily/'+x.id,'本条研习框架','study'):''}${x.kind==='论文'?actionLink('research/'+x.id,'用这篇论文建档','lab'):''}</div>
 ${x.questions?longLesson(x):x.kind==='课程'?mentor(x)+lessonBody(x):x.kind==='论文'?paperBody(x):x.kind==='选题'?topicBody(x):newsBody(x)}
 ${x.versions?.length?'<details><summary>记录变更</summary>'+x.versions.map(v=>'<p>'+when(v.at)+' · 之前的字段<br>'+esc(JSON.stringify(v))+'</p>').join('')+'</details>':''}
 <div class="rule"></div>${connections(x)}${toolsFor(x)}
 <p class="muted gap">本站教学内容由 AI 辅助整理，原文和适用范围以来源机构为准。仅供学习。</p></article>`
}
function study(){
 const done=lessonsDone().length
 const head=title('旧版学习中心',actionLink('mine/review','复习 '+due().length,'check'))+
 tabsHTML([['academy','系统课程'],['study','短课'],['study/labs','实验室'],['study/terms','术语图谱']],id?'study/'+id:'study')
 if(id==='labs')return head+panel('<p class="muted">教学数据 · 输入即时计算。结果不代表临床或支付建议。</p>'+labs.map(([n,i],j)=>row('lab/'+j,n,lessons[i].title,tile('lab',j%2?'sky':''))).join(''))
 if(id==='terms')return head+actionLink('deck','练习术语卡','study')+searchInput('搜索术语、缩写或英文全称')+'<div id="terms" class="stack gap"></div>'
 let x=nextLesson()
 return head+`<div class="grid study"><div class="stack">${stages.map((s,i)=>panel(`<details ${i===x.stage-1?'open':''}><summary>第 ${i+1} 阶段　${s}</summary>${lessons.filter(l=>l.stage===i+1).map(l=>row('item/'+l.id,l.title,l.en,me.quiz[l.id]?.right?tile('check'):tile('paper','sky'))).join('')}</details>`)).join('')}</div>
 ${panel(`<h2>我的进度</h2><p>${done} / ${lessons.length} 课已答对</p><progress value="${done}" max="${lessons.length}"></progress>${row('item/'+x.id,x.title,'下次学习')+row('lab/0','ICER 计算器','增量成本效果比 · 互动实验',tile('lab'))}`)}</div>`
}
function terms(){
 let q=(filters.query||'').toLowerCase()
 const all=dictionary.filter(line=>line.join(' ').toLowerCase().includes(q))
 $('#terms').innerHTML=all.map(([n,en,def,i,unit])=>panel('<h3>'+esc(n)+'</h3><small>'+esc(en)+'</small><p>'+esc(def)+'</p>'+chips([unit?actionLink('item/'+unit,'关联长课'):'',i?'<a href="#item/l'+(i-1)+'">前置 · '+esc(lessons[i-1].title)+'</a>':'','<a href="#item/l'+i+'">学习本课</a>','<a href="#search/'+encodeURIComponent(n.split(' ')[0])+'">关联资料</a>']))).join('')||empty('尚无该词条')
}
function lab(){
 const [name,lesson,names,values,,note]=labs[id]||labs[0]
 return title(name,actionLink('experiments','全部实验','lab'))+`<div class="grid study"><article class="panel"><p class="inset">教学数据 · ${esc(note)}</p>
 <div id="labForm" class="inputs">${names.split('|').map((n,j)=>`<label>${esc(n)}<input type="number" step="any" value="${values[j]}"></label>`).join('')}</div>
 ${experimentTools(names,values)}${btn('reset','恢复示例')} ${actionLink('item/l'+lesson,'关联短课','paper')}${linked(editions.filter(x=>x.lab===+id).map(x=>x.id))}</article><div class="panel"><h2>计算结果</h2><div class="gap" id="output" aria-live="polite"></div></div></div>`
}
function calc(){
 let values=Array.from(main.querySelectorAll('#labForm input'),x=>x.valueAsNumber)
 try{
  if(!values.every(v=>Number.isFinite(v)&&Math.abs(v)<=1e12))throw Error('请填写有效数字')
  const output=(labs[id]||labs[0])[4](...values)+labExtras(+id,values)
  if(/Infinity|NaN/.test(output))throw Error('参数超出计算范围')
  $('#output').innerHTML=output;updateSliders(values)
 }catch(e){$('#output').textContent=e.message}
}
function report(){
 let log=me.log.filter(x=>x[0]>=cnDay(-6)&&x[0]<=cnDay()),total=log.filter(x=>x[2]!=='阅读'&&byQuestion[x[1]]).length,ok=log.filter(x=>x[2]==='答对'&&byQuestion[x[1]]).length
 return panel(`<h2>近 7 天学习周报</h2><p>活跃 ${unique(log.map(x=>x[0])).length} 天 · 打开 ${unique(log.filter(x=>x[2]==='阅读').map(x=>x[1])).length} 条内容</p>
 <p>答题 ${total} 次 · 答对 ${ok} 次 · 正确率 ${total?percent(ok/total):'暂无'}</p>
 <p>周末留出 ${me.plan[3]} 分钟，${scheduled().length?'先复习 '+scheduled().length+' 道到期练习。':'整理一篇论文的研究设计与证据局限。'}</p>
 <small>阅读按打开详情计，同日同条去重。答题按提交次数计。计划时长由你设置。</small>`)
}
function mine(){
 const head=title('我的学习',actionLink('mine/backup','备份与恢复','archive'))+tabsHTML([['mine','收藏'],['offline','离线下载'],['diagnose','学习诊断'],['mine/notes','笔记'],['mine/history','历史'],['progress','日历与进度'],['practice','题库与复习'],['mine/review','旧版复习'],['mine/week','周报'],['mine/plan','计划']],id?'mine/'+id:'mine')
 if(id==='backup')return head+panel('<h2>PharmaLens 3.0 · 专业深度研习版</h2><p>当前版本内置 '+editions.length+' 节长课，'+questions.length+' 道题和 '+labs.length+' 组实验。</p><small>公开资料快照　'+when(data.checked_at)+'</small>'+row('sources','查看采集状态与失败原因'))+backupTools()+panel(`<h2>设备与隐私</h2><p>只有此浏览器的 IndexedDB 保存个人记录。换机、切换网址、退出无痕浏览或清除网站数据都可能丢失记录。备份为明文 JSON，请私下保管，不要上传到公开仓库。</p>
 <div class="actions">${btn('export','导出个人备份','primary')+(hasPrevious?btn('original','导出升级前备份'):'')+btn('previmport','找回导入前备份')}${btn('import','选择文件恢复')}<input id="backup" type="file" accept=".json,application/json" style="display:none">${btn('clear','清除个人记录')}</div><div class="rule"></div><h2>添加至手机桌面</h2><p>iPhone 用 Safari 打开网址，点分享，再选“添加到主屏幕”。安卓用 Chrome 打开网址，点右上角菜单，选“安装应用”或“添加到主屏幕”。安装后先联网打开一次。</p>`)
 if(id==='plan')return head+planTools()+panel('<h2>计划时长（分钟）</h2><div class="inputs" id="plan">'+['早晨 · 简报','午间 · 论文','晚间 · 课程','周末 · 复盘'].map((v,i)=>'<label>'+v+'<input type="number" min="1" max="240" value="'+me.plan[i]+'"></label>').join('')+'</div>'+btn('plan','保存计划','primary')+'<p>打开政策或行业详情、研读一篇论文、答对课程练习，分别完成当日三项计划。</p>')
 if(id==='week')return head+'<div class="grid">'+report()+hot()+'</div>'
 if(id==='review'){
  const wrong=lessons.filter(x=>me.quiz[x.id]?.total>me.quiz[x.id]?.right)
  return head+panel('<h2>到期复习 · '+due().length+'</h2><p class="muted">答错可立即重练，采用简化 SM-2 排程，首次答对隔天复习，第二次答对间隔六天。</p>'+(linked(due().map(x=>x.id))||empty('暂无到期复习'))+'<h2>错题本</h2>'+(wrong.map(x=>row('item/'+x.id,x.q,'累计错 '+(me.quiz[x.id].total-me.quiz[x.id].right)+' 次')).join('')||empty('暂无错题'))+'<h2>知识掌握</h2>'+stages.map((s,i)=>{let a=lessons.filter(l=>l.stage===i+1),n=a.filter(l=>me.quiz[l.id]?.streak>0).length;return '<p>'+s+' · '+n+' / '+a.length+' 课最近答对</p><progress max="'+a.length+'" value="'+n+'"></progress>'}).join(''))
 }
 const ids=id==='notes'?Object.keys(me.notes):id==='history'?unique(me.log.slice().reverse().filter(x=>x[2]==='阅读').map(x=>x[1])):me.marks
 const items=ids.map(k=>{const x=index.get(k);return (x?card(x):panel('历史条目 '+esc(k)+' 暂未收录于当前快照 '+btn('save','移除收藏','link','',k)))+(id==='notes'?panel('<p style="white-space:pre-wrap">'+esc(me.notes[k])+'</p>'):'')})
 return head+'<div class="grid"><div class="stack">'+(items.join('')||panel('<h3>'+(id?'还没有记录':'我的收藏')+'</h3><p>点击条目的书签即可收藏，在详情页写下笔记。</p>'+actionLink('find','去发现','find')))+
 '</div><aside class="stack">'+mastery()+panel('<h2>旧版短课进度</h2><progress max="'+lessons.length+'" value="'+lessonsDone().length+'"></progress><p>已答对 '+lessonsDone().length+' / '+lessons.length+' 课</p>'+row('mine/review','到期复习 '+due().length+' 道')+row('mine/plan','每日计划')+row('mine/backup','导出、恢复与安装'))+report()+summary()+'</aside></div>'
}
function theme(){
 let dark=me.theme==='dark'||me.theme==='auto'&&matchMedia('(prefers-color-scheme:dark)').matches
 document.documentElement.classList.toggle('dark',dark)
 $('.tools').innerHTML=ib('search','全站搜索','search')+ib('theme',dark?'切换浅色':'切换深色',dark?'sun':'moon')
}
function draw(top=true){
 clearInterval(examTimer);examDeadline=0;document.body.classList.remove('concentrate');clearTimeout(positionDelay)
 theme()
 const hash=location.hash.slice(1)||'home'
 ;[route,id='']=hash.split('/')
 if(!Object.hasOwn(views,route)){route='home';id=''}
 if(route==='lab'&&(!/^\d+$/.test(id)||!labs[id]))id='0'
 if(route==='search'&&id&&filters.query==null)try{filters.query=decodeURIComponent(id)}catch{}
 let target=({find:'daily',archive:'daily',sources:'daily',paper:'research',journals:'research',lab:'experiments',progress:'mine',deck:'study/terms'})[route]||route
 if(route==='study')target=id==='terms'?'study/terms':id==='labs'?'experiments':'academy'
 if(route==='item')target=({'政策':'daily','行业':'daily','论文':'research','课程':'academy','选题':'research'})[current()?.kind]
 if(['academy','study','lab','formula','experiments','path','prep','deck','practice'].includes(route))target='academy'
 if(['offline','diagnose'].includes(route))target='mine'
 if(['project','papers','program'].includes(route))target='research'
 nav.innerHTML=routes.map(([path,label,ico])=>`<a href="#${path}" ${path===target?'class="active" aria-current="page"':''}>${icon(ico)}${label}</a>`).join('')
 if(route==='item'&&current()?.keys&&current().body)persistPreview(current().m)
 if(route==='item'&&current()?.keys&&!current().body){
   const selected=id
   main.innerHTML=panel('<p id="pendingCourse">正在读取课程与练习…</p>')
   ensureModule(current().m).then(()=>{if(route==='item'&&id===selected)draw(top)}).catch(()=>{if(route==='item'&&id===selected)main.innerHTML=panel('暂时无法载入本模块，可能尚未下载或正在更新。请联网重试。'+btn('reset','重试')+actionLink('offline','查看下载'))})
   return
 }
 main.innerHTML=views[route]()
 if($('#space'))storageInfo()
 if($('#snapshots'))listSnapshots()
 if($('#results'))results()
 if($('#terms'))terms()
 if($('#labForm'))calc()
 if($('#replicate'))codeExamples()
 if($('#coachText'))$('#coachText').value=coachText(current(),0)
 if(top)scrollTo(0,0)
 if($('#reader'))setReader(top)
 notice()
}
const views={program:programView,offline:downloadable,path:pathView,diagnose:diagnoseView,prep:bridgeView,formula:()=>formulaBook(),papers:()=>guidedPapers(),project:()=>projectView(),academy,daily:dailyStudy,practice,deck,progress:progressView,experiments:labIndex,research,home,find:browse,paper:browse,search:browse,item:()=>detail(current()),study,mine,lab,sources,archive:archives,journals}
const filterCache=new Map()
let previous='',depth=0
function navigate(){
 rememberPosition();document.querySelector("dialog")?.close()
 if(previous)filterCache.set(previous,{filters,shown,y:scrollY,courses:$('#courseText')?['courseText','module','level'].map(k=>$('#'+k).value):null})
 const state=filterCache.get(location.hash)
 filters=state?.filters||{};shown=state?.shown||16;previous=location.hash;depth++
 draw()
 if(state?.courses&&$('#courseText')){
  ;['courseText','module','level'].forEach((k,j)=>$('#'+k).value=state.courses[j])
  filterCourses();fullSearch()
 }
 if(state&&!$('#reader'))scrollTo(0,state.y)
}
function save(k,b){
 const had=me.marks.includes(k)
 me.marks=had?me.marks.filter(i=>i!==k):[k,...me.marks]
 persist();toast(had?'已取消收藏':'已收藏')
 if(route==='mine')draw(false)
 else if(route==='item')b.innerHTML=icon('save',!had)+(had?'收藏':'已收藏')
 else if(index.has(k))b.outerHTML=markButton(index.get(k))
}
document.addEventListener('click',async e=>{
 let b=e.target.closest('[data-action]')
 if(!b)return
 let k=b.dataset.value
 switch(b.dataset.action){
 case 'back': if(depth>0)history.back();else location.hash='home';break
 case 'search':location.hash='search';$('#query')?.focus();break
 case 'theme':me.theme=document.documentElement.classList.contains('dark')?'light':'dark';persist();theme();break
 case 'refresh':toast('正在读取已发布快照…');await refresh(true);break
 case 'save':save(k,b);break
 case 'more':shown+=24;results();break
 case 'reset':filters={};shown=16;draw(false);break
 case 'answer':{
  const x=current(),ok=k==='yes'
  answer(id,ok);$('#answers').innerHTML=''
  $('#feedback').innerHTML='<div class="inset"><strong>'+(ok?'回答正确':'再想一想')+'</strong><p>'+esc(x.ok)+'。'+esc(x.why)+'</p><small>下次复习 '+me.quiz[id].due+'</small></div>'+(ok?actionLink('mine/review','查看复习计划'):btn('reset','重新练习'))
  break
 }
 case 'copy':try{await navigator.clipboard.writeText($('#promptBox').value);toast('已复制提问')}catch{$('#promptBox').select();toast('已选中，请手动复制')}break
 case 'attach':if($('#attach').value){me.links[id]=unique([...(me.links[id]||[]),$('#attach').value]);persist();draw(false)}break
 case 'detach':me.links[id]=me.links[id].filter(v=>v!==k);persist();draw(false);break
 case 'journals':case 'alljournals':{
  let selected=Array.from(main.querySelectorAll('input:checked'),x=>x.value)
  if(b.dataset.action==='journals'&&!selected.length)return toast('至少选择一个期刊')
  me.journals=b.dataset.action==='alljournals'?null:selected;persist();location.hash='paper/1';break
 }
 case 'plan':{
  let arr=Array.from(main.querySelectorAll('#plan input'),x=>x.valueAsNumber)
  if(!arr.every(v=>Number.isInteger(v)&&v>=1&&v<=240))return toast('请输入 1 到 240 的整数')
  delete me.bookmarks.lbudget;me.plan=arr;me.minutes=arr[0]+arr[1]+arr[2];persist();toast('计划已保存');break
 }
 case 'original':case 'previmport':{
  const backup=db&&await read(b.dataset.action==='original'?'beforeUpgrade':'previousImport')
  if(backup)downloadBackup(backup);else toast('暂无此备份')
  break
 }
 case 'export':me.bookmarks.llastExport=cnDay();persist();downloadBackup();break
 case 'import':$('#backup').click();break
 case 'clear':replaceUser();break
 }
})
main.addEventListener('input',async e=>{
 let t=e.target
 if(t.id==='note'){
  if(t.value.trim())me.notes[id]=t.value;else delete me.notes[id]
  try{await write('profile',me);if($('#noteState'))$('#noteState').textContent='已保存到本机'}catch{toast('未能保存，请导出备份')}
 }else if(t.id==='query'||t.hasAttribute('data-filter')){
  filters[t.id]=t.value;shown=16;if($('#terms'))terms();else results()
 }else if(t.closest('#labForm'))calc()
})
main.addEventListener('change',e=>{
 let t=e.target
 if(t.id==='promptMode')$('#promptBox').value=promptText(current(),t.selectedIndex)
 if(t.id==='backup'&&t.files.length){replaceUser(t.files[0]);t.value=''}
})
async function start(){
 $('#reasons').innerHTML=opts(reasonList)
 await restore()
 if(checkFeed(window.snapshot))data=window.snapshot
 if(location.protocol==='file:'&&!data.items.length){
   try{
    const text=document.querySelector('#fallback')?.textContent
    if(text&&checkFeed(JSON.parse(text)))data=JSON.parse(text)
   }catch{}
 }
 reindex();previous=location.hash;history.scrollRestoration='manual'
 window.addEventListener('hashchange',navigate)
 window.addEventListener('offline',notice)
 window.addEventListener('online',()=>refresh())
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&(!data.checked_at||Date.now()-Date.parse(data.checked_at)>3600000))refresh()})
 const cached=!!data.items.length
 if(!cached){
  const loading=setTimeout(()=>{if(!data.items.length)draw()},1800)
  await refresh()
  clearTimeout(loading)
  if(!nav.innerHTML)draw()
 }else draw()
 if(!window.snapshot&&location.protocol!=='file:'&&'serviceWorker' in navigator){
  const controlled=navigator.serviceWorker.controller
  if(controlled)navigator.serviceWorker.addEventListener('controllerchange',()=>{$('#update').hidden=false})
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(reg=>{if(controlled)reg.update().catch(()=>{})}).catch(()=>toast('未能启用离线缓存，请检查网络'))
 }
 if(cached)refresh()
 refreshDownloads()
}
start()
