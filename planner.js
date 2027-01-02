// Stable IDs only. Fields: outcome, goal, full lessons in order, practice route.
const progression=[
 ['观察一次就诊','分清主诉、诊断、检查和患者真正关心的结局','1_1 1_2 1_3 1_4 1_5 1_6 1_7 1_8 1_19','lab/18'],
 ['辨认药品与试验证据','从药品身份和规格读到生物等效性、临床试验分期','1_9 1_10 1_11 1_12 1_13 1_28','lab/19'],
 ['追踪药品全生命周期','核对监管依据、持有人责任和试验登记记录','2_1 2_2 2_3 2_4 2_5','lab/25'],
 ['数学与概率','先看分母和数据类型，再用概率描述不确定性','6_1 6_2 6_3 6_4 6_5 6_6','prep/0'],
 ['经济学入门','从机会成本到供给、需求与均衡，区分价格变化和曲线移动','3_4 3_5 3_6 3_7 3_8','lab/10'],
 ['从药价到可及性','比较自价与交叉弹性，区分替代和需求收缩','3_9 3_10','lab/11'],
 ['统计推断','分开估计精度、统计显著性与实际意义','6_7 6_8 6_9 6_10 6_11 6_12 6_13 6_14 6_15','lab/21'],
 ['回归分析','从连续结局到领药概率和医疗支出，选择模型并核查量尺','6_16 6_17 6_18 6_19','lab/55'],
 ['流行病学设计','分清风险、人时、调查分母和标准人口','6_20 6_21 6_22 6_23 6_24 6_25 6_26 6_27','lab/59'],
 ['卫生经济学','从资源配置走向健康和风险分担','4_1 4_2 4_3 4_4 4_5 4_6 4_10','lab/20'],
 ['经济学评价','写出人群、对照、视角和成本发生时间','5_1 5_2 5_3 5_4 5_5 5_6 5_7 5_8 5_9 5_10 5_11','lab/17'],
 ['QALY 与 ICER','把效用与生存合成健康产出，比较增量成本','5_12 5_13 5_14 5_15 5_16 5_17','lab/0'],
 ['比较多种备选方案','识别扩展支配、核对前沿，判断能否只比较成本','5_18 5_19 5_20','lab/50'],
 ['医保准入证据','分辨目录版本、申报资格、支付条件和预算影响','9_1 9_2 9_3','lab/49'],
 ['续约、价格与平台','追踪协议衔接，核对首发价格和省级挂网后的实际配备','9_4 9_5 9_6','lab/53'],
 ['决策树','按时间展开策略和事件，回算各策略的期望值','7_1 7_2 7_3 7_4 7_5','lab/2'],
 ['Markov 模型','列出状态，检查概率与逐周期队列守恒','7_6 7_7 7_8 7_9 7_10 7_11 7_12','lab/47'],
 ['模型中的成本与时间','分清占用和事件，检查半周期校正和病史记忆','7_13 7_14 7_15','lab/51'],
 ['敏感性分析','改变一个假设，辨认决策翻转点','5_33','lab/5'],
 ['真实世界研究','从入组条件、治疗起始和随访时间检查偏倚','8_1 8_2 8_3 8_4 8_5 8_6 8_7 8_8 8_9 8_10 8_11 8_12 8_13 8_14 8_15 8_16 8_17 8_18','lab/36'],
 ['英文论文精读','从题名回到问题，逐项核对方法、结果与证据范围','10_1 10_2 10_3 10_4 10_5 10_6 10_7 10_8 10_9 10_10 10_11 10_12 10_13 10_14','papers'],
 ['独立复算','从公开数据下载开始，重建趋势、解释变动和局限','','project']
]
const milestone=a=>a[2].split(' ').map(k=>monographs['unit'+k]).filter(Boolean)
function learningOrder(){
 return [...new Set([...progression.flatMap(milestone),...editions])]
}
const courseLinks=()=>'<div class="actions gap">'+[['path','入门到研究'],['prep','跨专业预科'],['formula','公式手册'],['experiments','实验室'],['practice','题库与错题'],['study/terms','双语词典'],['offline','离线下载']].map(([k,v])=>actionLink(k,v)).join('')+'</div>'
function pathView(){
 return title('从患者问题到独立复算',actionLink('diagnose','自评与推荐'))+courseLinks()+
 '<p>按顺序学习，也可从熟悉处开始。每节课的前置阅读提供按需补习，点击「这里看不懂」可回到基础知识。进度只统计正式课。</p><div class="stack">'+progression.map((a,i)=>{
 const entries=milestone(a)
 const target=a[3],done=entries.filter(x=>grade(x).mastered).length
 const next=entries.find(x=>!grade(x).mastered)
 const label=target==='project'?'公开卫生支出数据 · 下载与复算':target==='papers'?'对照论文原文精读':target==='prep/0'?'补习分数和比例':'实操 · '+labs[+target.split('/')[1]][0]
 return panel('<small>第 '+(i+1)+' 步'+(entries.length?' · 全题通过 '+done+' / '+entries.length+' 节':'')+'</small><h2>'+a[0]+'</h2><p>'+a[1]+'</p>'+
 (next?row('item/'+next.id,'接着学',next.title,tile('paper')):'')+
 (entries.length?'<details><summary>课程清单与进度（'+entries.length+' 节）</summary>'+entries.map(jump).join('')+'</details>':'')+
 (target==='project'?row('program','用三种工具复算案例','Python · R · Excel')+row('project/model','双方案成本效用复算','C 类，模拟队列'):'')+row(target,label))
 }).join('')+'</div>'
}
const energy=['正常学习','精力充足','比较疲惫','今天只想学一点','考试突击','科研任务优先']
function dayPlan(){
 const choice=me.bookmarks.lday===cnDay()?energy.indexOf(me.bookmarks.lenergy):0
 const gap=me.log.length&&me.log.at(-1)[0]<cnDay(-6)&&me.bookmarks.lday!==cnDay()
 let mins=Math.min(720,Math.max(3,+me.bookmarks.lbudget||me.minutes))
 if(choice===2)mins=Math.ceil(mins/2)
 if(choice===3)mins=Math.min(mins,5)
 if(gap)mins=Math.min(mins,15)
 let times=me.plan.slice(0,3)
 if(choice===4||mins<=10)times=[0,0,mins]
 else if(choice===5)times=[0,Math.ceil(mins*.7),Math.floor(mins*.3)]
 else if(choice===1||me.bookmarks.lbudget||mins!==me.minutes){
  const q=Math.floor(mins*(choice===1?.12:.2))
  times=[q,q,mins-2*q]
 }
 const review=scheduled().length&&(choice!==4)&&(mins<=15||gap)
 const action=choice===4?'限时练习':review?'到期复习':'课程练习'
 return {times,study:times[2],gap,choice,action,url:choice===4?'practice/timed':review?'practice':'item/'+recommend().id}
}
function dailyChoices(){
 const d=dayPlan(),prompt=!me.bookmarks.ldiagnosed
 return '<div class="line mood gap"><label>今天状态<select id="energy">'+opts(energy,energy[d.choice])+'</select></label><small>'+d.times.reduce((a,b)=>a+b,0)+' 分钟'+(d.gap?' · 休息后先从短任务开始':'')+'</small>'+btn('replan','重新规划','link')+(prompt?actionLink('diagnose','可选入门自评'):'')+'</div>'
}
function planTools(){
 return panel('<h2>每天有多少时间？</h2><div class="actions">'+[5,10,15,30,45,60,90].map(n=>btn('budget',n+' 分钟',n===me.minutes?'primary':'','',n)).join('')+'</div><p>10 分钟及以下只安排练习。今天状态仅影响当天，连续一周未学习，首次回归先安排最多 15 分钟。修改下方时段可以自定义总时长。</p>'+dailyChoices()+actionLink('diagnose','学习诊断'))
}
const selfCheck=[
 ['医学基础','能分辨主诉、体征和诊断','item/unit1_1'],['药学基础','能解释药物到达作用部位与产生效应的区别','item/l2'],['数学基础','能把风险变化分为百分点和相对百分比','prep/1'],['经济学基础','能说出下一个最佳选择','item/unit3_4'],['医学统计','能区分 SD 与 SE','item/unit6_3'],['药物经济学','能解释比较方案的选择','item/unit5_1'],['流行病学','能区分相对风险与风险差','item/unit1_7'],['医保政策','了解挂网、报销及支付标准的不同','item/unit9_6'],['英文文献','能从摘要还原研究人群与比较','papers'],['Excel','能定位绝对与相对单元格引用','research/code'],['Python','能从 CSV 读取数值列','project'],['R 语言','会用向量计算增量净收益','research/code'],['科研设计','能对齐入组、分组、随访的起点','item/unit8_15']
]
function diagnoseView(){
 const values=['尚未评估','需要从头学','能跟着做','能独立解释']
 const recommendations=selfCheck.map((r,i)=>[...r,+me.bookmarks['lself'+i]||0]).filter(r=>r[3]===1||r[3]===2).sort((a,b)=>a[3]-b[3])
 return '<div class="narrow">'+title('起点自评',actionLink('home','跳过'))+panel('<p>以下为自我评估，不代替考试。优先安排需要从头学习的项目，再巩固能跟做的内容。同等级按基础到应用排序。</p>'+(recommendations.length?'<h2>你的补习路径</h2>'+recommendations.map(([n,t,k])=>row(k,n,t)).join(''):'')+'<div id="selfCheck" class="inputs">'+selfCheck.map(([n,t],i)=>'<label>'+n+'<small>'+t+'</small><select>'+opts(values,values[+me.bookmarks['lself'+i]||0])+'</select></label>').join('')+'</div>'+btn('scoreSelf','保存并生成路径','primary gap')+actionLink('path','浏览完整路径'))+'</div>'
}
document.addEventListener('change',e=>{
 if(e.target.id==='energy'){me.bookmarks.lday=cnDay();me.bookmarks.lenergy=e.target.value;persist();draw(false)}
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return
 switch(b.dataset.action){
 case 'replan':me.bookmarks.lday=cnDay();me.bookmarks.lenergy=energy[0];persist();draw(false);toast('已按每日预算和当前进度重新安排');break
 case 'budget':{
  const n=+b.dataset.value,q=Math.max(1,Math.floor(n*.2))
  me.minutes=n;me.plan=[q,q,n-2*q,me.plan[3]];me.bookmarks.lbudget=String(n);persist();draw(false);toast('已保存每日预算');break
 }
 case 'scoreSelf':main.querySelectorAll('#selfCheck select').forEach((s,i)=>me.bookmarks['lself'+i]=String(s.selectedIndex))
  me.bookmarks.ldiagnosed=cnDay();persist();draw();toast('已按自评安排补习顺序');break
 }
})

// Short, independently worked prerequisite tutorials. Not included in the 320.
const tutorials=[
 ['分数、比例与分母','看见 18/60，先问 60 是谁。若同一观察期内 60 名符合条件的人里 18 名实际取药，取药比例是 0.30。若 60 是处方张数，同一个人可能出现数次，便不能称作患者比例。','把 18 人除以 12 家医院得到什么？','每院平均 1.5 人，是带单位的强度，不是 150% 的患者。','1_1'],
 ['百分比与百分点','某事件发生率从 8% 降至 6%。作差为 −2 个百分点，以原来 8% 为基准，变化率是 −2÷8＝−25%。基线为零时相对变化无定义。','另一组由 4% 降到 2%，绝对改善相同吗？','同为下降 2 个百分点，相对下降却达到 50%。还需确认时间窗与人群可比。','1_7'],
 ['指数与对数','每年留在原状态的概率若始终为 0.8，两年仍在原状态的概率是 0.8²＝0.64，前提是不能离开后返回。设 0.8ᵗ＝0.5，取对数得到 t＝ln(0.5)/ln(0.8)≈3.11。','整数年末首次低于一半在何时？','第三年末 0.512，第四年末 0.4096。连续时间答案需额外的年内假设。','7_8'],
 ['函数与斜率','门诊教学情景中固定成本 500 元，每多一人增加 20 元。总成本 C(n)＝500＋20n，纵轴截距是 500，斜率为每人 20 元。平均成本还要除以人数。','接待 25 人时，平均成本与多接一人的成本各是多少？','共 1000 元，平均 40 元。若未触及容量限制，多一人只需 20 元。','3_5'],
 ['求和与权重','Σ 表示把指定的各项相加。两病区各有 10、90 人，平均费用为 100、200 元。把人作为单位时，先用各区人数乘均值还原总费用，再除以总人数。','为什么不能直接写 150 元？','等权平均对应随机抽病区。随机抽患者的均值为 (1000＋18000)/100＝190 元。','6_2'],
 ['概率树与条件概率','100 人中 40 人接受筛查，其中 10 人复检。给定已筛查时，复检比例是 10/40。联合比例是 40/100 × 10/40＝10/100。沿路径相乘使用的是条件概率，无需假设独立。','若有未筛查者也来复检，可以说复检总比例为 10% 吗？','不能，必须把未筛查后复检的互斥路径也计入。','6_4'],
 ['期望值','两条互斥且穷尽的路径，概率 0.8 和 0.2，路径总成本 100 和 600 元。期望成本等于 0.8×100＋0.2×600＝200 元。它刻画大量重复情景的平均，不承诺任何个人支付 200 元。','若两条路径都另收检查费 30 元呢？','期望为 230 元。给每条路径加 30 再加权，与最后只加一次等价。','7_3'],
 ['行向量和转移矩阵','设人群顺序为存活、死亡，期初为 [80,20]。死亡吸收，存活者周期死亡概率为 0.1，矩阵两行分别是 [0.9,0.1] 和 [0,1]。目的状态对应列，先乘后加。','下一期两个状态各有多少人？','存活 80×0.9＋20×0＝72，死亡 80×0.1＋20×1＝28。两者和仍为 100。','7_8'],
 ['成本和机会成本','医院有一间空诊室，租金已按年付清。额外开诊虽然不增加租金，却可能挤出原有的康复评估。机会成本要看最好的可行替代用途，不能把所有互相排斥的方案都算上。','若诊室将闲置且没有其他可行用途，机会成本是否也包含医师时间？','诊室的边际机会成本可以很低，医师是另一项资源，仍需单独考察替代用途。','3_4'],
 ['效用、时间和面积','以完全健康一年为 1 QALY。把一年分成两段，前 3 个月效用 0.6，后 9 个月 0.8。若段内恒定，画出两个矩形，用年作横轴，面积和为 0.6×0.25＋0.8×0.75＝0.75 QALY。','为什么简单平均 0.7 会偏低？','高效用持续时间更长，等权计算低估其贡献。若只知道两次访视读数，还须说明如何插值。','5_12'],
 ['数据表和缺失值','只有两条记录的一张表，费用是 0 和空白。0 可能表示确认无支出，空白可能是未收集。先核对字典和原始记录，明确一行是人、处方还是就诊。','直接把空白补零能得到真实人均费用吗？','不能。已观测一条为零，整组均值未知。报告有效例数，并考虑缺失机制与敏感性分析。','6_1'],
 ['混杂与反事实','重症者更可能用新药，也更可能住院。若直接比较新旧药使用者的住院率，观察差异可能来自初始病情。目标是同一类人分别接受两种策略时结果会怎样。','为何不能用治疗后测得的症状改善替代基线病情？','治疗后的改善可能位于因果路径上，控制它会改变目标效应，甚至引入偏倚。优先明确干预之前可测量的因素。','8_15'],
 ['从差商到导数','门诊接诊量为 x 人，模拟总成本 C(x)＝300＋10x＋0.2x² 元。增加 h 人后，成本差除以 h 为 10＋0.4x＋0.2h 元/人。让 h 趋近零，得到曲线在该点的斜率 C′(x)。在 20 人处斜率为 18 元/人，反映很小变化的局部代价。','确实再接一人，要按 18 元结算吗？','代入 h＝1 得 18.2 元。导数假定接诊规模可连续变化。增开诊室引发的成本跳跃更要单独记账。','3_5'],
 ['从梯形到积分','治疗开始和半年后两次测量效用为 0.4、0.8。横轴用年，线性变化时面积为起始矩形 0.4×0.5 加三角形 (0.8−0.4)×0.5÷2，共 0.30 QALY。分割时间，分别算面积再加总，就是理解积分的起点。','若三个月时已经达到 0.8 并维持，半年累计多少？','前一季度面积 0.6×0.25，后一季度 0.8×0.25，合计 0.35 QALY。同样两个端点无法唯一确定曲线。','5_12'],
 ['样本波动和估计精度','在同一门诊独立抽取 25 人，等候时间的样本标准差为 10 分钟。个体差异用标准差描述。若反复等规模独立抽样，各次均值也会波动，其标准差称作标准误，估计为 10÷√25＝2 分钟。','样本增至 100 人且标准差仍为 10，均值的标准误是多少？','10÷√100＝1 分钟。四倍样本才使标准误减半。同一人的百次复诊共享许多特征，不能直接当百名独立患者。','6_7'],
 ['分清规格、剂量与领药量','模拟处方显示每片含 25 mg，每次两片、每日两次，连续七天。先换算一次用量 50 mg，再算每日 100 mg，七日共 700 mg，即 28 片。每盒 20 片且整盒发放时需领两盒。','数据库记录领出 40 片，能否断定七天实际用药 1000 mg？','1000 mg 是领出量。按方案只需 700 mg，另有 12 片可能剩余。实际服用需要独立观测。例子只用于识别单位。','1_9'],
 ['按日历数人时','三人在年初均无目标事件。第一人第 2 个月末首次发生，第二人第 4 个月末失访，第三人观察满 6 个月未发生。首次事件发生后退出风险集，共贡献 2＋4＋6＝12 人月。','这一例对应多少例每百人年？能写成一年内人人发病吗？','12 人月等于 1 人年，密度为每百人年 100 例。发生密度有时间倒数单位，不能直接当作一年概率。失访人的最终状态未知。','6_20'],
 ['Excel 锁定一个分母','在空表 A2、A3 填两科室报销人数 18、12，在 B1 填全院参保人数 100。C2 输入 =A2/$B$1 并向下填充到 C3。列字母与行号前的美元符号固定参照，分子则随行移动。用百分比格式查看 18% 和 12%。','如果拖动后 C3 报除零错误，先检查哪里？','点 C3 看公式栏。若分母变成空白 B2，应改回 $B$1。再确认两个科室是否有重复患者，未经去重不能用相加推断全院覆盖率。','10_6'],
 ['R 向量与行对应','安装 R，在控制台逐行输入 cost <- c(12,20) 和 n <- c(3,1)，再输入 sum(cost*n)/sum(n)。乘法先按位置把元/盒与盒数相乘，sum 汇总。输出 [1] 14，方括号记录行首元素的位置。','把 n 颠倒为 c(1,3)，为何运行成功却得到 18？','(12＋60)÷4＝18。向量位置错配也能得到合理的价格。导入多个文件后须先用药品标识和规格连接，核对每行含义和长度。','6_2'],
 ['Python 读取一列数字','安装 Python 3，在交互窗口依次输入 import csv 和 rows = list(csv.DictReader(["cost,id","12,001","8,002"]))。第一行作列名，其余每行变成按列名读取的记录。再输入 sum(int(row["cost"]) for row in rows)，应得 20。','为什么不能把整张表的每列都转为整数？','编号 001 会失去前导零。金额若含小数也无法直接转为整数。真实文件可在 with open("cost.csv", encoding="utf-8-sig", newline="") as f: 后缩进一层写 rows = list(csv.DictReader(f))，先检查列名和缺失编码。','6_1'],
 ['英文摘要中的比较方向','练习句 Compared with usual care, early review was associated with fewer admissions within 30 days. 先圈定参照 usual care，再找主语 early review、方向 fewer、结局 admissions 和时间窗。associated with 只表述关联。','可否翻译为“早期复查降低了每名患者的住院风险”？','建议写“与常规照护相比，早期复查与三十天内较少的住院次数相关”。次数与至少住院一次的概率不同，且需核对原研究的统计单位及混杂控制。','10_2'],
 ['在纸上画第一张因果图','先写发生顺序。治疗前严重程度 S 影响选药 A，也影响复诊 Y。用 S→A、S→Y 和待研究的 A→Y 表示假设。沿 A←S→Y 走，箭头在中间点都向外，这条路使两端即便没有治疗效应也可能相关。','若 A 和 Y 都影响收到问卷的机会 R，限定收到问卷者会怎样？','A→R←Y 在 R 处箭头相遇。限定 R 可以引入额外关联。画图是把假设交给别人质疑，单靠相关系数无法定箭头。','8_11']
]
// Earlier tutorials only. Old deep links and reader return IDs remain stable.
const prepBefore=[[],[0],[0],[],[0],[0],[4,5],[4,5],[],[4],[],[5],[3],[3,9],[4,5],[0],[0,1],[0],[4],[10],[1],[11]]
function bridgeFor(x){
 const override={unit7_8:7,unit6_1:10,unit6_2:4,unit3_5:3,unit6_21:4,unit6_22:4,unit6_23:16,unit8_12:21,unit8_13:5,unit10_7:1,unit6_18:2}
 const n=tutorials.findIndex(t=>'unit'+t[4]===x.id)
 return override[x.id]??(n>=0?n:[0,0,11,8,8,9,5,7,11,1,10][x.m])
}
function bridgeView(){
 const back=location.hash.split('/')[2],from=monographs[back]
 const lead=from?.keys?actionLink('item/'+from.id,'回到刚才的位置'):actionLink('path','连续路径')
 const b=tutorials[Number(id)],suffix=from?.keys?'/'+back:''
 const pre=b?prepBefore[Number(id)].map(k=>actionLink('prep/'+k+suffix,'先学 · '+tutorials[k][0])).join(''):''
 const more={17:'program/xl',18:'program/r',19:'program/py',20:'papers',21:'lab/56',16:'lab/58',13:'lab/0'}[id]
 return '<div class="narrow">'+title('跨专业预科',lead)+(id&&b?panel('<h2>'+b[0]+'</h2><div class="actions">'+pre+'</div><p>教学示例 · 不作为临床建议</p><p>'+esc(b[1])+'</p><h3>合上示例想一想</h3><p>'+b[2]+'</p><details><summary>核对思路</summary><p>'+b[3]+'</p></details>'+(more?row(more,'动手练习'):'')+lead+linked(['unit'+b[4]])):'')+panel('<p>共 '+tutorials.length+' 节短篇补习，独立于正式课程。先读案例，再自行作答。</p>'+tutorials.map(([n],j)=>row('prep/'+j+(from?.keys?'/'+back:''),(j+1)+'　'+n)).join(''))+'</div>'
}
