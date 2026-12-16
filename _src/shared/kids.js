/* Shared by the little-kid games (Dance Party, Beauty Salon, Yummy Kitchen):
   cartoon drawing helpers with ink outlines, emoji sprites, sparkles, the girl character, and kid-sized layout. */
const KID=(()=>{
  const INK='#3b2440';
  const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
  const hex=c=>{c=c.replace('#','');if(c.length===3)c=c.split('').map(x=>x+x).join('');const n=parseInt(c,16);return[n>>16&255,n>>8&255,n&255];};
  const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return'#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');};
  const shade=(c,k)=>k<1?mix(c,'#000000',1-k):mix(c,'#ffffff',k-1);
  const rgba=(c,a)=>{const A=hex(c);return`rgba(${A[0]},${A[1]},${A[2]},${a})`;};
  function rr(x,X,Y,w,h,r){r=Math.min(r,w/2,h/2);x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+w,Y,X+w,Y+h,r);x.arcTo(X+w,Y+h,X,Y+h,r);x.arcTo(X,Y+h,X,Y,r);x.arcTo(X,Y,X+w,Y,r);x.closePath();}
  /* fill the current path, then draw the ink outline */
  function ink(x,fill,lw,col){if(fill){x.fillStyle=fill;x.fill();}if(lw){x.lineWidth=lw;x.strokeStyle=col||INK;x.lineJoin='round';x.lineCap='round';x.stroke();}}
  function circle(x,cx,cy,r,fill,lw){x.beginPath();x.arc(cx,cy,Math.max(.01,r),0,Math.PI*2);ink(x,fill,lw);}
  function ellipse(x,cx,cy,rx,ry,rot,fill,lw){x.beginPath();x.ellipse(cx,cy,Math.max(.01,rx),Math.max(.01,ry),rot||0,0,Math.PI*2);ink(x,fill,lw);}
  function starPath(x,cx,cy,r,n,inner,rot){n=n||5;inner=inner||.5;rot=rot||-Math.PI/2;x.beginPath();
    for(let i=0;i<n*2;i++){const a=rot+i*Math.PI/n,rr2=i%2?r*inner:r;x[i?'lineTo':'moveTo'](cx+Math.cos(a)*rr2,cy+Math.sin(a)*rr2);}x.closePath();}
  function heartPath(x,cx,cy,s){x.beginPath();x.moveTo(cx,cy+s*.9);x.bezierCurveTo(cx-s*1.5,cy-s*.1,cx-s*.7,cy-s*1.1,cx,cy-s*.4);x.bezierCurveTo(cx+s*.7,cy-s*1.1,cx+s*1.5,cy-s*.1,cx,cy+s*.9);x.closePath();}
  /* thick limb with an ink edge: two strokes */
  function limb(x,pts,w,col,lw){x.lineCap='round';x.lineJoin='round';x.beginPath();pts.forEach((p,i)=>x[i?'lineTo':'moveTo'](p[0],p[1]));
    x.strokeStyle=INK;x.lineWidth=w+lw*2;x.stroke();x.strokeStyle=col;x.lineWidth=w;x.stroke();}
  /* emoji drawn once into a small canvas, then reused */
  const EM=new Map();
  function emoji(ch,size){size=Math.max(8,Math.round(size/4)*4);const k=ch+size;let c=EM.get(k);
    if(!c){c=document.createElement('canvas');c.width=c.height=Math.ceil(size*1.3);const x=c.getContext('2d');x.textAlign='center';x.textBaseline='middle';
      x.font=`${size}px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif`;x.fillText(ch,c.width/2,c.height/2+size*.06);EM.set(k,c);if(EM.size>300)EM.delete(EM.keys().next().value);}
    return c;}
  function drawEmoji(x,ch,cx,cy,size,rot){const m=x.getTransform?x.getTransform():null,k=m?Math.max(.01,Math.hypot(m.a,m.b)):(x.__pr||1);const c=emoji(ch,Math.min(512,size*k));const s=c.width/k*(size*k>512?size*k/512:1);
    if(rot){x.save();x.translate(cx,cy);x.rotate(rot);x.drawImage(c,-s/2,-s/2,s,s);x.restore();}else x.drawImage(c,cx-s/2,cy-s/2,s,s);}
  /* text with a thick outline, for big friendly words */
  function bigText(x,t,cx,cy,size,fill,out){x.save();x.font=`900 ${size}px ui-rounded,"SF Pro Rounded","Nunito",system-ui,sans-serif`;x.textAlign='center';x.textBaseline='middle';
    x.lineJoin='round';x.lineWidth=size*.22;x.strokeStyle=out||INK;x.strokeText(t,cx,cy);x.fillStyle=fill||'#fff';x.fillText(t,cx,cy);x.restore();}
  /* sparkles, stars, hearts and confetti bits */
  class FX{constructor(){this.p=[];}
    burst(cx,cy,o){o=o||{};const n=o.n||10,cols=o.cols||['#ffd23f','#ff5fa2','#7be0ff','#b28dff','#7ef29a'];
      for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(o.speed||160)*(.4+Math.random()*.8);
        this.p.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v-(o.up||60),g:o.g==null?260:o.g,life:0,max:(o.life||.8)*(.7+Math.random()*.5),
          s:(o.size||9)*(.6+Math.random()*.8),c:cols[i%cols.length],k:o.kind||(['star','dot','heart'][i%3]),r:Math.random()*6,vr:(Math.random()-.5)*8,em:o.em});}
      if(this.p.length>400)this.p.splice(0,this.p.length-400);}
    word(cx,cy,t,col,size){this.p.push({x:cx,y:cy,vx:0,vy:-60,g:0,life:0,max:.8,s:size||30,c:col||'#fff',k:'word',t});}
    update(dt){for(const p of this.p){p.life+=dt;p.vy+=p.g*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;}this.p=this.p.filter(p=>p.life<p.max);}
    draw(x){for(const p of this.p){const a=1-p.life/p.max;x.globalAlpha=Math.min(1,a*1.6);
      if(p.k==='word'){const sc=1+.25*Math.max(0,1-p.life*6);bigText(x,p.t,p.x,p.y,p.s*sc,p.c);}
      else if(p.k==='star'){x.save();x.translate(p.x,p.y);x.rotate(p.r);starPath(x,0,0,p.s,5,.48,0);x.fillStyle=p.c;x.fill();x.restore();}
      else if(p.k==='heart'){heartPath(x,p.x,p.y,p.s*.7);x.fillStyle=p.c;x.fill();}
      else if(p.k==='em')drawEmoji(x,p.em,p.x,p.y,p.s*2,p.r*.3);
      else if(p.k==='bit'){x.save();x.translate(p.x,p.y);x.rotate(p.r);x.fillStyle=p.c;x.fillRect(-p.s/2,-p.s/4,p.s,p.s/2);x.restore();}
      else{x.beginPath();x.arc(p.x,p.y,p.s*.45,0,7);x.fillStyle=p.c;x.fill();}}x.globalAlpha=1;}}

  /* ---------------- the girl (chibi style: big head, small body) ----------------
     Units: head radius = 1; origin at the feet on the floor, y down. Pose numbers come from the dance (or 0 for standing). */
  const SKIN={light:'#ffe0c7',warm:'#f6c9a0',tan:'#d9a274',brown:'#a86f48',dark:'#7a4a2e'};
  const HAIR={brown:'#7a4a24',black:'#2b2230',blond:'#f6c95b',red:'#d9622b',pink:'#ff8cc6',blue:'#6db8ff',purple:'#a678e8'};
  function girl(x,o,p){p=p||{};const lw=o.lw||.11,sk=o.skin,hc=o.hair,dc=o.dress,ac=o.accent||'#ffffff';
    const hop=p.hop||0,hip=p.hip||0,tilt=p.tilt||0,turn=p.turn==null?1:p.turn;
    x.save();x.translate(0,-hop);
    // legs
    const kneeL=p.kneeL||0,kneeR=p.kneeR||0;
    limb(x,[[-.3+hip*.3,-1.5],[-.32+hip*.15+kneeL*.25,-.8-kneeL*.15],[-.34,-.12]],.3,sk,lw);
    limb(x,[[.3+hip*.3,-1.5],[.32+hip*.15+kneeR*.25,-.8-kneeR*.15],[.34,-.12]],.3,sk,lw);
    ellipse(x,-.4,-.1,.27,.15,0,o.shoes||'#ff5fa2',lw);ellipse(x,.4,-.1,.27,.15,0,o.shoes||'#ff5fa2',lw);
    x.save();x.translate(hip*.35,0);x.rotate(tilt*.5);
    // back hair (long styles hang behind the body)
    const hx=0,hy=-4.15;
    const swing=p.swing||0;
    if(o.style==='long'||o.style==='wavy'){x.save();x.translate(hx,hy);x.rotate(tilt*.6);x.scale(turn,1);x.beginPath();x.moveTo(-1.05,-.1);
      x.bezierCurveTo(-1.35+swing*.2,1.2,-1.25+swing*.4,2.0,-.95+swing*.55,2.45);x.lineTo(.95+swing*.55,2.45);x.bezierCurveTo(1.25+swing*.4,2.0,1.35+swing*.2,1.2,1.05,-.1);x.closePath();ink(x,hc,lw);x.restore();}
    // arms behind the dress when turned away are not needed: always in front
    // dress
    const fl=1+(p.flare||0);
    x.beginPath();x.moveTo(-.48,-2.6);x.lineTo(.48,-2.6);x.quadraticCurveTo(.8*fl,-1.9,1.08*fl+swing*.1,-1.3);
    const sc=6;for(let i=0;i<=sc;i++){const t=i/sc,xx=1.08*fl+swing*.1-t*2.16*fl;x.quadraticCurveTo(xx+.18*fl,-1.12,xx,-1.3);}
    x.quadraticCurveTo(-.8*fl,-1.9,-.48,-2.6);x.closePath();ink(x,dc,lw);
    // dress shine and pattern
    x.save();x.clip();x.fillStyle=shade(dc,1.18);x.beginPath();x.ellipse(-.35,-2.0,.18,.6,-.2,0,7);x.fill();
    if(o.pattern==='dots'){x.fillStyle=ac;for(const [a,b] of [[-.5,-1.7],[.2,-1.9],[.6,-1.5],[-.1,-1.45],[.45,-2.2],[-.7,-1.4]]){x.beginPath();x.arc(a,b,.08,0,7);x.fill();}}
    else if(o.pattern==='stars'){for(const [a,b] of [[-.5,-1.7],[.25,-1.95],[.6,-1.5],[-.1,-1.45]]){starPath(x,a,b,.12,5,.5);x.fillStyle=ac;x.fill();}}
    else if(o.pattern==='stripes'){x.fillStyle=ac;for(let i=-3;i<4;i++){x.fillRect(i*.3,-2.7,.12,1.6);}}
    else if(o.pattern==='plaid'){x.fillStyle=rgba(ac,.45);for(let i=-4;i<5;i++)x.fillRect(i*.28,-2.7,.1,1.6);for(let j=0;j<6;j++)x.fillRect(-1.4,-2.6+j*.26,2.8,.09);}
    else if(o.pattern==='neon'){x.lineWidth=.07;x.strokeStyle=ac;for(let j=0;j<3;j++){x.beginPath();x.moveTo(-1.2,-1.5-j*.32);x.lineTo(1.2,-1.5-j*.32);x.stroke();}}
    else if(o.pattern==='zigzag'){x.beginPath();x.moveTo(-.15,-2.5);x.lineTo(.18,-2.0);x.lineTo(-.05,-1.95);x.lineTo(.2,-1.4);x.lineTo(-.25,-2.05);x.lineTo(-.02,-2.08);x.closePath();x.fillStyle=ac;x.fill();}
    x.restore();
    // body top
    rr(x,-.5,-3.25,1,.75,.25);ink(x,dc,lw);
    x.beginPath();x.moveTo(-.5,-2.62);x.lineTo(.5,-2.62);x.lineWidth=.14;x.strokeStyle=ac;x.stroke();
    // arms: shoulder → elbow → hand, angles in radians (0 = straight down, + = outward)
    const arm=(side,a1,a2)=>{const sx=side*.52,sy=-3.05,l1=.72,l2=.66;
      const e=[sx+Math.sin(a1)*l1*side,sy+Math.cos(a1)*l1],h=[e[0]+Math.sin(a1+a2)*l2*side,e[1]+Math.cos(a1+a2)*l2];
      limb(x,[[sx,sy],e,h],.26,sk,lw);circle(x,h[0],h[1],.17,sk,lw);return h;};
    const hL=arm(-1,p.armL1==null?.35:p.armL1,p.armL2==null?.2:p.armL2),hR=arm(1,p.armR1==null?.35:p.armR1,p.armR2==null?.2:p.armR2);
    if(o.hold)drawEmoji(x,o.hold,hR[0]+.1,hR[1]-.15,.7);
    // puffy sleeves
    circle(x,-.55,-3.02,.24,dc,lw);circle(x,.55,-3.02,.24,dc,lw);
    // neck and head
    x.save();x.translate(hx,hy);x.rotate(tilt*.7+(p.head||0));x.scale(turn,1);
    rr(x,-.17,.75,.34,.4,.1);ink(x,sk,lw);
    // side hair pieces behind the head
    if(o.style==='pigtails'){for(const s of [-1,1]){x.save();x.translate(s*.92,-.35);x.rotate(s*.35+swing*.35);
      x.beginPath();x.moveTo(0,-.1);x.bezierCurveTo(s*.75,-.2,s*.85,.7,s*.45,1.15);x.bezierCurveTo(s*.35,.6,s*.05,.35,0,.2);x.closePath();ink(x,hc,lw);x.restore();
      circle(x,s*.95,-.3,.14,ac,lw);}}
    if(o.style==='puffs'){for(const s of [-1,1]){circle(x,s*.95,-.75,.5,hc,lw);x.save();x.beginPath();x.arc(s*.95,-.75,.5,0,7);x.clip();x.fillStyle=shade(hc,1.15);x.beginPath();x.arc(s*.85,-.9,.2,0,7);x.fill();x.restore();}}
    if(o.style==='pony'){x.save();x.translate(.8,-.65);x.rotate(-.25+swing*.35);x.beginPath();x.moveTo(0,0);x.bezierCurveTo(.6,.1,.9,.8,.65,1.6);x.bezierCurveTo(.4,1.1,.1,.6,-.15,.25);x.closePath();ink(x,hc,lw);x.restore();}
    if(o.style==='bun'){circle(x,0,-1.15,.48,hc,lw);}
    // face
    circle(x,0,0,1,sk,lw);
    // ears
    // hair cap and bangs
    x.beginPath();x.arc(0,0,1.02,Math.PI*1.02,Math.PI*1.98);x.quadraticCurveTo(.75,-.35,.45,-.42);x.quadraticCurveTo(.3,-.2,.05,-.48);x.quadraticCurveTo(-.2,-.2,-.4,-.45);x.quadraticCurveTo(-.75,-.3,-1.02,-.02);x.closePath();
    ink(x,hc,lw);x.save();x.clip();x.fillStyle=shade(hc,1.2);x.beginPath();x.ellipse(-.35,-.72,.35,.12,-.3,0,7);x.fill();x.restore();
    if(o.style==='wavy'||o.style==='long'){for(const s of [-1,1]){x.beginPath();x.moveTo(s*.98,-.3);x.quadraticCurveTo(s*1.18,.5,s*.92,1.05);x.quadraticCurveTo(s*.78,.4,s*.8,-.2);x.closePath();ink(x,hc,lw);}}
    // eyes
    const blink=p.blink||0,happy=p.happy||0;
    for(const s of [-1,1]){const ex=s*.38,ey=.05;
      if(happy>.5||blink>.5){x.beginPath();x.arc(ex,ey+.08,.17,Math.PI*1.1,Math.PI*1.9);x.lineWidth=.1;x.strokeStyle=INK;x.stroke();}
      else{ellipse(x,ex,ey,.16,.22,0,INK,0);circle(x,ex-.05,ey-.08,.065,'#fff',0);circle(x,ex+.05,ey+.07,.03,'#fff',0);
        x.beginPath();x.moveTo(ex+s*.12,ey-.15);x.lineTo(ex+s*.24,ey-.23);x.lineWidth=.06;x.strokeStyle=INK;x.stroke();}}
    // cheeks and mouth
    ellipse(x,-.62,.33,.17,.1,0,'rgba(255,110,140,.45)',0);ellipse(x,.62,.33,.17,.1,0,'rgba(255,110,140,.45)',0);
    const m=p.mouth||0;// 0 smile, 1 open "o", 2 big open smile
    if(m===1){ellipse(x,0,.48,.1,.13,0,'#c2365a',.06);}
    else if(m===2){x.beginPath();x.moveTo(-.25,.4);x.quadraticCurveTo(0,.78,.25,.4);x.closePath();ink(x,'#c2365a',.07);x.beginPath();x.ellipse(0,.6,.1,.06,0,0,7);x.fillStyle='#ff8fa8';x.fill();}
    else{x.beginPath();x.moveTo(-.2,.42);x.quadraticCurveTo(0,.6,.2,.42);x.lineWidth=.08;x.strokeStyle=INK;x.stroke();}
    // accessory on the head
    accessory(x,o.acc,ac,lw);
    x.restore();
    x.restore();x.restore();}
  function accessory(x,k,ac,lw){
    if(k==='crown'){x.beginPath();x.moveTo(-.5,-.85);x.lineTo(-.55,-1.35);x.lineTo(-.28,-1.08);x.lineTo(0,-1.45);x.lineTo(.28,-1.08);x.lineTo(.55,-1.35);x.lineTo(.5,-.85);x.closePath();ink(x,'#ffd23f',lw);
      circle(x,0,-1.0,.08,'#ff5fa2',0);circle(x,-.3,-.95,.06,'#7be0ff',0);circle(x,.3,-.95,.06,'#7be0ff',0);}
    else if(k==='bow'){x.save();x.translate(.55,-.82);x.rotate(.3);for(const s of [-1,1]){x.beginPath();x.moveTo(0,0);x.lineTo(s*.42,-.22);x.lineTo(s*.42,.22);x.closePath();ink(x,ac,lw);}circle(x,0,0,.11,ac,lw);x.restore();}
    else if(k==='flower'){x.save();x.translate(.6,-.78);for(let i=0;i<5;i++){const a=i/5*Math.PI*2;circle(x,Math.cos(a)*.17,Math.sin(a)*.17,.13,ac,lw*.8);}circle(x,0,0,.1,'#ffd23f',lw*.8);x.restore();}
    else if(k==='star'){x.save();x.translate(.55,-.85);starPath(x,0,0,.3,5,.5,-Math.PI/2+.2);ink(x,'#ffd23f',lw);x.restore();}
    else if(k==='shell'){x.save();x.translate(.58,-.8);x.rotate(.4);x.beginPath();x.moveTo(0,.12);x.arc(0,.12,.32,Math.PI,0);x.closePath();ink(x,'#ff9ec7',lw);
      for(let i=-2;i<=2;i++){x.beginPath();x.moveTo(0,.12);x.lineTo(i*.13,-.15);x.lineWidth=.04;x.strokeStyle=INK;x.stroke();}x.restore();}
    else if(k==='antenna'){for(const s of [-1,1]){x.beginPath();x.moveTo(s*.35,-.9);x.lineTo(s*.55,-1.5);x.lineWidth=.07;x.strokeStyle=INK;x.stroke();starPath(x,s*.55,-1.55,.17,5,.5);ink(x,ac,lw*.8);}}
    else if(k==='earmuffs'){x.beginPath();x.arc(0,0,1.05,Math.PI*1.15,Math.PI*1.85);x.lineWidth=.16;x.strokeStyle=INK;x.stroke();x.lineWidth=.1;x.strokeStyle=ac;x.stroke();
      circle(x,-1.0,-.05,.3,'#ffffff',lw);circle(x,1.0,-.05,.3,'#ffffff',lw);}
    else if(k==='straw'){x.save();x.translate(0,-.72);ellipse(x,0,0,1.45,.32,0,'#f3cf6a',lw);x.beginPath();x.moveTo(-.65,0);x.quadraticCurveTo(-.6,-.75,0,-.78);x.quadraticCurveTo(.6,-.75,.65,0);x.closePath();ink(x,'#f3cf6a',lw);
      x.fillStyle=ac==='#ffffff'?'#ff4d5a':ac;x.fillRect(-.64,-.22,1.28,.16);circle(x,.5,-.2,.13,'#ff8fd0',lw*.6);x.restore();}
    else if(k==='visor'){x.beginPath();x.arc(0,0,1.04,Math.PI*1.08,Math.PI*1.92);x.lineWidth=.22;x.strokeStyle=INK;x.stroke();x.lineWidth=.13;x.strokeStyle='#e8f2ff';x.stroke();
      x.beginPath();x.arc(0,0,1.04,Math.PI*1.3,Math.PI*1.7);x.lineWidth=.08;x.strokeStyle=ac;x.stroke();for(const s of [-1,1]){x.beginPath();x.moveTo(s*.55,-.85);x.lineTo(s*.8,-1.4);x.lineWidth=.06;x.strokeStyle=INK;x.stroke();circle(x,s*.8,-1.45,.11,ac,lw*.7);}}
    else if(k==='phones'){x.beginPath();x.arc(0,-.05,1.12,Math.PI*1.05,Math.PI*1.95);x.lineWidth=.2;x.strokeStyle=INK;x.stroke();x.lineWidth=.12;x.strokeStyle=ac;x.stroke();
      for(const s of [-1,1]){rr(x,s*1.02-.2,-.38,.4,.62,.18);ink(x,ac,lw);rr(x,s*1.02-.1,-.28,.2,.42,.1);ink(x,'#1b1530',0);}}
    else if(k==='rocker'){for(const s of [-1,1]){starPath(x,s*.38,.04,.3,5,.55);ink(x,'#1b1530',lw);starPath(x,s*.32,-.02,.1,5,.5);x.fillStyle='rgba(255,255,255,.6)';x.fill();}
      x.beginPath();x.moveTo(-.12,0);x.quadraticCurveTo(0,-.06,.12,0);x.lineWidth=.06;x.strokeStyle=INK;x.stroke();}
    else if(k==='candy'){x.save();x.translate(.6,-.82);x.rotate(.2);circle(x,0,0,.2,'#ff5fa2',lw);x.beginPath();x.moveTo(-.2,0);x.lineTo(-.42,-.15);x.lineTo(-.42,.15);x.closePath();ink(x,'#ffd23f',lw*.8);
      x.beginPath();x.moveTo(.2,0);x.lineTo(.42,-.15);x.lineTo(.42,.15);x.closePath();ink(x,'#ffd23f',lw*.8);x.restore();}
  }

  /* ---------------- background music: a gentle little loop made on the fly (Web Audio) ----------------
     KID.music.want(on, opts) each frame: starts or stops the loop. opts: {seed, bpm, key, inst:'marimba'|'bell'|'flute'|'pluck', vol} */
  const music=(()=>{let a=null,bus=null,on=false,t0=0,next=0,timer=null,song=null,key='';
    const mf=m=>440*Math.pow(2,(m-69)/12);
    function env(g,t,att,peak,dec){g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(peak,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+att+dec);}
    function o(type,f,t,dur,peak,att){const os=a.createOscillator(),g=a.createGain();os.type=type;os.frequency.setValueAtTime(f,t);env(g,t,att||.006,peak,dur);os.connect(g);g.connect(bus);os.start(t);os.stop(t+dur+.05);}
    function inst(kind,m,t,v){const f=mf(m);
      if(kind==='bell'){o('sine',f,t,1.1,v);o('sine',f*2.76,t,.35,v*.25);}
      else if(kind==='flute'){o('triangle',f,t,.5,v*1.2,.04);}
      else if(kind==='pluck'){o('triangle',f,t,.35,v*1.1);o('sine',f*2,t,.15,v*.3);}
      else{o('sine',f,t,.5,v*1.1);o('sine',f*4,t,.06,v*.35);}}
    function make(op){let sd=0;for(const ch of String(op.seed||'x'))sd=(sd*31+ch.charCodeAt(0))>>>0;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
      const sc=[0,2,4,7,9],k=op.key||60,prog=[[0,4,7],[9,12,16],[5,9,12],[7,11,14]];
      const phrase=()=>{const out=[];let idx=5;for(let b=0;b<8;b+=R()<.3?1:.5){if(R()<.25)continue;idx=Math.max(2,Math.min(10,idx+(R()<.5?1:-1)*(R()<.7?1:2)));out.push([b,k+12*Math.floor(idx/5)+sc[idx%5]-12]);}return out;};
      const A=phrase(),B=phrase();const mel=[];[A,B,A,B.map(n=>n)].forEach((p,i)=>p.forEach(([b,m])=>mel.push([i*8+b,m])));
      return{bpm:op.bpm||96,k,prog,mel,inst:op.inst||'marimba',vol:op.vol||.5};}
    function beat(b,t){const s=song,bar=Math.floor(b/4)%8,ch=s.prog[bar%4],bb=b%4,v=.05;
      if(bb===0||bb===2)inst('pluck',s.k-24+ch[0],t,v*1.3);
      if(bb===1||bb===3)for(const c of ch)inst('pluck',s.k-12+c,t,v*.35);
      const lb=b%32;for(const [mb,m] of s.mel)if(Math.abs(mb-lb)<.01)inst(s.inst,m,t,v*1.2);}
    function tick(){if(!on||!a)return;const spb=60/song.bpm;while(t0+next*spb<a.currentTime+.3){const t=t0+next*spb;if(t>=a.currentTime-.02)beat(next,t);next+=.5;}}
    function start(op){a=window.FG&&FG.sound.ctx&&FG.sound.ctx();if(!a||a.state!=='running')return;
      if(!song||key!==op.seed){song=make(op);key=op.seed;next=0;}
      bus=a.createGain();bus.gain.value=0;bus.gain.setTargetAtTime(song.vol,a.currentTime,.4);bus.connect(a.destination);t0=a.currentTime+.1-next*60/song.bpm;on=true;timer=setInterval(tick,60);tick();}
    function stop(){if(!on)return;on=false;clearInterval(timer);const b=bus;try{b.gain.setTargetAtTime(0,a.currentTime,.08);}catch(e){}setTimeout(()=>{try{b.disconnect();}catch(e){}},600);}
    function want(w,op){if(w&&!on)start(op);else if(!w&&on)stop();}
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stop();});
    return{want,stop,get on(){return on;}};})();
  /* scale an element (canvas) to its box at a capped pixel ratio */
  function fit(cv,w,h,pr){const W=Math.max(1,Math.round(w*pr)),H=Math.max(1,Math.round(h*pr));if(cv.width!==W)cv.width=W;if(cv.height!==H)cv.height=H;cv.style.width=w+'px';cv.style.height=h+'px';return[W,H];}
  return{music,INK,clamp,lerp,mix,shade,rgba,rr,ink,circle,ellipse,starPath,heartPath,limb,emoji,drawEmoji,bigText,FX,girl,accessory,SKIN,HAIR,fit};
})();
