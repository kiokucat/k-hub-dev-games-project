/* ===== 固定タイムステップ(60Hz) + 描画補間: 画面のHzに関係なく同じ動き ===== */
const STEP=1/60;let acc=0,last=null,shk={x:0,y:0};
function movers(){const a=players.concat(shots,parts,plats,[cam]);for(const f of finals)for(const k of f.list)if(k&&k.i===undefined)a.push(k);return a;}
function step(rd){
 FINL=(finals.length>0||!!cut)?1:0;
 trT=Math.max(0,trT-rd*2.3);
 if(keyCfg){for(const k in pressed)delete pressed[k];return;}
 if(helpOpen||paused){overlayStep();for(const k in pressed)delete pressed[k];return;}
 if(pressed.F1||(pressed.KeyH&&(state==='title'||state==='rules'||state==='ruleedit'||state==='setup'||state==='select'||state==='modes'||state==='comp'))){openHelp();for(const k in pressed)delete pressed[k];return;}
 const dt=rd*(slow>0&&!cut&&(endPend||state==='over')?.3:1);if(!cut){slow=Math.max(0,slow-rd);flash=Math.max(0,flash-rd);}
 for(const k of kos)k.t+=rd/k.d;kos=kos.filter(k=>k.t<1);hstop=Math.max(0,hstop-rd);if(kz)kz.t+=rd;padPoll();
 for(const id in charModel){const m=charModel[id];if(m.mixer)m.mixer.update(rd);}
 let frozen=false;
 if(state==='title'){titleInput();}
 else if(state==='ruleedit'&&itemMenu){imInput();}
 else if(state==='ruleedit'){rulesInput();}
 else if(state==='rules'){ruleListInput();}else if(state==='modes'){modesInput();}else if(state==='comp'){compInput();}else if(state==='kpick'){kpInput();}
 else if(state==='setup'){setupInput();}
 else if(state==='select'&&itemMenu){imInput();}
 else if(state==='select'){
  if(pressed.ArrowLeft||pressed.KeyA)sel=(sel+STAGES.length-1)%STAGES.length;
  if(pressed.ArrowRight||pressed.KeyD)sel=(sel+1)%STAGES.length;
  if(pressed.ArrowUp||pressed.KeyW)sel=(sel+STAGES.length-6)%STAGES.length;
  if(pressed.ArrowDown||pressed.KeyS)sel=(sel+6)%STAGES.length;
  plats=scaleStage(sel,curK());setBZ();
  if(pressed.KeyZ)chgRule('stocks',-1);if(pressed.KeyX)chgRule('stocks',1);if(pressed.KeyC)chgRule('size',-1);if(pressed.KeyV)chgRule('size',1);if(pressed.KeyB)chgRule('fin',-1);if(pressed.KeyN)chgRule('fin',1);if(pressed.KeyQ)chgRule('mode',-1);if(pressed.KeyE)chgRule('mode',1);if(pressed.KeyR)chgRule('time',-1);if(pressed.KeyT)chgRule('time',1);if(pressed.KeyI)itemMenu=true;if(pressed.KeyL)chgRule('lite',0);if(pressed.KeyF)chgRule('blk',-1);if(pressed.KeyG)chgRule('blk',1);
  if(pressed.Enter)goChars();
  if(pressed.Escape)state='rules';
 }else if(state==='play'){
  if(pressed.Escape&&!cut){paused=true;tcRelease();}
  if(cntd){cntd.t+=rd;const fl=Math.floor(cntd.t);if(fl!==cntd.last){cntd.last=fl;if(cntd.t<CNT_NUM)sfx('count',.7,1,'hit1');else sfx('go',.9,1,'kill');}if(cntd.t>=CNT_LEN)cntd=null;}
  if(cntd&&cntd.t<CNT_NUM){}
  else if(cut){frozen=true;cut.t+=rd;if(cut.t>=1){const p=cut.own;cut=null;startFinal(p);}}
  else{
   if(window.SMASH_ONLINE&&window.SMASH_ONLINE.role==='guest'){
    if(window.smashOnlineGuestStep)window.smashOnlineGuestStep(rd);
   }else{
   gt+=dt;for(const q of plats)if(q.mx){const nx=q.bx+Math.sin(gt*q.sp+q.ph)*q.mx;q.vx=(nx-q.x)/Math.max(dt,1e-4);q.x=nx;}
   if(window.smashOnlinePrepareHostInput)window.smashOnlinePrepareHostInput();
   for(const p of players){upd(p,dt);if(cut)break;}
   if(!cut){updShots(dt);updFinals(dt);updLavas(dt);updBlocks(dt);updItems(dt);gimUpd(dt);}
   const alive=players.filter(q=>!q.out),aT=new Set(alive.map(tmOf));
   if(RULE.mode===1&&!tut)tl=Math.max(0,tl-rd);
   if(prac)pracStep();else if(!endPend&&aT.size<=1)endPend={t:0};
   if(endPend){endPend.t+=rd;slow=Math.max(slow,.1);if(endPend.t>=2.1)finish('');}
   else if(RULE.mode===1&&!tut&&tl<=0)finish('time');
   }
  }
  if(tut&&!cut)tutStep(rd);
  tcmd={};
 }else if(state==='over'){overT+=rd;if(pressed.Enter){if(overT<OVR)overT=OVR;else if(overT>OVR+.4){if(window.SMASH_ONLINE){/* online result stays visible until a player leaves */}else if(CP.on)compAfter();else if(serActive()&&!serDone())nextMatch();else state='select';}}if(pressed.KeyR&&overT>OVR+.8&&!CP.on&&!window.SMASH_ONLINE){if(serActive()&&!serDone())nextMatch();else startGame();}if(pressed.Escape){if(window.SMASH_ONLINE){/* leave via the ONLINE bar */}else if(CP.on)compAfter();else state='title';}}
 if(window.SMASH_ONLINE?.role==='host'&&window.smashOnlineHostStep)window.smashOnlineHostStep();
 if(!frozen){
  for(const p of players){p.lht=Math.max(0,(p.lht||0)-dt);burnEmit(p,dt);p.hs=Math.max(0,p.hs-dt);p.mnt=Math.max(0,(p.mnt||0)-dt);
   const tg=p.face*((p.atk>=0&&!p.sp&&p.stun<=0)?1.3:.95);p.yaw=p.yaw===undefined?tg:p.yaw+(tg-p.yaw)*Math.min(1,18*dt);
   const hk=p.hs/.45;p.jx=(Math.random()-.5)*2*p.hamp*hk;p.jy=(Math.random()-.5)*2*p.hamp*hk;
   p.pst=Math.max(0,p.pst-dt);const pk=p.pst/.55;p.sx=(Math.random()-.5)*2*p.pamp*pk;p.sy=(Math.random()-.5)*2*p.pamp*pk*.8;p.sr=(Math.random()-.5)*.06*pk;}
  camUpdate(dt);
  for(const q of parts){q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.g)q.vy+=q.g*dt;q.t-=dt}parts=parts.filter(q=>q.t>0);
  for(const q of fx)q.t+=dt;fx=fx.filter(q=>q.t<q.d);
  shake=Math.max(0,shake-dt);
 }
 shk.x=shake>0&&!frozen?(Math.random()-.5)*shake*30:0;shk.y=shake>0&&!frozen?(Math.random()-.5)*shake*30:0;
 for(const k in pressed)delete pressed[k];
}
function render(a){
 const moved=[];
 for(const o of movers()){if(o.px===undefined)continue;const x=o.x,y=o.y,z=o.z;
  if(Math.abs(x-o.px)>120||Math.abs(y-o.py)>120)continue;
  moved.push(o,x,y,z);o.x=o.px+(x-o.px)*a;o.y=o.py+(y-o.py)*a;if(o===cam)o.z=o.pz+(z-o.pz)*a;}
 draw();
 for(let i=0;i<moved.length;i+=4){const o=moved[i];o.x=moved[i+1];o.y=moved[i+2];if(o===cam)o.z=moved[i+3];}
}
let lastT=0,fEma=16.7,fCnt=0;
function setLite(){const n=Math.max(RULE.lite,LITE_A);if(n!==LITE){LITE=n;applyPerf();}}
function autoLite(){let w=LITE_A;if(fEma>36)w=2;else if(fEma>22)w=Math.max(w,1);if(w!==LITE_A){LITE_A=w;fEma=16.7;setLite();}}
function loop(t){
 if(lastT){fEma=fEma*.94+Math.min(100,t-lastT)*.06;if(state==='play'&&!paused&&++fCnt>=90){fCnt=0;autoLite();}}lastT=t;
 if(last===null)last=t;acc+=Math.min(.1,Math.max(0,(t-last)/1000));last=t;
 let n=0;
 while(acc>=STEP-1e-4&&n<(LITE>=1?3:6)){for(const o of movers()){o.px=o.x;o.py=o.y;}cam.pz=cam.z;step(STEP);acc-=STEP;n++;}
 if(n>=(LITE>=1?3:6))acc=0;
 const wantTc=touchMode&&!tcHide&&state==='play'&&!paused&&!helpOpen;
 {const wantTm=touchMode&&state==='play'&&!paused&&!helpOpen&&!keyCfg;if(wantTm!==tmOn){tmOn=wantTm;tmEl.classList.toggle('on',wantTm);}tgEl.classList.toggle('lk',tcHide);}
 if(wantTc!==tcOn){tcOn=wantTc;tcEl.classList.toggle('on',wantTc);if(!wantTc)tcRelease();}
 if(wantTc){const hb=Math.round(92*hudU()*hudR()+8)+'px';if(hb!==lastHb){lastHb=hb;tcEl.style.setProperty('--hb',hb);}
  const fb=tcEl.querySelector('[data-k="fin"]');if(fb){const rdy=!!(players[0]&&players[0].meter>=100&&mFin()>0),lkd=finals.length>0||!!cut;fb.classList.toggle('rdy',rdy&&!lkd);fb.classList.toggle('lk',rdy&&lkd);}}
 render(Math.max(0,Math.min(1,acc/STEP)));requestAnimationFrame(loop);
}
/* ===== ブロックの地形と背景 ===== */
const BS=32,TILES={};
const MAT={grass:['#8a5a36','#74492b','#9c6a43','#63c04a'],dirt:['#80522f','#6a4226','#93623b'],stone:['#8b8f99','#747884','#a2a6af'],
 brick:['#8d8a80','#777469','#a29f94'],moss:['#7f8a72','#667359','#96a186','#5fae4a'],sand:['#e8cf8e','#d6b973','#f4e0a8'],sandstone:['#d2a964','#bb9150','#e2bd7c'],
 snow:['#a9d6f0','#92c2e2','#c4e8fa','#f6fcff'],ice:['#9fd8f4','#85c4e6','#c9efff'],basalt:['#43343a','#32262b','#58454b'],magma:['#4a2a24','#e8601c','#ffae35'],
 metal:['#7d8499','#666c80','#99a1b6'],dusk:['#3b3160','#2c2449','#5a4a90','#9a7aff'],cloud:['#eef6ff','#d6e8fa','#ffffff'],plank:['#b98a52','#a07440','#cb9d63']};
function tile(k){let c=TILES[k];if(c)return c;c=TILES[k]=document.createElement('canvas');c.width=c.height=BS;const g=c.getContext('2d'),m=MAT[k];
 let seed=7;for(const ch of k)seed=(seed*31+ch.charCodeAt(0))%2147483647;const rnd=()=>(seed=seed*48271%2147483647)/2147483647;
 g.fillStyle=m[0];g.fillRect(0,0,BS,BS);
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){const r=rnd();if(r<.3){g.fillStyle=m[r<.16?1:2];g.fillRect(i*4,j*4,4,4);}}
 if(k==='brick'||k==='sandstone'||k==='moss'){g.fillStyle='rgba(0,0,0,.25)';g.fillRect(0,15,BS,2);g.fillRect(10,0,2,15);g.fillRect(23,17,2,15);}
 if(k==='plank'){g.fillStyle='rgba(60,30,10,.4)';for(let y=7;y<BS;y+=8)g.fillRect(0,y,BS,1.5);g.fillRect(9,0,1.5,8);g.fillRect(22,16,1.5,8);}
 if(k==='metal'){g.fillStyle='#4a5066';for(const[a,b]of[[3,3],[26,3],[3,26],[26,26]])g.fillRect(a,b,3,3);}
 if(m[3]){g.fillStyle=m[3];g.fillRect(0,0,BS,8);for(let i=0;i<8;i++)if(rnd()<.6)g.fillRect(i*4,8,4,rnd()<.4?8:4);}
 g.fillStyle='rgba(255,255,255,.22)';g.fillRect(0,0,BS,2);g.fillRect(0,0,2,BS);g.fillStyle='rgba(0,0,0,.24)';g.fillRect(0,BS-2,BS,2);g.fillRect(BS-2,0,2,BS);
 return c;}
const STYLE=[['moss','brick','stone','plank'],['grass','dirt','stone','plank'],['brick','brick','stone','plank'],['dusk','dusk','basalt','metal'],['grass','dirt','stone','plank'],
 ['sand','sandstone','sandstone','sandstone'],['cloud','cloud','cloud','cloud'],['grass','dirt','stone','plank'],['snow','ice','stone','ice'],['basalt','basalt','magma','stone'],
 ['grass','dirt','stone','plank'],['metal','metal','metal','metal'],['sand','sand','sandstone','plank'],['brick','stone','stone','brick'],['plank','plank','plank','plank'],
 ['brick','stone','stone','plank'],['dusk','metal','metal','metal'],['cloud','cloud','cloud','cloud'],
 ['moss','brick','stone','plank'],['snow','ice','stone','ice'],['metal','metal','metal','metal'],['brick','stone','stone','brick'],['dusk','dusk','basalt','metal'],['moss','brick','stone','plank'],['basalt','basalt','magma','stone'],['cloud','cloud','cloud','cloud'],['grass','dirt','stone','plank'],['plank','plank','plank','plank']];
for(const q of GEN_STY)STYLE.push(q);
/* ===== ギミック専用ステージ(56面追加→合計126面=7ページ) + 全ステージにギミック割り当て ===== */
(function(){
 const HM=[['wind'],['bmp'],['lowg'],['vtx'],['prt'],['crm'],['wind','bnc'],['conv'],['ice'],['lav'],['bnc'],['lowg','met'],['hel'],['can'],['gys'],['thn'],['thn','crm'],['bmp','hel'],['lowg','gys'],['wind','ice'],['conv','gys'],['can','thn'],['met'],['crm','gys'],['lav','crm'],['spn'],['vtx','lowg'],['bnc','spn']];
 HM.forEach((g,i)=>{STAGES[i].gims=g;});
 const used=new Set(HM.map(g=>g.slice().sort().join()));
 const pairs=[];
 for(let a=0;a<GIDS.length;a++)for(let b=a+1;b<GIDS.length;b++){const k=[GIDS[a],GIDS[b]];if(k.includes('lav')&&k.includes('gys'))continue;if(used.has(k.slice().sort().join()))continue;pairs.push(k);}
 let sd=777;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
 for(let i=pairs.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[pairs[i],pairs[j]]=[pairs[j],pairs[i]];}
 let pi=0;
 for(let i=28;i<STAGES.length;i++)STAGES[i].gims=pairs[pi++];
 const GTH={ice:2,lav:4,gys:9,wind:6,lowg:5,met:5,conv:7,crm:3,bnc:8,bmp:0,hel:1,prt:13,can:10,spn:7,vtx:11,thn:11},names=new Set(STAGES.map(s=>s.name));
 for(let i=0;i<56;i++){
  const g=pairs[pi++],ti=GTH[g[i%2]],t=GEN_T[ti];
  const mw=Math.round((260+R()*400)/10)*10,main={x:Math.round(480-mw/2),y:R()<.5?410:420,w:mw};
  const rows=[340,270,200,130],soft=[],sym=R()<.6;
  rows.forEach((y,ri)=>{if(ri>1&&R()<.3)return;const w=Math.round((100+R()*90)/10)*10,x=Math.round(40+R()*(880-w-80));
   const mv=R()<.18&&!g.includes('crm');
   const mk=(x0,ph)=>mv?{bx:x0,y,w,mx:Math.round(90+R()*140),sp:+(0.8+R()*.7).toFixed(2),ph}:{x:x0,y,w};
   if(sym&&x+w/2!==480){soft.push(mk(x,0));soft.push(mk(Math.round(960-x-w),3.14));}else soft.push(mk(x,R()*6));});
  let nm=t[0]+'の'+GIMS[g[i%2]].s;for(let k=2;names.has(nm);k++)nm=t[0]+'の'+GIMS[g[i%2]].s+k;names.add(nm);
  const st=S(nm,t[1],main,soft);st.gims=g;STAGES.push(st);STYLE.push(t[2]);
 }
})();
/* ===== ランダムステージ(試合開始のたびに足場・見た目・ギミックを自動生成) ===== */
STAGES.push(S('ランダムステージ',GEN_T[0][1],{x:250,y:410,w:460},[]));STYLE.push(GEN_T[0][2]);
const RNDI=STAGES.length-1;let rndSeq=0;
function genRandomStage(){
 const R=Math.random,t=GEN_T[Math.floor(R()*GEN_T.length)];
 const ng=R()<.2?0:R()<.6?1:2,gl=[],pool=GIDS.slice();
 while(gl.length<ng&&pool.length){const g=pool.splice(Math.floor(R()*pool.length),1)[0];
  if((g==='lav'&&gl.includes('gys'))||(g==='gys'&&gl.includes('lav')))continue;gl.push(g);}
 const mw=Math.round((240+R()*420)/10)*10,main={x:Math.round(480-mw/2),y:R()<.5?410:420,w:mw};
 const rows=[340,270,200,130],soft=[],sym=R()<.6;
 rows.forEach((y,ri)=>{if(ri>1&&R()<.3)return;const w=Math.round((100+R()*90)/10)*10,x=Math.round(40+R()*(880-w-80));
  const mv=R()<.22&&!gl.includes('crm');
  const mkp=(x0,ph)=>mv?{bx:x0,y,w,mx:Math.round(90+R()*140),sp:+(0.8+R()*.7).toFixed(2),ph}:{x:x0,y,w};
  if(sym&&x+w/2!==480){soft.push(mkp(x,0));soft.push(mkp(Math.round(960-x-w),3.14));}else soft.push(mkp(x,R()*6));});
 const ns=S('ランダムステージ',t[1],main,soft);
 Object.assign(STAGES[RNDI],{th:ns.th,plats:ns.plats,gims:gl,rnd:++rndSeq});STYLE[RNDI]=t[2];
}
genRandomStage();
function tiles(q,rows){ctx.save();ctx.beginPath();ctx.rect(q.x,q.y,q.w,q.h);ctx.clip();
 const xs=q.x+Math.max(0,Math.floor((VX0-q.x)/BS))*BS,xe=Math.min(q.x+q.w,VX1);
 for(let r=0,y=q.y;y<q.y+q.h;r++,y+=BS)for(let x=xs;x<xe;x+=BS)ctx.drawImage(tile(rows[Math.min(r,rows.length-1)]),x,y,BS+.5,BS+.5);ctx.restore();
 ctx.strokeStyle='rgba(20,12,24,.55)';ctx.lineWidth=2;ctx.strokeRect(q.x,q.y,q.w,q.h);}
function stage(){
 if(STAGES[sel].plain){const m=plats[0],x0=Math.max(m.x,VX0-100),x1=Math.min(m.x+m.w,VX1+100);
  const g=ctx.createLinearGradient(0,m.y,0,m.y+260);g.addColorStop(0,'#ffffff');g.addColorStop(1,'#eef0f4');ctx.fillStyle=g;ctx.fillRect(x0,m.y,x1-x0,3000);
  ctx.fillStyle='#b9bec9';ctx.fillRect(x0,m.y,x1-x0,3);
  ctx.strokeStyle='rgba(60,70,100,.09)';ctx.lineWidth=1;ctx.beginPath();for(let x=Math.floor(x0/120)*120;x<=x1;x+=120){ctx.moveTo(x,m.y+3);ctx.lineTo(x+(x-cam.x)*.5,m.y+420);}for(const d of[24,60,112,190,300]){ctx.moveTo(x0,m.y+d);ctx.lineTo(x1,m.y+d);}ctx.stroke();}
 else{
 const st=STYLE[sel]||STYLE[1],m=plats[0];tiles(m,[st[0],st[1],st[2]]);
 for(const q of plats.slice(1)){tiles(q,[st[3]]);ctx.fillStyle='rgba(255,255,255,.55)';ctx.fillRect(q.x,q.y,q.w,2.5);}
 }
 if(state==='play'||state==='over')for(const b of blocks){ctx.save();ctx.globalAlpha=b.t<1.5&&Math.floor(b.t*10)%2?.45:1;tiles(b,['plank','plank']);
  ctx.strokeStyle=b.col;ctx.lineWidth=3;ctx.strokeRect(b.x+3,b.y+3,b.w-6,b.h-6);
  if(b.hp<3){ctx.strokeStyle='#241408';ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(b.x+8,b.y+6);ctx.lineTo(b.x+22,b.y+19);ctx.lineTo(b.x+16,b.y+34);
   if(b.hp<2){ctx.moveTo(b.x+22,b.y+19);ctx.lineTo(b.x+36,b.y+14);ctx.moveTo(b.x+19,b.y+25);ctx.lineTo(b.x+33,b.y+33);}ctx.stroke();}
  ctx.restore();}
}
let VX0=-1e9,VX1=1e9,bgC=null,bgKey='',bgX0=0,bgY0=0;
const hash=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
function bg(){
 if(STAGES[sel].plain){ctx.fillStyle='#fff';ctx.fillRect(-6000,-2600,14000,6400);ctx.strokeStyle='rgba(0,0,0,.07)';ctx.lineWidth=1;ctx.beginPath();const gx0=Math.floor(Math.max(VX0,BZ.x0-400)/120)*120,gx1=Math.min(VX1,BZ.x1+400);for(let x=gx0;x<=gx1;x+=120){ctx.moveTo(x,cam.y-1400);ctx.lineTo(x,cam.y+1400);}for(let y=Math.floor((cam.y-1400)/120)*120;y<=cam.y+1400;y+=120){ctx.moveTo(gx0,y);ctx.lineTo(gx1,y);}ctx.stroke();return;}
 const T=STAGES[sel].th,g=ctx.createLinearGradient(0,0,0,WH);g.addColorStop(0,T.a);g.addColorStop(.6,T.b);g.addColorStop(1,T.c);
 ctx.fillStyle=g;ctx.fillRect(-6000,-2600,14000,6400);
 if(T.night){ctx.fillStyle='#fff';for(const s of STARS)ctx.fillRect(s[0],s[1],s[2]+1,s[2]+1);}
 const sc0=T.night?'#dfe6ff':'#fff2a8';ctx.fillStyle='rgba(255,255,220,.18)';ctx.fillRect(786,28,84,84);ctx.fillStyle=sc0;ctx.fillRect(802,44,52,52);
 if(T.night){ctx.fillStyle='#b9c3e8';ctx.fillRect(812,54,12,12);ctx.fillRect(834,74,10,10);}
 const dr=performance.now()/1000*9;ctx.fillStyle=T.night?'rgba(180,190,255,.16)':'rgba(255,255,255,.82)';
 for(let i=0;i<9;i++){const x=((i*443+dr*(1+i%3*.3))%3400)-1100,y=-150+(i*97)%330,w=70+(i*37)%70;
  ctx.fillRect(x,y,w,20);ctx.fillRect(x+16,y-16,w*.5,16);ctx.fillRect(x+w*.55,y+20,w*.35,10);}
 {const key=sel+'|'+(STAGES[sel].rnd||0)+'|'+BZ.x0+'|'+BZ.x1;
  if(bgKey!==key||!bgC){bgKey=key;
   const LX0=Math.min(-1600,BZ.x0-700)-140,LX1=Math.max(2600,BZ.x1+700)+140;
   if(!bgC)bgC=document.createElement('canvas');bgC.width=Math.ceil(LX1-LX0);bgC.height=340;bgX0=LX0;bgY0=100;
   const g=bgC.getContext('2d');g.setTransform(1,0,0,1,-LX0,-bgY0);
   const layer=(col,base,amp,cw,seed,trees)=>{for(let x=-1600-cw*Math.ceil(Math.max(0,-1600-(BZ.x0-700))/cw),i=0;x<Math.max(2600,BZ.x1+700);x+=cw,i++){const h=Math.round((hash(Math.floor(i/3)+seed)*amp+hash(i+seed*3)*amp*.3)/20)*20;
   g.fillStyle=col;g.fillRect(x,base-h,cw+1,h+60);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x,base-h,cw+1,6);
   if(trees&&hash(i*7+seed)<.18){g.fillStyle=col;g.fillRect(x+14,base-h-34,12,34);g.fillRect(x,base-h-58,40,28);g.fillRect(x+8,base-h-74,24,16);}}};
   g.save();g.globalAlpha=.55;layer(T.mtn,340,150,60,3,false);g.restore();layer(T.mtn,362,80,40,11,!T.night);}
  const sx=Math.max(0,Math.floor(VX0-bgX0)),ex=Math.min(bgC.width,Math.ceil(VX1-bgX0));
  if(ex>sx){ctx.imageSmoothingEnabled=false;ctx.drawImage(bgC,sx,0,ex-sx,bgC.height,bgX0+sx,bgY0,ex-sx,bgC.height);ctx.imageSmoothingEnabled=true;}}
 ctx.fillStyle=T.water;ctx.fillRect(-6000,380,14000,1800);
 ctx.fillStyle='rgba(255,255,255,.3)';const wv=performance.now()/1000*14;
 const ww=BZ.x1-BZ.x0,nw=Math.round(26*ww/2400);for(let i=0;i<nw;i++){const x=((i*173+wv)%ww)+BZ.x0;if(x<VX0-60||x>VX1)continue;ctx.fillRect(x,396+(i%5)*26,48,4);}
}
function minimap(){
 const x=12,y=50,w=210,X0=BZ.x0-60,Y0=BZ.y0-60,X1=BZ.x1+60,Y1=BZ.y1+60,s=w/(X1-X0),h=(Y1-Y0)*s;
 const px=v=>x+(v-X0)*s,py=v=>y+(v-Y0)*s;
 ctx.save();ctx.globalAlpha=Math.min(1,mm);
 ctx.fillStyle='rgba(10,15,40,.6)';ctx.fillRect(x,y,w,h);
 ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=2;ctx.strokeRect(x,y,w,h);
 ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
 ctx.strokeStyle='rgba(255,90,90,.8)';ctx.lineWidth=1;ctx.setLineDash([4,3]);ctx.strokeRect(px(BZ.x0),py(BZ.y0),(BZ.x1-BZ.x0)*s,(BZ.y1-BZ.y0)*s);ctx.setLineDash([]);
 floors().forEach((q,j)=>{ctx.fillStyle=j?'#ff9d2e':'#c9b98f';ctx.fillRect(px(q.x),py(q.y),q.w*s,Math.max(2,q.h*s));});
 const hw=W/2/sc(),hh=H/2/sc();ctx.strokeStyle='rgba(255,255,255,.9)';ctx.strokeRect(px(cam.x-hw),py(cam.y-hh),2*hw*s,2*hh*s);
 for(const p of players){if(p.out||p.ko>0)continue;ctx.beginPath();ctx.arc(px(p.x),py(p.y+p.h/2),4,0,6.28);ctx.fillStyle=p.col;ctx.fill();ctx.strokeStyle='#000';ctx.lineWidth=1;ctx.stroke();}
 ctx.fillStyle='#fff';ctx.font='bold 10px system-ui';ctx.textAlign='left';ctx.fillText('MAP',x+5,y+12);
 ctx.restore();
}
function screens(){
 const u=Math.min(W/960,H/540);
 ctx.fillStyle=state==='title'?'rgba(10,15,40,.3)':'rgba(10,15,40,.5)';ctx.fillRect(0,0,W,H);
 ctx.save();ctx.translate(W/2-480*u,H/2-270*u);ctx.scale(u,u);VT={ox:W/2-480*u,oy:H/2-270*u,u};screens0();VT={ox:0,oy:0,u:1};ctx.restore();
}
function drawIc(n,fb,x,y,sz){ctx.textAlign='center';ctx.textBaseline='middle';
 if(msOK){ctx.font=sz+'px "Material Symbols Outlined"';ctx.fillText(n,x,y);}
 else{ctx.font='bold '+Math.round(sz*.8)+'px system-ui';ctx.fillText(fb,x,y);}}
function btn(x,y,w,h,label,icn,fb,fn,o){o=o||{};const on=!o.off;
 const rx=VT.ox+x*VT.u,ry=VT.oy+y*VT.u,hv=on&&PT.x>=rx&&PT.x<=rx+w*VT.u&&PT.y>=ry&&PT.y<=ry+h*VT.u;
 ctx.save();ctx.globalAlpha=on?1:.4;
 if(o.glow&&on){ctx.shadowColor=o.glow;ctx.shadowBlur=14+4*Math.sin(performance.now()/260);}
 ctx.fillStyle=o.col||'rgba(34,46,100,.92)';ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(10,h/2.2));ctx.fill();
 ctx.shadowBlur=0;
 const gl=ctx.createLinearGradient(0,y,0,y+h);gl.addColorStop(0,'rgba(255,255,255,'+(hv?.34:.22)+')');gl.addColorStop(.55,'rgba(255,255,255,0)');gl.addColorStop(1,'rgba(0,0,0,.18)');
 ctx.fillStyle=gl;ctx.fill();
 ctx.lineWidth=hv?3:2;ctx.strokeStyle=o.stroke||'#fff';ctx.stroke();
 ctx.fillStyle='#fff';ctx.textBaseline='middle';
 const fs=o.fs||15,isz=Math.min(h-10,22);
 if(label){ctx.font='bold '+fs+'px system-ui';const tw=ctx.measureText(label).width,tot=(icn?isz+6:0)+tw,sx=x+w/2-tot/2;
  if(icn)drawIc(icn,fb,sx+isz/2,y+h/2+1,isz);
  ctx.textAlign='left';ctx.font='bold '+fs+'px system-ui';ctx.fillText(label,sx+(icn?isz+6:0),y+h/2+1);}
 else if(icn)drawIc(icn,fb,x+w/2,y+h/2+1,isz);
 ctx.restore();
 if(on)UI.push({x:rx,y:ry,w:w*VT.u,h:h*VT.u,fn});
}
function vr(x,y,w,h,fn){UI.push({x:VT.ox+x*VT.u,y:VT.oy+y*VT.u,w:w*VT.u,h:h*VT.u,fn});}
function vrc(x,y,w,h,c0,c1,fn){const t=Math.max(y,c0),bt=Math.min(y+h,c1);if(bt<=t)return;vr(x,t,w,bt-t,fn);}
function btnC(c0,c1,x,y,w,h,label,icn,fb,fn,o){const n=UI.length;btn(x,y,w,h,label,icn,fb,fn,o);if(UI.length>n){const b=UI[n],t=VT.oy+c0*VT.u,bt=VT.oy+c1*VT.u,y0=Math.max(b.y,t),y1=Math.min(b.y+b.h,bt);if(y1<=y0)UI.pop();else{b.y=y0;b.h=y1-y0;}}}
function wrapJ(str,mw){const out=[];for(const para of String(str).split('\n')){let ln='';for(const ch of para){if(ctx.measureText(ln+ch).width>mw){out.push(ln);ln=ch;}else ln+=ch;}out.push(ln);}return out;}
function chgPl(d){nPl=Math.max(2,Math.min(12,nPl+d));if(cur>nPl)cur=nPl;}
function chgChar(i,d){slotChar[i]=(slotChar[i]+d+CHARS.length)%CHARS.length;}
function togCpu(i){if(i>7)return;cpuF[i]=!cpuF[i];if(players&&players[i])players[i].cpu=cpuF[i];}
function rmChar(i){const id=slotChar[i];delete charImg[id];delete charModel[id];saveImgs();}
