let hasPrevious=false,db,networkError='',data={items:[],sources:{},archive:{},today:[],journals:[]}
const cnDay=(offset=0)=>new Date(Date.now()+8*3600000+offset*86400000).toISOString().slice(0,10)
const initial=()=>({schema:3,work:{},minutes:45,bookmarks:{},marks:[],notes:{},log:[],quiz:{},plan:[10,10,25,60],links:{},journals:null,theme:'auto'})
let me=initial()
const plain=x=>!!x&&typeof x==='object'&&!Array.isArray(x)
const validId=x=>typeof x==='string'&&/^(?:[0-9]{1,12}|(?:unit|exercise|flash|work|ema|epar|nh|usapp|press|lilly|biogen|fda|ukTA|dive|NCT|ct|l|t)[a-zA-Z0-9_-]{1,68})$/.test(x)
const validDay=x=>typeof x==='string'&&/^\d{4}-\d\d-\d\d$/.test(x)&&!isNaN(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x
const validList=(x,check)=>Array.isArray(x)&&x.length<20000&&x.every(check)
const dictOK=(x,check)=>plain(x)&&Object.entries(x).every(([k,v])=>validId(k)&&check(v))
function validateUser(x){
 if(x?.schema===2)x={...x,schema:3,work:{},bookmarks:{},minutes:Array.isArray(x.plan)?x.plan.slice(0,3).reduce((a,b)=>a+b,0):0}
 const short=v=>typeof v==='string'&&v.length<=12000
 if(!Number.isInteger(x?.minutes)||x.minutes<3||x.minutes>720||
   !dictOK(x?.work,w=>plain(w)&&short(w.title)&&validDay(w.date)&&plain(w.fields)&&Object.entries(w.fields).every(([k,v])=>/^f[0-9]{1,2}$/.test(k)&&short(v))&&(!w.paper||validId(w.paper)))||
   !dictOK(x?.bookmarks,short))throw Error('学习档案格式无效')
 if(!plain(x)||Object.keys(x).some(k=>!Object.hasOwn(initial(),k))||x.schema!==3||!validList(x.marks,validId)||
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
    t.objectStore('local').delete('user')
    t.objectStore('local').delete('beforeUpgrade')
  }
  t.objectStore('local').put(value,key)
  t.oncomplete=ok;t.onerror=t.onabort=()=>bad(Error('写入失败，请检查可用空间'))
 })
}
async function restore(){
 try{
  await openDB()
  let current=await read('academy')
  if(!current){
    const old=await read('user')
    const rows=old?[]:await read('',true)
    if(old||rows.length){
      const original=old||{...initial(),marks:rows.map(x=>String(x.id)).filter(validId)}
      current=validateUser(original)
      if(!await read('beforeUpgrade'))await write('beforeUpgrade',original)
      await write('academy',current)
    }
  }
  hasPrevious=!!await read('beforeUpgrade')
  if(current)me=validateUser(current)
  else {let rows=await read('',true);me.marks=rows.map(x=>String(x.id)).filter(validId);await write('academy',me)}
 }catch{db=null}
 try{if(db){let old=await read('feed');if(checkFeed(old))data=old}}catch{}
}
function persist(){write('academy',me).catch(()=>toast('未能保存，请先导出备份并检查浏览器存储'))}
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
 q.due=cnDay([0,1,3,7,14,30][Math.min(q.streak,5)])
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
  if(!confirm(file?'备份格式校验通过。将用其中 '+next.marks.length+' 个收藏、'+Object.keys(next.notes).length+' 条笔记及学习记录覆盖本机资料，确定恢复吗？':'清除本设备的收藏、笔记、进度、历史、选题、设置及本机备份？此操作无法撤销，请先导出备份。'))return
  if(file)await write('previousImport',me)
  else if(db){
    const t=db.transaction('local','readwrite')
    t.objectStore('local').delete('previousImport')
  }
  await write('academy',next,!file);if(!file)hasPrevious=false;me=next;draw();toast(file?'已恢复备份':'已清除个人记录')
 }catch(e){toast(e instanceof SyntaxError?'无法解析备份，原记录未更改':e.message)}
}
const hosts=['www.ema.europa.eu','www.accessdata.fda.gov','investor.lilly.com','investors.biogen.com','www.nhsa.gov.cn','clinicaltrials.gov','www.fda.gov','pubmed.ncbi.nlm.nih.gov','www.nice.org.uk','www.biopharmadive.com']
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
