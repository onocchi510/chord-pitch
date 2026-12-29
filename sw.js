// コード & 純正律ピッチ判定: オフライン対応
// つながる時は新しい index.html を確かめて保存し、つながらない時は保存した物を開く。
// index.html を上げ直すだけで新しくなるので、このファイルは変えなくてよい。
// 同じ github.io にある他のツールの保存には触らない(名前は chord- で始める)。
const APP='chord-app',FONT='chord-font',FILES=['./','manifest.json','icon.png'];
async function fill(){const c=await caches.open(APP);
 for(const f of FILES)if(!await c.match(f)){const r=await fetch(f);if(!r.ok)throw Error(f);await c.put(f,r)}}
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(fill())});
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('message',e=>{if(e.data=='chord-check')e.waitUntil(fill().then(()=>e.source.postMessage('chord-ready'),()=>e.source.postMessage('chord-fail')))});
async function app(e,key){const c=await caches.open(APP),old=await c.match(key);
 const net=fetch(key,{cache:'no-cache'}).then(async r=>{if(r.ok)await c.put(key,r.clone());return r});
 e.waitUntil(net.catch(()=>{}));
 if(!old)return net;
 return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(ok=>setTimeout(()=>ok(old),4000))])}
async function font(q){const c=await caches.open(FONT),old=await c.match(q);if(old)return old;
 const r=await fetch(q);if(r.ok||r.type=='opaque')c.put(q,r.clone());return r}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!='GET')return;
 if(q.mode=='navigate')return e.respondWith(app(e,'./'));
 if(u.origin==location.origin){const f=u.pathname.split('/').pop();if(FILES.includes(f))e.respondWith(app(e,f));return}
 if(/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))e.respondWith(font(q))});
