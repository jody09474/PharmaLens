// Build the user-facing audit files from current sources. No profile data is read.
const fs=require('node:fs'),vm=require('node:vm')
const {summary,all,ctx}=require('./build.cjs')
const catalog=JSON.parse(fs.readFileSync('COURSE_PROGRESS.json','utf8'))
require('node:assert/strict').deepEqual(catalog.summary,JSON.parse(JSON.stringify(summary)))
const feed=JSON.parse(fs.readFileSync('data/feed.json','utf8'))
const src=Object.entries(feed.sources).map(([id,v])=>({id,...v}))
const head={asOf:feed.checked_at,itemCount:feed.items.length,enabled:src.filter(x=>x.enabled).length,successful:src.filter(x=>x.enabled&&x.success&&!x.error).length,journals:feed.journals.length,sources:src}
fs.writeFileSync('SOURCE_STATUS.json',JSON.stringify(head,null,2)+'\n')
const refs=all.flatMap(x=>x.refs),short=ctx.lessons.length,old=all.filter(x=>x.questions.some(q=>q.type==='B'))
const newChapters=all.filter(x=>!old.includes(x))
const text=f=>fs.readFileSync(f+'.js','utf8')
const ext=vm.runInNewContext(['formulas','planner','papers'].map(text).join('\n')+'\n;({formula:formulas.length,tutorial:tutorials.length,paper:closeReads.length})',{document:{addEventListener(){}}})
const training=require('../programming.js').length
const rows=catalog.rows.filter(x=>x.hanzi>0)
const notes=[
 '# PharmaLens 3.0 · 课程及题库明细','',
 '此清单由 scripts/report.cjs 从实际正文、题库和公开资料生成。入库数不等于发布状态，正式发布记录另见 TEST_REPORT.md。','',
 '共 '+summary.released+' / '+summary.planned+' 节正式课（'+summary.percent+'%），正文 '+summary.hanzi.toLocaleString('en-US')+' 个汉字。相较 2.0 净增 '+newChapters.length+' 节和 '+(summary.questions-87)+' 道题，未收录目录项 '+(summary.planned-summary.released)+' 节。','',
 '| 模块 | 有正文 | 目标 | 完成率 | 配套题 |','| --- | ---: | ---: | ---: | ---: |',
 ...summary.modules.map(([name,n,total],i)=>'| '+name+' | '+n+' | '+total+' | '+(100*n/total).toFixed(2)+'% | '+rows.filter(r=>r.module===i+1).reduce((v,r)=>v+r.questions,0)+' |'),
 '','长课 '+(summary.questions-short)+' 题，短课 '+short+' 题，总计 '+summary.questions+' 题。其中二选一 '+summary.types.B+' 道，四选一 '+summary.types.S+' 道，多选 '+summary.types.M+' 道，数值与单位 '+summary.types.N+' 道。另有 '+ext.tutorial+' 篇补习短讲，'+summary.dictionary+' 条术语，'+summary.labs+' 组实验，'+ext.formula+' 条公式，'+ext.paper+' 篇论文精读，'+training+' 个三软件实操。变式不重复计入正式题库。','',
 '引用共 '+refs.length+' 条，按网址去重后 '+new Set(refs.map(t=>t[1])).size+' 个。覆盖范围随条目标注，未经独立专家审稿。','',
 '## 本次新增课程','',
 '| 编号 | 课程与原站入口 | 正文汉字 | 解析题 | 引用 |','| --- | --- | ---: | ---: | ---: |',
 ...rows.filter(r=>newChapters.some(c=>c.id===r.id)).map(r=>'| '+r.id.slice(4).replace('_','.')+' | ['+r.title+'](https://jody09474.github.io/PharmaLens/#item/'+r.id+') | '+r.hanzi+' | '+r.questions+' | '+r.references+' |'),
 '','## 2.0 保留并增补的长课','',
 ...rows.filter(r=>old.some(c=>c.id===r.id)).map(r=>'- '+r.title+'，'+r.hanzi+' 字，'+r.questions+' 题，'+r.references+' 条引用。'),'']
fs.writeFileSync('COURSES.md',notes.join('\n'))
console.log([head.asOf,head.successful,head.enabled,summary.released,newChapters.length,summary.questions,summary.hanzi])
