/* ===== 効果音の連動層(追加): sounds/ の音をゲームの出来事に割り当て ===== */
(function(){
const S=sfx,wrap=(n,mk)=>{try{const o=window[n];if(typeof o==='function')window[n]=mk(o);}catch(e){}};
wrap('upd',o=>function(p,dt){const g=p.ground,j=p.jumps,vy=p.vy,r=o.apply(this,arguments);
 try{if(!p.out&&p.ko<=0){if(p.jumps<j&&p.vy<-200)S('jump',.45,g?1:1.18);if(!g&&p.ground&&vy>420&&p.stun<=0)S('land',.3);}}catch(e){}return r;});
wrap('startAtk',o=>function(p){const b=p.atk,r=o.apply(this,arguments);try{if(p.atk>=0&&b<0){if(p.smash)S('slash',.55);else S('swing',.28,.95+Math.random()*.15);}}catch(e){}return r;});
wrap('startSp',o=>function(p){const b=p.sp,r=o.apply(this,arguments);
 try{if(p.sp&&p.sp!==b){const m={proj:'shot',tri:'shot',up:'rise',dash:'roll',drill:'roll',quake:'boom',dive:'rise',burst:'burst',uq:'magic'}[p.sp];S(m||'magic',.6);}}catch(e){}return r;});
wrap('startRoll',o=>function(p){const b=p.roll,r=o.apply(this,arguments);try{if(p.roll>0&&b<=0)S('roll',.4);}catch(e){}return r;});
wrap('hurt',o=>function(a,t){const sh=!!(t&&t.shOn&&t.stun<=0),r=o.apply(this,arguments);try{if(sh&&!r&&a!==t&&!ally(a,t))S('guard',.6);}catch(e){}return r;});
wrap('useFinal',o=>function(){const r=o.apply(this,arguments);S('charge',.7);return r;});
wrap('startFinal',o=>function(){const r=o.apply(this,arguments);S('final',.8);return r;});
wrap('itemGet',o=>function(){const r=o.apply(this,arguments);S('item',.7);return r;});
wrap('placeBlock',o=>function(p){const n=blocks.length,r=o.apply(this,arguments);try{if(blocks.length>n)S('block',.6);}catch(e){}return r;});
wrap('boom',o=>function(){const r=o.apply(this,arguments);S('boom',.7);return r;});
wrap('finish',o=>function(){const r=o.apply(this,arguments);S('set',.7);setTimeout(()=>{try{if(state==='over'&&RES&&!RES.dr)S('win',.6);}catch(e){}},OVS*1000+200);return r;});
wrap('compAfter',o=>function(){const r=o.apply(this,arguments);if(CP.ph==='end')S('win',.7);return r;});
wrap('compSim',o=>function(){const r=o.apply(this,arguments);if(CP.ph==='end'&&state==='comp')S('win',.7);return r;});
const MENU=new Set(['title','rules','ruleedit','setup','select','modes','comp']);
addEventListener('keydown',e=>{if(e.repeat)return;const c=e.code,mv=/^(Arrow(Left|Right|Up|Down)|Key[ADWS])$/.test(c);
 if(keyCfg){S(c==='Escape'?'ui_back':'ui_ok',.6);return;}
 if(state==='play'){if(c==='Escape'){if(!paused&&!helpOpen&&!cut&&!tut)S('pause',.6);else S('ui_back',.6);}else if(paused||helpOpen){if(mv)S('ui_move',.6);else if(c==='Enter'||c==='Space')S('ui_ok',.7);}return;}
 if(!MENU.has(state))return;
 if(mv)S('ui_move',.6);else if(c==='Enter'||c==='Space')S('ui_ok',.7);else if(c==='Escape')S('ui_back',.6);});
cv.addEventListener('click',e=>{if(state==='kpick'||state==='play'&&!paused&&!helpOpen)return;
 for(let i=UI.length-1;i>=0;i--){const b=UI[i];if(e.clientX>=b.x&&e.clientX<=b.x+b.w&&e.clientY>=b.y&&e.clientY<=b.y+b.h){if(b.w*b.h<innerWidth*innerHeight*.8)S('ui_ok',.7);return;}}},true);
})();

/* ===== 撃墜演出層(追加): ダメージ数字の粉砕 → 復活で再構築 / 残機が割れて落ちる ===== */
const KFX_BRK=1.25,KFX_BLD=.75,KFX_STK=1.15,KFX_STKW=.28;
function kfx(p){return p.kfx||(p.kfx={num:null,blk:[],bn:p.blk,st:p.stocks,lost:[],gain:[],outT:0});}
/* 現在の表示内容を画像にする(HUDの数字と同じ位置関係。原点=文字の左下基準線) */
function kfxSnap(p){
 const hpm=hpOn(),hv=hpm?Math.max(0,hpMax()-p.dmg):p.dmg,ip=hpm?Math.ceil(hv):Math.floor(p.dmg),dp=hpm?0:Math.floor((p.dmg-ip)*10),r=hpm?Math.min(1,1-hv/hpMax()):Math.min(1,p.dmg/150),burn=(!hpm&&p.dmg>100)?1:0;
 const col='rgb(255,'+Math.round(255-r*210)+','+Math.round(255-r*230)+')',a=String(ip),b=hpm?' HP':'.'+dp+'%',S=3,PAD=8;
 const c=document.createElement('canvas'),g=c.getContext('2d');
 g.font='italic 900 50px system-ui';const w1=g.measureText(a).width;g.font='italic 900 22px system-ui';const w=w1+g.measureText(b).width,W0=Math.ceil(w+PAD*2+6),H0=58;
 c.width=W0*S;c.height=H0*S;g.scale(S,S);g.lineJoin='round';g.textBaseline='alphabetic';
 const put=(t,x,sz,fill,lw)=>{g.font='italic 900 '+sz+'px system-ui';g.lineWidth=lw;g.strokeStyle=burn?'#1a0e08':'#111';g.strokeText(t,x,48);g.fillStyle=fill;g.fillText(t,x,48);};
 let f=col;if(burn){f=g.createLinearGradient(0,10,0,48);f.addColorStop(0,'#2a201b');f.addColorStop(.55,'#6a3a22');f.addColorStop(1,'#ff6a14');}
 put(a,PAD,50,f,6);put(b,PAD+w1,22,burn?'#b08a70':col,4);
 return{c,w:W0,h:H0,ox:-PAD,oy:-48,col:burn?'#ff7a1a':col,tw:w};
}
/* 三角形の破片に分割 */
function kfxShards(im){
 const nx=Math.max(6,Math.round(im.w/11)),ny=4,P=[],R=Math.random;
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)P.push([i*im.w/nx+(i>0&&i<nx?(R()-.5)*im.w/nx*.8:0),j*im.h/ny+(j>0&&j<ny?(R()-.5)*im.h/ny*.8:0)]);
 const at=(i,j)=>P[j*(nx+1)+i],out=[];
 const add=t=>{const cx=(t[0][0]+t[1][0]+t[2][0])/3,cy=(t[0][1]+t[1][1]+t[2][1])/3,dx=cx-im.w/2,dy=cy-im.h*.6;
  out.push({t:t.map(q=>[q[0]-cx,q[1]-cy]),cx,cy,vx:dx*(2.2+R()*2.4)+(R()-.5)*90,vy:dy*3-70-R()*150,vr:(R()-.5)*18,d:R()*.16,s:R()});};
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);if((i+j)%2){add([a,b,c]);add([a,c,d]);}else{add([a,b,d]);add([b,c,d]);}}
 return out;
}
function kfxPiece(im,q,x,y,rot,sc,al){
 if(al<=.01)return;
 ctx.save();ctx.globalAlpha=al;ctx.translate(x,y);ctx.rotate(rot);ctx.scale(sc,sc);
 ctx.beginPath();ctx.moveTo(q.t[0][0]*1.06,q.t[0][1]*1.06);ctx.lineTo(q.t[1][0]*1.06,q.t[1][1]*1.06);ctx.lineTo(q.t[2][0]*1.06,q.t[2][1]*1.06);ctx.closePath();
 ctx.save();ctx.clip();ctx.drawImage(im.c,-q.cx,-q.cy,im.w,im.h);ctx.restore();
 ctx.restore();
}
function kfxKO(p){
 const A=kfx(p),im=kfxSnap(p);
 A.num={ph:'brk',t:0,im,sh:kfxShards(im),dust:Array.from({length:LITE>=2?8:22},()=>({a:Math.random()*6.283,v:50+Math.random()*190,s:1+Math.random()*2.6,w:Math.random()<.4}))};
 const idx=p.rvd?0:p.stocks;
 if(p.stocks<50)A.lost.push({i:Math.max(0,idx),n:p.rvd?1:p.stocks+1,t:0,snd:0});
 A.st=p.stocks;if(p.out)A.outT=0;
}
function kfxUpdate(dt){
 for(const p of players){const A=kfx(p),N=A.num;
  /* ブロックの増減(復活時の補充は演出しない) */
  if(!(N||p.ko>0||p.out)){const m=RULE.blk<=5;
   if(p.blk<A.bn)A.blk.push({i:m?p.blk:0,t:0});
   else if(p.blk>A.bn&&m)A.blk.push({i:p.blk-1,t:0,gain:1});}
  A.bn=p.blk;for(const e of A.blk)e.t+=dt;A.blk=A.blk.filter(e=>e.t<(e.gain?.35:.65));
  /* 回復の検出(撃墜〜復活中のリセットは除く) */
  if(N||p.ko>0||p.out||A.pd===undefined)A.heal=0;
  else if(p.dmg<A.pd-1e-6){if(!(A.heal>.3))A.healAge=0;A.heal=.7;}
  else if(p.dmg>A.pd+1e-6)A.heal=0;
  A.pd=p.dmg;if(A.heal>0){A.heal-=dt;A.healAge+=dt;}
  if(p.stocks!==A.st){
   if(p.stocks<A.st&&A.st<=50){for(let i=A.st-1;i>=p.stocks&&i>=0&&A.st-i<=3;i--)A.lost.push({i,n:i+1,t:0,snd:0});}
   else if(p.stocks>A.st&&p.stocks<50)A.gain.push({i:p.stocks-1,t:0});
   A.st=p.stocks;}
  if(N){N.t+=dt;
   if((N.ph==='brk'||N.ph==='gone')&&!p.out&&!(p.ko>0)){
    const im=kfxSnap(p);A.num={ph:'bld',t:0,im,sh:kfxShards(im)};
    if(p.stocks>0&&p.stocks<50&&A.rv)A.gain.push({i:p.stocks-1,t:0});A.rv=0;
    try{sfx('item',.35);}catch(e){}}
   else if(N.ph==='brk'){if(p.rvd)A.rv=1;if(N.t>=KFX_BRK)N.ph='gone';}
   else if(N.ph==='bld'&&N.t>=KFX_BLD+.3)A.num=null;}
  for(const s of A.lost){s.t+=dt;if(!s.snd&&s.t>=KFX_STKW){s.snd=1;try{sfx('block',.5,.7);}catch(e){}}}
  A.lost=A.lost.filter(s=>s.t<KFX_STKW+KFX_STK);
  for(const s of A.gain)s.t+=dt;A.gain=A.gain.filter(s=>s.t<.6);
  if(p.out)A.outT+=dt;else A.outT=0;
 }
}
function kfxHide(p){const N=p.kfx&&p.kfx.num;if(p.out&&N)return true;return !!N&&!(N.ph==='bld'&&N.t>=KFX_BLD);}
function kfxDim(p){return p.out&&(!p.kfx||p.kfx.outT>KFX_STKW+KFX_STK);}
/* ブロックの残り。5個までは1個ずつ、6個以上は「■×数」 */
const BLK_Y=-42;
const kfxBlkX=i=>RULE.blk<=5?232-RULE.blk*13+2+i*13:200;
function kfxCube(x,y,s){ctx.fillStyle='#cb9d63';ctx.fillRect(x,y,s,s);ctx.fillStyle='#e6bd84';ctx.fillRect(x,y,s,s*.28);ctx.fillStyle='#9a7141';ctx.fillRect(x+s*.2,y+s*.55,s*.6,s*.14);ctx.strokeStyle='#2a1a0a';ctx.lineWidth=1.5;ctx.strokeRect(x,y,s,s);}
function kfxBlocks(p){
 const A=p.kfx,n=RULE.blk;if(n<=0)return;
 if(n<=5)for(let i=0;i<n;i++){const x=kfxBlkX(i);
  ctx.fillStyle='rgba(8,10,26,.55)';ctx.fillRect(x,BLK_Y,11,11);ctx.strokeStyle='rgba(255,255,255,.35)';ctx.lineWidth=1;ctx.strokeRect(x,BLK_Y,11,11);
  if(i<p.blk){const g=A&&A.blk.find(e=>e.gain&&e.i===i),sc=g?mBack(Math.min(1,g.t/.35)):1;ctx.save();ctx.translate(x+5.5,BLK_Y+5.5);ctx.scale(sc,sc);kfxCube(-5.5,-5.5,11);ctx.restore();}}
 else{kfxCube(200,BLK_Y,11);ctx.font='bold 11px system-ui';ctx.textAlign='left';T2('×'+p.blk,214,BLK_Y+10,'#fff',3);}
}
/* 使ったブロック: 白く光って膨らみ → 4つに砕けて落ちる */
function kfxBlkDraw(e){
 const x=kfxBlkX(e.i)+5.5,y=BLK_Y+5.5,t=e.t;ctx.save();
 if(t<.14){const k=t/.14,sc=1+k*1.4;ctx.translate(x,y);ctx.rotate(k*.5);ctx.scale(sc,sc);kfxCube(-5.5,-5.5,11);ctx.globalAlpha=1-k*.4;ctx.fillStyle='#fff';ctx.fillRect(-5.5,-5.5,11,11);}
 else{const u=t-.14,al=Math.max(0,1-u/.5);
  ctx.globalAlpha=Math.max(0,1-u/.25);ctx.strokeStyle='#ffe9a8';ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,7+u*70,0,6.283);ctx.stroke();
  for(let k=0;k<4;k++){const dx=k%2?1:-1,dy=k<2?-1:1;ctx.save();ctx.globalAlpha=al;ctx.translate(x+dx*(5+55*u),y+dy*4-(dy<0?85:45)*u+220*u*u);ctx.rotate(dx*u*9);kfxCube(-4,-4,8);ctx.restore();}
  ctx.globalAlpha=al;ctx.textAlign='center';ctx.font='italic 900 13px system-ui';T2('-1',x,y-12-u*26,'#ffcf8a',3);}
 ctx.restore();
}
function kfxStockIcon(p,i){
 const A=p.kfx;
 if(p.rvd&&p.ko>0)return;
 if(A){const g=A.gain.find(s=>s.i===i);
  if(g){const k=Math.min(1,g.t/.45),sc=1+Math.sin(k*Math.PI)*.9*(1-k*.3),x=HUD.sx+i*15+6.5,y=HUD.sy+6.5;
   ctx.save();ctx.translate(x,y);ctx.scale(sc*Math.min(1,k*3),sc*Math.min(1,k*3));drawIcon(p.ch.id,-6.5,-6.5,13,p.col,6.5);ctx.restore();return;}}
 let hop=0;if(A)for(const s of A.lost){const t=s.t-KFX_STKW-i*.04;if(t>0&&t<.3)hop=Math.sin(t/.3*Math.PI)*4;}
 drawIcon(p.ch.id,HUD.sx+i*15,HUD.sy-hop,13,p.col,6.5);
}
/* 失われた残機: ふくらむ → ひび → 真っ二つに割れて落ちる */
function kfxLostDraw(p,s){
 const many=s.n>8,x=HUD.sx+(many?6.5:s.i*15+6.5),y=HUD.sy+6.5,t=s.t-KFX_STKW;
 ctx.save();
 if(t<0){const k=s.t/KFX_STKW;ctx.translate(x+Math.sin(s.t*90)*1.6*k,y);ctx.scale(1+k*1.8,1+k*1.8);drawIcon(p.ch.id,-6.5,-6.5,13,p.col,6.5);
  ctx.globalAlpha=Math.floor(s.t*22)%2*.75;ctx.fillStyle='#ff3030';ctx.fillRect(-6.5,-6.5,13,13);
  if(k>.5){ctx.globalAlpha=1;ctx.strokeStyle='#fff';ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(1,-7);ctx.lineTo(-2,-2);ctx.lineTo(2,1);ctx.lineTo(-1,7);ctx.stroke();}
  ctx.restore();return;}
 const k=t/KFX_STK,al=Math.max(0,1-Math.max(0,k-.55)/.45);
 if(t<.35){const e=t/.35;ctx.globalAlpha=1-e;ctx.strokeStyle='#fff';ctx.lineWidth=3*(1-e)+.5;ctx.beginPath();ctx.arc(x,y,8+e*30,0,6.283);ctx.stroke();
  ctx.fillStyle=p.col;for(let i=0;i<10;i++){const a=i*.628+.3,r=10+e*(26+(i%3)*10);ctx.fillRect(x+Math.cos(a)*r-1.5,y+Math.sin(a)*r-1.5,3,3);}}
 for(const d of[-1,1]){ctx.save();ctx.globalAlpha=al;ctx.translate(x+d*(4+46*t),y-70*t+170*t*t);ctx.rotate(d*t*6);ctx.scale(2.8-k, 2.8-k);
  ctx.beginPath();if(d<0){ctx.moveTo(-8,-8);ctx.lineTo(1,-8);ctx.lineTo(-2,-2);ctx.lineTo(2,1);ctx.lineTo(-1,8);ctx.lineTo(-8,8);}else{ctx.moveTo(1,-8);ctx.lineTo(8,-8);ctx.lineTo(8,8);ctx.lineTo(-1,8);ctx.lineTo(2,1);ctx.lineTo(-2,-2);}
  ctx.closePath();ctx.clip();drawIcon(p.ch.id,-6.5,-6.5,13,p.col,6.5);ctx.restore();}
 /* -1 の文字 */
 const e=Math.min(1,t/.22),pop=1+Math.pow(1-e,2)*1.8;
 ctx.globalAlpha=al;ctx.translate(x+6,y-24-34*Math.min(1,k*1.6));ctx.scale(pop,pop);ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 900 22px system-ui';T2('-1',0,0,'#ff5a5f',5);
 ctx.restore();
}
function kfxNumDraw(p,N){
 const im=N.im,bx=HUD.nx+im.ox,by=HUD.ny+im.oy,t=N.t;
 if(N.ph==='brk'){
  const HIT=.14;
  if(t<HIT){ /* ひびが走る */
   const k=t/HIT,j=(1-k)*5+2;ctx.save();ctx.translate((Math.random()-.5)*j,(Math.random()-.5)*j);
   ctx.drawImage(im.c,bx,by,im.w,im.h);
   ctx.strokeStyle='#fff';ctx.lineWidth=1.3;const cx=bx+im.w*.42,cy=by+im.h*.55;
   for(let i=0;i<7;i++){const a=i*.9+.2,L=(14+(i*17%23))*k*1.8;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+Math.cos(a)*L*.5+Math.sin(i*5)*5,cy+Math.sin(a)*L*.35);ctx.lineTo(cx+Math.cos(a)*L,cy+Math.sin(a)*L*.6);ctx.stroke();}
   ctx.restore();return;}
  const u=t-HIT;
  if(u<.18){ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=1-u/.18;const cx=bx+im.w*.45,cy=by+im.h*.55,g=ctx.createRadialGradient(cx,cy,2,cx,cy,70);g.addColorStop(0,'#fff');g.addColorStop(1,'rgba(255,255,255,0)');ctx.fillStyle=g;ctx.fillRect(cx-70,cy-70,140,140);ctx.restore();}
  for(const q of N.sh){const v=Math.max(0,u-q.d*.3),al=Math.max(0,1-Math.max(0,u-.55-q.s*.25)/.35);
   kfxPiece(im,q,bx+q.cx+q.vx*v*(1-v*.3),by+q.cy+q.vy*v+260*v*v,q.vr*v,1.3-v*.3,al);}
  const cx=bx+im.w*.45,cy=by+im.h*.55;ctx.save();
  for(const d of N.dust){const al=Math.max(0,1-u/.75);ctx.globalAlpha=al;ctx.fillStyle=d.w?'#fff':im.col;ctx.fillRect(cx+Math.cos(d.a)*d.v*u,cy+Math.sin(d.a)*d.v*u*.6+150*u*u,d.s,d.s);}
  ctx.restore();return;}
 if(N.ph==='bld'){
  if(t<KFX_BLD){for(const q of N.sh){const k=Math.max(0,Math.min(1,(t-q.d)/(KFX_BLD-.17))),c=1.7,e=1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2),m=1-e;
     kfxPiece(im,q,bx+q.cx+q.vx*.42*m,by+q.cy+(q.vy*.3-40)*m,q.vr*.5*m,1+m*.5,Math.min(1,k*2.5));}
   ctx.save();ctx.globalCompositeOperation='lighter';ctx.fillStyle='#bff4ff';for(let i=0;i<12;i++){const k=(t/KFX_BLD+i/12)%1,a=i*.52,r=(1-k)*70;ctx.globalAlpha=k*.9;ctx.fillRect(bx+im.w*.45+Math.cos(a)*r,by+im.h*.55+Math.sin(a)*r*.55,2.5,2.5);}ctx.restore();
  }else{const e=(t-KFX_BLD)/.3;ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=Math.max(0,1-e);ctx.strokeStyle='#bff4ff';ctx.lineWidth=4*(1-e)+.5;
   ctx.beginPath();ctx.roundRect(bx-e*16,by+4-e*10,im.w+e*32,im.h-6+e*20,10);ctx.stroke();ctx.globalAlpha=Math.max(0,1-e)*.6;ctx.drawImage(im.c,bx,by,im.w,im.h);ctx.restore();}
 }
}
/* 全パネルを描いた後に、はみ出す破片をまとめて重ねる */
function kfxDraw(){
 const u=hudU(),pr=Math.ceil(players.length/hudR()),sw=W/pr;
 players.forEach((p,i)=>{const A=p.kfx;if(!A)return;
  ctx.save();ctx.translate((i%pr)*sw+(sw-240*u)/2+120*u+p.sx*u,H-54*u-(hudR()-1-Math.floor(i/pr))*112*u+p.sy*u);ctx.rotate(p.sr);ctx.scale(u,u);ctx.translate(-120,54);
  if(A.num)kfxNumDraw(p,A.num);
  for(const s of A.lost)kfxLostDraw(p,s);
  for(const e of A.blk)if(!e.gain)kfxBlkDraw(e);
  if(p.out&&A.outT>KFX_STKW+.35){const e=Math.min(1,(A.outT-KFX_STKW-.35)/.25),sc=1+Math.pow(1-e,2)*2.2;
   ctx.save();ctx.translate(140,-60);ctx.rotate(-.14);ctx.scale(sc,sc);ctx.globalAlpha=e;ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 900 30px system-ui';
   ctx.strokeStyle='#ff5a5f';ctx.lineWidth=3;ctx.strokeRect(-46,-19,92,38);T2('脱落',0,2,'#ff5a5f',6);ctx.restore();}
  ctx.restore();});
 ctx.textBaseline='alphabetic';
}
(function(){
const hook=(n,mk)=>{const o=window[n];if(typeof o==='function')window[n]=mk(o);};
hook('koStart',o=>function(p){const r=o.apply(this,arguments);kfxKO(p);return r;});
hook('step',o=>function(rd){const stop=keyCfg||helpOpen||paused,r=o.apply(this,arguments);if(!stop&&(state==='play'||state==='over')&&players)kfxUpdate(rd);return r;});
hook('drawHud',o=>function(){o.apply(this,arguments);kfxDraw();});
})();

/* ===== メニュー演出層(追加): 見出し / 登場 / 選択カーソル / 光沢 / 火花 / 画面切替 ===== */
const M={key:'',t0:0,pops:{},foc:null,cur:null,fx:[],heads:{},depth:0,last:0,pauseT:0,fr:0,lfr:0};
const mNow=()=>performance.now()/1000;
const mAge=()=>mNow()-M.t0;
const mBack=k=>{const c=1.7;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);};
/* 見出し: 1文字ずつ落ちてきて、光の波が流れる */
function mHead(s,x,y,sz,align){
 ctx.save();ctx.font='italic 900 '+sz+'px system-ui';ctx.textBaseline='alphabetic';ctx.textAlign='left';
 const tw=ctx.measureText(s).width,x0=align==='center'?x-tw/2:x,age=mAge(),t=mNow();
 const line=Math.max(0,Math.min(1,(age-.18)/.4)),le=1-Math.pow(1-line,3);
 const g=ctx.createLinearGradient(x0,0,x0+tw,0);g.addColorStop(0,'#ff5a4a');g.addColorStop(.6,'#ffd23f');g.addColorStop(1,'rgba(255,210,63,0)');
 ctx.fillStyle=g;para(x0-4,y+7,(tw+24)*le,4,4);if(le>0)ctx.fill();
 let cx=x0;const ch=[...s];
 ch.forEach((c,i)=>{const w=ctx.measureText(s.slice(0,ch.slice(0,i+1).join('').length)).width-(cx-x0);
  const k=Math.max(0,Math.min(1,(age-i*.032)/.3));
  if(k>0){const e=mBack(k),wave=((t*1.1-i*.07)%2.6),hi=wave>0&&wave<.22?Math.sin(wave/.22*Math.PI):0;
   ctx.save();ctx.globalAlpha=Math.min(1,k*2);ctx.translate(cx+w/2,y-(1-e)*34-hi*4);ctx.scale(1,1+(1-k)*.6);ctx.textAlign='center';
   T2(c,0,0,hi>.4?'#ffffff':'#ffd23f',sz*.19);ctx.restore();}
  cx+=w;});
 ctx.restore();
}
/* カードの登場: 順番に下から跳ね上がる / 選択中はふわっと拡大 */
function mPop(key,on){const t=mNow();let o=M.pops[key];if(!o)o=M.pops[key]={on,t:-9};if(o.on!==on){o.on=on;if(on)o.t=t;}const a=t-o.t;return on&&a<.5?Math.sin(a*17)*Math.exp(-a*9):0;}
function mIn(i,x,y,w,h,key,on,side){
 ctx.save();
 const k=Math.max(0,Math.min(1,(mAge()-.04-i*.028)/.36)),e=mBack(k),cx=x+w/2,cy=y+h/2,pop=mPop(key,on)*(side?.25:1);
 const float=on&&!side?Math.sin(mNow()*4)*1.6:0,sc=(.7+.3*e)*(1+pop*.16+(on&&!side?.025:0));
 ctx.translate(cx+(side?-(1-e)*140:0),cy+(side?0:(1-e)*46)+float);ctx.scale(side?1+pop*.1:sc,side?1+pop*.1:sc);ctx.translate(-cx,-cy);
 ctx.globalAlpha=Math.min(1,k*1.8);
 M.depth++;
 if(on)mFocus(x,y+float,w,h);
}
function mOut(){ctx.restore();M.depth--;}
function mFocus(x,y,w,h){M.foc={x,y,w,h};}
function mShine(x,y,w,h){const p=(mNow()*.75)%1.6;if(p>1)return;const sx=x-h+p*(w+h*2),g=ctx.createLinearGradient(sx-40,0,sx+40,0);
 g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,255,255,.4)');g.addColorStop(1,'rgba(255,255,255,0)');
 ctx.save();ctx.globalCompositeOperation='lighter';ctx.transform(1,0,-.35,1,(y+h/2)*.35,0);ctx.fillStyle=g;ctx.fillRect(sx-40,y,80,h);ctx.restore();}
/* 選択カーソル: 角かっこがすべるように追いかける */
function mCursor(dt){
 const f=M.foc;if(!f){M.cur=null;return;}
 if(!M.cur)M.cur={x:f.x,y:f.y,w:f.w,h:f.h};
 const c=M.cur,k=1-Math.exp(-dt*18);for(const n of['x','y','w','h'])c[n]+=(f[n]-c[n])*k;
 if(mAge()<.3)return;
 const t=mNow(),g=6+Math.sin(t*7)*2.5,L=Math.min(18,c.h*.4),x0=c.x-g,y0=c.y-g,x1=c.x+c.w+g,y1=c.y+c.h+g;
 ctx.save();ctx.lineCap='square';ctx.lineJoin='miter';
 for(const [lw,col] of[[7,'#111'],[3.5,'#fff']]){ctx.lineWidth=lw;ctx.strokeStyle=col;ctx.beginPath();
  for(const [px,py,dx,dy] of[[x0,y0,1,1],[x1,y0,-1,1],[x1,y1,-1,-1],[x0,y1,1,-1]]){ctx.moveTo(px+dx*L,py);ctx.lineTo(px,py);ctx.lineTo(px,py+dy*L);}
  ctx.stroke();}
 /* 外周を回る光 */
 const per=2*(c.w+c.h);ctx.globalCompositeOperation='lighter';
 for(let n=0;n<2;n++)for(let i=0;i<10;i++){let d=((t*420+n*per/2-i*7)%per+per)%per,px,py;
  if(d<c.w){px=c.x+d;py=c.y;}else if(d<c.w+c.h){px=c.x+c.w;py=c.y+d-c.w;}else if(d<2*c.w+c.h){px=c.x+c.w-(d-c.w-c.h);py=c.y+c.h;}else{px=c.x;py=c.y+c.h-(d-2*c.w-c.h);}
  ctx.globalAlpha=1-i/10;ctx.fillStyle='#ffe27a';ctx.beginPath();ctx.arc(px,py,3.2*(1-i/14),0,6.283);ctx.fill();}
 ctx.restore();
}
/* 決定・クリック時の火花と波紋(画面座標) */
function mBurst(x,y){if(LITE>=2)return;const n=LITE?9:18;M.fx.push({x,y,t:mNow(),p:Array.from({length:n},(_,i)=>({a:i/n*6.283+Math.random()*.3,v:60+Math.random()*120,col:['#ffd23f','#ff5a4a','#4db3ff','#fff'][i%4]}))});if(M.fx.length>8)M.fx.shift();}
function mFxDraw(){
 const t=mNow();M.fx=M.fx.filter(f=>t-f.t<.5);
 for(const f of M.fx){const k=(t-f.t)/.5,e=1-Math.pow(1-k,3);ctx.save();ctx.globalAlpha=1-k;
  ctx.strokeStyle='#fff';ctx.lineWidth=4*(1-k)+.5;ctx.beginPath();ctx.arc(f.x,f.y,6+e*46,0,6.283);ctx.stroke();
  for(const q of f.p){const r=q.v*e,z=7*(1-k);ctx.save();ctx.translate(f.x+Math.cos(q.a)*r,f.y+Math.sin(q.a)*r+60*k*k);ctx.rotate(q.a+k*6);ctx.fillStyle=q.col;ctx.fillRect(-z/2,-z/2,z,z);ctx.restore();}
  ctx.restore();}
}
/* 画面切替: 斜めの帯が駆け抜ける(試合の開始/終了は従来の暗転) */
function mWipe(v){
 if(state==='play'||state==='over'||LITE>=2){ctx.fillStyle='rgba(8,12,34,'+Math.min(1,v*1.4)+')';ctx.fillRect(0,0,W,H);return;}
 const k=1-v,sk=H*.35,full=W+sk;
 ['#ff5a4a','#ffd23f','#2a3a8c','#0c102a'].forEach((col,i)=>{
  const a=Math.max(0,Math.min(1,(k-(3-i)*.09)/.7)),e=a<.5?4*a*a*a:1-Math.pow(-2*a+2,3)/2,x=e*(full+sk);
  if(x>=full+sk-1)return;
  ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(full+sk,0);ctx.lineTo(full+sk,H);ctx.lineTo(x-sk,H);ctx.closePath();ctx.fill();});
}
(function(){
const hook=(n,mk)=>{const o=window[n];if(typeof o==='function')window[n]=mk(o);};
hook('screens0',o=>function(){
 const key=state+(state==='title'?tPhase:'')+(state==='select'?'p'+((sel/18)|0)+itemMenu:'')+(state==='rules'?'p'+((ruleSel/9)|0):'')+(state==='ruleedit'?itemMenu:'')+(state==='comp'?CP.ph:'');
 const t=mNow(),dt=Math.min(.1,t-M.last);M.last=t;
 /* 登場アニメは「画面(キー)が変わった」か「メニュー描画が途切れた(プレイ中などから戻った)」ときだけ再生。
    重い処理でフレームが0.1秒以上空いただけでは再生し直さない */
 const gap=M.fr-M.lfr;M.lfr=M.fr;
 if(key!==M.key||gap>1){M.key=key;M.t0=t;M.cur=null;M.pops={};}
 M.foc=null;
 const r=o.apply(this,arguments);
 if(M.foc){ctx.save();if(state==='ruleedit'){ctx.beginPath();ctx.rect(0,74,960,416);ctx.clip();}mCursor(dt);ctx.restore();}else M.cur=null;
 return r;});
hook('render',o=>function(){M.fr++;return o.apply(this,arguments);});
const MENU=()=>state!=='play'&&state!=='over'&&state!=='kpick';
cv.addEventListener('pointerdown',e=>{if((MENU()||paused)&&UI.some(b=>b.w*b.h<innerWidth*innerHeight*.8&&e.clientX>=b.x&&e.clientX<=b.x+b.w&&e.clientY>=b.y&&e.clientY<=b.y+b.h))mBurst(e.clientX,e.clientY);});
addEventListener('keydown',e=>{if(e.repeat||!(e.code==='Enter'||e.code==='Space')||!MENU()||keyCfg||helpOpen||!M.cur)return;
 const u=Math.min(W/960,H/540),c=M.cur;mBurst(W/2+(c.x+c.w/2-480)*u,H/2+(c.y+c.h/2-270)*u);});
hook('drawOverlays',o=>function(){o.apply(this,arguments);if(!paused)M.pauseT=0;mFxDraw();});
/* ボタン: ホバー中は光沢が走る */
hook('btn',o=>function(x,y,w,h,label,icn,fb,fn,op){
 const r=o.apply(this,arguments);op=op||{};
 const rx=VT.ox+x*VT.u,ry=VT.oy+y*VT.u,hv=!op.off&&PT.x>=rx&&PT.x<=rx+w*VT.u&&PT.y>=ry&&PT.y<=ry+h*VT.u;
 if(hv||(op.glow&&!op.off)){ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(10,h/2.2));ctx.clip();mShine(x,y,w,h);ctx.restore();}
 return r;});
/* ポーズ: はずみながら開く */
hook('drawPause',o=>function(){
 if(!M.pauseT)M.pauseT=mNow();
 const k=Math.min(1,(mNow()-M.pauseT)/.28),sc=.82+.18*mBack(k);
 ctx.save();ctx.translate(480,270);ctx.scale(sc,sc);ctx.translate(-480,-270);ctx.globalAlpha=Math.min(1,k*2);o.apply(this,arguments);ctx.restore();});
})();
