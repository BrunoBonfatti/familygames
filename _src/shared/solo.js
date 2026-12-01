/* Shared shell for single-player arcade games: Home screen with player picker, settings and styles,
   high scores, game over panel, pause, players list and version history.
   The game supplies the canvas, the loop and a few hooks; results are {score, time, ...} per player. */
FG.solo=function(C){
  const {$,esc,fmtT}=FG;
  const app={paused:true};
  const TIME=C.mode==='time',catName=v=>{const c=(C.cats||[]).find(x=>String(x.v)===String(v));return c?c.name:'';};
  const def={player:null,theme:Object.keys(C.themes)[0],sound:true,autoFull:true,results:[],seenVersion:null,game:null};
  for(const s of C.settings||[])def[s.id]=s.def;
  for(const t of C.toggles||[])def[t.id]=t.def;
  const saved=FG.load(C.key,null),first=!saved;
  const S=app.S=Object.assign(def,saved||{});
  const save=app.save=()=>FG.save(C.key,S);
  FG.sound.set(()=>S.sound);
  const pname=app.pname=id=>{const p=FG.players().find(x=>x.id===id);return p?p.name:'?';};
  const fmt=app.fmt=n=>(n||0).toLocaleString();
  if(!FG.players().some(p=>p.id===S.player))S.player=FG.players()[0].id;
  if(first)S.seenVersion=C.version;

  /* ---------- markup ---------- */
  $('controls').innerHTML=`
    <button class="cbtn" id="pauseBtn"><svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg><span id="pauseTxt">Pause</span></button>
    <button class="cbtn" id="newBtn"><svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>New</button>
    <button class="cbtn" id="fsBtn" hidden data-nofs><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>Full</button>
    <button class="cbtn" id="menuBtn"><svg viewBox="0 0 24 24"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>Home</button>
    <button class="cbtn" id="rankBtn"><svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M17 5h3v2a3 3 0 0 1-3 3M7 5H4v2a3 3 0 0 0 3 3"/></svg>Records</button>
    <button class="cbtn" id="exitBtn" data-nofs><svg viewBox="0 0 24 24"><path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4"/><path d="M10 16l-4-4 4-4"/><path d="M6 12h10"/></svg>Exit</button>`;
  document.body.insertAdjacentHTML('beforeend',`
<div class="overlay home" id="homeOv" hidden>
  <div class="homepanel" role="dialog" aria-labelledby="homeTitle">
    <header class="hero" style="--heroBg:${C.heroBg}">
      <a class="hubLink" id="hubLink" href="../" hidden>← All games</a>
      <div class="heroArt" aria-hidden="true">${C.heroArt.map(x=>`<span>${x}</span>`).join('')}</div>
      <h1 id="homeTitle">${esc(C.name)}</h1>
      <p>${esc(C.blurb)}</p>
    </header>
    <section class="hcard matchcard">
      <h2 class="htitle">Who's playing</h2>
      <div class="seg pseg" id="playerSeg"></div>
      <div id="settingsBox"></div>
      <div class="startrow"><button class="btn primary xl" id="startBtn">Start playing</button><button class="btn" id="backBtn">Keep playing</button></div>
    </section>
    <section class="hcard"><h2 class="htitle">${TIME?'Best times':'High scores'}</h2><div id="homeRecords"></div></section>
    <section class="hcard">
      <h2 class="htitle">Style</h2>
      <div class="themes" id="themeGrid"></div>
      <label class="toggle"><input type="checkbox" data-t="sound"> Sounds</label>
      ${(C.toggles||[]).map(t=>`<label class="toggle"><input type="checkbox" data-t="${t.id}"> ${esc(t.label)}</label>`).join('')}
      <label class="toggle" id="autoFullRow"><input type="checkbox" data-t="autoFull"> Full screen on first tap</label>
    </section>
    <details class="hcard" id="playersBox">
      <summary class="htitle">Players <span class="count" id="pCount"></span></summary>
      <ul class="roster" id="roster"></ul>
      <div class="addrow"><input id="newName" maxlength="14" placeholder="New player's name" autocomplete="off"><button class="btn primary" id="addBtn">Add player</button></div>
      <p class="hint">Players are shared with the other Family Games on this device.</p>
    </details>
    <details class="hcard"><summary class="htitle">How to play</summary><ul class="howto">${C.howto.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></details>
    <details class="hcard" id="newsBox"><summary class="htitle">Version history <span class="count" id="newsTag"></span></summary><ol class="news" id="newsList"></ol></details>
  </div>
</div>
<div class="overlay" id="rankOv" hidden>
  <div class="panel wide" role="dialog" aria-labelledby="rankTitle">
    <h2 id="rankTitle">${esc(C.name)} records</h2>
    <div class="tabs" id="rankTabs"><button data-tab="best" class="on">${TIME?'Best times':'High scores'}</button><button data-tab="stats">Stats</button><button data-tab="games">Games</button></div>
    <div id="rankBody"></div>
    <div class="actions"><button class="btn primary" id="rankClose">Close</button></div>
    <div class="scoreline"><span id="rankFoot"></span><button class="linkbtn" id="clearHistBtn">Clear all results</button></div>
  </div>
</div>
<div class="overlay" id="overOv" hidden>
  <div class="panel" role="dialog" aria-labelledby="overTitle">
    <div class="bigicon" id="overIcon">🏆</div>
    <h2 id="overTitle" style="text-align:center"></h2>
    <p class="lede" id="overText" style="text-align:center"></p>
    <div class="ogrid top">
      <button class="obtn hl" id="overHomeBtn"><span class="oi">🏠</span><b>Home</b><small>Player &amp; settings</small></button>
      <button class="obtn hl" id="overRankBtn"><span class="oi">🏆</span><b>Records</b><small>High scores</small></button>
    </div>
    <span class="olabel">Play again</span>
    <div class="ogrid">
      <button class="obtn go" id="againBtn"><span class="oi">🔁</span><b>Play again</b><small id="againSub"></small></button>
      <button class="obtn go" id="nextBtn"><span class="oi">⚡</span><b id="nextTitle"></b><small id="nextSub"></small></button>
    </div>
    <span class="olabel">This game</span>
    <div class="ogrid"><button class="obtn" id="seeBoardBtn" style="grid-column:span 2"><span class="oi">👀</span><b>Look at the game</b><small>See how it ended</small></button></div>
  </div>
</div>`);

  /* ---------- pause ---------- */
  const over=()=>!S.game||S.game.over;
  function syncPause(){$('pauseTxt').textContent=app.paused&&!over()?'Play':'Pause';}
  app.pause=()=>{if(over())return;app.paused=true;if(C.onPause)C.onPause();save();syncPause();};
  app.resume=()=>{if(over()||FG.overlayOpen())return;app.paused=false;if(C.onResume)C.onResume();syncPause();};
  $('pauseBtn').onclick=()=>{app.paused?app.resume():app.pause();};
  document.addEventListener('visibilitychange',()=>{if(document.hidden)app.pause();});
  addEventListener('blur',()=>app.pause());
  addEventListener('keydown',e=>{if(FG.overlayOpen())return;if(e.key==='p'||e.key==='P'||e.key==='Escape'){e.preventDefault();app.paused?app.resume():app.pause();}});
  setInterval(()=>{if(!app.paused&&!over())save();},4000);
  /* draws the "Paused" curtain on the game canvas */
  app.drawPaused=(ctx,w,h,u)=>{
    if(!app.paused||over()||FG.overlayOpen())return;
    ctx.fillStyle='rgba(0,0,0,.55)';ctx.fillRect(0,0,w,h);ctx.fillStyle='#fff';ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=`900 ${Math.round(u*1.3)}px ui-rounded,system-ui,sans-serif`;ctx.fillText(S.game&&S.game.started?'Paused':'Ready?',w/2,h/2-u*.5);
    ctx.font=`700 ${Math.round(u*.6)}px system-ui,sans-serif`;ctx.fillText('Tap to play',w/2,h/2+u*.8);
  };

  /* ---------- new game / game over ---------- */
  function start(){S.game=C.newGame(S);S.game.over=false;save();app.paused=false;if(C.onResume)C.onResume();syncPause();}
  app.start=start;
  let newArmed=0;
  $('newBtn').onclick=()=>{
    if(!over()&&S.game.started&&Date.now()-newArmed>3000){app.pause();newArmed=Date.now();FG.toast('Tap New again to start over',2500);return;}
    newArmed=0;start();};
  const best=app.best=(pid,cat)=>{let b=null;for(const r of S.results){if(r.p!==pid)continue;
    if(TIME){if(r.won&&!r.helped&&String(r.cat)===String(cat)&&(b===null||r.time<b))b=r.time;}else if(b===null||r.score>b)b=r.score;}return b;};
  app.finish=res=>{
    const g=S.game;if(g.over)return;g.over=true;
    const prev=best(S.player,res.cat);
    const r=Object.assign({id:'g'+Date.now().toString(36),at:Date.now(),p:S.player,ps:[S.player]},res);
    S.results.push(r);save();syncPause();
    setTimeout(()=>showOver(r,prev),C.overDelay||900);
  };
  function showOver(r,prev){
    if(TIME)return showOverTime(r,prev);
    const nb=r.score>0&&(prev==null||r.score>prev);
    $('overIcon').textContent=nb?'🏆':C.overIcon||'🎮';
    $('overTitle').textContent=nb?`New high score, ${pname(S.player)}!`:(C.overTitle||'Game over');
    $('overText').textContent=`${fmt(r.score)} points · ${C.resultMeta(r)} · ${fmtT(r.time)}.`+(prev!=null&&!nb?` Your best is ${fmt(prev)}.`:'');
    if(nb)FG.confetti();
    $('againSub').textContent=C.againSub?C.againSub(S):'';
    const nx=C.next&&C.next(S);
    if(nx){$('nextBtn').hidden=false;$('nextTitle').textContent=nx.title;$('nextSub').textContent=nx.sub||'';$('nextBtn').onclick=()=>{FG.hide('overOv');nx.apply();save();start();};}
    else $('nextBtn').hidden=true;
    FG.show('overOv');
  }
  function showOverTime(r,prev){
    const nb=r.won&&!r.helped&&(prev==null||r.time<prev);
    $('overIcon').textContent=r.won?'🏆':C.overIcon||'🎮';
    $('overTitle').textContent=r.won?(nb?`New best time, ${pname(S.player)}!`:`Well done, ${pname(S.player)}!`):(C.overTitle||'Game over');
    $('overText').textContent=r.won?`${catName(r.cat)} solved in ${fmtT(r.time)}.`+(prev!=null&&!nb?` Your best is ${fmtT(prev)}.`:'')+(r.helped?' Hints were used, so it is not a best time.':''):(C.loseText?C.loseText(r):'');
    if(r.won)FG.confetti();
    $('againSub').textContent=C.againSub?C.againSub(S):'';
    const nx=C.next&&C.next(S,r);
    if(nx){$('nextBtn').hidden=false;$('nextTitle').textContent=nx.title;$('nextSub').textContent=nx.sub||'';$('nextBtn').onclick=()=>{FG.hide('overOv');nx.apply();save();start();};}
    else $('nextBtn').hidden=true;
    FG.show('overOv');
  }
  $('againBtn').onclick=()=>{FG.hide('overOv');start();};
  $('seeBoardBtn').onclick=()=>FG.hide('overOv');
  $('overHomeBtn').onclick=()=>{FG.hide('overOv');openHome();};
  $('overRankBtn').onclick=()=>{FG.hide('overOv');openRank();};
  FG.setupScreen({fsBtn:'fsBtn',exitBtn:'exitBtn',autoRow:'autoFullRow',autoFull:()=>S.autoFull,onExit:()=>{app.pause();save();}});

  /* ---------- records ---------- */
  function statsFor(pid){const o={games:0,best:null,sum:0,time:0,wins:0};for(const r of S.results)if(r.p===pid){o.games++;o.sum+=r.score||0;o.time+=r.time||0;if(r.won)o.wins++;if(o.best===null||r.score>o.best)o.best=r.score;}return o;}
  function bestTable(){
    if(TIME){const ps=FG.players().filter(p=>S.results.some(r=>r.p===p.id));
      if(!ps.length)return'<div class="empty">Nothing solved yet. Your best times will show up here.</div>';
      const top={};for(const c of C.cats){let b=null;for(const p of ps){const t=best(p.id,c.v);if(t!=null&&(b===null||t<b))b=t;}top[c.v]=b;}
      return`<div class="tscroll"><table class="mini"><thead><tr><th>Player</th>${C.cats.map(c=>`<th>${esc(c.name)}</th>`).join('')}</tr></thead><tbody>${
        ps.map(p=>`<tr><td><b>${esc(p.name)}</b></td>${C.cats.map(c=>{const t=best(p.id,c.v);return`<td>${t==null?'–':(t===top[c.v]?'🥇 ':'')+fmtT(t)}</td>`;}).join('')}</tr>`).join('')}</tbody></table></div>`;}
    const rows=FG.players().map(p=>({p,s:statsFor(p.id)})).filter(x=>x.s.games).sort((a,b)=>b.s.best-a.s.best);
    if(!rows.length)return'<div class="empty">No games yet. Your high score will show up here.</div>';
    return`<div class="tscroll"><table class="mini"><thead><tr><th>Player</th><th>High score</th><th>Games</th></tr></thead><tbody>${
      rows.map((x,i)=>`<tr><td><b>${['🥇 ','🥈 ','🥉 '][i]||''}${esc(x.p.name)}</b></td><td><b>${fmt(x.s.best)}</b></td><td>${x.s.games}</td></tr>`).join('')}</tbody></table></div>`;
  }
  let rankTab='best',clearArmed=false;
  function renderRank(){
    document.querySelectorAll('#rankTabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===rankTab));
    let h;
    if(!S.results.length)h='<div class="empty">No games yet. Play one and your score shows up here.</div>';
    else if(rankTab==='best')h=bestTable();
    else if(rankTab==='stats'&&TIME)h=`<div class="tscroll"><table class="rank"><thead><tr><th></th><th>Player</th><th>Games</th><th>Solved</th><th>Time played</th></tr></thead><tbody>${
      FG.players().map(p=>({p,s:statsFor(p.id)})).filter(x=>x.s.games).map(x=>`<tr><td></td><td class="nm">${esc(x.p.name)}</td><td>${x.s.games}</td><td>${x.s.wins}</td><td>${fmtT(x.s.time)}</td></tr>`).join('')}</tbody></table></div>`;
    else if(rankTab==='stats')h=`<div class="tscroll"><table class="rank"><thead><tr><th></th><th>Player</th><th>Games</th><th>Best</th><th>Average</th><th>Time played</th></tr></thead><tbody>${
      FG.players().map(p=>({p,s:statsFor(p.id)})).filter(x=>x.s.games).map(x=>`<tr><td></td><td class="nm">${esc(x.p.name)}</td><td>${x.s.games}</td><td>${fmt(x.s.best)}</td><td>${fmt(Math.round(x.s.sum/x.s.games))}</td><td>${fmtT(x.s.time)}</td></tr>`).join('')}</tbody></table></div>`;
    else h='<ul class="glist">'+S.results.slice().reverse().slice(0,50).map(r=>{const d=new Date(r.at);
      const when=d.toLocaleDateString(undefined,{day:'numeric',month:'short'})+' '+d.toLocaleTimeString(undefined,{hour:'2-digit',minute:'2-digit'});
      if(TIME)return`<li><span class="gt">${esc(pname(r.p))} · ${esc(catName(r.cat))}</span><span class="gm">${r.won?'Solved ✅':'Not solved'} · ${fmtT(r.time)}${r.helped?' · with hints':''} · ${when}</span></li>`;
      return`<li><span class="gt">${esc(pname(r.p))} · ${fmt(r.score)} points</span><span class="gm">${esc(C.resultMeta(r))} · ${fmtT(r.time)} · ${when}</span></li>`;}).join('')+'</ul>';
    $('rankBody').innerHTML=h;$('rankFoot').textContent=`${S.results.length} ${S.results.length===1?'game':'games'} saved on this device`;
    clearArmed=false;$('clearHistBtn').textContent='Clear all results';
  }
  function openRank(){app.pause();rankTab='best';renderRank();FG.show('rankOv');}
  app.openRank=openRank;
  $('rankBtn').onclick=openRank;
  $('rankTabs').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;rankTab=b.dataset.tab;renderRank();});
  $('rankClose').onclick=()=>FG.hide('rankOv');
  $('clearHistBtn').onclick=()=>{if(!clearArmed){clearArmed=true;$('clearHistBtn').textContent='Tap again to clear everything';return;}S.results=[];save();renderRank();};

  /* ---------- home ---------- */
  let delArmed=null;
  function renderHome(){
    const ps=FG.players();if(!ps.some(p=>p.id===S.player))S.player=ps[0].id;
    $('playerSeg').innerHTML=ps.map(p=>`<button data-p="${p.id}" class="${p.id===S.player?'on':''}">${esc(p.name)}</button>`).join('');
    $('settingsBox').innerHTML=(C.settings||[]).map(s=>`<span class="optlabel">${esc(s.label)}</span><div class="seg" data-s="${s.id}">${
      s.choices.map(c=>`<button data-v="${c.v}" class="${String(S[s.id])===String(c.v)?'on':''}">${esc(c.name)}${c.small?`<small>${esc(c.small)}</small>`:''}</button>`).join('')}</div>`).join('');
    $('homeRecords').innerHTML=bestTable();
    $('themeGrid').innerHTML=Object.entries(C.themes).map(([k,t])=>`<button class="tcard${k===S.theme?' on':''}" data-k="${k}"><span class="tn">${esc(t.label)}</span><span class="tstrip" style="background:${t.sw[0]}">${
      t.sw.slice(1,6).map(c=>c.startsWith('#')?`<i style="background:${c}"></i>`:`<i>${c}</i>`).join('')}</span></button>`).join('');
    $('themeGrid').hidden=Object.keys(C.themes).length<2;
    document.querySelectorAll('[data-t]').forEach(i=>{i.checked=!!S[i.dataset.t];});
    $('pCount').textContent=ps.length;
    $('roster').innerHTML=ps.map(p=>{const st=statsFor(p.id);
      return`<li><input data-id="${p.id}" value="${esc(p.name)}" maxlength="14" aria-label="Player name"><span class="rec">${TIME?st.wins+' solved':st.best==null?'–':'Best '+fmt(st.best)}</span>
        <button class="del${delArmed===p.id?' armed':''}" data-del="${p.id}" aria-label="Remove ${esc(p.name)}">${delArmed===p.id?'Remove?':'✕'}</button></li>`;}).join('');
    $('newsList').innerHTML=FG.newsHTML(C.changelog);
    const fresh=S.seenVersion&&S.seenVersion!==C.version;$('newsTag').textContent=fresh?'New':'v'+C.version;$('newsTag').classList.toggle('new',!!fresh);
    const live=S.game&&!S.game.over&&S.game.started;
    $('startBtn').textContent=live?'Start new game':'Start playing';$('backBtn').hidden=!live;
  }
  function openHome(){app.pause();delArmed=null;renderHome();FG.show('homeOv');
    if(S.seenVersion!==C.version){if(S.seenVersion)$('newsBox').open=true;S.seenVersion=C.version;save();}}
  app.openHome=openHome;
  $('playerSeg').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;S.player=b.dataset.p;save();renderHome();});
  $('settingsBox').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const id=b.closest('[data-s]').dataset.s,s=C.settings.find(x=>x.id===id);
    const c=s.choices.find(x=>String(x.v)===b.dataset.v);S[id]=c.v;save();renderHome();if(C.onSettings)C.onSettings(id);});
  $('themeGrid').addEventListener('click',e=>{const b=e.target.closest('.tcard');if(!b)return;S.theme=b.dataset.k;save();renderHome();if(C.onTheme)C.onTheme();});
  document.querySelectorAll('[data-t]').forEach(i=>i.addEventListener('change',()=>{S[i.dataset.t]=i.checked;save();if(i.dataset.t==='sound'&&S.sound)FG.sound.sfx.move();if(C.onSettings)C.onSettings(i.dataset.t);}));
  $('roster').addEventListener('input',e=>{const id=e.target.dataset.id;if(!id)return;FG.renamePlayer(id,e.target.value);
    $('playerSeg').querySelectorAll('button').forEach(b=>{if(b.dataset.p===id)b.textContent=e.target.value||'Player';});});
  $('roster').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;const id=b.dataset.del;
    if(FG.players().length<=2){b.textContent='Need 2';setTimeout(renderHome,1200);return;}
    if(delArmed!==id){delArmed=id;renderHome();return;}FG.removePlayer(id);delArmed=null;save();renderHome();});
  function addPlayer(){const v=$('newName').value.trim();if(!v){$('newName').focus();return;}const p=FG.addPlayer(v);S.player=p.id;$('newName').value='';save();renderHome();}
  $('addBtn').onclick=addPlayer;$('newName').addEventListener('keydown',e=>{if(e.key==='Enter')addPlayer();});
  $('startBtn').onclick=()=>{FG.hide('homeOv');start();};
  $('backBtn').onclick=()=>{FG.hide('homeOv');app.resume();};
  $('menuBtn').onclick=openHome;
  if(location.protocol.startsWith('http'))$('hubLink').hidden=false;
  setInterval(syncPause,300);
  return app;
};
