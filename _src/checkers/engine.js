/* Checkers rules + computer player. Pure functions, also run inside a Web Worker.
   board: 64 cells, row 0 at the top. 'w' light man, 'W' light king, 'b' dark man, 'B' dark king.
   Light moves up (toward row 0). rules: 'br' Brazilian (men capture backwards, flying kings, take the most pieces)
   or 'en' English draughts (men move and capture forward only, kings move one square). */
const DR=[[-1,-1],[-1,1],[1,-1],[1,1]];
const inb=(r,c)=>r>=0&&r<8&&c>=0&&c<8;
const isK=p=>p==='W'||p==='B';
const sideOf=p=>p?p.toLowerCase():null;
const fwd=col=>col==='w'?-1:1;
const lastRow=col=>col==='w'?0:7;
const oppOf=col=>col==='w'?'b':'w';
function initialBoard(){
  const b=Array(64).fill(null);
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){if((r+c)%2!==1)continue;if(r<3)b[r*8+c]='b';else if(r>4)b[r*8+c]='w';}
  return b;
}
function firstTurn(rules){return rules==='en'?'b':'w';}
function capsFrom(b,p,col,R,path,taken,out){
  const origin=path[0],cur=path[path.length-1],r=cur>>3,c=cur&7,k=isK(p),opp=oppOf(col),fly=k&&R==='br';
  const empty=i=>!b[i]||i===origin;
  for(const [dr,dc] of DR){
    if(!k&&R==='en'&&dr!==fwd(col))continue;
    let rr=r+dr,cc=c+dc;
    if(fly){while(inb(rr,cc)&&empty(rr*8+cc)){rr+=dr;cc+=dc;}}
    if(!inb(rr,cc))continue;
    const mid=rr*8+cc,mp=b[mid];
    if(!mp||mid===origin||sideOf(mp)!==opp||taken.includes(mid))continue;
    let lr=rr+dr,lc=cc+dc;
    while(inb(lr,lc)&&empty(lr*8+lc)){
      const land=lr*8+lc,nt=taken.concat(mid),np=path.concat(land);
      if(!k&&R==='en'&&(land>>3)===lastRow(col))out.push({from:origin,to:land,path:np.slice(1),caps:nt});
      else{const n=out.length;capsFrom(b,p,col,R,np,nt,out);if(out.length===n)out.push({from:origin,to:land,path:np.slice(1),caps:nt});}
      if(!fly)break;lr+=dr;lc+=dc;
    }
  }
}
function genMoves(st){
  const b=st.board,col=st.turn,R=st.rules;let caps=[];
  for(let i=0;i<64;i++){const p=b[i];if(p&&sideOf(p)===col)capsFrom(b,p,col,R,[i],[],caps);}
  if(caps.length){
    if(R==='br'){const mx=Math.max(...caps.map(m=>m.caps.length));caps=caps.filter(m=>m.caps.length===mx);}
    const seen=new Set();return caps.filter(m=>{const k=m.from+'-'+m.to+'-'+m.caps.slice().sort((a,b)=>a-b).join('.');if(seen.has(k))return false;seen.add(k);return true;});
  }
  const out=[];
  for(let i=0;i<64;i++){const p=b[i];if(!p||sideOf(p)!==col)continue;const r=i>>3,c=i&7,k=isK(p);
    for(const [dr,dc] of DR){
      if(!k&&dr!==fwd(col))continue;
      let rr=r+dr,cc=c+dc;
      while(inb(rr,cc)&&!b[rr*8+cc]){out.push({from:i,to:rr*8+cc,path:[rr*8+cc],caps:[]});if(!(k&&R==='br'))break;rr+=dr;cc+=dc;}
    }}
  return out;
}
function applyMove(st,m){
  const b=st.board.slice(),p=b[m.from],col=sideOf(p);
  b[m.from]=null;for(const c of m.caps)b[c]=null;
  let np=p,crowned=false;
  if(!isK(p)&&(m.to>>3)===lastRow(col)){np=p.toUpperCase();crowned=true;}
  b[m.to]=np;
  const quiet=(isK(p)&&!m.caps.length)?(st.quiet||0)+1:0;
  return{board:b,turn:oppOf(col),rules:st.rules,quiet,ply:(st.ply||0)+1,crowned};
}

/* computer player */
const LEVELS={e:{depth:2,noise:70,blunder:.25,ms:400},m:{depth:4,noise:22,blunder:.05,ms:900},h:{depth:10,noise:4,blunder:0,ms:1500},hint:{depth:10,noise:0,blunder:0,ms:1500},eval:{depth:6,noise:0,blunder:0,ms:300}};
const WIN=100000;let nodes=0,deadline=0;const STOP={};
function evalB(st){
  const b=st.board,kv=st.rules==='br'?320:170;let s=0;
  for(let i=0;i<64;i++){const p=b[i];if(!p)continue;const w=sideOf(p)==='w',r=i>>3,c=i&7;let v;
    if(isK(p))v=kv+((c>1&&c<6&&r>1&&r<6)?6:0);
    else{const adv=w?7-r:r;v=100+adv*4+((c>1&&c<6&&r>1&&r<6)?4:0)+((w&&r===7)||(!w&&r===0)?6:0)+((c===0||c===7)?-2:0);}
    s+=w?v:-v;}
  return st.turn==='w'?s:-s;
}
function search(st,d,a,beta,ply,ext){
  if((++nodes&1023)===0&&Date.now()>deadline)throw STOP;
  const ms=genMoves(st);
  if(!ms.length)return -WIN+ply;
  if(st.quiet>=40)return 0;
  if(d<=0){if(!ms[0].caps.length||ext>=6)return evalB(st);ext++;d=1;}
  ms.sort((x,y)=>y.caps.length-x.caps.length);
  for(const m of ms){const v=-search(applyMove(st,m),d-1,-beta,-a,ply+1,ext);if(v>=beta)return beta;if(v>a)a=v;}
  return a;
}
function think(st,level){
  const L=LEVELS[level]||LEVELS.m;nodes=0;
  const root=genMoves(st);if(!root.length)return null;
  if(root.length===1&&level!=='eval')return root[0];
  if(Math.random()<L.blunder)return root[Math.floor(Math.random()*root.length)];
  let scored=root.map(m=>({m,s:0})),done=null;const t0=Date.now();deadline=t0+L.ms;
  try{
    for(let d=1;d<=L.depth;d++){
      let best=-1e9;const cur=[];
      for(const r of scored){const lo=best-(L.noise*2+1);const v=-search(applyMove(st,r.m),d-1,-1e9,-lo,1,0);cur.push({m:r.m,s:v});if(v>best)best=v;}
      cur.sort((p,q)=>q.s-p.s);scored=cur;done=cur;
      if(best>WIN-200||Date.now()-t0>L.ms*.45)break;
    }
  }catch(e){if(e!==STOP)throw e;}
  const list=done||scored;let pick=list[0],bv=-1e9;
  for(const r of list){const v=r.s+(Math.random()*2-1)*L.noise;if(v>bv){bv=v;pick=r;}}
  return Object.assign({score:list[0].s},pick.m);
}
