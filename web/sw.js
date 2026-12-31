// 새 판이 있으면 받아 오고, 인터넷이 없으면 저장해 둔 것으로 연다. 글꼴과 고지도 함께 넣어 둔다
const C='sudoku-5',OWN=['./','fonts/head.woff2','fonts/text.woff2','fonts/bold.woff2','privacy.html','licenses.html','legal.css','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(OWN)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!=C&&x.startsWith('sudoku-')).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!='GET')return;
  if(u.origin!=location.origin||!u.pathname.startsWith(new URL('./',location).pathname))return;
  const key=r.mode=='navigate'&&!/\.html$/.test(u.pathname)?new URL('./',location).href:r;
  e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(key);const net=fetch(r,{cache:'no-cache'}).then(x=>{if(x.ok)c.put(key,x.clone());return x});if(!old)return net;
    return Promise.race([net,new Promise(s=>setTimeout(()=>s(old),3500))]).catch(()=>old)})())});
