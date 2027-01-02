// A fixed, attributed indicator extract. Refresh separately after reviewing metadata and changes.
const oopSeries=[40.8000145,40.26554108,39.23458862,38.15951538,36.56483078,35.0892868,35.90618515,36.05041122,35.75046921,35.23001862,34.791008,34.39476395,31.6276741,32.17354584]
const oopDownload='https://api.worldbank.org/v2/en/indicator/SH.XPD.OOPC.CH.ZS?downloadformat=csv'
const sourceCredit='World Bank, World Development Indicators · WHO Global Health Expenditure Database · SH.XPD.OOPC.CH.ZS · CC BY 4.0 · China, 2010–2023 · extracted and reshaped. https://data.worldbank.org/indicator/SH.XPD.OOPC.CH.ZS'
const oopFiles={
 'china.csv':'country,year,oop_percent,source\n'+oopSeries.map((x,i)=>'CHN,'+(2010+i)+','+x+',"'+sourceCredit+'"').join('\n')+'\n',
 'extract.py':`"""Run: python extract.py input.zip
${sourceCredit}
"""
from zipfile import ZipFile
from pathlib import Path
from csv import DictReader, writer
from io import StringIO
import math, sys
with ZipFile(sys.argv[1]) as z:
    names = [n for n in z.namelist() if n.startswith('API_') and n.endswith('.csv')]
    assert len(names) == 1, names
    raw = z.read(names[0]).decode('utf-8-sig')
reader = DictReader(StringIO(raw[raw.index('"Country Name"'):]))
rows = [r for r in reader if r['Country Code']=='CHN' and r['Indicator Code']=='SH.XPD.OOPC.CH.ZS']
assert len(rows)==1, 'Check country and indicator'
data = []
for year in range(2010, 2024):
    value = rows[0][str(year)].strip()
    if not value:
        raise ValueError('Missing value for ' + str(year))
    y = float(value)
    assert math.isfinite(y) and 0 <= y <= 100
    data.append(('CHN', year, y, '${sourceCredit}'))
with Path('extracted.csv').open('w', newline='', encoding='utf8') as f:
    out = writer(f)
    out.writerow(['country','year','oop_percent','source'])
    out.writerows(data)
print('Wrote extracted.csv:', len(data))
`,
 'analyse.py':`"""Run: python analyse.py china.csv
${sourceCredit}
"""
from csv import DictReader
from statistics import mean, median
import sys
with open(sys.argv[1], encoding='utf-8-sig') as f:
    data = sorted(DictReader(f), key=lambda r: int(r['year']))
assert [int(r['year']) for r in data] == list(range(2010,2024))
assert all(r['country']=='CHN' for r in data)
y = [float(r['oop_percent']) for r in data]
assert all(0 <= v <= 100 for v in y)
print('mean %, median %, change pp, through 2022 pp, smoothed pp')
print(*[round(a,4) for a in (mean(y),median(y),y[-1]-y[0],
      y[-2]-y[0],mean(y[-3:])-mean(y[:3]))])
# Percent axis starts at zero. Print the year for every point.
with open('trend.svg','w') as f:
    f.write('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 820 310">')
    for i,v in enumerate(y):
        x = 20+i*57
        f.write(f'<rect x="{x}" y="{275-2.5*v}" width="38" height="{2.5*v}" fill="#007475"/>')
        f.write(f'<text x="{x}" y="296" font-size="12">{i+2010}</text>')
        f.write(f'<text x="{x}" y="{270-2.5*v}" font-size="12">{v:.1f}%</text>')
    f.write('</svg>')
`,
 'analyse.R':`# ${sourceCredit}
d <- read.csv("china.csv", stringsAsFactors=FALSE)
d <- d[order(d$year), ]
stopifnot(nrow(d)==14, all(d$year==2010:2023), all(d$country=="CHN"))
y <- d$oop_percent
stopifnot(is.numeric(y), all(is.finite(y)), all(y>=0 & y<=100))
answer <- c(mean(y), median(y), y[14]-y[1], y[13]-y[1], mean(tail(y,3))-mean(head(y,3)))
print(round(answer,4))
if (interactive()) plot(d$year,y, type="b", xlab="Year", ylab="OOP share (%)", ylim=c(0,50))
`,
 'analysis.tsv':'year\toop_percent\tmetric\tresult\n'+oopSeries.map((v,i)=>[2010+i,v,...([
 ['mean (%)','=AVERAGE(B2:B15)'],['median (%)','=MEDIAN(B2:B15)'],['change (pp)','=B15-B2'],['through 2022 (pp)','=B14-B2'],['smoothed (pp)','=AVERAGE(B13:B15)-AVERAGE(B2:B4)']
 ][i]||[])].join('\t')).join('\n')+'\n\n'+sourceCredit
}
function summarizeOOP(from,to){
 if(!Number.isInteger(from)||!Number.isInteger(to)||from<2010||to>2023||from>=to)throw Error('请让结束年份晚于起始年份')
 const v=oopSeries.slice(from-2010,to-2009),s=v.slice().sort((a,b)=>a-b),n=v.length
 return {values:v,mean:v.reduce((a,b)=>a+b)/n,median:(s[Math.floor((n-1)/2)]+s[Math.floor(n/2)])/2,diff:v[n-1]-v[0]}
}
function projectView(){
 if(id==='did')return policyView()
 if(id==='replication')return darthView()
 if(id==='model')return markovStudy()
 const years=oopSeries.map((_,i)=>String(2010+i))
 return '<div class="narrow">'+title('公开数据实战',actionLink('research','科研档案'))+row('project/replication','论文表 3 · 周期权重修订','C 类，复算四策略并改动支付意愿')+row('project/model','进入第二个项目 · Markov 成本效用','C 类，模拟双方案与敏感性分析')+panel(`<span class="tag">B 类 · 公开数据方法练习</span>
 <h2>中国居民直接自付支出占比如何变化？</h2>
 <p>一个地区的卫生总支出增长时，即使住户自付金额没有下降，自付占比也可能下降。本练习检验描述性假设「2023 年占比低于 2010 年」，再检查基准年和终点变化是否影响判断。它无法识别单项医保政策的因果效应。</p>
 <p>这是独立分析，未使用某篇论文的原始数据和代码。A 类代表原研究复现，C 类为模拟数据教学复算，D 类仅练习设计。</p>
 <h3>1　查阅定义，再锁定数据版本</h3>
 <p>${ext('https://data.worldbank.org/indicator/SH.XPD.OOPC.CH.ZS','世界银行 WDI 指标页')} · ${ext('https://apps.who.int/nha/database','WHO 全球卫生支出数据库')} · ${ext('https://creativecommons.org/licenses/by/4.0/','CC BY 4.0 许可')}</p>
 <p>指标 SH.XPD.OOPC.CH.ZS，分子为住户直接自付的卫生支出，分母为经常性卫生支出。百分数按 0 至 100 存储，不再乘 100。这里没有医疗账单、患者诊断或个人收入，不能据此计算灾难性卫生支出发生率。</p>
 <p>使用 ${ext(oopDownload,'官方原始压缩包')} 中的 API 主表，下载快照的更新日期为 2026-12-16，按 CHN 和指标代码唯一定位中国。把年份列转成长表，仅截取 2010 至 2023 年，2024 和 2025 为空，不能填成零。代码检查年份连续性、重复行和不合理值。在线数据未来可能修订，本页保留可复核的提取子集。</p>
 <p>字段 country 为地区代码，year 为日历年，oop_percent 为自付比例，source 保留来源与改制说明。原始数据来自 WHO，经世界银行发布。再分发时须署名并说明修改。</p>
 ${btn('oopFile','下载 14 年原值 · china.csv','primary','','china.csv')}
 <h3>2　先在手机上做一次复算</h3>
 <p>每年视作一个观察值。算术均值描述典型年度水平，不以各年支出为权重。中位数减弱极端年份影响。首尾差表示百分点变化。先选时间窗，预测符号，再核对图表。</p>
 <div class="inputs"><label>起始年<select id="oopFrom">${opts(years,'2010')}</select></label><label>结束年<select id="oopTo">${opts(years,'2023')}</select></label></div>
 <div id="oopResult" class="gap" aria-live="polite">${oopResult(2010,2023)}</div>
 <h3>3　独立运行三条分析路线</h3>
 <p>在电脑上把代码和数据保存到同一个文件夹。先比较输出，再点开代码检查变量与计算顺序。无需上传数据。</p>
 ${[
 ['extract.py','Python · 提取原表','可选。将官方 ZIP 命名为 input.zip。在文件夹内打开终端，执行 python extract.py input.zip。应写出 14 行 extracted.csv。若官方修订，比较差异后再选择版本。'],
 ['analyse.py','Python · 描述统计与出图','安装 Python 3，用命令 python analyse.py china.csv。只用标准库。要分析新下载版本，将最后一个文件名换成 extracted.csv。双击 trend.svg 检查每年读数。遇到找不到文件，确认终端目录与文件扩展名。'],
 ['analyse.R','R · 复核五项结果','安装 R，在 R 控制台用 setwd("你的文件夹路径") 切换目录，再执行 source("analyse.R")。先检查年份是否完整，再计算两个位置统计量和三种差值。交互环境会显示折线图。若类型断言失败，检查空白、百分号与小数点。'],
 ['analysis.tsv','Excel 或免费 Calc · 复算','以制表符分列导入，启用公式解析，核对 B 列为数字。D2 到 D6 依次为五项结果。选择 A1 到 B15 插入带标记折线图，以年份作横轴。不要套用百分比单元格格式，否则 40.8 会显示成 4080%。']
 ].map(([f,n,how])=>'<details><summary>'+n+'</summary><p>'+esc(how)+'</p>'+btn('oopFile','下载 '+f,'primary','',f)+'<pre>'+esc(oopFiles[f])+'</pre></details>').join('')}
 <h3>4　交叉验证与解释</h3>
 <label>按完整区间计算，2023 减 2010 是多少个百分点？<input id="projectAnswer" type="number" step="any"></label>${btn('projectCheck','核对结果')}<p id="projectFeedback" role="status"></p>
 <details><summary>实际复算输出及稳健性检查</summary>
 <p>均值 36.1456%，中位数 35.8283%。起点 40.8000%，终点 32.1735%，差 −8.6265 个百分点。若改到 2022 年结束，差为 −9.1723 个百分点。比较首尾各三年的均值，差为 −7.3681 个百分点。方向相同，但幅度依赖窗口，且 2023 年较上一年有所回升。</p>
 <p>年度值可能自相关且受核算调整影响，不把 14 年当作独立患者样本做 t 检验。下一步可将可比价格下的人均直接支出与占比并列，检查分母变化。若研究政策影响，还要另找可信对照并检验政策前趋势。</p></details>
 <h3>5　把结果写进研究档案</h3>
 <p>写一段带有起止年份、单位、数据版本和局限的结果，再设计一个需要额外数据才能回答的问题。</p>
 ${actionLink('research','建立研究档案')+actionLink('item/unit6_2','回顾均值和中位数')}`)+'</div>'
}
function oopResult(a,b){
 const z=summarizeOOP(a,b)
 return '<strong>均值 '+z.mean.toFixed(4)+'%　中位数 '+z.median.toFixed(4)+'%</strong><p>首尾差 '+z.diff.toFixed(4)+' 个百分点</p>'+
 plot([z.values],['住户自付占比（%）'],'年度从 '+a+' 至 '+b+'，纵轴从零开始。')+
 '<details><summary>逐年原值与变动</summary><div class="wide"><table><tr><th>年份</th><th>自付占比（%）</th><th>同比差（百分点）</th></tr>'+z.values.map((v,i)=>'<tr><td>'+(a+i)+'</td><td>'+v+'</td><td>'+(i?(v-z.values[i-1]).toFixed(4):'—')+'</td></tr>').join('')+'</table></div></details>'
}
document.addEventListener('change',e=>{
 if(!['oopFrom','oopTo'].includes(e.target.id))return
 try{$('#oopResult').innerHTML=oopResult(+$('#oopFrom').value,+$('#oopTo').value)}catch(e){$('#oopResult').textContent=e.message}
})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return
 if(b.dataset.action==='oopFile'&&Object.hasOwn(oopFiles,b.dataset.value))downloadText(b.dataset.value,oopFiles[b.dataset.value])
 if(b.dataset.action==='projectCheck'){
  const pass=Math.abs($('#projectAnswer').valueAsNumber-summarizeOOP(2010,2023).diff)<=.005
  $('#projectFeedback').textContent=pass?'一致。再比较剔除最后一年的差值。':'用终点减起点，结果保留负号，至少保留两位小数。'
  if(pass){me.bookmarks.lproject=cnDay();persist()}
 }
})

// Two-state simulated cohort. All costs, probabilities and thresholds are teaching assumptions.
function cohortProject(p=.14,extra=300,periods=10,rate=.03,w=10000){
 if(![p,extra,periods,rate,w].every(Number.isFinite)||p<0||p>1||rate<0||rate>1||!Number.isInteger(periods)||periods<1||periods>60||extra<0||extra>10000000||w<0||w>1e8)throw Error('死亡概率、贴现率须在 0 至 1，年数须为 1 至 60 的整数。年增费 0 至一千万元，阈值 0 至一亿元。')
 const a=Methods.cohort(periods,.2,1500,.75,rate),b=Methods.cohort(periods,p,1500+extra,.75,rate)
 const dc=b.at(-1)[7]-a.at(-1)[7],dq=b.at(-1)[8]-a.at(-1)[8],inmb=w*dq-dc
 return {a,b,dc,dq,inmb,ratio:dq?dc/dq:null,limit:extra+inmb/(b.at(-1)[8]/.75)}
}
const cohortPY=`"""Hypothetical two-state cohort for teaching only. Python 3, no packages."""
import csv
def trace(death, annual, years, rate):
    alive, cost, qaly = 1., 0., 0.
    rows = []
    for t in range(years):
        end = alive * (1 - death)
        exposure = (alive + end) / 2 / (1 + rate)**(t + .5)
        cost += annual * exposure
        qaly += .75 * exposure
        assert 0 <= end <= alive
        rows.append((t+1, alive, end, 1-end, cost, qaly))
        alive = end
    return rows
def compare(p=.14, fee=300, years=10, rate=.03, w=10000, save=False):
    assert 0<=p<=1 and fee>=0 and 0<=rate<=1 and w>=0 and 1<=years<=60
    a = trace(.20, 1500, years, rate)
    b = trace(p, 1500+fee, years, rate)
    if save:
        with open("cycles.csv", "w", newline="") as f:
            writer = csv.writer(f)
            writer.writerow(["arm","year","start","alive","dead","cum_cost","cum_qaly"])
            for arm,rows in [("A",a),("B",b)]:
                for row in rows:
                    writer.writerow([arm,*row])
    dc, dq = b[-1][4]-a[-1][4], b[-1][5]-a[-1][5]
    return dc, dq, dc/dq if dq else None, w*dq-dc
if __name__ == "__main__":
    for label, case in [("base",compare(save=True)), ("short",compare(years=5)),
                        ("undiscounted",compare(rate=0)), ("equal",compare(p=.20))]:
        print(label, case)
`
const cohortLabels=['B 年死亡概率','B 每存活年额外费用（元）','模拟年数','年贴现率（小数）','假设阈值（元/QALY）']
function cohortOutputs(values){
 const z=cohortProject(...values)
 const direction=Math.abs(z.inmb)<1e-6?'两方案净收益基本相同':z.inmb>0?'B 的净货币收益较大':'A 的净货币收益较大'
 return '<div class="inset"><strong>'+direction+'</strong><p>Δ成本 '+fmt(z.dc)+' 元　Δ效果 '+z.dq.toFixed(4)+' QALY</p><p>ICER '+(z.ratio===null?'无定义（效果相同）':fmt(z.ratio)+' 元/QALY')+'　INMB '+fmt(z.inmb)+' 元</p><p>其他输入固定时，令 INMB 为零的 B 年增费为 '+fmt(z.limit)+' 元。若临界值为负，非负增费下 B 不具净收益优势。</p></div>'+
 plot([[1,...z.a.map(t=>t[2])],[1,...z.b.map(t=>t[2])]],['A 存活比例','B 存活比例'],'从基线至第 '+values[2]+' 年末，比较状态占比。')+
 '<details><summary>复核每年状态及贴现后累计值</summary><div class="wide"><table><tr><th>年末</th><th>A 存活</th><th>B 存活</th><th>A 累计费用</th><th>B 累计费用</th><th>A 累计 QALY</th><th>B 累计 QALY</th></tr>'+z.a.map((r,i)=>'<tr><td>'+r[0]+'</td>'+[2,7,8].map(k=>'<td>'+r[k].toFixed(4)+'</td><td>'+z.b[i][k].toFixed(4)+'</td>').join('')+'</tr>').join('')+'</table></div></details>'
}
function markovStudy(){
 const defaults=[.14,300,10,.03,10000]
 return '<div class="narrow">'+title('成本效用建模实战',actionLink('project','公开数据项目'))+panel(`<span class="tag">C 类 · 自编模拟队列</span>
 <h2>更低的死亡概率值得更高的年费吗？</h2>
 <p>把同一组假想患者分别放入两种长期管理策略。假设新增生存带来的价值足以覆盖年增费，也能覆盖多活数年产生的常规费用。先预测方向，再看计算结果。</p>
 <p>方法背景可查 ${ext('https://pubmed.ncbi.nlm.nih.gov/35770931/','Alarid-Escudero 等的队列模型教程')} 和 ${ext('https://pubmed.ncbi.nlm.nih.gov/22999130/','Siebert 等关于状态转移模型的报告')}。核读范围为摘要。以下全部参数为自设教学情景，无患者数据、外部数据授权或论文复现声明，阈值不代表中国医保决策规则。</p>
 <h3>一　写出状态与计量规则</h3>
 <p>采用支付方视角，只考虑不变价直接管理费。初始全部存活，死亡吸收，不考虑新入组。每行对应一个人群平均年度，概率矩阵按「存活、死亡」排列，两行为 [1−p, p] 和 [0, 1]。A 的年死亡概率为 0.20，存活年费 1500 元。B 改变死亡概率和年费。存活效用同为 0.75，死亡后成本与效用均为零。</p>
 <p>先确认年度概率、货币基准、缺失和单位，再算每年的存活比例 S。S₀＝1，Sₜ₊₁＝Sₜ×(1−p)，死亡比例为 1−Sₜ₊₁。假定周期内均匀退出，平均存活人年近似为 (Sₜ＋Sₜ₊₁)/2，用 (1＋r)^(t＋0.5) 作分母贴现。乘年费或效用后逐年累加。</p>
 <p>手算第一年。A 年末存活 0.8，平均存活 0.9 人年，未贴现成本 1350 元，未贴现 QALY 为 0.675。B 默认平均存活 0.93 人年，未贴现成本 1674 元。两边还需除以 √1.03 才能与年度表对上。</p>
 <h3>二　运行双方案并核查矩阵</h3>
 <div class="inputs" id="modelCase">${defaults.map((v,i)=>'<label>'+cohortLabels[i]+'<input type="number" step="any" value="'+v+'"></label>').join('')}</div>
 <div class="actions">${btn('reset','恢复示例')+btn('cohortExport','导出当前结果 CSV')}</div>
 <div id="caseResults" aria-live="polite">${cohortOutputs(defaults)}</div>
 <h3>三　在电脑上独立复算</h3>
 <p>下载 Python 文件，在所在目录运行 python cohort.py。代码独立计算默认情形与三个稳健性情形，不读取上方改动。打开生成的 cycles.csv 核对 20 行记录。arm 是方案，year 是年末，start 是期初存活，alive 和 dead 是期末比例，cum_cost 和 cum_qaly 是贴现累计值。</p>
 ${btn('cohortPython','下载 cohort.py','primary')}<details><summary>查看完整代码</summary><pre>${esc(cohortPY)}</pre></details>
 <h3>四　复核并挑战假设</h3>
 <p>默认 10 年累计增量成本 2867.01 元，增加 0.7378 QALY，ICER 3885.70 元/QALY。对比净收益按 10000×ΔQALY−Δ成本计算，使用未舍入值为 4511.34 元。时限减至 5 年后为 1711.94 元，不贴现的 10 年值为 5383.96 元。对照脚本的 short 和 undiscounted 两行，解释差距来自哪里。</p>
 <p>把 B 死亡概率设为 0.20。两组健康产出相同，ICER 无定义，额外费用使 B 的净货币收益降低 1096.20 元。若把概率增到 0.21，先看两个增量的符号再解释比值。临界费用来自当前年增费加上净收益差除以 B 的贴现存活人年。</p>
 <p>本模型忽略复发、病情变化、背景死亡率随年龄的变化和参数相关性。常数死亡概率与稳定效用都需外部验证。下一步写一页研究方案，列出估计死亡概率需要的随访数据，并说明为何不能将一个短期相对风险直接作为终身转移概率。</p>
 ${actionLink('research','建立研究档案')+actionLink('lab/28','拆解单方案')+actionLink('item/unit7_9','复习矩阵乘法')}`)+'</div>'
}
const caseInputs=()=>Array.from(main.querySelectorAll('#modelCase input'),t=>t.valueAsNumber)
document.addEventListener('input',e=>{
 if(!e.target.closest('#modelCase'))return
 try{$('#caseResults').innerHTML=cohortOutputs(caseInputs())}
 catch(err){$('#caseResults').textContent=err.message}
})
document.addEventListener('click',e=>{
 const a=e.target.closest('[data-action]')?.dataset.action
 if(a==='cohortPython')downloadText('cohort.py',cohortPY)
 if(a==='cohortExport'){
  try{
   const v=caseInputs(),z=cohortProject(...v)
   const result=['scenario,p_B,fee_B,years,rate,threshold,arm,year,start,alive,dead,discount,cost,qaly,cum_cost,cum_qaly']
   for(const [arm,rows] of [['A',z.a],['B',z.b]])for(const r of rows)result.push(['teaching',...v,arm,...r.slice(0,9)].join(','))
   downloadText('model-scenario.csv',result.join('\n'))
  }catch(err){toast(err.message)}
 }
})

// Invented amounts for a balanced panel exercise. Never mix these with the published article.
const didPanel=[
 ['A',1,100,105,80],['A',0,60,65,70],
 ['B',1,90,94,78],['B',0,50,54,58],
 ['C',1,110,116,98],['C',0,70,76,78],
 ['D',1,80,85,60],['D',0,40,43,58]
]
const didFiles={
 'plans.csv':'plan,treated,early,baseline,post\n'+didPanel.map(x=>x.join(',')).join('\n')+'\n',
 'policy.py':`"""Synthetic data only. Run python policy.py plans.csv"""
from csv import DictReader
from statistics import mean
from math import isfinite
from sys import argv

pairs = {}
with open(argv[1], encoding="utf-8-sig", newline="") as f:
    for row in DictReader(f):
        key = (row['plan'].strip(), int(row['treated']))
        prices = [float(row[k]) for k in ('early','baseline','post')]
        if key in pairs or not all(isfinite(v) and v>=0 for v in prices):
            raise ValueError('Duplicate key or invalid payment')
        pairs[key] = prices
plans = list("ABCD")
if set(pairs) != {(p,t) for p in plans for t in (0,1)}:
    raise ValueError('Expected two products in each plan, A to D')

for omit in ['-'] + plans:
    keep = [p for p in plans if p!=omit]
    def gap(i):
        return mean(pairs[p,1][i]-pairs[p,0][i] for p in keep)
    placebo = gap(1)-gap(0)
    did = gap(2)-gap(1)
    print(omit, round(placebo,4), round(did,4))
`
}
function policyEstimate(omit='-'){
 if(!['-','A','B','C','D'].includes(omit))throw Error('计划编号错误')
 const series=[1,0].map(g=>{
  const group=didPanel.filter(r=>r[0]!==omit&&r[1]===g)
  return [2,3,4].map(i=>group.reduce((s,r)=>s+r[i],0)/group.length)
 })
 const [a,b]=series,diff=i=>a[i]-b[i]
 return {series,placebo:diff(1)-diff(0),did:diff(2)-diff(1)}
}
function policyReport(omit){
 const {series,placebo,did}=policyEstimate(omit),[a,b]=series,f=x=>x.toFixed(2)
 return '<div class="inset"><strong>相对变化 '+f(did)+' 元</strong>　政策前安慰剂差 '+f(placebo)+' 元</div>'+
 plot(series,['政策药','对照药'],'每月自付均值（元） · 前两期、基期、政策后')+
 '<p>政策药 '+a.map(f).join(' → ')+'。对照药 '+b.map(f).join(' → ')+'。按未舍入值，('+f(a[2]-a[1])+') − ('+f(b[2]-b[1])+') ＝ '+f(did)+' 元。先求两段变化，再解释符号。</p>'
}
function policyView(){
 return '<div class="narrow">'+title('医保政策实战',actionLink('research','科研训练'))+panel(`
 <small>C 类 · 自编模拟面板 · 可自由复制、修改用于教学</small>
 <h2>降价之后，每月自付少了多少？</h2>
 <p>四项保险计划均覆盖两种药。一种纳入谈判，另一种未纳入。如果没有谈判，两者自付差是否会保持基期水平？以固定规格三十天用量为单位，估计政策药相对对照药的平均自付变化。各计划等权，未按参保人数加权。</p>
 <h3>1　构造可比的分析表</h3>
 <p>plans.csv 的一行代表一项计划 plan 下的一种药，treated 为 1 代表政策药、0 为对照药。early、baseline、post 分别是政策前第二年、前一年和生效年对应的月自付金额，单位为元。全部金额由教学设定生成，与链接论文数据无关。</p>
 <div class="actions">${Object.keys(didFiles).map(k=>btn('didFile','下载 '+k,'','',k)).join('')}</div>
 <details><summary>核对八行原始数据和清洗代码</summary><pre>${esc(didFiles['plans.csv'])}</pre><pre>${esc(didFiles['policy.py'])}</pre></details>
 <p>保存两个文件到同一目录。在电脑终端执行 python policy.py plans.csv，无需安装第三方包。先检查计划和药物组的组合唯一、两种药齐全、三期金额非负且有限。将 D 的一行复制到末尾再运行，程序应以重复键报错。若真实资料缺少药品覆盖，先记录原因，不能把缺失自付额改成零。</p>
 <h3>2　估计与反证</h3>
 <p>在基期和生效年，用政策药指示变量、政策后指示变量及二者乘积解释金额，另含常数。四个格子的预测值等于格均值。两组各自做前后差，消去组别水平差。再相减，扣除共同变化，留下交互项系数。代码换个顺序，先在计划内取药品差，再跨期比较。平衡、等权时两种算法相同。</p>
 <label>逐一删除计划，检查估计对样本的依赖<select id="didOmit"><option value="-">保留全部计划</option>${['A','B','C','D'].map(k=>'<option value="'+k+'">排除计划 '+k+'</option>').join('')}</select></label>
 <div id="didReport" aria-live="polite">${policyReport('-')}</div>
 <p>第一列是删除的计划，短横表示全样本。第二列将基期假装成政策实施年，第三列才是主要估计。逐项比较 Python 输出和图。若删除后对照组涨幅减小，政策药看起来还会节省这么多吗？</p>
 <details><summary>手算、敏感性和结果段示范</summary>
 <p>基期政策药 100，对照药 59.5，差 40.5 元。生效年分别 79 和 66，差 13 元，相对变化 −27.5 元。更早一年相差 40 元，因此政策前安慰剂差为 0.5 元。删除 D 后主要估计约 −23.33 元，D 的对照药涨了 15 元，放大了相对降幅。</p>
 <p>可写为“模拟面板中，政策药三十天自付额较对照药相对减少 27.50 元。逐一排除计划后的估计介于 −30.00 与 −23.33 元之间。”这个范围只显示样本敏感性，不能当作置信区间。</p></details>
 <h3>3　把假设交给读者检查</h3>
 <p>因果解释要求没有政策时两组平均变化一致，且对照品种不受替代购买或同步改革冲击。一个政策前变化不足以确认平行趋势，四个计划也不足以支持常规聚类推断。下一步找更多政策前年份，按仿制药进入时间分层，再检查计划退出和受益人数加权是否改变结论。目录自付不能推出依从性。</p>
 <p>在科研档案里记录估计对象、清洗排除和一个可能推翻结论的共同冲击。随后回到英文原表，检查展示的组间差与回归交互项能否完全对上。</p>
 ${row('papers/43056120','原文精读 · Medicare 药价谈判','另一项真实研究，勿混用数值')+row('lab/15','修改四格均值')+row('research','写下设计和局限')}`)+'</div>'
}
document.addEventListener('change',e=>{
 if(e.target.id==='didOmit')$('#didReport').innerHTML=policyReport(e.target.value)
})
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-action="didFile"]'),key=button?.dataset.value
 if(button&&Object.hasOwn(didFiles,key))downloadText(key,didFiles[key])
})
