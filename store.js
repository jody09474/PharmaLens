let hasPrevious=false,db,networkError='',data={items:[],sources:{},archive:{},today:[],journals:[]}
const cnDay=(offset=0)=>new Date(Date.now()+8*3600000+offset*86400000).toISOString().slice(0,10)
const initial=()=>({schema:4,mistakes:{},memory:{},work:{},minutes:45,bookmarks:{},marks:[],notes:{},log:[],quiz:{},plan:[10,10,25,60],links:{},journals:null,theme:'auto'})
let me=initial()
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const validId=x=>typeof x==='string'&&/^(?:[0-9]{1,12}|(?:unit|exercise|flash|work|ema|epar|nh|usapp|press|lilly|biogen|fda|ukTA|dive|NCT|ct|l|t)[a-zA-Z0-9_-]{1,68})$/.test(x)
const validDay=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x
const validList=(x,check)=>Array.isArray(x)&&x.length<20000&&x.every(check)
const dictOK=(x,check)=>plain(x)&&Object.entries(x).every(([k,v])=>validId(k)&&check(v))
function validateUser(x){
 if(x?.schema===2)x={...x,schema:3,work:{},bookmarks:{},minutes:Array.isArray(x.plan)?x.plan.slice(0,3).reduce((a,b)=>a+b,0):0}
 if(x?.schema===3)x={...x,schema:4,memory:{},mistakes:{}}
 const short=v=>typeof v==='string'&&v.length<=12000
 if(!Number.isInteger(x?.minutes)||x.minutes<3||x.minutes>720||
   !dictOK(x?.work,w=>plain(w)&&short(w.title)&&validDay(w.date)&&plain(w.fields)&&Object.entries(w.fields).every(([k,v])=>/^f[0-9]{1,2}$/.test(k)&&short(v))&&(!w.paper||validId(w.paper)))||
   !dictOK(x?.bookmarks,short))throw Error('学习档案格式无效')
 if(!plain(x)||Object.keys(x).some(k=>!Object.hasOwn(initial(),k))||x.schema!==4||!dictOK(x.mistakes,short)||!dictOK(x.memory,q=>plain(q)&&validDay(q.last)&&q.ease>=1.3&&Number.isFinite(q.ease)&&Number.isSafeInteger(q.days)&&q.days>=0&&q.days<=3650&&Number.isSafeInteger(q.dates)&&q.dates>=0)||!validList(x.marks,validId)||
 !dictOK(x.notes,t=>typeof t==='string'&&t.length<=12000)||!dictOK(x.links,v=>validList(v,validId))||
 !validList(x.log,v=>Array.isArray(v)&&v.length===3&&validDay(v[0])&&validId(v[1])&&['阅读','答对','答错'].includes(v[2]))||
 !dictOK(x.quiz,q=>plain(q)&&Object.keys(q).length===4&&[q.right,q.total,q.streak].every(n=>Number.isSafeInteger(n)&&n>=0)&&q.total>=q.right&&q.streak<=q.right&&validDay(q.due))||
 !validList(x.plan,n=>Number.isInteger(n)&&n>0&&n<=240)||x.plan.length!==4||
 !(x.journals===null||validList(x.journals,n=>typeof n==='string'&&n.length<200))||
 !['dark','light','auto'].includes(x.theme))throw Error('备份格式或内容不符合要求，原记录未更改')
 return x
}
function openDB(){
 return new Promise((resolve,reject)=>{
  let req=indexedDB.open('pharmalens',2)
  req.onupgradeneeded=()=>{
   if(!req.result.objectStoreNames.contains('papers'))req.result.createObjectStore('papers',{keyPath:'id'})
   req.result.createObjectStore('local')
  }
  req.onsuccess=()=>{db=req.result;db.onversionchange=()=>db.close();resolve()}
  req.onerror=req.onblocked=()=>reject(Error('数据库不可用'))
 })
}
function read(key,legacy=false){
 return new Promise((ok,bad)=>{
  let q=legacy?db.transaction('papers').objectStore('papers').getAll():db.transaction('local').objectStore('local').get(key)
  q.onsuccess=()=>ok(q.result);q.onerror=()=>bad(q.error)
 })
}
function write(key,value,clearOld=false){
 return new Promise((ok,bad)=>{
  if(!db)return bad(Error('存储不可用'))
  let t=db.transaction(clearOld?['local','papers']:['local'],'readwrite')
  if(clearOld){
    t.objectStore('papers').clear()
    for(const k of ['user','academy','snapshots','previousImport'])t.objectStore('local').delete(k)
    t.objectStore('local').delete('beforeUpgrade')
  }
  t.objectStore('local').put(value,key)
  t.oncomplete=ok;t.onerror=t.onabort=()=>bad(Error('写入失败，请检查可用空间'))
 })
}
async function restore(){
 try{
  await openDB()
  let current=await read('profile')
  if(!current){
   const v2=await read('academy')
   if(v2){
    current=validateUser(v2)
    await write('profile',current)
   }
  }
  if(!current){
    const old=await read('user')
    const rows=old?[]:await read('',true)
    if(old||rows.length){
      const original=old||{...initial(),marks:rows.map(x=>String(x.id)).filter(validId)}
      current=validateUser(original)
      if(!await read('beforeUpgrade'))await write('beforeUpgrade',original)
      await write('profile',current)
    }
  }
  hasPrevious=!!await read('beforeUpgrade')
  if(current)me=validateUser(current)
  else {let rows=await read('',true);me.marks=rows.map(x=>String(x.id)).filter(validId);await write('profile',me)}
  try{
   const points=await read('snapshots')||[]
   if(points[0]?.day!==cnDay()&&current)await write('snapshots',[{day:cnDay(),data:me},...points].slice(0,5))
  }catch{networkError='未能建立本地恢复点，请导出备份'}
 }catch{
  try{
    const points=await read('snapshots')||[]
    const good=points.find(p=>{try{validateUser(p.data);return true}catch{return false}})
    const old=good?.data||await read('academy')||await read('user')
    me=validateUser(old)
    await write('profile',me)
    networkError='已回退到最近可用的个人档案'
  }catch{db=null}
 }
 try{if(db){let old=await read('feed');if(checkFeed(old))data=old}}catch{}
}
function persist(){write('profile',me).catch(()=>toast('未能保存，请先导出备份并检查浏览器存储'))}
function record(id,type){
 if(type==='阅读'&&me.log.some(([d,i,t])=>d===cnDay()&&i===id&&type===t)){
  if(index.get(id)?.kind==='课程'){me.bookmarks.lastLesson=id;persist()}
  return
 }
 if(type==='阅读'&&index.get(id)?.kind==='课程')me.bookmarks.lastLesson=id
 me.log.push([cnDay(),id,type]);me.log=me.log.slice(-6000);persist()
}
function answer(id,correct){
 let q=me.quiz[id]||{total:0,streak:0,right:0}
 q.total++;q.streak=correct?q.streak+1:0;q.right+=Number(correct)
 const old=me.memory[id]||{ease:2.5,days:0,dates:0}
 const dates=correct?old.dates+Number(old.last!==cnDay()||!old.days):0
 const days=correct?(old.last===cnDay()&&old.days>0?old.days:q.streak<=1?1:old.days<=1?6:Math.min(3650,Math.round(old.days*old.ease))):0
 const delta=correct?1:3
 const ease=Math.max(1.3,old.ease+.1-delta*(.08+delta*.02))
 me.memory[id]={last:cnDay(),days,ease,dates}
 q.due=cnDay(days)
 me.quiz[id]=q;record(id,correct?'答对':'答错')
}
function downloadBackup(value=me){
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify(value)],{type:'application/json'}))
 a.download='PharmaLens-个人备份-'+cnDay()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6000)
}
async function replaceUser(file){
 try{
  if(file&&file.size>64000000)throw Error('文件过大')
  let next=file?validateUser(JSON.parse(await file.text())):initial()
  const merge=file&&$('#combine')?.checked
  if(merge)next=mergeProfile(me,next)
  if(!confirm(file?(merge?'合并预览 · ':'覆盖预览 · ')+'恢复后将有 '+next.marks.length+' 个收藏、'+Object.keys(next.notes).length+' 条笔记、'+Object.keys(next.work).length+' 份研究档案、'+next.log.length+' 次活动。确定恢复吗？':'清除本设备的收藏、笔记、进度、历史、选题、设置及本机备份？此操作无法撤销，请先导出备份。'))return
  if(file)await write('previousImport',me)
  await write('profile',next,!file);if(!file)hasPrevious=false;me=next;draw();toast(file?'已恢复备份':'已清除个人记录')
 }catch(e){toast(e instanceof SyntaxError?'无法解析备份，原记录未更改':e.message)}
}
const hosts=['api.fda.gov','www.ema.europa.eu','www.accessdata.fda.gov','investor.lilly.com','investors.biogen.com','www.nhsa.gov.cn','clinicaltrials.gov','www.fda.gov','pubmed.ncbi.nlm.nih.gov','www.nice.org.uk','www.biopharmadive.com']
function trusted(u){try{let x=new URL(u);return x.protocol==='https:'&&!x.username&&!x.password&&hosts.includes(x.host)}catch{return false}}
function checkFeed(d){
 const timestamp=t=>typeof t==='string'&&Number.isFinite(Date.parse(t))
 const strings=a=>validList(a,v=>typeof v==='string')
 return d?.schema===2&&timestamp(d.checked_at)&&timestamp(d.updated_at)&&plain(d.sources)&&Object.values(d.sources).every(s=>plain(s)&&trusted(s.url)&&typeof s.name==='string')&&
  validList(d.journals,x=>strings(x)&&x.length===3)&&plain(d.archive)&&Object.entries(d.archive).every(([k,v])=>validDay(k)&&validList(v.ids,validId)&&(!v.week||validList(v.week,validId))&&timestamp(v.at))&&
  validList(d.today,validId)&&d.items?.length>0&&validList(d.items,x=>validId(x.id)&&trusted(x.url)&&typeof x.title==='string'&&x.title.length>0&&x.title.length<=1200&&
  typeof x.date==='string'&&/^\d{4}(-\d\d){0,2}$/.test(x.date)&&['政策','行业','论文'].includes(x.kind)&&Object.hasOwn(d.sources,x.source)&&strings(x.tags)&&(!x.versions||validList(x.versions,plain)))
}
let pending=false
async function refresh(manual=false){
 if(pending)return
 if(!navigator.onLine){notice();if(manual)toast('离线中，联网后将自动刷新');return}
 if(window.snapshot||location.protocol==='file:'){networkError='本地快照模式';notice();return}
 pending=true
 let ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),10000)
 try{
  const res=await fetch('./data/feed.json',{cache:'no-store',signal:ctrl.signal})
  if(!res.ok)throw Error()
  let next=await res.json()
  if(!checkFeed(next))throw Error()
  if(data.checked_at&&next.checked_at<data.checked_at)throw Error()
  const changed=next.checked_at!==data.checked_at
  networkError=''
  if(changed){
    data=next;reindex()
    if(db)await write('feed',data).catch(()=>toast('快照未能写入，离线阅读可能受影响'))
    if(!main.querySelector('textarea:focus,input:focus,#note,#labForm,#workspace,#exam,.flash,#replicate,#workTitle,#courseText')||!nav.innerHTML)draw(false)
  }
  if(manual)toast(changed?'已载入最新发布的快照':'已是当前发布版本，手机刷新不会触发采集')
 }catch{networkError='快照读取失败，保留上次内容';if(manual)toast(networkError)}
 finally{clearTimeout(timer);pending=false;notice()}
}

function mergeProfile(local,other){
 const out=JSON.parse(JSON.stringify(local))
 out.marks=[...new Set([...local.marks,...other.marks])]
 const combine=(a,b)=>!a?b:!b||a===b||a.endsWith('\n\n'+b)?a:a+'\n\n'+b
 for(let [k,v] of Object.entries(other.notes))out.notes[k]=combine(out.notes[k],v)
 for(let [k,v] of Object.entries(other.links))out.links[k]=[...new Set([...(out.links[k]||[]),...v])]
 for(let [k,v] of Object.entries(other.work)){
   if(!out.work[k])out.work[k]=v
   else if(JSON.stringify(v)!==JSON.stringify(out.work[k])){
     let n=1
     while(out.work[k+'_'+n]&&JSON.stringify(out.work[k+'_'+n])!==JSON.stringify(v))n++
     out.work[k+'_'+n]=v
   }
 }
 for(let [k,q] of Object.entries(other.quiz)){
  const old=out.quiz[k]
  if(!old||q.total>old.total||q.total===old.total&&other.memory[k]?.last>out.memory[k]?.last){
   out.quiz[k]=q
   if(other.memory[k])out.memory[k]=other.memory[k];else delete out.memory[k]
  }
 }
 out.mistakes={...other.mistakes,...local.mistakes}
 out.bookmarks={...other.bookmarks,...local.bookmarks}
 const freq={}
 for(const v of local.log)freq[v]=(freq[v]||0)+1
 for(const v of other.log)if(freq[v])freq[v]--;else out.log.push(v)
 out.log.sort((a,b)=>a[0].localeCompare(b[0]))
 out.log=out.log.slice(-6000)
 return validateUser(out)
}
function backupTools(){
 const reminder=!me.bookmarks.llastExport||me.bookmarks.llastExport<cnDay(-7)
 return panel('<h2>本地恢复点</h2><p>每天首次打开时保留一份已有档案，最近五天滚动保存。清除站点数据会同时删除本地恢复点和学习记录。'+(reminder?'建议本周导出 JSON 到安全位置，换机时可用同一文件导入。':'最近导出于 '+esc(me.bookmarks.llastExport))+'</p><div class="actions" id="snapshots"></div><div class="actions">'+btn('exportCsv','学习记录 CSV')+btn('exportMd','笔记 Markdown')+actionLink('offline','课程下载与容量')+'</div><label class="choice"><input type="checkbox" id="combine">合并备份与本机记录（默认覆盖）</label><small>合并时收藏去重，同题保留答题次数较多的一侧，活动按日期、项目和结果取较多次数。同条不同笔记拼接，冲突课题分开保存，采用本机设置。超长内容会拒绝导入。</small>')
}
async function listSnapshots(){
 if(!db)return
 const rows=await read('snapshots')||[],old=await read('academy')
 if($('#snapshots'))$('#snapshots').innerHTML=(old?btn('second','导出 2.0 原档'):'')+rows.map(({day},i)=>btn('recover','恢复至 '+day,'','',i)).join('')+(!rows.length?'<small>下次跨日打开将生成恢复点</small>':'')
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-action]')
 if(!b)return
 try{
 switch(b.dataset.action){
 case 'second':downloadBackup(await read('academy'));break
 case 'recover':{
  const point=(await read('snapshots'))[+b.dataset.value]
  await replaceUser(new Blob([JSON.stringify(point.data)]));break
 }
 case 'exportCsv':downloadText('学习历史.csv','\ufeff日期,内容编号,行为\r\n'+me.log.map(v=>v.join(',')).join('\r\n'));break
 case 'exportMd':downloadText('PharmaLens-笔记.md',Object.entries(me.notes).map(([k,n])=>'## '+(index.get(k)?.title||k)+'\n\n'+n.replaceAll('<','&lt;')).join('\n\n'));break
 case 'restart':location.reload();break
 }
 }catch{toast('无法读取恢复点，请先导出当前备份')}
})
