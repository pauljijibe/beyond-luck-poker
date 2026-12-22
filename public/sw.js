// Beyond Luck Poker V13.1. Le périmètre de chaque dépôt a son propre cache.
const root = self.registration.scope;
const prefix = 'beyond-luck:' + encodeURIComponent(root) + ':';
const name13 = prefix + 'v13.1';
const assets = ['manifest.webmanifest','icons/icon-192.png','icons/icon-512.png',
  'icons/apple-touch-icon.png','icons/maskable-512.png'].map(path => new URL(path,root).href);
const home = new URL('index.html',root).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(name13);
    // Ne pas mettre en cache de pages d'erreur, de redirections ou de configuration de compte.
    const res = await fetch(home, {cache:'reload',redirect:'error'});
    if (!res.ok || !res.headers.get('content-type')?.includes('text/html')) throw Error('index.html');
    await cache.put(home,res);
    await Promise.allSettled(assets.map(url => cache.add(new Request(url,{cache:'reload'}))));
    await self.skipWaiting();
  })());
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith(prefix) && k!==name13).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', event => {
  const request=event.request;
  if (request.method!=='GET') return;
  const url=new URL(request.url);
  url.search=''; url.hash='';
  const nav=request.mode==='navigate' && (url.href===root || url.href===home);
  if (!nav && !assets.includes(url.href)) return;
  const key=nav?home:url.href;
  let write;
  const response=(async()=>{
    try {
      const res=await fetch(request,{cache:'no-cache'});
      if (res.status>=500) throw Error('server');
      if (res.ok && !res.redirected && (!nav || res.headers.get('content-type')?.includes('text/html'))) {
        const copy=res.clone();
        write=caches.open(name13).then(c=>c.put(key,copy)).catch(()=>{});
      }
      return res;
    } catch {
      return (await caches.match(key,{cacheName:name13})) || Response.error();
    }
  })();
  event.respondWith(response);
  event.waitUntil(response.then(()=>write));
});
