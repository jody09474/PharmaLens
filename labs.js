const fmt=n=>n.toLocaleString('zh-CN',{maximumFractionDigits:2})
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
