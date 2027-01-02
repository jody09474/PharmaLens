// Independent worked practicals. All inputs here are simulated.
const workshops=[
 {name:'缺失费用与真实零值',unit:'元',lesson:'unit6_2',lab:23,
 goal:'5 个教学观察值中有一个空缺和一个确认的零费用。只对费用已知者求算术均值，同时保留原始顺序。',question:'将缺失值补录为 40 元，其他数据不变。新的完整均值是多少元？',answer:120,variant:104,
 rationale:'原有效值之和是 480 元，除以 4 得 120。补录后 520÷5 得 104。以是否缺失作条件，不可用真假判断剔除 0。完整案例只描述已记录者，缺失与费用有关时仍可能有偏差。',
 py:['cost = [120, None, 0, 210, 150]','valid = [v for v in cost if v is not None]','assert valid','print(sum(valid) / len(valid))'],
 pyHelp:['None 明确标记没有记录。','列表推导逐个检查，0 也会保留。','全部缺失时停止，避免除零。','sum 求和，len 给出实际分母。'],
 r:['cost <- c(120, NA, 0, 210, 150)','ok <- !is.na(cost)','stopifnot(any(ok))','mean(cost[ok])'],
 rHelp:['用 NA 保留原向量长度。','给每个位置生成逻辑标记，感叹号表示取反。','至少有一个 TRUE 才继续。','方括号选出非缺失费用并求均值。'],
 xl:['cost','120','','0','210','150','=IF(COUNT(A2:A6)>0,AVERAGE(A2:A6),NA())'],xlHelp:'A3 留空，A4 输入数字 0。COUNT 仅计数值单元格，AVERAGE 跳过真正空白，但会保留零。修改 A3 后观察 A7。',issue:'若出现 #N/A，检查是否全空或金额被导入为文本。优先修正类型，不要直接用 0 替代。'},
 {name:'按治疗组筛选并汇总',unit:'元',lesson:'unit5_5',lab:7,
 goal:'每行是一条模拟使用记录，列为治疗组、使用数、单位成本。计算 B 组所有记录的总成本。',question:'B 组单价为 60 元的记录由 2 次更正为 5 次。更正后的 B 组总成本为多少元？',answer:300,variant:480,
 rationale:'逐行先乘数量与单价。B 组有 2×60 和 3×60，合计 300。改动第一条 B 组记录增加 3×60。总成本不是人均成本，重复就诊不能直接当作新增患者。',
 py:["records = [('A', 1, 50), ('B', 2, 60), ('B', 3, 60), ('A', 4, 50)]",'total = 0','for arm, qty, price in records:',"    if arm == 'B':","        total += qty * price",'print(total)'],
 pyHelp:['每个元组依次存组别、次数和单价。','循环前将累计金额清零。','循环时按位置拆出三个字段。','只让目标组进入下一行。','将当行费用加到累计值中。','取消缩进，输出最终合计。'],
 r:['d <- data.frame(arm=c("A","B","B","A"), qty=c(1,2,3,4), price=c(50,60,60,50))','d$cost <- d$qty * d$price','sum(d$cost[d$arm == "B"])'],
 rHelp:['用数据框让列共享同一行序。','向量按位置相乘，生成成本列。','比较运算筛选 B 组，再求和。'],
 xl:['arm\tqty\tprice\tcost','A\t1\t50\t=B2*C2','B\t2\t60\t=B3*C3','B\t3\t60\t=B4*C4','A\t4\t50\t=B5*C5','\t\tB total\t=SUMIF(A2:A5,"B",D2:D5)'],xlHelp:'将 D2 的乘法公式向下填充，行号随位置变化。D6 依据 A2 到 A5 的组别汇总同一行 D 列。更改 B3 验证。',issue:'B 组为零时检查文本是否含前后空格。SUMIF 条件范围与求和范围必须逐行对应。'},
 {name:'查表合并与重复编码检查',unit:'元',lesson:'unit5_6',lab:27,
 goal:'把两个项目的价格表与三条服务量记录按项目编码连接，计算全部费用。价格表中的编码必须唯一。',question:'价格表中咨询费由 50 改为 65 元，检验费不变。费用合计变为多少元？',answer:260,variant:320,
 rationale:'咨询共 4 次，检验 2 次。原费用 4×50＋2×30＝260。更正后只增加 4×15。一个编码连接多个单价将成倍放大资源量，需要先选定年份与规格。',
 py:["prices = [('visit', 50), ('test', 30)]","use = [('visit', 1), ('test', 2), ('visit', 3)]",'lookup = dict(prices)','assert len(lookup) == len(prices)','print(sum(lookup[k] * n for k, n in use))'],
 pyHelp:['构造编码和价格对。','服务记录允许同一编码反复出现。','将编码映射到单价。','重复键会被覆盖，所以比较转换前后的长度。','查单价、乘数量并求和，未知键将抛出 KeyError。'],
 r:['p <- c(visit=50, test=30)','k <- c("visit","test","visit")','n <- c(1,2,3)','stopifnot(!anyDuplicated(names(p)), all(k %in% names(p)))','sum(p[k]*n)'],
 rHelp:['为单价向量的元素命名。','保留项目编码的实际顺序。','数量位置与编码一一对应。','检查价表键唯一、所有服务均可连接。','按名称索引取价，然后逐行乘数量。'],
 xl:['item\tprice\tcode\tqty\tcost','visit\t50\tvisit\t1\t=IF(COUNTIF($A$2:$A$3,C2)=1,INDEX($B$2:$B$3,MATCH(C2,$A$2:$A$3,0))*D2,NA())','test\t30\ttest\t2\t=IF(COUNTIF($A$2:$A$3,C3)=1,INDEX($B$2:$B$3,MATCH(C3,$A$2:$A$3,0))*D3,NA())','\t\tvisit\t3\t=IF(COUNTIF($A$2:$A$3,C4)=1,INDEX($B$2:$B$3,MATCH(C4,$A$2:$A$3,0))*D4,NA())','\t\t\tTotal\t=SUM(E2:E4)'],xlHelp:'用 $ 锁住 A、B 两列价格表。COUNTIF 要求恰好一个匹配，MATCH 的 0 表示精确匹配，INDEX 取单价。改 B2 看 E5。',issue:'若编码重复或缺失，先修正来源表。不能把查无结果当免费，也不能简单去掉所有重复服务行。'},
 {name:'期末现金流贴现',unit:'元',lesson:'unit5_10',lab:17,
 goal:'现在支付 500 元，第 1 年末支付 1,100 元，第 2 年末支付 1,210 元。年贴现率暂设 10%，求基准时点总现值。',question:'贴现率改为 0，保持三笔现金流不变，现值是多少元？',answer:2500,variant:2810,
 rationale:'初始支出无须贴现，后两笔分别除以 1.1 和 1.21，均还原为 1000 元。零贴现时各期因子皆为一。此处利率为演示，不能代替研究指定的参考标准。',
 py:['cash = [500, 1100, 1210]','rate = 0.10','pv = [v/(1+rate)**t for t,v in enumerate(cash)]','print(round(sum(pv), 2))'],
 pyHelp:['按发生次序存现金流。','10% 写成小数。','enumerate 从 0 编号，双星号是乘方。','在求和后再对显示值四舍五入。'],
 r:['cash <- c(500,1100,1210)','rate <- .10','t <- seq_along(cash)-1','sum(cash/(1+rate)^t)'],
 rHelp:['第一项就是现在的支出。','利率与时间步长均按年。','R 默认从 1 编号，减去 1 对齐起点。','向量化计算现值并求和。'],
 xl:['year\tcash\trate\tPV','0\t500\t0.1\t=B2/(1+$C$2)^A2','1\t1100\t\t=B3/(1+$C$2)^A3','2\t1210\t\t=B4/(1+$C$2)^A4','\t\tTotal\t=SUM(D2:D4)'],xlHelp:'年序 A 列与现金流 B 列为相对引用。利率绝对引用 $C$2。把 C2 改为 0，检查 D5。',issue:'若三笔现金流都被多贴现一年，检查期初是否从零编号。用 NPV 函数时应将当前支出在函数外单独加回。'},
 {name:'决策树的概率加权',unit:'元',lesson:'unit7_4',lab:2,
 goal:'一次决策有三条互斥且穷尽的路径，概率分别为 0.6、0.3、0.1，路径总成本为 200、800、2400 元。求期望成本。',question:'将第一条路径的 0.1 概率转给第三条路径，第二条路径不动。新期望成本是多少元？',answer:600,variant:820,
 rationale:'将每条互斥路径的费用乘到达概率，三项为 120、240 和 240 元。概率转移带来的变化是 0.1×(2400−200)＝220 元。路径费用若已经包括共同起点费用，不应再次加上。',
 py:['p = [0.6, 0.3, 0.1]','cost = [200, 800, 2400]','assert len(p)==len(cost) and min(p)>=0 and abs(sum(p)-1)<1e-9','print(sum(w*c for w,c in zip(p,cost)))'],
 pyHelp:['按临床路径排序概率。','费用采用相同顺序。','检查数组等长、概率非负且总和接近一。','zip 按位置组合，再累加各贡献。'],
 r:['p <- c(.6,.3,.1)','cost <- c(200,800,2400)','stopifnot(length(p)==length(cost),all(p>=0),abs(sum(p)-1)<1e-9)','sum(p*cost)'],
 rHelp:['录入概率向量。','录入每条路径的总成本。','防止长度不等时 R 对短向量循环使用。','先逐项相乘再求和。'],
 xl:['probability\tcost','0.6\t200','0.3\t800','0.1\t2400','Expected\t=IF(AND(MIN(A2:A4)>=0,ABS(SUM(A2:A4)-1)<0.000000001),SUMPRODUCT(A2:A4,B2:B4),NA())'],xlHelp:'SUMPRODUCT 直接计算点积。IF 在概率和异常或概率为负时拒绝计算。把 A2、A4 改为 0.5 和 0.2。',issue:'只改一项会破坏概率约束。若表中包含子节点的条件概率，应先还原联合路径概率。'},
 {name:'两周期队列追踪',unit:'人',lesson:'unit7_9',lab:28,
 goal:'1000 人起始均存活，周期死亡概率固定为 0.2，死亡吸收且没有新入组。计算两个周期后的预计存活人数。',question:'若死亡概率降为 0.1，周期数与起始人数不变，期末预计存活多少人？',answer:640,variant:810,
 rationale:'第一个周期存活 800 人，第二个周期开始的风险集已变成 800 人。重复乘 0.8 后存活 640 人。新情景存活 1000×0.9²＝810 人。这是期望队列，通常不应逐周期取整。',
 py:['alive, dead = 1000, 0','p = .2','for cycle in range(2):','    flow = alive*p','    alive, dead = alive-flow, dead+flow','    assert abs(alive+dead-1000)<1e-8','print(alive)'],
 pyHelp:['设定期初状态。','使用每周期死亡概率。','执行两次状态更新。','用更新前的风险集求转移量。','同一个流量从存活中扣除，加入死亡。','检查队列总人数。','在循环结束后读取存活。'],
 r:['state <- c(1000,0)','p <- .2','P <- matrix(c(1-p,p,0,1),nrow=2,byrow=TRUE)','for(i in 1:2) state <- state %*% P','stopifnot(abs(sum(state)-1000)<1e-8)','as.numeric(state[1])'],
 rHelp:['顺序为存活、死亡。','概率按周期确定。','按行填充转移矩阵，死亡行是零和一。','行向量右乘矩阵两次。','检查两种状态的合计。','返回第一状态的单一数值。'],
 xl:['cycle\talive\tdead\tdeath probability\ttotal','0\t1000\t0\t0.2\t=B2+C2','1\t=B2*(1-$D$2)\t=C2+B2*$D$2\t\t=B3+C3','2\t=B3*(1-$D$2)\t=C3+B3*$D$2\t\t=B4+C4','result\t=B4'],xlHelp:'每行只引用上一行的状态。D2 固定，E 列每期必须保持 1000。把 D2 改为 0.1 观察最后一行。',issue:'若总数减少，检查死亡列是否忘了加上以前已死亡的人数。禁止在同一行循环引用。'},
 {name:'竞争转移的概率守恒',unit:'人',lesson:'unit7_12',lab:47,
 goal:'首个事件 A 和 B 互斥，原因别风险率恒定。1000 人观察一年，A、B 每人年风险率分别是 0.08 和 0.12。求预期先发生 A 的人数，保留到小数点后两位。',question:'只把 B 的风险率改为 0.32。仍按两位小数报告 A 的预计人数。',answer:72.51,variant:65.94,
 rationale:'共同离开概率为 1−exp(−总风险率)。A 占出口的比例从 0.4 变为 0.2。竞争出口增强会缩短处在共同风险集的时间，即使 A 的原因别风险率不变，其首次发生概率也会下降。',issue:'风险率不是年概率。切勿分别计算两种事件的独立概率再相加。确认用了 A 作分子，并只在最后一步舍入。',
 py:['from math import expm1','a, b = 0.08, 0.12','total = a + b','assert min(a,b) >= 0','leave = -expm1(-total)','first = leave*a/total if total else 0','print(round(first*1000,2))'],
 pyHelp:['expm1 在总风险率很小时更稳。','先统一为每人年。','两种原因都让队列离开。','拒绝负风险率。','取一年观察期，计算离开概率。','无出口时避免除零。','期望人数可以带小数。'],
 r:['a <- 0.08; b <- 0.12','stopifnot(all(c(a,b)>=0))','h <- a + b','pa <- if(h==0) 0 else -expm1(-h)*a/h','round(1000*pa,2)'],
 rHelp:['分别保存两个风险率。','所有输入必须非负。','求共同风险率。','按出口占比分配离开概率。','统一保留两位小数。'],
 xl:['rate_A\trate_B\ttotal\tleave\tfirst_A','0.08\t0.12\t=A2+B2\t=1-EXP(-C2)\t=IF(C2=0,0,D2*A2/C2)','people\t=ROUND(1000*E2,2)'],xlHelp:'改 B2 比较两次输出。先核验 A2 和 B2 非负。另算 D2 减 E2 可得 B 的概率，两种事件概率加未离开概率应为一。'},
 {name:'从医保核查表识别未知项',unit:'个百分点',lesson:'unit9_1',lab:49,
 goal:'某组七条药品记录按支付条件编码，Y 为已确认符合，N 为不符合，U 为待核。有没有足够证据把总体符合率确定在宽度不超过 20 个百分点的区间内？先求区间宽度，取两位小数。',question:'核实第二条记录后把 U 改成 N，其他记录不变。输入新的宽度，单位为百分点，保留两位小数。',answer:28.57,variant:14.29,
 rationale:'最乐观和最保守估计的分子只差未知记录数。最初 2/7 的记录未知，后来只剩 1/7。变化来自证据增加，不能解释为政策放宽或收紧。',issue:'区间宽度除以全部记录数。不要删除 U，也不要把空白误认为已经核实。输入百分数值时不用百分号。',
 py:['codes = "YUNYYUN"','assert codes and set(codes) <= {"Y","N","U"}','low = codes.count("Y")','high = low + codes.count("U")','print(round((high-low)*100/len(codes),2))'],
 pyHelp:['每个字符是一条记录，变式把字符串换成 YNNYYUN。','检查取值范围与非空。','下界只计确证。','上界加入全部未知者。','用同一分母换算成百分点。'],
 r:['codes <- strsplit("YUNYYUN","")[[1]]','stopifnot(length(codes)>0,all(codes %in% c("Y","N","U")))','round(100*mean(codes=="U"),2)'],
 rHelp:['把字符串拆成字符向量。','检查没有未编码值。','逻辑均值给出未知比例，乘百得到宽度。'],
 xl:['status','Y','U','N','Y','Y','U','N','width\t=ROUND(100*COUNTIF(A2:A8,"U")/ROWS(A2:A8),2)'],xlHelp:'A3 才是第二条记录。先确认 A2 到 A8 没有漏填或非法值，再用 COUNTIF 统计待核行。'},
 {name:'年度预算的替代来源',unit:'元',lesson:'unit9_3',lab:7,
 goal:'年度符合人群 10000 人，其中 2000 人转用新治疗。新方案基金年支出 12000 元，旧方案甲和乙分别为 6000 和 10000 元。转用者中来自甲的比例为 0.6，其余来自乙。求总增支。',question:'把转用者中甲的来源比例改为 0.25。若转用者总数及各方案费用不变，新的年度基金增支是多少元？',answer:8800000,variant:6000000,
 rationale:'按被替代来源计算。甲占六成时平均替代成本为 7600 元，甲占四分之一时为 9000 元。越多患者从成本较高的乙转来，每人新增的部分越小。',issue:'这里的比例只用于已经转用的 2000 人。把比例乘在全部符合者上会夸大替代人数。',
 py:['a = 0.6','assert 0 <= a <= 1','counts = [2000*a,2000*(1-a)]','increment = [12000-old for old in (6000,10000)]','print(sum(n*d for n,d in zip(counts,increment)))'],
 pyHelp:['甲在转用者中的份额。','份额介于零和一之间。','求两种来源的人数。','每个来源分别计算成本差。','配对乘积后相加。'],
 r:['a <- 0.6','stopifnot(a>=0, a<=1)','old <- weighted.mean(c(6000,10000),c(a,1-a))','2000*(12000-old)'],
 rHelp:['输入替代来源。','排除不可能的份额。','按来源加权旧方案成本。','乘转用人数得到净增支。'],
 xl:['share_A\told_A\told_B\tnew\tswitches','0.6\t6000\t10000\t12000\t2000','delta\t=E2*(D2-A2*B2-(1-A2)*C2)'],xlHelp:'A2 采用小数格式。在零和一两个极端核对结果，再输入 0.25。'},
 {name:'用净货币收益检查四方案选择',unit:'元',lesson:'unit5_17',lab:50,
 goal:'四方案使用相同视角和时限，按 45000 元每 QALY 将健康增益换算为货币价值。求净货币收益最高的方案比第二名多多少元。',question:'把比较尺度改为 48000 元每 QALY。前两名此时相差多少元？',answer:1500,variant:0,
 rationale:'基准时 C 的净收益是 40500 元，D 是 39000 元。把尺度调至 48000 后，C 和 D 的净收益都是 45000 元。差为零意味着两方案在该尺度下并列，需要结合不确定性判断。',issue:'保留并列的原始方案。若先按净收益去重，第二名会被误换为数值更低的另一种方案。',
 py:['w = 45000','data = [(10000,1),(22000,1.2),(27000,1.5),(51000,2)]','net = sorted((w*q-c for c,q in data),reverse=True)','print(net[0]-net[1])'],
 pyHelp:['比较尺度为教学假设。','每个元组先写成本，再写 QALY。','计算净收益并按从大到小排序，保留重复值。','第一项减第二项。'],
 r:['w <- 45000','q <- c(1,1.2,1.5,2)','cost <- c(10000,22000,27000,51000)','ranking <- sort(w*q-cost,decreasing=TRUE)','ranking[1]-ranking[2]'],
 rHelp:['输入每单位健康产出的比较尺度。','效果按方案排列。','保持相同的成本顺序。','向量计算后降序排序。','R 从第一位开始取数。'],
 xl:['cost\tqaly\tscale\tnmb','10000\t1\t45000\t=$C$2*B2-A2','22000\t1.2\t\t=$C$2*B3-A3','27000\t1.5\t\t=$C$2*B4-A4','51000\t2\t\t=$C$2*B5-A5','gap\t=LARGE(D2:D5,1)-LARGE(D2:D5,2)'],xlHelp:'C2 锁定比较尺度，LARGE 保留并列。四行成本和效果对应前沿实验 A 到 D。'},
 {name:'留出一家药房，实测外推误差',unit:'张/百张',lesson:'unit6_16',lab:35,
 goal:'用前四家药房拟合回访数与专窗数的直线，第五家有四个专窗，实测每百张回访十张。求实测减去留出预测的差。',question:'保持第五家完全不变。若第四家回访数从 6 改到 8，重新拟合后留出残差是多少？',answer:2.5,variant:.5,
 rationale:'训练均值从 3.75 增为 4.25，拟合斜率从 1.5 增为 2.1，四窗处预测从 7.5 增为 9.5。预测低估由 2.5 张缩小至 0.5 张。单次留出不能估计跨城市泛化能力。',issue:'预测点超过训练中最大的三个专窗，属于外推。公式范围只能选前四行数据，不要把要验证的药房放回训练集。',
 py:['from statistics import mean','x, y = [0,1,2,3], [1,4,4,6]','dx = [a - mean(x) for a in x]','b = sum(a*v for a,v in zip(dx,y)) / sum(a*a for a in dx)','pred = mean(y) + b * (4 - mean(x))','print(10 - pred)'],
 pyHelp:['引入标准库中的均值函数。','横向是专窗数，纵向是每百张回访数。','只用训练药房计算中心。','横向离均差和为零，交叉和可直接乘原始纵坐标。','在均值点基础上加上斜率乘横向距离。','用未参与训练的数据评价方向。'],
 r:['x <- 0:3','y <- c(1,4,4,6)','fit <- lm(y ~ x)','pred <- predict(fit, newdata=data.frame(x=4))','unname(10-pred)'],
 rHelp:['生成四个训练点。','填入对应的回访数。','默认保留截距，估计两参数。','新数据列名与拟合式相同。','去掉预测向量名称后返回误差。'],
 xl:['x\ty\tcentered_x','0\t1\t=A2-AVERAGE(A$2:A$5)','1\t4\t=A3-AVERAGE(A$2:A$5)','2\t4\t=A4-AVERAGE(A$2:A$5)','3\t6\t=A5-AVERAGE(A$2:A$5)','4\t10','slope\t=SUMPRODUCT(C2:C5,B2:B5)/SUMPRODUCT(C2:C5,C2:C5)','residual\t=B6-AVERAGE(B2:B5)-B7*(A6-AVERAGE(A2:A5))'],xlHelp:'C 列只对训练集中心化。B7 存斜率，B6 留出。改变第四家 B5 后检查 B8。'},
 {name:'拆开协方差分析中的共同斜率',unit:'分',lesson:'unit6_17',lab:54,
 goal:'两组各三人，基线范围有重叠。用组内中心化求校正后的教育组减常规组随访差，并用 R 的组别系数作对照。',question:'仅将常规组基线为四分者的随访从 6 改为 9，调整差还有多少分？',answer:2.5,variant:1.5,
 rationale:'这个人的基线正好等于本组均值，组内交叉和不受影响。常规组随访均值升一分，教育组相对常规组的差就少一分。',issue:'中心化必须按各自组别进行。若 R 用字符标签，先查参照水平。本例用零一编码指定方向。',
 py:['x = [2,4,6,4,6,8]','y = [5,6,10,9,13,14]','dx = [t-(4 if i<3 else 6) for i,t in enumerate(x)]','b = sum(d*v for d,v in zip(dx,y)) / sum(d*d for d in dx)','print((sum(y[3:])-sum(y[:3]))/3 - 2*b)'],
 pyHelp:['常规组在前。','前后两组顺序必须与基线相同。','组内减去各自基线平均数。','组内横向离均差合计均为零。','随访均值之差扣掉两分基线差对应的预测量。'],
 r:['d <- data.frame(g=rep(0:1,each=3), x=c(2,4,6,4,6,8))','d$y <- c(5,6,10,9,13,14)','fit <- lm(y ~ x + g,data=d)','unname(coef(fit)["g"])'],
 rHelp:['每组三人，零是常规。','按顺序加入随访。','使用平行斜率模型。','按变量名选择组别系数，避免依赖列位置。'],
 xl:['baseline\tfollowup\twithinX','2\t5\t=A2-AVERAGE(A$2:A$4)','4\t6\t=A3-AVERAGE(A$2:A$4)','6\t10\t=A4-AVERAGE(A$2:A$4)','4\t9\t=A5-AVERAGE(A$5:A$7)','6\t13\t=A6-AVERAGE(A$5:A$7)','8\t14\t=A7-AVERAGE(A$5:A$7)','slope\t=SUMPRODUCT(B2:B7,C2:C7)/SUMPRODUCT(C2:C7,C2:C7)','effect\t=AVERAGE(B5:B7)-AVERAGE(B2:B4)-B8*(AVERAGE(A5:A7)-AVERAGE(A2:A4))'],xlHelp:'C 列按组减去基线均值。B8 汇总斜率，B9 给出校正差。改 B3，留意哪一个值未改变。'},
 {name:'从条件优势比还原标准化风险差',unit:'个百分点',lesson:'unit6_18',lab:13,
 goal:'两个等权风险层基线分别为 10% 和 50%，均假设领药优势比为 2。逐层换回概率，比较目标人群平均风险。',question:'若优势比改为 3，两层比例不变，标准化风险差是多少个百分点？',answer:12.424242424242424,variant:20,
 rationale:'优势比为三时，预测概率分别为 0.25 和 0.75，平均为 0.5。常规组平均概率 0.3，两者差 20 个百分点。这里没有重新估计回归参数。',issue:'不能把两层的平均基线概率先代入非线性换算。小数尺度的风险差要乘一百才是百分点。',
 py:['odds_ratio = 2','base = [0.1,0.5]','after = [odds_ratio*p/(1-p+odds_ratio*p) for p in base]','print(100*(sum(after)-sum(base))/len(base))'],
 pyHelp:['假设不同基线水平共用一个条件比值。','建立目标人群的两个代表性风险层。','逐层按优势的定义反推概率。','分别汇总两种场景并换算单位。'],
 r:['ratio <- 2','base <- c(.1,.5)','after <- plogis(qlogis(base) + log(ratio))','100*mean(after-base)'],
 rHelp:['给定条件优势比。','风险均为零和一之间的小数。','qlogis 转到对数优势，增加对数比值后以 plogis 还原。','等权平均层内差后乘一百。'],
 xl:['baseline\tOR\tafter','0.1\t2\t=B$2*A2/(1-A2+B$2*A2)','0.5\t\t=B$2*A3/(1-A3+B$2*A3)','points\t=100*(AVERAGE(C2:C3)-AVERAGE(A2:A3))'],xlHelp:'B2 写共同优势比。两行使用相同参数、不同的基线风险。C 列是概率，不要再乘百分数格式后的显示值。'},
 {name:'按风险构成重算两部费用模型',unit:'元/人',lesson:'unit6_19',lab:55,
 goal:'低风险层占 70%，其余为高风险。各层给出费用发生概率及发生者人均费用，比较同一构成下新方案减常规的全体人均费用。',question:'低风险者占比降至 40%，高风险者相应升至 60%，其余输入不变，人均费用差为多少元？',answer:-65,variant:-230,
 rationale:'低风险层每人增支 100 元，高风险层每人节约 450 元。改构成后，0.4×100＋0.6×(−450)＝−230。群体结构变化也能改变平均费用差。',issue:'保持两种策略使用同一组权重，每一层内先乘发生概率，再加权。负值在本题表示节约。',
 py:['low = 0.7','layers = [(low,.2,1000,.25,1200),(1-low,.8,3000,.75,2600)]','delta = [w*(q*b-p*a) for w,p,a,q,b in layers]','print(sum(delta))'],
 pyHelp:['给出低风险层的目标权重。','各行按权重、常规概率、常规强度、新概率、新强度排列。','在每一层内求人均差并乘该层权重。','两层相加，仍然以参保人为分母。'],
 r:['low <- 0.7','w <- c(low,1-low)','old <- c(.2,.8)*c(1000,3000)','new_cost <- c(.25,.75)*c(1200,2600)','weighted.mean(new_cost-old,w)'],
 rHelp:['先设低风险层比例。','高风险层用一减低风险层。','计算常规下两个层的人均支出。','在同一层次顺序上代入新方案。','按目标构成对层内差加权。'],
 xl:['weight\tp_old\tmean_old\tp_new\tmean_new\tcontribution','0.7\t0.2\t1000\t0.25\t1200\t=A2*(D2*E2-B2*C2)','=1-A2\t0.8\t3000\t0.75\t2600\t=A3*(D3*E3-B3*C3)','delta\t=SUM(F2:F3)'],xlHelp:'A2 设低风险比例，A3 自动求补。核对 F 列是各层对总体差的贡献，B4 返回其和。'},
 {name:'把两地发生率放在同一年龄结构下',unit:'例/千人年',lesson:'unit6_21',lab:59,
 goal:'用年轻层六成、老年层四成的标准人时构成比较两地。每千人年甲地两层为 10、80，乙地为 20、90。求甲减乙的标化率差。',question:'甲地老年层改为每千人年 100 例，标化率差为多少？',answer:-10,variant:-2,
 rationale:'甲地新值 0.6×10＋0.4×100＝46，乙地 48。老年层差值由负转正，但合并差仍为负。',issue:'两个地区都用标准权重，年龄行顺序必须相同。数值已按千人年报告，不再乘千。',
 data:'age,w,A,B\nyoung,0.6,10,20\nold,0.4,80,90',
 py:['a = [10,80]','b = [20,90]','w = [.6,.4]','assert len(a)==len(b)==len(w) and abs(sum(w)-1)<1e-9','print(sum(p*(x-y) for p,x,y in zip(w,a,b)))'],
 pyHelp:['甲地从年轻到年老。','乙地用相同顺序。','权重用小数。','防止 zip 截断多余行或权重误填为百分数。','先求层内率差再加权，与分别标化后相减相同。'],
 r:['a <- c(10,80)','b <- c(20,90)','w <- c(.6,.4)','stopifnot(length(a)==length(b),abs(sum(w)-1)<1e-9)','weighted.mean(a-b,w)'],
 rHelp:['录入甲地。','录入乙地。','标准人时分配。','禁止不等长相减及错误的权重和。','求差的加权平均。'],
 xl:['age\tw\tA\tB\tcontribution','young\t0.6\t10\t20\t=B2*(C2-D2)','old\t0.4\t80\t90\t=B3*(C3-D3)','delta\t=IF(ABS(SUM(B2:B3)-1)<0.000000001,SUM(E2:E3),NA())'],xlHelp:'改 C3。E 列保留带符号的贡献。在 B4 先查权重，再汇总。'},
 {name:'重分配随访中开始治疗的人时',unit:'倍',lesson:'unit8_16',lab:58,
 goal:'队列原表按最终是否用药分组。最终用药组 120 人月内 3 例，未用药组 150 人月内 6 例。前一组包含 30 个尚未开始治疗且没有事件的人月。按当前状态纠正分母，求暴露与未暴露的发生率比。',question:'若用药前其实有 60 人月，纠正后的发生率比是多少？',answer:1,variant:1.75,
 rationale:'暴露人时 120−60，未暴露人时 150＋60，故 (3/60)÷(6/210)＝1.75。这个比值没有调整随时间变化的病情。',issue:'只在用药前无事件的设定下保持分子不动。总人时应始终为 270，若只减未加就漏掉随访。',
 data:'group,months,events,before_start\never,120,3,30\nnever,150,6,0',
 py:['wait = 30','on,off = 120-wait,150+wait','assert 0<=wait<120 and on+off==270','print((3/on)/(6/off))'],
 pyHelp:['待重新归类的人时。','一减一加得到新的分母。','检查暴露时间为正且总量不变。','先按人月计算两个率，再相除消去单位。'],
 r:['wait <- 30','months <- c(120,150)+c(-wait,wait)','stopifnot(wait>=0,all(months>0),sum(months)==270)','rates <- c(3,6)/months','rates[1]/rates[2]'],
 rHelp:['设定等待时间。','按当前暴露状态分配。','检查分母和总量。','事件除以人时。','用暴露率除以未暴露率。'],
 xl:['group\tmonths\tevents\twait\tcorrected','ever\t120\t3\t30\t=B2-D2','never\t150\t6\t0\t=B3+D2','IRR\t=IF(AND(D2>=0,E2>0),(C2/E2)/(C3/E3),NA())'],xlHelp:'修改 D2。E2 和 E3 同时引用它，B4 计算发生率比。'},
 {name:'筛选如何改变两组病情构成',unit:'个百分点',lesson:'unit8_12',lab:56,
 goal:'治疗和对照各有 1000 名重症、1000 名轻症。治疗组重轻症入选率为 0.8、0.2，对照为 0.6、0.4。只在入选者中计算重症比例的治疗减对照差。',question:'仅将治疗组轻症入选率改为 0.8，比例差是多少？',answer:20,variant:-10,
 rationale:'治疗组入选重症和轻症各 800 人，重症占 50%。对照重症仍占 60%，相减为 −10 个百分点。不能据此判断治疗降低了严重程度。',issue:'比较入选构成要用本组入选人数作分母，原组总数只用于生成入选数。分母为零时没有定义。',
 data:'group,severe,mild,p_severe,p_mild\ntreated,1000,1000,0.8,0.2\ncontrol,1000,1000,0.6,0.4',
 py:['mild = 0.2','groups = [(0.8,mild),(0.6,0.4)]','risk = [1000*s/(1000*s+1000*m) for s,m in groups]','print(100*(risk[0]-risk[1]))'],
 pyHelp:['指定治疗组轻症入选概率。','每行按重症、轻症排序。','入选人数等于原人数乘入选概率，在组内求占比。','从概率差转为百分点。'],
 r:['mild <- 0.2','selected <- 1000*rbind(c(.8,mild),c(.6,.4))','share <- selected[,1]/rowSums(selected)','100*(share[1]-share[2])'],
 rHelp:['修改治疗组轻症的入选概率。','两组各占一行，第一列为重症。','各行重症数除以行和。','按题设方向相减。'],
 xl:['group\tsevere\tmild\tp_severe\tp_mild\tshare','treated\t1000\t1000\t0.8\t0.2\t=B2*D2/(B2*D2+C2*E2)','control\t1000\t1000\t0.6\t0.4\t=B3*D3/(B3*D3+C3*E3)','points\t=100*(F2-F3)'],xlHelp:'仅改 E2。F2、F3 都是小数，B4 输出普通数字，勿再设为百分比格式。'}
]
const programLanguages={py:'Python',r:'R',xl:'Excel'}
function programView(){
 const no=Number(id)-1,x=workshops[no]
 const header=title('编程与数据分析',actionLink('research','科研训练'))+tabsHTML([['program','三种实现'],['program/py','Python'],['program/r','R 语言'],['program/xl','Excel'],['research/code','ICER 复算'],['project','公开数据']],'program'+(id?'/'+id:''))
 if(!x){
  const lang=Object.hasOwn(programLanguages,id)?programLanguages[id]:''
  return '<div class="narrow">'+header+panel('<h2>用同一组数据核对结果</h2><p>每个实操包含 Python、R 与 Excel 三种实现。建议先手算，再在电脑运行所选路线，最后修改输入并核对。手机可以看步骤、答题和下载。网页只校验结果，不运行你输入的代码。</p><small>教学模拟数据 · 不用于真实支付或患者决策</small>'+workshops.map((v,i)=>row('program/'+(i+1),(i+1)+'　'+v.name,(lang||'对照三种实现')+' · '+(me.bookmarks['lpractice'+i]?'已通过变式':'待练习'))).join(''))+'</div>'
 }
 const selected=Object.hasOwn(programLanguages,me.bookmarks.lsoftware)?me.bookmarks.lsoftware:'py'
 return '<div class="narrow">'+header+panel('<small>实操 '+(no+1)+' / '+workshops.length+'　·　教学模拟</small><h2>'+x.name+'</h2><p>'+esc(x.goal)+'</p><div class="inset">默认结果　'+x.answer+' '+x.unit+'</div>'+
 (x.data?'<div class="actions">'+btn('practiceData','下载模拟数据 CSV')+'</div><p>脚本内已写入同一组数值。用 CSV 逐列核对初始值，再按题意修改脚本或工作表。</p>':'')+
 Object.entries(programLanguages).map(([key,n])=>{
  const code=x[key].join('\n')
  const help=key==='xl'?'<p>将下载的 TSV 用制表符分列导入，从 A1 开始，启用公式解析。也可把下方内容复制到空表 A1。</p><p>'+esc(x.xlHelp)+'</p>':
   '<p>'+(key==='py'?'在电脑安装 Python 3 后，将下载文件放到工作目录。打开该目录的终端，执行 python practice'+(no+1)+'.py。':'安装 R 后在 R 控制台切换至文件所在目录，执行 source("practice'+(no+1)+'.R", echo=TRUE)。')+'</p><ol>'+x[key+'Help'].map((v,j)=>'<li><code>'+esc(x[key][j])+'</code><p>'+esc(v)+'</p></li>').join('')+'</ol>'
  return '<details '+(key===selected?'open':'')+'><summary>'+n+' · 展开步骤</summary><pre>'+esc(code)+'</pre><div class="actions">'+btn('programSave','下载文件','','',key)+btn('programCopy','复制','','',key)+'</div>'+help+'</details>'
 }).join('')+'<p><strong>排查错误</strong>　'+esc(x.issue)+'</p><h3>更换参数，再跑一次</h3><label>'+esc(x.question)+'<input type="number" id="variantAnswer" step="any" inputmode="decimal"></label>'+btn('variantCheck','核对答案','primary')+'<p id="variantResult" role="status"></p><details><summary>查看计算思路</summary><p>'+esc(x.rationale)+'</p></details>'+row('item/'+x.lesson,'关联课程',monographs[x.lesson].title)+row('lab/'+x.lab,'延伸实验',labs[x.lab][0])+(no+1<workshops.length?row('program/'+(no+2),'下一项',workshops[no+1].name):row('project','接着分析真实公开数据')))+'</div>'
}
if(typeof document!=='undefined')document.addEventListener('click',async e=>{
 const target=e.target.closest('a,button');if(!target)return
 const key=target.dataset.value,act=target.dataset.action
 if(target.hash?.startsWith('#program/')){
  const k=target.hash.split('/')[1]
  if(Object.hasOwn(programLanguages,k)){me.bookmarks.lsoftware=k;persist()}
 }
 if(route!=='program')return
 const n=Number(id)-1,x=workshops[n]
 if(!x)return
 if(act==='practiceData'&&x.data)downloadText('practice'+(n+1)+'.csv',x.data+'\n')
 if(act==='variantCheck'){
  const pass=Math.abs($('#variantAnswer').valueAsNumber-x.variant)<1e-7
  $('#variantResult').textContent=pass?'复算一致。'+x.rationale:'请检查改动后的参数和单位。'+x.issue
  if(pass){me.bookmarks['lpractice'+n]=cnDay();persist()}
 }
 if(!Object.hasOwn(programLanguages,key))return
 const code=x[key].join('\n')
 if(act==='programSave')downloadText('practice'+(n+1)+'.'+({py:'py',r:'R',xl:'tsv'})[key],code+'\n')
 if(act==='programCopy')try{await navigator.clipboard.writeText(code);toast('已复制')}catch{toast('请长按代码手动复制')}
})
if(typeof module!=='undefined')module.exports=workshops
