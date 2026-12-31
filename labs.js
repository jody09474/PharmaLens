const fmt=n=>Number(n.toPrecision(14)).toLocaleString('zh-CN',{maximumFractionDigits:2})
const percent=n=>fmt(n*100)+'%'
const chart=(content,label)=>'<svg class="chart" viewBox="0 0 340 190" role="img" aria-label="'+label+'">'+content+'</svg>'
function series(lines,labels,ymax=1){
 let colors=['#13a296','#4c84ed','#ed8d41']
 return chart(lines.map((vs,j)=>'<polyline stroke="'+colors[j]+'" stroke-width="2.6" fill="none" points="'+vs.map((v,i)=>[12+i*314/(vs.length-1),166-148*v/ymax].join(',')).join(' ')+'"/>').join('')+'<path stroke="currentColor" d="M12 12V166H330" opacity=".4"/>',labels.join('，'))+
 '<div class="chips">'+labels.map((x,i)=>'<span><i style="background:'+colors[i]+'"></i>'+x+'</span>').join('')+'</div>'
}
function plane(points){
 let w=Math.max(1,...points.map(p=>Math.abs(p[0]))),h=Math.max(1,...points.map(p=>Math.abs(p[1])))
 return chart('<path d="M8 95H332 M170 8V183" stroke="currentColor" opacity=".4"/><text x="180" y="15">Δ成本 ＋</text><text x="262" y="112">Δ效果 ＋</text><text x="12" y="24">劣势</text><text x="287" y="177">优势</text>'+points.map(([x,y])=>'<circle cx="'+(170+x*135/w)+'" cy="'+(95-y*73/h)+'" fill="#13b2a4" opacity="'+(points.length>1?.45:1)+'" r="'+(points.length>1?2:6)+'"/>').join(''),'成本效果平面')+'<small>横轴 ±'+fmt(w)+' QALY，纵轴 ±'+fmt(h)+' 元</small>'
}
const labs=[
 ['ICER 与成本效果平面',16,'原方案成本（元）|新方案成本（元）|原方案 QALY|新方案 QALY|支付意愿（元/QALY）',[20000,35000,3.5,4.2,30000],(a,b,c,d,w)=>{
 let {m,q,ratio,nmb,note}=Econ.compare(a,b,c,d,w)
 return (ratio===null?'成本差 '+fmt(m)+' 元':'ICER = '+fmt(m)+' ÷ '+Number(q.toPrecision(10))+' ≈ '+fmt(ratio)+' 元/QALY')+'<p>'+note+'</p>增量净货币收益 '+fmt(nmb)+' 元<p>INMB＝阈值 × ΔQALY − Δ成本。按该阈值，'+(nmb>0?'倾向新方案':nmb<0?'倾向原方案':'两者相当')+'。</p>'+plane([[q,m]])
 },'使用相同时间范围和成本口径。阈值仅供练习。'],
 ['QALY 与贴现',14,'阶段一效用|阶段一时长（年）|阶段二效用|阶段二时长（年）|未来费用（元）|贴现率（%）|费用发生时点（年）',[.8,.5,.6,2,1210,10,2],(a,b,c,d,x,r,t)=>fmt(Econ.qaly([[a,b],[c,d]]))+' QALY（未贴现）<p>逐段相乘后相加。另算未来费用的现值 '+fmt(Econ.pv(x,r/100,t))+' 元。</p>','各阶段效用恒定，单笔费用在指定时点支付。'],
 ['决策树',19,'成功概率|成功总费（元）|失败总费（元）',[.8,1000,4000],(p,a,b)=>'期望成本 '+fmt(Econ.tree(p,a,b))+' 元<p>├ 成功 '+percent(p)+' × '+a+' 元<br>└ 失败 '+percent(1-p)+' × '+b+' 元</p>','单次决策，两种终点互斥。'],
 ['Markov 状态转移',20,'稳定到稳定|稳定到进展|稳定到死亡|进展到稳定|进展到进展|进展到死亡|周期数（1–100）',[.7,.2,.1,0,.6,.4,10],(a,b,c,d,e,f,n)=>{
 let s=Econ.markov([[a,b,c],[d,e,f],[0,0,1]],n)
 return '第 '+n+' 周期末'+series([0,1,2].map(i=>s.map(v=>v[i])),['稳定','进展','死亡'].map((l,i)=>l+' '+percent(s[n][i])))
 },'初始全部稳定。每组三个概率和应为 1，死亡转移固定为 [0,0,1]，各周期规则不变。'],
 ['分区生存',21,'总生存 OS|无进展生存 PFS',[.7,.4],(a,b)=>Econ.partition(a,b).map((v,i)=>['无进展','进展存活','死亡'][i]+' '+percent(v)+'<progress max="1" value="'+v+'"></progress>').join(''),'仅看单个时点，不能推断完整生存曲线。'],
 ['单因素龙卷风图',24,'增量成本（元）|增量 QALY|阈值（元/QALY）|上下浮动（%）',[15000,.7,30000,20],(c,e,w,r)=>{
 const t=Econ.tornado(c,e,w,r/100),m=Math.max(1,...t.map(x=>Math.abs(x[1])))
 return '相对基线的净收益变化（元）'+t.map(([k,x,y])=>'<p>'+k+'　±'+fmt(Math.abs(x))+'</p><div class="bar" style="width:'+Math.abs(x)*100/m+'%"></div>').join('')+'<small>左侧为减少，右侧为增加，中心为零。</small>'
 },'逐一上下浮动，其余参数固定，不考虑参数相关性。'],
 ['PSA 与可接受曲线',24,'平均增量成本（元）|平均增量 QALY|成本标准差|效果标准差|阈值（元/QALY）|随机种子',[15000,.7,8000,.4,30000,42],(...v)=>{
 let a=Econ.psa(...v)
 return '净收益为正 '+percent(a.prob)+plane(a.samples)+'<h3>成本效果可接受曲线</h3>'+series([a.curve],['阈值从 0 到 '+fmt(Math.max(v[4]*2,60000))+' 元/QALY，纵轴 0 至 1'])
 },'1000 次独立正态增量抽样，实际研究需论证分布和相关性。'],
 ['预算影响',18,'符合条件人数|转用比例|原方案年费用（元）|新方案年费用（元）',[1000,.2,200,1000],(...v)=>'年度增支 '+fmt(Econ.budget(...v))+' 元','固定人群，忽略退出、扩容及其他费用变化。'],
 ['微观模拟',22,'初始人数（至多 10000）|每周期死亡概率|周期数（至多 100）|随机种子',[500,.1,10,37],(...v)=>{let a=Econ.micro(...v);return '期末存活 '+a.at(-1)+' 人'+series([a],['逐周期存活人数'],v[0])},'对每个存活者逐期抽样，风险恒定，忽略异质性。'],
 ['离散事件模拟 DES',22,'人数（2–1000）|平均到达间隔（分）|服务时长（分）|随机种子',[50,7,6,11],(...v)=>{if(v[0]<2)throw Error('至少两人');let a=Econ.des(...v);return '人均等待 '+fmt(a.reduce((s,x)=>s+x,0)/v[0])+' 分钟'+series([a],['按到达顺序显示等待时间，峰值 '+fmt(Math.max(...a))+' 分钟'],Math.max(1,...a))},'单服务台，先到先服务，指数到达间隔，服务时长固定。']
]

// 支持负值的坐标轴。图中每条线按等距时间或指定横轴刻度绘制。
function plot(lines,legend,axis,step=false){
 const vals=lines.flat(),min=Math.min(0,...vals),max=Math.max(0,...vals),span=max-min||1
 const y=v=>152-125*(v-min)/span
 const seg=(list,i)=>'<path fill="none" stroke="'+['#138d82','#5989e3'][i]+'" stroke-width="2.8" d="'+list.map((v,j)=>{
   const x=32+282*j/(list.length-1)
   return j===0?'M32 '+y(v):step?'H'+x+'V'+y(v):'L'+x+' '+y(v)
 }).join(' ')+'"/>'
 return chart('<path d="M32 22V152M32 '+y(0)+'H316" stroke="currentColor" opacity=".5"/>'+lines.map(seg).join('')+'<text x="12" y="16">'+fmt(max)+'</text><text x="12" y="172">'+fmt(min)+'</text>',axis)+'<div class="meta">'+legend.map((s,i)=>'<span class="tag '+(i?'sky':'')+'">'+s+'</span>').join('')+'</div><p class="muted">'+axis+'</p>'
}
const steps=(formula,meaning)=>'<div class="inset">'+formula+'</div><p>'+meaning+'</p>'
const steps31=f=>Array.from({length:31},(_,i)=>f(i/30))
labs.push(
 ['供给与需求',5,'需求截距 a|需求斜率绝对值 b|供给截距 c|供给斜率 d|观察价格（元）',[120,2,20,2,20],(a,b,c,d,p)=>{
  const r=Bench.market(a,b,c,d,p),top=Math.max(a/b,p)
  return '均衡价 '+fmt(r.price)+' 元 · 均衡量 '+fmt(r.qty)+' 盒'+plot([steps31(x=>Math.max(0,a-b*x*top)),steps31(x=>c+d*x*top)],['需求量','供给量'],'横轴价格 0–'+fmt(top)+' 元，纵轴数量（盒）')+steps('a − bP = c + dP，P = ('+a+' − '+c+') ÷ ('+b+' + '+d+')','当前价需求 '+fmt(r.demand)+' 盒，供给 '+fmt(r.supply)+' 盒，差额 '+fmt(r.demand-r.supply)+' 盒。正值表示短缺。')
 },'线性市场，需求最低为零。未包括保险报销、库存和管制。'],
 ['价格弧弹性',7,'初始价格|初始需求量|新价格|新需求量',[10,100,12,80],(p,q,r,s)=>{
  const e=Bench.arc(p,q,r,s)
  return '弧弹性 '+fmt(e)+plot([[q,s]],['需求量'],'两个观测点按先后排列')+steps('数量变化率 '+percent(2*(s-q)/(q+s))+' ÷ 价格变化率 '+percent(2*(r-p)/(p+r)),Math.abs(e)>1?'数量相对变化的幅度更大。':'数量相对变化的幅度不超过价格。')
 },'中点法，其他影响因素不变。两次观察不能独自证明因果关系。'],
 ['Kaplan–Meier 生存曲线',12,'初始人数|第 1 年事件人数|两次之间删失人数|第 2 年事件人数',[10,2,1,1],(n,d,c,e)=>{
  let v=Bench.km(n,d,c,e)
  return '两年生存率 '+percent(v[2])+plot([v],['S(t)'],'横轴 0–2 年，纵轴生存概率',true)+steps('(1 − '+d+'/'+n+') × (1 − '+e+'/'+(n-d-c)+')','第 1 年末生存率 '+percent(v[1])+'。删失只缩小下一风险集，不让曲线下降。')
 },'两个事件时点，删失发生在中间。假定独立删失，无竞争事件。'],
 ['Logistic 回归',11,'截距 α|回归系数 β|自变量 x',[-2,.6,3],(a,b,x)=>{
  if(Math.abs(b)>50)throw Error('本演示限制斜率绝对值不超过 50')
  const current=Bench.logistic(a,b,x),next=Bench.logistic(a,b,x+1)
  return '预测概率 '+percent(current)+'<p>将 x 增加 1 后为 '+percent(next)+'，概率差 '+fmt(100*(next-current))+' 个百分点。'+(current>1e-10?'预测风险比 '+Number((next/current).toPrecision(5))+'。':'当前概率太小，省略比值。')+'</p>'+plot([steps31(z=>Bench.logistic(a,b,x-5+10*z))],['预测概率'],'横轴从 x−5 至 x+5，中点为当前值')+steps('η = α + βx = '+fmt(a+b*x)+'，p = 1/(1+e⁻η)','每增加一个单位，优势乘以 '+Number(Math.exp(b).toPrecision(4))+'。这是优势比，不能直接解释为风险比。')
 },'二分类结局，给定系数演示模型预测，不对样本拟合。'],
 ['倾向评分匹配',27,'治疗个体评分|对照 A|对照 B|对照 C|评分尺度卡钳',[.45,.3,.48,.7,.05],(...v)=>{
  const r=Bench.match(...v)
  return (r.pick<0?'卡钳内无匹配':'选中对照 '+'ABC'[r.pick])+r.dist.map((d,i)=>'<p>对照 '+'ABC'[i]+' · 距离 '+fmt(d)+'</p><progress max="1" value="'+d+'"></progress>').join('')+steps('距离 = |治疗评分 − 对照评分|','仅选择卡钳内最近的对照，并列取第一个。完整研究还要查共同支持、协变量平衡与未测混杂。')
 },'一名治疗者，使用已知倾向评分的绝对差演示，不估计真实治疗效果。'],
 ['双重差分 DID',30,'政策组实施前|政策组实施后|对照组实施前|对照组实施后',[100,80,90,85],(a,b,c,d)=>'差分估计 '+fmt(Bench.did(a,b,c,d))+plot([[a,b],[c,d]],['政策组','对照组'],'横轴从政策前到政策后，纵轴为同一结局')+steps('('+b+' − '+a+') − ('+d+' − '+c+')','按对照趋势外推，政策组未受干预时的预测值为 '+fmt(a+d-c)+'。仅两期数据无法检查干预前趋势。'),'两组两期，假设平行趋势、无提前反应、无溢出和差异性同期冲击。'],
 ['支付意愿阈值',16,'增量成本（元）|增量效果（QALY）|当前阈值（元/QALY）',[15000,.7,30000],(c,e,w)=>{
   const r=Econ.compare(0,c,0,e,w),top=Math.max(w*2,60000)
   return '净货币收益 '+fmt(r.nmb)+' 元'+plot([steps31(x=>top*x*e-c)],['INMB（元）'],'横轴阈值从 0 到 '+fmt(top)+' 元/QALY')+steps(w+' × '+e+' − ('+c+')',e===0?'无效果增量，结论只随成本差变化。':c/e<0?'非负阈值内没有交点。':'临界阈值 '+fmt(c/e)+' 元/QALY。高于此值时倾向'+(e>0?'新方案。':'对照。'))
 },'只比较两种互斥方案，不设官方支付标准。'],
 ['现值与贴现',13,'未来一次支付（元）|年贴现率（%）|距今年数',[1210,10,2],(v,r,t)=>'现值 '+fmt(Econ.pv(v,r/100,t))+' 元'+plot([steps31(z=>Econ.pv(v,r/100,z*t))],['现值'],'横轴距今 0 至 '+t+' 年')+steps(v+' ÷ (1 + '+r+'/100) 的 '+t+' 次方','相同未来金额离当前越远，在正贴现率下其现值的绝对值越低。'),'固定非负年贴现率，期末单笔现金流。'],
 ['绝对风险与 NNT',9,'对照总人数|对照事件人数|新组总人数|新组事件人数',[100,12,100,8],(n,a,m,b)=>{
  const r=Bench.risk(n,a,m,b)
  return '绝对风险降低 '+fmt(r.diff*100)+' 个百分点<p>对照 '+percent(a/n)+'</p><progress max="1" value="'+a/n+'"></progress><p>新组 '+percent(b/m)+'</p><progress max="1" value="'+b/m+'"></progress>'+steps(a+'/'+n+' − '+b+'/'+m+'，风险比 '+(r.ratio===null?'未定义':fmt(r.ratio)),r.count?(r.diff>0?'平均额外获益一人所需治疗人数 NNT':'平均额外伤害一人所需暴露人数 NNH')+' ≈ '+r.count+' 人（取整）。':'无绝对差，不存在有限倒数。')
 },'两组随访期相同且完整，事件为坏结局。仅示点估计。']
)
const benchSteps=[
 '先算新方案减原方案，平面横轴为效果差、纵轴为成本差。净收益为正支持新方案，落点与阈值应一起解释。',
 '分段效用乘年数后相加，另将未来费用除以 (1＋年率) 的时间次方。健康结果没有在这里贴现。',
 '每个终点费用乘到达该终点的概率，再相加。提高失败概率会把期望值拉向失败分支费用。',
 '从全体稳定开始。每个周期把各行占比乘以转移概率，按列加总得到下一轮占比，三者应合计为一。',
 '进展存活等于总生存减无进展生存。死亡等于一减总生存。三个占比之和应为一。',
 '分别把一个参数调至低值与高值，重算净收益。条越宽表示给定范围内对结果的影响越大。',
 '每次抽取成本与效果差，逐个阈值重算净收益，统计严格为正的频率。胜出概率不能代替预期净收益。',
 '人数乘转用比例得到转用人数，再乘年费差。负数表示模型范围内节约。',
 '每名存活者每期抽取一个均匀随机数，低于死亡概率则退出。更换种子观察一阶随机性。',
 '服务开始取到达和上位离开时刻的较大者。开始减到达即等待，等待越长说明服务能力相对越紧。'
]
function cascade(names,v){
 const rows=StudyStats.funnel(...v)
 return rows.map(({n,ratio,conditional,loss},i)=>'<p>'+names[i]+'　'+n+' · 占起点 '+percent(ratio)+'</p><progress max="1" value="'+ratio+'"></progress>'+(i?'<small>比上层少 '+loss+' · 条件比例 '+(conditional===null?'分母为零，未定义':percent(conditional))+'</small>':'')).join('')
}
labs.push(
 ['试验招募与随访',3,'初筛人数|符合资格|实际入组|完成观察',[500,300,240,180],(...v)=>cascade(['初筛','合格','入组','完成'],v)+steps('逐层保留比例＝本层人数除以上层人数。最终覆盖率＝完成人数除以初筛人数。','请区分未入组与入组后未完成。即使各层保留比例相近，也应比较退出者的基线风险。'),'同一队列固定截止日，排除仍在等待结局者。只用于评估留存，不估计疗效。'],
 ['健康保险与风险分担',8,'同质参保人数|年度事件概率|每次损失（元）|赔付比例|共同风险相关系数',[100,.1,10000,.8,0],(...v)=>{
  const r=StudyStats.pool(...v)
  return '每人期望损失 '+fmt(r.cost)+' 元 · 期望赔付 '+fmt(r.mean)+' 元<p>单份赔付标准差 '+fmt(r.individual)+' 元<br>人均赔付标准差 '+fmt(r.sd)+' 元</p>'+plot([steps31(z=>r.dev(1+z*(v[0]-1)))],['人均赔付标准差（元）'],'横轴人数从 1 至 '+v[0]+'，按理论公式连续插值')+steps('单份标准差＝损失 × 赔付比例 × √[p(1−p)]。人均标准差再乘 √[ρ＋(1−ρ)/人数]。','共同冲击越强，扩池越难降低人均波动。期望赔付不含管理费或安全附加。')
 },'每人每年最多一次固定损失，事件概率相同，两两相关相同且非负。'],
 ['风险差与置信区间',10,'对照组人数|对照事件数|新组人数|新组事件数',[1000,200,1000,150],(...v)=>{
   const r=StudyStats.riskCI(...v),scale=Math.max(Math.abs(r.low),Math.abs(r.high))*1.2
   const pos=v=>170+140*v/scale
   return '风险差 '+fmt(100*r.rd)+' 个百分点<p>95% 置信区间 ['+fmt(100*r.low)+', '+fmt(100*r.high)+'] 个百分点</p>'+
   chart('<path d="M170 28V146" stroke="currentColor" stroke-dasharray="4 4"/><path d="M'+pos(r.low)+' 89H'+pos(r.high)+'" stroke="#13b2a4" stroke-width="4"/><circle cx="'+pos(r.rd)+'" cy="89" r="7" fill="currentColor"/><text x="165" y="164">0</text><text x="10" y="30">新组较低</text><text x="270" y="30">新组较高</text>','风险差区间与无差异线')+
   steps(percent(r.y)+' − '+percent(r.x)+'，标准误 '+fmt(r.se*100)+' 个百分点。区间为差值 ± 1.96 × 标准误。',r.low<=0&&r.high>=0?'区间包含零，不能据此宣布等效。':'区间不含零，还须核对临床意义和偏倚。')
 },'独立两组、固定随访且无失访，使用大样本 Wald 近似。图的虚线为零，点为新组减对照。'],
 ['从挂网到实际配备',0,'符合条件的医院|平台可下单|有采购记录|有到货记录',[120,100,60,48],(...v)=>cascade(['机构总体','可下单','已采购','已到货'],v)+steps('累计覆盖＝各层医院数 ÷ 符合条件的医院数。到货转化率＝已到货医院数 ÷ 已采购医院数。','转化率只适用于这个渠道和观察窗。到货不说明患者一定得到处方或完成报销。'),'同一省份、品规和时间窗，追踪同一组医院的同一平台订单，不含院外或其他渠道。']
)
