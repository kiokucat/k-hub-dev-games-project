/* ===== スマブラ風タイトル(ロゴ画面→メインメニュー) ===== */
let tPhase=0,tSel=0,tAt=0,tLPT={x:-1,y:-1};
/* ===== 競技モード: トーナメント / 総当たり戦 / ローテーション =====
 参考(SmashWiki): Tourney (SSBB) / Tournament Mode (SSBM) / Round Robin
  ・トーナメント: 勝ち抜き戦(シングルエリミネーション)。人間/CPUの人数・CPUレベル(1〜9かランダム)・ステージの決め方を設定。人数が合わない時は不戦勝(ドロップアウト)
  ・ローテーション(ルーザーアウト / ウィナーアウト): 1対1で交代しながら戦う
  ・総当たり戦(ラウンドロビン): 全員と1回ずつ対戦 */
Object.assign(CP,{fmt:0,n:8,hum:1,lv:0,stg:0,tw:3,rot:0,row:0,esel:0,list:[],ph:'setup',cur:null,champ:-1,rounds:[],games:[],q:[],log:[],msg:'',redo:false,watch:false,bak:null,mSel:0,po:false,stgI:0,hist:0,rm:null,perm:null});
const CFMT=[
 {n:'トーナメント',s:'TOURNAMENT',c0:'#ff5a4a',c1:'#a50f1b',d:['1対1の勝ち抜き戦です。','勝った人だけが次へ進み、','決勝に勝てば優勝!','人数が合わないときは','不戦勝(シード)が出ます。'],w:'3〜16人 / 本家は最大32人'},
 {n:'総当たり戦',s:'ROUND ROBIN',c0:'#4db3ff',c1:'#1b4fb8',d:['全員と1回ずつ戦うリーグ戦。','勝ち数→得失点の順で','順位が決まります。','1位が優勝!同率首位は','プレーオフで決着します。'],w:'3〜8人'},
 {n:'ローテーション',s:'ROTATION',c0:'#46e08c',c1:'#117f48',d:['1対1で交代しながら戦い、','先に規定の勝利数に','達した人が優勝です。','負けた人が交代/勝った人が','交代、から選べます。'],w:'3〜8人 / 2〜10勝'}];
const compOk=v=>v!==null&&v!==undefined&&v>=0;
function compName(e){if(e.cpu)return 'CPU'+CHARS[e.ch].ja;let k=0;for(const x of CP.list){if(!x.cpu)k++;if(x===e)break;}return '人間'+k;}
function compRollLv(){return CP.lv||1+Math.floor(Math.random()*9);}
function compLv(){for(const e of CP.list)if(e.cpu)e.lv=compRollLv();}
function compBak(){CP.bak={nPl,slotChar:slotChar.slice(),cpuF:cpuF.slice(),cpuLv:cpuLv.slice(),slotName:slotName.slice(),teamOn,sel};}
function compCleanup(){const b=CP.bak;if(b){nPl=b.nPl;for(let i=0;i<b.slotChar.length;i++){slotChar[i]=b.slotChar[i];cpuF[i]=b.cpuF[i];cpuLv[i]=b.cpuLv[i];slotName[i]=b.slotName[i];}teamOn=b.teamOn;sel=b.sel;}CP.bak=null;CP.on=false;CP.cur=null;CP.ph='setup';CP.champ=-1;}
function compBuild(reh){
 const pm=CP.perm||(CP.perm=CHARS.map((_,i)=>i).sort(()=>Math.random()-.5)),old=CP.list,l=[];
 for(let i=0;i<CP.n;i++){const o=old[i],cpu=reh?(i>=CP.hum):(o?o.cpu:true);
  l.push({id:i,ch:o?o.ch:pm[i%pm.length],cpu,lv:(o&&o.cpu===cpu)?o.lv:compRollLv(),w:0,l:0,d:0});}
 CP.list=l;CP.hum=l.filter(e=>!e.cpu).length;CP.esel=Math.min(CP.esel,l.length-1);}
function modesGo(i){CP.fmt=i;CP.n=clampN(CP.n,3,i===0?16:8);CP.hum=Math.min(CP.hum,CP.n);compBuild();CP.ph='setup';CP.row=0;CP.esel=0;state='comp';}
function modesInput(){
 if(pressed.ArrowLeft||pressed.KeyA)CP.mSel=(CP.mSel+CFMT.length-1)%CFMT.length;
 if(pressed.ArrowRight||pressed.KeyD)CP.mSel=(CP.mSel+1)%CFMT.length;
 if(pressed.Enter||pressed.Space)modesGo(CP.mSel);
 if(pressed.Escape)state='title';}
function modesScreen(){
 ctx.textBaseline='alphabetic';ctx.textAlign='center';
 mHead('モード選択',480,56,38,'center');
 ctx.font='bold 13px system-ui';T2('大乱闘のほかに、1対1の大会形式で遊べます(試合のルールは大乱闘のルール設定を使います)',480,82,'#cfe',3,900);
 CFMT.forEach((o,i)=>{
  const x=36+i*308,y=100,w=288,h=300,on=CP.mSel===i;
  vr(x,y,w,h,()=>{if(CP.mSel===i)modesGo(i);else CP.mSel=i;});mIn(i*2,x,y,w,h,'m'+i,on);
  ctx.save();if(on){ctx.shadowColor='#ffe27a';ctx.shadowBlur=24;}
  const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,o.c0);g.addColorStop(1,o.c1);
  para(x,y,w,h,22);ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;
  if(!on){ctx.fillStyle='rgba(0,0,0,.45)';ctx.fill();}
  para(x,y,w,h,22);ctx.lineWidth=on?6:3;ctx.strokeStyle=on?'#fff':'rgba(255,255,255,.5)';ctx.stroke();ctx.restore();
  ctx.textAlign='left';ctx.font='italic 900 15px system-ui';T2(o.s,x+34,y+36,'#ffd23f',3);
  ctx.font='italic 900 34px system-ui';T2(o.n,x+30,y+80,'#fff',7,w-50);
  ctx.font='13px system-ui';o.d.forEach((t,k)=>T2(t,x+30,y+120+k*20,'#fff',3,w-50));
  for(let k=0;k<4;k++)drawIcon((i*5+k*3)%CHARS.length,x+30+k*58,y+h-86,50);
  ctx.font='bold 12px system-ui';T2(o.w,x+30,y+h-14,'#ffe9a0',3,w-50);
  mOut();
 });
 btn(40,484,100,44,'戻る','arrow_back','←',()=>{state='title';},{fs:16});
 btn(620,484,300,44,CFMT[CP.mSel].n+' のせってい へ','play_arrow','▶',()=>modesGo(CP.mSel),{col:'rgba(190,140,20,.95)',fs:17,glow:'#ffd23f'});
 ctx.textAlign='center';ctx.font='11px system-ui';T2('←→ 選択　Enter 決定　Esc タイトルへ',480,536,'#fff',3,900);}
function compRows(){
 const f=CP.fmt,r=[];
 r.push({l:'参加人数',v:CP.n+'人',d:d=>{CP.n=clampN(CP.n+d,3,f===0?16:8);CP.hum=Math.min(CP.hum,CP.n);compBuild();}});
 r.push({l:'人間の人数',v:CP.hum+'人 / CPU '+(CP.n-CP.hum)+'人',d:d=>{CP.hum=clampN(CP.hum+d,0,CP.n);compBuild(true);}});
 r.push({l:'CPUレベル',v:CP.lv?'Lv'+CP.lv:'ランダム',d:d=>{CP.lv=clampN(CP.lv+d,0,9);compLv();}});
 r.push({l:'ステージの決め方',v:['ランダム','順番','固定'][CP.stg],d:d=>{CP.stg=(CP.stg+d+3)%3;}});
 if(CP.stg===2)r.push({l:'固定するステージ',v:STAGES[sel].name,d:d=>{sel=(sel+d+STAGES.length)%STAGES.length;}});
 r.push({l:'試合のルール',v:['残機制','タイム制','体力制'][RULE.mode],d:d=>chgRule('mode',d)});
 if(RULE.mode===1)r.push({l:'制限時間',v:TIMES[RULE.time].n,d:d=>chgRule('time',d)});
 else r.push({l:'残機',v:RULE.stocks+'機',d:d=>chgRule('stocks',d)});
 r.push({l:'アイテム',v:RULE.items?'あり':'なし',d:d=>chgRule('items',d)});
 if(f===2){r.push({l:'交代方式',v:CP.rot===0?'ルーザーアウト(負けた人が交代)':'ウィナーアウト(勝った人が交代)',d:d=>{CP.rot=1-CP.rot;}});
  r.push({l:'優勝までの勝利数',v:CP.tw+'勝',d:d=>{CP.tw=clampN(CP.tw+d,2,10);}});}
 return r;}
function compChar(d){const e=CP.list[CP.esel];if(e)e.ch=(e.ch+d+CHARS.length)%CHARS.length;}
function compTog(){const e=CP.list[CP.esel];if(!e)return;e.cpu=!e.cpu;if(e.cpu)e.lv=compRollLv();CP.hum=CP.list.filter(x=>!x.cpu).length;}
function compLvAdj(d){const e=CP.list[CP.esel];if(e&&e.cpu)e.lv=clampN(e.lv+d,1,9);}
function compSetupInput(){
 const rows=compRows(),n=rows.length;
 if(pressed.ArrowUp||pressed.KeyW)CP.row=(CP.row+n-1)%n;
 if(pressed.ArrowDown||pressed.KeyS)CP.row=(CP.row+1)%n;
 const d=((pressed.ArrowRight||pressed.KeyD)?1:0)-((pressed.ArrowLeft||pressed.KeyA)?1:0);if(d)rows[clampN(CP.row,0,n-1)].d(d);
 if(pressed.KeyQ)compChar(-1);if(pressed.KeyE)compChar(1);if(pressed.KeyZ)compTog();if(pressed.KeyX)compLvAdj(-1);if(pressed.KeyC)compLvAdj(1);
 if(pressed.KeyN)CP.esel=(CP.esel+1)%CP.n;if(pressed.KeyP)CP.esel=(CP.esel+CP.n-1)%CP.n;
 if(pressed.Enter)compStart();
 if(pressed.Escape)state='modes';}
function compSetupScreen(){
 ctx.textBaseline='alphabetic';ctx.textAlign='center';
 const F=CFMT[CP.fmt],rows=compRows();CP.row=clampN(CP.row,0,rows.length-1);
 ctx.font='italic 900 34px system-ui';T2(F.n+'  せってい',480,50,'#ffd23f',7);
 panel(24,70,308,366,{top:F.c0});
 rows.forEach((o,i)=>{const y=80+i*39,on=i===CP.row;
  vr(24,y,230,37,()=>{CP.row=i;});
  if(on){ctx.fillStyle='rgba(255,210,63,.2)';ctx.fillRect(30,y,296,37);}
  ctx.textAlign='left';ctx.font='bold 11px system-ui';T2(o.l,40,y+14,'#8ff',3,210);
  ctx.font='bold 13px system-ui';T2(o.v,40,y+31,'#fff',3,215);
  btn(258,y+4,30,29,'','chevron_left','◀',()=>{CP.row=i;o.d(-1);},{fs:12});
  btn(292,y+4,30,29,'','chevron_right','▶',()=>{CP.row=i;o.d(1);},{fs:12});});
 panel(340,70,596,366,{top:F.c1});
 CP.list.forEach((e,i)=>{const x=345+(i%4)*146,y=80+((i/4)|0)*86,on=i===CP.esel;
  vr(x,y,140,78,()=>{CP.esel=i;});
  ctx.fillStyle=on?'rgba(255,210,63,.22)':'rgba(10,15,40,.7)';ctx.beginPath();ctx.roundRect(x,y,140,78,8);ctx.fill();
  ctx.lineWidth=on?4:1.5;ctx.strokeStyle=on?'#ffd23f':'rgba(255,255,255,.4)';ctx.stroke();
  drawIcon(e.ch,x+7,y+8,56);
  ctx.textAlign='left';ctx.font='bold 12px system-ui';T2(compName(e),x+68,y+26,'#fff',3,66);
  ctx.font='bold 11px system-ui';T2(e.cpu?'CPU Lv'+e.lv:'人間',x+68,y+44,e.cpu?'#ffd23f':'#8ff',3,66);
  ctx.font='10px system-ui';T2(CHARS[e.ch].ja,x+68,y+62,'#cde',2,66);});
 const e=CP.list[CP.esel];
 ctx.textAlign='left';ctx.font='bold 12px system-ui';T2('選択中: '+(e?compName(e):''),344,458,'#ffd23f',3,200);
 btn(560,444,96,34,'キャラ ◀','','',()=>compChar(-1),{fs:12});
 btn(660,444,96,34,'キャラ ▶','','',()=>compChar(1),{fs:12});
 btn(760,444,90,34,'人間⇔CPU','','',()=>compTog(),{fs:11});
 btn(854,444,38,34,'Lv-','','',()=>compLvAdj(-1),{fs:11,off:!(e&&e.cpu)});
 btn(896,444,38,34,'Lv+','','',()=>compLvAdj(1),{fs:11,off:!(e&&e.cpu)});
 btn(340,484,120,40,'キャラ全員ランダム','shuffle','',()=>{CP.perm=null;for(const x of CP.list)x.ch=Math.floor(Math.random()*CHARS.length);},{fs:11});
 btn(24,484,100,40,'戻る','arrow_back','←',()=>{state='modes';},{fs:15});
 btn(660,484,276,44,'大会をはじめる','play_arrow','▶',()=>compStart(),{col:'rgba(190,140,20,.95)',fs:19,glow:'#ffd23f'});
 ctx.textAlign='center';ctx.font='10px system-ui';T2('↑↓ 項目　←→ 変更　Q/E キャラ　Z 人間⇔CPU　X/C Lv　N/P 選手　Enter 開始　Esc 戻る',480,538,'#fff',3,920);}
function compStart(){
 for(const e of CP.list){e.w=0;e.l=0;e.d=0;}
 CP.log=[];CP.champ=-1;CP.cur=null;CP.po=false;CP.redo=false;CP.rm=null;CP.hist=0;CP.msg='';CP.stgI=Math.floor(Math.random()*(STAGES.length-1));
 const ids=CP.list.map(e=>e.id).sort(()=>Math.random()-.5);
 if(CP.fmt===0){
  const n=ids.length;let size=2;while(size<n)size*=2;
  const slots=Array(size).fill(-1);let k=0;
  for(let i=0;i<size;i+=2)slots[i]=ids[k++];
  for(let i=1;i<size&&k<n;i+=2)slots[i]=ids[k++];
  CP.rounds=[];
  for(let r=0,c=size/2;c>=1;r++,c/=2)CP.rounds.push(Array.from({length:c},(_,m)=>({a:r?null:slots[2*m],b:r?null:slots[2*m+1],w:null,d:0,pos:[r,m]})));
 }else if(CP.fmt===1){
  const g=[];for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)g.push({a:ids[i],b:ids[j],w:null,d:0});
  CP.games=g.sort(()=>Math.random()-.5);
 }else{CP.q=ids.slice();}
 CP.ph='board';compAdvance();}
function compProp(r,mi,w){const R=CP.rounds[r+1];if(!R)return;const nm=R[mi>>1];if(mi&1)nm.b=w;else nm.a=w;}
function compAdvance(){
 if(CP.fmt!==0)return;
 let ch=true,g=0;
 while(ch&&g++<50){ch=false;
  CP.rounds.forEach((R,r)=>R.forEach((m,mi)=>{
   if(m.w!==null||m.a===null||m.b===null)return;
   if(m.a===-1||m.b===-1){m.w=m.a===-1?m.b:m.a;m.bye=true;ch=true;compProp(r,mi,m.w);}}));}
 const F=CP.rounds[CP.rounds.length-1][0];
 if(F.w!==null&&F.w>=0){CP.champ=F.w;if(state==='comp')CP.ph='end';}}
function compStand(){return CP.list.slice().sort((a,b)=>b.w-a.w||b.d-a.d||a.id-b.id);}
function compCheckRR(){
 if(CP.games.some(g=>g.w===null))return;
 const st=compStand();
 if(!CP.po&&st.length>1&&st[0].w===st[1].w&&st[0].d===st[1].d){CP.po=true;CP.games.push({a:st[0].id,b:st[1].id,w:null,d:0,po:true});return;}
 const po=CP.games.find(g=>g.po);CP.champ=po?po.w:st[0].id;if(state==='comp')CP.ph='end';}
function compApply(m,w,l,diff){
 m.w=w;m.d=diff;const W=CP.list[w],X=CP.list[l];W.w++;X.l++;W.d+=diff;X.d-=diff;
 CP.log.unshift({w,l,diff,sim:!!m.sim});if(CP.log.length>30)CP.log.pop();
 if(CP.fmt===0){compProp(m.pos[0],m.pos[1],w);compAdvance();}
 else if(CP.fmt===1){compCheckRR();}
 else{CP.hist++;
  if(W.w>=CP.tw){CP.champ=w;if(state==='comp')CP.ph='end';}
  else{const stay=CP.rot===0?w:l,leave=CP.rot===0?l:w,rest=CP.q.filter(x=>x!==w&&x!==l);CP.q=[stay,...rest,leave];}}}
function compReadyList(){
 if(CP.champ>=0)return[];
 if(CP.fmt===0){const o=[];for(const R of CP.rounds)for(const m of R)if(m.w===null&&compOk(m.a)&&compOk(m.b))o.push(m);return o;}
 if(CP.fmt===1)return CP.games.filter(g=>g.w===null);
 if(!CP.rm||CP.rm.w!==null)CP.rm={a:CP.q[0],b:CP.q[1],w:null,d:0};
 return[CP.rm];}
const compHuman=m=>!CP.list[m.a].cpu||!CP.list[m.b].cpu;
function compNext(){const l=compReadyList();return l.find(compHuman)||l[0]||null;}
function compRoundName(r){const R=CP.rounds.length;return r===R-1?'決勝':r===R-2?'準決勝':(r+1)+'回戦';}
function compMatchLabel(m){
 if(!m)return '';
 if(CP.fmt===0)return compRoundName(m.pos[0]);
 if(CP.fmt===1)return m.po?'プレーオフ':'第'+(CP.games.indexOf(m)+1)+'試合 / 全'+CP.games.length+'試合';
 return '第'+(CP.hist+1)+'試合';}
function compLabel(){return CFMT[CP.fmt].n+' '+compMatchLabel(CP.cur);}
function compPlay(m,watch){
 const a=CP.list[m.a],b=CP.list[m.b];
 if(watch||touchMode||(a.cpu&&b.cpu)){CP.kl=null;CP.kd=0;compLaunch(m,watch);return;}
 kpOpen(m,watch);}
function compLaunch(m,watch){
 const a=CP.list[m.a],b=CP.list[m.b];
 CP.cur=m;CP.watch=!!watch;CP.redo=false;
 nPl=2;teamOn=false;
 [a,b].forEach((e,i)=>{slotChar[i]=e.ch;cpuF[i]=!!(e.cpu||watch);cpuLv[i]=e.lv;slotName[i]=compName(e);});
 const N=STAGES.length-1;
 if(CP.stg===0)sel=Math.floor(Math.random()*N);else if(CP.stg===1){CP.stgI=(CP.stgI+1)%N;sel=CP.stgI;}
 SER=null;window.__serNext=true;startGame();window.__serNext=false;
 if(CP.kl&&!watch)[a,b].forEach((e,i)=>{if(!e.cpu&&players[i]&&CP.kl[i]!==undefined)players[i].keys=KS[CP.kl[i]];});}
function compSim(m){
 const a=CP.list[m.a],b=CP.list[m.b],st=e=>{const c=CHARS[e.ch];return e.lv+(c.pow-1)*5+(c.wt-1)*2;};
 const aw=Math.random()<1/(1+Math.exp(-(st(a)-st(b))/2.5)),big=RULE.mode===1?5:Math.max(1,RULE.stocks);
 m.sim=true;compApply(m,aw?m.a:m.b,aw?m.b:m.a,1+Math.floor(Math.random()*big));}
function compSimAll(){let g=0;while(CP.champ<0&&g++<300){const m=compReadyList().find(x=>!compHuman(x));if(!m)break;compSim(m);}}
function compRecord(){
 const m=CP.cur;if(!m||m.w!==null)return;
 if(RES.dr){CP.redo=true;CP.msg='引き分け!';return;}
 const wi=RES.gs[0].ps[0].i,pw=players[wi],pl=players[1-wi];
 CP.redo=false;compApply(m,wi===0?m.a:m.b,wi===0?m.b:m.a,Math.max(1,scr(pw)-scr(pl)));}
function compAfter(){
 if(CP.redo){CP.redo=false;compPlay(CP.cur,CP.watch);return;}
 CP.cur=null;CP.ph=CP.champ>=0?'end':'board';state='comp';}
function compOverBtns(){
 let lab='つぎへ [Enter]';if(CP.redo)lab='再試合 [Enter]';else if(CP.champ>=0)lab='結果発表へ [Enter]';
 if(CP.redo){ctx.textAlign='center';ctx.font='bold 14px system-ui';T2('引き分け! 同じ組み合わせでもう一度戦います',480,452,'#ffd23f',4,800);}
 btn(300,468,240,46,lab,'skip_next','▶',()=>compAfter(),{col:'rgba(190,140,20,.95)',fs:15,glow:'#ffd23f'});
 btn(560,468,150,46,'タイトル','home','H',()=>{state='title';},{fs:16});}
function compInput(){
 if(CP.ph==='setup')return compSetupInput();
 if(CP.ph==='end'){if(pressed.Enter||pressed.Escape)CP.ph='board';return;}
 const NX=compNext();
 if(pressed.Enter&&NX){if(compHuman(NX))compPlay(NX,false);else compSim(NX);}
 else if(pressed.KeyW&&NX&&!compHuman(NX))compPlay(NX,true);
 else if(pressed.KeyA)compSimAll();
 else if(pressed.KeyR&&CP.champ>=0)compStart();
 if(pressed.Escape)CP.ph='setup';}
function compStat(e){return e.w+'勝 '+e.l+'敗';}
function compChip(e,x,y,w,h,o){
 o=o||{};ctx.save();ctx.fillStyle=o.bg||'rgba(10,15,40,.8)';ctx.beginPath();ctx.roundRect(x,y,w,h,4);ctx.fill();
 if(o.st){if(o.st==='#ffd23f'){ctx.shadowColor='#ffd23f';ctx.shadowBlur=6+10*Math.abs(Math.sin(performance.now()/260));}ctx.lineWidth=2;ctx.strokeStyle=o.st;ctx.stroke();ctx.shadowBlur=0;}
 ctx.textAlign='left';ctx.textBaseline='alphabetic';
 if(e){drawIcon(e.ch,x+2,y+2,h-4);ctx.font='bold '+(o.fs||11)+'px system-ui';T2(compName(e),x+h+2,y+h/2+4,o.col||'#fff',3,w-h-6);}
 else{ctx.font='bold '+(o.fs||11)+'px system-ui';T2(o.empty||'',x+8,y+h/2+4,'#7b86b0',2,w-12);}
 ctx.restore();}
function compDrawBracket(NX){
 const R=CP.rounds,nr=R.length,x0=30,top=96,bot=424,cw=900/nr,bw=Math.min(196,cw-24);
 for(let r=0;r<nr;r++){
  const M=R[r].length,sh=(bot-top)/M,bx=x0+r*cw;
  ctx.textAlign='center';ctx.font='bold 12px system-ui';T2(compRoundName(r),bx+bw/2,top-10,'#ffd23f',3);
  R[r].forEach((m,mi)=>{
   const cy=top+(mi+.5)*sh,bh=Math.min(sh-6,46),hh=bh/2,isN=NX&&m===NX;
   [m.a,m.b].forEach((id,k)=>{
    const yy=cy-hh+k*hh,e=compOk(id)?CP.list[id]:null,win=m.w!==null&&compOk(id)&&m.w===id,lose=m.w!==null&&!win;
    compChip(e,bx,yy+1,bw,hh-2,{bg:win?'rgba(70,160,90,.6)':'rgba(10,15,40,.8)',st:isN?'#ffd23f':null,col:lose?'#8a93b8':'#fff',fs:hh>=20?11:10,empty:id===-1?'不戦勝':'―'});});
   if(r<nr-1){const gap=cw-bw,nx=bx+bw,cy2=top+((mi>>1)+.5)*(bot-top)/(M/2);
    ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(nx,cy);ctx.lineTo(nx+gap/2,cy);ctx.lineTo(nx+gap/2,cy2);ctx.lineTo(bx+cw,cy2);ctx.stroke();}});}}
function compDrawRR(NX){
 const st=compStand();
 panel(24,70,430,360,{top:'#4db3ff'});
 ctx.textAlign='left';ctx.font='bold 11px system-ui';T2('順位',34,90,'#8ff',3);T2('選手',100,90,'#8ff',3);
 ctx.textAlign='right';T2('勝',340,90,'#8ff',3);T2('敗',376,90,'#8ff',3);T2('得失',440,90,'#8ff',3);
 st.forEach((e,i)=>{const y=98+i*41;
  ctx.fillStyle=i%2?'rgba(255,255,255,.05)':'rgba(255,255,255,.1)';ctx.fillRect(30,y,418,37);
  ctx.textAlign='left';ctx.font='italic 900 20px system-ui';T2(String(i+1),40,y+26,i===0?'#ffd23f':'#fff',4);
  drawIcon(e.ch,72,y+3,31);
  ctx.font='bold 13px system-ui';T2(compName(e),110,y+23,'#fff',3,150);
  ctx.textAlign='right';ctx.font='bold 15px system-ui';T2(String(e.w),340,y+25,'#fff',3);T2(String(e.l),376,y+25,'#fff',3);T2((e.d>0?'+':'')+e.d,440,y+25,e.d>=0?'#8fe3a0':'#f88',3);});
 panel(464,70,472,360,{top:'#4db3ff'});
 CP.games.forEach((g,i)=>{const col=(i/15)|0,row=i%15,x=472+col*236,y=78+row*23,isN=NX&&g===NX,A=CP.list[g.a],B=CP.list[g.b];
  if(isN){ctx.fillStyle='rgba(255,210,63,.25)';ctx.fillRect(x-2,y,232,22);}
  ctx.textAlign='left';ctx.font='11px system-ui';
  const t=g.w===null?(g.po?'PO ':(i+1)+'. ')+compName(A)+' vs '+compName(B):(g.po?'PO ':(i+1)+'. ')+'◎'+compName(CP.list[g.w])+' 勝 ('+compName(CP.list[g.w===g.a?g.b:g.a])+')';
  T2(t,x,y+15,g.w===null?(isN?'#ffd23f':'#cde'):'#8fe3a0',2,228);});}
function compDrawRot(NX){
 panel(24,70,440,360,{top:'#46e08c'});
 ctx.textAlign='center';ctx.font='bold 12px system-ui';T2('いまの対戦',244,92,'#ffd23f',3);
 const A=NX?CP.list[NX.a]:null,B=NX?CP.list[NX.b]:null;
 if(A&&B){drawIcon(A.ch,60,104,92);drawIcon(B.ch,316,104,92);
  ctx.font='italic 900 30px system-ui';T2('VS',244,166,'#fff',6);
  ctx.font='bold 13px system-ui';T2(compName(A),106,218,'#fff',3,150);T2(compName(B),362,218,'#fff',3,150);
  ctx.font='bold 12px system-ui';T2(A.w+'勝',106,236,'#ffd23f',3);T2(B.w+'勝',362,236,'#ffd23f',3);}
 ctx.textAlign='left';ctx.font='bold 12px system-ui';T2('待機している人',40,264,'#8ff',3);
 CP.q.slice(2).forEach((id,i)=>compChip(CP.list[id],40+(i%2)*208,274+((i/2)|0)*32,200,28,{fs:11}));
 panel(474,70,462,360,{top:'#46e08c'});
 ctx.textAlign='left';ctx.font='bold 12px system-ui';T2('勝利数(先に'+CP.tw+'勝で優勝)',486,90,'#8ff',3);
 compStand().forEach((e,i)=>{const y=98+i*33;
  drawIcon(e.ch,486,y,28);ctx.textAlign='left';ctx.font='bold 12px system-ui';T2(compName(e),520,y+19,'#fff',3,130);
  ctx.fillStyle='rgba(255,255,255,.15)';ctx.fillRect(660,y+8,170,12);ctx.fillStyle='#46e08c';ctx.fillRect(660,y+8,170*Math.min(1,e.w/CP.tw),12);
  ctx.textAlign='right';T2(e.w+' / '+CP.tw,925,y+19,'#fff',3);});
 ctx.textAlign='left';ctx.font='bold 12px system-ui';T2('さいきんの結果',486,380,'#8ff',3);
 ctx.font='11px system-ui';CP.log.slice(0,3).forEach((g,i)=>T2('◎'+compName(CP.list[g.w])+' 勝 ('+compName(CP.list[g.l])+')'+(g.sim?' ※シミュ':''),486,398+i*15,'#cde',2,440));}
function compBar(NX){
 panel(24,438,912,94,{top:'#ffd23f'});
 ctx.textAlign='left';
 if(CP.champ>=0){
  const e=CP.list[CP.champ];drawIcon(e.ch,40,450,64);
  ctx.font='italic 900 26px system-ui';T2('優勝: '+compName(e),116,486,'#ffd23f',6,380);
  ctx.font='bold 12px system-ui';T2(compStat(e),116,508,'#cfe',3,380);
  btn(540,450,184,34,'もう一度(同じ設定)','replay','R',()=>compStart(),{fs:12,col:'rgba(190,140,20,.95)',glow:'#ffd23f'});
  btn(732,450,94,34,'せってい','tune','',()=>{CP.ph='setup';},{fs:12});
  btn(832,450,96,34,'タイトル','home','H',()=>{state='title';},{fs:12});
  return;}
 if(!NX)return;
 const A=CP.list[NX.a],B=CP.list[NX.b],hum=compHuman(NX);
 ctx.font='bold 13px system-ui';T2('つぎの試合: '+compMatchLabel(NX),40,458,'#ffd23f',3,480);
 const who=(e,k)=>e.cpu?'CPU Lv'+e.lv:'キーは試合前に選択';
 drawIcon(A.ch,40,466,44);ctx.font='bold 12px system-ui';T2(compName(A),90,486,'#fff',3,130);ctx.font='10px system-ui';T2(who(A,0),90,502,'#8ff',2,130);
 ctx.textAlign='center';ctx.font='italic 900 20px system-ui';T2('VS',258,492,'#fff',5);
 ctx.textAlign='left';drawIcon(B.ch,292,466,44);ctx.font='bold 12px system-ui';T2(compName(B),342,486,'#fff',3,130);ctx.font='10px system-ui';T2(who(B,1),342,502,'#8ff',2,130);
 btn(520,446,206,38,hum?'試合開始 [Enter]':'結果だけ進める [Enter]',hum?'play_arrow':'fast_forward',hum?'▶':'»',()=>{if(hum)compPlay(NX,false);else compSim(NX);},{fs:14,col:'rgba(190,140,20,.95)',glow:'#ffd23f'});
 if(!hum)btn(734,446,194,38,'観戦する [W]','visibility','W',()=>compPlay(NX,true),{fs:14});
 btn(520,490,206,34,'CPU同士をまとめて進める [A]','fast_forward','A',()=>compSimAll(),{fs:11,off:!compReadyList().some(x=>!compHuman(x))});
 btn(734,490,92,34,'せってい','tune','',()=>{CP.ph='setup';},{fs:12});
 btn(832,490,96,34,'タイトル','home','H',()=>{state='title';},{fs:12});}
function compBoardScreen(){
 ctx.textBaseline='alphabetic';ctx.textAlign='center';
 const F=CFMT[CP.fmt],NX=CP.champ>=0?null:compNext();
 ctx.font='italic 900 28px system-ui';T2(F.n,480,38,'#ffd23f',7);
 ctx.font='bold 12px system-ui';T2(CP.n+'人参加 / 人間'+CP.hum+'人 / ステージ: '+['ランダム','順番','固定'][CP.stg]+' / '+(RULE.mode===1?'タイム制 '+TIMES[RULE.time].n:'残機制 '+RULE.stocks+'機'),480,58,'#cfe',3,900);
 if(CP.fmt===0)compDrawBracket(NX);else if(CP.fmt===1)compDrawRR(NX);else compDrawRot(NX);
 compBar(NX);}
function compEndOverlay(){
 const e=CP.list[CP.champ];if(!e){CP.ph='board';return;}
 const t=performance.now()/1000;
 ctx.fillStyle='rgba(6,9,26,.86)';ctx.fillRect(0,0,960,540);
 vr(0,0,960,540,()=>{});
 ctx.textAlign='center';ctx.font='italic 900 20px system-ui';T2(CFMT[CP.fmt].n+'  優勝',480,62,'#fff',5);
 ctx.save();ctx.translate(480,122);const s=1+Math.sin(t*3)*.03;ctx.scale(s,s);
 const g=ctx.createLinearGradient(0,-40,0,40);g.addColorStop(0,'#fff6b0');g.addColorStop(.5,'#ffd23f');g.addColorStop(1,'#ff9d1f');
 ctx.font='italic 900 74px system-ui';ctx.lineWidth=14;ctx.strokeStyle='#5a2a00';ctx.lineJoin='round';ctx.strokeText('CHAMPION',0,0);ctx.fillStyle=g;ctx.fillText('CHAMPION',0,0);ctx.restore();
 for(let i=0;i<14;i++){const a=t*.6+i*.45,r=150+((i*37)%90),x=480+Math.cos(a)*r*1.5,y=300+Math.sin(a*1.3)*r*.6;ctx.fillStyle='rgba(255,226,122,'+(.35+.35*Math.sin(t*4+i))+')';ctx.fillRect(x,y,5,5);}
 ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(400,330,160,12);
 showChar(e.ch,480,332,2.4,1,Math.sin(t*1.2)*.8);
 ctx.font='italic 900 34px system-ui';T2(compName(e),480,386,e.col||CHARS[e.ch].col,7,700);
 ctx.font='bold 14px system-ui';T2(compStat(e)+(CP.fmt===1?'  得失 '+(e.d>0?'+':'')+e.d:''),480,412,'#cfe',3);
 btn(150,452,170,44,'ボードを見る','format_list_bulleted','',()=>{CP.ph='board';},{fs:15});
 btn(330,452,200,44,'もう一度(同じ設定)','replay','R',()=>compStart(),{fs:14,col:'rgba(190,140,20,.95)',glow:'#ffd23f'});
 btn(540,452,120,44,'せってい','tune','',()=>{CP.ph='setup';},{fs:15});
 btn(670,452,140,44,'タイトル','home','H',()=>{state='title';},{fs:15});}
function compScreen(){
 if(CP.ph==='setup'){compSetupScreen();return;}
 compBoardScreen();
 if(CP.ph==='end')compEndOverlay();}

/* ===== トーナメント: 試合ごとのキー配置選択 + VS演出 ===== */
const KP_GO=2.0,kpE=v=>1-Math.pow(1-Math.max(0,Math.min(1,v)),3),kpB=v=>{v=Math.max(0,Math.min(1,v));return 1+2.70158*Math.pow(v-1,3)+1.70158*Math.pow(v-1,2);};
function kpOpen(m,watch){
 const a=CP.list[m.a],b=CP.list[m.b],h=[!a.cpu,!b.cpu];let lay=[0,1];
 if(h[0]&&h[1])lay=(CP.kL2||[0,1]).slice();else{const hi=h[0]?0:1;lay=[0,0];lay[hi]=CP.kL1||0;}
 CP.kp={m,watch,h,lay,pos:lay.slice(),t0:performance.now(),g0:0,lt:0,sp:[],vs:false};state='kpick';}
function kpSet(s){const k=CP.kp;if(!k||k.g0)return;
 if(k.h[0]&&k.h[1]){if(k.lay[0]===s)return;k.lay=[s,1-s];}
 else{const hi=k.h[0]?0:1;if(k.lay[hi]===s)return;k.lay[hi]=s;}
 sfx('ui_move',.7);}
function kpSwap(){const k=CP.kp;if(k&&k.h[0]&&k.h[1])kpSet(1-k.lay[0]);}
function kpGo(){const k=CP.kp;if(!k||k.g0)return;const hi=k.h[0]?0:1;
 if(k.h[0]&&k.h[1])CP.kL2=k.lay.slice();else CP.kL1=k.lay[hi];
 CP.kl=k.lay.slice();CP.kd=k.lay[hi];k.g0=performance.now();
 for(let i=0;i<60;i++){const a=Math.random()*6.283,s=120+Math.random()*380;k.sp.push({x:480,y:300,vx:Math.cos(a)*s,vy:Math.sin(a)*s-80,t:0,d:.5+Math.random()*.6,c:i%3?'#ffe27a':'#fff'});}
 sfx('ui_go',.8);}
function kpInput(){const k=CP.kp;if(!k){state='comp';return;}const now=performance.now();
 if(k.g0){if(pressed.Enter||pressed.Space||pressed.Escape)k.g0=Math.min(k.g0,now-(KP_GO-.3)*1000);
  if(now-k.g0>=KP_GO*1000){const m=k.m,w=k.watch;CP.kp=null;compLaunch(m,w);}return;}
 if(pressed.Digit1)kpSet(0);else if(pressed.Digit2)kpSet(1);
 else if(pressed.ArrowLeft||pressed.KeyA)kpSet(0);else if(pressed.ArrowRight||pressed.KeyD)kpSet(1);
 else if(pressed.ArrowDown||pressed.KeyS||pressed.Tab)kpSwap();
 if(pressed.Enter||pressed.Space)kpGo();
 else if(pressed.Escape){CP.kp=null;CP.cur=null;state='comp';}}
function kpCap(x,y,w,h,s,pr,col){
 ctx.save();ctx.translate(0,pr?3:0);
 ctx.fillStyle='#0a0e22';ctx.beginPath();ctx.roundRect(x,y+(pr?1:4),w,h,7);ctx.fill();
 const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,pr?col:'#4a5a9c');g.addColorStop(1,pr?'#fff':'#2a356e');
 ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,w,h,7);ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=pr?'#fff':'rgba(200,220,255,.7)';ctx.stroke();
 ctx.fillStyle=pr?'#111':'#fff';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold '+(s.length>2?11:16)+'px system-ui';ctx.fillText(s,x+w/2,y+h/2+1,w-4);ctx.restore();}
function kpSparks(k,dt){
 ctx.save();ctx.globalCompositeOperation='lighter';
 for(const p of k.sp){p.t+=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=500*dt;const a=1-p.t/p.d;if(a<=0)continue;ctx.globalAlpha=a;ctx.fillStyle=p.c;ctx.fillRect(p.x-3,p.y-3,6,6);}
 ctx.restore();k.sp=k.sp.filter(p=>p.t<p.d);}
function kpScreen(){
 const k=CP.kp;if(!k)return;
 const now=performance.now(),dt=Math.min(.05,(now-(k.lt||now))/1000);k.lt=now;
 const t=(now-k.t0)/1000,gt=k.g0?(now-k.g0)/1000:-1,E=[CP.list[k.m.a],CP.list[k.m.b]],TT=Math.PI*2;
 for(let i=0;i<2;i++)k.pos[i]+=(k.lay[i]-k.pos[i])*Math.min(1,dt*11);
 ctx.textBaseline='alphabetic';ctx.textAlign='center';
 if(gt>=0){kpVs(k,t,gt,E,TT);kpSparks(k,dt);return;}
 const hv=(x,y,w,h)=>PT.x>=VT.ox+x*VT.u&&PT.x<=VT.ox+(x+w)*VT.u&&PT.y>=VT.oy+y*VT.u&&PT.y<=VT.oy+(y+h)*VT.u,two=k.h[0]&&k.h[1];
 const te=kpE(t/.45);
 ctx.save();ctx.globalAlpha=te;ctx.translate(0,(1-te)*-34);
 ctx.font='italic 900 34px system-ui';T2('キー配置を選ぼう',480,46,'#ffd23f',8);
 ctx.font='bold 13px system-ui';T2(CFMT[CP.fmt].n+'  '+compMatchLabel(k.m)+(two?'  /  2人とも人間: どちらがどのキーを使うか決めてね':''),480,68,'#cfe',3,900);ctx.restore();
 for(let s=0;s<2;s++){
  const x=s?500:40,y=134,w=420,h=290,en=kpE((t-.1-s*.08)/.5),dx=(s?1:-1)*(1-en)*520;
  const oc=[0,1].filter(i=>k.h[i]&&k.lay[i]===s),occ=oc.length>0,col=occ?CHARS[E[oc[0]].ch].col:'#8fa4e8',hov=en>.95&&hv(x,y,w,h),K=KS[s];
  if(en>.95)vr(x,y,w,h,()=>kpSet(s));
  ctx.save();ctx.translate(dx,0);ctx.globalAlpha=en*(occ?1:.62);
  const sc=1+(occ?.012*Math.sin(t*3.5):0)+(hov?.012:0);ctx.translate(x+w/2,y+h/2);ctx.scale(sc,sc);ctx.translate(-x-w/2,-y-h/2);
  panel(x,y,w,h,occ?{st:col,top:col}:{});
  if(occ){ctx.save();ctx.globalAlpha*=.45+.4*Math.sin(t*4);ctx.strokeStyle=col;ctx.lineWidth=3;ctx.shadowColor=col;ctx.shadowBlur=20;ctx.beginPath();ctx.roundRect(x,y,w,h,14);ctx.stroke();ctx.restore();}
  ctx.textAlign='left';ctx.font='italic 900 30px system-ui';T2((s+1)+'Pキー',x+22,y+40,occ?col:'#9fb4e8',6);
  ctx.textAlign='right';ctx.font='bold 12px system-ui';T2('ゲームパッド'+(s+1)+' も同じ配置',x+w-20,y+36,'#cde',3,230);
  const ux=x+34,uy=y+84,ax=x+205,ay=y+84,pr=j=>occ&&((t*3+j*.37)%3)<.2;
  [['u',46,0],['l',0,46],['d',46,46],['r',92,46]].forEach((c,j)=>kpCap(ux+c[1],uy+c[2],42,42,kcl(K[c[0]]),pr(j),col));
  ctx.textAlign='center';ctx.font='bold 11px system-ui';T2('移動  (上 = ジャンプ)',ux+67,uy+112,'#cde',3);
  [['a','攻撃'],['s','防御'],['b','必殺'],['q','固有技'],['blk','設置'],['z','切り札']].forEach((c,j)=>{
   const cx=ax+(j%2)*108,cy=ay+((j/2)|0)*50;kpCap(cx,cy,40,40,kcl(K[c[0]]),pr(j+4),col);
   ctx.textAlign='left';ctx.font='bold 12px system-ui';T2(c[1],cx+46,cy+25,'#fff',3,60);});
  [['sm','強'],['ro','回避'],['bu','↑必殺'],['bs','→必殺'],['bd','↓必殺']].filter(c=>K[c[0]]).forEach((c,j)=>{const x0=x+22+j*80;kpCap(x0,y+236,34,24,kcl(K[c[0]]),pr(j+10),col);ctx.textAlign='left';ctx.font='bold 11px system-ui';T2(c[1],x0+38,y+252,'#cde',3,40);});
  ctx.textAlign='center';ctx.font='bold 14px system-ui';
  T2(occ?'▶ '+oc.map(i=>compName(E[i])).join(' / ')+' が使用':'(このキーは使いません)',x+w/2,y+h-22,occ?col:'#8fa4e8',4,w-30);
  ctx.restore();}
 for(let i=0;i<2;i++){if(!k.h[i])continue;
  const e=E[i],c=CHARS[e.ch].col,cx=250+k.pos[i]*460,ty=84+Math.sin(t*3+i*1.7)*2.5,ee=kpB((t-.25-i*.1)/.45);
  ctx.save();ctx.globalAlpha=Math.min(1,ee*2);ctx.translate(cx,ty+22);ctx.scale(ee,ee);ctx.translate(-cx,-ty-22);
  ctx.shadowColor=c;ctx.shadowBlur=16;ctx.fillStyle='rgba(12,18,46,.95)';ctx.beginPath();ctx.roundRect(cx-92,ty,184,44,12);ctx.fill();
  ctx.shadowBlur=0;ctx.lineWidth=2.5;ctx.strokeStyle=c;ctx.stroke();
  drawIcon(e.ch,cx-88,ty+4,36);
  ctx.textAlign='left';ctx.font='bold 14px system-ui';T2(compName(e),cx-48,ty+20,'#fff',4,136);ctx.font='bold 11px system-ui';T2('▼ '+(k.lay[i]+1)+'Pキーで操作',cx-48,ty+36,c,3,136);
  ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(cx-9,ty+46);ctx.lineTo(cx+9,ty+46);ctx.lineTo(cx,ty+54+Math.sin(t*6)*2);ctx.closePath();ctx.fill();ctx.restore();}
 const ci=two?-1:(k.h[0]?1:0);
 if(ci>=0){ctx.textAlign='left';ctx.font='bold 11px system-ui';T2('対戦相手',40,442,'#8ff',3);compChip(E[ci],40,448,250,40,{fs:13,st:'#ffd23f'});ctx.textAlign='left';ctx.font='bold 11px system-ui';T2('CPU Lv'+E[ci].lv,200,472,'#ffd23f',3,84);}
 if(two)btn(300,448,150,44,'入れ替え','swap_horiz','↓',()=>kpSwap(),{fs:14});
 btn(470,448,140,44,'もどる','arrow_back','←',()=>{CP.kp=null;CP.cur=null;state='comp';},{fs:14});
 btn(630,448,290,46,'この配置で試合開始','play_arrow','▶',()=>kpGo(),{col:'rgba(190,140,20,.95)',fs:17,glow:'#ffd23f'});
 ctx.textAlign='center';ctx.font='11px system-ui';T2('←→ / 1・2キー / クリックで選択'+(two?'　↓ 入れ替え':'')+'　Enter 決定　Esc もどる',480,526,'#fff',3,900);
 kpSparks(k,dt);}
function kpVs(k,t,gt,E,TT){
 const BIG=-3000;ctx.save();
 const sh=(gt>.5&&gt<.85)?(.85-gt)*16:0;if(sh)ctx.translate((Math.random()-.5)*sh,(Math.random()-.5)*sh);
 ctx.fillStyle='rgba(4,6,20,'+Math.min(.88,.25+gt*2)+')';ctx.fillRect(BIG,BIG,7000,7000);
 const P=[[[-60,0],[560,0],[400,540],[-60,540]],[[580,0],[1020,0],[1020,540],[420,540]]];
 for(let s=0;s<2;s++){
  const col=CHARS[E[s].ch].col,d=(1-kpE((gt-.02*s)/.42))*(s?1:-1)*760;
  ctx.save();ctx.translate(d,0);
  const g=ctx.createLinearGradient(0,0,0,540);g.addColorStop(0,col);g.addColorStop(1,'rgba(8,10,30,.95)');
  ctx.globalAlpha=.88;ctx.fillStyle=g;ctx.beginPath();P[s].forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();ctx.clip();
  ctx.globalAlpha=.2;ctx.globalCompositeOperation='lighter';ctx.fillStyle='#fff';
  for(let i=0;i<8;i++){const yy=((i*83+gt*(260+i*40)*(s?-1:1))%640+640)%640-50;ctx.fillRect(-60,yy,1100,5+i%3*4);}
  ctx.restore();
  const tx=s?720:240,fx=tx+(1-kpB((gt-.12)/.5))*(s?640:-640);
  ctx.save();ctx.globalAlpha=Math.min(1,gt*5);showChar(E[s].ch,fx,402,3.2,s?-1:1,Math.sin(gt*3+s*2)*.4);ctx.restore();
  const ne=kpE((gt-.3)/.3),L=k.lay[s],K=KS[L];
  ctx.save();ctx.globalAlpha=ne;ctx.translate(tx+(s?1:-1)*(1-ne)*80,452);ctx.rotate(s?.03:-.03);ctx.textAlign='center';
  ctx.font='italic 900 34px system-ui';T2(compName(E[s]),0,0,'#fff',8,360);
  ctx.font='bold 14px system-ui';T2(E[s].cpu?'CPU Lv'+E[s].lv:(L+1)+'Pキー   移動 '+[K.l,K.r,K.u,K.d].map(kcl).join(' ')+'  攻撃 '+kcl(K.a),0,28,E[s].cpu?'#ffd23f':'#8ff',4,400);ctx.restore();}
 const le=kpE(gt/.35);ctx.globalAlpha=le;ctx.textAlign='center';ctx.font='italic 900 26px system-ui';T2(CFMT[CP.fmt].n+'  '+compMatchLabel(k.m),480,44-(1-le)*30,'#ffd23f',6,900);ctx.globalAlpha=1;
 if(gt>.5){
  if(!k.vs){k.vs=true;sfx('vs',.9);}
  const e=(gt-.5)/.3,sc=1+(1-kpE(e))*4,r=(gt-.5)*1100;
  ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,1-(gt-.5)*1.8);ctx.strokeStyle='#fff';ctx.lineWidth=18*(1-Math.min(1,gt-.5))+2;ctx.beginPath();ctx.arc(480,270,r,0,TT);ctx.stroke();ctx.restore();
  ctx.save();ctx.translate(480,262);ctx.scale(sc,sc);ctx.rotate((1-kpE(e))*.4-.06);ctx.globalAlpha=Math.min(1,e*5);
  ctx.font='italic 900 128px system-ui';ctx.lineWidth=18;ctx.strokeStyle='#3a1200';ctx.lineJoin='round';ctx.strokeText('VS',0,40);
  const g=ctx.createLinearGradient(0,-50,0,90);g.addColorStop(0,'#fff6b0');g.addColorStop(.5,'#ffd23f');g.addColorStop(1,'#ff7a1f');ctx.fillStyle=g;ctx.fillText('VS',0,40);ctx.restore();
  ctx.fillStyle='rgba(255,255,255,'+Math.max(0,.9-(gt-.5)*4)+')';ctx.fillRect(BIG,BIG,7000,7000);}
 if(gt>KP_GO-.35){ctx.fillStyle='rgba(0,0,0,'+Math.min(1,(gt-(KP_GO-.35))/.3)+')';ctx.fillRect(BIG,BIG,7000,7000);}
 vr(0,0,960,540,()=>{if(CP.kp)k.g0=Math.min(k.g0,performance.now()-(KP_GO-.3)*1000);});
 ctx.restore();}

function titleGo(i){
 if(i===0){state='rules';rIdx=0;}
 else if(i===1){CP.on=true;compBak();CP.ph='setup';state='modes';}
 else if(i===2){prac=true;pracMax=false;pracIdle=true;pracNp={n:nPl,c0:cpuF[0],c1:cpuF[1],t:teamOn};nPl=1;cpuF[0]=false;teamOn=false;cur=1;state='setup';}
 else if(i===3)startTutorial();
 else if(i===4)openHelp();
 else if(i===5){try{if(document.fullscreenElement)document.exitFullscreen();else if(document.fullscreenEnabled)document.documentElement.requestFullscreen().catch(()=>{});}catch(e){}}
}
function titleInput(){
 if(prac||pracBk)pracEnd();
 if(CP.on)compCleanup();
 if(tPhase===0){if(Object.keys(pressed).length){tPhase=1;tAt=performance.now();}return;}
 const up=pressed.ArrowUp||pressed.KeyW,dn=pressed.ArrowDown||pressed.KeyS,lf=pressed.ArrowLeft||pressed.KeyA,rt=pressed.ArrowRight||pressed.KeyD;
 if(lf)tSel=0;
 else if(rt&&tSel===0)tSel=1;
 else if(up&&tSel>1)tSel--;
 else if(dn&&tSel>0&&tSel<5)tSel++;
 if(pressed.Enter||pressed.Space)titleGo(tSel);
 else if(pressed.Escape)tPhase=0;
}
function para(x,y,w,h,s){ctx.beginPath();ctx.moveTo(x+s,y);ctx.lineTo(x+w,y);ctx.lineTo(x+w-s,y+h);ctx.lineTo(x,y+h);ctx.closePath();}
function screens0(){
 const W=960,H=540,t=performance.now()/1000;
 ctx.textAlign='center';ctx.lineJoin='round';
 for(let i=0;i<7;i++){const z=18+(i*13)%34,x=((i*181+t*(10+i%5*4))%1100)-70,y=((i*97+t*(6+i%3*5))%620)-40;ctx.globalAlpha=.13;ctx.fillStyle=CHARS[i%8].col;ctx.save();ctx.translate(x,y);ctx.rotate(t*.2+i);ctx.fillRect(-z/2,-z/2,z,z);ctx.restore();}
 ctx.globalAlpha=1;
 const blink=Math.floor(performance.now()/500)%2;
 if(state==='title'){
  const now=performance.now(),e=tPhase?Math.min(1,(now-tAt)/520):0,ee=1-Math.pow(1-e,3),TP=Math.PI*2;
  ctx.save();ctx.translate(480,200+70*ee);ctx.rotate(t*.07);
  {const n=20;ctx.fillStyle=tPhase?'rgba(255,70,60,.09)':'rgba(255,210,90,.10)';for(let i=0;i<n;i++){const a=i*TP/n;ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,2400,a,a+Math.PI/n);ctx.closePath();ctx.fill();}}
  ctx.restore();
  if(ee<1){
   ctx.save();ctx.globalAlpha=1-ee;
   UI.push({x:0,y:0,w:innerWidth,h:innerHeight,fn:()=>{if(!tPhase){tPhase=1;tAt=performance.now();}}});
   const ex=480,ey=190+Math.sin(t*1.6)*3;
   ctx.beginPath();ctx.arc(ex,ey,132,0,TP);ctx.fillStyle='rgba(200,25,35,.94)';ctx.fill();ctx.lineWidth=9;ctx.strokeStyle='#fff';ctx.stroke();
   ctx.beginPath();ctx.arc(ex,ey,108,0,TP);ctx.lineWidth=3;ctx.strokeStyle='rgba(255,255,255,.55)';ctx.stroke();
   ctx.save();ctx.translate(ex,ey);ctx.rotate(Math.PI/4+t*.1);ctx.fillStyle='rgba(255,255,255,.14)';ctx.fillRect(-170,-9,340,18);ctx.fillRect(-9,-170,18,340);ctx.restore();
   ctx.textAlign='center';
   ctx.save();ctx.translate(480,0);ctx.transform(1,0,-.12,1,0,0);
   ctx.font='italic 900 112px system-ui';const g=ctx.createLinearGradient(0,100,0,190);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#ffd23f');
   T2('SMASH',5,194,'#7a0a12',20);T2('SMASH',0,188,g,12);
   ctx.font='italic 900 58px system-ui';T2('CORE',3,246,'#7a0a12',14);T2('CORE',0,241,'#fff',9);
   ctx.restore();
   ctx.fillStyle='rgba(0,0,0,.78)';para(330,262,300,32,9);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='#ffd23f';ctx.stroke();
   ctx.font='bold 17px system-ui';ctx.fillStyle='#ffd23f';ctx.fillText('ブロック世界の大乱闘',480,284);
   CHARS.forEach((c,i)=>{const x=W/2+(i-(CHARS.length-1)/2)*Math.min(52,860/CHARS.length),b=Math.max(0,Math.sin(now/260+i*.8))*7;ctx.fillStyle=c.col;ctx.fillRect(x-20,372,40,5);showChar(i,x,372-b,.8,i<8?1:-1);});
   ctx.globalAlpha=(1-ee)*(.35+.65*Math.abs(Math.sin(t*2.6)));
   ctx.font='italic 900 30px system-ui';T2('PRESS ANY BUTTON',480,444,'#fff',6);
   ctx.globalAlpha=(1-ee)*.85;ctx.font='13px system-ui';T2('キー・クリック・タップでスタート　/　F1: ヘルプ',480,474,'rgba(255,255,255,.9)',3);
   ctx.globalAlpha=(1-ee)*.6;ctx.font='12px system-ui';T2('© SMASH CORE',480,508,'#fff',3);
   ctx.restore();
  }
  if(tPhase){
   ctx.save();ctx.globalAlpha=ee;ctx.textAlign='left';
   ctx.fillStyle='#e8312f';ctx.fillRect(330,50,590,5);
   ctx.fillStyle='rgba(0,0,0,.85)';para(40,24,300,48,12);ctx.fill();ctx.lineWidth=3;ctx.strokeStyle='#fff';ctx.stroke();
   mHead('MAIN MENU',62,59,28,'left');
   ctx.font='bold 13px system-ui';T2('メインメニュー',246,59,'#fff',3);
   ctx.restore();
   btn(730,12,200,28,'タッチ操作の設定','touch_app','T',()=>{if(window.tcCfgOpen)tcCfgOpen();},{fs:12});btn(730,44,200,28,'移動: '+(tcPad==='dp'?'十字キー':'ジョイスティック'),'gamepad','P',tcPadToggle,{fs:12});
   const items=[
     {x:50,y:104,w:450,h:376,c0:'#ff5a4a',c1:'#a50f1b',lab:'大乱闘',sub:'SMASH',ic:'',fb:'',fs:74},
     {x:524,y:104,w:386,h:56,c0:'#b46bff',c1:'#5a2aa8',lab:'トーナメント・モード',sub:'TOURNAMENT / MODES',ic:'emoji_events',fb:'M',fs:24},
     {x:524,y:168,w:386,h:56,c0:'#ff8a3d',c1:'#b8400a',lab:'練習モード',sub:'PRACTICE',ic:'fitness_center',fb:'P',fs:24},
     {x:524,y:232,w:386,h:56,c0:'#4db3ff',c1:'#1b4fb8',lab:'チュートリアル',sub:'TUTORIAL',ic:'school',fb:'T',fs:24},
     {x:524,y:296,w:386,h:56,c0:'#46e08c',c1:'#117f48',lab:'ヘルプ(技一覧)',sub:'HELP',ic:'help',fb:'?',fs:24},
     {x:524,y:360,w:386,h:56,c0:'#ffb347',c1:'#c4620a',lab:'全画面表示',sub:'FULLSCREEN',ic:'fullscreen',fb:'FS',fs:24}];
   items.forEach((o,i)=>{
    const sel=tSel===i,dl=Math.max(0,Math.min(1,ee*1.4-i*.12)),d=1-Math.pow(1-dl,3),dx=(i===0?-1:1)*(1-d)*520;
    if(e>.85){const rx=VT.ox+o.x*VT.u,ry=VT.oy+o.y*VT.u;
     if((PT.x!==tLPT.x||PT.y!==tLPT.y)&&PT.x>=rx&&PT.x<=rx+o.w*VT.u&&PT.y>=ry&&PT.y<=ry+o.h*VT.u)tSel=i;
     vr(o.x,o.y,o.w,o.h,()=>{tSel=i;titleGo(i);});}
    const sc=(sel?1.035+Math.sin(t*6)*.006:1)+mPop('t'+i,sel)*.07,s=o.h*.12;if(sel&&e>.85)mFocus(o.x,o.y,o.w,o.h);
    ctx.save();ctx.globalAlpha=d;ctx.translate(o.x+o.w/2+dx,o.y+o.h/2);ctx.scale(sc,sc);
    if(sel){ctx.shadowColor='#ffe27a';ctx.shadowBlur=28;}
    const g=ctx.createLinearGradient(0,-o.h/2,0,o.h/2);g.addColorStop(0,o.c0);g.addColorStop(1,o.c1);
    para(-o.w/2,-o.h/2,o.w,o.h,s);ctx.fillStyle=g;ctx.fill();ctx.shadowBlur=0;
    ctx.save();para(-o.w/2,-o.h/2,o.w,o.h,s);ctx.clip();
    ctx.save();ctx.transform(1,0,-.3,1,0,0);ctx.fillStyle='rgba(255,255,255,.09)';for(let k=-14;k<14;k++)ctx.fillRect(-o.w+k*44+(t*14)%44,-o.h,16,o.h*2);ctx.restore();
    const gl=ctx.createLinearGradient(0,-o.h/2,0,0);gl.addColorStop(0,'rgba(255,255,255,.28)');gl.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=gl;ctx.fillRect(-o.w/2,-o.h/2,o.w,o.h/2);
    if(i===0){const bb=sel?Math.abs(Math.sin(t*4))*7:0;
     showChar(0,-95,o.h/2-14-bb,2.6,1);showChar(Math.min(1,CHARS.length-1),105,o.h/2-14-(sel?Math.abs(Math.sin(t*4+1))*7:0),2.6,-1);}
    else{ctx.fillStyle='rgba(255,255,255,.2)';drawIc(o.ic,o.fb,o.w/2-70,0,Math.min(84,o.h-8));}
    if(!sel){ctx.fillStyle='rgba(0,0,0,.45)';ctx.fillRect(-o.w,-o.h,o.w*2,o.h*2);}
    ctx.restore();
    if(sel){ctx.save();para(-o.w/2,-o.h/2,o.w,o.h,s);ctx.clip();mShine(-o.w/2,-o.h/2,o.w,o.h);ctx.restore();}
    para(-o.w/2,-o.h/2,o.w,o.h,s);ctx.lineWidth=sel?6:3;ctx.strokeStyle=sel?'#fff':'rgba(255,255,255,.5)';ctx.stroke();
    ctx.textAlign='left';
    if(i===0){ctx.font='italic 900 20px system-ui';T2('SMASH',-o.w/2+44,-o.h/2+44,'#ffd23f',4);ctx.font='italic 900 '+o.fs+'px system-ui';T2(o.lab,-o.w/2+40,-o.h/2+120,'#fff',9);}
    else{ctx.font='italic 900 13px system-ui';T2(o.sub,-o.w/2+s+30,-o.h/2+(o.h<64?19:o.h<100?25:34),'#ffd23f',3);ctx.font='italic 900 '+o.fs+'px system-ui';T2(o.lab,-o.w/2+s+28,-o.h/2+(o.h<64?46:o.h<100?58:74),'#fff',7,o.w-130);}
    ctx.restore();
   });
   tLPT={x:PT.x,y:PT.y};
   ctx.save();ctx.globalAlpha=ee;ctx.textAlign='center';
   ctx.fillStyle='rgba(0,0,0,.65)';para(60,492,840,32,10);ctx.fill();
   ctx.font='bold 14px system-ui';T2('↑↓←→ 選択　　Enter / クリック 決定　　Esc ロゴ画面へ　　F1 ヘルプ',480,513,'#fff',3);
   ctx.restore();
  }
  if(LOADED.glb.length<4||LOADED.snd.length<4||location.protocol==='file:'){ctx.textAlign='center';ctx.font='12px system-ui';T2('自動読込: 3D '+(LOADED.glb.join(' ')||'なし')+' / 音 '+LOADED.snd.length+'/4'+(location.protocol==='file:'?'  ※file://直開きでは自動読込不可: サーバー経由か「音/glb読込」で':''),W/2,520,'#ffd9a0',3,900);}
  return;
 }
 if(state==='modes'){modesScreen();return;}
 if(state==='kpick'){kpScreen();return;}
 if(state==='comp'){compScreen();return;}
 if(state==='rules'){
  ctx.textAlign='center';mHead('ルール選択',W/2,58,40,'center');
  const pg=(ruleSel/9)|0,np=Math.ceil(ruleList.length/9);
  if(np>1){btn(20,16,60,32,'','chevron_left','◀',()=>{ruleSel=Math.min(ruleList.length-1,((pg+np-1)%np)*9);});btn(880,16,60,32,'','chevron_right','▶',()=>{ruleSel=Math.min(ruleList.length-1,((pg+1)%np)*9);});ctx.textAlign='center';ctx.font='bold 13px system-ui';T2('ページ '+(pg+1)+'/'+np,W-130,38,'#cfe',3);}
  ruleList.forEach((o,i)=>{
   if(((i/9)|0)!==pg)return;
   const j=i%9,x=40+(j%3)*306,y=80+((j/3)|0)*114,w=290,h=104,on=i===ruleSel,r=o.r,tm=r.mode===1;
   vr(x,y,w,h,()=>{if(ruleSel===i)ruleChoose();else ruleSel=i;});mIn(j,x,y,w,h,'r'+i,on);
   ctx.save();if(on){ctx.shadowColor='#ffe27a';ctx.shadowBlur=18;}
   const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,on?'rgba(70,84,160,.97)':'rgba(44,56,118,.92)');g.addColorStop(1,'rgba(12,16,40,.95)');
   ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fill();ctx.shadowBlur=0;
   ctx.fillStyle=r.mode===2?'#5be07a':tm?'#4db8ff':'#ff5a5f';ctx.fillRect(x+10,y,w-20,4);
   ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.lineWidth=on?5:2;ctx.strokeStyle=on?'#ffd23f':'rgba(255,255,255,.5)';ctx.stroke();
   ctx.textAlign='left';ctx.font='bold 20px system-ui';T2(o.name,x+16,y+32,on?'#ffd23f':'#fff',4,w-32);
   ctx.font='bold 12px system-ui';
   T2((tm?'タイム制 '+TIMES[r.time].n+(r.inf?'':' / 残機'+r.stocks):r.mode===2?'体力制 HP'+HPS[r.hp]+' / 残機'+r.stocks:'ストック制 '+r.stocks+'機'),x+16,y+50,'#8ff',3,w-32);
   T2('ステージ '+SIZES[r.size].n+'  ·  切り札 '+FINS[r.fin].n+(r.bz!==2?'  ·  デスライン '+BZS[r.bz].n:''),x+16,y+66,'#cde',3,w-32);
   T2('アイテム '+(r.items?'ON':'OFF')+'  ·  ギミック '+(r.gim?'ON':'OFF')+'  ·  ブロック '+(r.blk?r.blk+'個':'なし'),x+16,y+82,'#cde',3,w-32);
   T2('ふっとび ×'+KBMS[r.kbm]+'  ·  開始 '+HDS[r.hd]+'%  ·  連戦 '+(SERS[r.ser]>1?SERS[r.ser]+'試合':'なし'),x+16,y+98,'#ffe9a0',3,w-32);
   ctx.restore();mOut();
  });
  btn(40,430,230,40,'ルールを新規作成','add','+',()=>{ruleNew();},{fs:14,stroke:'#ffd23f',off:ruleList.length>=18});
  btn(278,430,100,40,'編集','tune','E',()=>{ruleEdit();},{fs:14});
  btn(384,430,100,40,'複製','content_copy','',()=>{ruleDup();},{fs:14,off:ruleList.length>=18});
  btn(490,430,100,40,'名前','edit','N',()=>{ruleRename();},{fs:14});
  btn(596,430,100,40,'削除','delete','',()=>{ruleDel();},{fs:14,off:ruleList.length<=1,col:'rgba(90,40,20,.85)'});
  btn(40,484,100,44,'戻る','arrow_back','←',()=>{state='title';},{fs:16});
  btn(620,484,300,44,'このルールで ステージ選択へ','play_arrow','▶',()=>{ruleChoose();},{col:'rgba(190,140,20,.95)',fs:17,glow:'#ffd23f'});
  ctx.textAlign='center';ctx.font='11px system-ui';T2('←→↑↓ 選択　Enter 決定→ステージ選択　E 編集　N 新規作成　Delete 削除　Esc タイトルへ',W/2,536,'#fff',3,920);
  return;
 }
 if(state==='ruleedit'){
  if(itemMenu){itemMenuScreen();return;}
  ctx.textAlign='center';mHead('ルール編集',W/2,46,40,'center');ctx.font='bold 16px system-ui';T2('「'+(ruleList[ruleSel]?ruleList[ruleSel].name:'')+'」',W/2,70,'#fff',4,500);
  const R=ruleRows(),LX=30,LY=84,LW=540,LH=396,RH=44,RP=6,RX=584,RW=346;
  const tot=R.length*RH+RP*2;reMax=Math.max(0,tot-LH);
  if(reEns){const top=RP+rIdx*RH;if(top-4<reScroll)reScroll=top-4;if(top+44>reScroll+LH)reScroll=top+44-LH;reEns=false;}
  reScroll=clampN(reScroll,0,reMax);
  ctx.save();ctx.fillStyle='rgba(8,12,34,.62)';ctx.beginPath();ctx.roundRect(LX,LY,LW,LH,12);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.45)';ctx.stroke();ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(LX,LY,LW,LH);ctx.clip();
  R.forEach((r,i)=>{
   const y=LY+RP+i*RH-reScroll,on=rIdx===i,x=LX+8,w=LW-28,h=40;
   if(y+h<LY||y>LY+LH)return;
   vrc(x,y,w,h,LY,LY+LH,()=>{rIdx=i;});mIn(Math.min(i,9),x,y,w,h,'e'+i,on,1);
   ctx.save();ctx.fillStyle=on?'rgba(255,210,63,.28)':'rgba(30,40,90,.7)';ctx.beginPath();ctx.roundRect(x,y,w,h,8);ctx.fill();ctx.lineWidth=on?3:1.5;ctx.strokeStyle=on?'#ffd23f':'rgba(255,255,255,.4)';ctx.stroke();ctx.restore();
   ctx.textAlign='left';ctx.font='bold 16px system-ui';T2(r.l,x+16,y+26,on?'#ffd23f':'#fff',4,236);
   btnC(LY,LY+LH,x+250,y+7,34,26,'','chevron_left','◀',()=>{rIdx=i;chgRule(r.k,r.tg?1:-1);},{off:r.o1});
   ctx.textAlign='center';ctx.font='bold 16px system-ui';T2(r.v,x+340,y+26,'#ffd23f',4,106);
   btnC(LY,LY+LH,x+396,y+7,34,26,'','chevron_right','▶',()=>{rIdx=i;chgRule(r.k,1);},{off:r.o2});
   if(r.k==='items')btnC(LY,LY+LH,x+w-74,y+8,68,24,'選択','','',()=>{itemMenu=true;},{fs:12,off:!RULE.items});
   mOut();
  });
  ctx.restore();
  if(reMax>0){const th=Math.max(30,LH*LH/tot);ctx.fillStyle='rgba(255,255,255,.3)';ctx.beginPath();ctx.roundRect(LX+LW-10,LY+6+(LH-12-th)*reScroll/reMax,5,th,2);ctx.fill();
   ctx.textAlign='center';ctx.font='bold 11px system-ui';if(reScroll<reMax-2)T2('▼ まだ下に項目があります',480,512,'#ffe9a0',3);else if(reScroll>2)T2('▲ 上にスクロールできます',480,512,'#ffe9a0',3);}
  /* 右: 説明パネル */
  {const sel=R[rIdx]||R[0],inf=RULE_INFO[sel.k]||{},mx=RX+16,my=LY+64,mw=RW-32,mh=Math.round(mw*9/16);
   ctx.save();ctx.fillStyle='rgba(8,12,34,.62)';ctx.beginPath();ctx.roundRect(RX,LY,RW,LH,12);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(255,255,255,.45)';ctx.stroke();ctx.restore();
   ctx.textAlign='left';ctx.font='bold 19px system-ui';T2(inf.t||sel.l,mx,LY+30,'#ffd23f',4,mw);
   ctx.font='bold 14px system-ui';T2('現在: '+sel.v,mx,LY+52,'#8ff',3,mw);
   ctx.save();ctx.fillStyle='rgba(0,0,0,.4)';ctx.beginPath();ctx.roundRect(mx,my,mw,mh,8);ctx.fill();ctx.setLineDash([6,4]);ctx.lineWidth=1.5;ctx.strokeStyle='rgba(255,255,255,.35)';ctx.stroke();ctx.restore();
   const bad=inf.img&&RI.bad[inf.img];
   if(inf.img&&!bad){RI.src=inf.img;RI.x=mx;RI.y=my;RI.w=mw;RI.h=mh;RI.t=performance.now();}
   else{ctx.textAlign='center';ctx.font='bold 13px system-ui';T2(bad?'画像を読み込めません':'GIF / 画像(未設定)',mx+mw/2,my+mh/2-6,'rgba(255,255,255,.55)',3);ctx.font='12px system-ui';T2(inf.img||'',mx+mw/2,my+mh/2+14,'rgba(255,255,255,.7)',3,mw-16);}
   ctx.textAlign='left';ctx.font='14px system-ui';
   const ls=wrapJ(inf.d||'',mw);let ty=my+mh+24;for(const ln of ls){if(ty>LY+LH-8)break;T2(ln,mx,ty,'#fff',3,mw);ty+=20;}}
  btn(30,490,110,44,'戻る','arrow_back','←',()=>{state='rules';},{fs:16});
  btn(150,490,150,44,'名前変更','edit','N',()=>{ruleRename();},{fs:15});
  btn(660,490,270,44,'決定','check','✓',()=>{state='rules';},{col:'rgba(190,140,20,.95)',fs:20,glow:'#ffd23f'});
  ctx.textAlign='center';ctx.font='11px system-ui';T2('↑↓ 項目　←→ 変更　ホイール / ドラッグ スクロール　Enter / Esc ルール選択へ　I アイテム選択',W/2,536,'#fff',3,920);
  return;
 }
 if(state==='setup'){
  if(cur<1)cur=1;if(cur>nPl)cur=nPl;
  const now=performance.now()/1000,ci=cur-1,id=slotChar[ci],ch=CHARS[id],am=charModel[id]||null,hm0=ci<8&&!cpuF[ci];
  ctx.textAlign='left';mHead(prac?'練習モード: キャラクター選択':'キャラクター選択',20,44,prac?24:32,'left');
  if(!prac){ctx.font='bold 15px system-ui';T2('人数',340,37,'#fff',3);
  btn(380,16,32,28,'','chevron_left','◀',()=>{chgPl(-1);});ctx.textAlign='center';ctx.font='bold 18px system-ui';T2(nPl+'人',432,37,'#ffd23f',3);btn(454,16,32,28,'','chevron_right','▶',()=>{chgPl(1);});
  btn(500,16,130,28,'チーム戦: '+(teamOn?'ON':'OFF'),'groups','T',()=>{teamOn=!teamOn;},{fs:12,glow:teamOn?'#8ff':null});
  btn(636,16,150,28,'自動チーム分け','shuffle','S',autoTeam,{fs:12,off:!teamOn});}
  btn(812,16,132,28,'キー設定','keyboard','K',()=>{openKeyCfg();},{fs:12});
  CHARS.forEach((c,i)=>{
   const x=16+(i%7)*91,y=62+((i/7)|0)*112,w=85,h=104,on=slotChar[ci]===i;
   vr(x,y,w,h,()=>{slotChar[cur-1]=i;if(cur<nPl)cur++;});mIn((i%7)+((i/7)|0)*2,x,y,w,h,'c'+i,on);
   ctx.save();if(on){ctx.shadowColor='#ffe27a';ctx.shadowBlur=18;}
   const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(44,56,118,.95)');g.addColorStop(1,'rgba(12,16,40,.95)');
   ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.fill();ctx.shadowBlur=0;
   ctx.fillStyle=c.col;ctx.fillRect(x+10,y,w-20,4);
   drawIcon(i,x+10,y+14,65);
   let j=0;for(let k=0;k<nPl&&j<4;k++)if(slotChar[k]===i){ctx.fillStyle=PC[k];ctx.beginPath();ctx.roundRect(x+4+j*20,y+6,19,14,4);ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='#000';ctx.stroke();ctx.fillStyle=(k===8||k===3||k===9)?'#000':'#fff';ctx.font='bold 9px system-ui';ctx.textAlign='center';ctx.fillText('P'+(k+1),x+13.5+j*20,y+16);j++;}
   ctx.beginPath();ctx.roundRect(x,y,w,h,10);ctx.lineWidth=on?5:2;ctx.strokeStyle=on?'#ffd23f':'rgba(255,255,255,.5)';ctx.stroke();
   ctx.textAlign='center';ctx.font='bold 12px system-ui';T2(c.ja,x+w/2,y+h-6,on?'#ffd23f':'#fff',3,w-8);
   ctx.restore();mOut();
  });
  for(let k=0;k<nPl;k++){
   const x=16+(k%6)*106,y=398+((k/6)|0)*38,on=k===ci,cc=CHARS[slotChar[k]],hm=k<8&&!cpuF[k];
   vr(x,y,98,34,()=>{cur=k+1;});
   ctx.fillStyle=teamOn?TEAMS[slotTeam[k]].c+(on?'99':'66'):(on?'rgba(255,210,63,.3)':'rgba(10,15,40,.7)');ctx.beginPath();ctx.roundRect(x,y,98,34,8);ctx.fill();if(teamOn){ctx.fillStyle='rgba(8,12,34,.3)';ctx.fill();}ctx.lineWidth=on?3:1.5;ctx.strokeStyle=on?'#ffd23f':(teamOn?TEAMS[slotTeam[k]].c:PC[k]);ctx.stroke();
   drawIcon(cc.id,x+4,y+4,26);
   ctx.textAlign='left';ctx.font='bold 12px system-ui';T2('P'+(k+1),x+34,y+14,teamOn?'#fff':PC[k],3);
   ctx.font='bold 10px system-ui';T2((hm?'人間':'CPU Lv'+cpuLv[k])+(teamOn?' '+TEAMS[slotTeam[k]].n:''),x+34,y+28,hm?'#9bd':'#ffd23f',3,60);
  }
  panel(656,62,288,330,{st:ch.col,lw:3,top:ch.col});
  ctx.fillStyle='rgba(255,255,255,.12)';ctx.fillRect(740,176,120,10);
  showChar(id,800,176,1.5,1,Math.sin(now*1.2)*.9+.1);
  ctx.textAlign='center';ctx.font='bold 20px system-ui';T2(ch.ja,800,206,ch.col,4);ctx.font='bold 11px system-ui';T2('P'+cur+'  名札: '+(slotName[ci]||'(自動)'),800,222,'#fff',3,270);
  const info=(label,o,y,col)=>{ctx.textAlign='left';ctx.font='bold 11px system-ui';T2(label,670,y,col,3);ctx.font='bold 17px system-ui';T2(o.n,670,y+22,'#fff',3,262);
   ctx.font='12px system-ui';let line='',ly=y+41;for(const c of o.d){if(ctx.measureText(line+c).width>262){T2(line,670,ly,'#cde',2);line='';ly+=16;}line+=c;}T2(line,670,ly,'#cde',2);};
  info('固有技',UQ[id],240,'#8ff');info('切り札(ゲージ満タンで発動)',FINAL_INFO[id],314,'#ffd23f');
  if(!prac){btn(656,398,84,30,hm0?'人間':'CPU',hm0?'person':'smart_toy',hm0?'P':'C',()=>{togCpu(ci);},{off:ci>7,fs:12});
  if(!hm0){btn(746,398,26,30,'','remove','-',()=>{cpuLv[ci]=Math.max(1,cpuLv[ci]-1);},{fs:12});ctx.textAlign='center';ctx.font='bold 12px system-ui';T2('Lv'+cpuLv[ci],790,418,'#ffd23f',3);btn(808,398,26,30,'','add','+',()=>{cpuLv[ci]=Math.min(9,cpuLv[ci]+1);},{fs:12});}
  else{ctx.textAlign='left';ctx.font='11px system-ui';T2(ci<4?'KB/パッド':'パッド必須',750,418,'#9bd',3,90);}
  if(teamOn){const T=TEAMS[slotTeam[ci]];btn(840,398,104,30,T.n+'チーム',null,null,()=>{slotTeam[ci]=(slotTeam[ci]+1)%4;},{fs:12,col:T.c+'cc',stroke:T.c});}}
  btn(656,434,64,30,'名前','edit','N',()=>{renameSlot(ci);},{fs:11});
  btn(724,434,92,30,'画像/3D',null,null,()=>{uploadTarget=slotChar[ci];fileIn.click();},{fs:11});
  if(charImg[ch.id]||charModel[ch.id])btn(820,434,38,30,'','close','x',()=>{rmChar(ci);},{fs:11,col:'rgba(90,40,20,.85)'});
  btn(862,434,82,30,'ハット '+(hatOn[ci]?'ON':'OFF'),'school','H',()=>{hatTog(ci);},{fs:11,glow:hatOn[ci]?'#ffd23f':null,col:hatOn[ci]?'rgba(190,140,20,.95)':null});
  ctx.textAlign='center';
  btn(16,484,90,40,'戻る','arrow_back','←',()=>{state=prac?'title':'select';},{fs:14});
  btn(112,484,130,40,'音/glb読込','library_music','♪',()=>{multiIn.click();},{fs:12});
  btn(248,484,84,40,'3D向き','rotate_right','↻',()=>{am.yawOff+=Math.PI/2;},{off:!am,fs:12});
  btn(338,484,84,40,'3D小','zoom_out','-',()=>{am.scl=Math.max(.5,am.scl-.1);},{off:!am,fs:12});
  btn(428,484,84,40,'3D大','zoom_in','+',()=>{am.scl=Math.min(1.3,am.scl+.1);},{off:!am,fs:12});
  btn(560,484,384,44,'試合開始','play_arrow','▶',()=>{startGame();},{col:'rgba(190,140,20,.95)',fs:20,glow:'#ffd23f'});
  ctx.textAlign='center';ctx.font='11px system-ui';T2('←→↑↓ キャラ選択　Enter 決定→次のプレイヤー(最後で開始)　Esc 前のプレイヤー/戻る　C 人間/CPU　V ハット　U 画像/3D　M 一括　R 解除　Z/X 向き　Q/E 大きさ',W/2,536,'#fff',3,930);
  return;
 }
 /* ---- ステージ選択 + ルール ---- */
 if(itemMenu){itemMenuScreen();return;}
 mHead('ステージ選択',W/2,44,34,'center');
 btn(20,12,70,32,'','chevron_left','◀',()=>{sel=(sel+STAGES.length-18)%STAGES.length;});btn(870,12,70,32,'','chevron_right','▶',()=>{sel=(sel+18)%STAGES.length;});ctx.font='bold 13px system-ui';T2('ページ '+(((sel/18)|0)+1)+'/'+Math.ceil(STAGES.length/18),W-130,32,'#cfe',3);
 const k=curK(),z=1/Math.max(1,k);
 STAGES.forEach((st,i)=>{
  if(((i/18)|0)!==((sel/18)|0))return;const j=i%18,col=j%6,row=(j/6)|0,on=i===sel,cw=140,ch=79,x=20+col*156,y=62+row*108-(on?4:0),s0=cw/W;
  vr(x,62+row*108-4,cw,ch+24,()=>{if(sel===i)goChars();else sel=i;});mIn(col+row*2,x,y,cw,ch,'s'+i,on);
  ctx.save();ctx.beginPath();ctx.rect(x,y,cw,ch);ctx.clip();
  const g=ctx.createLinearGradient(0,y,0,y+ch);g.addColorStop(0,st.th.a);g.addColorStop(1,st.th.c);ctx.fillStyle=g;ctx.fillRect(x,y,cw,ch);
  const sq=scaleStage(i,k);
  (st.rnd?[]:sq).forEach((q,j)=>{const sy=STYLE[i],px=x+cw/2+(q.x-480)*s0*z,pw=q.w*s0*z;ctx.fillStyle=MAT[j?sy[3]:sy[1]][0];ctx.fillRect(px,y+q.y*s0,pw,Math.max(3,q.h*s0));ctx.fillStyle=(MAT[sy[0]][3]||MAT[sy[0]][2]);if(!j)ctx.fillRect(px,y+q.y*s0,pw,3);});
  if(st.rnd){ctx.textAlign='center';ctx.font='900 44px system-ui';T2('?',x+cw/2,y+ch/2+16,'#fff',6);}
  ctx.restore();
  ctx.lineWidth=on?6:2;ctx.strokeStyle=on?'#ffd23f':'#fff';ctx.strokeRect(x,y,cw,ch);
  ctx.font='bold 12px system-ui';T2(st.name,x+cw/2,y+ch+16,on?'#ffd23f':'#fff',3,cw);
  if(!on){}else if(st.rnd){ctx.font='bold 10px system-ui';T2('ギミック: ランダム',x+cw/2,y+ch+27,RULE.gim?'#9fe8ff':'#889',2.5,cw);}
  else if(st.gims){ctx.font='bold 10px system-ui';T2(st.gims.map(id=>GIMS[id].n).join('+'),x+cw/2,y+ch+27,RULE.gim?'#9fe8ff':'#889',2.5,cw);}
  mOut();
 });
  {const px=20,py=388,pw=920,ph=48,tm=RULE.mode===1,open=false;panel(px,py,pw,ph,{top:'#ffd23f'});
   if(!open){const sm=[(ruleList[ruleSel]?ruleList[ruleSel].name+' ｜ ':'')+(['残機制','タイム制','体力制'][RULE.mode]),(tm&&RULE.inf)?'残機 ∞':'残機 '+RULE.stocks,tm?'制限 '+TIMES[RULE.time].n:'',SIZES[RULE.size].n+' ×'+SIZES[RULE.size].k,'切り札 '+FINS[RULE.fin].n,RULE.blk?'ブロック '+RULE.blk+'個':'ブロックなし',RULE.mode===2?'HP '+HPS[RULE.hp]:'',RULE.bz!==2?'デスライン '+BZS[RULE.bz].n:'',RULE.kbm!==2?'ふっとび ×'+KBMS[RULE.kbm]:'',RULE.hd?'開始 '+HDS[RULE.hd]+'%':'',SERS[RULE.ser]>1?'連戦 '+SERS[RULE.ser]+'試合':''].filter(Boolean);
    ctx.textAlign='left';ctx.font='bold 14px system-ui';T2(sm.join('   ·   '),px+22,py+30,'#fff',3,pw-190);
    btn(px+pw-146,py+8,134,32,'ルール変更','tune','⚙',()=>{state='rules';},{fs:13,stroke:'#ffd23f'});}
   else{const GW=140,grp=(gx,label,val,minus,plus,o1,o2)=>{ctx.textAlign='left';ctx.font='bold 11px system-ui';T2(label,gx,py+15,'#8ff',3);
     btn(gx,py+19,28,24,'','chevron_left','◀',minus,{off:o1});ctx.textAlign='center';ctx.font='bold 16px system-ui';T2(val,gx+GW/2,py+38,'#ffd23f',4,GW-64);btn(gx+GW-28,py+19,28,24,'','chevron_right','▶',plus,{off:o2});};
    grp(28,'モード',tm?'タイム制':'残機制',()=>chgRule('mode',-1),()=>chgRule('mode',1),false,false);
    grp(170,'残機',(tm&&RULE.inf)?'∞ 無限':RULE.stocks+' 機',()=>chgRule('stocks',-1),()=>chgRule('stocks',1),!RULE.inf&&RULE.stocks<=1,tm?RULE.inf:RULE.stocks>=10);
    grp(312,'制限時間',tm?TIMES[RULE.time].n:'―',()=>chgRule('time',-1),()=>chgRule('time',1),!tm||RULE.time<=0,!tm||RULE.time>=TIMES.length-1);
    grp(454,'ステージ大きさ',SIZES[RULE.size].n+' ×'+SIZES[RULE.size].k,()=>chgRule('size',-1),()=>chgRule('size',1),RULE.size<=0,RULE.size>=SIZES.length-1);
    grp(596,'切り札ゲージ',FINS[RULE.fin].n,()=>chgRule('fin',-1),()=>chgRule('fin',1),RULE.fin<=0,RULE.fin>=FINS.length-1);
    grp(738,'ブロック数',RULE.blk===0?'なし':RULE.blk+' 個',()=>chgRule('blk',-1),()=>chgRule('blk',1),RULE.blk<=0,RULE.blk>=10);
    btn(px+pw-46,py+7,34,34,'','expand_more','▼',()=>{window.__ro=false;},{});}}
  btn(20,444,90,44,'戻る','arrow_back','←',()=>{state='rules';},{fs:15});
  btn(680,444,260,44,'キャラ選択へ','play_arrow','▶',goChars,{col:'rgba(190,140,20,.95)',fs:20,glow:'#ffd23f'});
  btn(20,496,150,30,'ランダムステージ','shuffle','?',()=>{if(sel===RNDI)goChars();else sel=RNDI;},{fs:12,stroke:'#ffd23f'});
  btn(866,496,74,30,'ヘルプ','help','?',()=>{openHelp();},{fs:12});
}
function draw(){
 UI.length=0;
 ctx.save();
 ctx.translate(shk.x,shk.y);
 if(kz){const e=Math.max(0,1-kz.t/kz.dur);if(e>0){const z=1+kz.z*e*e;ctx.translate(kz.x,kz.y);ctx.scale(z,z);ctx.translate(-kz.x,-kz.y);}}
 const k0=sc();ctx.translate(W/2,H/2);ctx.scale(k0,k0);ctx.translate(-cam.x,-cam.y);
 {const hw=W/2/k0+60;VX0=cam.x-hw;VX1=cam.x+hw;}
 bg();stage();
 if(state==='title'||state==='rules'||state==='ruleedit'||state==='setup'||state==='select'||state==='modes'||state==='comp'||state==='kpick'){ctx.restore();screens();drawOverlays();return;}
 drawFx(false);
 gimBack();
 drawItems();
 for(const p of players)if(p.rp)drawRsPlat(p);
 for(const p of players){
  if(p.ko>0||p.out||(finals.length&&finals.some(f=>f.hide&&f.own===p)))continue;
  if(p.rs)drawRsAura(p);
  if(p.inv>0&&!p.rs&&Math.floor(p.inv*12)%2)ctx.globalAlpha=.4;
  ctx.save();if(p.rot){ctx.translate(p.x,p.y+p.h/2);ctx.rotate(p.rot);ctx.translate(-p.x,-p.y-p.h/2);}
  const bl=p.dmg>100?Math.min(1,(p.dmg-100)/100):0;
  if(teamOn&&!tut){ctx.save();ctx.globalAlpha*=.75;ctx.fillStyle=TEAMS[p.team].c;ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.beginPath();ctx.ellipse(p.x,p.y+p.h+1,24,6,0,0,6.28);ctx.fill();ctx.stroke();ctx.restore();}
  if(bl>0)burnPre(p,bl);
  drawChar(p);
  if(bl>0)burnPost(p,bl);
  if(p.sp==='uq'&&p.ch.id===3)drawCart(p.x,p.y+p.h);
  ctx.restore();
  if(p.atk>=0&&!p.sp){const s=p.smash?.25:.08,e=p.smash?.36:.18;
   if(p.atk>=s&&p.atk<=e){const a0=-1.3,a1=1.1,r=p.smash?76:46;ctx.strokeStyle=p.smash?'rgba(255,210,63,.9)':'rgba(255,255,255,.85)';ctx.lineWidth=p.smash?11:6;ctx.beginPath();ctx.arc(p.x+p.face*6,p.y+26,r,mir(a0,p.face),mir(a1,p.face),p.face<0);ctx.stroke();}}
  if(p.frz>0){ctx.fillStyle='rgba(170,235,255,.5)';ctx.fillRect(p.x-24,p.y-8,48,58);ctx.strokeStyle='#eafcff';ctx.lineWidth=3;ctx.strokeRect(p.x-24,p.y-8,48,58);ctx.fillRect(p.x-18,p.y-3,7,22);}
  if(p.cling&&p.grip<1){ctx.fillStyle='#000';ctx.fillRect(p.x-18,p.y+p.h+6,36,5);ctx.fillStyle='#ffd23f';ctx.fillRect(p.x-17,p.y+p.h+7,34*Math.max(0,p.grip),3);}
  if(p.meter>=100){const b=Math.sin(performance.now()/120)*3;ctx.fillStyle='#ffd23f';ctx.strokeStyle='#000';ctx.lineWidth=3;ctx.font='bold 17px system-ui';ctx.textAlign='center';ctx.strokeText('★',p.x+22,p.y-6+b);ctx.fillText('★',p.x+22,p.y-6+b);}
  if(p.shOn){ctx.strokeStyle='rgba(60,200,220,.9)';ctx.fillStyle='rgba(120,255,255,.3)';
   ctx.beginPath();ctx.arc(p.x,p.y+p.h/2,20+p.sh*22,0,6.28);ctx.fill();ctx.stroke();}
  ctx.globalAlpha=1;
  const ny=nameTag(p,p.y+p.h-modelTop(p));ctx.lineWidth=3;ctx.strokeStyle='#000';
  if(p.sp==='dive'&&p.dvOn){const f=p.dvf||0;ctx.fillStyle='rgba(0,0,0,.6)';ctx.fillRect(p.x-23,ny-26,46,7);ctx.fillStyle=f>.66?'#fff':f>.33?'#ff9d2e':p.col;ctx.fillRect(p.x-21,ny-24,42*f,3);}
  if(p.mnt>0){ctx.globalAlpha=Math.min(1,p.mnt*3);ctx.font='italic 900 15px system-ui';ctx.lineWidth=4;ctx.strokeText(p.mn,p.x,ny-6-(1-p.mnt/.9)*10);ctx.fillStyle='#fff';ctx.fillText(p.mn,p.x,ny-6-(1-p.mnt/.9)*10);ctx.globalAlpha=1;}
 }
 drawLavas();drawFinals();
 gimFront();
 for(const q of shots){ctx.save();ctx.translate(q.x,q.y);
  if(UQS[q.k])drawUq(q);
  else if(q.k==='bolt'){ctx.rotate(Math.atan2(q.vy,q.vx));const g=ctx.createLinearGradient(-24,0,8,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,q.col);ctx.fillStyle=g;ctx.beginPath();ctx.ellipse(-8,0,18,5,0,0,6.28);ctx.fill();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(4,0,4,0,6.28);ctx.fill();}
  else if(q.k==='boom'){ctx.rotate(q.rot||0);ctx.fillStyle=q.col;ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,rad=i%2?7:21;ctx.lineTo(Math.cos(a)*rad,Math.sin(a)*rad);}ctx.closePath();ctx.fill();ctx.stroke();}
  else if(q.k==='mine'){ctx.globalAlpha=Math.min(1,q.t*2);ctx.fillStyle='#2b3350';ctx.beginPath();ctx.arc(0,2,9,Math.PI,0);ctx.fill();ctx.fillStyle=q.arm>0?'#888':(Math.floor(performance.now()/160)%2?'#ff5a5f':'#ffd23f');ctx.beginPath();ctx.arc(0,-3,3.5,0,6.28);ctx.fill();ctx.strokeStyle=q.col;ctx.lineWidth=2;ctx.beginPath();ctx.arc(0,2,9,Math.PI,0);ctx.stroke();}
  else{const g=ctx.createRadialGradient(0,0,2,0,0,17);g.addColorStop(0,'#fff');g.addColorStop(.5,q.col);g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,17,0,6.28);ctx.fill();}
  ctx.restore();}
 for(const q of quakes){const r=q.t;ctx.save();ctx.globalAlpha=Math.max(0,1-r);ctx.strokeStyle='#ffd23f';ctx.lineWidth=7*(1-r);ctx.beginPath();ctx.ellipse(q.x,q.y,10+r*120*(q.s||1),5+r*14*(q.s||1),0,0,6.28);ctx.stroke();ctx.restore();}
 drawFx(true);
 for(const q of parts){ctx.globalAlpha=Math.max(0,Math.min(1,q.t/(q.l||.4)*2));ctx.fillStyle=q.col;const z=q.s||3;ctx.fillRect(q.x-z,q.y-z,z*2,z*2)}
 ctx.globalAlpha=1;
 
 ctx.globalAlpha=1;ctx.restore();
 if(flash>0){ctx.fillStyle='rgba(255,255,255,'+(flash/.3*.45)+')';ctx.fillRect(0,0,W,H);}
 drawHud();drawKO();
 if(mm>.02&&!cut)minimap();
 ctx.textAlign='center';ctx.font='11px system-ui';ctx.fillStyle='rgba(20,30,60,.85)';
 
 drawCut();
 if(state==='over'){if(overT<OVS)gameSet();if(overT>=OVS-.1&&overT<OVR+.6)winScene();resultScreen();if(overT<OVR)UI.push({x:0,y:0,w:W,h:H,fn:()=>{overT=Math.max(overT,OVR);}});}
 if(false){
  ctx.fillStyle=winner?winner.col:'#fff';ctx.font='italic 900 56px system-ui';ctx.globalAlpha=Math.min(1,Math.max(0,overT-.9)*2);ctx.fillText(winner?'P'+(winner.i+1)+' '+winner.name+' WIN!':'DRAW',W/2,H/2+110,W-30);
  ctx.fillStyle='#fff';ctx.font='20px system-ui';ctx.fillText('タップ / Enter でステージ選択へ',W/2,H/2+150);ctx.globalAlpha=1;gameSet();if(RULE.mode===1&&overT>.9)drawScoreboard();
  if(winner&&overT>.9){const u=Math.min(W/960,H/540);showChar(winner.ch.id,W/2,H/2-126*u,1.9*u,1,Math.sin(performance.now()/600)*.8);}
  if(overT>1.2){UI.push({x:0,y:0,w:W,h:H,fn:()=>{state='select';}});const by=Math.min(H/2+165,H-56);
   btn(W/2-205,by,195,46,'ステージ選択','play_arrow','▶',()=>{state='select';},{col:'rgba(190,140,20,.92)',fs:17});
   btn(W/2+10,by,195,46,'タイトル','home','H',()=>{state='title';},{fs:17});}}
 drawOverlays();
}
