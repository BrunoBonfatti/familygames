/* shared by every game (also Family Chess, which does not use fg.js) */
const hEsc=t=>String(t).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  /* Home screen on one page: the main card keeps who plays, the options (as drop-down lists) and Start;
     the other cards (records, style, players, how to play, rules) open as sheets from a row of buttons.
     The version history is not shown: it lives in each game's CHANGELOG.md on GitHub. */
  function compactHome(){
    const panel=document.querySelector('.homepanel');if(!panel||panel.dataset.compact)return;panel.dataset.compact='1';
    const main=panel.querySelector('.matchcard');if(!main)return;
    // button groups in the main card become drop-down lists (the buttons stay, hidden, and still do the work)
    main.querySelectorAll('.seg').forEach(seg=>{
      const h=seg.previousElementSibling&&seg.previousElementSibling.matches('.htitle')?seg.previousElementSibling:null;
      const row=document.createElement('label');row.className='orow';const sp=document.createElement('span');sp.textContent=h?(/^who/i.test(h.textContent)?'Player':h.textContent.replace(/\s*\(.*\)\s*/,'')):'';
      const sel=document.createElement('select');row.append(sp,sel);seg.before(row);seg.hidden=true;if(h)h.hidden=true;
      const btns=()=>[...seg.querySelectorAll('button')];
      const sync=()=>{const b=btns();sel.innerHTML=b.map((x,i)=>{const c=x.cloneNode(true);c.querySelectorAll('small').forEach(n=>n.remove());
        return`<option value="${i}"${x.classList.contains('on')?' selected':''}>${hEsc(c.textContent.trim())}</option>`;}).join('');};
      sync();new MutationObserver(sync).observe(seg,{childList:true,subtree:true,attributes:true,attributeFilter:['class']});
      sel.onchange=()=>{const b=btns()[+sel.value];if(b)b.click();};
    });
    let rows=main.querySelectorAll('.orow');if(rows.length){const w=document.createElement('div');w.className='orows';rows[0].before(w);rows.forEach(r=>w.append(r));}
    // sheets
    document.body.insertAdjacentHTML('beforeend','<div class="overlay" id="sheetOv" hidden><div class="panel sheet" role="dialog"><div id="sheetBody"></div><div class="actions"><button class="btn primary" id="sheetClose">Done</button></div></div></div>');
    const bar=document.createElement('div');bar.className='hchips';main.after(bar);
    const icon=t=>/score|record|best/i.test(t)?'🏆':/style|look|board|theme/i.test(t)?'🎨':/player/i.test(t)?'👥':/how/i.test(t)?'❓':/rule/i.test(t)?'📜':'⚙️';
    let open=null;
    const close=()=>{if(open){open.card.hidden=true;open.home.after(open.card);open.home.remove();open=null;}document.getElementById('sheetOv').hidden=true;};
    document.getElementById('sheetClose').onclick=close;document.getElementById('sheetOv').addEventListener('click',e=>{if(e.target.id==='sheetOv')close();});
    const clear=panel.querySelector('.clearrow');
    [...panel.children].filter(c=>c.matches('.hcard')&&c!==main&&c.id!=='newsBox').forEach(card=>{
      const t=card.querySelector('.htitle');const label=t?[...t.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('').trim():'More';
      if(clear&&/score|record|best/i.test(label)){card.append(clear);clear.hidden=false;}
      card.hidden=true;card.classList.add('sheeted');
      const short=/^how/i.test(label)?'How to play':label;
      const b=document.createElement('button');b.type='button';b.className='hchip';b.innerHTML=`<span class="hci">${icon(label)}</span>${hEsc(short)}`;bar.append(b);
      b.onclick=()=>{const home=document.createComment('card');card.before(home);open={card,home};document.getElementById('sheetBody').append(card);card.hidden=false;if(card.tagName==='DETAILS')card.open=true;document.getElementById('sheetOv').hidden=false;};
    });
    if(clear&&clear.parentElement===panel)clear.hidden=true;
  }

