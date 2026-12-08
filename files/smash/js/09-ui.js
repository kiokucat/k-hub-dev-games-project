/* ===== タッチ操作 / アイコン ===== */
let tmOn=false;const tmEl=document.getElementById('tm'),tgEl=document.getElementById('tg'),tcEl=document.getElementById('tc'),TK=KS[0];
/* 仮想ジョイスティック / 十字キー(切替式) + 右ボタン */
const TS={l:0,r:0,u:0,d:0,ju:0,s:0,a:0,dx:0,dy:0};
const TKC={l:TK.l,r:TK.r,u:TK.u,d:TK.d,s:TK.s,a:TK.a};
let tcPad='js';try{if(localStorage.getItem('smashTcPad')==='dp')tcPad='dp';}catch(e){}
const vib=n=>{try{navigator.vibrate&&navigator.vibrate(n||8);}catch(e){}};
function kd(c){if(!keys[c])pressed[c]=true;keys[c]=true;}
function ku(c){keys[c]=false;}
function tsSync(){const w={l:TS.l,r:TS.r,u:TS.u||TS.ju,d:TS.d||TS.jd,s:TS.s,a:TS.a};for(const k in w){const c=TKC[k];if(w[k]&&!keys[c])kd(c);else if(!w[k]&&keys[c])ku(c);}}
const jsEl=document.getElementById('js'),jbEl=document.getElementById('jb'),jkEl=document.getElementById('jk'),dpEl=document.getElementById('dp'),pbEl=document.getElementById('pb');
let jPid=null,jOx=0,jOy=0,jRx=0,jRy=0;const JR=58;
function setDir(l,r,u,d,dx,dy){TS.l=l;TS.r=r;TS.u=u;TS.d=d;TS.dx=dx;TS.dy=dy;tsSync();}
function applyPad(){tcEl.classList.toggle('dpad',tcPad==='dp');if(pbEl)pbEl.querySelector('.ms').dataset.fb=tcPad==='dp'?'十':'◎';setIcons(msOK);}
function tcPadToggle(){tcPad=tcPad==='dp'?'js':'dp';try{localStorage.setItem('smashTcPad',tcPad);}catch(e){}tcRelease();applyPad();}
/* --- ジョイスティック: 触った所に出現/デッドゾーン/ヒステリシス/はみ出したら追従 --- */
function jsPlace(x,y){jbEl.style.left=x+'px';jbEl.style.top=y+'px';}
function jsHome(){const r=jsEl.getBoundingClientRect();jRx=r.left;jRy=r.top;jOx=r.left+Math.min(90,r.width*.45);jOy=r.bottom-Math.min(90,r.height*.35);jsPlace(jOx-r.left,jOy-r.top);jkEl.style.transform='translate(-50%,-50%)';jbEl.classList.remove('act');}
function jsMove(e){let dx=e.clientX-jOx,dy=e.clientY-jOy;const L=Math.hypot(dx,dy);
 if(L>JR){const ex=L-JR,ux=dx/L,uy=dy/L;jOx+=ux*ex;jOy+=uy*ex;jsPlace(jOx-jRx,jOy-jRy);dx=ux*JR;dy=uy*JR;}
 jkEl.style.transform='translate(calc(-50% + '+dx+'px),calc(-50% + '+dy+'px))';
 const nx=dx/JR,ny=dy/JR,u0=TS.u;
 const l=TS.l?nx<-.2:nx<-.32,r=TS.r?nx>.2:nx>.32,u=TS.u?ny<-.4:ny<-.58,d=TS.d?ny>.4:ny>.58;
 setDir(l?1:0,r?1:0,u?1:0,d?1:0,nx,ny);if(u&&!u0)vib(6);}
function jsEnd(){jPid=null;setDir(0,0,0,0,0,0);jsHome();}
jsEl.addEventListener('pointerdown',e=>{if(jPid!==null||tcPad!=='js')return;e.preventDefault();audioInit();touchMode=true;jPid=e.pointerId;try{jsEl.setPointerCapture(e.pointerId);}catch(_){}
 const r=jsEl.getBoundingClientRect();jRx=r.left;jRy=r.top;jOx=e.clientX;jOy=e.clientY;jsPlace(jOx-jRx,jOy-jRy);jbEl.classList.add('act');jsMove(e);});
jsEl.addEventListener('pointermove',e=>{if(e.pointerId===jPid){e.preventDefault();jsMove(e);}});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>jsEl.addEventListener(n,e=>{if(e.pointerId===jPid)jsEnd();}));
jsEl.addEventListener('contextmenu',e=>e.preventDefault());
/* --- 十字キー: 指をずらして8方向/斜め入力 --- */
let dPid=null;
function dpMove(e){const r=dpEl.getBoundingClientRect(),nx=(e.clientX-(r.left+r.width/2))/(r.width/2),ny=(e.clientY-(r.top+r.height/2))/(r.height/2);
 const l=nx<-.24,rr=nx>.24,u=ny<-.24,d=ny>.24,u0=TS.u;
 setDir(l?1:0,rr?1:0,u?1:0,d?1:0,l?-1:rr?1:0,u?-1:d?1:0);
 for(const a of dpEl.children)a.classList.toggle('on',!!TS[a.dataset.d]);if(u&&!u0)vib(6);}
function dpEnd(){dPid=null;setDir(0,0,0,0,0,0);for(const a of dpEl.children)a.classList.remove('on');}
dpEl.addEventListener('pointerdown',e=>{if(dPid!==null||tcPad!=='dp')return;e.preventDefault();audioInit();touchMode=true;dPid=e.pointerId;try{dpEl.setPointerCapture(e.pointerId);}catch(_){}dpMove(e);});
dpEl.addEventListener('pointermove',e=>{if(e.pointerId===dPid){e.preventDefault();dpMove(e);}});
['pointerup','pointercancel','lostpointercapture'].forEach(n=>dpEl.addEventListener(n,e=>{if(e.pointerId===dPid)dpEnd();}));
dpEl.addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('resize',()=>{if(jPid===null)jsHome();});
function tcRelease(){TS.ju=TS.s=TS.a=TS.jd=0;jPid=null;dPid=null;setDir(0,0,0,0,0,0);jsHome();for(const a of dpEl.children)a.classList.remove('on');document.querySelectorAll('.tb.dn').forEach(b=>b.classList.remove('dn'));}
/* Bはスティックの向きで 通常/↑/→/↓ に切替 */
function bDir(){const ax=Math.abs(TS.dx),ay=Math.abs(TS.dy);if(TS.u&&ay>=ax*.7)return'u';if(TS.d&&ay>=ax*.7)return'd';if(TS.l||TS.r)return'b';return'n';}
function bindTb(b,k){
 const dn=e=>{e.preventDefault();audioInit();touchMode=true;try{b.setPointerCapture(e.pointerId);}catch(_){}b.classList.add('dn');vib(k==='a'||k==='b'?10:6);
  if(k==='u'){TS.ju=1;tsSync();}else if(k==='s'){TS.s=1;tsSync();}else if(k==='a'){TS.a=1;tsSync();}
  else if(k==='b'){const d=bDir();tcmd.b=d==='b'?'s':d;}
  else tcmd[k]=true;};
 const up=()=>{b.classList.remove('dn');if(k==='u'){TS.ju=0;tsSync();}else if(k==='s'){TS.s=0;tsSync();}else if(k==='a'){TS.a=0;tsSync();}};
 b.addEventListener('pointerdown',dn);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);
 b.addEventListener('contextmenu',e=>e.preventDefault());
}
/* 右: 3x3 (下段右がA/中段右がB) */
const TBL=[['gr','blk','deployed_code','■','設置'],['gr','q','auto_awesome','固','固有技'],['gr','fin','star','★','切り札'],
 ['gr','s','shield','G','防御'],['gr','sm','bolt','強','強攻撃'],['gr','b','local_fire_department','B','必殺'],
 ['gr','ro','autorenew','R','回避'],['gr','u','arrow_upward','↑','ジャンプ'],['gr','a','sports_martial_arts','A','攻撃']];
for(const [g,k,ic,fb,lb] of TBL){const b=document.createElement('button');b.className='tb'+(k==='a'||k==='b'?' big':'');b.dataset.k=k;
 b.innerHTML='<span class="ms" data-ic="'+ic+'" data-fb="'+fb+'"></span>'+(lb?'<i>'+lb+'</i>':'');document.getElementById(g).appendChild(b);bindTb(b,k);}
document.getElementById('tg').addEventListener('click',()=>{tcToggle();});
pbEl.addEventListener('click',()=>{tcPadToggle();});
document.getElementById('xb').addEventListener('click',()=>{if(state==='play'&&!paused&&!helpOpen){paused=true;tcRelease();}});
function setIcons(on){msOK=on;document.querySelectorAll('.ms').forEach(e=>{e.textContent=on?e.dataset.ic:e.dataset.fb;e.classList.toggle('fb',!on);});}
setIcons(false);applyPad();
if(document.fonts&&document.fonts.load){document.fonts.load('24px "Material Symbols Outlined"','arrow_back chevron_left shield').then(f=>{if(f&&f.length)setIcons(true);}).catch(()=>{});}
try{if(matchMedia('(pointer:coarse)').matches)touchMode=true;}catch(e){}
cv.addEventListener('pointerdown',e=>{audioInit();if(e.pointerType!=='mouse')touchMode=true;});
cv.addEventListener('click',e=>{audioInit();const x=e.clientX,y=e.clientY;
 for(let i=UI.length-1;i>=0;i--){const b=UI[i];if(x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h){b.fn();return;}}});
cv.addEventListener('contextmenu',e=>e.preventDefault());
/* ===================== 追加: UI部品 / HUD / ヘルプ / ポーズ / チュートリアル ===================== */
function T2(s,x,y,fill,lw,mw){ctx.lineWidth=lw||5;ctx.strokeStyle='#111';ctx.lineJoin='round';if(mw)ctx.strokeText(s,x,y,mw);else ctx.strokeText(s,x,y);ctx.fillStyle=fill||'#fff';if(mw)ctx.fillText(s,x,y,mw);else ctx.fillText(s,x,y);}
function panel(x,y,w,h,o){o=o||{};ctx.save();const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,o.c0||'rgba(34,44,96,.93)');g.addColorStop(1,o.c1||'rgba(11,15,38,.93)');
 ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(x,y,w,h,o.r===undefined?12:o.r);ctx.fill();ctx.lineWidth=o.lw||2;ctx.strokeStyle=o.st||'rgba(255,255,255,.55)';ctx.stroke();
 if(o.top){ctx.fillStyle=o.top;ctx.fillRect(x+12,y,w-24,3);}ctx.restore();}
function ui960(fn){const u=Math.min(W/960,H/540);ctx.save();ctx.translate(W/2-480*u,H/2-270*u);ctx.scale(u,u);VT={ox:W/2-480*u,oy:H/2-270*u,u};fn();VT={ox:0,oy:0,u:1};ctx.restore();}
function wrapLines(s,mw){const out=[];let line='';for(const c of s){if(c==='\n'){out.push(line);line='';continue;}if(ctx.measureText(line+c).width>mw){out.push(line);line='';}line+=c;}if(line)out.push(line);return out;}
function kcl(c){if(!c)return '―';const m={ArrowLeft:'←',ArrowRight:'→',ArrowUp:'↑',ArrowDown:'↓',Comma:',',Period:'.',Slash:'/',Semicolon:';',Quote:"'",BracketLeft:'[',BracketRight:']',Backslash:'\\',Minus:'-',Equal:'=',Backquote:'`',Space:'Space',ShiftLeft:'LShift',ShiftRight:'RShift',NumpadDecimal:'N.',NumpadAdd:'N+',NumpadSubtract:'N-',NumpadMultiply:'N*',NumpadDivide:'N/',NumpadEnter:'NEnter'};return m[c]||String(c).replace(/^Key/,'').replace(/^Digit/,'').replace(/^Numpad/,'N');}
function kn(a){if(touchMode)return({l:'◀',r:'▶',u:'↑(ジャンプ)',d:'▼',a:'Aボタン',s:'防御ボタン',b:'Bボタン',q:'固ボタン',z:'★ボタン',blk:'設置ボタン'})[a];return '['+kcl(KS[(CP.on&&CP.cur&&CP.kd)||0][a])+']';}
function keyHint(){return [0,1,2,3].map(i=>{const k=KS[i];return 'P'+(i+1)+':'+[k.l,k.r,k.u,k.d].map(kcl).join('')+' 攻'+kcl(k.a)+' 防'+kcl(k.s)+' 必'+kcl(k.b)+' 固'+kcl(k.q)+' 設'+kcl(k.blk)+' 札'+kcl(k.z);}).join('   ');}
/* ---- キー設定 ---- */
const KRES=new Set(['Escape','F1','F2','F3','F4','Enter','Digit1','Digit2','Digit3','Digit4','Tab','F5','F11','F12','ContextMenu']);
function saveKeys(){try{localStorage.setItem('smashKeys',JSON.stringify(KS));}catch(e){}}
function syncHold(){const k=KS[0];tcRelease();Object.assign(TKC,{s:k.s,u:k.u,l:k.l,r:k.r,d:k.d,a:k.a});}
function openKeyCfg(){keyCfg={p:0,wait:null,msg:''};tcRelease();}
function closeKeyCfg(){keyCfg=null;syncHold();saveKeys();for(const k in pressed)delete pressed[k];}
function resetKeys(){KS.forEach((o,i)=>Object.assign(o,KDEF[i]));syncHold();saveKeys();}
function assignKey(p,a,code){let sw=null;
 for(let q=0;q<KS.length;q++)for(const[b] of KACT)if(KS[q][b]===code&&!(q===p&&b===a))sw=[q,b];
 const old=KS[p][a];if(sw)KS[sw[0]][sw[1]]=old;KS[p][a]=code;syncHold();saveKeys();return sw;}
function cfgKey(code){const c=keyCfg;if(!c)return;
 if(code==='Escape'){if(c.wait){c.wait=null;c.msg='';}else closeKeyCfg();return;}
 if(!c.wait)return;
 if(code==='Backspace'||code==='Delete'){if(KOPT.has(c.wait)){KS[c.p][c.wait]='';saveKeys();c.msg='未設定に戻しました';c.wait=null;}else c.msg='この操作は未設定にできません';return;}
 if(KRES.has(code)||/^(Control|Alt|Meta)/.test(code)){c.msg='そのキーは割り当てできません('+kcl(code)+')';return;}
 const nm=a=>KACT.find(x=>x[0]===a)[1],sw=assignKey(c.p,c.wait,code);
 c.msg=sw?'['+kcl(code)+'] を使っていた P'+(sw[0]+1)+' の「'+nm(sw[1])+'」と入れ替えました':'['+kcl(code)+'] に設定しました';c.wait=null;}
/* ---- キー設定画面(キーボード図つき) ---- */
const KB_SH={l:'左',r:'右',u:'跳',d:'下',a:'攻',s:'防',b:'必',q:'固',blk:'設',z:'札',sm:'強',ro:'避',bu:'↑必',bs:'→必',bd:'↓必'};
const KB_COL={l:'#4db8ff',r:'#4db8ff',u:'#4db8ff',d:'#4db8ff',a:'#ff5a5f',s:'#5fd97a',b:'#ff9d2e',q:'#b46bff',blk:'#c9955a',z:'#ffd23f',sm:'#ff8aa0',ro:'#38e0d0',bu:'#ffb35a',bs:'#ffb35a',bd:'#ffb35a'};
const KB_RES=code=>KRES.has(code)||/^(Control|Alt|Meta)/.test(code)||code==='Backspace'||code==='Delete';
const KBL=(function(){const L=[],add=(c,l,x,y,w,h)=>L.push({c,l,x,y,w:w||1,h:h||1});
 const D=n=>['Digit'+n,String(n)],Kc=ch=>['Key'+ch,ch];
 const rows=[
  [['Backquote','`'],D(1),D(2),D(3),D(4),D(5),D(6),D(7),D(8),D(9),D(0),['Minus','-'],['Equal','='],['Backspace','BS',2]],
  [['Tab','Tab',1.5],...'QWERTYUIOP'.split('').map(Kc),['BracketLeft','['],['BracketRight',']'],['Backslash','\\',1.5]],
  [['CapsLock','Caps',1.75],...'ASDFGHJKL'.split('').map(Kc),['Semicolon',';'],['Quote',"'"],['Enter','Enter',2.25]],
  [['ShiftLeft','Shift',2.25],...'ZXCVBNM'.split('').map(Kc),['Comma',','],['Period','.'],['Slash','/'],['ShiftRight','Shift',2.75]],
  [['ControlLeft','Ctrl',2],['AltLeft','Alt',2],['Space','Space',7],['AltRight','Alt',2],['ControlRight','Ctrl',2]]];
 rows.forEach((r,ri)=>{let x=0;r.forEach(k=>{add(k[0],k[1],x,ri,k[2]);x+=k[2]||1;});});
 add('ArrowUp','↑',16.5,3);add('ArrowLeft','←',15.5,4);add('ArrowDown','↓',16.5,4);add('ArrowRight','→',17.5,4);
 const N=19;add('NumLock','Num',N,0);add('NumpadDivide','/',N+1,0);add('NumpadMultiply','*',N+2,0);add('NumpadSubtract','-',N+3,0);
 add('Numpad7','7',N,1);add('Numpad8','8',N+1,1);add('Numpad9','9',N+2,1);add('NumpadAdd','+',N+3,1,1,2);
 add('Numpad4','4',N,2);add('Numpad5','5',N+1,2);add('Numpad6','6',N+2,2);
 add('Numpad1','1',N,3);add('Numpad2','2',N+1,3);add('Numpad3','3',N+2,3);add('NumpadEnter','Ent',N+3,3,1,2);
 add('Numpad0','0',N,4,2);add('NumpadDecimal','.',N+2,4);
 return L;})();
function kbClick(code){const c=keyCfg;if(!c)return;
 if(c.wait){cfgKey(code);return;}
 const k=KS[c.p];for(const[a] of KACT)if(k[a]===code){c.wait=a;c.msg='';return;}
 c.msg='先に下の操作ボタンを選んでから、キーを押す(図のキーをクリックでもOK)';}
function drawKeyCfg(){
 UI.length=0;UI.push({x:0,y:0,w:innerWidth,h:innerHeight,fn:()=>{}});
 const c=keyCfg,k=KS[c.p],now=performance.now()/1000,mine={},others={},hx=(PT.x-VT.ox)/VT.u,hy=(PT.y-VT.oy)/VT.u;
 for(const[a] of KACT)if(k[a])mine[k[a]]=a;
 KS.forEach((o,q)=>{if(q===c.p)return;for(const[a] of KACT)if(o[a])(others[o[a]]=others[o[a]]||[]).push(q);});
 panel(36,16,888,508,{st:'#ffd23f',top:'#ffd23f'});
 ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='italic 900 28px system-ui';T2('キー設定',WW/2,54,'#ffd23f',7);
 for(let i=0;i<4;i++){const on=c.p===i;btn(150+i*160,62,140,34,'P'+(i+1),null,null,()=>{keyCfg.p=i;keyCfg.wait=null;keyCfg.msg='';},{fs:16,stroke:COLS[i],col:on?'rgba(190,140,20,.95)':undefined,glow:on?COLS[i]:undefined});}
 /* --- キーボード図 --- */
 const U=36,X0=66,Y0=110;
 ctx.save();ctx.fillStyle='rgba(6,9,30,.8)';ctx.beginPath();ctx.roundRect(X0-14,Y0-8,23*U+22,5*U+14,12);ctx.fill();ctx.lineWidth=2;ctx.strokeStyle='rgba(190,215,255,.35)';ctx.stroke();ctx.restore();
 for(const K of KBL){const x=X0+K.x*U,y=Y0+K.y*U,w=K.w*U-3,h=K.h*U-3,res=KB_RES(K.c),a=mine[K.c],hv=!res&&hx>=x&&hx<=x+w&&hy>=y&&hy<=y+h,sel=a&&c.wait===a;
  ctx.save();
  const col=a?KB_COL[a]:null;
  ctx.fillStyle=col||(res?'#0f1330':hv?'#3a4694':'#232d66');ctx.beginPath();ctx.roundRect(x,y,w,h,6);ctx.fill();
  const g=ctx.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(255,255,255,'+(a?.35:.16)+')');g.addColorStop(.5,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(0,0,0,.25)');ctx.fillStyle=g;ctx.fill();
  if(sel){ctx.shadowColor='#ffd23f';ctx.shadowBlur=14;}
  ctx.lineWidth=sel?3:(c.wait&&!res?1.5:1.2);
  ctx.strokeStyle=sel?'#fff':(c.wait&&!res)?'rgba(255,226,122,'+(.35+.3*Math.sin(now*6))+')':hv?'#fff':'rgba(255,255,255,.35)';ctx.stroke();ctx.shadowBlur=0;
  ctx.textBaseline='middle';
  if(a){const dk=lumOf(col)>.6;ctx.fillStyle=dk?'rgba(0,0,0,.6)':'rgba(255,255,255,.85)';ctx.font='bold 9px system-ui';ctx.textAlign='left';ctx.fillText(K.l,x+4,y+8);
   ctx.fillStyle=dk?'#111':'#fff';ctx.font='bold '+(KB_SH[a].length>2?11:15)+'px system-ui';ctx.textAlign='center';ctx.fillText(KB_SH[a],x+w/2,y+h/2+4,w-4);}
  else{ctx.fillStyle=res?'rgba(255,255,255,.22)':'rgba(255,255,255,.75)';ctx.font='bold '+(K.l.length>2?9:12)+'px system-ui';ctx.textAlign='center';ctx.fillText(K.l,x+w/2,y+h/2+1,w-4);}
  const o=others[K.c];if(o)o.slice(0,3).forEach((q,j)=>{ctx.beginPath();ctx.arc(x+w-6-j*9,y+h-6,3.6,0,6.3);ctx.fillStyle=COLS[q];ctx.fill();ctx.lineWidth=1;ctx.strokeStyle='#000';ctx.stroke();});
  ctx.restore();
  if(!res)vr(x,y,w,h,()=>kbClick(K.c));}
 /* --- 操作一覧(色はキーボード図と対応) --- */
 KACT.forEach(([a,nm],i)=>{const cx=i%5,cy=(i/5)|0,x=54+cx*170,y=304+cy*44,w=164,h=38,wt=c.wait===a,op=KOPT.has(a),has=!!k[a];
  ctx.save();if(wt){ctx.shadowColor='#ffd23f';ctx.shadowBlur=14;}
  ctx.fillStyle=wt?'rgba(190,140,20,.95)':'rgba(22,30,76,.95)';ctx.beginPath();ctx.roundRect(x,y,w,h,9);ctx.fill();ctx.shadowBlur=0;
  const gl=ctx.createLinearGradient(0,y,0,y+h);gl.addColorStop(0,'rgba(255,255,255,.18)');gl.addColorStop(.5,'rgba(255,255,255,0)');ctx.fillStyle=gl;ctx.fill();
  ctx.lineWidth=wt?3:1.5;ctx.strokeStyle=wt?'#ffd23f':(PT.x>=VT.ox+x*VT.u&&PT.x<=VT.ox+(x+w)*VT.u&&PT.y>=VT.oy+y*VT.u&&PT.y<=VT.oy+(y+h)*VT.u)?'#fff':'rgba(255,255,255,.4)';ctx.stroke();
  ctx.fillStyle=KB_COL[a];ctx.beginPath();ctx.roundRect(x+6,y+7,6,h-14,3);ctx.fill();
  ctx.textBaseline='middle';ctx.textAlign='left';ctx.font='bold 12px system-ui';ctx.fillStyle=op?'#9fe8ff':'#fff';ctx.fillText(nm,x+18,y+h/2+1,82);
  const cw=54,kx=x+w-cw-6;ctx.fillStyle=has||wt?'#0b0f2c':'rgba(11,15,44,.6)';ctx.beginPath();ctx.roundRect(kx,y+6,cw,h-12,6);ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle=KB_COL[a];ctx.stroke();
  ctx.textAlign='center';ctx.font='bold '+(wt?11:14)+'px system-ui';ctx.fillStyle=wt?'#ffd23f':has?'#fff':'rgba(255,255,255,.4)';ctx.fillText(wt?'キー…':kcl(k[a]),kx+cw/2,y+h/2+1,cw-6);
  ctx.restore();vr(x,y,w,h,()=>{keyCfg.wait=(keyCfg.wait===a?null:a);keyCfg.msg='';});});
 ctx.textAlign='center';ctx.textBaseline='alphabetic';ctx.font='bold 13px system-ui';
 T2(c.msg||(c.wait?'割り当てたいキーを押してください(図のキーをクリックでもOK / Esc キャンセル'+(KOPT.has(c.wait)?' / Backspace で未設定':'')+')':'操作を選んでからキーを押します。水色の文字の技は未設定でもOK(設定すると専用キーで出せます)'),WW/2,452,c.msg?'#ffd23f':'#cfe',3,860);
 btn(150,462,300,40,'すべて初期設定に戻す','restart_alt','↻',()=>{resetKeys();keyCfg.wait=null;keyCfg.msg='すべて初期設定に戻しました';},{fs:15});
 btn(510,462,300,40,'閉じる','close','x',()=>{closeKeyCfg();},{fs:16,col:'rgba(190,140,20,.95)'});
 ctx.font='11px system-ui';T2('色つきキー=いまのプレイヤーの割り当て / 小さな丸=他のプレイヤーが使用中 / 同じキーは自動で入れ替え / 自動保存',WW/2,516,'#fff',3,860);
}
function pracRestore(){if(pracBk){Object.assign(RULE,pracBk);pracBk=null;}}
const PRAC_STAGE={name:'練習ステージ',prac:true,plain:true,th:th('#ffffff','#ffffff','#ffffff','#ffffff','#ffffff'),plats:[{x:-6000,y:410,w:12960,h:96,solid:true}]};
function pracEnd(){pracRestore();if(pracNp){nPl=pracNp.n;cpuF[0]=pracNp.c0;cpuF[1]=pracNp.c1;teamOn=pracNp.t;pracNp=null;}const i=STAGES.findIndex(s=>s.prac);if(i>=0)STAGES.splice(i,1);if(pracSel!==null){sel=pracSel;pracSel=null;}prac=false;pracMax=false;pracIdle=false;}
function pracReset(){const m=plats[0];shots=[];lavas=[];finals=[];cut=null;for(const p of players){if(p.out)continue;p.dmg=0;p.stun=0;p.frz=0;p.vx=0;p.vy=0;p.atk=-1;p.rs=0;p.rp=null;p.ko=0;p.inv=Math.max(p.inv,1);p.x=p.spawn;p.y=m.y-p.h;p.ground=true;p.on=m;p.jumps=2;p.px=p.x;p.py=p.y;}}
function pracStep(){if(pressed.F2)pracReset();if(pressed.F3)pracMax=!pracMax;if(pressed.F4)pracIdle=!pracIdle;for(const p of players){p.urt=0;if(pracMax&&!p.cpu)p.meter=100;if(p.cpu){p.dummy=pracIdle;p.inv=0;}}}
function drawPracBar(){const x0=190;ctx.save();ctx.textAlign='left';ctx.font='italic 900 12px system-ui';T2('PRACTICE',x0-78,18,'#ffd23f',3);ctx.restore();
 btn(x0,4,150,22,'ダメージ・位置リセット [F2]',null,null,pracReset,{fs:11});
 btn(x0+156,4,140,22,'切り札MAX:'+(pracMax?'ON':'OFF')+' [F3]',null,null,()=>{pracMax=!pracMax;},{fs:11,col:pracMax?'rgba(190,140,20,.95)':null});
 btn(x0+302,4,130,22,'CPU:'+(pracIdle?'静止':'動く')+' [F4]',null,null,()=>{pracIdle=!pracIdle;},{fs:11,col:pracIdle?'rgba(190,140,20,.95)':null});
 btn(x0+534,4,104,22,'タッチ操作:'+(tcHide?'OFF':'ON'),null,null,tcToggle,{fs:11});
 btn(x0+438,4,90,22,'やめる',null,null,()=>{leaveMatch('title');},{fs:11,col:'rgba(90,40,20,.85)'});}
function leaveMatch(to){pracRestore();if(prac&&to==='setup'){nPl=1;cur=1;}paused=false;cntd=null;cut=null;finals=[];blocks=[];shots=[];tcRelease();state=to;}
function openHelp(){helpOpen=true;helpScroll=0;if(state==='play')paused=true;tcRelease();}
function closeHelp(){helpOpen=false;}
function overlayStep(){
 if(helpOpen){if(pressed.Escape||pressed.Enter)closeHelp();if(pressed.ArrowLeft||pressed.KeyA){helpTab=(helpTab+HELP.length-1)%HELP.length;helpScroll=0;}if(pressed.ArrowRight||pressed.KeyD){helpTab=(helpTab+1)%HELP.length;helpScroll=0;}if(keys.ArrowDown||keys.KeyS)helpScroll+=8;if(keys.ArrowUp||keys.KeyW)helpScroll-=8;}
 else if(paused){if(pressed.Escape)paused=false;if(pressed.F1)openHelp();}
}
/* ---- HUD(下のパネル): ダメージで振動 ---- */
/* 枠なしHUD: 丸いアイコン+固有技リング / 大きなダメージ数字 / 名前 / 残機 / 切り札ゲージ。原点=スロット左下(240×108) */
const HUD={nx:80,ny:-47,sx:80,sy:-27};
/* プレイヤーのテーマカラーを白に寄せた色(ゲージ用) */
function ringTint(c,k){const n=parseInt(String(c).slice(1,7),16);if(isNaN(n))return c;const m=v=>Math.round(v+(255-v)*k);return 'rgb('+m(n>>16)+','+m(n>>8&255)+','+m(n&255)+')';}
function hudGlow(x,y,rx,ry,rgb,a){ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);const g=ctx.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'rgba('+rgb+','+a+')');g.addColorStop(.55,'rgba('+rgb+','+(a*.6)+')');g.addColorStop(1,'rgba('+rgb+',0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(0,0,1,0,6.283);ctx.fill();ctx.restore();}
function hudBar(x,y,w,h,fr,fill){ctx.save();ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fillStyle='rgba(8,10,26,.6)';ctx.fill();ctx.clip();if(fr>0){ctx.fillStyle=fill;ctx.beginPath();ctx.roundRect(x,y,Math.max(h,w*fr),h,h/2);ctx.fill();ctx.fillStyle='rgba(255,255,255,.28)';ctx.fillRect(x,y,w*fr,h*.42);}ctx.restore();}
function drawHud(){
 const n=players.length,u=hudU(),pr=Math.ceil(n/hudR()),sw=W/pr,fm=mFin(),busy=finals.length>0,now=performance.now(),TP=6.283;
 players.forEach((p,i)=>{
  const hk=p.hs/.45,full=fm>0&&p.meter>=100,pc=(teamOn&&!tut)?TEAMS[p.team].c:p.col,A=p.kfx,heal=A&&A.heal>0?Math.min(1,A.heal/.4):0,hpop=A&&A.heal>0?Math.sin(Math.min(1,A.healAge/.3)*Math.PI):0;
  const hpm=hpOn(),hv=hpm?Math.max(0,hpMax()-p.dmg):p.dmg,ip=hpm?Math.ceil(hv):Math.floor(p.dmg),dp=hpm?0:Math.floor((p.dmg-ip)*10),r=hpm?Math.min(1,1-hv/hpMax()):Math.min(1,p.dmg/150);
  ctx.save();ctx.translate((i%pr)*sw+(sw-240*u)/2+120*u+p.sx*u,H-54*u-(hudR()-1-Math.floor(i/pr))*112*u+p.sy*u);ctx.rotate(p.sr);ctx.scale(u,u);ctx.translate(-120,54);
  ctx.globalAlpha=kfxDim(p)?.4:1;ctx.textBaseline='alphabetic';ctx.lineJoin='round';
  /* 文字が読めるように、輪郭のない影だけを敷く */
  hudGlow(112,-42,132,58,'6,8,24',.5);
  if(hk>0&&!heal)hudGlow(120,-60,90,42,'255,40,40',.55*hk);
  if(heal)hudGlow(120,-60,95,44,'60,255,140',.5*heal);
  /* アイコン + 固有技のクールダウンを外周リングで表示 */
  const cx=40,cy=-40,cdm=UQ[p.ch.id].cd,fr=p.ucd>0?Math.max(0,1-p.ucd/cdm):1,rdy=p.ucd<=0,danger=Math.min(1,Math.max(0,((hpm?r*150:p.dmg)-60)/90));
  if(danger>0&&!p.out&&!(p.ko>0))hudGlow(cx,cy,48,48,'255,60,60',danger*(.35+.35*Math.sin(now/(220-100*danger))));
  drawIcon(p.ch.id,cx-28,cy-28,56,pc,28);
  if(hk>0){ctx.fillStyle='rgba(255,60,60,'+(hk*.5)+')';ctx.beginPath();ctx.arc(cx,cy,28,0,TP);ctx.fill();}
  if(heal){ctx.fillStyle='rgba(70,255,150,'+(heal*.35)+')';ctx.beginPath();ctx.arc(cx,cy,28,0,TP);ctx.fill();}
  ctx.lineCap='round';ctx.lineWidth=4;ctx.strokeStyle='rgba(8,10,26,.6)';ctx.beginPath();ctx.arc(cx,cy,32.5,0,TP);ctx.stroke();
  if(fr>0){ctx.save();if(rdy){ctx.shadowColor=pc;ctx.shadowBlur=9+3*Math.sin(now/160);}ctx.strokeStyle=rdy?ringTint(pc,.45):pc;ctx.beginPath();ctx.arc(cx,cy,32.5,-Math.PI/2,-Math.PI/2+TP*fr);ctx.stroke();ctx.restore();}
  if(rdy){const bc=ringTint(pc,.45);ctx.fillStyle=bc;ctx.beginPath();ctx.arc(cx+23,cy+23,8,0,TP);ctx.fill();ctx.fillStyle='#0b2233';ctx.font='900 10px system-ui';ctx.textAlign='center';ctx.fillText('固',cx+23,cy+26.6);}
  /* ダメージ% / HP: 被弾=赤、回復=緑 */
  const mix=(a,b,k)=>a.map((v,j)=>Math.round(v+(b[j]-v)*k));
  let c=[255,Math.round(255-r*210),Math.round(255-r*230)];c=mix(c,[255,48,48],Math.min(1,hk*1.4));c=mix(c,[72,255,140],heal);
  const col='rgb('+c.join(',')+')',burn=hpm?0:(p.dmg>100?Math.min(1,(p.dmg-100)/100):0),burnt=burn>0&&!heal&&hk<=0;
  const nx=HUD.nx+p.jx,ny=HUD.ny+p.jy,kh=kfxHide(p),sfxT=hpm?' HP':'.'+dp+'%';
  ctx.textAlign='left';ctx.font='italic 900 50px system-ui';const w=ctx.measureText(String(ip)).width;
  if(!kh){ctx.save();
   if(hpop){ctx.translate(nx+w/2,ny-18);ctx.scale(1+hpop*.18,1+hpop*.18);ctx.translate(-nx-w/2,-ny+18);}
   if(burnt)burnNum(String(ip),nx,ny,burn,i,50);
   else{ctx.save();ctx.shadowColor=heal?'rgba(60,255,140,'+heal+')':'rgba(0,0,0,.45)';ctx.shadowBlur=heal?16:6;ctx.shadowOffsetY=heal?0:3;ctx.font='italic 900 50px system-ui';T2(String(ip),nx,ny,col,6);ctx.restore();}
   ctx.font='italic 900 22px system-ui';T2(sfxT,nx+w,ny,burnt?'#b08a70':col,4);ctx.restore();}
  if(heal){ctx.save();ctx.strokeStyle='#8dffb8';ctx.lineWidth=2.6;ctx.lineCap='round';
   for(let k=0;k<5;k++){const q=(now/700+k*.2)%1,x=nx+6+((k*37)%Math.max(30,w+30)),y=ny-6-q*40,s=2+(k%2)*1.5;ctx.globalAlpha=heal*Math.sin(q*Math.PI);ctx.beginPath();ctx.moveTo(x-s,y);ctx.lineTo(x+s,y);ctx.moveTo(x,y-s);ctx.lineTo(x,y+s);ctx.stroke();}
   ctx.restore();}
  /* 名前の行 */
  ctx.fillStyle=pc;ctx.beginPath();ctx.roundRect(80,-43,24,13,6.5);ctx.fill();ctx.fillStyle='#111';ctx.font='900 10px system-ui';ctx.textAlign='center';ctx.fillText('P'+(i+1),92,-33);
  const nm=(p.dummy?'ダミー':(p.nick||p.name))+(p.cpu&&!p.dummy?' CPU'+p.lv:'');
  ctx.textAlign='left';ctx.font='bold 12px system-ui';T2(nm,109,-32,'#fff',3,RULE.blk<=5?Math.min(86,227-RULE.blk*13-109):86);
  kfxBlocks(p);
  /* 残機 */
  const sx=HUD.sx,sy=HUD.sy;
  if(p.stocks>8){drawIcon(p.ch.id,sx,sy,13,p.col,6.5);ctx.font='bold 12px system-ui';ctx.textAlign='left';T2('×'+(p.stocks>=50?'∞':p.stocks),sx+17,sy+11,'#fff',3);}
  else for(let s2=0;s2<p.stocks;s2++)kfxStockIcon(p,s2);
  if(!tut&&RULE.mode===1){ctx.textAlign='right';ctx.font='bold 12px system-ui';T2(scr(p)+'pt',232,sy+11,'#ffd23f',3);ctx.textAlign='left';}
  /* 体力制は体力バー、その下に切り札ゲージ */
  if(hpm)hudBar(80,-11.5,150,3,hv/hpMax(),heal?'#48ff8c':hk>0?'#ff3030':'#5be07a');
  if(fm>0){let f;
   if(full&&!busy){const off=(now/5)%360;f=ctx.createLinearGradient(80,0,230,0);for(let q=0;q<=6;q++)f.addColorStop(q/6,'hsl('+Math.round((q*60+off)%360)+',95%,62%)');}
   else if(full)f='#8a8a8a';else{f=ctx.createLinearGradient(80,0,230,0);f.addColorStop(0,'#d98a1f');f.addColorStop(1,'#ffd23f');}
   ctx.save();if(full&&!busy){ctx.shadowColor='#ffd23f';ctx.shadowBlur=9+4*Math.sin(now/110);ctx.beginPath();ctx.roundRect(80,-6,150,5,2.5);ctx.fillStyle='#ffd23f';ctx.fill();}ctx.restore();
   hudBar(80,-6,150,5,p.meter/100,f);
   if(full){const lf=Math.max(0,UREADY-(p.urt||0)),warn=!busy&&!tut&&lf<=5&&Math.floor(now/150)%2;
    ctx.textAlign='left';ctx.font='italic 900 11px system-ui';T2(busy?'封印中':'★ 切り札 OK!'+(tut?'':' '+Math.ceil(lf)+'s'),82,-91,warn?'#ff6a6a':'#ffe27a',3);}}
  ctx.restore();
 });
 ctx.textBaseline='alphabetic';
}
function drawBanner(){
 if(state!=='play'||!finals.length||paused||helpOpen)return;
 const u=Math.min(W/960,H/540),f=finals[0],w=460*u,h=30*u,x=W/2-w/2,y=(tut?122:56)*u;
 ctx.save();ctx.fillStyle='rgba(60,18,24,.92)';ctx.beginPath();ctx.roundRect(x,y,w,h,h/2);ctx.fill();ctx.lineWidth=2*u;ctx.strokeStyle=f.own.col;ctx.stroke();
 ctx.fillStyle='#fff';ctx.font='bold '+(14*u)+'px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillText('★ P'+(f.own.i+1)+' の切り札中 ― '+(FINAL_LOCK==='all'?'全員の攻撃・切り札を封印':'他の切り札を封印'),W/2,y+h/2+1,w-20*u);ctx.restore();
}
function drawRsPlat(p){const r=p.rp,t=r.t,fade=Math.min(1,t/.2)*Math.min(1,(RS_TIME-t)/.4+.0001),blink=t>RS_TIME-1.5&&Math.floor(t*10)%2;
 ctx.save();ctx.globalAlpha=Math.max(0,fade)*(blink?.55:1);
 ctx.shadowColor='#bff4ff';ctx.shadowBlur=18;
 const g=ctx.createLinearGradient(0,r.y,0,r.y+r.h);g.addColorStop(0,'#f2fcff');g.addColorStop(1,'#7fcfe8');
 ctx.fillStyle=g;ctx.beginPath();ctx.roundRect(r.x,r.y,r.w,r.h,6);ctx.fill();ctx.shadowBlur=0;
 ctx.fillStyle=p.col;ctx.fillRect(r.x+6,r.y+r.h-4,r.w-12,3);
 const fr=Math.max(0,1-t/RS_TIME);ctx.fillStyle='rgba(255,255,255,.85)';ctx.fillRect(r.x+6,r.y+r.h+5,(r.w-12)*fr,3);
 ctx.restore();}
function drawRsAura(p){ctx.save();ctx.globalAlpha=.28+.1*Math.sin(performance.now()/120);ctx.fillStyle='#bff4ff';ctx.strokeStyle='#fff';ctx.lineWidth=2;
 ctx.beginPath();ctx.ellipse(p.x,p.y+p.h/2,p.w*.95,p.h*.78,0,0,6.283);ctx.fill();ctx.stroke();ctx.restore();}
function drawCount(){
 if(!cntd||state!=='play'||paused||helpOpen)return;
 const u=Math.min(W/960,H/540),t=cntd.t,go=t>=CNT_NUM,n=go?0:CNT_NUM-Math.floor(t),f=go?t-CNT_NUM:t%1;
 const txt=go?'GO!':String(n),col=go?'#7dffb0':n===3?'#ff6a6a':n===2?'#ffd23f':'#6ad0ff';
 const pop=1+.7*Math.pow(Math.max(0,1-f*5),2),al=go?Math.min(1,(CNT_LEN-t)*3.5):Math.min(1,(1-f)*3),sz=pop*u*(go?1.25:1);
 ctx.save();ctx.globalAlpha=Math.max(0,al);ctx.translate(W/2,H*.36);ctx.scale(sz,sz);
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 900 150px system-ui';
 ctx.shadowColor=col;ctx.shadowBlur=30;T2(txt,0,0,col,16);ctx.restore();
 if(!go&&players.length){const pl=players[Math.min(players.length-1,Math.floor(t/(CNT_NUM/players.length)))];
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='italic 900 '+(26*u)+'px system-ui';T2('P'+(pl.i+1)+'  '+(pl.nick||pl.name),W/2,H*.6,pl.col,6*u);ctx.restore();}
}
function drawOverlays(){
 drawCount();drawBanner();drawGimBanner();drawTimer();drawTeamBar();
 if(state==='play'&&!touchMode&&!paused&&!helpOpen&&gt<8&&!tut){ctx.save();ctx.font='11px system-ui';ctx.textAlign='right';ctx.fillStyle='rgba(20,30,60,.85)';ctx.fillText('Esc: ポーズ / F1: ヘルプ',W-10,58);ctx.restore();}
 if(tut&&state==='play'&&!paused&&!helpOpen)ui960(drawTutPanel);
 if(prac&&!tut&&state==='play'&&!paused&&!helpOpen&&!cntd)ui960(drawPracBar);
 if(paused&&!helpOpen){ctx.fillStyle='rgba(6,9,26,.6)';ctx.fillRect(0,0,W,H);ui960(drawPause);}
 if(helpOpen){ctx.fillStyle='rgba(6,9,26,.9)';ctx.fillRect(0,0,W,H);ui960(drawHelp);}
 if(keyCfg){ctx.fillStyle='rgba(6,9,26,.94)';ctx.fillRect(0,0,W,H);ui960(drawKeyCfg);}
 if(state!==prevSt){prevSt=state;trT=1;}
 if(trT>0)mWipe(trT);
 cv.style.cursor=(PT.x>=0&&UI.some(b=>b.w<innerWidth-2&&PT.x>=b.x&&PT.x<=b.x+b.w&&PT.y>=b.y&&PT.y<=b.y+b.h))?'pointer':'default';
}
/* ---- ポーズ ---- */
function drawPause(){
 UI.length=0;UI.push({x:0,y:0,w:innerWidth,h:innerHeight,fn:()=>{}});
 panel(WW/2-190,86,380,414,{st:'#ffd23f',top:'#ffd23f'});
 ctx.textAlign='center';ctx.font='italic 900 32px system-ui';T2('ポーズ',WW/2,132,'#ffd23f',7);
 btn(WW/2-150,150,300,46,'つづける','play_arrow','▶',()=>{paused=false;},{col:'rgba(190,140,20,.95)',fs:18,glow:'#ffd23f'});
 btn(WW/2-150,206,300,42,'ヘルプ','help','?',()=>{openHelp();},{fs:16});
 btn(WW/2-150,254,300,42,'キー設定','keyboard','K',()=>{openKeyCfg();},{fs:16});
 if(tut){btn(WW/2-150,302,300,42,'最初からやり直す','restart_alt','↻',()=>{startTutorial();},{fs:16});
  btn(WW/2-150,350,300,42,'チュートリアルをやめる','close','x',()=>{endTutorial('title');},{fs:16,col:'rgba(90,40,20,.85)'});}
 else{btn(WW/2-150,302,300,42,CP.on?'大会ボードへ(この試合は無効)':(prac?'キャラ選択へ':'ステージ選択へ'),'grid_view','▦',()=>{if(CP.on){CP.cur=null;CP.redo=false;CP.ph=CP.champ>=0?'end':'board';leaveMatch('comp');}else leaveMatch(prac?'setup':'select');},{fs:CP.on?14:16});
  btn(WW/2-150,350,300,42,'タイトルへ','home','H',()=>{leaveMatch('title');},{fs:16});}
 btn(WW/2-150,392,300,28,'タッチ操作の設定','touch_app','T',()=>{if(window.tcCfgOpen)tcCfgOpen();},{fs:13});btn(WW/2-150,424,300,28,'移動: '+(tcPad==='dp'?'十字キー':'ジョイスティック')+'(切替)','gamepad','P',tcPadToggle,{fs:13});
 ctx.font='11px system-ui';T2('Esc でつづける',WW/2,484,'#fff',3);
}
/* ---- ヘルプ ---- */
const HELP=['基本操作','攻撃・必殺技','動き・復帰','固有技・切り札','ルール','ギミック','技一覧'];
const HELP_TXT=[
 [['h','タッチ操作'],['p','タブレット・スマホでは試合中にボタンが出ます。左: 十字・ジャンプ・防御・回避 / 右: 攻撃・強攻撃・必殺(B/↑B/→B/↓B)・固有技・設置・切り札。'],
  ['h','そのほか'],['p','ブロック設置=専用キー / 防御+←→=回避ロール / 防御+必殺=派生技 / 方向+攻撃=スマッシュ。Esc=ポーズ(ヘルプ・キー設定も開けます。キー設定はプレイヤー設定画面からも) / F1=ヘルプ / 1〜4キー=人間⇔CPU切替。練習モード中: F2=ダメージ・位置リセット / F3=切り札ゲージMAX / F4=CPU静止。'],
  ['p','メニュー: ↑↓選択 ←→変更 Enter決定 Esc戻る。ステージ選択では Q/E=モード Z/X=残機 R/T=制限時間 C/V=ステージの大きさ B/N=切り札ゲージ F/G=ブロック数。']],
 [['h','通常攻撃(攻撃ボタン)'],['p','攻撃=ジャブ(空中は回転斬り) / ←→+攻撃=スマッシュ(高威力) / ↑+攻撃=打ち上げ(空中は対空斬り) / ↓+攻撃=足払い(空中はメテオキック)。'],
  ['h','必殺技(必殺ボタン)'],['p','必殺=波動弾(空中は三連弾) / ↑+必殺=昇龍撃(復帰にも) / ←→+必殺=突進(空中はドリルキック) / ↓+必殺=大地震(空中は急降下)。'],
  ['p','急降下は落ちる速さが速いほどダメージと吹っ飛びが大きくなります。足元の色が白くなったら最大威力!'],
  ['h','防御+必殺(地上)'],['p','防御を押したまま必殺: 無=気合い衝撃波(飛び道具を跳ね返す) / ↑=落雷 / ←→=ブーメラン / ↓=地雷。使うとしばらく再使用できません。'],
  ['h','防御'],['p','防御ボタンでバリア。使いすぎるとガードが割れて気絶します。防御+←→で回避ロール(一瞬無敵)。']],
 [['h','ジャンプ'],['p','空中でもう一度ジャンプすると、方向キーを入れた向きへ高い「横ジャンプ」が出ます(1回だけ)。'],
  ['h','壁つかまり'],['p','舞台の壁に向かって方向キーを入れ続けるとつかまれます。ジャンプで壁キック。握力ゲージが切れるとずり落ちます。'],
  ['h','崖つかまり'],['p','舞台の端に近づくと崖につかまり、しばらく無敵。ジャンプ=ジャンプ復帰 / 内側へ入力=はい上がり / 攻撃=はい上がり攻撃 / 下=手を離す。'],
  ['h','ブロック設置'],['p','専用の設置キー(キー設定で確認・変更できます)でブロックを置けます(最大3個、舞台の上にいると回復)。攻撃で壊れ、8秒で消えます。足場や壁に使おう。'],
  ['h','場外'],['p','赤い線(吹っ飛ばしゾーン)まで飛ばされるとミス。ダメージ%が高いほど遠くへ飛びます。空中ジャンプ・昇龍撃・壁/崖つかまりで戻りましょう。'],
   ['h','復活'],['p','ミスすると画面の上に復活し、浮いた床の上で無敵になります。ジャンプするか5秒たつと床が消えて、ゆっくり降下します。復活直後から攻撃・切り札を使えます。着地するか攻撃すると、そこから1.5秒で無敵が切れます。']],
 null,
 [['h','勝ち負け'],['p','【残機制】残機が先に0になった人の負け。最後まで残った人の勝ちです(2〜8人 / 人間は最大4人)。【タイム制】制限時間内の「KO数−落下数」が多い人の勝ち(同点は残機が多い→ダメージが少ない順)。残機は∞(無限)も選べます。ダメージ100%を超えると体が焦げます。'],
  ['h','ダメージ%'],['p','攻撃を受けると%が増え、高いほど大きく吹っ飛びます。ダメージを受けると画面下のパネルが振動して知らせます。'],
  ['h','ルール設定(ステージ選択画面)'],['p','モード: 残機制・タイム制 / 残機: 1〜10(タイム制のみ∞) / 制限時間: 1・2・3・5・10分 / ステージの大きさ: 小・標準・大・特大 / 切り札ゲージ: なし・ゆっくり・ふつう・はやい / ブロック数: 0〜10個(設置できる最大数。初期値3) / ふっとび率: ×0.5〜×2 / 開始ダメージ: 0〜150% / 連戦: 1・3・5・7試合(勝った数を数え、最後に優勝を発表。ステージは同じ・ランダム・順番)。'],
  ['h','切り札'],['p','ゲージは攻撃を当てる・受ける・時間経過でたまります(ゆっくり)。100%で切り札ボタン。切り札中は、ほかの人は切り札を使えず、全員が攻撃できません(移動・ジャンプ・防御は可能)。'],
  ['h','ステージ'],['p','126種類+ランダムステージ(8ページ)。ランダムステージは試合のたびに足場・見た目・ギミックがランダムに作られます。ステージごとにギミックがあり、選択画面の「ギミック ON/OFF」で切り替えられます。往復エレベーターなど動く足場もあります。大きいステージは広くて逃げやすい反面、決着までが長くなります。']]];
HELP_TXT.push([['h','ステージギミック'],['p','各ステージには1〜2個のギミックがあり、試合開始時に画面上部へ表示されます。ステージ選択画面でも、各ステージ名の下に名前が出ます。ギミックによるダメージは、直前に攻撃してきた人のKO扱いは変わりません。'],
 ...GIDS.flatMap(id=>[['h',GIMS[id].n],['p',GIMS[id].d]])]);
HELP_TXT[4].push(['h','チーム戦の復活'],['p','チーム戦では、人間プレイヤーの残機が0になっても、残機が2以上ある味方がいれば、その味方の残機を1つもらって復活できます(CPUは復活しません)。']);
/* ===== 技一覧タブ: 全キャラ(CPUも同じ)が使える技・行動をコードの定義から自動で並べる ===== */
HELP_TXT.push((function(){
 const o=[],H=t=>o.push(['h',t]),P=t=>o.push(['p',t]);
 const MV={
  utilt:['↑+攻撃(地上)','真上の相手を打ち上げる'],
  sweep:['↓+攻撃(地上)','低い位置を払って相手を転ばせる'],
  nair:['攻撃(空中)','空中で回転しながら連続で斬る'],
  uair:['↑+攻撃(空中)','真上を斬り上げる'],
  dair:['↓+攻撃(空中)','真下へ叩き落とすキック(当てると自分も跳ね返る)'],
  proj:['必殺(地上)','前へ波動弾を飛ばす。連続では撃てず少し間があく'],
  tri:['必殺(空中)','少し浮いて、弾を3発 扇状に撃つ'],
  up:['↑+必殺','炎をまとって真上へ飛び出して攻撃。空中では1回だけ(復帰用)'],
  dash:['←→+必殺(地上)','前へ突進して体当たり'],
  drill:['←→+必殺(空中)','斜め下へドリルのように連続で蹴り込む'],
  quake:['↓+必殺(地上)','地面を叩いて、足元まわりを衝撃で吹き飛ばす'],
  dive:['↓+必殺(空中)','一瞬止まってから急降下。落ちる速さが速いほど高威力で、着地の衝撃も大きい'],
  burst:['防御+必殺(地上)','周囲に衝撃波。飛び道具を跳ね返す(使用後しばらく再使用不可)'],
  thunder:['防御+↑+必殺','相手の足元をねらって雷を落とす(少し遅れて命中 / 再使用に間がいる)'],
  boom:['防御+←→+必殺','飛んで戻ってくるブーメラン(飛んでいる間は再び投げられない)'],
  mine:['防御+↓+必殺','足元の少し前に地雷を置く。同時に2個まで、相手が触れると爆発'] };
 const nm=k=>(SPN[k]||k).replace(/!$/,''),line=(n,i,d)=>P('・'+n+'  ['+i+']  '+d);
 H('この一覧について');
 P('CPUも含め、全キャラが使える技・行動のすべてです。キャラごとの固有技・切り札と、アイテムも下にまとめてあります。');
 H('通常攻撃(攻撃ボタン)');
 line('ジャブ','攻撃(地上)','素早く出せる小技');
 line('スマッシュ','←→+攻撃','踏み込んで放つ高威力の一撃');
 ['utilt','sweep','nair','uair','dair'].forEach(k=>line(nm(k),MV[k][0],MV[k][1]));
 line('はい上がり攻撃','崖つかまり中に攻撃','崖をのぼりながら足払いを出す');
 H('必殺技(必殺ボタン)');
 ['proj','tri','up','dash','drill','quake','dive'].forEach(k=>line(nm(k),MV[k][0],MV[k][1]));
 H('防御+必殺(地上の派生技)');
 ['burst','thunder','boom','mine'].forEach(k=>line(nm(k),MV[k][0],MV[k][1]));
 const extra=Object.keys(SPN).filter(k=>!MV[k]);
 if(extra.length){H('そのほかの技');extra.forEach(k=>line(nm(k),'―','(説明なし)'));}
 H('そのほかの行動');
 line('回避ロール','防御+←→','一瞬無敵で横へ転がる');
 line('防御','防御ボタン','バリアを張る。使いすぎるとガードが割れて気絶する');
 line('小・中・大ジャンプ','ジャンプ','ボタンを離すまでの長さで高さが変わる');
 line('横ジャンプ','空中でジャンプ+方向','方向キーを入れた向きへ高く跳ぶ(1回だけ)');
 line('壁つかまり・壁キック','壁へ向かって方向キー / ジャンプ','壁にはりつき、ジャンプで反対向きへ蹴って跳ぶ');
 line('崖つかまり','舞台の端へ近づく','ジャンプ復帰 / はい上がり / はい上がり攻撃 / 手を離す、から選べる');
 line('ブロック設置','設置キー','足場や壁になるブロックを置く(攻撃で壊れ、8秒で消える)');
 line('固有技','固有技ボタン','キャラごとの専用技(下の一覧)');
 line('切り札','ゲージ満タン+切り札ボタン','キャラごとの超必殺技(下の一覧)');
 H('固有技・切り札(キャラ別)');
 for(let i=0;i<CHARS.length;i++){
  P('■ '+CHARS[i].ja+'  固有技「'+UQ[i].n+'」…'+UQ[i].d+'(再使用 '+UQ[i].cd+'秒)');
  P('　　　切り札「'+FINAL_INFO[i].n+'」…'+FINAL_INFO[i].d);}
 H('アイテム');
 const FAM={heal:'回復',inv:'無敵',pow:'攻撃力アップ',kb:'吹っ飛ばし力アップ',spd:'スピードアップ',jmp:'ジャンプ力アップ',hvy:'吹っ飛びにくくなる',bar:'バリア',met:'切り札ゲージ',up:'残機アップ',bomb:'爆弾',frz:'凍結',shk:'雷',wnd:'風',pul:'引き寄せ',cur:'呪い',wrp:'ワープ',lch:'打ち上げ',slo:'スロー',vmp:'吸血',cn:'コイン',mys:'ミステリー',ajp:'空中ジャンプ',reg:'リジェネ',trp:'ワナ',cmb:'複合強化'};
 const fams=[];for(const d of ITEMS)if(!fams.includes(d.k))fams.push(d.k);
 for(const k of fams){H((FAM[k]||k)+'系');P(ITEMS.filter(d=>d.k===k).map(d=>d.n+'('+idesc(d)+')').join(' / '));}
 P('ステージのギミックは「ギミック」タブを見てください。');
 return o;})());

function tb(arr,x,y,mw){ctx.textAlign='left';for(const[k,t] of arr){if(k==='h'){y+=6;ctx.font='bold 16px system-ui';ctx.fillStyle='#ffd23f';ctx.fillText(t,x,y+14);y+=24;}else{ctx.font='14px system-ui';ctx.fillStyle='#e8f0ff';for(const l of wrapLines(t,mw)){ctx.fillText(l,x,y+14);y+=21;}y+=4;}}return y;}
function drawHelp(){
 UI.length=0;UI.push({x:0,y:0,w:innerWidth,h:innerHeight,fn:()=>{}});
 ctx.textAlign='center';ctx.textBaseline='alphabetic';
 ctx.font='italic 900 32px system-ui';T2('ヘルプ',WW/2,44,'#ffd23f',8);
 HELP.forEach((h,i)=>{const on=i===helpTab;btn(40+i*Math.floor(880/HELP.length),56,Math.floor(880/HELP.length)-6,34,h,null,null,()=>{helpTab=i;helpScroll=0;},{fs:14,col:on?'rgba(190,140,20,.95)':undefined,stroke:on?'#ffd23f':undefined});});
 panel(40,98,880,378,{top:'#ffd23f'});
 helpRect={x:VT.ox+48*VT.u,y:VT.oy+106*VT.u,w:864*VT.u,h:362*VT.u};
 ctx.save();ctx.beginPath();ctx.rect(48,106,864,362);ctx.clip();ctx.translate(0,-helpScroll);
 let y=110;const mw=836;
 if(helpTab===0){
  const cols=['左','右','ジャンプ','下','攻撃','防御','必殺','固有技','切り札'],ks=['l','r','u','d','a','s','b','q','z'];
  ctx.textAlign='center';ctx.font='bold 13px system-ui';ctx.fillStyle='#8ff';cols.forEach((c,i)=>ctx.fillText(c,156+i*88,y+16));
  for(let r=0;r<4;r++){const yy=y+24+r*28;ctx.fillStyle=r%2?'rgba(255,255,255,.05)':'rgba(255,255,255,.1)';ctx.fillRect(56,yy,848,26);ctx.font='bold 14px system-ui';ctx.fillStyle=COLS[r];ctx.fillText('P'+(r+1),84,yy+18);ctx.fillStyle='#fff';ks.forEach((k,i)=>ctx.fillText(kcl(KS[r][k]),156+i*88,yy+18));}
  y=tb(HELP_TXT[0],58,y+24+4*28+6,mw);
 }else if(helpTab===3){
  ctx.fillStyle='rgba(255,210,63,.14)';ctx.fillRect(56,y,848,64);ctx.fillStyle='#ffe9a0';ctx.font='bold 13px system-ui';ctx.textAlign='left';
  wrapLines('切り札: ゲージ100%でボタンを押すと発動。切り札中は他の人は切り札を使えず、全員が攻撃できません(移動・防御・ジャンプは可能)。ゲージは攻撃を当てる/受けると増えます。切り札ゲージは満タンになると虹色に光り、残り秒数が表示されます。満タンから20秒使わないとリセットされます。',830).forEach((l,i)=>ctx.fillText(l,64,y+18+i*18));
  y+=72;
  for(let i=0;i<CHARS.length;i++){drawIcon(i,58,y,34);ctx.textAlign='left';ctx.font='bold 14px system-ui';ctx.fillStyle=CHARS[i].col;ctx.fillText(CHARS[i].ja,100,y+22);
   ctx.font='bold 13px system-ui';ctx.fillStyle='#8ff';ctx.fillText('固有技 '+UQ[i].n,200,y+14);ctx.font='12px system-ui';ctx.fillStyle='#cde';ctx.fillText(UQ[i].d,200,y+31,330);
   ctx.font='bold 13px system-ui';ctx.fillStyle='#ffd23f';ctx.fillText('切り札 '+FINAL_INFO[i].n,560,y+14);ctx.font='12px system-ui';ctx.fillStyle='#cde';ctx.fillText(FINAL_INFO[i].d,560,y+31,340);y+=42;}
 }else y=tb(HELP_TXT[helpTab],58,y,mw);
 ctx.restore();
 helpMax=Math.max(0,y-468+8);helpScroll=Math.max(0,Math.min(helpMax,helpScroll));
 if(helpMax>0){const bh=362*362/(362+helpMax);ctx.fillStyle='rgba(255,255,255,.35)';ctx.beginPath();ctx.roundRect(908,106+(362-bh)*helpScroll/helpMax,5,bh,2);ctx.fill();}
 btn(WW/2-90,486,180,40,'閉じる','close','x',closeHelp,{fs:16});
 ctx.textAlign='center';ctx.font='11px system-ui';T2('←→ タブ切替 / ↑↓・ホイール・ドラッグ スクロール / Esc 閉じる',WW/2,536,'#fff',3);
}
addEventListener('wheel',e=>{if(helpOpen){helpScroll+=e.deltaY*.6;e.preventDefault();}},{passive:false});
let hdrag=null;
addEventListener('pointerdown',e=>{if(helpOpen&&helpRect&&e.clientX>=helpRect.x&&e.clientX<=helpRect.x+helpRect.w&&e.clientY>=helpRect.y&&e.clientY<=helpRect.y+helpRect.h)hdrag={y:e.clientY,s:helpScroll};});
addEventListener('pointermove',e=>{if(hdrag&&helpOpen&&helpRect)helpScroll=hdrag.s-(e.clientY-hdrag.y)*362/helpRect.h;});
addEventListener('pointerup',()=>{hdrag=null;});
/* ---- チュートリアル ---- */
const tt=(a,b)=>touchMode?a:b;
const TUT_STEPS=[
 {t:'歩く',x:()=>kn('l')+' '+kn('r')+' で左右に歩いてみよう。',chk:p=>{tut.acc=(p.ground&&Math.abs(p.vx)>150)?tut.acc+STEP:tut.acc;return tut.acc>.6;}},
 {t:'ジャンプ',x:()=>kn('u')+' でジャンプ!',chk:p=>!p.ground&&p.vy<-250&&p.jumps===1},
 {t:'空中ジャンプ',x:()=>'ジャンプ中にもう一度ジャンプ。方向を入れた向きへ高く横ジャンプします(1回だけ)。',chk:p=>!p.ground&&p.sj>0&&p.jumps===0},
 {t:'こうげき',x:()=>'青いダミーに近づいて '+kn('a')+' で攻撃!当たるとダメージ%が増えます。',chk:p=>tut.hits>tut.h0},
 {t:'スマッシュ',x:()=>tt('「強」ボタンでスマッシュ!高威力で大きく吹っ飛びます。',kn('l')+'か'+kn('r')+'を押しながら '+kn('a')+' でスマッシュ!高威力で大きく吹っ飛びます。'),chk:p=>p.smash&&p.atk>=0&&!p.sp},
 {t:'必殺技',x:()=>kn('b')+' で波動弾(空中だと三連弾)。',chk:p=>p.sp==='proj'||p.sp==='tri'},
 {t:'昇龍撃',x:()=>tt('「↑B」ボタンで昇龍撃。復帰の要!',kn('u')+'を押しながら '+kn('b')+' で昇龍撃。復帰の要になる技です。'),chk:p=>p.sp==='up'},
 {t:'防御',x:()=>kn('s')+' を押し続けてバリア。長く使うと割れて気絶します。',chk:p=>p.shOn},
 {t:'回避ロール',x:()=>tt('回避ボタンでロール(一瞬無敵)。',kn('s')+'を押しながら '+kn('l')+'か'+kn('r')+' でロール回避(一瞬無敵)。'),chk:p=>p.roll>0},
 {t:'固有技',x:()=>kn('q')+' で固有技。キャラごとに違う技が出ます。',chk:p=>p.sp==='uq'},
 {t:'ブロック',x:()=>tt('設置ボタンで足元にブロック。',kn('blk')+' でブロック設置。足場や壁になります。'),chk:p=>blocks.some(b=>b.col===p.col)},
 {t:'崖つかまり',x:()=>'舞台の端から飛び出し、端のすぐそばで落ちると崖につかまれます(外側へは入力しない)。落ちても復活できます。',chk:p=>!!p.ledge},
 {t:'壁つかまり',x:()=>'舞台の左の壁ぎわに移動しました。壁に向かって '+kn('r')+' を押し続けるとつかまれます(押さないとその場で待機します)。',
  init:p=>{const q=plats[0];p.ledge=null;p.cling=0;p.ground=false;p.x=q.x-p.w/2;p.y=q.y+46;p.vx=0;p.vy=0;p.jumps=1;p.sj=0;p.stun=0;p.atk=-1;p.sp='';p.shOn=false;p.roll=0;p.grip=PH.grip;p.ledgeCd=0;p.inv=Math.max(p.inv,1);tut.hy=p.y;},
  hold:p=>{if(!p.cling&&!p.ledge&&p.ko<=0&&!p.out&&tut.hy!==undefined){p.vy=0;p.y=tut.hy;}},
  chk:p=>!!p.cling},
 {t:'切り札',x:()=>'ゲージは攻撃を当てる/受けるとたまります。今回は満タン!'+kn('z')+' で切り札を発動しよう。',init:p=>{p.meter=100;},chk:p=>finals.some(f=>f.own===p)},
 {t:'切り札中のルール',x:()=>'切り札中は他の切り札も、全員の攻撃も封印されます。終わるまで見てみよう。',chk:p=>finals.length===0&&!cut&&tut.t>.5}];
function startTutorial(){
 if(!tutBk)tutBk={nPl,slotChar:slotChar.slice(),cpuF:cpuF.slice(),sel,RULE:Object.assign({},RULE)};
 nPl=2;slotChar[0]=0;slotChar[1]=1;cpuF[0]=false;cpuF[1]=true;sel=1;Object.assign(RULE,{stocks:99,size:1,fin:2,mode:0,inf:false,blk:3,kbm:2,hd:0,ser:0,smt:0});
 tut={step:0,t:0,ok:0,done:false,hits:0,h0:0,acc:0};
 helpOpen=false;startGame(true);players[1].dummy=true;players[1].cpu=true;
}
function endTutorial(to){
 if(tutBk){nPl=tutBk.nPl;for(let i=0;i<12;i++){slotChar[i]=tutBk.slotChar[i];cpuF[i]=tutBk.cpuF[i];}sel=tutBk.sel;Object.assign(RULE,tutBk.RULE);tutBk=null;applyPerf();}
 tut=null;paused=false;helpOpen=false;cur=0;cut=null;finals=[];blocks=[];shots=[];tcRelease();plats=scaleStage(sel,curK());setBZ();state=to||'title';
}
function tutNext(){tut.step++;tut.t=0;tut.acc=0;tut.h0=tut.hits;if(tut.step>=TUT_STEPS.length){tut.done=true;return;}const st=TUT_STEPS[tut.step];if(st.init)st.init(players[0]);}
function tutStep(rd){
 if(tut.done)return;const p=players[0],dm=players[1];
 if(dm&&dm.dmg>110)dm.dmg=50;
 tut.t+=rd;
 if(tut.ok>0){tut.ok-=rd;if(tut.ok<=0)tutNext();return;}
 {const cs=TUT_STEPS[tut.step];if(cs.hold)cs.hold(p);}
 if(TUT_STEPS[tut.step].chk(p)){tut.ok=.9;fxRing(p.x,p.y+24,60,'#6dff9a',.5,7);fxBurst(p.x,p.y+24,'#6dff9a',16,60,240,.6,4,-200);playSnd('hit1',.5,1.4);}
}
function drawTutPanel(){
 if(tut.done){panel(WW/2-250,150,500,200,{st:'#6dff9a',top:'#6dff9a'});ctx.textAlign='center';ctx.font='italic 900 30px system-ui';T2('チュートリアル完了!',WW/2,200,'#6dff9a',7);
  ctx.font='14px system-ui';T2('基本は全部マスター。ステージ選択でルールを決めて対戦しよう!',WW/2,232,'#fff',3);
  btn(WW/2-230,262,148,44,'もう一度','restart_alt','↻',()=>{startTutorial();},{fs:15});
  btn(WW/2-76,262,152,44,'対戦へ','play_arrow','▶',()=>{endTutorial('select');},{fs:16,col:'rgba(190,140,20,.95)',glow:'#ffd23f'});
  btn(WW/2+82,262,148,44,'タイトルへ','home','H',()=>{endTutorial('title');},{fs:15});return;}
 const st=TUT_STEPS[tut.step],N=TUT_STEPS.length,okk=tut.ok>0;
 panel(232,8,496,114,{st:okk?'#6dff9a':'#ffd23f',top:okk?'#6dff9a':'#ffd23f'});
 ctx.textAlign='left';ctx.font='bold 12px system-ui';T2('STEP '+(tut.step+1)+' / '+N,246,30,'#8ff',3);
 ctx.font='bold 17px system-ui';T2(okk?'✓ できた!':st.t,318,30,okk?'#6dff9a':'#ffd23f',4);
 ctx.font='13px system-ui';ctx.fillStyle='#fff';wrapLines(st.x(),466).slice(0,3).forEach((l,i)=>ctx.fillText(l,246,52+i*17));
 ctx.fillStyle='rgba(0,0,0,.5)';ctx.fillRect(246,100,300,7);ctx.fillStyle='#6dff9a';ctx.fillRect(246,100,300*(tut.step+(okk?1:0))/N,7);
 btn(560,94,82,20,'スキップ',null,null,()=>{if(!tut.ok)tutNext();},{fs:11});
 btn(648,94,70,20,'終了',null,null,()=>{endTutorial('title');},{fs:11,col:'rgba(90,40,20,.85)'});
}

reset();
/* ---- ルール編集: スクロール / 説明用GIF表示 ---- */
function riView(){const u=Math.min(innerWidth/960,innerHeight/540);return{u,ox:innerWidth/2-480*u,oy:innerHeight/2-270*u};}
addEventListener('wheel',e=>{if(state==='ruleedit'&&!itemMenu&&!helpOpen){reScroll=clampN(reScroll+e.deltaY*.6,0,reMax);e.preventDefault();}},{passive:false});
addEventListener('pointerdown',e=>{if(state==='ruleedit'&&!itemMenu&&!helpOpen){const v=riView(),x=(e.clientX-v.ox)/v.u,y=(e.clientY-v.oy)/v.u;if(x>=30&&x<=570&&y>=84&&y<=480)rdrag={y:e.clientY,s:reScroll,m:false};}});
addEventListener('pointermove',e=>{if(rdrag){const dy=e.clientY-rdrag.y;if(Math.abs(dy)>8)rdrag.m=true;if(rdrag.m){reScroll=clampN(rdrag.s-dy/riView().u,0,reMax);rdragMoved=true;}}});
addEventListener('pointerup',()=>{rdrag=null;setTimeout(()=>{rdragMoved=false;},0);});
addEventListener('pointercancel',()=>{rdrag=null;rdragMoved=false;});
addEventListener('click',e=>{if(rdragMoved){e.stopPropagation();e.preventDefault();}},true);
(function riLoop(){
 const on=RI.src&&state==='ruleedit'&&!itemMenu&&!helpOpen&&performance.now()-RI.t<250&&!RI.bad[RI.src];
 if(on){const v=riView();if(riEl.dataset.s!==RI.src){riEl.dataset.s=RI.src;riEl.src=RI.src;}
  riEl.style.left=(v.ox+RI.x*v.u)+'px';riEl.style.top=(v.oy+RI.y*v.u)+'px';riEl.style.width=(RI.w*v.u)+'px';riEl.style.height=(RI.h*v.u)+'px';riEl.style.display='block';}
 else riEl.style.display='none';
 requestAnimationFrame(riLoop);})();
requestAnimationFrame(loop);
