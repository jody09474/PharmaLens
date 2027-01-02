// 规则只给出阅读路线。没有命中的稿件仍显示标题和原始链接，绝不合成新闻。
const frames=[
 [/罕见病|儿童|儿科|rare disease|pediatric|paediatric|children|fabry|gaucher/i,'罕见病与儿童证据','unit2_5','l27','核对年龄、既往治疗、入组条件和随访。区分研究登记、疗效结果和支付决定。','纳入标准是否排除真实就诊者|转诊与专科随访是否可行|是否需要长期登记资料|小样本不确定性会否改变准入条件','比较罕见病试验与常规医疗人群的纳入标准','如何避免只分析完成随访者带来的偏倚？',1],
 [/价格|挂网|集采|采购|谈判|医保准入|目录|reimbursement|drug pric/i,'价格与可及性','l0','unit9_6','将发文、执行、挂网、配备和支付分别放入时间轴，逐项找依据。','实际自付是否降低|院内配备是否更快|申报与供货成本是否变化|增量支出是否被替代效应抵消','比较同一通用名在不同地区的挂网和配备时间','公开挂网能否证明患者拿到了药？',0],
 [/支付|DRG|DIP|医保基金|health policy|insurance/i,'支付激励','unit4_10','l30','确定支付方、结算单位、政策落地日、同期改革与可比对照。','就医负担是否转移|是否改变收治结构|用药组合是否改变|费用与质量能否同步改善','用公开统计检验支付调整前后费用和服务量趋势','若实施前趋势不同，应怎样调整研究设计？',2],
 [/Markov|economic evaluation|cost.effect|QALY|经济评价|成本效|HTA/i,'经济评价','unit5_12','unit5_17','按视角、人群、对照、模型时限、成本与效用来源、敏感性分析逐列提取。','获益和不适如何权衡|路径和资源用量是否适用|价格变化是否影响结论|年度预算是否能承受','用公开参数分析不良事件效用损失对净收益的影响','选用不同对照时，增量效果的方向会怎样变化？',2],
 [/EPAR|EMA |欧洲审评/i,'欧洲审评与上市许可','l3','l31','区分机构新闻、委员会意见、欧盟委员会决定和成员国的定价报销。核对正式文件日期与适应症。','当地是否能取得药品|处方及监测条件是否满足|还需哪些上市后证据|是否进入本地报销范围','比较同类药品欧洲审评意见与授权决定的时间差','为什么一条积极审评意见不能作为正式上市日期？',0],
 [/trial|clinical|试验|批准|approval|癌|cancer|oncology|myeloma|靶点/i,'试验与审批','unit2_5','unit7_8','先分清登记、研究结果、原始批准和补充申请，然后核对终点与比较对象。','绝对获益能否外推|是否需要配套设施|确证或随访成本多大|长期疗效不确定性有多大','比较同类治疗的随访长度与模型外推时限','短期终点能否支持长期生存获益假设？',3],
 [/cohort|real.world|observational|因果|真实世界|target trial/i,'观察数据与因果','l9','unit8_15','写出纳入日、实际暴露日及随访起点，检查是否用到未来信息。','是否遗漏早期事件|病历可否追溯|外部证据能否比较|人群差异是否影响估计','对照论文的纳入标准评估时间零点错位','什么条件下组间差异可以解释为因果效应？',1],
 [/./,'证据核查','l3','unit10_1','只根据公开信息列出主体、日期、主张与缺失证据。先查原始文件，再找独立来源。','可及性会否变化|服务流程是否调整|资源投入是否改变|是否涉及基金支付','对同主题公开材料做来源、时间和证据完整性审计','哪一条主张还缺乏可以独立核对的证据？',0]
]
function frameFor(x){
 if(x.source==='usapp')return frames[5]
 if(x.source==='ema'||x.source==='epar')return frames[4]
 return frames.find(f=>f[0].test([x.title,...x.tags,x.condition].join(' ')))
}
function dailyStudy(){
 const pool=byIds(unique([...data.today,...data.items.map(x=>x.id)]))
 const choices=['政策','行业','审批','论文'].map((label,i)=>{
   let choices=pool.filter(x=>(i===2?x.source==='usapp':x.kind===label&&(i!==1||x.source!=='usapp'))&&x.date<=cnDay()&&data.sources[x.source]?.enabled)
   return [label,choices[0]]
 }).filter(x=>x[1])
 const x=data.items.find(x=>x.id===id)||choices[0]?.[1]
 const head=title('每日研习',actionLink('sources','采集状态','reload'))+chips([actionLink('find','政策与行业'),actionLink('paper','学术追踪'),actionLink('archive','历史简报')])
 if(!x)return head+empty('当前没有可用材料。联网后请刷新快照。')+summary()
 const [rule,topic,base,adv,how,impact,idea,ask,t]=frameFor(x)
 const s=data.sources[x.source],match=data.items.filter(y=>y.kind==='论文'&&y.id!==x.id&&y.date<=cnDay()&&(x.tags.some(k=>y.tags.includes(k))||topic!=='证据核查'&&rule.test(y.title))).slice(0,3)
 const impactNames=['患者','医院','企业','基金']
 return head+tabsHTML(choices.map(([n,a])=>['daily/'+a.id,n]),'daily/'+x.id)+`<div class="grid"><div class="stack">
 ${panel(`<div class="line">${tag(x.kind)}<small>来源事实 · ${esc(x.date)}${x.source==='usapp'?' 批准':x.source==='epar'?' 订阅发布，非授权日':x.source==='ct'?' 首次公开':' 发布'}</small></div><h2 class="gap">${esc(x.title)}</h2><p>${ext(x.url,'原文 · '+s.name)}　${actionLink('item/'+x.id,'阅读详情')}</p>
 <p class="muted">${esc(!s.enabled?'采集暂停':s.error||(s.success?'最近采集成功':'未采集'))} · 上次成功 ${when(s.success)}。按已发布资料滚动推荐，可能无当日新增。</p>`)}
 ${panel(`<span class="tag sky">规则匹配 · 教学框架</span><h2 class="gap">${topic}</h2><p>${how}</p><p class="muted">匹配依据　${esc(topic==='证据核查'?'通用核查路径':rule.exec([x.title,...x.tags,x.condition].join(' '))?.[0]||s.name)}</p>
 <h3 class="gap">四方影响 · 待验证假设</h3>${paras(impact.split('|').map((v,i)=>[impactNames[i],v+'？']))}
 <div class="inset">今日思考　${ask}</div><h3>候选方向 · 尚待检索</h3><p>${idea}</p>${actionLink(x.kind==='论文'?'research/'+x.id:'research','写研究方案','lab','primary')} ${actionLink('item/t'+t,'查看方法示例')}`)}
 </div><aside class="stack">${panel('<h2>关联学习</h2>'+[base,adv].map((k,i)=>row('item/'+k,index.get(k).title,i?'进阶阅读':'基础阅读')).join('')+dailyMatches(x,[base,adv]))}
 ${panel('<h2>文献线索</h2><small>按标签或主题词关联，不能直接作为支持证据。</small>'+(linked(match.map(y=>y.id))||'<p>没有可靠匹配，请扩大检索。</p>'))}</aside></div>`
}
const fields=[
 ['英文精读','从摘要抄下要分析的一句短句，标出主语、谓语和范围限定词。','将 associated with 翻译为相关，不擅自改写为导致。给出原文位置。'],
 ['研究问题','分别填写人群、干预或暴露、对照、结局和随访起点。','若无法指出对照和时间范围，先收窄题目。'],
 ['决策价值','谁会使用你的结果？什么样的结果会改变当前决策？','把决策对象与患者重要结局分别写出。'],
 ['创新核查','保存数据库、检索时间、完整检索式、最近三篇近似论文和差异。','未完成系统检索前只能写待验证。区分方法、人群、时间和政策场景差异。'],
 ['证据空白','记录已知结论、尚不确定的环节和可能推翻假设的证据。','找不到文章时先换同义词，再看综述引用链。'],
 ['研究设计','写明研究类型、入组条件、时间零点、分配策略和选择偏倚。','画一条时间线，禁止把未来才知道的信息放进基线。'],
 ['数据可得性','记录数据入口、字段、粒度、年份、许可、申请流程、伦理条件和备选。','公开论文不一定开放数据。只保存学习笔记，勿录入患者信息。'],
 ['统计选择','先写目标量与结局类型，再选方法、假设和检查方法。','二分类先区分风险与优势，生存结局查删失，政策分析要有反事实。'],
 ['模型选择','列出时间范围、状态、重复事件、路径记忆和竞争结局。','一次性分支考虑决策树，反复转移考虑状态模型，排队问题考虑离散事件。'],
 ['复现计划','选一张表。记录软件和版本、原文位置、输入与单位、预期值、复算值、偏差及原因。','先用手算做边界验证，再比对未取整值。缺少参数时只能做结构复核。'],
 ['工作量','按周规划申请、清洗、建模和写作，列出一个失败时仍可完成的最小问题。','关键数据未获批前不要把整项研究押在一个数据库上。'],
 ['汇报练习','写六页组会标题，依次回答为什么、研究谁、怎么做、发现什么、可信度、下一步。','每页只承载一个论点。图表标记单位、分母和出处，预备一个反方问题。'],
 ['论文写作','草拟一段方法和一段结果，另写不超过三句的局限。','方法写到可重复，结果同时给效应量和不确定性，讨论中区分数据与推测。']
]
function research(){
 const saved=Object.entries(me.work).sort(([,a],[,b])=>b.date.localeCompare(a.date))
 const header=title('科研训练中心',actionLink('paper/5','选题示范','bulb'))+
 tabsHTML([['research','我的选题'],['papers','英文精读'],['project','公开数据实战'],['project/did','医保政策 DID'],['project/model','建模实战'],['project/replication','论文表格复算'],['program','编程实训'],['research/code','编程与复现'],['paper/1','文献库'],['mine','收藏'],['mine/notes','笔记']],id?'research/'+id:'research')
 if(id==='code')return header+coding()
 const suggested=index.get(id)
 const w=me.work[id]
 if(!Object.hasOwn(me.work,id))return header+`<div class="grid"><div class="stack">${panel(`<h2>新建研究档案</h2><p>从一篇论文或一个政策问题开始。按 13 项任务练习，填写进度只反映记录完整度。</p>
 ${suggested?.kind==='论文'?'<div class="inset">已选择主文献　'+esc(suggested.title)+'</div>':''}
 <label>研究题目<input id="workTitle" maxlength="180" placeholder="例如 罕见病试验的外部对照是否可比"></label>${btn('newWork','建立档案','primary gap','lab')}<p class="muted">只保存在本机。研究空白和创新性均待核实。</p>`)}
 ${panel('<h2>个人科研选题库</h2>'+(saved.map(([key,y])=>row('research/'+key,y.title,y.date+' · 已填写 '+Object.values(y.fields).filter(Boolean).length+'/'+fields.length)).join('')||empty('尚未建立个人选题')))}</div>
 <aside class="stack">${panel('<h2>先练一篇</h2>'+linked(['35017145','43217963','26994063','42816954']))}${panel('<h2>选题可行性示范</h2>'+linked(topics.map(x=>x.id)))}</aside></div>`
 const paper=index.get(w.paper)
 return header+`<div id="workspace" class="narrow">${panel(`<span class="tag">研究假设 · 待验证</span>
 <label class="gap">课题名称<input id="rename" maxlength="180" value="${esc(w.title)}"></label>
 <label>关联主文献<select id="workPaper"><option value="">先不关联</option>${data.items.filter(x=>x.kind==='论文').map(x=>`<option value="${x.id}" ${w.paper===x.id?'selected':''}>${esc(x.title)}</option>`).join('')}</select></label>
 ${paper?row('item/'+paper.id,paper.title,'打开题录、收藏并记笔记')+'<p>'+ext(paper.url,'到 PubMed 核对摘要')+'</p>':w.paper?'历史 PMID '+esc(w.paper):''}
 <p id="saveStatus" class="muted">填写后自动存入本机。请勿输入个人身份或患者信息。</p>
 <progress id="workProgress" value="${Object.values(w.fields).filter(Boolean).length}" max="${fields.length}"></progress>
 ${fields.map(([label,tip,check],j)=>`<details ${!j?'open':''}><summary>${j+1}　${label}</summary><p>${tip}</p><textarea aria-label="${label}" data-work="f${j}" maxlength="12000">${esc(w.fields['f'+j]||'')}</textarea><small>自检　${check}</small></details>`).join('')}
 <div class="actions gap">${btn('downloadWork','导出研读稿','primary')}${btn('removeWork','删除档案')}${actionLink('research','返回选题库')}</div>`)}</div>`
}
function downloadText(name,body){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}))
 a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)
}
function workText(w){
 return ['# '+w.title,'创新性与研究空白均待验证',w.paper?'PMID '+w.paper+' https://pubmed.ncbi.nlm.nih.gov/'+w.paper+'/':'',...fields.map(([name],j)=>'## '+name+'\n'+(w.fields['f'+j]||'尚未填写'))].join('\n\n')
}
function codeExamples(){
 const [a,b,c,d,w]=Array.from(main.querySelectorAll('#replicate input'),t=>t.valueAsNumber)
 if(![a,b,c,d,w].every(x=>Number.isFinite(x)&&Math.abs(x)<1e10)||w<0){$('#repResult').textContent='请填写合理的数字和非负阈值';return}
 const r=Econ.compare(a,b,c,d,w)
 const blocks=[
 ['Python','py',`c0,c1,e0,e1,w = ${[a,b,c,d,w].join(', ')}
dc, de = c1-c0, e1-e0
print("ICER", dc/de if de != 0 else None)
print("INMB", w*de-dc)`],
 ['R','R',`c0 <- ${a}
c1 <- ${b}
e0 <- ${c}
e1 <- ${d}
w <- ${w}
dc <- c1-c0
de <- e1-e0
print(c(ICER=if (de==0) NA_real_ else dc/de, INMB=w*de-dc))`],
 ['Excel','tsv',`C0\tC1\tE0\tE1\tWTP\tICER\tINMB
${a}\t${b}\t${c}\t${d}\t${w}\t=IF(D2=C2,"NA",(B2-A2)/(D2-C2))\t=E2*(D2-C2)-(B2-A2)`]]
 $('#repResult').innerHTML=`<div class="inset">参考结果　ICER ${r.ratio===null?'未定义':fmt(r.ratio)+' 元/QALY'} · INMB ${fmt(r.nmb)} 元</div>${blocks.map(([s,ext,code])=>`<h2>${s}</h2><p>${s==='Excel'?'复制制表符分列的数据到 A1，检查本机公式分隔符。':s==='R'?'在 R 控制台粘贴运行，或用 Rscript 运行下载文件。':'用 Python 3 运行下载文件，无需额外软件包。'}</p><pre id="code${ext}">${esc(code)}</pre>${btn('saveCode','下载 '+s+' 练习','','',ext)}`).join('')}
 <h3 class="gap">核对自己的 INMB（元）</h3><input type="number" id="repAnswer" step="any">${btn('checkCode','核验结果','primary gap')}<p id="repFeedback" data-answer="${r.nmb}"></p>`
}
function coding(){
 return '<div class="narrow">'+panel('<h2>跨软件实操 · 复算增量净收益</h2><p>教学算例。先求两个差值，再计算阈值乘效果差减成本差。将两组效果改成相同，检查各软件如何处理零分母。</p><div class="inputs" id="replicate">'+['原成本（元）','新成本（元）','原 QALY','新 QALY','阈值（元/QALY）'].map((n,i)=>'<label>'+n+'<input type="number" step="any" value="'+[20000,35000,3.5,4.2,30000][i]+'"></label>').join('')+'</div><div id="repResult"></div>')+'</div>'
}

// English and Chinese aliases matching title/registry text only. Never infer research findings.
const dailyConcepts=[
 [/药品召回|recall of|drug recall/i,'1_19','上市后安全','定位召回编号、批号与适用辖区，不把报告日当作事件开始日。'],
 [/directed acyclic graph|有向无环图/i,'8_11','调整路径','先画出暴露、结局和发生在治疗前的共同原因。'],
 [/collider|碰撞偏倚/i,'8_12','样本选择','找出必须同时满足的入样条件和影响这些条件的因素。'],
 [/active comparator|new.user design|活性对照/i,'8_14','治疗起点','核对两臂的洗脱期、处方日和结局观察起点。'],
 [/person.years?|incidence rate|人年|发病密度/i,'6_20','在险时间','区分以人数和人时为分母的指标。'],
 [/age.standard|age.adjusted|年龄标化/i,'6_21','人口构成','追溯各组是否共用同一标准人口。'],
 [/cross.sectional|横断面/i,'6_22','抽样框','谁不可能进入这次调查？'],
 [/risk of bias|偏倚风险/i,'10_8','证据边界','针对一个具体结局和时点评估缺失机制。'],
 [/logistic regression|odds ratios?|逻辑回归|优势比/i,'6_18','二分类结局','核对正事件的编码，再找基线风险，比较优势与概率。'],
 [/two.part model|health ?care (costs?|expenditures?)|medical (costs?|expenditures?)|两部模型|医疗费用|医疗支出/i,'6_19','费用模型','分别寻找零费用、人均费用和观察窗的定义。不能根据题名推定具体模型。'],
 [/ANCOVA|analysis of covariance|multiple linear regression|协方差分析|多元线性回归/i,'6_17','基线调整','识别组别与测量时点，检查是否用了干预后的变量。'],
 [/pearson.{0,5}correlation|simple linear regression|皮尔逊相关|一元线性回归/i,'6_16','相关与预测','核对分析单位、离群点与关联的方向。'],
 [/首发价|launch pric/i,'9_5','首发价格','核查试行日期、自评分档与首发价格的口径。'],
 [/续约|协议期|支付标准有效期/i,'9_4','协议衔接','核对正式目录及过渡期，区分调出和转常规管理。'],
 [/extended dominance|扩展支配/i,'5_18','增量排序','检查是否剔除被支配方案并重算相邻增量。'],
 [/cost.effectiveness frontier|成本效果前沿/i,'5_19','效率前沿','核对阈值改变时最优方案如何切换。'],
 [/cost.minimi[sz]ation|成本最小化/i,'5_20','等效证据','回到原研究，查临床终点、预设界值与置信区间。'],
 [/tunnel state|隧道状态/i,'7_15','病史记忆','检查是按入组时间还是进入状态后的时长查风险。'],
 [/record linkage|data linkage|数据联结/i,'8_5','联结质量','分别寻找错联与漏联的评估证据。'],
 [/phenotyp(e|ing)|表型验证/i,'8_8','事件验证','核对参照标准、验证抽样和识别误差。'],
 [/目录调整|形式审查|药品申报/i,'9_2','申报资格','先辨别在哪个评审阶段，再看统计单位。'],
 [/药品目录|医保目录|限定支付|NRDL/i,'9_1','限定支付','核实适用目录版本、险种和限定证据。'],
 [/医保谈判|参照药|budget impact|预算影响/i,'9_3','准入评价','辨别临床比较与实际替代人群的差异。'],
 [/EQ[- ]?5D/i,'5_13','效用值来源','检查版本和价值集，辨认量表分数与效用。'],
 [/标准赌局|时间权衡|time trade.off|standard gamble/i,'5_14','偏好测量','核实受访者和无差异点。'],
 [/competing (risk|event)|竞争风险/i,'7_12','竞争转移','查明首次事件的定义和在险人群。'],
 [/电子病历|electronic health record/i,'8_2','数据粒度','检查一行代表的是一次就诊还是一个事件。'],
 [/医保结算|claims data/i,'8_3','结算记录','查找冲销和重结，区分金额字段。'],
 [/registry|registries|登记研究/i,'8_4','登记队列','核实覆盖地域、随访方式和失访记录。'],
 [/biosimilar|生物类似药/i,'1_12','生物类似药','检查参照产品与比较证据的层次。'],
 [/generic drug|bioequivalence|仿制药|生物等效/i,'1_11','仿制药与等效性','核实审评语境和药品规格。'],
 [/dose|dosing|剂量|规格/i,'1_13','剂量和规格','先核对给药途径及计量单位。'],
 [/surrogate|biomarker|替代终点|标志物/i,'1_8','终点','区分替代指标与临床获益。'],
 [/adverse event|adverse reaction|不良事件|不良反应/i,'1_19','用药安全','判断是否已有因果归因。'],
 [/patient.reported|患者报告/i,'1_4','患者报告','追溯量表、时间窗与报告者。'],
 [/trial|randomi[sz]ed|临床试验/i,'1_28','试验设计','对比注册与结果披露的时间。'],
 [/willingness.to.pay|incremental cost|ICER|增量成本/i,'5_17','增量分析','核对比较方向和阈值来源。'],
 [/quality.adjusted|QALY|质量调整生命年/i,'5_12','效用与时间','检查效用权重和时间单位。'],
 [/cost.of.illness|resource use|资源消耗|疾病负担/i,'5_5','资源消耗','区分使用量、单价和费用。'],
 [/productivity|absenteeism|生产力损失/i,'5_9','生产力损失','核对视角，排查重复计量。'],
 [/price|pricing|价格|定价|挂网/i,'3_9','价格变化','分别写清标价、支付价和患者自付。'],
 [/sensitivity analysis|敏感性分析/i,'5_33','不确定性','逐项核实参数范围与决策翻转点。'],
 [/decision.tree|决策树/i,'7_4','路径概率','回算分支期望成本。'],
 [/Markov|state.transition|马尔可夫/i,'7_8','状态转移','检查周期、状态定义和矩阵行和。'],
 [/real.world|cohort|registry|真实世界|队列/i,'8_1','数据来源','评估覆盖范围和记录缺失。'],
 [/causal|confound|因果|混杂/i,'8_9','因果解释','区分混杂和治疗后的中介。'],
 [/target trial|目标试验/i,'8_15','目标试验','核对纳入、分组与随访起点。'],
 [/systematic review|meta.analysis|系统评价|荟萃分析/i,'10_5','文献筛选','从纳排标准反查研究是否重复。']
]
function dailyLessons(x,existing){
 const raw=[x.title,x.condition].filter(Boolean).join(' ')
 return dailyConcepts.flatMap(([pattern,num,label,task])=>{
  const hit=pattern.exec(raw),item=monographs['unit'+num]
  if(!hit||!item||existing.includes(item.id))return []
  return [{id:item.id,hit:hit[0],label,task}]
 }).slice(0,3)
}
function dailyMatches(x,existing){
 const matched=dailyLessons(x,existing)
 if(!matched.length)return ''
 return '<h3 class="gap">按原题名或登记病种匹配</h3><small>以下是学习建议，不能据此判断研究结果。</small>'+matched.map(({id,hit,label,task})=>row('item/'+id,label+' · '+index.get(id).title,'命中「'+hit+'」　'+task)).join('')
}
