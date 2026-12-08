/* ===== 自動生成ステージ(42面) ===== */
const GEN_STY=[];let GEN_T=null;
(function(){
 const T=GEN_T=[['朝焼け',th('#ffb38a','#ffd9b0','#fff1de','#c98f8a','#e69a6a'),['grass','dirt','stone','plank']],
  ['深緑',th('#3d8f5a','#9fd88f','#e0f7c8','#2e6a46','#2f8f6a'),['moss','brick','stone','plank']],
  ['氷雪',th('#a8d8f5','#e8f6ff','#ffffff','#9fb8cc','#bcd9ea'),['snow','ice','stone','ice']],
  ['砂塵',th('#f3c27a','#ffe3a8','#fff3d4','#c9955a','#d9a35e'),['sand','sandstone','sandstone','sandstone']],
  ['灼熱',th('#2a0808','#8a2208','#ff7a2a','#3a1008','#d9430f'),['basalt','basalt','magma','stone']],
  ['星空',th('#04051a','#1b1b5a','#4a2a8a','#1a1650','#0e1244',1),['dusk','dusk','basalt','metal']],
  ['雲上',th('#7fb8ff','#d6ecff','#ffffff','#a8c8ee','#8fc0f0'),['cloud','cloud','cloud','cloud']],
  ['機械',th('#4a3b30','#8a6a4a','#c9a06a','#5a4636','#7a5a3a'),['metal','metal','metal','metal']],
  ['桜',th('#ffc4e0','#fff0f5','#ffffff','#c9a0b8','#f0a0c0'),['grass','dirt','brick','plank']],
  ['深海',th('#0a3d6b','#1d78a8','#4fc3d9','#14507a','#0f6fa0'),['ice','ice','stone','ice']],
  ['黄昏',th('#3a2a5a','#c0587a','#ffb877','#4a2f5e','#b44a6a'),['brick','stone','stone','brick']],
  ['夜城',th('#0b1030','#2a2f6b','#4b4a8a','#2a2f5a','#1c2a5e',1),['brick','brick','stone','metal']],
  ['紅葉',th('#d98a4a','#f3c88a','#fff0d0','#a8643a','#c9803a'),['grass','dirt','brick','plank']],
  ['虹色',th('#ff9ad5','#ffe29a','#a0ffe1','#b58ce0','#7fd0e8'),['cloud','cloud','cloud','cloud']]];
 const N=['十字路','回廊','階段','双子塔','浮島群','大橋','渓谷','祭壇','頂上','迷宮','広場','滑走路','空中庭園','地下道'];
 let sd=12345;const R=()=>{sd=(sd*1664525+1013904223)>>>0;return sd/4294967296;};
 for(let i=0;i<42;i++){
  const ti=i%14,ni=(i*3+((i/14)|0))%14,t=T[ti];
  const mw=Math.round((240+R()*420)/10)*10,main={x:Math.round(480-mw/2),y:R()<.5?410:420,w:mw};
  const rows=[340,270,200,130],soft=[],sym=R()<.6;
  rows.forEach((y,ri)=>{if(ri>1&&R()<.3)return;const w=Math.round((100+R()*90)/10)*10,x=Math.round(40+R()*(880-w-80));
   const mv=R()<.22;
   const mk=(x0,ph)=>mv?{bx:x0,y,w,mx:Math.round(90+R()*140),sp:+(0.8+R()*.7).toFixed(2),ph}:{x:x0,y,w};
   if(sym&&x+w/2!==480){soft.push(mk(x,0));soft.push(mk(Math.round(960-x-w),3.14));}else soft.push(mk(x,R()*6));});
  STAGES.push(S(t[0]+'の'+N[ni],t[1],main,soft));GEN_STY.push(t[2]);
 }
})();

let plats=STAGES[0].plats;
const STARS=Array.from({length:140},(_,i)=>[(i*977%4800)-1700,(i*613%700)-450,1+i%3]);
let cpuF=[false,true,true,true,true,true,true,true,true,true,true,true];
/* ハット(空中防御で投げるアイテム)のON/OFF: プレイヤー(スロット)ごと */
const hatOn=Array(12).fill(true);
try{const sv=JSON.parse(localStorage.getItem('smashHat')||'null');if(Array.isArray(sv))sv.slice(0,12).forEach((v,i)=>{if(v===false)hatOn[i]=false;});}catch(e){}
function hatTog(i){hatOn[i]=!hatOn[i];try{localStorage.setItem('smashHat',JSON.stringify(hatOn));}catch(e){}}
const KS=[
 {l:'KeyA',r:'KeyD',u:'KeyW',d:'KeyS',a:'KeyF',s:'KeyG',b:'KeyH',q:'KeyR',z:'KeyT',blk:'KeyE'},
 {l:'ArrowLeft',r:'ArrowRight',u:'ArrowUp',d:'ArrowDown',a:'Comma',s:'Period',b:'Slash',q:'KeyM',z:'KeyN',blk:'KeyB'},
 {l:'KeyJ',r:'KeyL',u:'KeyI',d:'KeyK',a:'KeyU',s:'KeyO',b:'KeyP',q:'KeyY',z:'Semicolon',blk:'BracketLeft'},
 {l:'Numpad4',r:'Numpad6',u:'Numpad8',d:'Numpad5',a:'Numpad1',s:'Numpad2',b:'Numpad3',q:'Numpad7',z:'Numpad9',blk:'Numpad0'}];
const KACT=[['l','左'],['r','右'],['u','上 / ジャンプ'],['d','下'],['a','攻撃'],['s','防御'],['b','必殺'],['q','固有技'],['blk','ブロック設置'],['z','切り札'],['sm','強攻撃'],['ro','回避ロール'],['bu','↑必殺(昇龍)'],['bs','→必殺(突進)'],['bd','↓必殺(地震)']];
const KOPT=new Set(['sm','ro','bu','bs','bd']);
KS.forEach(o=>{for(const a of KOPT)o[a]='';});
const KDEF=KS.map(o=>Object.assign({},o));
try{const sv=JSON.parse(localStorage.getItem('smashKeys')||'null');
 if(Array.isArray(sv)){const T=KS.map(o=>Object.assign({},o));
  sv.forEach((o,i)=>{if(!T[i]||!o)return;for(const[a] of KACT)if(typeof o[a]==='string'&&o[a].length<24)T[i][a]=o[a];});
  const all=T.flatMap(o=>KACT.map(([a])=>o[a])).filter(c=>c);
  if(new Set(all).size===all.length)T.forEach((o,i)=>Object.assign(KS[i],o));}}catch(e){}
const CHARS=[
 {id:0,name:'RED',ja:'鍛冶屋',col:'#ff5a5f',spd:1,jmp:1,wt:1,pow:1},
 {id:1,name:'BLUE',ja:'漁師',col:'#4db8ff',spd:1.2,jmp:1.05,wt:.85,pow:.9},
 {id:2,name:'GREEN',ja:'木こり',col:'#5fd97a',spd:.85,jmp:.95,wt:1.25,pow:1.15},
 {id:3,name:'YELLOW',ja:'鉱夫',col:'#ffd23f',spd:1.05,jmp:1.15,wt:.9,pow:.95},
 {id:4,name:'PURPLE',ja:'錬金術師',col:'#b46bff',spd:.9,jmp:.95,wt:1.1,pow:1.3},
 {id:5,name:'ORANGE',ja:'爆破技師',col:'#ff9d2e',spd:1.1,jmp:1,wt:1,pow:1.05},
 {id:6,name:'CYAN',ja:'氷の探検家',col:'#38e0d0',spd:1,jmp:1.2,wt:.8,pow:.85},
 {id:7,name:'PINK',ja:'農家',col:'#ff7ac8',spd:1.15,jmp:1,wt:.95,pow:1},
 {id:8,name:'KNIGHT',ja:'騎士',col:'#c3ccd9',spd:.85,jmp:.9,wt:1.3,pow:1.1},
 {id:9,name:'NINJA',ja:'忍者',col:'#3d4a6b',spd:1.3,jmp:1.2,wt:.8,pow:.85},
 {id:10,name:'PIRATE',ja:'海賊',col:'#b33a3a',spd:1,jmp:1,wt:1.1,pow:1.15},
 {id:11,name:'DOCTOR',ja:'医者',col:'#a7f3d0',spd:1,jmp:1,wt:.9,pow:.85},
 {id:12,name:'BARD',ja:'吟遊詩人',col:'#f0abfc',spd:1.1,jmp:1.1,wt:.9,pow:.9},
 {id:13,name:'ARCHER',ja:'狩人',col:'#84cc16',spd:1.15,jmp:1.1,wt:.9,pow:1},
 {id:14,name:'WIZARD',ja:'魔法使い',col:'#6366f1',spd:.85,jmp:.9,wt:.85,pow:1.25},
 {id:15,name:'CHEF',ja:'料理人',col:'#d4a373',spd:.95,jmp:.95,wt:1.15,pow:1.15},
 {id:16,name:'MAGMAN',ja:'マグマン',col:'#ff6a1a',spd:.9,jmp:.95,wt:1.2,pow:1.15},
 {id:17,name:'ICEMAN',ja:'アイスマン',col:'#8fe3ff',spd:1.1,jmp:1.05,wt:.9,pow:1},
 {id:18,name:'KOMAN',ja:'コマン',col:'#e0402f',spd:1.15,jmp:1,wt:.9,pow:1.05}];
const COLS=CHARS.map(c=>c.col);
const PC=['#ff5a5f','#4db8ff','#5fd97a','#ffd23f','#b46bff','#ff9d2e','#38e0d0','#ff7ac8','#ffffff','#a3e635','#c08457','#94a3b8'];
const TEAMS=[{n:'赤',c:'#ff5a5f'},{n:'青',c:'#4db8ff'},{n:'緑',c:'#5fd97a'},{n:'黄',c:'#ffd23f'}];
let teamOn=false;const slotTeam=[0,1,0,1,0,1,0,1,2,2,2,2],cpuLv=Array(12).fill(5);
const tmOf=p=>(teamOn&&!tut)?p.team:p.i,ally=(a,b)=>teamOn&&!tut&&a!==b&&a.team===b.team;
function autoTeam(){const nt=nPl>=9?3:2;for(let i=0;i<12;i++)slotTeam[i]=i%nt;}
const KP=[0,1,2,3].map(j=>{const o={};for(const[a,c]of[['l','l'],['r','r'],['u','u'],['d','d'],['a','a'],['s','s'],['b','b'],['q','q'],['z','z'],['blk','k']])o[a]='Pd'+j+c;return o;});
const padS=[];
let padOK=true;
function padPoll(){if(!padOK)return;let gp=[];try{gp=navigator.getGamepads?navigator.getGamepads():[];}catch(e){padOK=false;return;}for(let n=0;n<8;n++){const g=gp[n];if(!g&&!padS[n])continue;const k=n<4?KS[n]:KP[n-4];
 const b=i=>!!(g&&g.buttons[i]&&g.buttons[i].pressed),ax=g?g.axes[0]||0:0,ay=g?g.axes[1]||0:0;
 const s={l:b(14)||ax<-.5,r:b(15)||ax>.5,u:b(12)||b(3)||ay<-.6,d:b(13)||ay>.6,a:b(0),s:b(6)||b(7)||b(4),b:b(1),q:b(2),blk:b(8),z:b(5)};
 for(const a in s){const c=k[a];if(!c)continue;const on=!!s[a],was=!!(padS[n]&&padS[n][a]);if(on&&!was){if(!keys[c])pressed[c]=true;keys[c]=true;}else if(!on&&was)keys[c]=false;}
 padS[n]=s;}}
let hstop=0,kz=null,endPend=null,RES=null;
let nPl=4,cur=0,uploadTarget=0;const slotChar=[0,1,2,3,4,5,6,7,0,1,2,3],charImg={};
const slotName=Array(12).fill('');
try{const sv=JSON.parse(localStorage.getItem('smashNames')||'[]');if(Array.isArray(sv))sv.slice(0,12).forEach((v,i)=>{if(typeof v==='string')slotName[i]=v.slice(0,8);});}catch(e){}
function renameSlot(i){let v;try{v=prompt('名札の名前(8文字まで / 空欄で自動名に戻す)',slotName[i]||'');}catch(e){return;}
 for(const k in keys)keys[k]=false;if(v===null)return;v=v.trim().slice(0,8);slotName[i]=v;
 try{localStorage.setItem('smashNames',JSON.stringify(slotName));}catch(e){}if(players&&players[i])players[i].nick=v;}
const UREADY=20;/* 切り札ゲージ: 満タンから使わずにこの秒数たつとリセット */
function lumOf(c){const n=parseInt(c.slice(1,7),16);return(.299*(n>>16)+.587*(n>>8&255)+.114*(n&255))/255;}
const VTOP={};
/* キャラ(足元)から頭のてっぺんまでの高さ。3D/画像/ブロックモデルで自動調整 */
function modelTop(p){const id=p.ch.id,md=charModel[id],im=charImg[id];
 if(md&&gr)return 66*md.scl;
 if(im&&im.img.complete&&im.img.naturalWidth){let h=64,w=im.img.naturalWidth/im.img.naturalHeight*h;if(w>90)h=h*90/w;return h;}
 let v=VTOP[id];if(v===undefined){v=0;const M=MODELS[id];for(const k in M)for(const b of M[k].bx)v=Math.max(v,b.y+b.h);v+=2;VTOP[id]=v;}
 return v;}
function nameTag(p,top){
 const t=p.nick||(p.cpu?'CPU':'P'+(p.i+1)),bg=(teamOn&&!tut)?TEAMS[p.team].c:p.col;
 ctx.font='bold 11px system-ui';ctx.textAlign='center';ctx.textBaseline='middle';
 const w=Math.max(26,Math.ceil(ctx.measureText(t).width)+12),h=15,x=p.x-w/2,y=top-4-h;
 ctx.fillStyle=bg;ctx.beginPath();ctx.roundRect(x,y,w,h,5);ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(0,0,0,.75)';ctx.stroke();
 ctx.fillStyle=lumOf(bg)>.62?'#111':'#fff';ctx.fillText(t,p.x,y+h/2+.5);ctx.textBaseline='alphabetic';return y;}
try{const sv=JSON.parse(localStorage.getItem('smashImgs')||'{}');for(const id in sv){const im=new Image();im.src=sv[id];charImg[id]={img:im,url:sv[id]};}}catch(e){}
function saveImgs(){try{const o={};for(const id in charImg)o[id]=charImg[id].url;localStorage.setItem('smashImgs',JSON.stringify(o));}catch(e){}}
const fileIn=document.createElement('input');fileIn.type='file';fileIn.accept='image/*,.glb';
fileIn.onchange=()=>{const f=fileIn.files[0];if(!f)return;
if(/\.glb$/i.test(f.name)){loadGlbFile(f,uploadTarget);fileIn.value='';return;}
const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{
 const s=Math.min(1,160/im.naturalHeight),c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));
 c.getContext('2d').drawImage(im,0,0,c.width,c.height);const url=c.toDataURL('image/png'),i2=new Image();i2.src=url;
 charImg[uploadTarget]={img:i2,url};saveImgs();};im.src=r.result;};r.readAsDataURL(f);fileIn.value='';};
const charModel={};let gr=null,gscene,gcam,curRoot=null,threeP=null;
function loadScript(src){return new Promise((res,rej)=>{const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=rej;document.head.appendChild(s);});}
function ensureThree(){if(!threeP)threeP=loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/build/three.min.js').then(()=>loadScript('https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/loaders/GLTFLoader.js')).then(()=>{
 const c=document.createElement('canvas');gr=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});
 gr.setSize(192,192,false);gr.setClearColor(0x000000,0);gr.outputEncoding=THREE.sRGBEncoding;
 gscene=new THREE.Scene();gscene.add(new THREE.HemisphereLight(0xffffff,0x556677,1.1));
 const dl=new THREE.DirectionalLight(0xffffff,.9);dl.position.set(2,3,4);gscene.add(dl);
 gcam=new THREE.OrthographicCamera(-.8,.8,.8,-.8,.1,20);gcam.position.set(0,.5,5);gcam.lookAt(0,.5,0);});return threeP;}
function loadModel(id,buf){ensureThree().then(()=>{new THREE.GLTFLoader().parse(buf,'',g=>{
 const root=new THREE.Group(),m=g.scene;root.rotation.order='ZYX';root.add(m);const limbs=rigLimbs(m);
 const bb=new THREE.Box3().setFromObject(m),sz=bb.getSize(new THREE.Vector3()),ct=bb.getCenter(new THREE.Vector3()),k=1/(sz.y||1);
 m.scale.multiplyScalar(k);m.position.set(-ct.x*k,-bb.min.y*k,-ct.z*k);
 let mixer=null;if(g.animations&&g.animations.length){mixer=new THREE.AnimationMixer(m);mixer.clipAction(g.animations[0]).play();}
 charModel[id]={root,mixer,yawOff:0,scl:1,limbs};},()=>alert('3Dモデルを読み込めませんでした(.glbのみ対応)'));}).catch(()=>alert('three.jsを読み込めませんでした'));}
function rigLimbs(m){
 const ALI={head:['head'],right_arm:['rightarm','armr','rarm'],left_arm:['leftarm','arml','larm'],right_leg:['rightleg','legr','rleg'],left_leg:['leftleg','legl','lleg']},found={},L={};
 m.updateMatrixWorld(true);
 m.traverse(o=>{const n=(o.name||'').toLowerCase().replace(/[^a-z]/g,'');for(const k in ALI)if(!found[k]&&ALI[k].includes(n))found[k]=o;});
 const wc=new THREE.Box3().setFromObject(m).getCenter(new THREE.Vector3());
 for(const k in found){const o=found[k],par=o.parent;if(!par)continue;
  const bb=new THREE.Box3().setFromObject(o),c=bb.getCenter(new THREE.Vector3());
  const jw=new THREE.Vector3(c.x,k==='head'?bb.min.y:bb.max.y,c.z),pv=new THREE.Group();
  pv.position.copy(par.worldToLocal(jw));pv.userData.side=Math.sign(c.x-wc.x)||1;
  par.add(pv);pv.add(o);o.position.sub(pv.position);L[k]=pv;}
 return L;
}
function posePlayer(md,p){
 const L=md.limbs;if(!L)return;
 for(const k in L)L[k].rotation.set(0,0,0);
 const t=performance.now()/1000,sp=Math.min(1,Math.abs(p.vx)/260);
 let ra=0,la=0,rl=0,ll=0,az=0;
 if(p.stun>0){const w=Math.sin(t*28)*.35;ra=-1.2+w;la=-1.2-w;az=.9;rl=.5-w;ll=-.5+w;}
 else if(p.atk>=0){if(!p.sp){const a=atkPose(p);ra=a.ra;la=a.la;rl=a.rl;ll=a.ll;}else{const k=Math.min(1,p.atk/(p.smash?.6:.3)),s=Math.sin(k*Math.PI);ra=-1.9*s;la=-.5*s;rl=.3*s;ll=-.3*s;}}
 else if(p.ledge||p.cling){ra=la=-2.7;}
 else if(!p.ground){ra=-.5;la=-.5;az=.6;rl=.5;ll=-.4;}
 else if(p.shOn){ra=-.9;la=-.9;}
 else{const sw=Math.sin(p.wt||0)*.9*sp,b=Math.sin(t*2)*.04*(1-sp);ra=sw+b;la=-sw-b;rl=-sw;ll=sw;}
 const set=(n,x,z)=>{const q=L[n];if(q){q.rotation.x=x;q.rotation.z=(z||0)*q.userData.side;}};
 set('right_arm',ra,az);set('left_arm',la,az);set('right_leg',rl,0);set('left_leg',ll,0);
 if(L.head)L.head.rotation.x=p.atk>=0?0:Math.sin((p.wt||0)*2)*.04*sp;
}
function drawModel(md,p){
 const yw=p.yaw===undefined?p.face*.95:p.yaw;
 if(curRoot!==md.root){if(curRoot)gscene.remove(curRoot);gscene.add(md.root);curRoot=md.root;}
 md.root.rotation.set(0,yw+md.yawOff,0);md.root.scale.setScalar(md.scl);
 posePlayer(md,p);gr.render(gscene,gcam);
 const S=106;ctx.drawImage(gr.domElement,p.x-S/2,p.y+p.h-33-S/2,S,S);
}
