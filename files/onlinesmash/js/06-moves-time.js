/* ===== 技一覧 =====
 必殺(B): 無=波動弾(空中:三連弾) / ↑=昇龍撃 / ←→=突進(空中:ドリルキック) / ↓=大地震(空中:急降下)
 防御+B(地上): 無=気合い衝撃波 / ↑=落雷 / ←→=ブーメラン / ↓=地雷
 通常: A=ジャブ(空中:回転斬り) / 方向+A=スマッシュ / ↑+A=打ち上げ(空中:対空斬り) / ↓+A=足払い(空中:メテオキック)
 防御+←→ = 回避ロール(無敵)
 急降下: 落下の加速(vy)が大きいほどダメージ・吹っ飛び・着地衝撃・エフェクトが強くなる */
const SPN={proj:'波動弾!',tri:'三連弾!',up:'昇龍撃!',dash:'突進!',drill:'ドリルキック!',quake:'大地震!',dive:'急降下!',
 burst:'気合い衝撃波!',thunder:'落雷!',boom:'ブーメラン!',mine:'地雷!',utilt:'打ち上げ!',sweep:'足払い!',nair:'回転斬り!',uair:'対空斬り!',dair:'メテオキック!'};
const mir=(a,f)=>f>0?a:Math.PI-a;
const DIVE={acc:2800,vmax:2400,v0:350};   /* 急降下: 追加加速度 / 最高速 / 威力が出始める速度 */

/* --- エフェクト部品 --- */
function fxAdd(o){const L=FINL?Math.max(1,LITE):LITE;if(L>=1&&(o.k==='ghost'||o.k==='glow'||(L>=2&&o.k==='line')))return o;{const dr=o.k==='line'?.55:o.k==='ghost'?.5:o.k==='ring'?.75:1;if(Math.random()>dr*(FINL?.6:1))return o;}o.t=0;fx.push(o);const cap=L>=2?50:L>=1?(FINL?70:90):150;if(fx.length>cap)fx.splice(0,fx.length-cap);return o;}
function fxRing(x,y,r,col,d,lw,sy){fxAdd({k:'ring',x,y,r,col,d:d||.4,lw:lw||6,sy:sy===undefined?1:sy});}
function fxArc(x,y,a0,a1,r,col,d,lw){fxAdd({k:'arc',x,y,a0,a1,r,col,d:d||.25,lw:lw||10});}
function fxGlow(x,y,r,col,d){fxAdd({k:'glow',x,y,r,col,d:d||.2});}
const PCAP=()=>LITE>=2?90:FINL?110:LITE>=1?160:280;
function fxBurst(x,y,col,n,s0,s1,life,sz,g,a0,a1){a0=a0===undefined?0:a0;a1=a1===undefined?6.28:a1;n=Math.max(1,Math.ceil(n*.55));if(LITE)n=Math.max(1,Math.ceil(n*(LITE>=2?.35:.55)));if(FINL)n=Math.max(1,Math.ceil(n*.45));
 for(let i=0;i<n;i++){const a=a0+Math.random()*(a1-a0),sp=s0+Math.random()*(s1-s0);
  parts.push({x,y,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:life*(.6+Math.random()*.4),l:life,col,s:sz||3,g:g||0});}
 if(parts.length>PCAP())parts.splice(0,parts.length-PCAP());}
function spark(x,y,col){fxBurst(x,y,col,10,100,350,.4,3);}
function ghost(p,col,d){fxAdd({k:'ghost',x:p.x,y:p.y,w:p.w,h:p.h,col,d:d||.3});}
function zig(x,y0,y1,w){const pts=[[x,y0]],n=9;for(let i=1;i<n;i++)pts.push([x+(Math.random()-.5)*(w||60),y0+(y1-y0)*i/n]);pts.push([x,y1]);return pts;}
/* 命中エフェクト(技ごとに変える) */
/* ===== ダメージ100%超え: 焦げエフェクト ===== */
const HASF=(()=>{try{return 'filter' in CanvasRenderingContext2D.prototype;}catch(e){return false;}})();
function burnIgnite(t){t.mn='焦げた!';t.mnt=.9;const cx=t.x,cy=t.y+t.h/2;
 fxBurst(cx,cy,'#ff7a1a',18,60,260,.6,4,-120);fxBurst(cx,cy,'#3a3330',10,30,140,.9,5,-60);fxRing(cx,cy,50,'#ff9d2e',.4,6);}
function burnEmit(p,dt){
 if(p.out||p.ko>0||!(vdm(p)>100)||state==='title'||state==='rules'||state==='ruleedit'||state==='setup'||state==='select'||state==='modes'||state==='comp'||state==='kpick')return;
 const b=Math.min(1,(p.dmg-100)/100);
 if(Math.random()<dt*(8+20*b))parts.push({x:p.x+(Math.random()-.5)*22,y:p.y+6+Math.random()*28,vx:(Math.random()-.5)*26,vy:-30-Math.random()*40,t:1,l:1,col:Math.random()<.5?'#4a4540':'#6b645d',s:3+Math.random()*3,g:-25});
 if(Math.random()<dt*(6+22*b))parts.push({x:p.x+(Math.random()-.5)*24,y:p.y+10+Math.random()*30,vx:(Math.random()-.5)*40,vy:-70-Math.random()*90,t:.55,l:.55,col:Math.random()<.5?'#ff7a1a':'#ffd23f',s:1.5+Math.random()*1.5,g:-60});
 if(parts.length>PCAP())parts.splice(0,parts.length-PCAP());}
function flame(x,y,w,h,ph,col){const t=performance.now()/1000,hh=h*(.7+.3*Math.sin(t*15+ph)),sw=Math.sin(t*8+ph*1.7)*w*.45;
 ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x-w/2,y);ctx.quadraticCurveTo(x-w/2,y-hh*.55,x+sw,y-hh);ctx.quadraticCurveTo(x+w/2,y-hh*.5,x+w/2,y);ctx.closePath();ctx.fill();}
function burnPre(p,bl){
 if(LITE>=1||FINL)return;
 const t=performance.now()/1000,cx=p.x,cy=p.y+p.h/2,fl=.75+.25*Math.sin(t*14+p.i*2.1);
 ctx.save();ctx.globalCompositeOperation='lighter';
 const g=ctx.createRadialGradient(cx,cy,4,cx,cy,48);g.addColorStop(0,'rgba(255,110,25,'+(.5*bl*fl).toFixed(3)+')');g.addColorStop(1,'rgba(255,60,0,0)');
 ctx.fillStyle=g;ctx.fillRect(cx-48,cy-48,96,96);ctx.restore();
 if(HASF)ctx.filter='brightness('+(1-.55*bl).toFixed(2)+') sepia('+(.6*bl).toFixed(2)+') contrast('+(1+.15*bl).toFixed(2)+')';}
function burnPost(p,bl){
 if(LITE>=1||FINL){const t0=performance.now()/1000;ctx.fillStyle='rgba(255,'+(110+Math.floor(70*Math.sin(t0*14+p.i)))+',30,'+(.35+.3*bl).toFixed(2)+')';ctx.fillRect(p.x-8,p.y+4,16,5);return;}
 if(HASF)ctx.filter='none';
 const t=performance.now()/1000,cx=p.x,top=p.y;
 if(!HASF){ctx.fillStyle='rgba(20,10,5,'+(.3*bl).toFixed(2)+')';ctx.beginPath();ctx.ellipse(cx,top+30,13,20,0,0,6.28);ctx.fill();}
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(let i=0;i<5;i++){const a=.45+.55*Math.sin(t*9+i*1.9+p.i);ctx.fillStyle='rgba(255,'+(90+i*25)+',20,'+(a*.8*bl).toFixed(2)+')';ctx.fillRect(cx-12+((i*7+3)%24),top+8+((i*11)%34),3,2);}
 ctx.restore();
 const n=1+Math.floor(bl*3.2);
 for(let i=0;i<n;i++){const x=cx+(i-(n-1)/2)*11,y=top+(i%2?12:18),ph=p.i*3+i*1.7;
  flame(x,y,12,12+22*bl,ph,'rgba(255,70,20,.9)');flame(x,y,7,7+14*bl,ph+.6,'rgba(255,220,90,.95)');}}

/* ダメージ100%超: HUDの数字を焦げた見た目にする(黒く焦げて縁が燃える+炎+煙) */
function burnNum(s,x,y,b,seed,sz){
 const t=performance.now()/1000;ctx.font='italic 900 '+(sz||44)+'px system-ui';const w=ctx.measureText(s).width;
 if(LITE<2){ctx.save();const base=y+3,n=Math.max(4,Math.round((w+12)/11));
  /* 根元の炎(数字の下端から上へ) */
  for(let k=0;k<n;k++){const fx=x-4+(k+.5)*(w+8)/n,ph=seed*2+k*1.7,hh=24+14*b+9*Math.sin(k*2.3+seed);
   flame(fx,base,15,hh,ph,'rgba(255,70,15,.8)');flame(fx,base,10,hh*.68,ph+.6,'rgba(255,145,25,.9)');flame(fx,base,5,hh*.4,ph+1.2,'rgba(255,230,110,.95)');}
  /* ちぎれて舞い上がる火の粉と炎のかけら */
  const m=LITE?7:16;for(let k=0;k<m;k++){const q=(t*(.75+(k%4)*.14)+k*.618+seed*.31)%1,fx=x+((k*47+seed*13)%Math.max(24,w))+Math.sin(t*5+k*2)*4*q,fy=base-4-q*(46+(k%3)*8),sz=(k%3?2.4:4.6)*(1-q)+.5;
   ctx.globalAlpha=Math.min(1,(1-q)*1.5);ctx.fillStyle=q<.35?'#ffe36e':q<.65?'#ff9a1f':'#ff4a14';ctx.beginPath();ctx.moveTo(fx,fy-sz*2.2);ctx.quadraticCurveTo(fx+sz*1.2,fy,fx,fy+sz);ctx.quadraticCurveTo(fx-sz*1.2,fy,fx,fy-sz*2.2);ctx.fill();}
  ctx.restore();}
 ctx.save();ctx.shadowColor='rgba(255,100,20,.9)';ctx.shadowBlur=12+6*Math.sin(t*9+seed);
 ctx.lineWidth=6;ctx.lineJoin='round';ctx.strokeStyle='#1a0e08';ctx.strokeText(s,x,y);
 const g=ctx.createLinearGradient(0,y-36,0,y);g.addColorStop(0,'#1c1512');g.addColorStop(.55,'#3b2a20');g.addColorStop(1,'#c2410c');ctx.fillStyle=g;ctx.fillText(s,x,y);ctx.restore();
 ctx.save();ctx.lineWidth=1.4;ctx.strokeStyle='rgba(255,'+(110+Math.floor(80*Math.sin(t*12+seed)))+',30,'+(.55+.35*b).toFixed(2)+')';ctx.strokeText(s,x,y);ctx.restore();
}
/* ===== タイム制 ===== */
const scr=p=>(p.kc||0)-(p.sdc||0);
function timeWinner(){const L=players.slice().sort((a,b)=>scr(b)-scr(a)||(b.stocks-a.stocks)||(a.dmg-b.dmg));
 const a=L[0],b=L[1];if(b&&scr(a)===scr(b)&&a.stocks===b.stocks&&Math.floor(a.dmg)===Math.floor(b.dmg))return null;return a;}
let SER=null;var CP={on:false};
function serNew(){SER={n:SERS[RULE.ser],i:1,win:{},sel0:sel};}
function serActive(){return !!SER&&SER.n>1&&!tut;}
function serDone(){return !serActive()||SER.i>=SER.n;}
function serChamp(){let b=null,bv=-1,tie=false;for(const k in SER.win){const v=SER.win[k];if(v>bv){bv=v;b=k;tie=false;}else if(v===bv)tie=true;}return(b===null||tie)?null:+b;}
function nextMatch(){if(!serActive()||SER.i>=SER.n)return;SER.i++;
 const N=STAGES.length-1;if(RULE.smt===1)sel=Math.floor(Math.random()*N);else if(RULE.smt===2)sel=(sel+1)%N;
 window.__serNext=true;startGame();window.__serNext=false;}
function finish(why){state='over';overT=0;slow=1.6;cut=null;finals=[];endWhy=why;endPend=null;buildResult();winner=RES.dr?null:RES.gs[0].ps[0];
 if(serActive()&&!RES.dr){const k=RES.gs[0].t;SER.win[k]=(SER.win[k]||0)+1;}if(CP.on&&CP.cur)compRecord();}
function buildResult(){
 const T=endWhy==='time',cmp=(a,b)=>T?(scr(b)-scr(a))||(b.stocks-a.stocks)||(a.dmg-b.dmg):((b.out?0:1)-(a.out?0:1))||((b.outT||0)-(a.outT||0))||(scr(b)-scr(a))||(a.dmg-b.dmg);
 const G={};players.forEach(p=>{const t=tmOf(p);(G[t]=G[t]||{t,ps:[]}).ps.push(p);});
 const gs=Object.values(G);
 gs.forEach(g=>{g.ps.sort(cmp);g.pt=g.ps.reduce((s,p)=>s+scr(p),0);g.stk=g.ps.reduce((s,p)=>s+Math.max(0,p.stocks),0);g.last=Math.max(...g.ps.map(p=>p.out?(p.outT||0):1e9));});
 gs.sort((a,b)=>T?(b.pt-a.pt)||(b.stk-a.stk):(b.last-a.last)||(b.pt-a.pt));
 const dr=gs.length>1&&(T?(gs[0].pt===gs[1].pt&&gs[0].stk===gs[1].stk):gs[0].last===gs[1].last);
 const rows=[];gs.forEach((g,gi)=>g.ps.forEach(p=>rows.push({p,rk:gi+1})));
 const best=f=>players.reduce((a,p)=>f(p)>f(a)?p:a,players[0]),a1=best(p=>p.kc||0),a2=best(p=>p.dd||0),aw=[];
 if((a1.kc||0)>0)aw.push('★最多KO P'+(a1.i+1)+' ('+a1.kc+')');if((a2.dd||0)>0)aw.push('★最大与ダメ P'+(a2.i+1)+' ('+Math.round(a2.dd)+'%)');
 RES={rows,gs,dr,T,aw,bk:(a1.kc||0)>0?a1:null,bd:(a2.dd||0)>0?a2:null};
}
function resultScreen(){
 const u=Math.min(W/960,H/540),e=Math.min(1,(overT-OVR)*2);if(e<=0||!RES)return;
 ctx.save();ctx.globalAlpha=e;ctx.fillStyle='rgba(8,12,34,.93)';ctx.fillRect(0,0,W,H);
 ctx.translate(W/2-480*u,H/2-270*u);ctx.scale(u,u);VT={ox:W/2-480*u,oy:H/2-270*u,u};resultDraw(overT-OVR);VT={ox:0,oy:0,u:1};ctx.restore();}
function resultDraw(t){
 const R=RES,n=R.rows.length,w0=R.dr?null:R.gs[0],now=performance.now();
 ctx.textBaseline='alphabetic';ctx.textAlign='center';ctx.font='italic 900 38px system-ui';T2('RESULT',480,44,'#ffd23f',8);
 ctx.font='bold 13px system-ui';T2(STAGES[sel].name+' / '+(RULE.mode===1?'タイム制 '+TIMES[RULE.time].n:RULE.mode===2?'体力制 HP'+HPS[RULE.hp]+' 残機'+RULE.stocks+'機':'残機制 '+RULE.stocks+'機')+(teamOn?' / チーム戦':'')+(serActive()?' / 連戦 '+SER.i+'/'+SER.n:'')+(CP.on&&CP.cur?' / '+compLabel():''),480,64,'#cfe',3,800);
 let y0=88;
 if(teamOn){ctx.font='bold 13px system-ui';ctx.textAlign='left';const ps=R.gs.map((g,i)=>[(i+1)+'位 '+TEAMS[g.t].n+'チーム '+g.pt+'pt',TEAMS[g.t].c]);let tw=0;ps.forEach(q=>tw+=ctx.measureText(q[0]).width+24);let x=480-(tw-24)/2;ps.forEach(q=>{T2(q[0],x,82,q[1],3);x+=ctx.measureText(q[0]).width+24;});y0=92;}
 const one=n<=4,cols=one?n:Math.ceil(n/2),gap=one?12:8,cw=(904-(cols-1)*gap)/cols,chh=one?(teamOn?312:322):(teamOn?148:158),X0=28;
 R.rows.forEach((r,i)=>{
  const p=r.p,top=r.rk===1&&!R.dr,cx0=X0+(i%cols)*(cw+gap),cy0=y0+(one?0:Math.floor(i/cols))*(chh+gap);
  const dl=(n-1-i)*.1,a=Math.min(1,Math.max(0,(t-.1-dl)*3.5));if(a<=0)return;
  const e=1-Math.pow(1-a,3),acc=teamOn?TEAMS[p.team].c:p.col,rc=['#ffd23f','#dfe6ee','#e8a56b'][r.rk-1]||'#fff';
  ctx.save();ctx.globalAlpha=a;ctx.translate(0,(1-e)*80);
  if(top){ctx.shadowColor='#ffd23f';ctx.shadowBlur=18;}
  const g=ctx.createLinearGradient(0,cy0,0,cy0+chh);g.addColorStop(0,top?'rgba(96,78,20,.92)':'rgba(30,40,92,.9)');g.addColorStop(1,'rgba(10,14,38,.94)');
  ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(cx0,cy0,cw,chh,12);ctx.fill();ctx.shadowBlur=0;
  ctx.lineWidth=top?4:2;ctx.strokeStyle=top?'#ffd23f':'rgba(255,255,255,.35)';ctx.stroke();
  ctx.fillStyle=acc;ctx.fillRect(cx0+10,cy0,cw-20,5);
  const rk=R.dr?'―':String(r.rk),sfx=R.dr?'':(['ST','ND','RD'][r.rk-1]||'TH');
  const nm='P'+(p.i+1)+' '+(p.nick||p.name)+(p.cpu?' CPU Lv'+p.lv:'');
  const val=[['KO',''+(p.kc||0)],['自滅',''+(p.sdc||0)],['与ダメ',Math.round(p.dd||0)+'%'],['被ダメ',Math.round(p.tk||0)+'%'],R.T?['スコア',scr(p)+'pt']:['残機',p.out?'脱落':(p.stocks>=50?'∞':p.stocks+'機')]];
  if(one){
   ctx.textAlign='left';ctx.font='italic 900 50px system-ui';T2(rk,cx0+14,cy0+58,rc,6);const rw=ctx.measureText(rk).width;ctx.font='italic 900 18px system-ui';T2(sfx,cx0+14+rw+3,cy0+58,rc,4);
   const s2=Math.min(2.6,cw/95),fy=cy0+66+48*s2-(top?Math.abs(Math.sin(now/300))*8:0);
   ctx.fillStyle='rgba(0,0,0,.3)';ctx.beginPath();ctx.ellipse(cx0+cw/2,cy0+66+48*s2+4,Math.min(40,cw*.2),7,0,0,6.283);ctx.fill();
   showChar(p.ch.id,cx0+cw/2,fy,s2,1,top?Math.sin(now/600)*.8:0);
   const ny=cy0+66+48*s2+24;ctx.textAlign='center';ctx.font='bold 15px system-ui';T2(nm,cx0+cw/2,ny,acc,4,cw-16);
   val.forEach((q,k)=>{const yy=ny+20+k*17;ctx.font='bold 12px system-ui';ctx.textAlign='left';T2(q[0],cx0+16,yy,'#8ff',3);ctx.font='bold 14px system-ui';ctx.textAlign='right';T2(q[1],cx0+cw-16,yy,(k===4&&p.out)?'#f88':'#fff',3);});
   const bd=[R.bk===p?'★最多KO':'',R.bd===p?'★最大与ダメ':''].filter(Boolean).join(' ');if(bd){ctx.textAlign='center';ctx.font='bold 11px system-ui';T2(bd,cx0+cw/2,cy0+chh-9,'#ffd23f',3,cw-12);}
  }else{
   ctx.textAlign='left';ctx.font='italic 900 30px system-ui';T2(rk,cx0+10,cy0+36,rc,5);const rw=ctx.measureText(rk).width;ctx.font='italic 900 12px system-ui';T2(sfx,cx0+10+rw+2,cy0+36,rc,3);
   ctx.font='bold 11px system-ui';T2(nm,cx0+10+rw+30,cy0+34,acc,3,cw-rw-42);
   drawIcon(p.ch.id,cx0+10,cy0+48,42,p.col);
   val.forEach((q,k)=>{const yy=cy0+64+k*17;ctx.font='bold 10px system-ui';ctx.textAlign='left';T2(q[0],cx0+60,yy,'#8ff',3);ctx.font='bold 11px system-ui';ctx.textAlign='right';T2(q[1],cx0+cw-8,yy,(k===4&&p.out)?'#f88':'#fff',3);});
  }
  ctx.restore();});
 ctx.textAlign='center';ctx.font='bold 15px system-ui';if(t>1)T2(R.aw.join('    '),480,436,'#ffd23f',4,900);
 if(serActive()&&t>.6){ctx.font='bold 13px system-ui';const nm=k=>teamOn?TEAMS[k].n+'チーム':'P'+(+k+1),ws=R.gs.map(g=>nm(g.t)+' '+(SER.win[g.t]||0)+'勝').join('   ');
  let msg=ws;if(serDone()){const c=serChamp();msg='連戦結果: '+(c===null?'引き分け':nm(c)+' の優勝!')+'   ('+ws+')';}T2(msg,480,455,serDone()?'#6dff9a':'#8ff',3,900);}
 if(t>.8&&CP.on){compOverBtns();}else if(t>.8){const nx=serActive()&&!serDone();btn(300,468,190,46,nx?'つぎの試合 [Enter]':'もう一度 [R]',nx?'skip_next':'replay',nx?'▶':'R',()=>{if(nx)nextMatch();else startGame();},{col:'rgba(190,140,20,.95)',fs:nx?15:16,glow:'#ffd23f'});
  btn(500,468,190,46,'ステージ選択','play_arrow','▶',()=>{state='select';},{fs:16});
  btn(700,468,150,46,'タイトル','home','H',()=>{state='title';},{fs:16});}
}
function drawKO(){
 const u=Math.min(W/960,H/540);
 for(const k of kos){const r=k.t,a=Math.max(0,1-r),c=k.col,x=k.x,y=k.y;
  ctx.save();ctx.lineJoin='round';
  if(r<.35){const v=1-r/.35,g=ctx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,Math.max(W,H)*.75);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,c);ctx.globalAlpha=v*.7;ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}
  ctx.strokeStyle='#fff';ctx.globalAlpha=Math.min(1,a*1.6);
  for(let i=0;i<26;i++){const an=i/26*6.283+k.seed,l0=(40+hash(i+k.seed)*80)*u*(1+r*2),l1=l0+(120+hash(i*3+k.seed)*260)*u*Math.min(1,r*5);ctx.lineWidth=(2+hash(i)*5)*u*a;ctx.beginPath();ctx.moveTo(x+Math.cos(an)*l0,y+Math.sin(an)*l0);ctx.lineTo(x+Math.cos(an)*l1,y+Math.sin(an)*l1);ctx.stroke();}
  for(let j=0;j<2;j++){const rr=Math.max(0,r*2.2-j*.25);ctx.globalAlpha=Math.max(0,1-rr)*.9;ctx.strokeStyle=j?'#fff':c;ctx.lineWidth=(14-j*8)*u*(1-rr*.5);ctx.beginPath();ctx.arc(x,y,(30+rr*420)*u,0,6.283);ctx.stroke();}
  ctx.globalAlpha=a;const s=Math.min(1,r/.12)*90*u*(1-r*.5);ctx.fillStyle='#fff';ctx.beginPath();for(let i=0;i<10;i++){const g=i*Math.PI/5+r*3,rad=i%2?s*.35:s;ctx.lineTo(x+Math.cos(g)*rad,y+Math.sin(g)*rad);}ctx.closePath();ctx.fill();ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,s*.3,0,6.283);ctx.fill();
  for(let i=0;i<6;i++){const d=Math.max(0,r-i*.035)*1100*u,z=(22-i*3)*u;ctx.globalAlpha=Math.max(0,1-r)*(1-i*.14);ctx.fillStyle=i?c:'#ffd23f';ctx.save();ctx.translate(x+Math.cos(k.ang)*d,y+Math.sin(k.ang)*d);ctx.rotate(r*14+i);ctx.beginPath();for(let q=0;q<10;q++){const rad=q%2?z*.4:z;ctx.lineTo(Math.cos(q*Math.PI/5)*rad,Math.sin(q*Math.PI/5)*rad);}ctx.closePath();ctx.fill();ctx.restore();}
  const tx=Math.max(150*u,Math.min(W-150*u,x)),ty=Math.max(110*u,Math.min(H-170*u,y)),pop=1+Math.max(0,1-r*7)*1.6;
  ctx.globalAlpha=Math.min(1,a*2.2);ctx.translate(tx,ty);ctx.rotate(-.08);ctx.scale(pop*u,pop*u);ctx.textAlign='center';
  ctx.restore();
  if(k.fin){const bh=Math.min(1,r*8)*Math.min(70*u,H*.12)*(r>.85?(1-r)/.15:1);ctx.fillStyle='#000';ctx.fillRect(0,0,W,bh);ctx.fillRect(0,H-bh,W,bh);
   if(r>.9){ctx.fillStyle='rgba(255,255,255,'+Math.min(1,(r-.9)*10)+')';ctx.fillRect(0,0,W,H);}}
 }
}
function drawTeamBar(){
 if(!teamOn||tut||state!=='play')return;const u=Math.min(W/960,H/540),ts=[...new Set(players.map(p=>p.team))];
 ctx.save();ctx.textAlign='right';ctx.textBaseline='alphabetic';ctx.font='bold '+(13*u)+'px system-ui';
 ts.forEach((t,i)=>{const ps=players.filter(p=>p.team===t);T2(TEAMS[t].n+'チーム '+ps.reduce((s,p)=>s+scr(p),0)+'pt / 残'+ps.filter(p=>!p.out).length+'人',W-10,(76+i*18)*u,TEAMS[t].c,3);});ctx.restore();}
function drawTimer(){
 if(RULE.mode!==1||tut||state!=='play'||!players)return;
 const u=Math.min(W/960,H/540),t=Math.max(0,tl),cs=Math.floor(t*100),m=Math.floor(cs/6000),ss=Math.floor(cs/100)%60,c2=cs%100,
  txt=m+':'+(ss<10?'0':'')+ss+'.'+(c2<10?'0':'')+c2,low=t<=10&&t>0,w=168*u,h=38*u,rm=(touchMode?62:12)*u,x=W-w-rm,y=10*u;
 ctx.save();ctx.fillStyle=low&&Math.floor(performance.now()/300)%2?'rgba(120,20,20,.92)':'rgba(10,15,40,.85)';
 ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fill();ctx.lineWidth=2*u;ctx.strokeStyle=low?'#ff6a6a':'#ffd23f';ctx.stroke();
 const ic=low?'#ff9a9a':'#ffd23f',cx=x+h/2+2*u,cy=y+h/2+2*u,r=10*u;
 ctx.strokeStyle=ic;ctx.fillStyle=ic;ctx.lineWidth=2.2*u;ctx.lineCap='round';
 ctx.beginPath();ctx.arc(cx,cy,r,0,6.283);ctx.stroke();
 ctx.fillRect(cx-3*u,cy-r-6*u,6*u,3.5*u);ctx.beginPath();ctx.moveTo(cx,cy-r-3*u);ctx.lineTo(cx,cy-r);ctx.stroke();
 ctx.beginPath();ctx.moveTo(cx+r*.8,cy-r*.8);ctx.lineTo(cx+r*1.05,cy-r*1.05);ctx.stroke();
 const an=-1.5708+(t%60)/60*6.283;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(an)*r*.75,cy+Math.sin(an)*r*.75);ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='bold '+(24*u)+'px system-ui';ctx.textAlign='left';ctx.textBaseline='middle';
 try{ctx.fontVariantNumeric='tabular-nums';}catch(e){}
 ctx.fillText(txt,x+h+6*u,y+h/2+1.5*u,w-h-14*u);ctx.restore();}
function drawScoreboard(){
 const u=Math.max(.7,Math.min(W/960,H/540)),L=players.slice().sort((a,b)=>scr(b)-scr(a)||(b.stocks-a.stocks)||(a.dmg-b.dmg)),x=14*u,y0=54*u;
 ctx.save();ctx.textBaseline='alphabetic';ctx.fillStyle='rgba(10,15,40,.85)';ctx.beginPath();ctx.roundRect(x-6*u,y0-22*u,256*u,(L.length*20+32)*u,8*u);ctx.fill();
 ctx.font='bold '+(13*u)+'px system-ui';ctx.textAlign='left';T2('スコア (KO − 落下)',x,y0-6*u,'#8ff',3);
 L.forEach((p,i)=>{const y=y0+(i+1)*20*u;ctx.textAlign='left';T2((i+1)+'位 P'+(p.i+1)+' '+(p.nick||p.name),x,y,p.col,3,120*u);ctx.textAlign='right';T2((p.kc||0)+'KO '+(p.sdc||0)+'落 = '+scr(p)+'pt',x+242*u,y,'#fff',3);});
 ctx.restore();}

function hitFx(x,y,k,dir,col,pw){pw=pw||0;const s=1+pw;
 if(k==='ice'){fxBurst(x,y,'#e8fbff',(14*s)|0,80,380,.5,5,200);fxBurst(x,y,'#7fd8ff',8,60,260,.4,4,100);fxRing(x,y,50*s,'#bff4ff',.3,6);fxGlow(x,y,60,'#bff4ff',.2);}
 else if(k==='fire'){fxBurst(x,y,'#ff7a2e',(14*s)|0,80,380,.5,5,-260);fxBurst(x,y,'#ffd23f',8,60,260,.4,4,-160);fxRing(x,y,50*s,'#ff8a3d',.3,6);fxGlow(x,y,60,'#ffb347',.2);}
 else if(k==='elec'){fxBurst(x,y,'#fff59a',16,150,520,.35,3);fxBurst(x,y,'#9ff',8,80,300,.3,3);fxAdd({k:'bolt',pts:zig(x,y-55,y+55,34),d:.22,col:'#fff59a'});fxGlow(x,y,70,'#fff59a',.2);}
 else if(k==='slash'){fxAdd({k:'line',x:x-dir*45,y:y+45,dx:dir*.7,dy:-.7,len:150,col:'#fff',lw:6,d:.22});fxAdd({k:'line',x:x-dir*35,y:y+50,dx:dir*.7,dy:-.7,len:130,col:col,lw:10,d:.22});fxBurst(x,y,col,8,100,300,.3,3);}
 else if(k==='wind'){for(let i=0;i<4;i++)fxAdd({k:'line',x:x-dir*30,y:y-24+i*15,dx:dir,dy:0,len:60+Math.random()*50,col:'#d8fff0',lw:3,d:.25});fxBurst(x,y,'#d8fff0',8,80,260,.3,3);}
 else if(k==='blast'){fxRing(x,y,60*s,col,.3,7);fxGlow(x,y,60,col,.2);fxBurst(x,y,col,8,100,320,.3,4);}
 else if(k==='rock'){fxBurst(x,y,'#a89570',12,100,380,.6,5,900,Math.PI,6.28);fxRing(x,y,50,'#ffd23f',.3,6);}
 else if(k==='meteor'){fxRing(x,y,70+130*pw,'#fff',.4,8,1);fxRing(x,y,40+90*pw,col,.5,10,1);fxGlow(x,y,90+100*pw,'#fff',.3);
  fxAdd({k:'star',x,y,r:50+80*pw,col:'#fff',d:.3});fxBurst(x,y,'#ffd23f',10+((20*pw)|0),150,600,.5,4);}
 else if(k==='star'){fxAdd({k:'star',x,y,r:34,col:'#fff',d:.2});fxBurst(x,y,col,6,100,300,.3,3);}
 else spark(x,y,'#fff');
}

function startRoll(p,d){if(p.roll>0||p.sh<.1)return;p.roll=.28;p.rdir=d||p.face;p.face=p.rdir;p.inv=Math.max(p.inv,.3);p.sh=Math.max(0,p.sh-.1);p.shOn=false;p.atk=-1;}
function endSp(p,cd){p.atk=-1;p.sp='';p.scd=cd===undefined?.35:cd;}
/* 通常攻撃(方向・空中で技が変わる) */
function startAtk(p,mv,sf,U,D){let s='';
 if(!mv&&!sf){if(U)s=p.ground?'utilt':'uair';else if(D)s=p.ground?'sweep':'dair';else if(!p.ground)s='nair';}
 p.atk=0;p.hit=false;p.fired=false;p.nh=0;p.dvOn=false;
 if(s){p.sp=s;p.smash=false;p.mn=SPN[s];p.mnt=.6;}
 else{p.sp='';p.smash=!!mv||sf;if(mv)p.face=mv;}
}
function startSp(p,m){
 if(p.scd>0)return;const f=p.face,g=p.ground;
 if(m[0]==='x'&&!g)m=m.slice(1);
 if(m[0]==='x'&&(p.xcd||0)>0)return;
 if(m==='n'){if(p.bcd>0)return;p.sp=g?'proj':'tri';p.bcd=g?.8:1;}
 else if(m==='u'){if(p.upu)return;p.upu=true;p.sp='up';p.vy=-800*p.ch.jmp;p.ground=false;p.vx=f*140;}
 else if(m==='s'){p.sp=g?'dash':'drill';}
 else if(m==='d'){p.sp=g?'quake':'dive';}
 else if(m==='xn'){p.sp='burst';}
 else if(m==='xu'){p.sp='thunder';}
 else if(m==='xs'){if(shots.some(q=>q.k==='boom'&&q.own===p))return;p.sp='boom';}
 else if(m==='xd'){p.sp='mine';}
 else return;
 p.atk=0;p.hit=false;p.smash=false;p.fired=false;p.nh=0;p.dvOn=false;p.dvf=0;p.mn=SPN[p.sp];p.mnt=.9;
 const c=p.ch.col,fy=p.y+p.h;
 if(p.sp==='up'){fxRing(p.x,fy,70,'#ff8a3d',.4,8,.3);fxBurst(p.x,fy,'#ffb347',14,80,320,.5,4,0,3.6,5.8);}
 else if(p.sp==='dive'){fxRing(p.x,p.y+p.h/2,46,c,.18,4,1);}
 else if(p.sp==='thunder'){const o=nearest(p);p.tx=(o&&Math.abs(o.x-p.x)<420)?o.x:p.x+f*170;p.tfy=o?o.y+o.h:fy;
  if(!o||Math.abs(o.x-p.x)>=420)p.tfy=fy;fxAdd({k:'warn',x:p.tx,y:p.tfy,d:.5});}
}
function hitBox(p,hx,hy,w,h,fn){hitBlocks(hx,hy,w,h);let any=false;for(const o of players){if(o===p||ally(p,o)||o.out||o.ko>0||o.inv>0)continue;
 if(hx<o.x+o.w/2&&hx+w>o.x-o.w/2&&hy<o.y+o.h&&hy+h>o.y){fn(o);any=true;}}return any;}
function spUpd(p,dt){
 p.atk+=dt;const t=p.atk,f=p.face,m=p.sp,c=p.ch.col,cx=p.x,fy=p.y+p.h,away=o=>Math.sign(o.x-p.x)||f;
 if(m==='uq')uqUpd(p,dt);
 else if(m==='proj'){p.vx*=.9;
  if(t>=.12&&!p.fired){p.fired=true;shots.push({k:'orb',x:p.x+f*24,y:p.y+26,vx:f*560,vy:0,own:p,t:1.4,col:c});
   fxRing(p.x+f*24,p.y+26,34,c,.25,5);fxGlow(p.x+f*24,p.y+26,40,c,.2);fxBurst(p.x+f*24,p.y+26,c,8,80,260,.3,3);}
  if(t>=.36)endSp(p);}
 else if(m==='tri'){p.vx*=.97;if(t<.1)p.vy=Math.min(p.vy,40);
  if(t>=.1&&!p.fired){p.fired=true;p.vy=Math.min(p.vy,-200);
   [-.05,.35,.75].forEach(a=>shots.push({k:'bolt',x:p.x+f*20,y:p.y+24,vx:f*Math.cos(a)*640,vy:Math.sin(a)*640,own:p,t:1,col:c}));
   fxRing(p.x+f*20,p.y+24,28,c,.2,4);fxBurst(p.x+f*20,p.y+24,c,8,100,300,.25,3);}
  if(t>=.34)endSp(p);}
 else if(m==='up'){p.vx=f*140;
  if(t>=.03&&!p.fired){p.fired=true;fxArc(cx,p.y+30,mir(.3,f),mir(-2.5,f),62,'#ff8a3d',.3,12);}
  if(t<.4){fxBurst(cx,p.y+p.h*.6,Math.random()<.5?'#ff7a2e':'#ffd23f',2,10,90,.45,5,-280);}
  if(t>=.03&&t<=.34&&!p.hit&&hitBox(p,p.x-32,p.y-40,64,80,o=>hurt(p,o,{b:9,k0:380,ks:7,ang:1.2,dir:f||1,sm:true,fx:'fire'})))p.hit=true;
  if(t>=.5)endSp(p);}
 else if(m==='dash'){
  if(t<.28)p.vx=f*(p.ground?640:560)*p.ch.spd;else p.vx*=.8;
  if(t<.28&&t>=p.nh){p.nh=t+.045;ghost(p,c,.3);
   fxAdd({k:'line',x:cx-f*20,y:p.y+8+Math.random()*34,dx:-f,dy:0,len:60+Math.random()*50,col:'#fff',lw:3,d:.2});
   if(p.ground)fxBurst(cx-f*14,fy,'#cbb98f',2,20,120,.3,4,200,Math.PI,6.28);}
  if(t>=.04&&t<=.28&&!p.hit&&hitBox(p,f>0?p.x:p.x-50,p.y+2,50,42,o=>hurt(p,o,{b:8,k0:400,ks:7,ang:.45,dir:f||1,sm:true,fx:'wind'})))p.hit=true;
  if(t>=.42)endSp(p);}
 else if(m==='drill'){
  if(t<.12){p.vx*=.8;p.vy=Math.min(p.vy,0)*.5;fxBurst(cx,p.y+p.h/2,'#fff',1,20,80,.2,3);}
  else{p.vx=f*430;p.vy=640;
   if(t>=p.nh){p.nh=t+.08;const last=t>=.5;
    hitBox(p,p.x-28,p.y+8,56,p.h+10,o=>hurt(p,o,{b:last?8:3,k0:last?380:150,ks:last?7:3,ang:last?.7:.3,dir:f,sm:last,fx:last?'blast':'star'}));
    fxBurst(cx-f*10,p.y+p.h*.4,'#ffe9a0',3,50,200,.25,3);ghost(p,c,.2);}
   fxAdd({k:'line',x:cx-f*14,y:p.y+4,dx:-f*.55,dy:-.8,len:50,col:'#fff',lw:3,d:.15});
   if(p.ground||t>=.7){if(p.ground){fxRing(cx,fy,60,c,.35,6,.3);fxBurst(cx,fy,'#cbb98f',10,60,300,.4,4,500,Math.PI,6.28);}endSp(p);return;}}
  if(t>=.7)endSp(p);}
 else if(m==='quake'){p.vx*=.8;
  if(t>=.2&&!p.fired){p.fired=true;quakes.push({x:cx,y:fy,t:0,s:1});shake=Math.max(shake,.25);
   fxRing(cx,fy,190,'#ffd23f',.5,9,.12);fxRing(cx,fy,120,'#fff',.35,5,.12);
   const mk=d=>{let x=0;const a=[[0,0]];for(let i=0;i<8;i++){x+=d*(18+Math.random()*16);a.push([x,(Math.random()-.3)*9]);}return a;};
   fxAdd({k:'crack',x:cx,y:fy,d:.8,a:mk(1),b:mk(-1)});
   fxBurst(cx,fy,'#a89570',22,100,420,.7,5,900,Math.PI,6.28);
   hitBox(p,p.x-105,p.y+p.h-36,210,44,o=>hurt(p,o,{b:10,k0:420,ks:8,ang:1.05,dir:Math.sign(o.x-p.x)||f,sm:true,fx:'rock'}));}
  if(t>=.55)endSp(p);}
 else if(m==='dive'){
  if(t<.16){p.vy=Math.min(p.vy,-70);p.vx*=.9;p.dvf=0;fxBurst(cx,p.y+p.h/2,c,1,40,120,.18,3);}
  else if(p.ground&&p.dvOn){ /* 着地: 直前の速度(dvf)に応じた衝撃 */
   const lf=p.dvf||0,r=40+110*lf;
   quakes.push({x:cx,y:fy,t:.4*(1-lf),s:1+lf*1.2});shake=Math.max(shake,.12+.38*lf);
   fxRing(cx,fy,70+190*lf,lf>.6?'#fff':c,.45,6+8*lf,.25);
   if(lf>.25){hitBox(p,cx-r,fy-34,2*r,44,o=>hurt(p,o,{b:3+11*lf,k0:260+260*lf,ks:5+4*lf,ang:1.0,dir:Math.sign(o.x-p.x)||f,sm:true,fx:'rock',pw:lf}));
    fxBurst(cx,fy,'#a89570',Math.round(8+26*lf),80,260+300*lf,.6,5,900,Math.PI,6.28);
    if(lf>.7){flash=Math.max(flash,.18);slow=Math.max(slow,.15);fxGlow(cx,fy,150,'#fff',.3);}}
   p.vx=0;endSp(p);return;}
  else{
   p.vx=f*50;
   if(!p.dvOn){p.dvOn=true;p.vy=Math.max(p.vy,200);}
   p.vy+=DIVE.acc*dt; /* 重力(1800)に追加で加速 */
   const pw=Math.max(0,Math.min(1,(p.vy-DIVE.v0)/(DIVE.vmax-DIVE.v0)));p.dvf=pw;
   const col=pw>.66?'#fff':pw>.33?'#ff9d2e':c;
   ghost(p,col,.2);fxGlow(cx,p.y+p.h/2,30+34*pw,col,.1);
   fxAdd({k:'line',x:cx+(Math.random()-.5)*44,y:p.y+Math.random()*20,dx:0,dy:-1,len:40+160*pw,col,lw:2+3*pw,d:.18});
   if(pw>.3)fxBurst(cx,p.y+8,pw>.66?'#fff':'#ff9d2e',1+((pw*3)|0),20,120,.35,4+3*pw,-120,3.6,5.8);
   if(pw>.7&&p.mn!=='隕石落下!!'){p.mn='隕石落下!!';p.mnt=.9;}
   const sw=Math.max(0,p.vy*dt);
   if(!p.hit&&hitBox(p,p.x-26,p.y+p.h-12,52,38+sw,o=>{hurt(p,o,{b:5+19*pw,k0:240+340*pw,ks:4+7*pw,ang:o.ground?.95:-1.15,dir:o.ground?(Math.sign(o.x-p.x)||f):f,sm:true,fx:'meteor',pw});
     if(pw>.4){shake=Math.max(shake,.15+.35*pw);flash=Math.max(flash,.2*pw);slow=Math.max(slow,.2*pw);}})){
    p.hit=true;p.vy=-300-250*pw;p.vx=0;endSp(p);return;}}
  if(t>=1.6)endSp(p);}
 else if(m==='burst'){p.vx*=.8;
  if(t>=.12&&!p.fired){p.fired=true;shake=Math.max(shake,.18);const cy=p.y+p.h/2;
   fxRing(cx,cy,150,'#fff',.4,8,1);fxRing(cx,cy,110,c,.5,12,1);fxGlow(cx,cy,120,c,.3);fxBurst(cx,cy,c,24,150,520,.45,4);
   hitBox(p,cx-95,p.y-18,190,p.h+36,o=>hurt(p,o,{b:6,k0:380,ks:6,ang:.7,dir:away(o),sm:true,fx:'blast'}));}
  if(t>=.12&&t<=.4)for(const q of shots){if(q.own===p||!(q.k==='orb'||q.k==='bolt'||q.k==='boom'||q.k==='ice'))continue;
   if(Math.hypot(q.x-cx,q.y-(p.y+24))<140){q.own=p;q.col=c;q.vx=-q.vx*1.25;q.vy=-(q.vy||0);q.t=Math.max(q.t,1.2);fxRing(q.x,q.y,26,'#fff',.2,4,1);}}
  if(t>=.42){p.xcd=.9;endSp(p);}}
 else if(m==='thunder'){p.vx*=.8;
  if(t>=.5&&!p.fired){p.fired=true;const gy=p.tfy,tx=p.tx;
   fxAdd({k:'bolt',pts:zig(tx,gy-760,gy,70),d:.35,col:'#fff59a'});
   fxRing(tx,gy,110,'#fff59a',.4,8,.25);fxGlow(tx,gy,140,'#fff59a',.3);
   fxBurst(tx,gy,'#fff59a',26,100,500,.5,4,300,Math.PI,6.28);fxBurst(tx,gy,'#fff',10,60,300,.4,3,200,Math.PI,6.28);
   shake=Math.max(shake,.35);flash=Math.max(flash,.14);
   hitBox(p,tx-38,gy-760,76,790,o=>hurt(p,o,{b:12,k0:400,ks:8,ang:1.15,dir:Math.sign(o.x-tx)||f,sm:true,fx:'elec'}));}
  if(t>=.85){p.xcd=2;endSp(p);}}
 else if(m==='boom'){p.vx*=.8;
  if(t>=.15&&!p.fired){p.fired=true;shots.push({k:'boom',x:cx+f*22,y:p.y+26,vx:f*560,vy:0,f,own:p,t:2.6,col:c,hit:{}});fxRing(cx+f*22,p.y+26,30,c,.25,5);}
  if(t>=.35){p.xcd=1.2;endSp(p);}}
 else if(m==='mine'){p.vx*=.8;
  if(t>=.2&&!p.fired){p.fired=true;const ms=shots.filter(q=>q.k==='mine'&&q.own===p);if(ms.length>=2)ms[0].t=0;
   shots.push({k:'mine',x:cx+f*28,y:fy-8,vx:0,vy:0,own:p,t:8,arm:.7,col:c,g:1800});
   fxRing(cx+f*28,fy,30,c,.3,4,.3);fxBurst(cx+f*28,fy,'#cbb98f',6,30,120,.3,3,300,Math.PI,6.28);}
  if(t>=.4){p.xcd=.8;endSp(p);}}
 else if(m==='utilt'||m==='uair'){p.vx*=m==='utilt'?.8:.97;
  if(t>=.04&&!p.fired){p.fired=true;fxArc(cx,p.y+30,mir(.3,f),mir(-2.5,f),56,m==='utilt'?'#fff':c,.28,11);}
  if(t>=.06&&t<=.2&&!p.hit&&hitBox(p,cx-34,p.y-46,68,60,o=>hurt(p,o,{b:7,k0:300,ks:7,ang:1.4,dir:away(o),sm:false,fx:'slash'})))p.hit=true;
  if(t>=.38)endSp(p,.12);}
 else if(m==='sweep'){p.vx*=.8;
  if(t>=.08&&!p.fired){p.fired=true;fxArc(cx,fy-20,mir(-.9,f),mir(.5,f),62,'#fff',.25,10);fxBurst(cx+f*30,fy,'#cbb98f',8,40,200,.35,4,300,Math.PI,6.28);
   fxAdd({k:'line',x:cx+f*20,y:fy-8,dx:f,dy:0,len:80,col:'#fff',lw:3,d:.2});}
  if(t>=.1&&t<=.22&&!p.hit&&hitBox(p,f>0?cx:cx-86,fy-26,86,26,o=>hurt(p,o,{b:6,k0:240,ks:5,ang:.35,dir:f,sm:false,fx:'wind'})))p.hit=true;
  if(t>=.4)endSp(p,.12);}
 else if(m==='nair'){p.vx*=.97;
  if(t>=.04&&t<=.4&&t>=p.nh){p.nh=t+.1;const last=t>=.3;
   hitBox(p,cx-46,p.y-8,92,p.h+16,o=>hurt(p,o,{b:last?6:3,k0:last?330:150,ks:last?6:3,ang:last?.8:.9,dir:away(o),sm:last,fx:'slash'}));
   fxArc(cx,p.y+p.h/2,t*30,t*30+4.2,48,c,.18,8);}
  if(t>=.46)endSp(p,.15);}
 else if(m==='dair'){p.vx*=.97;
  if(t<.08)p.vy=Math.min(p.vy,60);else p.vy=Math.max(p.vy,380);
  if(t>=.08&&!p.fired){p.fired=true;fxArc(cx,p.y+22,mir(.3,f),mir(2.0,f),44,'#ffd23f',.25,9);}
  if(t>=.08)fxAdd({k:'line',x:cx+(Math.random()-.5)*20,y:p.y+4,dx:0,dy:-1,len:50,col:'#fff',lw:3,d:.15});
  if(t>=.08&&t<=.34&&!p.hit&&hitBox(p,cx-26,fy-8,52,40,o=>hurt(p,o,{b:8,k0:260,ks:5,ang:-1.2,dir:away(o),sm:true,fx:'meteor',pw:.2})))
   {p.hit=true;p.vy=-420;endSp(p,.12);return;}
  if((p.ground&&t>.1)||t>=.42)endSp(p,.12);}
 else endSp(p);
}
/* 飛び道具 */
const SHD={orb:{b:7,k0:300,ks:7,ang:.5,fx:'blast',r:12},bolt:{b:4,k0:190,ks:4,ang:.5,fx:'star',r:9},boom:{b:5,k0:230,ks:5,ang:.55,fx:'slash',r:16}};
function mineBoom(q){const x=q.x,y=q.y;q.t=0;shake=Math.max(shake,.22);
 fxRing(x,y,100,'#ff8a3d',.4,9,.6);fxRing(x,y,60,'#fff',.3,6,.6);fxGlow(x,y,110,'#ffb347',.3);
 fxBurst(x,y,'#ff7a2e',22,100,460,.55,5,-120);fxBurst(x,y,'#ffd23f',10,80,300,.4,4);
 hitBox(q.own,x-58,y-72,116,88,o=>hurt(q.own,o,{b:10,k0:380,ks:8,ang:1.0,dir:Math.sign(o.x-x)||1,sm:true,fx:'fire'}));}
function updShots(dt){
 for(const q of shots){if(UQS[q.k]){updUq(q,dt);continue;}q.age=(q.age||0)+dt;q.t-=dt;
  if(q.k==='mine'){
   if(q.g){const pb=q.y+8;q.vy+=q.g*dt;q.y+=q.vy*dt;
    for(const s of floors())if(q.vy>=0&&q.x>s.x&&q.x<s.x+s.w&&pb<=s.y+2&&q.y+8>=s.y){q.y=s.y-8;q.vy=0;q.g=0;q.on=s;break;}}
   if(q.on&&blocks.indexOf(q.on)<0&&q.on.hp!==undefined)q.g=1800;
   if(q.on&&q.on.vx)q.x+=q.on.vx*dt;
   if(q.arm>0)q.arm-=dt;
   else for(const o of players){if(q.t<=0)break;if(o===q.own||ally(q.own,o)||o.out||o.ko>0)continue;
    if(Math.abs(q.x-o.x)<o.w/2+16&&o.y+o.h>q.y-12&&o.y<q.y+18){mineBoom(q);break;}}
   if(q.y>BZ.y1)q.t=0;
   continue;}
  if(q.k==='boom'){q.vx-=q.f*740*dt;q.rot=(q.rot||0)+dt*22;
   if(q.age>.6){q.y+=(q.own.y+26-q.y)*Math.min(1,5*dt);if(Math.abs(q.x-q.own.x)<22&&q.vx*q.f<0)q.t=0;}
   if(q.own.out||q.own.ko>0)q.t=0;
   if(Math.random()<.7)parts.push({x:q.x,y:q.y,vx:0,vy:0,t:.25,l:.25,col:q.col,s:3,g:0});}
  else if(q.k==='orb'||!q.k){if(Math.random()<.9)parts.push({x:q.x,y:q.y+(Math.random()-.5)*10,vx:-q.vx*.1,vy:(Math.random()-.5)*60,t:.25,l:.25,col:q.col,s:2+Math.random()*3,g:0});}
  else if(q.k==='bolt'){if(Math.random()<.6)parts.push({x:q.x,y:q.y,vx:0,vy:0,t:.18,l:.18,col:q.col,s:2,g:0});}
  q.x+=q.vx*dt;q.y+=(q.vy||0)*dt;
  for(const b of blocks)if(overlap(q.x-6,q.y-6,12,12,b)){hitBlocks(q.x-6,q.y-6,12,12);if(q.k!=='boom'){q.t=0;break;}}
  const sh=SHD[q.k||'orb'];
  if(q.k==='bolt'&&q.vy>0)for(const s of plats)if(q.x>s.x&&q.x<s.x+s.w&&q.y-q.vy*dt<=s.y&&q.y>=s.y){q.t=0;fxBurst(q.x,s.y,q.col,6,60,220,.3,3,0,Math.PI,6.28);break;}
  for(const o of players){if(q.t<=0)break;if(o===q.own||ally(q.own,o)||o.out||o.ko>0||o.inv>0)continue;
   if(q.k==='boom'){const h=q.hit[o.i];if(h&&(h.n>=2||q.age-h.at<.35))continue;}
   if(Math.abs(q.x-o.x)<o.w/2+sh.r&&q.y>o.y-8&&q.y<o.y+o.h+8){
    hurt(q.own,o,{b:sh.b,k0:sh.k0,ks:sh.ks,ang:sh.ang,dir:Math.sign(q.vx)||q.f||1,sm:false,fx:sh.fx});
    if(q.k==='boom'){const h=q.hit[o.i]||(q.hit[o.i]={n:0,at:0});h.n++;h.at=q.age;}else q.t=0;}}
  if(q.x<BZ.x0||q.x>BZ.x1||q.y>BZ.y1||q.y<BZ.y0-300)q.t=0;}
 shots=shots.filter(q=>q.t>0);
 for(const q of quakes)q.t+=dt*2.2;quakes=quakes.filter(q=>q.t<1);
}
function drawFx(top){
 for(const q of fx){if((LITE>=1||FINL)&&(q.k==='ghost'||q.k==='glow'))continue;const r=Math.min(1,q.t/q.d),a=1-r;ctx.save();
  if(!top){
   if(q.k==='ghost'){ctx.globalAlpha=.5*a;ctx.fillStyle=q.col;ctx.beginPath();ctx.roundRect(q.x-q.w/2,q.y,q.w,q.h,8);ctx.fill();}
   else if(q.k==='line'){ctx.globalAlpha=a;ctx.strokeStyle=q.col;ctx.lineWidth=q.lw||3;ctx.lineCap='round';const L=q.len*(1-r*.4);ctx.beginPath();ctx.moveTo(q.x,q.y);ctx.lineTo(q.x+q.dx*L,q.y+q.dy*L);ctx.stroke();}
   else if(q.k==='crack'){ctx.globalAlpha=Math.min(1,a*1.6);ctx.strokeStyle='#3b2f20';ctx.lineWidth=3;ctx.lineJoin='round';
    for(const arr of[q.a,q.b]){const n=Math.max(1,Math.ceil(arr.length*Math.min(1,r*4)));ctx.beginPath();for(let i=0;i<n;i++)ctx[i?'lineTo':'moveTo'](q.x+arr[i][0],q.y+arr[i][1]);ctx.stroke();}}
   else if(q.k==='warn'){const bl=.35+.35*Math.sin(q.t*60);ctx.globalAlpha=bl;ctx.fillStyle='#fff59a';ctx.fillRect(q.x-26,q.y-760,52,760);
    ctx.globalAlpha=Math.min(1,bl+.3);ctx.strokeStyle='#ffd23f';ctx.lineWidth=4;ctx.beginPath();ctx.ellipse(q.x,q.y,36*(1-r*.4),9,0,0,6.28);ctx.stroke();}
  }else{
   if(q.k==='ring'){ctx.globalAlpha=a;ctx.strokeStyle=q.col;ctx.lineWidth=Math.max(.5,q.lw*a);const e=1-(1-r)*(1-r),rad=q.r*e;ctx.beginPath();ctx.ellipse(q.x,q.y,rad,rad*q.sy,0,0,6.28);ctx.stroke();}
   else if(q.k==='arc'){const hd=Math.min(1,r*3),tl=Math.max(0,(r-.15)*2),s0=q.a0+(q.a1-q.a0)*tl,e0=q.a0+(q.a1-q.a0)*hd;
    ctx.globalAlpha=a;ctx.lineCap='round';ctx.strokeStyle=q.col;ctx.lineWidth=q.lw*(1-r*.5);ctx.beginPath();ctx.arc(q.x,q.y,q.r,s0,e0,e0<s0);ctx.stroke();
    ctx.strokeStyle='#fff';ctx.lineWidth=q.lw*.35*(1-r*.5);ctx.beginPath();ctx.arc(q.x,q.y,q.r,s0,e0,e0<s0);ctx.stroke();}
   else if(q.k==='bolt'){ctx.globalAlpha=Math.min(1,a*2);ctx.lineJoin='round';ctx.strokeStyle=q.col;ctx.lineWidth=14*a+2;ctx.beginPath();q.pts.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.stroke();
    ctx.strokeStyle='#fff';ctx.lineWidth=5*a+1;ctx.beginPath();q.pts.forEach((p,i)=>ctx[i?'lineTo':'moveTo'](p[0],p[1]));ctx.stroke();}
   else if(q.k==='glow'){const rad=q.r*(.6+.4*r),g=ctx.createRadialGradient(q.x,q.y,0,q.x,q.y,rad);g.addColorStop(0,q.col);g.addColorStop(1,'rgba(255,255,255,0)');ctx.globalAlpha=.7*a;ctx.fillStyle=g;ctx.beginPath();ctx.arc(q.x,q.y,rad,0,6.28);ctx.fill();}
   else if(q.k==='star'){ctx.globalAlpha=a;ctx.translate(q.x,q.y);ctx.fillStyle=q.col;const s=q.r*Math.min(1,r*4+.3);ctx.beginPath();for(let i=0;i<8;i++){const g=i*Math.PI/4,rad=i%2?s*.25:s;ctx.lineTo(Math.cos(g)*rad,Math.sin(g)*rad);}ctx.closePath();ctx.fill();}
  }
  ctx.restore();}
}
function onP(p,q){return p.x+p.w/2>q.x&&p.x-p.w/2<q.x+q.w&&Math.abs(p.y+p.h-q.y)<3}
/* 移動の調整値 */
const PH={jump:680,side:800,sideVx:360,sideT:.42,gAcc:3000,aAcc:650,aMax:250,gFric:5200,aFric:500,brake:5200,grip:2.2,slide:70,ledgeT:4};
function wallDir(p){for(const q of solids()){if(p.y+p.h-8<=q.y||p.y+14>=q.y+q.h)continue;
 if(Math.abs(p.x+p.w/2-q.x)<1.5)return 1;if(Math.abs(p.x-p.w/2-(q.x+q.w))<1.5)return -1;}return 0;}
function tryLedge(p,L,R,D){
 if(p.ledgeCd>0||D||p.vy<-120||p.sp==='dive'||p.sp==='dair'||p.sp==='drill')return false;
 const q=plats[0];
 for(const s of[-1,1]){const ex=s<0?q.x:q.x+q.w,out=(p.x-ex)*s;
  if(out<-2||out>p.w/2+24||p.y<q.y-28||p.y>q.y+36)continue;
  if(s>0?R:L)continue; /* 外側に入力中はつかまらない */
  if(players.some(o=>o!==p&&!o.out&&o.ko<=0&&o.ledge&&o.ledge.s===s))continue;
  p.ledge={s,t:0};p.x=ex+s*p.w/2;p.y=q.y-8;p.vx=p.vy=0;p.face=-s;p.jumps=1;p.upu=false;p.grip=PH.grip;p.sj=0;p.cling=0;p.sp='';p.atk=-1;p.ground=false;
  if(!p.ledgeInv){p.ledgeInv=true;p.inv=Math.max(p.inv,.8);}
  fxRing(ex,q.y,28,'#fff',.25,4);return true;}
 return false;
}
function leaveLedge(p,how){
 const s=p.ledge.s,q=plats[0],ex=s<0?q.x:q.x+q.w;p.ledge=null;p.ledgeCd=.45;
 if(how==='jump'){p.vy=-740*p.ch.jmp;p.vx=-s*130;}
 else if(how==='drop'){p.x+=s*3;p.vy=120;}
 else{p.x=ex-s*(p.w/2+8);p.y=q.y-p.h;p.vx=p.vy=0;p.ground=true;p.on=q;p.jumps=2;p.inv=Math.max(p.inv,.35);fxBurst(p.x,q.y,'#fff',6,40,150,.25,3,0,Math.PI,6.28);}
}
function upd(p,dt){
 if(p.out)return;
 if(p.ko>0){p.ko-=dt;if(p.ko<=0){if(p.rvd){p.rvd=0;p.mn='味方の残機で復活!';p.mnt=1.4;}const RW=88,RY=plats[0].y-340;p.rp={x:p.spawn-RW/2,y:RY,w:RW,h:12,t:0,solid:false,own:p};p.rs=1;p.nat=0;p.x=p.spawn;p.y=RY-p.h;p.vx=p.vy=0;p.ground=true;p.on=p.rp;p.dmg=0;p.inv=1;fxRing(p.x,RY,60,'#bff4ff',.5,5,.4);fxBurst(p.x,RY,'#bff4ff',14,40,200,.5,4,200);p.jumps=1;p.sh=1;p.sp='';p.roll=0;p.upu=false;p.scd=0;p.xcd=0;p.ucd=0;p.urt=0;p.blk=RULE.blk;p.frz=0;p.sj=0;p.cling=0;p.ledge=null;p.grip=PH.grip;p.px=p.x;p.py=p.y;}return;}
 const k=p.keys;let L,R,D,U,J,A,S,Q,Z,blk=false,Lp,Rp,Dp,Bm=null,sf=false;const tc=(p.i===0&&!p.cpu)?tcmd:null;
 if(p.cpu){const c=ai(p);L=c.L;R=c.R;D=c.D;U=c.U;J=c.J;A=c.A;S=c.S;Q=c.Q;Z=c.Z;blk=!!c.blk;Bm=c.B||null;Lp=c.L===2;Rp=c.R===2;Dp=false;}
 else if(p.netInput){const n=p.netInput;L=!!n.L;R=!!n.R;D=!!n.D;U=!!n.U;J=!!n.J;A=!!n.A||!!n.smash;S=!!n.S;Q=!!n.Q;Z=!!n.Z;blk=!!n.blk;Bm=n.Bm||null;Lp=!!n.Lp;Rp=!!n.Rp;Dp=!!n.Dp;sf=!!n.smash;p.rk=!!n.roll;}
 else{L=keys[k.l];R=keys[k.r];D=keys[k.d];U=keys[k.u];J=pressed[k.u];A=pressed[k.a];S=keys[k.s];Lp=pressed[k.l];Rp=pressed[k.r];Dp=pressed[k.d];Z=pressed[k.z];
  if(pressed[k.q])Q=true;if(k.blk&&pressed[k.blk])blk=true;
   if(k.sm&&pressed[k.sm]){A=true;sf=true;}p.rk=!!(k.ro&&pressed[k.ro]);
   if(k.bu&&pressed[k.bu])Bm=(S?'x':'')+'u';else if(k.bs&&pressed[k.bs])Bm=(S?'x':'')+'s';else if(k.bd&&pressed[k.bd])Bm=(S?'x':'')+'d';
  if(pressed[k.b])Bm=(S?'x':'')+(U?'u':D?'d':(L||R)?'s':'n');
  if(tc){if(tc.sm){A=true;sf=true;}if(tc.b)Bm=(S?'x':'')+tc.b;if(tc.q)Q=true;if(tc.blk)blk=true;if(tc.fin)Z=true;}}
 p.inv=Math.max(0,p.inv-dt);p.drop=Math.max(0,p.drop-dt);p.scd=Math.max(0,p.scd-dt);p.bcd=Math.max(0,p.bcd-dt);p.xcd=Math.max(0,(p.xcd||0)-dt);
 p.nat=Math.max(0,(p.nat||0)-dt);
 if(p.rs===1){const r=p.rp;r.t+=dt;if(!p.ground||p.on!==r||r.t>=RS_TIME){fxBurst(r.x+r.w/2,r.y,'#bff4ff',16,40,220,.5,4,300);fxRing(r.x+r.w/2,r.y,50,'#fff',.35,4,.4);p.rp=null;p.rs=2;p.rt2=0;if(p.ground&&p.on===r){p.ground=false;p.on=null;}}else p.inv=Math.max(p.inv,1);}
 if(p.rs&&(p.atk>=0||p.sp)){/* 攻撃したら復活状態を終えて1.5秒無敵 */if(p.rp&&p.ground&&p.on===p.rp){p.ground=false;p.on=null;}p.rp=null;p.rs=0;p.inv=RS_SAFE;}
 if(p.rs===2){p.rt2+=dt;if(p.ground||p.rt2>12){p.rs=0;p.inv=RS_SAFE;fxRing(p.x,p.y+p.h,40,'#fff',.3,5,.3);}else p.inv=Math.max(p.inv,1);}
 p.ucd=Math.max(0,p.ucd-dt);p.bkcd=Math.max(0,p.bkcd-dt);
 if(!tut&&mFin()>0&&p.meter>=100){if(!finals.length&&!cut){p.urt=(p.urt||0)+dt;if(p.urt>=UREADY){p.meter=0;p.urt=0;p.mn='切り札ゲージ リセット';p.mnt=.9;fxBurst(p.x,p.y+20,'#ff7ac8',10,40,180,.4,3,0);}}}else p.urt=0;p.sj=Math.max(0,p.sj-dt);p.ledgeCd=Math.max(0,p.ledgeCd-dt);p.frz=Math.max(0,p.frz-dt);p.frzCd=Math.max(0,p.frzCd-dt);
 p.meter=mFin()>0?Math.min(100,p.meter+METER.pas*mFin()*dt):0;const lk=atkLocked(p);
 if(p.blk<RULE.blk&&p.ground&&p.on===plats[0]){p.blkT+=dt;if(p.blkT>=2.5){p.blk++;p.blkT=0;}}
 if(Z&&p.meter>=100&&p.stun<=0&&!cut&&mFin()>0){if(finals.length){if(!p.cpu&&(p.mnt||0)<=.2){p.mn='他の切り札が発動中';p.mnt=.7;}}else{useFinal(p);return;}}
 if(p.ledge){
  if(p.stun>0){p.ledge=null;}
  else{p.ledge.t+=dt;const s=p.ledge.s,toward=s>0?Lp:Rp,away=s>0?Rp:Lp;
   if(J)leaveLedge(p,'jump');
   else if(toward)leaveLedge(p,'climb');
   else if(A&&!lk){leaveLedge(p,'climb');p.face=-s;startAtk(p,0,false,false,true);}
   else if(Dp||away||p.ledge.t>PH.ledgeT)leaveLedge(p,'drop');
   return;}
 }
 if(!p.cpu&&p.ground&&p.stun<=0&&p.atk<0&&p.roll<=0){
  if((tc&&tc.ro)||(!p.cpu&&p.rk))startRoll(p,p.face);
  else if(S&&(pressed[k.l]||pressed[k.r]))startRoll(p,pressed[k.l]?-1:1);}
 if(p.stun>0){p.stun-=dt;p.sp='';p.roll=0;p.cling=0;p.sj=0;}
 else if(p.roll>0){p.roll-=dt;p.vx=p.rdir*470;p.shOn=false;if(p.roll<=0)p.vx*=.15;}
 else{
  if(p.cling){
   const d=p.cling,away=d>0?L:R;p.grip-=dt;
   if(J){p.cling=0;p.vy=-760*p.ch.jmp;p.vx=-d*390;p.face=-d;p.sj=.22;p.jumps=1;p.upu=false;J=false;fxBurst(p.x+d*p.w/2,p.y+30,'#fff',9,60,220,.3,3);}
   else if(away||D||p.grip<-1.6||wallDir(p)!==d){p.cling=0;p.vx=-d*70;p.ledgeCd=.12;}
   else if(A||Bm||Q||blk)p.cling=0;
   else{p.vx=d*60;p.vy=p.grip>0?0:PH.slide;p.face=d;p.upu=false;p.shOn=false;
    if(p.grip<=0&&Math.random()<.3)fxBurst(p.x+d*p.w/2,p.y+12,'#cbb98f',1,10,50,.25,2,200);}
  }
  if(!p.cling){
   if(Bm&&Bm[0]==='x'&&p.atk<0&&p.ground&&!lk)startSp(p,Bm);
   p.shOn=!!S&&p.sh>0&&p.atk<0&&p.ground;
   if(p.shOn){p.sh-=.25*dt;p.vx=approach(p.vx*Math.pow(.75,dt*60),0,PH.gFric*GM.fr*dt);if(p.sh<=0){p.shOn=false;p.stun=1.5;p.sh=.5;}}
   else p.sh=Math.min(1,p.sh+.15*dt);
   if(!p.shOn){
    if(p.atk<0){
     const mv=(R?1:0)-(L?1:0);
     if(mv){if(p.ground&&p.vx*mv<0)p.vx=approach(p.vx,0,PH.brake*GM.fr*dt);p.vx+=mv*(p.ground?PH.gAcc*GM.ac:PH.aAcc)*p.ch.spd*dt;p.face=mv;}
     else if(p.ground)p.vx=approach(p.vx,0,PH.gFric*GM.fr*dt);
     else if(p.sj<=0&&Math.abs(p.vx)<=330*p.ch.spd)p.vx=approach(p.vx,0,PH.aFric*dt);
     const max=(p.sj>0?PH.sideVx:(p.ground?300:PH.aMax))*p.ch.spd;if(Math.abs(p.vx)>max)p.vx-=Math.sign(p.vx)*Math.min(Math.abs(p.vx)-max,(p.ground?4200:900)*dt);
     if(J&&!Bm){
      if(p.ground){p.vy=-PH.jump*p.ch.jmp;p.jumps=1;p.ground=false;p.jp=true;p.jt=0;p.jv0=PH.jump*p.ch.jmp*(p.jmT>0?(p.jmM||1):1);
       if(p.cpu){const r=Math.random();p.jtgt=r<.1?.05:r<.3?.12:.3;}}
      else if(p.jumps>0){const d=mv||p.face;p.face=d;p.vy=-PH.side*p.ch.jmp;p.vx=d*PH.sideVx*p.ch.spd;p.sj=PH.sideT;p.jumps=0;
       fxRing(p.x,p.y+p.h,36,'#fff',.3,5,.3);fxBurst(p.x-d*14,p.y+p.h-6,p.col,10,60,220,.35,3);}}
     if(D&&p.ground&&!A&&!Bm&&!Q&&!blk&&!solids().some(q=>onP(p,q)))p.drop=.25;
     if(blk)placeBlock(p);
     else if(lk){if((A||Q||Bm)&&!p.cpu&&(p.mnt||0)<=.2){p.mn='切り札中は攻撃できない';p.mnt=.7;}}
     else if(Q)startUnique(p);
     else if(A)startAtk(p,mv,sf,U,D);
     else if(Bm)startSp(p,Bm);
    }else if(!p.sp)p.vx=p.ground?approach(p.vx,0,3200*GM.fr*dt):p.vx*Math.pow(.92,dt*60);
   }
  }
 }
 if(p.atk>=0&&p.sp)spUpd(p,dt);
 else if(p.atk>=0){
  p.atk+=dt;const dur=p.smash?.6:.3,s=p.smash?.25:.08,e=p.smash?.36:.18;
  if(p.ground&&p.stun<=0&&p.atk>=s-.04&&p.atk<=e)p.vx=p.face*(p.smash?250:160);/* 踏み込み */
  if(!p.fired&&p.atk>=s){p.fired=true;const fx0=p.x+p.face*8,fy0=p.y+28;
   if(p.smash){shake=Math.max(shake,.1);fxArc(fx0,fy0,mir(-1.7,p.face),mir(1.0,p.face),76,'#ffd23f',.3,16);fxArc(fx0,fy0,mir(-1.5,p.face),mir(.8,p.face),66,'#fff',.25,7);fxRing(p.x,p.y+p.h,50,'#ffd23f',.3,6,.3);
    if(p.ground)fxBurst(p.x-p.face*16,p.y+p.h,'#cbb98f',6,40,200,.35,4,300,Math.PI,6.28);}
   else{fxAdd({k:'line',x:p.x-p.face*10,y:p.y+22,dx:p.face,dy:0,len:70,col:'#fff',lw:4,d:.18});fxAdd({k:'line',x:p.x-p.face*4,y:p.y+32,dx:p.face,dy:0,len:55,col:p.ch.col,lw:3,d:.16});}}
  if(p.atk>=s&&p.atk<=e){
   const rw=p.smash?64:44,hx=p.face>0?p.x+p.w/2:p.x-p.w/2-rw,hy=p.y+6,hh=38;hitBlocks(hx,hy,rw,hh);
   if(!p.hit){let any=false;
    for(const o of players){if(o===p||ally(p,o)||o.out||o.ko>0||o.inv>0)continue;
     if(hx<o.x+o.w/2&&hx+rw>o.x-o.w/2&&hy<o.y+o.h&&hy+hh>o.y){hurt(p,o);any=true;}}
    if(any)p.hit=true;}
  }
  if(p.atk>=dur)p.atk=-1;
 }
 if(p.jp){/* 小/中/大ジャンプ: ボタンを離した時間で高さが決まる(~0.11秒=小 / ~0.2秒=中 / それ以上=大) */
  if(p.stun>0||p.cling||p.ledge||p.ground||p.vy>=0||p.sj>0)p.jp=false;
  else{p.jt+=dt;const hold=p.cpu?p.jt<(p.jtgt||.3):!!U;
   if(!hold){const t=p.jt,v0=p.jv0,g=1800*GM.g,full=v0*v0/(2*g),tgt=full*(t<.11?.35:t<.2?.66:1);
    if(tgt<full){const ht=v0*t-g*t*t/2,rem=tgt-ht;p.vy=rem>0?Math.max(p.vy,-Math.sqrt(2*g*rem)):Math.max(p.vy,0);}
    p.jp=false;}
   else if(p.jt>.2)p.jp=false;}}
 if(!p.cling)p.vy=Math.min(p.vy+1800*GM.g*dt,(p.sp==='dive'&&p.dvOn)?DIVE.vmax:900);
  if(p.rs===2&&p.vy>RS_FALL)p.vy=RS_FALL;
 /* 横移動 → 壁との衝突 → 縦移動 → 床・天井 */
 const ox=p.x,car=((p.ground&&p.on&&p.on.vx)?p.on.vx*dt:0)+((p.ground&&p.on&&p.on.cv)?p.on.cv*dt:0);p.x+=car+p.vx*dt;
 for(const q of solids()){if(p.y+p.h<=q.y+1||p.y>=q.y+q.h-1||p.x+p.w/2<=q.x||p.x-p.w/2>=q.x+q.w)continue;
  const left=ox<q.x+q.w/2;p.x=left?q.x-p.w/2:q.x+q.w+p.w/2;
  if(p.stun>0&&Math.abs(p.vx)>420){p.vx=-p.vx*.35;fxBurst(p.x+(left?1:-1)*p.w/2,p.y+24,'#fff',8,60,240,.3,3);}else p.vx=0;}
 const py=p.y,pb=p.y+p.h;p.y+=p.vy*dt;const was=p.ground;p.ground=false;
 if(p.vy>=0){for(const q of (p.rp?floors().concat(p.rp):floors())){
  if(p.x+p.w/2>q.x&&p.x-p.w/2<q.x+q.w&&pb<=q.y+2&&p.y+p.h>=q.y&&!(p.drop>0&&!q.solid)){
   if(!was){if(!L&&!R)p.vx*=.35;fxBurst(p.x,q.y,'#e8dcc0',5,30,130,.22,2,300,Math.PI,6.28);}
   const vy0=p.vy;p.y=q.y-p.h;p.vy=0;p.ground=true;p.jumps=2;p.upu=false;p.sj=0;p.cling=0;p.grip=PH.grip;p.ledgeInv=false;p.on=q;
   if(q.bnc&&!D&&p.stun<=0&&p.atk<0){p.vy=-Math.max(900,Math.min(1250,vy0*.9));p.ground=false;p.jumps=1;fxRing(p.x,q.y,40,'#ff5a9a',.3,6,.3);fxBurst(p.x,q.y,'#ff9ac8',8,60,240,.35,3,0,3.6,5.8);}
   break;}
 }}else for(const q of solids()){
  if(p.x+p.w/2>q.x&&p.x-p.w/2<q.x+q.w&&py>=q.y+q.h-2&&p.y<q.y+q.h){p.y=q.y+q.h;p.vy=0;}}
 if(!p.ground){
  if(p.jumps>1)p.jumps=1;
  if(p.stun<=0&&p.roll<=0){
   if(p.atk<0||p.sp==='up'&&p.vy>0){if(tryLedge(p,L,R,D))return;}
   if(!p.cling&&p.atk<0&&p.ledgeCd<=0&&p.grip>0&&p.vy>-140){const d=wallDir(p);
    if(d&&(d>0?R:L)&&!D){p.cling=d;p.vx=0;p.vy=0;p.sj=0;p.jumps=1;p.upu=false;p.face=d;fxBurst(p.x+d*p.w/2,p.y+14,'#fff',6,30,140,.25,3);}}
  }
 }
 if(p.stun>0&&p.ground)p.vx=approach(p.vx*Math.pow(.76,dt*60),0,900*dt);
 p.rot=(p.stun>0&&!p.ground&&p.frz<=0)?(p.rot||0)+Math.sign(p.vx||1)*(6+Math.hypot(p.vx,p.vy)/100)*dt:(p.sj>0&&p.jumps===0&&p.atk<0&&!p.cling)?(1-p.sj/PH.sideT)*6.283*Math.sign(p.vx||p.face):0;
 p.wt=(p.wt||0)+(p.ground?Math.abs(p.vx):0)*dt*.035;
 if(p.x<BZ.x0||p.x>BZ.x1||p.y<BZ.y0||p.y>BZ.y1||(hpOn()&&p.dmg>=hpMax())){
  const hw=W/2/sc(),hh=H/2/sc(),sx=Math.max(cam.x-hw+20,Math.min(cam.x+hw-20,p.x)),sy=Math.max(cam.y-hh+20,Math.min(cam.y+hh-20,p.y));
  for(let i=0;i<20;i++)spark(sx,sy,p.col);
  const kl=(p.lh&&p.lh!==p&&p.lht>0)?p.lh:null;
  if(p.lh&&p.lh!==p&&p.lht>0)p.lh.kc=(p.lh.kc||0)+1;else p.sdc=(p.sdc||0)+1;p.lh=null;p.lht=0;if(p.stocks<50)p.stocks--;p.pst=.8;p.pamp=18;shake=.5;p.ko=1;p.atk=-1;p.stun=0;p.shOn=false;p.sp='';p.roll=0;p.xcd=0;p.frz=0;p.cling=0;p.ledge=null;p.rs=0;p.rp=null;p.nat=0;
  if(p.stocks<=0){let dn=null;
   if(teamOn&&!tut&&!p.cpu)for(const q of players){if(q===p||q.out||!ally(p,q)||q.stocks<2)continue;if(!dn||q.stocks>dn.stocks)dn=q;}
   if(dn){if(dn.stocks<50)dn.stocks--;p.stocks=1;p.rvd=1;dn.mn='残機を1つ渡した';dn.mnt=1.2;}
   else{p.out=true;p.outT=gt;}}
  koStart(p,sx,sy,kl);
 }
}
function koStart(p,sx,sy,kl){
 const k=sc(),X=W/2+(sx-cam.x)*k,Y=H/2+(sy-cam.y)*k,aT=new Set(players.filter(q=>!q.out).map(tmOf)),fin=!tut&&p.out&&aT.size<=1;
 if(kl)kl.stk=(kl.stk||0)+1;p.stk=0;
 kos.push({x:X,y:Y,t:0,d:fin?2.6:1.4,col:p.col,ang:Math.atan2(Y-H/2,X-W/2),p:p.i,k:kl?kl.i:-1,st:kl?kl.stk:0,out:p.out,fin,seed:Math.random()*9});
 slow=fin?1.7:.5;flash=fin?.7:.32;shake=fin?.9:.55;kz={x:X,y:Y,t:0,z:fin?.6:.22,dur:fin?1.4:.35};
 playSnd('kill',1);if(fin)playSnd('kill',1);
}
let mm=0,BZ={x0:-720,x1:1680,y0:-630,y1:1090};let slow=0,flash=0,overT=0,tl=0,endWhy='';
const OVS=1.8,OVR=4.0;/* ゲームセット演出の終了秒 / 勝利ポーズの終了(=リザルト開始)秒 */
function sc(){return cam.z*Math.min(W/WW,H/WH);}
function hudR(){return players.length>6?2:1;}
function hudU(){return Math.max(.4,Math.min(1.4,Math.min(W/Math.ceil(players.length/hudR())/240,H/540/hudR())));}
function camUpdate(dt){
 let tx=480,ty=270,tz=1;
 if(cntd&&state==='play'&&cntd.t<CNT_NUM&&players.length){const n=players.length,pl=players[Math.min(n-1,Math.floor(cntd.t/(CNT_NUM/n)))];tx=pl.x;ty=pl.y+pl.h/2-10;tz=1.7;}
 else if(state==='over'&&winner&&!winner.out&&winner.ko<=0&&overT<OVR){tx=winner.x;ty=winner.y+winner.h/2-50;tz=2.1;}
 else if(state==='play'||state==='over'){
  const a=players.filter(p=>!p.out&&p.ko<=0);
  if(a.length){let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
   for(const p of a){x0=Math.min(x0,p.x);x1=Math.max(x1,p.x);y0=Math.min(y0,p.y);y1=Math.max(y1,p.y+p.h);}
   const b=Math.min(W/WW,H/WH);tz=Math.max(.3,Math.min(1.4,Math.min(W/(x1-x0+420),H/(y1-y0+320))/b));
   tx=(x0+x1)/2;ty=Math.max(BZ.y0,Math.min(BZ.y1,(y0+y1)/2));}
  else{tx=cam.x;ty=cam.y;tz=cam.z;}
 }
 const k=Math.min(1,(cntd?6:4)*dt);cam.x+=(tx-cam.x)*k;cam.y+=(ty-cam.y)*k;cam.z+=(tz-cam.z)*k;
 let need=0;
 if(state==='play'){const hw=W/2/sc(),hh=H/2/sc();
  need=(cam.z<.95||players.some(p=>!p.out&&p.ko<=0&&(p.x<cam.x-hw+10||p.x>cam.x+hw-10||p.y<cam.y-hh+10||p.y>cam.y+hh-10)))?1:0;}
 mm+=(need-mm)*Math.min(1,6*dt);
}
