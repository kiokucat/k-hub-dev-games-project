/* ===== スマホ操作の拡張 (追加) =====
   ・設定パネル: レイアウト(標準/左手用)・ボタンの大きさ・透明度・移動方式(スティック浮動/固定/十字/スワイプ)
   ・追加ボタン: ↑必殺 / →必殺 / ↓必殺 / 下(すり抜け・急降下) / 強攻撃 / 回避 など、表示ON/OFF可
   ・フリック: A/Bボタンを指で弾いた方向で 強攻撃 / 必殺の方向を出し分け
   ・画面ジェスチャー: 上スワイプ=ジャンプ / 下スワイプ=下 / ダブルタップ=回避
   ・ボタン配置をドラッグで自由に移動(保存) */
(function(){
const LS='smashTcPlus',DEF={lay:0,sz:1,op:1,pad:0,ext:1,fl:1,gs:1,vib:1,hid:{},off:{}};
let S=Object.assign({},DEF,{hid:{},off:{}});
try{const o=JSON.parse(localStorage.getItem(LS)||'null');if(o)S=Object.assign(S,o,{hid:o.hid||{},off:o.off||{}});}catch(e){}
const vb=n=>{if(S.vib)vib(n);};
const save=()=>{try{localStorage.setItem(LS,JSON.stringify(S));}catch(e){}};
const SZ=[.8,1,1.25,1.5];
/* ---- CSS ---- */
const st=document.createElement('style');st.textContent=`
#tc{--bs:calc(clamp(46px,min(9vw,13vh),76px) * var(--sz,1))}
#tc .tb:not(.lk):not(.dn){opacity:var(--to,1)}#tc #dp i{opacity:var(--to,1)}
#tc .tb.hid{visibility:hidden;pointer-events:none}
.grp{position:absolute}
#gx{right:max(12px,env(safe-area-inset-right));bottom:calc(var(--hb) + var(--bs)*3 + 24px)}
#gl{left:max(12px,env(safe-area-inset-left));bottom:calc(var(--hb) + min(176px,34vh) + 12px);grid-template-columns:repeat(2,var(--bs))}
#tc.lefty #gr{right:auto;left:max(12px,env(safe-area-inset-left))}
#tc.lefty #gx{right:auto;left:max(12px,env(safe-area-inset-left))}
#tc.lefty #gl{left:auto;right:max(12px,env(safe-area-inset-right))}
#tc.lefty #dp{left:auto;right:max(14px,env(safe-area-inset-right))}
#tc.lefty #js{left:auto;right:0}
#tc.swp #js{width:62%}#tc.swp #jb{display:none}
#tc.edit .tb{outline:2px dashed #7fe6ff;touch-action:none}
#tc.edit #js,#tc.edit #dp{outline:2px dashed #7fe6ff;background:rgba(127,230,255,.1);touch-action:none}
#tc.edit #jb{opacity:.9}
#tc.edit .tb.hid{visibility:visible;opacity:.35}
#tcp{position:fixed;inset:0;z-index:30;display:none;align-items:center;justify-content:center;background:rgba(4,6,20,.72);font:14px system-ui,sans-serif;color:#fff}
#tcp.on{display:flex}
#tcp .bx{width:min(560px,94vw);max-height:92vh;overflow:auto;background:linear-gradient(180deg,rgba(40,52,118,.97),rgba(12,16,42,.98));border:2px solid #ffd23f;border-radius:16px;padding:14px 16px 16px;box-shadow:0 10px 40px #000a}
#tcp h3{margin:0 0 8px;text-align:center;font:italic 900 22px system-ui;color:#ffd23f;text-shadow:0 2px 0 #000}
#tcp .rw{display:flex;align-items:center;gap:8px;margin:7px 0;flex-wrap:wrap}
#tcp .rw>b{width:112px;font-size:13px;color:#9fe8ff}
#tcp .sg{display:flex;gap:6px;flex:1;flex-wrap:wrap}
#tcp button{font:bold 13px system-ui;color:#fff;background:linear-gradient(160deg,rgba(44,56,118,.9),rgba(12,16,40,.9));border:2px solid rgba(255,255,255,.6);border-radius:10px;padding:7px 10px;cursor:pointer;min-height:36px}
#tcp button.on{background:linear-gradient(160deg,#ffe27a,#ffb81f);color:#111;border-color:#fff}
#tcp input[type=range]{flex:1;min-width:120px}
#tcp .ft{display:flex;gap:8px;margin-top:12px}#tcp .ft button{flex:1}
#tcp small{display:block;color:#cfe;opacity:.8;margin-top:6px;font-size:11px}
#tce{position:fixed;left:50%;top:calc(8px + env(safe-area-inset-top));transform:translateX(-50%);z-index:40;display:none;gap:8px;align-items:center;background:rgba(10,14,40,.92);border:2px solid #7fe6ff;border-radius:12px;padding:6px 10px;color:#fff;font:bold 12px system-ui}
#tce.on{display:flex}#tce button{font:bold 12px system-ui;color:#111;background:#ffd23f;border:0;border-radius:8px;padding:7px 12px}
`;document.head.appendChild(st);
/* ---- 追加ボタン ---- */
const gx=document.createElement('div');gx.className='grp';gx.id='gx';gx.style.cssText='display:grid;gap:8px;grid-template-columns:repeat(3,var(--bs));grid-auto-rows:var(--bs);pointer-events:none';
const gl=document.createElement('div');gl.className='grp';gl.id='gl';gl.style.cssText='display:grid;gap:8px;grid-auto-rows:var(--bs);pointer-events:none';
tcEl.appendChild(gx);tcEl.appendChild(gl);
const EXT=[['gx','bu','arrow_upward','↑B','↑必殺'],['gx','bs','arrow_forward','→B','→必殺'],['gx','bd','arrow_downward','↓B','↓必殺'],
 ['gl','dn','arrow_downward','▼','下'],['gl','gd','shield','G','防御']];
const NAMES={blk:'設置',q:'固有技',fin:'切り札',s:'防御',sm:'強攻撃',b:'必殺',ro:'回避',u:'ジャンプ',a:'攻撃',bu:'↑必殺',bs:'→必殺',bd:'↓必殺',dn:'下',gd:'防御2'};
function bindExt(b,k){
 const dn=e=>{e.preventDefault();audioInit();touchMode=true;try{b.setPointerCapture(e.pointerId);}catch(_){}b.classList.add('dn');vb(8);
  if(k==='bu')tcmd.b='u';else if(k==='bs')tcmd.b='s';else if(k==='bd')tcmd.b='d';
  else if(k==='dn'){TS.jd=1;tsSync();}else if(k==='gd'){TS.s=1;tsSync();}};
 const up=()=>{b.classList.remove('dn');if(k==='dn'){TS.jd=0;tsSync();}else if(k==='gd'){TS.s=0;tsSync();}};
 b.addEventListener('pointerdown',dn);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('lostpointercapture',up);b.addEventListener('contextmenu',e=>e.preventDefault());}
for(const [g,k,ic,fb,lb] of EXT){const b=document.createElement('button');b.className='tb';b.dataset.k=k;b.innerHTML='<span class="ms" data-ic="'+ic+'" data-fb="'+fb+'"></span><i>'+lb+'</i>';document.getElementById(g).appendChild(b);bindExt(b,k);}
setIcons(msOK);
/* ---- 設定ボタン(試合中の右上) ---- */
const tm=document.getElementById('tm'),eb=document.createElement('button');eb.className='tb';eb.id='eb';eb.setAttribute('aria-label','タッチ設定');
eb.style.cssText='position:absolute;top:calc(8px + env(safe-area-inset-top));right:calc(max(8px,env(safe-area-inset-right)) + 150px);width:42px;height:42px;border-radius:12px';
eb.innerHTML='<span class="ms" data-ic="tune" data-fb="⚙" style="font-size:24px"></span>';tm.appendChild(eb);setIcons(msOK);
/* ---- 適用 ---- */
const allTb=()=>[...tcEl.querySelectorAll('.tb')];
const dpEl2=document.getElementById('dp');document.getElementById('js').dataset.k='js';dpEl2.dataset.k='dp';
const padKey=()=>S.pad===2?'dp':'js';
function apply(){
 tcEl.classList.toggle('lefty',S.lay===1);tcEl.classList.toggle('swp',S.pad===3);
 tcEl.style.setProperty('--sz',SZ[S.sz]);tcEl.style.setProperty('--to',S.op);
 gx.style.display=S.ext?'grid':'none';gl.style.display=S.ext?'grid':'none';
 for(const b of allTb()){const k=b.dataset.k;b.classList.toggle('hid',!!S.hid[k]);const o=S.off[k];b.style.translate=o?o[0]+'px '+o[1]+'px':'';}
 for(const k of['js','dp']){const el=document.getElementById(k),o=S.off[k];el.style.translate=o?o[0]+'px '+o[1]+'px':'';}
 /* 移動方式: 0=スティック(浮動) 1=スティック(固定) 2=十字キー 3=スワイプ */
 const want=S.pad===2?'dp':'js';if(tcPad!==want){tcPad=want;try{localStorage.setItem('smashTcPad',tcPad);}catch(e){}tcRelease();applyPad();}
 window.__tcFix=S.pad===1;
 try{if(jPid===null)jsHome();}catch(e){}
}
/* 固定スティック: 触れた位置ではなく常に左下の円を基準にする */
const jsEl2=document.getElementById('js');
jsEl2.addEventListener('pointerdown',e=>{if(!window.__tcFix||tcPad!=='js'||jPid!==e.pointerId)return;const r=jsEl2.getBoundingClientRect();
 jOx=r.left+Math.min(90,r.width*.45);jOy=r.bottom-Math.min(90,r.height*.35);jsPlace(jOx-r.left,jOy-r.top);jsMove(e);});
/* スワイプ移動: ドラッグ量で左右/上下 (jsMove流用) */
/* ---- フリック: A / B ボタン ---- */
function flick(b,k){let sx=0,sy=0,id=null;
 b.addEventListener('pointerdown',e=>{sx=e.clientX;sy=e.clientY;id=e.pointerId;});
 b.addEventListener('pointerup',e=>{if(!S.fl||id!==e.pointerId||window.__tcEdit)return;id=null;
  const dx=e.clientX-sx,dy=e.clientY-sy,L=Math.hypot(dx,dy);if(L<34)return;
  const hz=Math.abs(dx)>Math.abs(dy),dirK=hz?(dx<0?'l':'r'):(dy<0?'u':'d');
  const hold=(kk)=>{const c=TKC[kk];kd(c);setTimeout(()=>ku(c),140);};
  if(k==='a'){tcmd.sm=true;hold(dirK);}
  else if(k==='b'){if(hz){hold(dirK);tcmd.b='s';}else tcmd.b=dirK==='u'?'u':'d';}
  vb(14);});}
for(const b of allTb()){if(b.dataset.k==='a'||b.dataset.k==='b')flick(b,b.dataset.k);}
/* ---- 画面ジェスチャー(キャンバス) ---- */
let g0=null,lastTap=0;
cv.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse')return;g0={x:e.clientX,y:e.clientY,t:performance.now(),id:e.pointerId};});
cv.addEventListener('pointerup',e=>{if(!g0||g0.id!==e.pointerId)return;const g=g0;g0=null;
 if(!S.gs||state!=='play'||paused||helpOpen||tcHide||window.__tcEdit)return;
 const dx=e.clientX-g.x,dy=e.clientY-g.y,dt=performance.now()-g.t;
 if(dt<320&&Math.abs(dy)>60&&Math.abs(dy)>Math.abs(dx)*1.3){const c=dy<0?TKC.u:TKC.d;kd(c);setTimeout(()=>ku(c),110);vb(6);}
 else if(Math.hypot(dx,dy)<14&&dt<250){const n=performance.now();if(n-lastTap<300){tcmd.ro=true;vb(10);lastTap=0;}else lastTap=n;}});
/* ---- 設定パネル ---- */
const P=document.createElement('div');P.id='tcp';document.body.appendChild(P);
let wasPaused=false;
function seg(lab,key,opts,single){return '<div class="rw"><b>'+lab+'</b><div class="sg">'+opts.map((o,i)=>'<button data-k="'+key+'" data-v="'+i+'" class="'+(S[key]===i?'on':'')+'">'+o+'</button>').join('')+'</div></div>';}
function tog(lab,key,txt){return '<div class="rw"><b>'+lab+'</b><div class="sg"><button data-t="'+key+'" class="'+(S[key]?'on':'')+'">'+(S[key]?'ON':'OFF')+'</button></div><small style="margin:0;flex-basis:100%">'+txt+'</small></div>';}
function render(){
 P.innerHTML='<div class="bx"><h3>タッチ操作の設定</h3>'+
 '<div class="rw"><b>ボタン表示</b><div class="sg"><button data-a="show" class="'+(tcHide?'':'on')+'">'+(tcHide?'非表示':'表示')+'</button></div></div>'+
 seg('レイアウト','lay',['標準(右手でボタン)','左手用(左右反転)'])+
 seg('ボタンの大きさ','sz',['小','標準','大','特大'])+
 '<div class="rw"><b>透明度</b><input type="range" min="25" max="100" value="'+Math.round(S.op*100)+'" id="tcop"></div>'+
 seg('移動方式','pad',['スティック(浮動)','スティック(固定)','十字キー','スワイプ(広い範囲)'])+
 '<div class="rw"><b>'+(S.pad===2?'十字キー':'スティック')+'の位置</b><span style="font-size:12px;color:#cfe">横</span><input type="range" min="-360" max="360" value="'+((S.off[padKey()]||[0,0])[0])+'" id="tcjx"><span style="font-size:12px;color:#cfe">縦</span><input type="range" min="-260" max="160" value="'+((S.off[padKey()]||[0,0])[1])+'" id="tcjy"></div>'+
 tog('追加ボタン','ext','↑必殺・→必殺・↓必殺・下・防御(左)を表示')+
 tog('フリック','fl','A/Bボタンを弾く: A=強攻撃(方向つき) / B=上・下・横の必殺')+
 tog('画面ジェスチャー','gs','上スワイプ=ジャンプ / 下スワイプ=下 / ダブルタップ=回避')+
 tog('振動','vib','ボタンや被弾でバイブ')+
 '<div class="rw"><b>表示するボタン</b><div class="sg">'+Object.keys(NAMES).map(k=>'<button data-h="'+k+'" class="'+(S.hid[k]?'':'on')+'">'+NAMES[k]+'</button>').join('')+'</div></div>'+
 '<div class="ft"><button data-a="edit">配置をドラッグで編集</button><button data-a="reset">初期化</button><button data-a="close" class="on">閉じる</button></div>'+
 '<small>ボタンは右手/左手どちらでも使えます。スティック(十字キー)の位置はスライダーか「配置をドラッグで編集」で動かせます。</small></div>';}
P.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.k){S[b.dataset.k]=+b.dataset.v;}
 else if(b.dataset.t){S[b.dataset.t]=S[b.dataset.t]?0:1;}
 else if(b.dataset.h){S.hid[b.dataset.h]=!S.hid[b.dataset.h];}
 else if(b.dataset.a==='show'){tcToggle();}
 else if(b.dataset.a==='reset'){S=Object.assign({},DEF,{hid:{},off:{}});}
 else if(b.dataset.a==='close'){closeP();return;}
 else if(b.dataset.a==='edit'){startEdit();return;}
 save();apply();render();});
P.addEventListener('input',e=>{if(e.target.id==='tcop'){S.op=+e.target.value/100;save();apply();}
 else if(e.target.id==='tcjx'||e.target.id==='tcjy'){const k=padKey(),o=S.off[k]||[0,0];S.off[k]=e.target.id==='tcjx'?[+e.target.value,o[1]]:[o[0],+e.target.value];save();apply();}});
function openP(){if(state==='play'&&!paused&&!helpOpen){paused=true;wasPaused=true;tcRelease();}else wasPaused=false;render();P.classList.add('on');}
function closeP(){P.classList.remove('on');if(wasPaused&&!window.__tcEdit){paused=false;wasPaused=false;}}
window.tcCfgOpen=openP;eb.addEventListener('click',openP);
/* ---- 配置編集 ---- */
const bar=document.createElement('div');bar.id='tce';bar.innerHTML='<span>ボタン・スティックをドラッグして移動</span><button id="tcer">位置リセット</button><button id="tced">完了</button>';document.body.appendChild(bar);
let eint=null,drag=null;
function startEdit(){P.classList.remove('on');window.__tcEdit=true;tcEl.classList.add('edit');bar.classList.add('on');
 eint=setInterval(()=>{tcEl.classList.add('on');},80);tcEl.classList.add('on');}
function endEdit(){window.__tcEdit=false;clearInterval(eint);tcEl.classList.remove('edit');bar.classList.remove('on');save();openP();}
document.getElementById('tced').onclick=endEdit;
const eIv=()=>{try{jsHome();}catch(e){}};
document.getElementById('tcer').onclick=()=>{S.off={};save();apply();};
tcEl.addEventListener('pointerdown',e=>{if(!window.__tcEdit)return;const b=e.target.closest('.tb,#js,#dp');if(!b)return;e.preventDefault();e.stopPropagation();
 const o=S.off[b.dataset.k]||[0,0];drag={b,x:e.clientX,y:e.clientY,ox:o[0],oy:o[1],id:e.pointerId};try{b.setPointerCapture(e.pointerId);}catch(_){}} ,true);
tcEl.addEventListener('pointermove',e=>{if(!drag||drag.id!==e.pointerId)return;const nx=Math.round(drag.ox+e.clientX-drag.x),ny=Math.round(drag.oy+e.clientY-drag.y);const lim=drag.b.id==='js'||drag.b.id==='dp',cx=lim?Math.max(-360,Math.min(360,nx)):nx,cy=lim?Math.max(-260,Math.min(160,ny)):ny;S.off[drag.b.dataset.k]=[cx,cy];drag.b.style.translate=cx+'px '+cy+'px';},true);
['pointerup','pointercancel'].forEach(n=>tcEl.addEventListener(n,e=>{if(drag&&drag.id===e.pointerId){drag=null;save();eIv();}},true));
/* 編集中は本来のボタン動作(pointerdown)を止める */
tcEl.addEventListener('pointerdown',e=>{if(window.__tcEdit)e.stopImmediatePropagation();},true);
apply();
})();
