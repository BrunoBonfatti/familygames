const PREFIX='fg-hub-',CACHE=PREFIX+'f6244c77';
const FILES=["./", "index.html", "manifest.webmanifest", "icon-192.png", "icon-512.png", "icon-maskable-512.png", "icon-apple.png", "shots/blocks.jpg", "shots/bloom.jpg", "shots/bricks.jpg", "shots/cat.jpg", "shots/chase.jpg", "shots/checkers.jpg", "shots/chess.jpg", "shots/dance.jpg", "shots/four.jpg", "shots/g2048.jpg", "shots/gems.jpg", "shots/kitchen.jpg", "shots/marbles.jpg", "shots/mines.jpg", "shots/racer.jpg", "shots/runner.jpg", "shots/salon.jpg", "shots/snake.jpg", "shots/starquest.jpg", "shots/sudoku.jpg", "shots/treasure.jpg"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE&&(k.startsWith(PREFIX)||(PREFIX==='fg-chess-'&&k.startsWith('family-chess-')))).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||e.request.url.includes('.goatcounter.com/'))return;
  const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  const own=FILES.map(f=>new URL(f,location).pathname);if(!own.includes(u.pathname))return;
  if(e.request.mode==='navigate'){
    e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(CACHE).then(c=>c.put('index.html',cp));return r;})
      .catch(()=>caches.match('index.html').then(h=>h||caches.match('./'))));
    return;
  }
  e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(hit=>{
    const net=fetch(e.request).then(r=>{if(r&&r.ok){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp));}return r;}).catch(()=>hit);
    return hit||net;
  }));
});
