// บัญชีร้านมัจฉะ: เก็บไฟล์ของแอปไว้ในเครื่อง เพื่อให้เปิดได้แม้ไม่มีอินเทอร์เน็ต
const C='matcha-227be8bc3c';
const FILES=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
function fromCache(req){return caches.match(req,{ignoreSearch:true}).then(m=>m||(req.mode==='navigate'?caches.match('./index.html'):undefined))}
function netFirst(req){
  return new Promise(resolve=>{
    let done=false;const finish=r=>{if(!done&&r){done=true;resolve(r)}};
    const t=setTimeout(()=>fromCache(req).then(finish),3500);
    fetch(new Request(req.url,{cache:'no-cache',credentials:'same-origin'})).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(req,cp))}clearTimeout(t);finish(r)})
      .catch(()=>fromCache(req).then(m=>{clearTimeout(t);finish(m||Response.error())}));
  });
}
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET')return;
  const u=new URL(r.url);
  if(u.origin===location.origin)e.respondWith(netFirst(r));
  else if(/(^|\.)fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res})));
});
