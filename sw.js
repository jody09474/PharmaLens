const prefix='pharma-'+self.registration.scope+'-'
const version=prefix+'20270101-3c'
const files=["./", "./index.html", "./style.css", "./icon.svg", "./cover.svg", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./manifest.webmanifest", "./course.js", "./evidence.js", "./glossary.js", "./math.js", "./labs.js", "./advanced.js", "./store.js", "./catalog.js", "./library.js", "./modules.js", "./academy.js", "./exam.js", "./research.js", "./planner.js", "./reader.js", "./replication.js", "./project.js", "./programming.js", "./formulas.js", "./papers.js", "./actions.js", "./app.js"]
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const c=await caches.open(version)
 await c.addAll(files.map(f=>new Request(new URL(f,self.registration.scope),{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith(prefix)&&k!==version)await caches.delete(k)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 if(e.request.method!=='GET'||!e.request.url.startsWith(self.registration.scope))return
 const url=new URL(e.request.url)
 url.search='';url.hash=''
 const key='./'+url.href.slice(self.registration.scope.length)
 if(!files.includes(key))return
 e.respondWith(caches.open(version).then(c=>c.match(url.href)).then(saved=>saved||fetch(e.request)))
})
