/* Four in a Row rules + computer player. 7 columns x 6 rows, row 0 at the top.
   Cells: 0 empty, 1 first player ('w'), 2 second player ('b'). Runs in a Web Worker too. */
const COLS=7,ROWS=6,ORDER=[3,2,4,1,5,0,6];
const pieceOf=t=>t==='w'?1:2;
const oppOf=t=>t==='w'?'b':'w';
function emptyBoard(){return Array(COLS*ROWS).fill(0);}
function dropRow(b,c){for(let r=ROWS-1;r>=0;r--)if(!b[r*COLS+c])return r;return -1;}
function legal(b){return ORDER.filter(c=>!b[c]);}
function lineAt(b,r,c){
  const p=b[r*COLS+c];if(!p)return null;
  for(const [dr,dc] of [[0,1],[1,0],[1,1],[1,-1]]){
    const cells=[[r,c]];
    for(const s of [1,-1]){let rr=r+dr*s,cc=c+dc*s;while(rr>=0&&rr<ROWS&&cc>=0&&cc<COLS&&b[rr*COLS+cc]===p){cells.push([rr,cc]);rr+=dr*s;cc+=dc*s;}}
    if(cells.length>=4)return cells.map(([a,d])=>a*COLS+d);
  }
  return null;
}
function play(st,c){
  const b=st.board.slice(),r=dropRow(b,c);if(r<0)return null;
  b[r*COLS+c]=pieceOf(st.turn);
  const line=lineAt(b,r,c);
  return{board:b,turn:oppOf(st.turn),moves:(st.moves||0)+1,last:r*COLS+c,line,full:b.every(x=>x)};
}
/* search uses make/unmake on one array for speed */
const WIN=100000;let nodes=0,deadline=0;const STOP={};
function windowScore(a,b,c,d,me){
  let m=0,o=0;for(const x of [a,b,c,d]){if(x===me)m++;else if(x)o++;}
  if(m&&o)return 0;
  if(m===3)return 40;if(m===2)return 8;if(o===3)return -60;if(o===2)return -8;return 0;
}
function evalB(b,me){
  let s=0;
  for(let r=0;r<ROWS;r++)if(b[r*COLS+3]===me)s+=6;else if(b[r*COLS+3])s-=6;
  for(let r=0;r<ROWS;r++)for(let c=0;c<COLS;c++){
    const i=r*COLS+c;
    if(c<=3)s+=windowScore(b[i],b[i+1],b[i+2],b[i+3],me);
    if(r<=2)s+=windowScore(b[i],b[i+COLS],b[i+2*COLS],b[i+3*COLS],me);
    if(r<=2&&c<=3)s+=windowScore(b[i],b[i+COLS+1],b[i+2*COLS+2],b[i+3*COLS+3],me);
    if(r<=2&&c>=3)s+=windowScore(b[i],b[i+COLS-1],b[i+2*COLS-2],b[i+3*COLS-3],me);
  }
  return s;
}
function negamax(b,me,d,a,beta,ply){
  if((++nodes&2047)===0&&Date.now()>deadline)throw STOP;
  const ms=legal(b);if(!ms.length)return 0;
  if(d<=0)return evalB(b,me);
  const opp=me===1?2:1;
  for(const c of ms){const r=dropRow(b,c),i=r*COLS+c;b[i]=me;
    if(lineAt(b,r,c)){b[i]=0;return WIN-ply;}
    b[i]=0;}
  for(const c of ms){const r=dropRow(b,c),i=r*COLS+c;b[i]=me;
    const v=-negamax(b,opp,d-1,-beta,-a,ply+1);b[i]=0;
    if(v>=beta)return beta;if(v>a)a=v;}
  return a;
}
const LEVELS={e:{depth:2,noise:45,blunder:.22,ms:300},m:{depth:5,noise:10,blunder:.04,ms:700},h:{depth:12,noise:0,blunder:0,ms:1500},
  hint:{depth:12,noise:0,blunder:0,ms:1500},eval:{depth:7,noise:0,blunder:0,ms:300}};
function think(st,level){
  const L=LEVELS[level]||LEVELS.m,b=st.board.slice(),me=pieceOf(st.turn),opp=me===1?2:1;nodes=0;
  const root=legal(b);if(!root.length)return null;
  if(Math.random()<L.blunder)return{col:root[Math.floor(Math.random()*root.length)],score:0};
  let scored=root.map(c=>({c,s:0})),done=null;const t0=Date.now();deadline=t0+L.ms;
  try{
    for(let d=1;d<=L.depth;d++){
      const cur=[];let best=-1e9;
      for(const r of scored){
        const row=dropRow(b,r.c),i=row*COLS+r.c;b[i]=me;
        let v;if(lineAt(b,row,r.c))v=WIN;else v=-negamax(b,opp,d-1,-1e9,-(best-(L.noise*2+1)),1);
        b[i]=0;cur.push({c:r.c,s:v});if(v>best)best=v;
      }
      cur.sort((p,q)=>q.s-p.s);scored=cur;done=cur;
      if(best>WIN-100||Date.now()-t0>L.ms*.45)break;
    }
  }catch(e){if(e!==STOP)throw e;}
  const list=done||scored;let pick=list[0],bv=-1e9;
  for(const r of list){const v=r.s+(Math.random()*2-1)*L.noise;if(v>bv){bv=v;pick=r;}}
  return{col:pick.c,score:list[0].s};
}
