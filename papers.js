// Article-specific teaching notes. Each entry links to the full text and records the limits of verification.
const closeReads=[
 {
  pmid:'43210539',pmc:'13887115',doi:'10.1001/jamanetworkopen.2026.49897',date:'2026-12-18',authors:'Sarah Kotb, Amanda Su, Ziping Ye',journal:'JAMA Network Open',
  title:'降价之后，美国社区卫生中心的药品支出、保险回款与服务网点如何变化？',
  en:'The 340B Drug Pricing Program and Loss of Exclusivity for Prescription Drugs at Federally Qualified Health Centers',
  field:'慢性病与基层服务',method:'连续暴露双重差分',region:'美国',dataset:'机构年度报告',design:'回顾性队列',access:'开放获取',code:'未核实',publicData:'原始面板待核实',level:'较高',
  scope:'已核读 PMC 全文、基线表和图 1 至图 3 的图注与文字描述。稳健性结果依据正文，未独立复核补充分析、共享声明或底层数据。原文许可为 CC BY-NC-ND。',
  question:'品牌药失去市场独占后，仿制药进入常使采购支出下降。但如果医疗机构原先可保留折扣采购价与保险支付间的差额，降价还会怎样影响机构收入与服务？',
  idea:'美国 340B 计划允许符合条件的机构折价购入门诊药品。部分支付安排下，保险回款可能高于采购成本。作者利用两种品牌药相继失去独占的时间变化，比较此前对相关药品依赖程度不同的机构，将财务账目和服务能力放在同一设计中考察。',
  population:'2008 至 2013 年持续运营的 1,018 家联邦合格卫生中心，合计 6,108 个机构年。分析单位为机构，未持续运营者不在该主样本，直接外推到退出机构需谨慎。',
  compare:'立普妥和波立维分别在 2011、2012 年失去独占。用事件前依赖程度高低形成暴露梯度，比较每高一个基线标准差所对应的前后变化差异。没有把一组机构当成绝对不受影响的对照。',
  outcome:'年度药品采购成本、保险支付收入、运营网点、医生全职当量与不同保险身份患者占比。总回款只是有关收入的代理指标，并非每个药品的精确毛利。',
  data:'美国卫生资源与服务管理局的 Uniform Data System 按年收集机构数据。研究把 2010 年心脏病患者占比与糖尿病患者占比相加，减去机构间均值再除以标准差。前者代理氯吡格雷需求，后者在缺少高脂血症字段时近似反映他汀需求。两类患者可重叠，相加构造的是指数。',
  why:'两种药的独占变化同时波及众多机构，整体前后差会混入共同冲击。让基线暴露强度与事件后时段交互，可以问依赖越高的机构是否改变越多。识别条件是若无此次冲击，结局趋势本应与基线暴露无关。',
  methodText:'机构固定效应吸收机构间恒定差异，州与年份的组合固定效应吸收各州同年共同冲击。按机构聚类估计标准误，允许同一家中心历年的误差相关。事件研究再分年份查看冲击前后的差异。作者使用 Stata 19。',
  result:'2011 至 2013 年，基线暴露每高一个标准差，年采购成本变化估计为 −63,726 美元，95% 置信区间 −99,096 至 −28,356。年保险回款变化为 −312,105 美元，区间 −555,163 至 −69,047。两项相减，回款扣除采购成本后的变化为 −248,379 美元。该数只涵盖这两项账目。',
  figure:'先看基线表，2010 年采购成本均值为 410 千美元，中位数仅 88 千美元，不能把均值当成典型中心。图 1 的纵轴单位是千美元，2010 年为参照。看事件前系数是否已偏离零，再比较其后两条线及置信带。图 2 分开显示网点和医生，图 3 的纵轴换成了百分点。',
  sensitivity:'作者还比较中位数划分的两组、只考察波立维、改变样本和控制变量、调整多重检验并设置假暴露或假时间。正文报告主要方向大体一致。医生全职当量在冲击前已有相关趋势，因此该项比网点变化更难作因果解释。',
  limits:'机构的专药收入不可直接观测，慢病占比也无法完全代表用药。若测量误差与机构特点相关，估计可向任一方向偏。州内不同机构同时受到的差异化冲击仍可能混杂结果。没有个人纵向记录就无法断言某位未参保者因此失去服务。',
  conclusion:'作者认为这一制度下药品可负担性与基层服务可及性之间可能存在取舍。网点变化为 −0.31 个，未参保者占比变化为 −0.78 个百分点，均按每个基线暴露标准差报告。后一项相对降幅约为 1.9%，不可写成下降 1.9 个百分点。',
  appraisal:'收入、支出与网点都按同一暴露口径比较，增加了三项结果的可比性。较弱的环节是机制归因。采购和总收入共同下降尚不能唯一指向药品差价渠道。可尝试联结药品级实际采购、结算与处方量。',
  redesign:'若研究国内集采，先核实药品零加成、医保支付规则及医院补偿渠道。把政策前目标品种采购额占比固定为暴露，区分执行批次，按月观察采购、门诊量和服务供给。先检验高低暴露医院的政策前趋势，再排查同期支付改革。',
  follow:'在采购价格降幅相近时，具有不同补偿机制的基层机构，服务时间或转诊量是否出现不同趋势？先找能区分制度与实际执行的本地文件，并核查月度服务数据是否可取得。',
  reproduce:'先用正文两项金额复算账面变化，再列 2008 至 2013 年各年度字段对照。还需机构跨年标识、缺失规则及补充模型设定。原始分析面板与代码是否可下载尚未核实，金额复算只验证算术。',
  terms:[['loss of exclusivity','市场独占期结束，不宜一律缩写成专利失效'],['baseline exposure','用于比较机构的事前暴露强度'],['percentage points','两个百分率直接相减得到的百分点']],
  sentence:'Higher baseline exposure was associated with a larger decline in reimbursements.',
  explain:'以暴露作主语，was associated with 保留观察性证据的语气。larger 修饰降幅，含义是回款下降更多，不能译作回款更高。',
  qa:[['老师问，两项区间的端点相减，就能得到净损失区间吗？','不行。两项估计来自同一批机构，其协方差会影响差值方差。可直接以净额为结局重新估计，或在联合推断中保留两项的相关性。'],['少了 0.31 个网点，为什么可以有小数？','这是回归模型估计的平均变化差异。单个机构的实际网点数仍按整数记录。'],['未参保占比下降就代表更多人买了保险吗？','需要个人保险状态变化才能回答。现有比例也会受就诊机构选择、覆盖范围和分母变化影响。']],
  drill:['保险回款降幅是采购成本降幅的多少倍？','312105 ÷ 63726 ≈ 4.90。先比较两个降幅的绝对值，再用带符号的变化计算净额。'],
  talk:['从药品降价会不会削弱服务切入','画出原研独占变化与 340B 回款机制','用基线慢病占比解释连续暴露双重差分','图 1 的两条线与 248,379 美元差额','追问医生前趋势与未参保占比的分母','提出国内机构补偿机制的检验方案'],
  lab:15,lesson:'l30'
 },
 {
  pmid:'42816954',pmc:'13854765',doi:'10.1002/hec.70153',date:'2026-09-30',authors:'Jonas Esser, Mateus Maia, Judith E Bosmans, Johanna Maria van Dongen',journal:'Health Economics',
  title:'观察性成本效果分析中的非参数回归教程',
  en:'Nonparametric Regression for Cost‐Effectiveness Analyses With Observational Data—A Tutorial',
  field:'跨疾病经济评价',method:'贝叶斯加性回归树',region:'模拟场景',dataset:'公开模拟数据',design:'统计方法教程',access:'开放获取',code:'正文提供示例',publicData:'公开模拟数据',level:'进阶',
  scope:'已核读 PMC 全文的研究框架、模型、示例、结果解释与讨论，查阅表 1、图 3 图注、附录 A 和数据声明。已核对作者仓库说明及模拟文件表头与样本行，未运行完整 R 分析。按在线日期归年，卷期为 2027 年 1 月。原文许可为 CC BY-NC-ND 4.0。',
  repo:'https://github.com/Jonas-Esser/nonparametric_CEA',
  question:'治疗由临床选择，患者成本与健康又互相关联。如何同时估计两种方案的平均成本差、健康差，以及不同支付意愿下增量净收益为正的概率？',
  idea:'观察性经济评价常遇到两重困难。年龄等因素同时影响治疗选择与结局，而费用和健康之间的相关性又会改变决策不确定性。本文把灵活的均值模型、联合误差和反事实预测放进一套可检查的计算流程。',
  population:'演示使用作者生成的模拟个体，无现实疾病入排标准或特定国家支付场景。目标人群取示例样本所代表的协变量分布。不能从教程推导某一真实药品的准入结论。',
  compare:'比较在同一批人的基线特征上全部接受干预与全部接受对照两个假想情景。观察资料中每人只实际对应一种方案，另一种结果需依赖模型预测。',
  outcome:'用 c 表示费用，q 表示健康结果，t 为治疗指示。干预减对照得到 Δc 和 Δq。给定阈值 λ，每份后验抽样的增量净收益等于 λ×Δq−Δc。若健康以 QALY 表示，λ 的单位就是每个 QALY 对应的金额。',
  data:'表 1 和作者模拟文件包含年龄、性别、教育、处理与两项结局。先查教育类别如何编码、NA 是何种缺失，再把治疗前特征送入倾向评分模型。倾向评分是给定这些特征时接受处理的概率，不能把已经发生的治疗后费用混入其中。',
  why:'预先指定一条直线容易错过年龄曲线或变量间交互。BART 通过许多受约束的小树加总来拟合复杂关系。suBART 用两组树分别刻画成本和健康的条件均值，并允许残差相关，因而能保留两类增量同时波动的方向。',
  methodText:'作者以 probit BART 估计倾向评分，把它当附加协变量进入联合结果模型。随后保持每个人其他特征不变，轮流把治疗设为 1 和 0。每次后验抽样内先按人求两种预测的平均差，再跨抽样汇总。这一标准化预测过程称为 g-computation。',
  result:'示例结果模型采用 100 棵树、5,000 次迭代并舍去前 1,000 次。余下 4,000 组相关抽样用于形成成本效果平面，并在 0 到 50,000 的 1,000 个阈值上计算净收益为正的频率。这里的核心产出是联合分布与决策曲线，没有针对某个真实人群报告治疗优劣。',
  figure:'图 1 先说明相关结构为什么会改变概率。图 3 左图横轴 Δq、纵轴 Δc，在指定阈值下，落在直线 Δc＝λ×Δq 下方的点满足净收益为正。把它们的比例标在右图相应阈值处即可得到曲线上的一个点。正文与图注支持上述读法，本页未从图片反推精确概率。',
  sensitivity:'附录 A 以轨迹图查看预热后目标量是否仍在漂移，作者认为该示例混合情况尚可。轨迹稳定不能检验未测混杂。第 6 节讨论缺失与多重插补，建议评估随机缺失假设。可另比较不同树数、处理组重叠范围及不同缺失机制，后者是本页延伸练习。',
  limits:'因果解释仍需控制相关混杂、有足够治疗选择重叠并明确定义治疗。当前实现可在随机缺失条件下处理缺失结果，不能自动解决缺失协变量或随访不等长下的部分累计成本。贝叶斯后验抽样也不能当作独立重抽的病人样本。',
  conclusion:'作者强调灵活回归在协变量丰富的观察性经济评价中的用途，其他能给出成对增量估计的框架也可构造相应图形。不同统计框架下曲线概率的解释需要分别交代。',
  appraisal:'优点在于能追溯每个图形坐标来自哪些反事实预测。评价模型时仍应分开检查因果识别、样本支持和计算收敛。预测误差小并不能保证遗漏的病情严重程度已经得到控制。',
  redesign:'国内项目可以从一年随访完整的新使用者队列开始。统一支付方费用口径，先检查两组基线特征重叠。若只有结算费用、没有患者效用，则先研究每避免一次住院的增量成本，并单独计划获取合适的效用资料。',
  follow:'当成本与健康残差相关性较强时，分别拟合与联合拟合会怎样改变可接受曲线？可从模拟数据入手，预先固定若干阈值并比较后验净收益的离散程度。',
  reproduce:'先从作者仓库核对 data_example_missingness.csv，记录版本与使用许可。按第 5 节先检查数据类型，再保存倾向评分、反事实预测和成对后验差值。固定随机种子并记录 R 环境，多次运行比较分布与误差。仓库说明涉及预印本，应核对与期刊版差异。',
  terms:[['seemingly unrelated regression','似不相关回归，允许多个方程的误差相关'],['burn-in','采样早期舍弃的迭代，减小初始值影响'],['posterior draw','给定数据与模型的一次后验抽样']],
  sentence:'We averaged the predicted contrasts over the observed covariate distribution.',
  explain:'over 指取平均时采用的分布。predicted 提醒读者两种治疗下的结果来自模型，实际数据没有同时观测到同一人的两种潜在结果。',
  qa:[['老师问，这里倾向评分用来匹配了吗？','示例把估计的评分放入结果模型作额外协变量。应去第 5.3 和 5.4 节查看它进入了哪一张设计矩阵。'],['两项增量均值都没变，曲线为什么会变？','净收益方差含有 −2λ×Cov(Δq,Δc)。即使均值不动，协方差改变也会影响净收益跨过零的概率。'],['4,000 次保留抽样等于 4,000 个独立观察吗？','相邻 MCMC 抽样可能相关，还应检查有效样本量与链的混合。病人数量由原始数据决定。']],
  drill:['教学设定中 Δc 为 1,000 欧元，Δq 为 0.1 QALY，λ 为每 QALY 15,000 欧元。该点的净收益是多少？','15,000×0.1−1,000＝500 欧元。该点为正，仍须用全部成对抽样才能估计概率。'],
  talk:['提出观察性数据中的治疗选择问题','从表 1 区分处理、协变量和两个结局','画两组树与相关残差，演示反事实预测','从图 3 的一个点推导曲线上的一个概率','分开讨论混杂、缺失和 MCMC 诊断','给出本地数据所需的最小字段和验证计划'],
  lab:6,lesson:'l16'
 },
 {
  pmid:'26994063',pmc:'4832051',doi:'10.1093/aje/kwv254',date:'2016-03-18',authors:'Miguel A. Hernán, James M. Robins',journal:'American Journal of Epidemiology',
  title:'没有随机试验时，怎样用大数据模拟一项目标试验',
  en:'Using Big Data to Emulate a Target Trial When a Randomized Trial Is Not Available',
  field:'乳腺癌与激素治疗',method:'目标试验模拟',region:'假设情景',dataset:'假设的结算资料',design:'因果推断方法论文',access:'PMC 免费阅读',code:'无配套分析要求',publicData:'无实证数据集',level:'基础',
  scope:'已核读 PMC 全文，重点核对表 1、各方案要素、时间零点、宽限期及讨论。PMC 标明作者保留权利，本页提供原创方法讲解。在线发表于 3 月 18 日，刊期为 2016 年 4 月 15 日。',
  question:'无法获得一项理想的随机试验时，怎样让观察性数据库分析明确对应到同一个可解释的因果问题？',
  idea:'作者建议先把希望开展的试验写成方案，再逐项说明现有数据能够模拟什么、需要妥协什么。其价值在于把新使用者设计、混杂调整和随访起点放到一个可比较的结构里。两篇论文即使都声称研究同一药品，也可能模拟了不同试验。',
  population:'表 1 设想在 2005 至 2010 年间纳入绝经后五年以内、无癌症史且过去两年没有激素治疗的女性。模拟时需要足够长的基线记录验证这些条件。要求受试者事后始终留在数据库会额外筛选出一批人。',
  compare:'设想随机分配到不使用激素治疗，或基线启动雌激素联合孕激素并按方案持续使用，发生方案列明的特定情况时允许停用。模拟时识别符合两种策略的人。仅用雌激素者不符合这一比较。',
  outcome:'主要问题是五年内由肿瘤科医生诊断的乳腺癌风险。随机化时开始随访，至确诊、死亡、失访或满五年中的最早时点。需要另外明确死亡的统计处理。结算编码可能只记录怀疑诊断，必须核验。',
  data:'作者假设有一个医疗结算数据库。文中举例假设 95% 的相关编码能在病历中确证，这是用于说明设计的条件。实际项目要说明诊断验证、观察窗和药物暴露来自开方还是取药。',
  why:'若把随访期间曾经用药者从基线就归为治疗组，患者必须活到能实际开始治疗的时点才可能入组，早期事件被系统地移出该组。对齐资格、策略分配和随访起点，可以避免用未来信息决定过去的归组。',
  methodText:'先区分按初始分配与按实际遵循方案的效应。充分控制基线混杂后，比较启动者可近似回答部分初始策略问题。持续策略还要处理受既往治疗影响、又影响后续依从和结局的变量，文中讨论了 g 方法。多次满足资格时可选择合格时点，或按期模拟多项试验并处理同人重复贡献的方差。',
  result:'论文提供方法框架和示例方案，没有报告激素治疗对乳腺癌风险的实证效应。重要推论是宽限期内同一个人可能同时符合几个策略。作者讨论复制个体、偏离所分策略时人为删失以及用权重处理由此产生的选择问题。',
  figure:'把表 1 读成七行工作表。左边写资格、策略、分配、随访、结局、因果对比、分析计划，右边增加“可用字段”和“仍有偏差”两列。先看分配与随访两行能否落在同一天，再检查资格行是否误用了未来资料。',
  sensitivity:'没有一套可下载的主模型或稳健性结果。作者讨论负对照结局、反向比较等间接检查。未观察到负对照关联不能排除全部混杂。可另做课程练习，比较不同基线回看期下能进入模拟的候选人数。',
  limits:'数据库无法重建真正的随机分配，也未必能模拟盲法、严密的依从性管理或全部入组检查。作者指出没有展开人际干扰、交叉试验及大规模实施后的影响。未测混杂和记录错误仍可能破坏估计。',
  conclusion:'作者主张迭代选择数据能支持且尽量接近理想设计的目标试验，明确写出偏离。若不能确认关键资格，可能要收窄或改写研究问题，并说明结论适用的人群。',
  appraisal:'最值得复用的是将每个研究决定追溯到一个可写明的试验方案。即使时间零点对齐，若某种病情严重度同时影响用药与结局而数据库没有记录，仍然难以支持因果解释。',
  redesign:'改做本地两种常见慢病药的新使用者比较。以满足资格后首次取药为两组共同起点，用此前记录衡量共病和医疗利用。先核对院外购药、医保转移与跨院结局能否捕获，再决定随访时长和失访处理。',
  follow:'若以处方日期和实际取药日期分别作为起点，哪些人被纳入，早期住院会被归到何处？先画出两种设计各自允许的事件顺序，再解释目标是否相同。',
  reproduce:'适合先复建方案。用虚构的日期和编号列出基线、第二个月死亡、第三个月才开始治疗等互斥路径，核对分组与删失。此文没有可重跑的真实效应估计，使用个人级结算数据需要另行获得合规授权。',
  terms:[['time zero','资格、策略分配和开始累计结局相对齐的时点'],['grace period','方案允许启动治疗的一段时间'],['per-protocol effect','在遵循指定策略条件下的效应']],
  sentence:'Eligibility was assessed before follow-up began, using only information available at baseline.',
  explain:'before 从时间上限定判断顺序，using only 进一步限定可用信息。检查自己的入组条件，能否在当时就逐一判断。',
  qa:[['老师问，完成五年随访才能入组，有什么风险？','数据库时间范围要容许五年观察，但不能按个人未来实际是否完成来筛人。失访应记录并评估是否需要调整。'],['有三个月宽限期，第二个月死亡怎么办？','若当时仍兼容两种策略，在复制设计中两份记录均保留该死亡。第三个月才可能知道的选择不能反写到基线。'],['复制后还能回答最初随机分配的效应吗？','同一人基线可能进入多个方案，初始对比不再区分策略。作者将这种宽限期模拟指向遵循方案的效应。']],
  drill:['某人直到第三个月才开始治疗。在“从不启动”和“三个月内启动”的复制设计中，何时删失哪一份？','开始治疗时删去不再符合从不启动策略的那份后续观察，保留此前时间。需评估人为删失的信息性及适当权重。'],
  talk:['提出激素治疗与五年乳腺癌风险问题','用表 1 复原七项方案要素','画一条随访轴，定位错误归组的时间','用三个月宽限期演示早期事件的分配','区别按启动与按遵循方案，质疑未测混杂','提出国内结算数据中的资格核验任务'],
  lab:36,lesson:'l28'
 },
 {
  pmid:'36112849',pmc:'9844995',doi:'10.1177/0272989X221121747',date:'2022-09-16',verified:'2026-12-31',authors:'Fernando Alarid-Escudero, Eline Krijkamp, Eva A. Enns, Alan Yang, M. G. Myriam Hunink, Petros Pechlivanoglou, Hawre Jalal',journal:'Medical Decision Making',
  title:'年龄和患病时长是两只不同的钟，经济评价应怎样计时？',
  en:'A Tutorial on Time-Dependent Cohort State-Transition Models in R Using a Cost-Effectiveness Analysis Example',
  field:'跨疾病经济评价',method:'时间依赖队列状态转移模型',region:'美国寿命表与模拟场景',dataset:'公开寿命表及教学参数',design:'建模方法教程',access:'PMC 免费全文',code:'作者公开 R 脚本',publicData:'公开模型输入',level:'进阶',
  scope:'核读 PMC 正文中两种时间依赖、案例设定、状态与转移奖励、校正及概率分析段落，核对表 2、表 3、图 5 与图 6 的图注和文中解释。查阅两版作者代码及死亡率输入，运行表 3 的确定性计算段。未重跑概率分析或隧道模型。卷期为 2023 年 43 卷 1 期，页 21–41。',
  repo:'https://github.com/DARTH-git/cohort-modeling-tutorial-timedep',practice:'project/replication',
  question:'两个都 50 岁的患者，一个刚患病，一个已连续患病十年。他们面对的背景死亡风险与疾病进展风险，应当分别从哪个时点开始计时？如果按年龄修改转移矩阵，是否已保留全部必要病史？',
  idea:'先在纸上画两条时间轴。第一条从整队进入模拟开始，所有人一起走。第二条从本次进入某状态开始，退出后再进入就重新计时。前者可用按周期变化的矩阵表示，后者可将状态拆成按停留时间编号的隧道。不能把这两种改动产生的结果写在同一个未标注版本的表里。',
  population:'假想队列从 25 岁健康状态 H 起步，按年推进到 100 岁，共 75 个周期。S1 为患病、S2 为更重的病情，D 为死亡。队列占比是给定假设下的期望分布，代码没有随访一批真实的 25 岁患者。',
  compare:'标准照护 SoC 与 A、B、联合 AB 比较。模型假设临床无法区分 S1 和 S2，费用在两种患病状态都发生。A 将 S1 的效用从 0.75 提到 0.95，B 让 S1 至 S2 的转移率乘 0.6。一个提高当前生活质量，另一个减少今后进入重症的机会。',
  outcome:'核心结局为人均贴现成本及质量调整生命年。每次 H 到 S1 另加 1,000 美元并扣 0.01 效用，转入死亡另加 2,000 美元。只看某年的患病总人数，无法区分刚刚进入和已经停留的人，可能漏记或重复计入一次性负担。',
  data:'表 2 给出基线参数和不确定性分布。作者代码读取美国 2015 年寿命表 Total 列。死亡率在 S1、S2 分别为健康状态的 3 倍与 10 倍。真实寿命表与假想治疗效果同时存在，不能将后者当作临床证据。',
  why:'同一出生年龄队列中，模拟时长可以映射到当前年龄。但 S1 有人康复后重新进入。用研究开始后的第几年代理本次患病年数，会把新发者和久病者放进同一暴露层。读论文时先找风险函数的时间原点，再看数据结构能否支持它。',
  methodText:'表 3 采用随模拟时间变化的模型。第 t 年先按当年死亡率计算各状态的死亡概率，再将生存者按条件概率分流。把起始占比向量的各元素分别乘以转移矩阵对应行，得到该周期的流量表。按列求和得到下一期占比，逐格乘费用再求和得到周期费用。另一部分教程以 Weibull 风险说明如何用隧道保留停留时间，不能把那些参数直接塞回表 3。',
  result:'原表每人 SoC 为 116,374 美元与 18.879 QALY，B 为 202,536 与 20.199，AB 为 296,300 与 21.097。相邻 ICER 依次为 65,288 和 104,461 美元/QALY。A 为 218,789 与 19.636，成本高于 B、健康收益又低于 B，受到严格支配。',
  figure:'读图 5 时先辨认横轴健康、纵轴成本。把表 3 中的 A 和 B 标到图上，A 位于 B 的左上方。然后分别连接 SoC 至 B、B 至 AB。第二段更陡，说明最后这部分健康收益的单位追加成本更高。把 AB 直接连回 SoC 会略过一个可行选择。',
  sensitivity:'作者对 1,000 组抽样参数分别运行四个策略。图 6 同时讨论成为最优的概率和期望净收益。概率只数赢的次数，不问赢多少。复算页固定参数、比较两种周期权重，研究的是代码实现差异，不能据此给出最优概率。',
  limits:'这个例子没有证明年龄足以概括背景风险，也没有估计真实药物的效应。临床能否辨认重症会影响谁支付治疗费。年度模型把转移集中在离散节点，修订数值积分不能解决全部事件发生时间偏差。',
  conclusion:'作者展示了如何分别引入随模拟时间及停留时间变化的风险，并从状态转移流量计算经济和流行病学结局。选择结构前，应先陈述疾病机制，再决定需要哪一种记忆。',
  appraisal:'复算能暴露文字无法揭示的细节。根据原文写出 Simpson 法仍不足以锁定结果。作者后来调整了向量下标和奇数周期的处理。对固定参数比较两版，B 的第一条切换阈值上移约 324 美元/QALY。这是本平台复算发现，不能归到原作者当年的结论中。',
  redesign:'若改做中国慢病管理研究，先定义初发与复发的观察窗，标注医保结算数据第一次记录与真实发病日的可能偏差。按年龄分层取得背景死亡率，辨别外部数据是否已包含目标病死亡，避免额外风险重复计入。',
  follow:'在能区分首次入院与复发的队列中，按距上次入院时间分层的再入院率，能否比仅按年龄分层更好地预测下一年度费用？需要独立年份验证，并检查死亡竞争事件与跨机构漏记。',
  reproduce:'固定两版代码及同一寿命表，先对每一行的总成本和 QALY，再从未舍入值复算斜率。权重之和应以恒定流量作检查。写出匹配论文和解释修订这两个不同目标，保存版本号与脚本。',
  terms:[['simulation time','从全队起点推进的模拟时间'],['state-residence time','在当前状态连续停留的时间'],['transition dynamics array','记录各周期起点到终点流量的数组'],['within-cycle correction','缓解离散时点近似偏差的周期内校正'],['efficient frontier','由有效方案构成的成本效果前沿']],
  sentence:'Although both strategies incur treatment costs in the sicker state, only one slows progression to that state.',
  explain:'把 both strategies 明确限定为 A 与 B 两个单药策略。although 引出共同成本，only one 突出机制差异。to that state 指进入重症的过程，不能译成进入重症后使病情逆转。',
  qa:[['年龄相同的人为什么还要分隧道？','如果进展率随本次患病时长变化，年龄相同仍可能面对不同的进展概率。若没有这种依赖，增加隧道未必改善外推。'],['为什么不将 A 的费用只放进 S1？','患者是否接受治疗由临床可识别的信息决定。题设中两个患病状态难以区分，按获益者收费会低估资源使用。'],['复算与发表值一致就能证明正确吗？','一致只能说明成功追溯该数值。常数函数的积分仍可暴露权重错误，临床假设也需要独立验证。']],
  drill:['把 0.105 的年进展率乘以 0.6 后，条件进展概率是否为 6.3%？','0.063 仍是率。按代码转换为 1−exp(−0.063) 约为 6.11%，再乘该年在 S1 的存活概率得到对应转移矩阵元素。'],
  talk:['让两名同龄患者在不同年份进入 S1','说明表 2 哪些输入来自寿命表','从一格 H 到 S1 的流量解释一次性费用','用表 3 和图 5 剔除 A 再算两段斜率','展示代码权重修订和阈值反转，区分图 6 的参数不确定性','提出年龄与病程分别验证的国内研究方案'],
  lab:50,lesson:'unit7_14'
 }
]

const readFacets=[['year','在线年份'],['journal','期刊'],['field','疾病领域'],['method','研究方法'],['region','国家或地区'],['dataset','数据来源'],['design','研究设计'],['access','全文获取'],['code','代码'],['publicData','数据公开情况'],['level','复现难度']]
const readChoice={}
function paperMatches(){
 const hit=closeReads.filter(p=>readFacets.every(([key])=>!readChoice[key]||readChoice[key]===readValue(p,key))&&
  Object.values(p).flat(2).join(' ').toLowerCase().includes((readChoice.text||'').trim().toLowerCase()))
 return '<p class="muted" role="status">匹配 '+hit.length+' / '+closeReads.length+' 篇'+(!hit.length?'，请减少条件或清除筛选。':'')+'</p>'+hit.map(p=>
  row('papers/'+p.pmid,p.title,p.journal+' · '+p.date+' · '+p.method+' · '+p.level+(me.bookmarks['dive'+p.pmid]?' · 已研读':''),tile('paper','paper'))).join('')
}
function readValue(p,key){return key==='year'?p.date.slice(0,4):p[key]}
function talkRows(p,minutes){
 const times={10:[1,1,2,3,2,1],15:[1,2,3,4,3,2],20:[2,3,4,5,4,2]}[minutes]
 const labels=['开场问题','研究对象','方法选择','图表与结果','证据边界','延伸提案']
 const extra=[p.question,p.population,p.why,p.figure,p.qa[0][0],p.follow]
 const deep=[p.idea,p.compare,p.methodText,p.result,p.sensitivity,p.redesign]
 let start=0
 return p.talk.map((t,j)=>{
  const end=start+times[j],heading=start+'–'+end+' 分钟 · '+labels[j]
  start=end
  return [heading,t,...(minutes>=15?[extra[j]]:[]),...(minutes===20?[deep[j]]:[])]
 })
}
function talkContent(p,minutes){
 return talkRows(p,minutes).map(([time,...lines])=>'<div class="gap"><strong>'+esc(time)+'</strong>'+lines.map(line=>'<p>'+esc(line)+'</p>').join('')+'</div>').join('')
}
function guidedPapers(focus=id){
 const p=closeReads.find(x=>x.pmid===focus)
 if(!p)return title('英文文献精读',actionLink('research','科研','back'))+
   '<div class="narrow stack">'+panel('<h2>用原文检验一项判断</h2><p>先读研究问题，再对照方法、图表与局限。每篇附英文表达、答辩练习与可导出的汇报提纲。筛选按在线发表时间归年。</p>'+
    '<input type="search" aria-label="检索精读" id="diveSearch" placeholder="关键词、作者、英文术语或 PMID" value="'+esc(readChoice.text||'')+'">'+
    '<details'+(readFacets.some(([k])=>readChoice[k])?' open':'')+'><summary>按期刊、方法与复现条件筛选</summary><div class="controls">'+readFacets.map(([k,name])=>
      '<label>'+name+'<select data-read-key="'+k+'"><option value="">全部</option>'+[...new Set(closeReads.map(x=>readValue(x,k)))].map(v=>'<option'+(v===readChoice[k]?' selected':'')+'>'+esc(v)+'</option>').join('')+'</select></label>').join('')+'</div></details>'+
    btn('diveReset','清除筛选','link')+'<div id="diveList">'+paperMatches()+'</div>')+'</div>'
 const full='https://pmc.ncbi.nlm.nih.gov/articles/PMC'+p.pmc+'/'
 const part=(heading,...pairs)=>panel('<h2>'+esc(heading)+'</h2>'+pairs.map(([h,s])=>'<h3 class="gap">'+esc(h)+'</h3><p>'+esc(s)+'</p>').join(''))
 const reveal=([q,a])=>'<details><summary>'+esc(q)+'</summary><div class="inset">'+esc(a)+'</div></details>'
 return title('英文精读',actionLink('papers','全部精读','back'))+'<div class="narrow stack" id="diveReader" data-pmid="'+p.pmid+'">'+
  panel('<div class="meta"><span class="tag">'+esc(p.method)+'</span>'+esc(p.journal+' · '+p.date)+'</div><h2 class="gap">'+esc(p.title)+'</h2><p lang="en">'+esc(p.en)+'</p><small>'+esc(p.authors)+'</small><p>'+ext(full,'PMC 全文')+' · '+ext('https://pubmed.ncbi.nlm.nih.gov/'+p.pmid+'/','PMID '+p.pmid)+' · '+ext('https://doi.org/'+p.doi,'DOI '+p.doi)+'</p><p class="muted">核验于 '+esc(p.verified||'2026-12-29')+' · '+esc(p.scope)+' 教学解读未经专家审稿。</p><div class="inset">'+esc(p.question)+'</div><p>'+esc(p.idea)+'</p><div class="actions">'+btn('diveGo','直达汇报提纲','','clock','diveTalk')+btn('diveGo','写笔记','','study','diveNotes')+'</div>')+
  part('沿着研究问题读方法',['人群与纳入条件',p.population],['暴露、干预及对照',p.compare],['结局与变量',p.outcome],['数据及参数来源',p.data])+
  part('为什么作者使用这个方法',['需要解决的困难',p.why],['分析结构',p.methodText])+
  panel('<h2>从图表复核结论</h2><p>'+esc(p.figure)+'</p><h3 class="gap">主要发现</h3><p>'+esc(p.result)+'</p><h3 class="gap">先独立作答，再展开核对</h3>'+reveal(p.drill))+
  part('结果有多稳健',['敏感性分析与诊断',p.sensitivity],['局限',p.limits],['作者结论',p.conclusion],['方法学评价',p.appraisal])+
  panel('<h2>读懂英文限定语</h2>'+p.terms.map(([term,x])=>'<p><strong lang="en">'+esc(term)+'</strong>　'+esc(x)+'</p>').join('')+'<p class="muted">原创汇报句练习</p><p class="inset" lang="en">'+esc(p.sentence)+'</p><p>'+esc(p.explain)+'</p>')+
  part('如果我是研究者，我会怎样设计',['在中国重设问题',p.redesign],['可延伸的假设 · 有待核查',p.follow],['硕士复现可行性 · '+p.level,p.reproduce])+
  panel('<h2>如果老师提问，我会如何回答</h2>'+p.qa.map(reveal).join('')+'<div class="actions gap">'+actionLink('item/'+p.lesson,'补习相关概念','study')+actionLink('lab/'+p.lab,'相关方法实验','lab')+(p.practice?actionLink(p.practice,'复算表 3'):'')+(p.repo?ext(p.repo,'作者代码与数据入口'):'')+'</div><small>实验使用独立教学数据，不能替代论文复现。</small>')+
  panel('<div id="diveNotes"><label for="note"><strong>我的精读笔记</strong></label><p class="muted">写一句结论和一个无法从原文回答的问题。与同一 PMID 的文献笔记共用，避免填写身份信息。</p><textarea id="note" maxlength="12000">'+esc(me.notes[p.pmid]||'')+'</textarea><small id="noteState">仅在本机自动保存，请定期备份。</small></div>')+
  panel('<div id="diveTalk"><h2>文献汇报结构生成器</h2><p>选时长生成分段提纲。十五分钟版增加原文核查提示，二十分钟版展开方法与讨论。</p><div class="actions">'+[10,15,20].map(m=>btn('diveDuration',m+' 分钟',m===10?'active':'','',m).replace('<button ','<button aria-pressed="'+(m===10)+'" ')).join('')+'</div><div id="diveOutline" aria-live="polite" data-minutes="10">'+talkContent(p,10)+'</div><div class="actions gap">'+btn('diveExport','导出提纲和笔记','primary','save')+btn('diveDone',me.bookmarks['dive'+p.pmid]?'取消已研读':'标记已研读','','check')+'</div></div>')+
  row('papers','返回英文精读')+'</div>'
}
function updateReadList(e){
 const el=e.target
 if(el.id==='diveSearch')readChoice.text=el.value
 else if(el.dataset.readKey)readChoice[el.dataset.readKey]=el.value
 else return
 const list=document.getElementById('diveList')
 if(list)list.innerHTML=paperMatches()
}
document.addEventListener('input',updateReadList)
document.addEventListener('change',updateReadList)
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-action^="dive"]')
 if(!button)return
 const {action,value}=button.dataset
 if(action==='diveReset'){
  for(const k of Object.keys(readChoice))delete readChoice[k]
  draw(false)
  return
 }
 const p=closeReads.find(r=>r.pmid===document.getElementById('diveReader')?.dataset.pmid)
 if(!p)return
 const box=document.getElementById('diveOutline')
 if(action==='diveGo'){
  const section=document.getElementById(value)
  section?.scrollIntoView({block:value==='diveTalk'?'start':'center'})
  section?.querySelector('textarea,button.active')?.focus({preventScroll:true})
 }
 if(action==='diveDuration'){
  box.dataset.minutes=value
  box.innerHTML=talkContent(p,Number(value))
  document.querySelectorAll('[data-action="diveDuration"]').forEach(el=>{
   el.classList.toggle('active',el===button)
   el.setAttribute('aria-pressed',String(el===button))
  })
 }
 if(action==='diveDone'){
  const key='dive'+p.pmid
  if(me.bookmarks[key])delete me.bookmarks[key]
  else me.bookmarks[key]=cnDay()
  persist()
  button.textContent=me.bookmarks[key]?'取消已研读':'标记已研读'
 }
 if(action==='diveExport'){
  const m=Number(box.dataset.minutes)
  const lines=['# '+p.title,p.en,p.authors+' · '+p.journal+' · '+p.date,'https://doi.org/'+p.doi,'PMID '+p.pmid+' · '+p.scope,'## '+m+' 分钟汇报',
   ...talkRows(p,m).map(([time,...points])=>'### '+time+'\n'+points.join('\n\n')),'## 答辩练习',...p.qa.map(([q,a])=>q+'\n'+a),'## 我的笔记',me.notes[p.pmid]||'']
  downloadText('PharmaLens-'+p.pmid+'-'+m+'min.md',lines.join('\n\n'))
 }
})
