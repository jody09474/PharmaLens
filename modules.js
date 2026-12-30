const volCache='study-data-'+new URL('./',location.href).href
const pendingLoads=new Map()
const previews=new Map()
const persistPreview=async m=>{
 const res=previews.get(m)
 if(!res||!globalThis.caches)return
 try{
  const c=await caches.open(volCache)
  await c.put(volURL(m),res.clone())
  previews.delete(m)
 }catch{toast('本次仅在线阅读，未能保存模块')}
}
const volURL=m=>new URL('volume'+m+'.js?v='+volumes[m].hash,location.href).href
async function ensureModule(m,save=true){
 const v=volumes[m],url=volURL(m)
 if(pendingLoads.has(m)){
  await pendingLoads.get(m)
  if(save)await persistPreview(m)
  return
 }
 const reading=(async()=>{
  const cache=await globalThis.caches?.open(volCache).catch(()=>null)
  const saved=await cache?.match(url)
  let content=window.fullVolumes?.[m]
  if(!content){
   const res=saved||await fetch(url,{cache:'no-store'})
   if(!res.ok)throw Error('尚未下载模块')
   const raw=(await res.clone().text()).trim()
   content=JSON.parse(raw.slice(1,-1))
   const rows=editions.filter(x=>x.m===m)
   if(rows.some(x=>content[x.id]?.revision!==x.revision||content[x.id]?.questions?.length!==x.keys.length||!content[x.id]?.body))throw Error('课程版本更新中')
   if(!saved&&!save)previews.set(m,res)
   if(!saved&&save&&cache){
    try{
     await cache.put(url,res);previews.delete(m)
     for(const k of await cache.keys())if(k.url!==url&&new URL(k.url).pathname===new URL(url).pathname)await cache.delete(k)
    }catch{toast('缓存空间不足，本次可在线阅读')}
   }
  }
  for(const x of editions.filter(x=>x.m===m)){
   const d=content[x.id]
   x.body=d.body;x.refs=d.refs
   x.questions.forEach((q,j)=>Object.assign(q,d.questions[j]))
  }
 })()
 pendingLoads.set(m,reading)
 try{await reading}finally{pendingLoads.delete(m)}
}
function downloadable(){
 const rows=Object.entries(volumes).map(([k,v])=>row('academy',curricula[k-1].name,editions.filter(x=>x.m===+k).length+' 节 · '+(v.size/1024).toFixed(1)+' KB')+
 '<div class="actions"><span id="saved'+k+'"></span>'+btn('cacheVol','下载','','',k)+btn('deleteVol','删除下载','link','',k)+'</div>')
 return title('离线学习',actionLink('mine/backup','个人备份'))+panel('<p>首次打开长课会保存本模块的正文与题目。离线时可以答题、记笔记、使用实验室。删除下载不影响个人数据。原文链接需联网。</p><p id="space"></p>'+(window.fullVolumes?'单文件版已内嵌所有课程。':btn('cacheVol','下载全部模块','primary','','all')+rows.join('')))
}
async function storageInfo(){
 if(!$('#space'))return
 const cache=await globalThis.caches?.open(volCache).catch(()=>null)
 const size=await navigator.storage?.estimate?.().catch(()=>null)
 let total=0
 for(const key of Object.keys(volumes)){
  const hit=!!await cache?.match(volURL(key))
  if(hit)total+=volumes[key].size
  const node=$('#saved'+key)
  if(node)node.textContent=hit?'已下载':'未下载'
 }
 if($('#space'))$('#space').textContent='课程缓存 '+(total/1024).toFixed(1)+' KB'+(size?' · 本站已用约 '+fmt(size.usage/1048576)+' MB，浏览器配额约 '+fmt(size.quota/1048576)+' MB':'')
}
async function hydrateCourses(list){
 await Promise.all([...new Set(list.map(q=>q.module).filter(m=>m&&!editions.find(x=>x.m===m)?.body))].map(m=>ensureModule(m)))
}
let searchDelay
function fullSearch(){
 clearTimeout(searchDelay)
 const input=$('#courseText')||$('#query')
 if(!input?.value||!['academy','search'].includes(route))return
 searchDelay=setTimeout(async()=>{
  const unloaded=Object.keys(volumes).map(Number).filter(m=>!editions.find(x=>x.m===m)?.body)
  if(!unloaded.length)return
  const r=await Promise.allSettled(unloaded.map(m=>ensureModule(m,false)))
  if(input.isConnected){
   if(route==='academy')filterCourses();else results()
   if(r.some(x=>x.status==='rejected'))toast('部分模块未下载，只检索可用正文和目录')
  }
 },320)
}
document.addEventListener('input',e=>{if(['query','courseText'].includes(e.target.id))fullSearch()})
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-action]');if(!t)return
 const k=t.dataset.value
 if(!['cacheVol','deleteVol'].includes(t.dataset.action))return
 t.disabled=true
 try{
  if(t.dataset.action==='deleteVol'){await (await caches.open(volCache)).delete(volURL(k));toast('课程缓存已删除，学习记录保留')}
  else{
   if(!globalThis.caches)throw Error()
   for(const m of k==='all'?Object.keys(volumes):[k]){
    await ensureModule(+m);await storageInfo()
   }
   toast('请查看各模块下载状态')
  }
  await storageInfo()
 }catch{toast('资源未保存，请检查联网状态及存储空间')}
 finally{t.disabled=false}
})

// On a new release only refresh modules which have already been downloaded.
let updatingVolumes=false
async function refreshDownloads(){
 if(!navigator.onLine||window.fullVolumes||!globalThis.caches||updatingVolumes)return
 updatingVolumes=true
 try{
  const c=await caches.open(volCache)
  const old=await c.keys()
  for(const m of Object.keys(volumes).map(Number)){
   const url=volURL(m),path=new URL(url).pathname
   if(old.some(k=>new URL(k.url).pathname===path&&k.url!==url)&&!await c.match(url)){
    try{await ensureModule(m)}catch{if($('#space'))toast('部分模块更新失败，请联网重试')}
   }
  }
  if($('#space'))await storageInfo()
 }catch{}finally{updatingVolumes=false}
}
window.addEventListener('online',refreshDownloads)
