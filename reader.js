const dialogs=(h,body)=>{
 const d=$('#popup')
 d.innerHTML='<div class="line"><h2>'+esc(h)+'</h2>'+btn('dismiss','关闭')+'</div>'+body
 if(!d.open)d.showModal()
}
const inlineIndex=new Map()
for(const [i,[label]] of dictionary.entries())for(const key of label.split(' '))if(key.length>=2&&key!=='Meta')inlineIndex.set(key,i)
const termRegex=new RegExp('\\[\\d+\\]|'+Array.from(inlineIndex.keys()).sort((a,b)=>b.length-a.length).map(s=>s.replace(/[.*+?^$${}()|[\]\\]/g,'\\$&')).join('|'),'g')
function paragraph(t,x,seen){
 let tail=0,parts=[]
 for(const hit of t.matchAll(termRegex)){
  const word=hit[0],n=Number(word.slice(1,-1)),ref=x.refs[n-1]
  const i=inlineIndex.get(word)
  if(!ref&&(i==null||seen.has(i)))continue
  parts.push(esc(t.slice(tail,hit.index)))
  if(ref)parts.push('<sup>'+btn('source',word,'inline','',n-1)+'</sup>')
  else {seen.add(i);parts.push(btn('word',word,'inline','',i))}
  tail=hit.index+word.length
 }
 return '<p>'+parts.join('')+esc(t.slice(tail))+'</p>'
}
function cite([name,url,date,topic,scope,verified],i){
 return '<p>['+(i+1)+'] '+ext(url,name)+'<br><small>'+[date,topic,scope,'核验于 '+verified].map(esc).join(' · ')+'</small></p>'
}
const getMarkers=x=>new Set((me.bookmarks['lmark'+x.id]||'').split(',').filter(Boolean))
function longLesson(x){
 const sections=x.body.split(/^#(.+)$/m),names=[],html=[],marked=getMarkers(x),seen=new Set()
 for(let i=1;i<sections.length;i+=2){
  const n=String(names.length),on=marked.has(n)
  names.push(sections[i])
  html.push('<section class="part '+(on?'important':'')+'"><h2 class="lessonSection">'+esc(sections[i])+'</h2><div class="actions">'+btn('highlight',on?'已标记':'标记本节','link','',n)+btn('enlarge','放大','link','',n)+actionLink('prep/'+bridgeFor(x)+'/'+x.id,'这里看不懂','','link')+'</div>'+sections[i+1].trim().split('\n').filter(Boolean).map(t=>paragraph(t,x,seen)).join('')+'</section>')
 }
 names.push('实验、参考与课后练习')
 const order=learningOrder(),j=order.indexOf(x),prev=order[j-1],next=order[j+1]
 return `<div class="inset"><strong>学习目标</strong><p>${esc(x.goal)}</p><small>正文 ${x.count} 字 · 约 ${Math.ceil(x.count/220)} 分钟 · 练习另计 · ${x.questions.length} 题</small></div>
 <details><summary>前置阅读与关联课程</summary>${linked(x.base)}</details>${mentor(x)}
 <div class="readerTools"><progress id="readMeter" aria-label="正文阅读位置" max="1" value="0"></progress><div class="actions">${btn('contents','目录')+btn('font','字号')+btn('leading','行距')+btn('focus','专注')+btn('write','笔记')+actionLink('formula','公式')}</div></div>
 <details id="contents"><summary>本课目录</summary><input type="search" placeholder="搜索章节及正文" aria-label="搜索章节及正文" id="chapterSearch"><div class="stack">${names.map((t,j)=>btn('heading',(marked.has(String(j))?'★ ':'')+t,'link','',j)).join('')}</div></details>
 <div id="reader">${html.join('')}</div>
 <h2 class="lessonSection">交互练习</h2>${row('lab/'+x.lab,labs[x.lab][0],'调整教学参数，再回到本课',tile('lab'))}
 ${workshops.map((w,i)=>w.lesson===x.id?row('program/'+(i+1),w.name,'Python、R 和 Excel 实操'):'').join('')}
 ${closeReads.filter(p=>p.lesson===x.id).map(p=>row('papers/'+p.pmid,p.title,'相关英文精读 · '+p.journal)).join('')}
 <h2>参考与证据</h2>${x.refs.map(cite).join('')}<small>课内自设数字仅用于教学。文献及原始数据请按标示范围核查。</small>
 <h2>课后练习</h2>${quizHTML(forUnit(x))}
 <div class="gap">${prev?row('item/'+prev.id,'上一课',prev.title):''}${next?row('item/'+next.id,'下一课',next.title):''}${actionLink('path','返回学习路径')}</div>`
}
let positionDelay
function rememberPosition(){
 if(!$('#reader')||!current()?.keys)return
 const key='loc'+id,y=String(Math.max(0,Math.round(scrollY)))
 if(me.bookmarks[key]!==y){me.bookmarks[key]=y;persist()}
}
function setReader(restore){
 const node=$('#reader')
 node.style.setProperty('--reading',[17,19,21,23][+me.bookmarks.lfont||0]+'px')
 node.style.setProperty('--leading',[1.95,2.25,1.65][+me.bookmarks.lleading||0])
 if(restore)scrollTo(0,Number(me.bookmarks['loc'+id])||0)
 updateMeter()
}
function updateMeter(){
 const node=$('#reader')
 if(node)$('#readMeter').value=Math.min(1,Math.max(0,(innerHeight/2-node.getBoundingClientRect().top)/node.offsetHeight))
}
window.addEventListener('scroll',()=>{
 if(!$('#reader'))return
 updateMeter()
 clearTimeout(positionDelay);positionDelay=setTimeout(rememberPosition,250)
},{passive:true})
window.addEventListener('pagehide',rememberPosition)
document.addEventListener('visibilitychange',()=>{if(document.hidden)rememberPosition()})
document.addEventListener('input',e=>{
 if(e.target.id==='chapterSearch'){
 const q=e.target.value.trim().toLowerCase(),parts=main.querySelectorAll('.part')
 main.querySelectorAll('[data-action=heading]').forEach((b,i)=>{b.hidden=!(parts[i]||b).textContent.toLowerCase().includes(q)})
 }
 if(e.target.id==='dial'){
  const el=main.querySelectorAll('#labForm input')[+$('#whichInput').value]
  el.value=e.target.value
  calc()
 }
})
document.addEventListener('change',e=>{if(e.target.id==='whichInput')setRange()})
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]');if(!b)return
 const k=b.dataset.value,act=b.dataset.action
 switch(act){
 case 'contents':$('#contents').open=true;$('#contents').scrollIntoView();break
 case 'font':case 'leading':{
  const key='l'+act
  me.bookmarks[key]=String(((+me.bookmarks[key]||0)+1)%(act==='font'?4:3))
  persist();setReader(false);break
 }
 case 'focus':b.textContent=document.body.classList.toggle('concentrate')?'退出专注':'专注';break
 case 'write':$('#note').scrollIntoView({block:'center'});$('#note').focus();break
 case 'highlight':{
  const m=getMarkers(current())
  if(m.has(k))m.delete(k);else m.add(k)
  me.bookmarks['lmark'+id]=[...m].join(',');persist()
  b.closest('section').classList.toggle('important',m.has(k));b.textContent=m.has(k)?'已标记':'标记本节'
  const heading=main.querySelectorAll('[data-action=heading]')[+k]
  heading.textContent=(m.has(k)?'★ ':'')+heading.textContent.replace(/^★ /,'');break
 }
 case 'dismiss':$('#popup').close();break
 case 'enlarge':{
  let part=main.querySelectorAll('.part')[+k]
  dialogs(part.querySelector('h2').textContent,'<div class="bigText">'+Array.from(part.querySelectorAll('p'),p=>'<p>'+esc(p.textContent)+'</p>').join('')+'</div>');break
 }
 case 'source':dialogs('引用范围',cite(current().refs[+k],+k));break
 case 'word':{
  const [n,en,d,i,unit]=dictionary[+k]
  const long=unit&&monographs[unit],math=long&&formulas.find(f=>f.course===unit)
  const tools=long?'<div class="actions gap">'+actionLink('prep/'+bridgeFor(long)+'/'+(current()?.keys?current().id:unit),'预科补习')+actionLink('lab/'+long.lab,labs[long.lab][0])+(math?actionLink('formula/'+math.id,math.name):'')+'</div>':''
  dialogs(n,'<small>'+esc(en)+'</small><p>'+esc(d)+'</p>'+actionLink('deck/'+k,'抽认卡')+actionLink('item/l'+i,'关联短课')+(unit?actionLink('item/'+unit,'长课详解'):'')+tools);break
 }
 case 'zoomPlot':dialogs('实验结果','<div class="wide enlarged">'+$('#output').innerHTML+'</div>');break
 case 'exportLab':{
  const [name,,names,,,note]=labs[id]
  const inputs=Array.from(main.querySelectorAll('#labForm input'),(el,i)=>names.split('|')[i]+'　'+el.value)
  downloadText(name+'.txt',[name,'教学演示，不能作为临床或支付依据。',note,...inputs,$('#output').innerText].join('\n'));break
 }
 }
})
function experimentTools(names,values){
 return '<details id="experiment"><summary>改变一个参数会发生什么？</summary><label>固定其他参数，选择要改变的一项<select id="whichInput">'+names.split('|').map((n,i)=>'<option value="'+i+'">'+esc(n)+'</option>').join('')+'</select></label><input type="range" id="dial" aria-label="调整参数"><small id="compareValue"></small><p>先预测方向，再沿下方计算步骤检查是哪一个乘数、分母或约束发生变化。滑杆围绕示例值取范围，完整探索可直接输入数字。</p></details><div class="actions">'+btn('zoomPlot','放大结果')+btn('exportLab','导出结果')+'</div>'
}
function setRange(){
 const j=+$('#whichInput').value,v=labs[id][3][j],dial=$('#dial'),unit=labs[id][2].split('|')[j]
 const prob=/概率|比例|评分|灵敏度|特异度|患病率|风险$|稳定到|进展到|生存率|效用|0–1/.test(unit)||v>0&&v<1
 const range=Math.max(2,Math.abs(v)*2)
 dial.min=prob?0:v<0?-range:0;dial.max=prob?1:range
 dial.step=prob?.005:Number.isInteger(v)?1:range/100
 if(+id===57&&j===4){dial.max=3;dial.step=.01}
 if(+id===57&&j===5){dial.max=6;dial.step=1}
 if(+id===53){dial.max=[60,50,40][j];dial.step=1}
 if(+id===52&&j===3){dial.max=6;dial.step=1}
 dial.dataset.ready='1'
 updateSliders(Array.from(main.querySelectorAll('#labForm input'),x=>x.valueAsNumber))
}
function updateSliders(values){
 const dial=$('#dial')
 if(!dial.dataset.ready)return setRange()
 const j=+$('#whichInput').value,v=labs[id][3][j]
 dial.value=values[j]
 $('#compareValue').textContent='默认 '+v+' → 当前 '+values[j]+'　变化 '+fmt(values[j]-v)
}
