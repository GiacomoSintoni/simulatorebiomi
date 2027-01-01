// Conserva l'app sul telefono: funziona senza rete. A ogni apertura guarda se index.html sul sito e' piu' recente.
const C='bioma-app',L=['./','index.html','manifest.webmanifest','icona-180.png','icona-512.png'];
const num=t=>{const m=/name="bioma-v" content="([0-9]+)"/.exec(t.slice(0,4000));return m?+m[1]:0};
const di=m=>self.clients.matchAll({includeUncontrolled:true}).then(c=>c.forEach(k=>k.postMessage(m)));
// scarica index.html e lo tiene solo se e' piu' nuovo di quello conservato
async function controlla(){try{const r=await fetch('index.html?v='+Date.now(),{cache:'no-store'});if(!r.ok)throw 0;const t=await r.text(),n=num(t),c=await caches.open(C),h=await c.match('index.html'),v=h?num(await h.text()):-1;
 if(n>v){const q=()=>new Response(t,{headers:{'content-type':'text/html; charset=utf-8'}});await c.put('index.html',q());await c.put('./',q());return di({t:'nuova',v:n})}return di(v?{t:'nuova',v}:{t:'uguale'})}catch(e){return di({t:'rete'})}}
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(L.map(u=>new Request(u,{cache:'reload'})))).then(()=>self.skipWaiting())));
// al passaggio da una versione vecchia, che non sapeva avvisare, ricarica la pagina aperta
self.addEventListener('activate',e=>e.waitUntil((async()=>{const k=(await caches.keys()).filter(n=>n.startsWith('bioma-')&&n!==C);await Promise.all(k.map(n=>caches.delete(n)));await self.clients.claim();if(k.length){await controlla();for(const c of await self.clients.matchAll({type:'window'}))c.navigate(c.url).catch(()=>{})}})()));
self.addEventListener('message',e=>{if(e.data==='controlla')e.waitUntil(controlla())});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||u.search.startsWith('?v='))return;e.respondWith(caches.open(C).then(c=>c.match(e.request.mode==='navigate'&&/\/(index\.html)?$/.test(u.pathname)?'index.html':e.request,{ignoreSearch:true})).then(r=>r||fetch(e.request)))});
