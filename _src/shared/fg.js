/* Family Games shared helpers: storage, shared players, ranking, sound, overlays, fullscreen, clock helpers */
/* Setting a canvas's width or height wipes it, even to the size it already has. Games resize when the page layout moves
   (a score changing width, a bar appearing), and each wipe showed as a black flash. Only real size changes go through. */
(function(){const P=HTMLCanvasElement.prototype;for(const k of ['width','height']){const d=Object.getOwnPropertyDescriptor(P,k);if(!d||!d.set)continue;
  Object.defineProperty(P,k,{configurable:true,enumerable:d.enumerable,get(){return d.get.call(this);},set(v){const n=Math.max(0,Math.floor(Number(v)||0));if(d.get.call(this)!==n)d.set.call(this,n);}});}})();
const FG=(function(){
  const $=id=>document.getElementById(id);
  const esc=s=>String(s).replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]));
  const fmtT=ms=>{const t=Math.floor((ms||0)/1000),h=Math.floor(t/3600),m=Math.floor(t%3600/60),s=t%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${m}:${String(s).padStart(2,'0')}`;};
  function load(key,def){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v==null?def:v;}catch(e){return def;}}
  function save(key,val){try{localStorage.setItem(key,JSON.stringify(val));}catch(e){}}
  const newId=()=>'p'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);

  /* shared players: one list for every game on this device */
  const PKEY='family-players-v1';
  function playersObj(){
    let o=load(PKEY,null);
    if(!o||!Array.isArray(o.players)||o.players.length<2){
      const c=load('family-chess-v1',null);
      const list=c&&Array.isArray(c.players)&&c.players.length>=2?c.players.map(p=>({id:p.id,name:p.name})):[{id:'p1',name:'Player 1'},{id:'p2',name:'Player 2'}];
      o={players:list,removed:(o&&o.removed)||[]};save(PKEY,o);
    }
    return o;
  }
  const players=()=>playersObj().players;
  function addPlayer(name){const o=playersObj();const p={id:newId(),name:String(name).trim().slice(0,14)||'Player'};o.players.push(p);save(PKEY,o);return p;}
  function renamePlayer(id,name){const o=playersObj();const p=o.players.find(x=>x.id===id);if(p){p.name=String(name).trim().slice(0,14)||'Player';save(PKEY,o);}}
  function removePlayer(id){const o=playersObj();if(o.players.length<=2)return false;o.players=o.players.filter(p=>p.id!==id);if(!o.removed.includes(id))o.removed.push(id);save(PKEY,o);return true;}

  /* ranking from generic results: {ps:[ids], win:id|null} */
  function record(results,id){
    let g=0,w=0,l=0,d=0;
    for(const r of results){if(!r.ps.includes(id))continue;g++;if(r.win==null)d++;else if(r.win===id)w++;else l++;}
    return{games:g,w,l,d,pts:w+d/2,pct:g?Math.round(w/g*100):0};
  }

  /* sound. iPhones only start sound from a tap, and mute web sound with the silent switch,
     so the first taps unlock it: resume the context, play a silent blip, and ask for "playback" audio. */
  let actx=null,soundOn=()=>true;
  const iOS=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  function mkCtx(){if(!actx){try{actx=new(window.AudioContext||window.webkitAudioContext)();}catch(e){actx=null;}}return actx;}
  function ac(){if(!soundOn())return null;const a=mkCtx();if(!a)return null;if(a.state!=='running'){try{a.resume();}catch(e){}}return a;}
  let tag=null;
  function silentWav(){const n=4410,b=new ArrayBuffer(44+n*2),v=new DataView(b),w=(o,t)=>{for(let i=0;i<t.length;i++)v.setUint8(o+i,t.charCodeAt(i));};
    w(0,'RIFF');v.setUint32(4,36+n*2,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,44100,true);v.setUint32(28,88200,true);v.setUint16(32,2,true);v.setUint16(34,16,true);w(36,'data');v.setUint32(40,n*2,true);
    return URL.createObjectURL(new Blob([b],{type:'audio/wav'}));}
  function unlock(){
    if(!soundOn())return;
    try{if(navigator.audioSession&&navigator.audioSession.type!=='playback')navigator.audioSession.type='playback';}catch(e){}
    const a=mkCtx();if(!a)return;
    if(a.state!=='running'){try{a.resume();const s=a.createBufferSource();s.buffer=a.createBuffer(1,1,22050);s.connect(a.destination);s.start(0);}catch(e){}}
    if(iOS&&!navigator.audioSession){ // older iPhones: a looping silent <audio> switches sound to "playback", so the silent switch does not mute the games
      try{if(!tag){tag=document.createElement('audio');tag.setAttribute('playsinline','');tag.setAttribute('x-webkit-airplay','deny');tag.loop=true;tag.preload='auto';tag.src=silentWav();}
        if(tag.paused){const p=tag.play();if(p&&p.catch)p.catch(()=>{});}}catch(e){}}
  }
  ['touchend','pointerup','click','keydown'].forEach(t=>document.addEventListener(t,unlock,true));
  document.addEventListener('visibilitychange',()=>{if(document.hidden){if(tag)tag.pause();if(actx&&actx.state==='running')try{actx.suspend();}catch(e){}}});
  function tone(f,d,type,vol,delay){const a=ac();if(!a)return;const t=a.currentTime+(delay||0),o=a.createOscillator(),g=a.createGain();
    o.type=type||'triangle';o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(vol||.1,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g);g.connect(a.destination);o.start(t);o.stop(t+d+.02);}
  function noise(delay,dur,vol,freq){const a=ac();if(!a)return;const t=a.currentTime+(delay||0),len=Math.floor(a.sampleRate*(dur||.3)),buf=a.createBuffer(1,len,a.sampleRate),d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,2.5);
    const s=a.createBufferSource(),g=a.createGain(),f=a.createBiquadFilter();f.type='lowpass';f.frequency.value=freq||900;s.buffer=buf;g.gain.value=vol||.3;s.connect(f);f.connect(g);g.connect(a.destination);s.start(t);}
  const sfx={
    tap(){tone(700,.04,'sine',.06);},
    move(){tone(560,.07,'triangle',.12);tone(420,.08,'triangle',.08,.05);},
    capture(){noise(.05,.3,.32);tone(140,.25,'triangle',.18,.05);},
    good(){[523,659,784].forEach((f,i)=>tone(f,.14,'triangle',.11,i*.08));},
    bad(){[392,330,262].forEach((f,i)=>tone(f,.18,'sawtooth',.05,i*.1));},
    win(){[523,659,784,1047].forEach((f,i)=>tone(f,.22,'triangle',.12,.1+i*.13));},
    draw(){tone(440,.2,'sine',.1,.1);tone(440,.25,'sine',.1,.35);},
    dice(){for(let i=0;i<6;i++)noise(i*.06,.05,.18,2400);},
    step(){tone(880,.04,'square',.03);}
  };

  /* overlays */
  const show=id=>{$(id).hidden=false;};
  const hide=id=>{$(id).hidden=true;};
  const overlayOpen=()=>[...document.querySelectorAll('.overlay')].some(o=>!o.hidden);
  let toastT=0;
  function toast(msg,ms){let t=$('fgToast');if(!t){t=document.createElement('div');t.id='fgToast';t.className='toast';t.setAttribute('role','status');document.body.appendChild(t);}
    t.textContent=msg;t.hidden=false;t.style.animation='none';t.offsetWidth;t.style.animation='';clearTimeout(toastT);toastT=setTimeout(()=>{t.hidden=true;},ms||1800);}
  function confetti(){
    if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    const bits=['🎉','⭐','🏆','✨','🎊'];
    for(let i=0;i<34;i++){const s=document.createElement('span');s.className='confetti';s.textContent=bits[i%bits.length];
      s.style.left=Math.random()*100+'vw';s.style.animationDuration=(1.8+Math.random()*1.8)+'s';s.style.animationDelay=Math.random()*.6+'s';
      document.body.appendChild(s);setTimeout(()=>s.remove(),4500);}
  }

  /* full screen, exit, keep awake */
  const root=document.documentElement,reqFS=root.requestFullscreen||root.webkitRequestFullscreen;
  const embedded=(()=>{try{return window.parent!==window&&window.parent.FG_SHELL===true;}catch(e){return false;}})();
  const appMode=embedded||matchMedia('(display-mode: fullscreen)').matches||matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const isFS=()=>!!(document.fullscreenElement||document.webkitFullscreenElement);
  function exitFS(){try{if(isFS())(document.exitFullscreen||document.webkitExitFullscreen).call(document);}catch(e){}}
  function enterFS(){try{const r=reqFS.call(root,{navigationUI:'hide'});if(r&&r.catch)r.catch(()=>{});}catch(e){}}
  /* goodbye screen: leaves full screen, tries to close, and tells how to close the app */
  function goodbye(onBack){
    exitFS();let b=$('fgBye');
    if(!b){b=document.createElement('div');b.id='fgBye';b.className='bye';b.setAttribute('role','dialog');
      b.innerHTML='<div><div class="wave" aria-hidden="true">👋</div><h2>See you soon!</h2><p>Everything is saved on this device. You can close the app now.</p><p class="how"></p><button class="btn" data-nofs>Back to the games</button></div>';
      document.body.appendChild(b);}
    const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1),and=/Android/.test(ua);
    b.querySelector('.how').textContent=appMode?(ios?'Swipe up from the bottom of the screen to close it.':and?'Swipe up, or tap the square button, to close it.':''):(ios?'Close this Safari tab when you are done.':'Close this tab when you are done.');
    b.querySelector('button').onclick=()=>{b.hidden=true;if(onBack)onBack();};
    b.hidden=false;setTimeout(()=>{try{window.close();}catch(e){}},250);
  }
  function setupScreen(o){
    // o: {fsBtn, exitBtn, autoFull:()=>bool, onExit:()=>void, autoRow}
    let leaving=false,last=0;
    if(o.fsBtn){if(reqFS&&!appMode)$(o.fsBtn).hidden=false;else $(o.fsBtn).hidden=true;
      $(o.fsBtn).onclick=()=>{isFS()?exitFS():enterFS();};}
    if(o.autoRow&&(!reqFS||appMode))$(o.autoRow).hidden=true;
    const auto=e=>{if(appMode||!reqFS||leaving||isFS()||!o.autoFull()||Date.now()-last<600)return;
      if(e.target.closest&&e.target.closest('[data-nofs]'))return;last=Date.now();enterFS();};
    ['pointerup','touchend','click'].forEach(t=>document.addEventListener(t,auto,true));
    const hl=$('hubLink');if(embedded&&hl)hl.addEventListener('click',e=>{e.preventDefault();if(o.onExit)o.onExit();window.parent.postMessage('fg:home',location.origin);});
    if(o.exitBtn&&$(o.exitBtn))$(o.exitBtn).onclick=()=>{
      if(embedded){if(o.onExit)o.onExit();window.parent.postMessage('fg:exit',location.origin);return;}
      leaving=true;if(o.onExit)o.onExit();goodbye(()=>{leaving=false;});
    };
    let wl=null;
    const keep=async()=>{try{if('wakeLock' in navigator&&!wl&&document.visibilityState==='visible'){wl=await navigator.wakeLock.request('screen');wl.addEventListener('release',()=>{wl=null;});}}catch(e){}};
    document.addEventListener('visibilitychange',keep);document.addEventListener('pointerdown',keep);
  }

  /* a game clock that pauses when hidden, when a menu is open or after 5 idle minutes */
  function clock(getRunning,onTick){
    let lastTick=Date.now(),lastTouch=Date.now();
    document.addEventListener('pointerdown',()=>{lastTouch=Date.now();},true);
    setInterval(()=>{const now=Date.now(),d=Math.min(2000,now-lastTick);lastTick=now;
      const run=!document.hidden&&!overlayOpen()&&now-lastTouch<300000&&getRunning();onTick(run?d:0);},500);
  }


  /* game controller: a d-pad you can slide your thumb on, plus A and B buttons.
     o: {dpad:true, a:{label,sub}, b:{label,sub}, down(k), up(k), repeat:{left:[delay,every],...}}  keys: up down left right a b */
  function gamepad(el,o){
    const arrow=d=>`<svg viewBox="0 0 24 24"><path d="${{u:'M5 15l7-7 7 7',d:'M5 9l7 7 7-7',l:'M15 5l-7 7 7 7',r:'M9 5l7 7-7 7'}[d]}"/></svg>`;
    const btn=(k,b)=>b?`<button class="gb ${k}" data-k="${k}" aria-label="${esc(b.sub||b.label||k)}"><span>${esc(b.label||k.toUpperCase())}</span>${b.sub?`<small>${esc(b.sub)}</small>`:''}</button>`:'';
    const nb=(o.a?1:0)+(o.b?1:0)+(o.c?1:0);
    el.classList.add('gpad');const ap=el.closest('.app');if(ap)ap.classList.add('gp');
    el.innerHTML=(o.dpad===false?'':`<div class="dpad${nb?'':' only'}${o.dpad==='h'?' h':''}" aria-label="Direction pad"><i class="u">${arrow('u')}</i><i class="l">${arrow('l')}</i><i class="c"></i><i class="r">${arrow('r')}</i><i class="d">${arrow('d')}</i></div>`)+
      (nb?`<div class="abtns${nb===1?' one':nb===3?' three':''}">${btn('b',o.b)}${btn('c',o.c)}${btn('a',o.a)}</div>`:'');
    const held=new Set(),reps={},cls={up:'u',down:'d',left:'l',right:'r'};
    function press(k){if(held.has(k))return;held.add(k);mark(k,true);if(o.down)o.down(k);
      const r=o.repeat&&o.repeat[k];if(r)reps[k]={t:setTimeout(()=>{reps[k].i=setInterval(()=>{if(o.down)o.down(k,true);},r[1]);},r[0])};}
    function release(k){if(!held.has(k))return;held.delete(k);mark(k,false);if(reps[k]){clearTimeout(reps[k].t);clearInterval(reps[k].i);delete reps[k];}if(o.up)o.up(k);}
    function mark(k,on){const e=cls[k]?el.querySelector('.dpad .'+cls[k]):el.querySelector('.gb.'+k);if(e)e.classList.toggle('on',on);}
    const dp=el.querySelector('.dpad');let dpId=null,dpDir=null;
    function dirAt(e){const r=dp.getBoundingClientRect();let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
      if(document.documentElement.classList.contains('rot')){const t=x;x=y;y=-t;}// the page is turned sideways
      if(o.dpad==='h')return Math.abs(x)<r.width*.04?dpDir:(x>0?'right':'left');   // left and right only, never up or down
      if(Math.hypot(x,y)<r.width*.12)return null;
      return Math.abs(x)>Math.abs(y)?(x>0?'right':'left'):(y>0?'down':'up');}
    function setDir(d){if(d===dpDir)return;if(dpDir)release(dpDir);dpDir=d;if(d)press(d);}
    if(dp){
      dp.addEventListener('pointerdown',e=>{e.preventDefault();dpId=e.pointerId;try{dp.setPointerCapture(e.pointerId);}catch(x){}setDir(dirAt(e));});
      dp.addEventListener('pointermove',e=>{if(e.pointerId===dpId)setDir(dirAt(e));});
      const end=e=>{if(e.pointerId===dpId){dpId=null;setDir(null);}};
      dp.addEventListener('pointerup',end);dp.addEventListener('pointercancel',end);dp.addEventListener('lostpointercapture',end);
    }
    el.querySelectorAll('.gb').forEach(b=>{const k=b.dataset.k;
      b.addEventListener('pointerdown',e=>{e.preventDefault();if(b.disabled)return;try{b.setPointerCapture(e.pointerId);}catch(x){}press(k);});
      const end=()=>release(k);b.addEventListener('pointerup',end);b.addEventListener('pointercancel',end);b.addEventListener('lostpointercapture',end);});
    el.addEventListener('contextmenu',e=>e.preventDefault());
    return{held,setSub(k,t){const s=el.querySelector('.gb.'+k+' small');if(s)s.textContent=t;},setDisabled(k,v){const b=el.querySelector('.gb.'+k);if(b)b.disabled=!!v;},releaseAll(){[...held].forEach(release);dpDir=null;}};
  }
  /* "Clear all results" lives at the bottom of each game's Home, not next to the scores,
     and needs two taps. onClear() wipes the results and redraws. */
  function clearButton(btn,onClear){const label=btn.textContent;let armed=0;
    btn.onclick=()=>{if(Date.now()-armed>4000){armed=Date.now();btn.textContent='Tap again to clear every result';btn.classList.add('armed');
        setTimeout(()=>{if(armed&&Date.now()-armed>=3900){armed=0;btn.textContent=label;btn.classList.remove('armed');}},4000);return;}
      armed=0;btn.textContent=label;btn.classList.remove('armed');onClear();toast('All results cleared',1500);};}
  /* version history markup */
  function newsHTML(log){return log.map(c=>`<li><span class="vh">Version ${c.v} <small>${c.date}</small></span><ul>${c.items.map(i=>`<li>${esc(i)}</li>`).join('')}</ul></li>`).join('');}


/*@include home.js*/
  /* engine in a worker built from source text, with a main-thread fallback */
  function engine(src){
    let worker=null,main=null,req=0;const cbs={};
    try{worker=new Worker(URL.createObjectURL(new Blob([src+'\nonmessage=e=>{const d=e.data;let r=null;try{r=think(d.st,d.level);}catch(err){r=null;}postMessage({id:d.id,move:r});};'],{type:'text/javascript'})));
      worker.onmessage=e=>{const cb=cbs[e.data.id];delete cbs[e.data.id];if(cb)cb(e.data.move);};worker.onerror=()=>{worker=null;};}catch(e){worker=null;}
    return{
      ask(st,level,cb){const id=++req;
        if(worker){cbs[id]=mv=>{if(id===req)cb(mv);};worker.postMessage({id,st,level});return;}
        setTimeout(()=>{try{main=main||new Function(src+';return think;')();const mv=main(st,level);if(id===req)cb(mv);}catch(e){}},30);},
      cancel(){req++;}
    };
  }

  /* play lying down: games with .ov get the full-screen layout when the screen is wide (html.land);
     with always=true they also get it when the phone is upright, by turning the page sideways (html.rot),
     and phones that allow it (Android, full screen or installed) are locked to landscape. Cheap to call every frame. */
  let landWant=null;const portQ=matchMedia('(orientation:portrait)');
  function landMode(always){if(always===landWant)return;landWant=always;updLand();}
  function updLand(){const h=document.documentElement,ov=!!document.querySelector('.app.ov');if(!ov||landWant==null)return;
    const port=portQ.matches,rot=!!landWant&&port;h.classList.toggle('rot',rot);h.classList.toggle('land',!port||rot);
    if(landWant&&screen.orientation&&screen.orientation.lock&&(document.fullscreenElement||matchMedia('(display-mode: standalone)').matches))screen.orientation.lock('landscape').catch(()=>{});
    dispatchEvent(new Event('resize'));}
  if(portQ.addEventListener)portQ.addEventListener('change',updLand);document.addEventListener('fullscreenchange',updLand);
  /* where a pointer is inside an element, in the element's own (unturned) coordinates */
  function localPt(e,el){const r=el.getBoundingClientRect();if(document.documentElement.classList.contains('rot'))return{x:e.clientY-r.top,y:r.right-e.clientX,w:r.height,h:r.width};
    return{x:e.clientX-r.left,y:e.clientY-r.top,w:r.width,h:r.height};}
  return{localPt,landMode,gamepad,goodbye,clearButton,unlockSound:unlock,embedded,enterFS,exitFS,isFS,canFS:!!reqFS,$,esc,fmtT,load,save,newId,players,addPlayer,renamePlayer,removePlayer,record,
    sound:{set:fn=>{soundOn=fn;},tone,noise,sfx,ctx:ac},show,hide,overlayOpen,toast,confetti,setupScreen,clock,newsHTML,compactHome,engine,appMode};
})();
