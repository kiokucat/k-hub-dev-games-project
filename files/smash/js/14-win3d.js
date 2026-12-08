/* ===== 3D勝利演出(追加) =====
   three.js で表彰台+勝者のブロックモデルを3Dで描く(カメラが回り込み、紙吹雪が舞う)。
   読み込んだ3Dモデル(.glb)・画像キャラにも対応。three.jsが使えない/軽量モード2のときは従来の2D演出。 */
(function(){
const TAU=Math.PI*2,hs=n=>{const v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v);};
const hook=(n,mk)=>{try{const o=window[n];if(typeof o==='function')window[n]=mk(o);}catch(e){}};
let R3=null,failed=false,loading=false,S=null;
function init(){
 if(R3||failed||loading)return;loading=true;
 ensureThree().then(()=>{
  const c=document.createElement('canvas');
  R3=new THREE.WebGLRenderer({canvas:c,alpha:true,antialias:true,preserveDrawingBuffer:true});
  R3.setClearColor(0x000000,0);R3.outputEncoding=THREE.sRGBEncoding;loading=false;
 }).catch(()=>{failed=true;loading=false;});
}
function disposeScene(){
 if(!S)return;
 for(const g of S.own.geo)g.dispose();for(const m of S.own.mat)m.dispose();for(const t of S.own.tex)t.dispose();
 for(const r of S.glb){try{r.parent&&r.parent.remove(r);}catch(e){}}
 if(S.glb.length)try{curRoot=null;}catch(e){}
 S=null;}
const own=()=>({geo:[],mat:[],tex:[]});
function mkBox(o,w,h,d,col,edge){
 const g=new THREE.BoxGeometry(w,h,d),m=new THREE.MeshLambertMaterial({color:col});o.geo.push(g);o.mat.push(m);
 const mesh=new THREE.Mesh(g,m);
 if(edge){const eg=new THREE.EdgesGeometry(g),em=new THREE.LineBasicMaterial({color:0x140c18,transparent:true,opacity:.35});o.geo.push(eg);o.mat.push(em);mesh.add(new THREE.LineSegments(eg,em));}
 return mesh;}
/* ブロックモデル(MODELS)を3Dに組み立てる。pv=関節位置。人形の各パーツをGroupにして動かせるようにする */
function buildVox(o,id){
 const M=MODELS[id],root=new THREE.Group(),parts={};
 for(const name of ORDER){const part=M[name],pv=part.pv,gp=new THREE.Group();gp.position.set(pv[0],pv[1],pv[2]);
  for(const b of part.bx){
   const m=mkBox(o,b.w,b.h,b.d,b.c,true);m.position.set(b.x-pv[0],b.y+b.h/2-pv[1],b.z-pv[2]);gp.add(m);
   if(b.dec)for(const d of b.dec){
    if(d[0]==='f'){const g=new THREE.PlaneGeometry(d[3],d[4]),mt=new THREE.MeshLambertMaterial({color:d[5]});o.geo.push(g);o.mat.push(mt);
     const pl=new THREE.Mesh(g,mt);pl.position.set(b.x-b.w/2+d[1]+d[3]/2-pv[0],b.y+b.h-d[2]-d[4]/2-pv[1],b.z+b.d/2+.07-pv[2]);gp.add(pl);}
    else if(d[0]==='t'){const g=new THREE.PlaneGeometry(d[3],d[4]),mt=new THREE.MeshLambertMaterial({color:d[5]});o.geo.push(g);o.mat.push(mt);
     const pl=new THREE.Mesh(g,mt);pl.rotation.x=-Math.PI/2;pl.position.set(b.x-b.w/2+d[1]+d[3]/2-pv[0],b.y+b.h+.07-pv[1],b.z-b.d/2+d[2]+d[4]/2-pv[2]);gp.add(pl);}}
  }
  root.add(gp);parts[name]=gp;}
 return {root,parts,kind:'vox',h:58};}
function buildChar(o,id,glbList){
 const md=charModel[id],im=charImg[id];
 if(md&&typeof gr!=='undefined'&&gr){const g=new THREE.Group();md.root.rotation.set(0,0,0);md.root.scale.setScalar(md.scl);g.add(md.root);glbList.push(md.root);return {root:g,kind:'glb',md,h:1};}
 if(im&&im.img.complete&&im.img.naturalWidth){const t=new THREE.Texture(im.img);t.needsUpdate=true;o.tex.push(t);
  const asp=im.img.naturalWidth/im.img.naturalHeight,g=new THREE.PlaneGeometry(asp,1),m=new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.05,side:THREE.DoubleSide});o.geo.push(g);o.mat.push(m);
  const mesh=new THREE.Mesh(g,m);mesh.position.y=.5;const gp=new THREE.Group();gp.add(mesh);return {root:gp,kind:'img',h:1};}
 return buildVox(o,id);}
function buildScene(R,wc,players){
 disposeScene();
 const o=own(),scene=new THREE.Scene(),glb=[],col=new THREE.Color(wc);
 scene.add(new THREE.HemisphereLight(0xffffff,0x556688,.95));
 const dl=new THREE.DirectionalLight(0xffffff,.85);dl.position.set(3,6,6);scene.add(dl);
 const pl=new THREE.PointLight(col,.9,30);pl.position.set(0,5,3);scene.add(pl);
 const n=players.length,pw=n>1?2.2*n+1.2:3.2;
 /* 表彰台 */
 const pg=new THREE.CylinderGeometry(pw*.62,pw*.7,.5,48),pm=new THREE.MeshLambertMaterial({color:0x1b2250});o.geo.push(pg);o.mat.push(pm);
 const pod=new THREE.Mesh(pg,pm);pod.position.y=-.25;scene.add(pod);
 const rg=new THREE.TorusGeometry(pw*.62,.06,10,72),rm=new THREE.MeshBasicMaterial({color:col});o.geo.push(rg);o.mat.push(rm);
 const ring=new THREE.Mesh(rg,rm);ring.rotation.x=Math.PI/2;ring.position.y=.02;scene.add(ring);
 /* 光の柱 */
 const bg=new THREE.CylinderGeometry(pw*.5,pw*.62,10,40,1,true),bm=new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.13,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide});o.geo.push(bg);o.mat.push(bm);
 const beam=new THREE.Mesh(bg,bm);beam.position.y=5;scene.add(beam);
 /* 勝者 */
 const H3=n>1?1.75:2.15,chars=[];
 players.forEach((p,i)=>{const c=buildChar(o,p.ch.id,glb),grp=new THREE.Group();
  const k=c.kind==='vox'?H3/c.h:c.kind==='glb'?H3:H3;c.root.scale.multiplyScalar(k);grp.add(c.root);
  grp.position.x=(i-(n-1)/2)*2.2;scene.add(grp);chars.push({c,grp,p,i});});
 /* 紙吹雪 */
 const N=LITE>=1?60:140,cg=new THREE.BoxGeometry(.14,.07,.015),cm=new THREE.MeshBasicMaterial({color:0xffffff});o.geo.push(cg);o.mat.push(cm);
 const conf=new THREE.InstancedMesh(cg,cm,N),cc=[0xffd23f,0xff5a5f,0x4db8ff,0x5fd97a,0xffffff,col.getHex()];
 for(let i=0;i<N;i++)conf.setColorAt(i,new THREE.Color(cc[i%cc.length]));
 scene.add(conf);
 const cam=new THREE.PerspectiveCamera(36,16/9,.1,60);
 S={R,scene,cam,own:o,glb,chars,conf,N,ring,beam,dummy:new THREE.Object3D(),pw,wcol:wc};}
const ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3),back=x=>{x=Math.min(1,Math.max(0,x));const c=1.70158;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);};
function animate(tt,now){
 const {chars,cam,conf,N,ring,beam,dummy}=S,n=chars.length;
 chars.forEach(({c,grp,i})=>{
  const pop=back((tt-.25-i*.12)*2.4);grp.scale.setScalar(Math.max(.001,pop));
  const bob=Math.abs(Math.sin(tt*4.4+i))*.32*Math.min(1,tt/.9);grp.position.y=bob;
  const spin=(1-ease((tt-.25-i*.12)/1.0))*TAU*2;grp.rotation.y=spin+Math.sin(tt*1.3+i)*.3;
  const w1=2.5+Math.sin(tt*9+i)*.35,w2=2.5+Math.sin(tt*9+i+1.6)*.35;
  if(c.kind==='vox'){const P=c.parts;P.armR.rotation.z=-w1;P.armL.rotation.z=w2;P.head.rotation.x=Math.sin(tt*8+i)*.06;
   P.legR.rotation.x=-bob*.8;P.legL.rotation.x=bob*.8;}
  else if(c.kind==='glb'&&c.md.limbs){const L=c.md.limbs;if(L.right_arm){L.right_arm.rotation.x=-2.8+Math.sin(tt*9)*.3;L.right_arm.rotation.z=0;}
   if(L.left_arm){L.left_arm.rotation.x=-2.8+Math.sin(tt*9+1.6)*.3;L.left_arm.rotation.z=0;}}
 });
 ring.rotation.z=tt*.8;beam.rotation.y=tt*.5;beam.material.opacity=.11+.04*Math.sin(tt*3);
 /* カメラ: 引きから寄って、左右にゆっくり回り込む */
 const d=(7.4+(n>1?n*.9:0))+(1-ease(tt/1.0))*5,ang=Math.sin(tt*.6)*.45*Math.min(1,tt/1.2);
 cam.position.set(Math.sin(ang)*d,1.35+.2*Math.sin(tt*.8),Math.cos(ang)*d);cam.lookAt(0,1.0,0);
 for(let i=0;i<N;i++){const h1=hs(i*3+1),h2=hs(i*5+2),h3=hs(i*7+3),y=7-((tt*(1.1+h1*1.6)+h2*9)%9);
  dummy.position.set((h1-.5)*10+Math.sin(tt*2+i)*.3,y,(h3-.5)*5);dummy.rotation.set(tt*(2+h1*3)+i,tt*(1+h2*2),tt*3+i);dummy.scale.setScalar(Math.min(1,tt*2));dummy.updateMatrix();conf.setMatrixAt(i,dummy.matrix);}
 conf.instanceMatrix.needsUpdate=true;
}
function can3d(){return R3&&!failed&&LITE<2&&typeof THREE!=='undefined';}
hook('finish',o=>function(){const r=o.apply(this,arguments);try{init();}catch(e){}return r;});
hook('winScene',o=>function(){
 const R=RES;if(!R||R.dr)return o();
 try{init();if(!can3d())return o();}catch(e){return o();}
 try{
  const u=Math.min(W/960,H/540),tt=Math.max(0,overT-OVS),a=Math.min(1,tt/.4),w0=R.gs[0],wc=teamOn?TEAMS[w0.t].c:w0.ps[0].col,now=performance.now();
  const ps=teamOn?w0.ps.slice(0,4):[w0.ps[0]];
  if(!S||S.R!==R||S.wcol!==wc)buildScene(R,wc,ps);
  /* 背景(2D): 暗幕 + 放射する光 */
  ctx.save();ctx.fillStyle='rgba(8,12,34,'+(.88*a)+')';ctx.fillRect(0,0,W,H);
  ctx.translate(W/2,H*.5);ctx.rotate(tt*.2);ctx.globalAlpha=.16*a;ctx.fillStyle=wc;const L=Math.max(W,H);
  for(let i=0;i<16;i++){ctx.rotate(TAU/16);ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(L,-L*.07);ctx.lineTo(L,L*.07);ctx.closePath();ctx.fill();}
  ctx.restore();
  /* 3D描画 */
  const q=LITE>=1?.5:Math.min(1,1280/Math.max(W,1)),rw=Math.max(2,Math.round(W*q)),rh=Math.max(2,Math.round(H*q));
  if(R3.domElement.width!==rw||R3.domElement.height!==rh)R3.setSize(rw,rh,false);
  S.cam.aspect=W/H;S.cam.fov=H>W?52:36;S.cam.updateProjectionMatrix();
  animate(tt,now);R3.render(S.scene,S.cam);
  ctx.save();ctx.globalAlpha=Math.min(1,tt*3);ctx.drawImage(R3.domElement,0,0,W,H);ctx.restore();
  /* WIN! 文字 */
  const sl=Math.min(1,tt/.45),ex=1-Math.pow(1-sl,3),txt=teamOn?TEAMS[w0.t].n+'チーム WIN!':'WIN!';
  ctx.save();ctx.translate(W/2-(1-ex)*W*.6,H*.17);ctx.rotate(-.05);ctx.scale(u,u);
  ctx.font='italic 900 96px system-ui';ctx.textAlign='center';ctx.lineJoin='round';ctx.lineWidth=16;ctx.strokeStyle='#111';ctx.strokeText(txt,0,0);ctx.fillStyle=wc;ctx.shadowColor=wc;ctx.shadowBlur=20;ctx.fillText(txt,0,0);ctx.restore();
  /* 名前(足元の位置に合わせる) */
  S.chars.forEach(({grp,p,i})=>{const v=new THREE.Vector3(grp.position.x,-.45,.6).project(S.cam),sx=(v.x*.5+.5)*W,sy=(-v.y*.5+.5)*H,pop=Math.min(1,Math.max(0,(tt-.4-i*.12)*3));
   if(pop<=0)return;ctx.save();ctx.globalAlpha=pop;ctx.textAlign='center';ctx.font='bold '+Math.round(26*u)+'px system-ui';T2('P'+(p.i+1)+' '+(p.nick||p.name),sx,sy,'#fff',5,190*u);ctx.restore();});
  ctx.save();ctx.globalAlpha=.7*a;ctx.textAlign='center';ctx.font='bold '+Math.round(14*u)+'px system-ui';T2('タップ / Enter でスキップ',W/2,H-24*u,'#fff',3);ctx.restore();
 }catch(e){failed=true;try{disposeScene();}catch(_){}return o();}
});
/* 次の試合に入るときは3Dシーンを片付ける */
hook('reset',o=>function(){try{disposeScene();}catch(e){}return o.apply(this,arguments);});
})();
