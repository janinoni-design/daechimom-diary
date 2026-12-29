// 인터넷이 끊겨도 열리게 화면 파일을 폰에 담아 둬요. 기록은 여기 저장되지 않아요.
const C='dm-diary-2';
const CORE=['./','cover.jpg','icon-192.png','manifest.webmanifest'],LIB=['lib/html2canvas.min.js','lib/jspdf.umd.min.js','lib/xlsx.full.min.js'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(async c=>{await c.addAll(CORE);await Promise.allSettled(LIB.map(u=>c.add(u)))}))});
self.addEventListener('activate',e=>e.waitUntil(caches.delete('dm-diary-1').then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET')return;
  const own=u.origin===location.origin,font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(!own&&!font)return;
  const page=r.mode==='navigate',id=page?'./':r;
  let done;e.waitUntil(new Promise(r=>done=r));
  e.respondWith((async()=>{const c=await caches.open(C),old=await c.match(id);
    if(old&&(u.pathname.includes('/lib/')||u.hostname==='fonts.gstatic.com')){done();return old}
    const net=fetch(r).then(x=>{if((x.ok&&!x.redirected)||x.type==='opaque')c.put(id,x.clone()).catch(()=>{}).then(done);else done();return x},x=>{done();throw x});
    if(!old)return net;net.catch(()=>{});
    if(page)return Promise.race([net.then(x=>x.ok?x:old).catch(()=>old),new Promise(s=>setTimeout(()=>s(old),3000))]);
    return old})())});
