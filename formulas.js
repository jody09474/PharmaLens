// 手册编号也是离线深链接的一部分。例题全为教学模拟，expected 是三种实现共用的未舍入对照值。
// 表达式用 _{下标} 和 ^{上标}，通过转义后转换为 HTML 原生排版，无需外部字体、脚本或网络。
const formulas=[
 [1,'数学基础','加权平均数','Weighted mean','x̄_{w} = Σ(w_{i} × x_{i}) / Σw_{i}',
 'i 表示类别，Σ 表示对所有类别求和。x 为单价（元/盒），w 为用量（盒），结果为元/盒。',
 '同一规格按不同价格购入，购买量大的一批对每盒平均成本影响更大。',
 '各批单价乘用量是各批的总支出，相加得到全部支出。再除以总盒数，得到若全部按一个价格购买时保持总支出不变的单价。',
 '价格对应同一规格、币种与时间口径。用量非负且总量大于零。',
 '甲批 100 盒，每盒 120 元。乙批 300 盒，每盒 60 元。',
 '总支出 120×100＋60×300＝30 000 元。总量 400 盒。平均每盒 30 000÷400＝75 元。',
 '直接平均两个单价得到 90 元，隐含两批用量相同。此处仅演示加权，不涉及医保定价规则。',
 '=(120*100+60*300)/(100+300)','prices = [120, 60]\nboxes = [100, 300]\nprint(sum(x*w for x, w in zip(prices, boxes))/sum(boxes))','weighted.mean(c(120,60), c(100,300))',75,40,'unit6_2'],
 [2,'数学基础','单笔现金流现值','Present value · PV','PV = F / (1 + r)^{t}',
 'F 是未来一笔支付（元），r 是每年有效贴现率（小数），t 为距基准日的年数。PV 的单位是基准时点的元。',
 '把不同时间发生的支出换到同一时点后再比较。',
 '若今天的一元按固定年率复利累积，每年乘一次 1＋r，经过 t 年得到 (1＋r) 的 t 次方。令未来金额等于现值乘这一因子，反解即得现值。',
 '固定有效年率，期末支付，现金流币值口径与贴现率一致。配套实验只接受非负贴现率。',
 '两年后支付 1 210 元，教学贴现率为每年 10%。',
 '年因子 1＋0.10＝1.10，两年因子 1.10²＝1.21，现值 1 210÷1.21＝1 000 元。',
 '代码中 10% 写成 0.10，实验标为百分数的输入框则填 10。多笔支出应按各自时点逐笔贴现。',
 '=1210/(1+0.10)^2','print(1210/(1+0.10)**2)','1210/(1+0.10)^2',1000,17,'unit5_10'],
 [3,'概率统计','样本标准差','Sample standard deviation · SD','s = √[Σ(x_{i} − x̄)^{2} / (n − 1)]',
 'i 为观测编号，x 为观测值，x̄ 为均值，n 为有效观测个数，Σ 表示加总。s 与 x 同单位，本例为分钟。',
 '衡量一组观测在均值周围有多分散，偏离较大的值在平方时会获得更大权重。',
 '先用均值消去位置差异。离差总和被限制为零，剩 n−1 个自由度。平方离差和除以 n−1 获得样本方差，再开平方还原原单位。',
 '至少两个有效数值。以样本方差无偏估计总体方差时，本例假设独立同分布且方差有限。',
 '五位患者等候 2、4、6、8、10 分钟。',
 '均值为 6，平方离差和为 16＋4＋0＋4＋16＝40。方差 40÷4＝10 平方分钟，标准差 √10≈3.1623 分钟。',
 '用总体分母 n 会得到约 2.8284。标准差不能直接表示均值的估计精度。',
 '=STDEV.S(2,4,6,8,10)','from statistics import stdev\nprint(stdev([2,4,6,8,10]))','sd(c(2,4,6,8,10))',3.1622776601683795,23,'unit6_3'],
 [4,'概率统计','均值标准误的估计','Estimated standard error of the mean · SEM','SE(x̄) ≈ s / √n',
 'x̄ 为样本均值，s 为样本标准差，n 为独立样本量。均值标准误与测量值同单位，本例为分钟。',
 '若不断按同一方法抽样，各次平均值会有波动。标准误估计的就是这种波动。',
 'n 个独立同方差测量的和具有 n 倍个体方差，除以 n 得均值时方差再除以 n²。因此均值方差为个体方差的 1/n，开平方并代入样本标准差。',
 '简单均值、独立同分布观测与有限方差。复杂抽样、加权与重复测量需要对应的方差估计方法。',
 '候药时长 2、4、6、8、10 分钟，n＝5，样本方差为 10 平方分钟。',
 '标准差为 √10，均值标准误估计为 √10÷√5＝√2≈1.4142 分钟。',
 '分母应使用有效独立单位数的平方根。把同一患者五次就诊当成五名独立患者可能低估误差。',
 '=STDEV.S(2,4,6,8,10)/SQRT(5)','from statistics import stdev\nfrom math import sqrt\nx = [2,4,6,8,10]\nprint(stdev(x)/sqrt(len(x)))','x <- c(2,4,6,8,10)\nsd(x)/sqrt(length(x))',1.4142135623730951,23,'unit6_3'],
 [5,'概率统计','贝叶斯公式与阳性预测值','Bayes’ theorem · Positive predictive value · PPV','PPV = π Se / [π Se + (1 − π)(1 − Sp)]',
 'π 为检前患病概率，Se 为灵敏度，Sp 为特异度，PPV 为给定阳性后患病的概率，均为无量纲小数。',
 '阳性报告由真正患病和未患病的两部分人贡献，先找出两条路径各有多大。',
 '按乘法规则，真阳性路径为 π×Se，假阳性路径为 (1−π)×(1−Sp)。路径互斥，把真阳性概率除以两者之和即得结果。',
 '检测为二分类，参考标准和目标疾病一致，两项检测性能适用于目标人群，阳性总概率大于零。',
 '受检者 1 000 人，患病率 10%，灵敏度 90%，特异度 95%。',
 '100 名患者预计 90 人阳性，900 名未患病者预计 45 人阳性。90÷(90＋45)≈0.6667，即 66.67%。',
 '灵敏度的分母是患病者。即使灵敏度不变，转向低患病率人群时，预测值也可能明显降低。',
 '=0.1*0.9/(0.1*0.9+0.9*(1-0.95))','p, se, sp = .1, .9, .95\nprint(p*se/(p*se+(1-p)*(1-sp)))','p <- 0.1\nse <- 0.9\nsp <- 0.95\np*se/(p*se+(1-p)*(1-sp))',0.6666666666666666,24,'unit6_4'],
 [6,'概率统计','二项分布的点概率','Binomial probability mass function · PMF','P(X = k) = C(n,k) × p^{k} × (1 − p)^{n−k}',
 'X 是事件总人数，n 是固定人数，k 为要计算的人数，C 是组合数。个体事件概率 p 与输出概率 P 均无量纲。',
 '固定一组人，询问恰有 k 人出现事件的机会。',
 '指定 k 人发生、其余人不发生的概率为两个幂的乘积。共有 C(n,k) 种互斥选择，且每种概率相同，因此乘以组合数。',
 '个体结果相互独立、每人一次二分类且事件概率相同。k 是 0 到 n 的整数。',
 '五人中每人有 20% 的概率需要复诊，求恰有一人复诊的概率。',
 '指定一人的概率为 0.2×0.8⁴＝0.08192，共五种选择，结果为 0.4096，即 40.96%。',
 '至少一人还要计入两人至五人的可能。Excel 最后一个参数和 R 函数名称会影响累计方向。',
 '=BINOM.DIST(1,5,0.2,FALSE())','from math import comb\nn, p, k = 5, 0.2, 1\nprint(comb(n,k)*p**k*(1-p)**(n-k))','dbinom(1, size=5, prob=0.2)',0.4096,25,'unit6_5'],
 [7,'流行病学','相对风险','Risk ratio · Relative risk · RR','RR = p_{1} / p_{0}',
 'p₁ 是新组风险，p₀ 是对照风险，两者为同一观察期内的概率。RR 无量纲。',
 '把对照组风险视为一份，新组风险相当于多少份。',
 '先把每组发生事件的人数除以该组处于风险中的人数，使两组各自得到一个比例，再将这两个比例相除。',
 '结局定义、观察时间和人群可比，对照风险大于零。直接使用人数比例时要求结局资料完整。',
 '一年内对照组 100 人有 12 人住院，新组 100 人有 8 人住院。',
 'p₀＝12÷100＝0.12，p₁＝8÷100＝0.08，相除得 0.6667。对于住院这一不良结局，相对降低约 33.33%。',
 '相对降低约三分之一对应绝对下降 4 个百分点。不要把风险比当作瞬时风险比或直接声称因果。',
 '=(8/100)/(12/100)','p1, p0 = 8/100, 12/100\nprint(p1/p0)','(8/100)/(12/100)',0.6666666666666666,18,'unit1_7'],
 [8,'流行病学','绝对风险降低与需治疗人数','Absolute risk reduction · Number needed to treat · ARR · NNT','ARR = p_{0} − p_{1}    NNT = 1 / ARR',
 'p₀、p₁ 是对照组与新组不良事件概率。ARR 用小数表示，NNT 表示在指定时长内平均多避免一例所需治疗的人数。',
 '把每人平均减少的事件风险转换为一例预期获益对应的治疗规模。',
 '若每人平均避免 ARR 个事件，治疗 m 人预计避免 m×ARR 例。令期望数等于一，解出 m＝1/ARR。按整人报告时向上取整。',
 '同一时限、同一二分类坏结局且 ARR 大于零。风险相等时倒数无有限值，风险升高时应另算伤害指标。',
 '完整随访一年，对照组每百人 12 人发生事件，新组每百人 8 人发生事件。',
 '绝对降低 0.12−0.08＝0.04，倒数 1÷0.04＝25，故一年 NNT 为 25 人。代码按人数差分数直接运算，减少浮点取整误差。',
 '把 4 个百分点直接输入为 4 会使倒数小一百倍。该人数描述平均获益，不保证每治疗这么多人必有一例获益。',
 '=ROUNDUP(100/(12-8),0)','from math import ceil\nprint(ceil(100/(12-8)))','ceiling(100/(12-8))',25,18,'unit1_7'],
 [9,'流行病学','比值比','Odds ratio · OR','OR = [p_{1} / (1 − p_{1})] / [p_{0} / (1 − p_{0})]',
 'p₁ 为新组事件风险，p₀ 为对照风险。赔率是发生概率与未发生概率之比，OR 也是无量纲量。',
 '比较两组各自的事件人数与非事件人数之比。',
 '一组 n 人中事件人数为 np，未发生人数为 n(1−p)，两者相除约去 n。分别计算两组赔率，再按新组除以对照组合并。',
 '本例用完整观察的队列风险，两个风险均严格介于零与一。病例对照抽样下另需辨明抽样设计。',
 '一年内新组 20% 发生事件，对照组 40% 发生事件。',
 '新组赔率 0.2÷0.8＝0.25，对照赔率 0.4÷0.6＝2/3。两者相除得 0.375，而风险比为 0.5。',
 '赔率降低 62.5% 不等于风险降低 62.5%。事件常见时，两种比值的差异更明显。',
 '=(0.2/0.8)/(0.4/0.6)','p1, p0 = 0.2, 0.4\nprint((p1/(1-p1))/(p0/(1-p0)))','(0.2/(1-0.2))/(0.4/(1-0.4))',0.375,30,'unit1_7'],
 [10,'卫生经济学','需求价格弧弹性','Midpoint price elasticity of demand','ε = [ΔQ / ((Q_{0}+Q_{1})/2)] / [ΔP / ((P_{0}+P_{1})/2)]',
 'P 是单价（元/盒），Q 是每月需求量（盒），0 和 1 分别代表变化前后，Δ 为后减前。弹性 ε 无量纲。',
 '比较两点之间需求量与价格的相对变化幅度，保留方向。',
 '用两端的均值作分母，分别求数量和价格的相对变化。再相除，交换两个端点时分子分母同时变号，比值不变。',
 '同一产品、计量及时间口径，均价和均量为正，价格发生变化。解释需求因果反应还要排除同期因素。',
 '价格从 10 元升到 12 元，月需求量从 100 盒降至 80 盒。',
 '量变率为 −20÷90，价变率为 2÷11。两者相除得 −11/9≈−1.2222，绝对值大于一。',
 '用旧值作分母会得到另一种变化率。观察到销量下降还可能与缺货或报销变化有关。',
 '=((80-100)/AVERAGE(80,100))/((12-10)/AVERAGE(12,10))','p0, p1, q0, q1 = 10, 12, 100, 80\nprint(((q1-q0)/(q1+q0))/((p1-p0)/(p1+p0)))','p <- c(10,12)\nq <- c(100,80)\n(diff(q)/mean(q))/(diff(p)/mean(p))',-1.2222222222222223,11,'unit3_9'],
 [11,'卫生经济学','年度人均期望赔付','Expected annual insurance payout','E(Y) = p × L × b',
 'Y 为每人年度实际赔付额，E 为数学期望，p 为年度事件概率，L 是每次合规损失（元），b 是赔付比例，期望赔付为元/人年。',
 '长期来看，将少数大额赔付分摊到整个参保群体，估计每人一年平均需要多少钱。',
 '事件发生时赔付 L×b，未发生时为零。按两种结果的概率加权，p×L×b＋(1−p)×0 即为人均期望赔付。',
 '一年至多一次固定损失，按固定比例支付，没有起付线和限额。事件概率与损失须针对同一人群。',
 '100 人参保，年度事件概率 10%，每次损失 10 000 元，赔付 80%。',
 '每例赔付 8 000 元，每人期望赔付 0.1×8 000＝800 元。100 人合计期望赔付为 80 000 元，代码输出人均额。',
 '期望赔付未计管理费和风险附加。共同冲击会影响总赔付波动，不能仅凭平均数确定准备金。',
 '=0.1*10000*0.8','p, loss, share = 0.1, 10000, 0.8\nprint(p*loss*share)','sum(c(0.1,0.9)*c(10000*0.8,0))',800,20,'unit4_10'],
 [12,'药物经济学','质量调整生命年','Quality-adjusted life years · QALY','QALY = Σ(u_{i} × t_{i})',
 'i 是阶段编号，Σ 表示加总，u 为相对死亡和完全健康锚定的效用值，无量纲。t 为年，结果单位为 QALY。',
 '将同样长的生存时间按各阶段的健康相关生活质量赋权。',
 '画出分段恒定的效用曲线，每段的面积为阶段效用乘持续年数。逐段面积之和就是未贴现的效用时间积分。',
 '阶段不重叠，效用口径兼容，持续时间非负。死亡效用取零，量表可允许比死亡更差的负值。',
 '前半年效用 0.8，随后两年效用 0.6，暂不贴现。',
 '前段 0.8×0.5＝0.4，后段 0.6×2＝1.2，总计 1.6 QALY。',
 '月数需除以 12 转为年。直接把两个效用值平均会忽略第二阶段持续时间更长。',
 '=0.8*0.5+0.6*2','intervals = [(0.8,0.5),(0.6,2)]\nprint(sum(u*t for u,t in intervals))','sum(c(0.8,0.6)*c(0.5,2))',1.6,1,'unit5_12'],
 [13,'药物经济学','增量成本效果比','Incremental cost-effectiveness ratio · ICER','ICER = (C_{1} − C_{0}) / (E_{1} − E_{0})',
 '下标 1 为新方案，0 为对照。C 为人均成本（元），E 为人均健康效果，本例用 QALY。比值单位为元/QALY。',
 '从原方案换到新方案，把额外投入摊到额外获得的健康效果上。',
 '先按同一顺序相减得到增量成本和增量效果。令每单位效果的增量成本乘增量效果等于增量成本，再解出这个单位成本。',
 '比较同一目标人群、视角、价格年、时限与贴现口径。效果差非零。多方案需先检查严格支配与扩展支配。',
 '原方案 20 000 元、3.5 QALY，新方案 35 000 元、4.2 QALY。',
 '成本差 15 000 元，效果差 0.7 QALY。15 000÷0.7≈21 428.57 元/QALY。',
 '负 ICER 既可能对应省钱且增效，也可能对应增支且减效。须先判断两个增量的方向，效果相同时改看成本差。',
 '=IF(4.2=3.5,NA(),(35000-20000)/(4.2-3.5))','dc, de = 35000-20000, 4.2-3.5\nprint(dc/de if de != 0 else None)','dc <- 35000-20000\nde <- 4.2-3.5\nif (de != 0) dc/de else NA_real_',21428.571428571428,0,'unit5_17'],
 [14,'药物经济学','增量净货币收益','Incremental net monetary benefit · INMB','INMB = λ × ΔE − ΔC',
 'λ 为每单位效果的价值阈值（元/QALY），ΔE 为新组减对照的人均效果差（QALY），ΔC 为同方向人均成本差（元）。结果为元/人。',
 '先把新增健康效果按假设阈值折成货币，再扣除增量支出。',
 '单组净货币收益为阈值乘效果再减成本。新组减对照，提取共同阈值，得到 λ×ΔE−ΔC。值为正时，新方案在这个阈值下净收益更高。',
 '同一效用和成本口径，阈值给定且非负。效果差为零时也可以计算。',
 '假设阈值 30 000 元/QALY，新增 0.7 QALY，多花 15 000 元。',
 '健康增量估值 30 000×0.7＝21 000 元，扣除 15 000 元得 6 000 元。',
 '示例阈值仅为教学假设。正净收益不等于节省现金，新增支付仍可能造成预算压力。',
 '=30000*0.7-15000','threshold, de, dc = 30000, .7, 15000\nprint(threshold*de-dc)','threshold <- 30000\nthreshold*0.7-15000',6000,16,'unit5_17'],
 [15,'计量经济学','一元最小二乘斜率','Ordinary least squares slope · OLS','b = Σ[(x_{i} − x̄)(y_{i} − ȳ)] / Σ(x_{i} − x̄)^{2}',
 'i 为观察单位，Σ 表示加总，x 是培训时长（小时），y 是考核分数（分），上划线表示均值。斜率 b 的单位为分/小时。',
 '在含截距的拟合直线上，培训时长每增加一小时，预测得分改变多少。',
 '固定斜率时，最小化残差平方和的截距为 ȳ−b x̄。代回后展开，平方和等于常数减去两倍斜率乘交叉离差和，再加斜率平方乘 x 离差平方和。对 b 配方即可得到最小点。',
 '含截距的一元无权重线性拟合。自变量须有变异。解释总体趋势或因果效应另需抽样和识别假设。',
 '五人的培训时长依次为 0、1、2、3、4 小时，得分为 1、4、4、6、10。',
 '均值分别为 2 与 5。交叉离差和 8＋1＋0＋1＋10＝20，时长离差平方和 4＋1＋0＋1＋4＝10。斜率 20÷10＝2 分/小时。',
 'Excel 的 SLOPE 先填 y 后填 x。培训自选时，积极性可能同时影响时长与成绩。',
 '=SLOPE({1,4,4,6,10},{0,1,2,3,4})','from statistics import mean\nx, y = [0,1,2,3,4], [1,4,4,6,10]\na, b = mean(x), mean(y)\nprint(sum((i-a)*(j-b) for i,j in zip(x,y))/sum((i-a)**2 for i in x))','x <- 0:4\ny <- c(1,4,4,6,10)\nunname(coef(lm(y ~ x))[2])',2,35,'l11'],
 [16,'因果推断','双重差分','Difference-in-differences · DiD','DID = (Y_{T,1} − Y_{T,0}) − (Y_{C,1} − Y_{C,0})',
 'Y 是人均月自付额（元/人月）。T 为政策组，C 为对照组，0 与 1 代表政策前后。差分结果仍为元/人月。',
 '先估计同期本来会发生的变化，再从政策组的实际变化里扣除。',
 '若无政策时两组平均变化相同，政策组政策后的反事实均值等于政策组原值加上对照组变化。实际均值减去这一预测，展开即得双重差分。',
 '两组两期。因果解释依赖未处理潜在结局平行趋势、无提前反应、无组间干扰和可比人群构成等假设。',
 '政策组人均月自付额从 100 元降至 80 元，对照组从 90 元降至 85 元。',
 '对照减少 5 元。政策组反事实为 100−5＝95 元，实际 80 元。估计差额 80−95＝−15 元/人月。',
 '只做政策组前后对比会得到 −20 元。仅有一个政策前时间点无法用数据检查政策前趋势。',
 '=(80-100)-(85-90)','t0, t1, c0, c1 = 100, 80, 90, 85\nprint((t1-t0)-(c1-c0))','diff(c(100,80))-diff(c(90,85))',-15,15,'l30'],
 [17,'因果推断','逆概率加权均值差','Inverse probability of treatment weighting · IPTW','w_{i} = A_{i}/e_{i} + (1 − A_{i})/(1 − e_{i})    Δ = Σ_{1}(w y)/Σ_{1}w − Σ_{0}(w y)/Σ_{0}w',
 'A 为是否治疗的零一指示，e 为给定治疗前特征的治疗概率，w 为无量纲权重，i 为个体。Σ₁、Σ₀ 分别组内求和。y 为住院天数，Δ 为加权差（天）。',
 '对在其特征下不常获得实际治疗方案的人赋予较高权重，使两组更接近同一目标总体。',
 '特征给定后，治疗者出现的概率为 e，乘 1/e 后抵消这一选择概率。对照者同理使用 1/(1−e)。分别用组内权重和归一化，再把加权均值相减。',
 '以总体平均效应为目标的组内归一化估计。要求一致性、条件可交换性、正值性与合适的评分估计，实际分析还要核查平衡。',
 '按结局和评分配对，治疗组为 (2,0.25)、(6,0.75)，对照组为 (3,0.5)、(5,0.5)。',
 '治疗权重为 4 和 4/3，加权均值为 (8＋8)÷(4＋4/3)＝3。对照权重均为 2，均值为 4。估计差为 −1 天。',
 '用同一个 1/e 给对照加权会改变目标。极端权重提示重叠不足，扩大样本量不能自动消除未测混杂。',
 '=(2/0.25+6/0.75)/(1/0.25+1/0.75)-(3/(1-0.5)+5/(1-0.5))/(1/(1-0.5)+1/(1-0.5))','def wm(y, p):\n    return sum(a/b for a,b in zip(y,p))/sum(1/b for b in p)\nprint(wm([2,6],[.25,.75])-wm([3,5],[1-.5,1-.5]))','treat <- weighted.mean(c(2,6),1/c(.25,.75))\nctrl <- weighted.mean(c(3,5),1/(1-c(.5,.5)))\ntreat-ctrl',-1,36,'unit8_15'],
 [18,'生存分析','乘积极限生存估计','Kaplan–Meier survival estimator · KM','Ŝ(t) = ∏_{tᵢ ≤ t} (1 − d_{i}/n_{i})',
 't 为考察时点，tᵢ 为各事件时点（年），n 为事件前仍在风险集的人数，d 为该时点事件数。∏ 表示连乘，Ŝ 是生存概率。',
 '要活到后一个时点，必须先活过前一个时点。每段只在仍有可能发生事件的人中计算。',
 '在第 i 个事件时点，条件生存比例为 (nᵢ−dᵢ)/nᵢ。依条件概率乘法逐段连乘，得到从起点到 t 的生存估计。',
 '统一时间零点，事件定义明确，风险集非空并满足适当的独立删失假设。这里没有延迟入组。',
 '起初 10 人。第一年 2 人发生事件，两次事件之间 1 人删失，第二年 1 人发生事件。',
 '第一段为 8/10。第二年风险集 10−2−1＝7 人，第二段为 6/7。两年生存估计 0.8×6/7≈0.6857。',
 '删失者退出后续风险集，不应在删失时当作死亡。存在竞争风险时，单一原因的累积发生概率通常不能用一减该原因的 KM 估计。',
 '=(1-2/10)*(1-1/(10-2-1))','from math import prod\nprint(prod(1-d/n for n,d in [(10,2),(7,1)]))','prod(1-c(2,1)/c(10,7))',0.6857142857142857,12,'l12'],
 [19,'生存分析','恒定风险率下的周期概率','Constant hazard conversion · Cycle probability','p(h) = 1 − (1 − p(t))^{h/t}',
 't 是原时长，h 是目标时长，单位相同。p(t) 和 p(h) 是相应期间的累计事件概率，均无量纲。',
 '先换算整段不发生事件的概率，再取补集。',
 '若瞬时风险率 r 恒定，则无事件概率为 exp(−rt)。时长换成 h 后，指数按 h/t 缩放，所以新存活概率等于原存活概率的 h/t 次方。',
 '单一事件、恒定风险率且无竞争出口。t 必须为正，h 非负，原概率介于零和一之间且小于一。',
 '一年事件概率 0.36，目标为半年概率，t＝1，h＝0.5。',
 '一年无事件概率 0.64，半年无事件概率 √0.64＝0.8，故半年发生概率 1−0.8＝0.2。',
 '直接把年概率除以二得到 0.18，反推一年概率仅 1−0.82²＝0.3276。多出口模型也不能分别独立换算后直接相加。',
 '=1-(1-0.36)^(0.5/1)','from math import expm1, log1p\nprint(-expm1(log1p(-0.36)*0.5/1))','-expm1(log1p(-0.36)*0.5/1)',0.2,29,'unit7_8'],
 [20,'预算影响分析','单年度预算增量','Annual budget impact · BIA','ΔB = N × s × (C_{1} − C_{0})',
 'N 是当年符合条件人数，s 是相对现状新增转用比例。C₀ 和 C₁ 分别为原方案和新方案人均年度支付额，ΔB 为年度预算变化（元）。',
 '先找出实际改变方案的患者规模，再乘每位转用者带来的年度净支付变化。',
 '原情景为 N×C₀，新情景为 N×[(1−s)C₀＋sC₁]。两者相减，未转用者费用抵消，剩下转用者的增量。',
 '固定人群、年度内完整暴露、单一替代方案、同一付款方与价格口径。无新增诊断、退出或其他服务变化。',
 '1 000 名符合条件者中 20% 转用，原方案每人每年支付 200 元，新方案 1 000 元。',
 '转用 200 人，每人增加 800 元。年度增支 160 000 元。全量复核为 800×200＋200×1 000−1 000×200。',
 '用新方案总费用替代增量会漏扣原方案支出。若已存在使用份额，要比较两情景份额差，不能再算全部用药者。',
 '=1000*0.2*(1000-200)','n, share, old, new = 1000, .2, 200, 1000\nprint(n*share*(new-old))','1000*0.2*(1000-200)',160000,7,'l18']
].map(([id,category,name,en,formula,symbols,intuition,derivation,conditions,input,steps,error,excel,python,r,expected,lab,course])=>({
 id,category,name,en,formula,symbols,intuition,derivation,conditions,input,steps,error,excel,python,r,expected,lab,course
}))

function formulaTypeset(s){
 return esc(s).replace(/([_^])\{([^{}]+)\}/g,(_,mark,text)=>mark==='_'?'<sub>'+text+'</sub>':'<sup>'+text+'</sup>').replaceAll('    ','<br>')
}
function formulaResults(){
 const terms=(filters.formulaQuery||'').trim().toLowerCase().split(/\s+/)
 const entries=formulas.filter(x=>{
  const text=[x.name,x.en,x.category,x.formula,x.symbols,x.intuition,x.excel].join(' ').toLowerCase()
  return (!filters.formulaCategory||x.category===filters.formulaCategory)&&terms.every(t=>text.includes(t))
 })
 const categories=[...new Set(entries.map(x=>x.category))]
 return '<p class="muted" role="status">找到 '+entries.length+' 条公式</p>'+
 (entries.length?'<div class="stack">'+categories.map(c=>panel('<h2>'+esc(c)+'</h2>'+entries.filter(x=>x.category===c).map(x=>row('formula/'+x.id,x.name,x.en)).join(''))).join('')+'</div>':panel('试试输入中文名称、英文缩写，或清除类别筛选。'))
}
function formulaBook(){
 const x=formulas.find(f=>String(f.id)===id)
 if(!x){
  const categories=[...new Set(formulas.map(f=>f.category))]
  return title('公式手册',actionLink('academy','课程','back'))+
   panel('<div class="stack"><label>检索 '+formulas.length+' 条公式<input id="formula-query" type="search" maxlength="120" placeholder="均值、ICER、DID、SLOPE…" value="'+esc(filters.formulaQuery||'')+'"></label>'+
    '<div class="actions"><select style="width:auto;flex:1" aria-label="公式分类" id="formula-category"><option value="">全部类别</option>'+categories.map(c=>'<option '+(filters.formulaCategory===c?'selected':'')+'>'+esc(c)+'</option>').join('')+'</select>'+btn('formula-clear','清除筛选')+'</div></div>')+
   '<div id="formula-results">'+formulaResults()+'</div>'
 }
 const linkedCourse=lessons.find(y=>y.id===x.course)||monographs[x.course]
 const code=(language,field)=>'<div><div class="line"><h3>'+language+'</h3>'+btn('formula-copy','复制 '+language,'','copy',field)+'</div>'+
  '<pre class="formula-code" style="white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;overflow-x:auto;user-select:text"><code id="formula-'+field+'">'+esc(x[field])+'</code></pre></div>'
 return '<div class="narrow">'+title(x.name,actionLink('formula','全部公式','back'))+
 '<div class="stack">'+panel('<div class="meta">'+esc(x.category)+' · '+esc(x.en)+'</div>'+
   '<div class="formula-math inset" id="formula-math" style="font-size:1.24rem;line-height:1.9;overflow-wrap:anywhere;max-width:100%;overflow-x:auto" role="math">'+formulaTypeset(x.formula)+'</div>'+
   '<div class="actions"><button data-action="formula-zoom" aria-controls="formula-math" aria-pressed="false">放大公式</button>'+actionLink('lab/'+x.lab,'实验复算','lab','primary')+'</div>'+
   '<p>'+esc(x.intuition)+'</p><h2>符号与单位</h2><p>'+esc(x.symbols)+'</p>')+
  panel('<h2>推导</h2><p>'+esc(x.derivation)+'</p><h2>适用条件</h2><p>'+esc(x.conditions)+'</p>')+
  panel('<h2>教学模拟</h2><p>'+esc(x.input)+'</p><div class="inset">'+esc(x.steps)+'</div><h3>易错处</h3><p>'+esc(x.error)+'</p>')+
  panel('<h2>用同一组数复算</h2><p class="muted">Excel 示例采用英文函数名和逗号参数分隔符。Python 需 3.8 或更新版本。按原始单位核对输出，近似值 '+esc(Number(x.expected.toPrecision(10)))+'。</p>'+
   '<div class="stack">'+code('Excel','excel')+code('Python','python')+code('R','r')+'</div>')+
  panel('<h2>继续学习</h2>'+row('lab/'+x.lab,labs[x.lab][0],'相关实验')+row('item/'+x.course,linkedCourse.title,'相关课程')+row('formula','返回公式手册','保留当前筛选'))+
  '</div></div>'
}
if(typeof document!=='undefined'){
 const updateFormulaSearch=()=>{
  const results=document.getElementById('formula-results')
  if(!results)return
  filters.formulaQuery=document.getElementById('formula-query').value
  filters.formulaCategory=document.getElementById('formula-category').value
  results.innerHTML=formulaResults()
 }
 document.addEventListener('input',e=>{if(e.target.id==='formula-query')updateFormulaSearch()})
 document.addEventListener('change',e=>{if(e.target.id==='formula-category')updateFormulaSearch()})
 document.addEventListener('click',async e=>{
  const b=e.target.closest('button[data-action^="formula-"]')
  if(!b)return
  if(b.dataset.action==='formula-clear'){
   const q=document.getElementById('formula-query')
   q.value='';document.getElementById('formula-category').value=''
   updateFormulaSearch();q.focus()
  }
  if(b.dataset.action==='formula-zoom'){
   const large=b.getAttribute('aria-pressed')!=='true'
   document.getElementById('formula-math').style.fontSize=large?'1.95rem':'1.24rem'
   b.setAttribute('aria-pressed',String(large));b.textContent=large?'还原字号':'放大公式'
  }
  if(b.dataset.action==='formula-copy'){
   const node=document.getElementById('formula-'+b.dataset.value)
   try{await navigator.clipboard.writeText(node.textContent);toast('已复制示例')}
   catch{
    if(!node.isConnected)return
    const range=document.createRange(),selection=window.getSelection()
    range.selectNodeContents(node);selection.removeAllRanges();selection.addRange(range)
    toast('已选中示例，请手动复制')
   }
  }
 })
}
