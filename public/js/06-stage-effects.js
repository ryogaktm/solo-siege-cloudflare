/* ================= バトルステージ（背景・足踏み・攻撃モーション） ================= */
const STAGE_THEMES=[
  {sky:['#5fb8f0','#bfe8ff'],gy:30,g:['#4aa84a','#357f38'],deco:'grass'},
  {sky:['#2a1a4a','#6a3a7a'],gy:30,g:['#3a2a4a','#261a34'],deco:'cave'},
  {sky:['#1f4a3a','#4a8a5a'],gy:30,g:['#2e5a2a','#1f4020'],deco:'forest'},
  {sky:['#1a1f3a','#4a5478'],gy:30,g:['#3e4256','#2a2d3e'],deco:'grave'},
  {sky:['#a8402a','#f0a050'],gy:30,g:['#7a5030','#5a3a22'],deco:'camp'},
  {sky:['#10142e','#2a3060'],gy:30,g:['#262a44','#171a2e'],deco:'castle'},
  {sky:['#7a1a10','#f07a30'],gy:30,g:['#3a1c14','#24100c'],deco:'volcano'},
  {sky:['#e8a868','#fbe0a0'],gy:30,g:['#a8784a','#80583a'],deco:'giants'},
  {sky:['#0c0618','#3a1048'],gy:30,g:['#2a1034','#180a20'],deco:'demon'},
  {sky:['#080408','#3a0c08'],gy:30,g:['#2a0c0c','#180606'],deco:'hell'},
];
function mixHex(a,b,t){
  const p=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
  const A=p(a),B=p(b); return '#'+A.map((v,i)=>Math.round(v+(B[i]-v)*t).toString(16).padStart(2,'0')).join('');
}
function bgSVG(idx){
  const th=STAGE_THEMES[idx]||STAGE_THEMES[0];
  const W=120,H=40; let s=1000+idx*77;
  const rnd=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  let out='';
  const R=(x,y,w,h,f)=>{ out+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"/>`; };
  const tri=(cx,by,hw,h,f)=>{ for(let r=0;r<h;r++){ const w=Math.max(1,Math.round(hw*(r+1)/h)); R(cx-w,by-h+r,w*2,1,f); } };
  for(let y=0;y<th.gy;y++) R(0,y,W,1,mixHex(th.sky[0],th.sky[1],y/th.gy));
  const d=th.deco;
  if(d==='grass'){
    [[14,6],[58,9],[96,5]].forEach(([x,y])=>{ R(x,y,12,2,'#fff'); R(x+2,y-1,8,1,'#fff'); R(x+4,y+2,6,1,'#e8f6ff'); });
    for(let x=0;x<W;x+=1){ const h=Math.round(5+3*Math.sin(x/9)+2*Math.sin(x/4.3)); R(x,th.gy-h,1,h,'#7fcf7a'); }
  }
  if(d==='cave'){
    R(86,4,8,8,'#f2e8c8'); R(88,3,4,10,'#f2e8c8'); R(85,6,10,4,'#f2e8c8');
    for(let x=2;x<W;x+=9+Math.floor(rnd()*6)){ tri(x,0,2+Math.floor(rnd()*2),5+Math.floor(rnd()*7),'#1a0f2a'); }
    for(let x=0;x<W;x+=1){ const h=Math.round(4+3*Math.sin(x/7)); R(x,th.gy-h,1,h,'#2e1e44'); }
  }
  if(d==='forest'){
    for(let x=4;x<W;x+=12+Math.floor(rnd()*6)){ const h=10+Math.floor(rnd()*8); R(x+2,th.gy-6,2,6,'#5a3a1a'); tri(x+3,th.gy-4,6,h,'#1b4a28'); tri(x+3,th.gy-4-Math.floor(h/2),5,h-3,'#256a34'); }
    for(let i=0;i<10;i++){ R(Math.floor(rnd()*W),Math.floor(rnd()*14)+2,1,1,'#d8f8a0'); }
  }
  if(d==='grave'){
    for(let i=0;i<18;i++) R(Math.floor(rnd()*W),Math.floor(rnd()*16),1,1,'#e8ecff');
    R(14,5,7,7,'#e8e8d0'); R(16,4,3,9,'#e8e8d0'); R(13,6,9,5,'#e8e8d0');
    for(let x=8;x<W;x+=16+Math.floor(rnd()*8)){ R(x,th.gy-9,6,9,'#6a7088'); R(x+1,th.gy-10,4,1,'#6a7088'); R(x+2,th.gy-7,2,1,'#3a3e50'); R(x+1,th.gy-5,4,1,'#3a3e50'); }
    for(let x=0;x<W;x+=3) R(x,th.gy-4,1,4,'#2a2c3a');
  }
  if(d==='camp'){
    R(10,5,10,10,'#ffd070'); R(8,7,14,6,'#ffd070');
    [[22,1],[64,0],[100,1]].forEach(([x])=>{ tri(x+8,th.gy,12,14,'#5a2a1c'); tri(x+8,th.gy,4,6,'#2a120c'); });
    R(80,th.gy-4,4,4,'#ffb030'); R(81,th.gy-6,2,3,'#ffe070');
  }
  if(d==='castle'){
    for(let i=0;i<22;i++) R(Math.floor(rnd()*W),Math.floor(rnd()*18),1,1,'#c8d0ff');
    R(70,10,5,5,'#cfd6ff'); R(71,9,3,7,'#cfd6ff');
    const c='#0a0c1c'; R(30,th.gy-18,60,18,c);
    [[30,10],[52,4],[80,10]].forEach(([x,t])=>{ R(x,th.gy-22-(t>8?0:6),10,22+(t>8?0:6),c); for(let k=0;k<10;k+=3) R(x+k,th.gy-24-(t>8?0:6),2,2,c); });
    R(56,th.gy-12,2,3,'#ff5040'); R(36,th.gy-14,2,3,'#ff5040'); R(84,th.gy-14,2,3,'#ff5040');
  }
  if(d==='volcano'){
    tri(30,th.gy,26,22,'#2a100c'); tri(30,th.gy-18,5,4,'#ff6a20'); tri(92,th.gy,22,16,'#3a1810');
    R(28,4,4,6,'#ff8a30'); R(29,1,2,4,'#ffc060');
    for(let i=0;i<14;i++) R(Math.floor(rnd()*W),Math.floor(rnd()*26),1,1,'#ffb060');
  }
  if(d==='giants'){
    R(92,6,12,12,'#fff4c0'); R(90,8,16,8,'#fff4c0'); R(94,4,8,16,'#fff4c0');
    [[20,22],[56,26],[92,20]].forEach(([x,h])=>{ R(x,th.gy-h,6,h,'#6a4a3a'); R(x+7,th.gy-h+2,6,h-2,'#5a3e32'); R(x-1,th.gy-h-5,9,6,'#6a4a3a'); });
    for(let x=0;x<W;x+=1){ const h=Math.round(3+2*Math.sin(x/6)); R(x,th.gy-h,1,h,'#c08c5a'); }
  }
  if(d==='demon'){
    R(40,3,22,22,'#a01028'); R(38,6,26,16,'#a01028'); R(43,1,16,26,'#a01028'); R(46,6,6,5,'#d82a40');
    for(let x=0;x<W;x+=8+Math.floor(rnd()*5)){ tri(x,th.gy,3+Math.floor(rnd()*2),10+Math.floor(rnd()*10),'#0a0410'); }
    for(let i=0;i<10;i++) R(Math.floor(rnd()*W),Math.floor(rnd()*20),1,1,'#8a4aa8');
  }
  if(d==='hell'){
    for(let x=0;x<W;x+=6){ const h=8+Math.floor(rnd()*14); tri(x+3,th.gy,4,h,'#8a1a08'); tri(x+3,th.gy,2.5,Math.round(h*.7),'#ff6a1a'); tri(x+3,th.gy,1.2,Math.round(h*.4),'#ffd060'); }
    for(let i=0;i<24;i++) R(Math.floor(rnd()*W),Math.floor(rnd()*28),1,1,'#ff8a30');
  }
  R(0,th.gy,W,H-th.gy,th.g[0]);
  for(let x=0;x<W;x+=2) R(x,th.gy,1,1,th.g[1]);
  R(0,th.gy+4,W,H-th.gy-4,th.g[1]);
  for(let i=0;i<26;i++) R(Math.floor(rnd()*W),th.gy+2+Math.floor(rnd()*(H-th.gy-3)),2,1,mixHex(th.g[0],th.g[1],.5));
  if(d==='volcano'||d==='demon'||d==='hell'){ for(let i=0;i<5;i++){ const x=Math.floor(rnd()*W); R(x,th.gy+3,4,1,'#ff6a1a'); R(x+3,th.gy+4,2,1,'#ffb040'); } }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`;
}
let stageBgIdx=-1;
function refreshStage(){
  const bg=document.getElementById('stageBg'); if(!bg) return;
  if(stageBgIdx!==stageIndex){ stageBgIdx=stageIndex; bg.innerHTML=bgSVG(WAVES[stageIndex].tier); const mo=document.getElementById('fighterMo'); if(mo) mo.classList.remove('ko','lunge','hit'); }
  { const mo=document.getElementById('fighterMo'), pl=document.getElementById('fighterPl');   // 倒れた絵が残って消えたままにならないように：生きているのに「倒れ」の印が付いていたら外す
    if(mo&&mo.classList.contains('ko')&&bossHp>0&&!waveAdvancing) mo.classList.remove('ko');
    if(pl&&pl.classList.contains('ko')&&playerHp>0) pl.classList.remove('ko'); }
  layoutBattleBg();
}

/* 戦闘画面全体の背景（空＋地面）。ステージの絵の地平線を境に、上へ空・下へ地面を画面いっぱいに広げる */
function skyDecoSVG(idx,Wd,Hd,u){
  const th=STAGE_THEMES[idx]||STAGE_THEMES[0], rows=Math.max(1,Math.ceil(Hd/u)), W=120; let s=500+idx*31;
  const rnd=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  let out=''; const R=(x,y,w,h,f,o)=>{ out+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${o?` opacity="${o}"`:''}/>`; };
  const lum=h=>{ const v=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)); return (v[0]+v[1]+v[2])/765; };
  if(lum(th.sky[0])<0.3){ for(let i=0;i<Math.round(rows*W/55);i++) R(Math.floor(rnd()*W),Math.floor(rnd()*rows),1,1,'#e8ecff',.5+rnd()*.4); }
  else { for(let i=0;i<3;i++){ const x=Math.floor(rnd()*(W-16)), y=Math.floor(rnd()*Math.max(1,rows-3)); R(x,y,12,2,'#fff',.7); R(x+2,y-1,8,1,'#fff',.7); R(x+4,y+2,6,1,'#fff',.5); } }
  return `<svg viewBox="0 0 ${W} ${rows}" preserveAspectRatio="xMidYMin slice" shape-rendering="crispEdges">${out}</svg>`;
}
function groundBgSVG(idx,Wd,Hd,u){
  const th=STAGE_THEMES[idx]||STAGE_THEMES[0], W=120, rows=Math.max(8,Math.ceil(Hd/u)); let s=2000+idx*53;
  const rnd=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; }, ri=n=>Math.floor(rnd()*n);
  let out=''; const R=(x,y,w,h,f,o)=>{ out+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${o?` opacity="${o}"`:''}/>`; };
  const c0=th.g[0], c1=th.g[1], dk=mixHex(c1,'#000000',.4), lt=mixHex(c0,'#ffffff',.16), mid=mixHex(c0,c1,.5), d=th.deco;
  for(let y=8+ri(6);y<rows;y+=20+ri(16)){ const h=2+ri(3); let x=0; while(x<W){ const w=8+ri(22); R(x,y+Math.round(Math.sin(x/9+y)*1.5),Math.min(w,W-x),h,rnd()<.5?dk:lt,.3); x+=w; } }   /* 地層 */
  for(let i=0;i<Math.round(rows*W/26);i++){ const x=ri(W), y=ri(rows); R(x,y,1+ri(3),1,rnd()<.5?dk:mid,.55); }   /* つぶつぶ */
  for(let i=0;i<Math.round(rows/16);i++){ const x=4+ri(W-12), y=6+ri(rows-10), w=3+ri(4), h=2+ri(2); R(x,y,w,h,mixHex(c1,'#808080',.35),.7); R(x+1,y-1,w-2,1,mixHex(c1,'#808080',.35),.7); R(x+1,y,w-2,1,mixHex(c1,'#ffffff',.2),.5); R(x,y+h,w,1,dk,.6); }   /* 石 */
  if(d==='grass'||d==='forest'||d==='camp'){ for(let i=0;i<4;i++){ let x=4+ri(W-8), y=4+ri(10); const len=6+ri(10); for(let k=0;k<len;k++){ R(x,y,1,1,'#4a3018',.35); y++; if(rnd()<.3) x+=rnd()<.5?-1:1; } } }   /* 木の根 */
  if(d==='grave'||d==='giants'||d==='castle'){ for(let i=0;i<Math.round(rows/22);i++){ const x=6+ri(W-18), y=8+ri(rows-14); R(x,y,8,1,'#e8e4d0',.28); R(x-1,y-1,2,3,'#e8e4d0',.28); R(x+7,y-1,2,3,'#e8e4d0',.28); } }   /* 骨 */
  if(d==='cave'||d==='demon'){ for(let i=0;i<Math.round(rows/14);i++){ const x=6+ri(W-14), y=8+ri(rows-14), c=d==='cave'?'#9a6ae0':'#e04060', h=3+ri(4); for(let r=0;r<h;r++){ const w=Math.max(1,Math.round(2*(r+1)/h)); R(x-w,y-h+r,w*2,1,c,.6); } } }   /* 水晶 */
  if(d==='volcano'||d==='hell'){ for(let i=0;i<Math.round(rows/10);i++){ let x=ri(W), y=4+ri(rows-10); const len=4+ri(8); for(let k=0;k<len;k++){ R(x,y,2,1,'#ff6a1a',.32); R(x,y,1,1,'#ffd060',.25); x+=rnd()<.5?-1:1; y++; } } }   /* 溶岩のすきま */
  if(d==='castle'){ for(let y=10;y<rows;y+=9){ for(let x=(y/9)%2?0:6;x<W;x+=12) R(x,y,11,1,dk,.35); } }   /* 石れんが */
  return `<svg viewBox="0 0 ${W} ${rows}" preserveAspectRatio="xMidYMin slice" shape-rendering="crispEdges">${out}</svg>`;
}
let _bbSig='';
function layoutBattleBg(){
  try{
    const st=document.getElementById('stage'), sky=document.getElementById('bbSky'), gr=document.getElementById('bbGround'), app=document.getElementById('appRoot');
    if(!st||!sky||!gr||!app||app.style.display==='none') return;
    const r=st.getBoundingClientRect(); if(!r.height||!r.width) return;
    const vh=window.innerHeight, vw=window.innerWidth, idx=WAVES[stageIndex]?WAVES[stageIndex].tier:0, th=STAGE_THEMES[idx]||STAGE_THEMES[0];
    const horizon=Math.round(r.bottom-r.height*0.25), top=Math.round(r.top), u=vw/120;
    const sig=[idx,horizon,top,vw,vh].join('|'); if(sig===_bbSig) return; _bbSig=sig;
    st.style.setProperty('--sky0',th.sky[0]);
    sky.style.cssText=`top:0;height:${horizon}px;background:linear-gradient(180deg,${th.sky[0]} 0,${th.sky[0]} ${top}px,${th.sky[1]} ${horizon}px)`;
    sky.innerHTML=skyDecoSVG(idx,vw,top,u).replace('<svg ','<svg style="height:'+top+'px" ');
    const gh=Math.max(0,vh-horizon);
    gr.style.cssText=`top:${horizon}px;height:${gh}px;background:linear-gradient(180deg,${th.g[0]} 0,${th.g[0]} ${Math.round(u*4)}px,${th.g[1]} ${Math.round(u*4)}px,${th.g[1]} 10%,${mixHex(th.g[1],'#2a1c12',.55)} 45%,${mixHex(th.g[1],'#120c08',.7)} 100%)`;
    gr.innerHTML=groundBgSVG(idx,vw,gh,u);
  }catch(e){}
}
try{ window.addEventListener('resize',()=>{ _bbSig=''; layoutBattleBg(); }); if(window.ResizeObserver){ const st=document.getElementById('stage'); if(st) new ResizeObserver(()=>layoutBattleBg()).observe(st); } }catch(e){}
function fighterEl(who){ return document.getElementById(who==='player'?'fighterPl':'fighterMo'); }
function stageDmgPop(who, text, cls){
  const st=document.getElementById('stage'), f=fighterEl(who); if(!st||!f) return;
  const d=document.createElement('div'); d.className='dmgpop '+(cls||''); d.textContent=text;
  d.style.left=(f.offsetLeft+f.offsetWidth/2)+'px'; d.style.top=(f.offsetTop-4)+'px';
  st.appendChild(d); setTimeout(()=>d.remove(),1000);
}
function fighterLunge(who, onImpact){
  const st=document.getElementById('stage'), f=fighterEl(who);
  if(!st||!f){ onImpact&&onImpact(); return; }
  const dist=st.clientWidth*(1-0.24)-f.offsetWidth-6;
  f.style.setProperty('--dx',(who==='player'?dist:-dist)+'px');
  f.classList.remove('lunge'); void f.offsetWidth; f.classList.add('lunge');
  setTimeout(()=>{ onImpact&&onImpact(); },260);
  setTimeout(()=>f.classList.remove('lunge'),620);
}
function fighterHit(who){
  const f=fighterEl(who); if(!f) return;
  f.classList.remove('hit'); void f.offsetWidth; f.classList.add('hit');
  setTimeout(()=>f.classList.remove('hit'),420);
}
function clearKO(){ ['fighterPl','fighterMo'].forEach(id=>{ const f=document.getElementById(id); if(f) f.classList.remove('ko','lunge','hit'); }); }
function fighterKO(who){ const f=fighterEl(who); if(f){ f.classList.remove('lunge','hit'); f.classList.add('ko'); } }
const MON_KO_MS=2250;   // 敵が揺れながら消えきるまで（定位置で一拍おく0.35秒＋消える1.75秒＋余韻）

function triggerBossAttackFX(dmgAmount, onImpact){
  fighterLunge('player', ()=>{
    fighterHit('monster'); stageDmgPop('monster', dmgAmount, '');
    screenShake(); playSfx('bossHit');
    setTimeout(()=>onImpact(), 380);
  });
}
function triggerPlayerHitFX(dmgAmount, onDone){
  fighterLunge('monster', ()=>{
    { const b=document.getElementById('barrier'); if(b&&barrierLv>0){ b.classList.remove('hit'); void b.offsetWidth; b.classList.add('hit'); } }
    fighterHit('player'); stageDmgPop('player', dmgAmount>0?('-'+dmgAmount):'', 'me');
    screenShake(); playSfx('defeat');
    setTimeout(()=>onDone&&onDone(), 380);
  });
}
function triggerSynergyFX(synergy){
  const overlay=document.createElement('div');
  overlay.className='synergy-overlay';
  const lines=synergy.details.map(d=>`<div class="syn-line">${miniIcon(EMBLEM[d.color],CFILL[d.color])} ×${d.count}（合計${d.sum}）→ <b>+${d.bonus}</b></div>`).join('')+(synergy.hostBonus>0?`<div class="syn-line">🔗 ×${synergy.hostN}（合計${synergy.hostSum}）→ <b>+${synergy.hostBonus}</b></div>`:'');
  overlay.innerHTML=`<div class="syn-title">⚡ マーク一致ボーナス！</div>${lines}<div class="syn-total">+${synergy.bonus}</div>`;
  document.body.appendChild(overlay);
  requestAnimationFrame(()=>overlay.classList.add('show'));
  setTimeout(()=>{ overlay.classList.remove('show'); overlay.classList.add('hide'); }, 2200);
  setTimeout(()=>overlay.remove(), 2700);
  screenFlash();
  triggerComboVisualFX(synergy);
}
function triggerComboVisualFX(synergy){
  synergy.details.forEach(d=>{
    const matchingIdx = flags.map((f,i)=>({f,i})).filter(({f})=>f.closed && f.baseCombo && f.symbolColor===d.color).map(({i})=>i);
    if(matchingIdx.length<2) return;
    const els = matchingIdx.map(i=>document.querySelector(`.flag[data-index="${i}"]`)).filter(Boolean);
    /* スーパーコンボの線の演出は、連撃のほうへ移した */
  });
}
function drawComboBeam(elA, elB, count){
  const rA=elA.getBoundingClientRect(), rB=elB.getBoundingClientRect();
  const x1=rA.left+rA.width/2, y1=rA.top+rA.height/2;
  const x2=rB.left+rB.width/2, y2=rB.top+rB.height/2;
  const dist=Math.hypot(x2-x1, y2-y1);
  const angle=Math.atan2(y2-y1, x2-x1)*180/Math.PI;
  const beam=document.createElement('div');
  beam.className='combo-beam';
  beam.style.left=x1+'px'; beam.style.top=y1+'px'; beam.style.width=dist+'px';
  beam.style.transform=`rotate(${angle}deg)`;
  document.body.appendChild(beam);
  requestAnimationFrame(()=>beam.classList.add('show'));
  const label=document.createElement('div');
  label.className='combo-beam-label';
  label.textContent='×'+count;
  label.style.left=((x1+x2)/2)+'px'; label.style.top=((y1+y2)/2)+'px';
  document.body.appendChild(label);
  requestAnimationFrame(()=>label.classList.add('show'));
  setTimeout(()=>{ beam.remove(); label.remove(); }, 2200);
}
/* 旗が低い画面でも、旗の中身（数字・コンボ・カードの数字・倍率）が切れないように、はみ出す分だけ縮める */
function fitFlagResults(){
  try{ const fl=[...document.querySelectorAll('.flag[data-index]')]; if(fl.length){ const rs=fl.map(e=>e.getBoundingClientRect()), mx=(Math.min(...rs.map(r=>r.left))+Math.max(...rs.map(r=>r.right)))/2, my=(Math.min(...rs.map(r=>r.top))+Math.max(...rs.map(r=>r.bottom)))/2; fl.forEach((e,i)=>{ const r=rs[i], c=((r.top+r.bottom)/2<my?'t':'b')+((r.left+r.right)/2<mx?'l':'r'); if(e.dataset.corner!==c) e.dataset.corner=c; }); } }catch(e){}
  try{ const els=[...document.querySelectorAll('.flag-result-big')];   // 書き込みと読み取りを分けて、旗ごとのレイアウト再計算（カクつきの元）を1回にまとめる
    els.forEach(el=>{ if(el.style.zoom) el.style.zoom=''; });
    const zs=els.map(el=>{ const ch=el.clientHeight, sh=el.scrollHeight; return (ch>0&&sh>ch+1)?Math.max(.5,Math.floor((ch/sh)*97)/100):''; });
    els.forEach((el,i)=>{ if(zs[i]!=='') el.style.zoom=zs[i]; });
  }catch(e){}
}
let _fitQ=false, _lineQ=false;   // 1コマに何回呼ばれても、実際の処理は1回だけにする
function queueFitFlags(){ if(_fitQ) return; _fitQ=true; requestAnimationFrame(()=>{ _fitQ=false; try{ fitFlagResults(); }catch(e){} }); }
function queueComboLines(){ if(_lineQ) return; _lineQ=true; requestAnimationFrame(()=>{ _lineQ=false; try{ updateComboLiveLines(); }catch(e){} }); }
window.addEventListener('resize',()=>{ try{ fitFlagResults(); updateComboLiveLines(); }catch(e){} });
function updateComboLiveLines(){   // 連撃の線：つながった所は橙の実線、チャンス中（つながるカードを置いた旗）は点線。前のwaveから持ち越した数字は、盤面の真ん中の丸
  document.querySelectorAll('.combo-live-beam,.ren-beam-tag,.ren-orb').forEach(el=>el.remove());
  let rs; try{ rs=renRuns(); }catch(e){ return; }
  const {order,st}=rs, els=[...document.querySelectorAll('.flag[data-index]')]; if(!els.length) return;
  const rects=els.map(e=>e.getBoundingClientRect()), L=Math.min(...rects.map(r=>r.left)), R=Math.max(...rects.map(r=>r.right)), T=Math.min(...rects.map(r=>r.top)), B=Math.max(...rects.map(r=>r.bottom));
  const cen=f=>{ const e=document.querySelector(`.flag[data-index="${flags.indexOf(f)}"]`); if(!e) return null; const r=e.getBoundingClientRect(); return [r.left+r.width/2,r.top+r.height/2,r.width/2,r.height/2]; };
  const cs=rects.map(r=>(r.top+r.bottom)/2), mid=(Math.min(...cs)+Math.max(...cs))/2, up=rects.filter((r,i)=>cs[i]<mid), dn=rects.filter((r,i)=>cs[i]>=mid);
  const gapY=(up.length&&dn.length&&up.length<rects.length)?(Math.max(...up.map(r=>r.bottom))+Math.min(...dn.map(r=>r.top)))/2:(T+B)/2, orb=[(L+R)/2, gapY-10];   // 丸は、旗の上の段と下の段のすき間の真ん中（番号バッジなどに重ならない）
  const showOrb=!!renCarry&&(order.length===0||st.get(order[0])==='ok');   // 丸は、まだ旗が1つも完成していない間と、最初の旗が丸につながった時だけ（完成した旗が次の基準になったら消す）
  if(showOrb){ const o=document.createElement('div'); o.className='ren-orb'; o.style.left=orb[0]+'px'; o.style.top=orb[1]+'px'; o.textContent=renCarry.num; document.body.appendChild(o); }
  const edge=(a,b)=>{ if(!a[2]) return a; const dx=b[0]-a[0], dy=b[1]-a[1], d=Math.hypot(dx,dy)||1, t=Math.min(dx?a[2]/Math.abs(dx):1e9, dy?a[3]/Math.abs(dy):1e9); const k=Math.min(t,1); return [a[0]+dx*k-dx/d*4,a[1]+dy*k-dy/d*4]; };   // 旗の中心ではなく、旗の縁から縁へ（文字の上を通らない）
  const host=els[0].parentElement||document.body;   // 線は盤面の中、旗の「後ろ」に描く（旗の中は半透明の背景ごしに透けて、数字や装備の札の上には乗らない）
  const line=(p0,q0,cls,txt,to)=>{ if(!p0||!q0) return; const p=p0, q=q0; const dist=Math.hypot(q[0]-p[0],q[1]-p[1]), angle=Math.atan2(q[1]-p[1],q[0]-p[0])*180/Math.PI;
    const beam=document.createElement('div'); beam.className='combo-live-beam '+cls; if(to!=null) beam.dataset.to=to; beam.style.left=p[0]+'px'; beam.style.top=p[1]+'px'; beam.style.width=dist+'px'; beam.style.transform=`rotate(${angle}deg)`; document.body.appendChild(beam);   // 旗の前に描く（字に重ならない通り道を選ぶ）
    if(txt){ const a=edge(p0,q0), b=edge(q0,p0); const tag=document.createElement('div'); tag.className='ren-beam-tag '+cls; tag.textContent=txt; tag.style.left=((a[0]+b[0])/2)+'px'; tag.style.top=((a[1]+b[1])/2)+'px'; document.body.appendChild(tag); } };   // 🔥の印は、旗と旗のすき間の真ん中に
  const visBottom=(e,r)=>{ const cx=r.left+r.width/2; for(let y=Math.min(r.bottom,innerHeight)-2;y>r.top+10;y-=5){ const t=document.elementsFromPoint(cx,y).find(n=>!n.classList.contains('combo-live-beam')&&!n.classList.contains('ren-orb')&&!n.classList.contains('ren-beam-tag')); if(t&&e.contains(t)) return y; } return r.bottom; };   // 下の帯（骨の盾など）に隠れている所は、線の端にしない
  const inf=f=>{ const e=document.querySelector(`.flag[data-index="${flags.indexOf(f)}"]`); if(!e) return null; const r=e.getBoundingClientRect(); return {l:r.left,t:r.top,b:r.bottom,w:r.width,cx:r.left+r.width/2,cy:(r.top+r.bottom)/2,ty:r.top+((e.dataset.corner||'')[0]==='t'?27:8)}; };   // ty：横線の高さ（上の段は、角の連撃の字の下を通る）
  const route=(A,B,cls,to)=>{   // 線はまっすぐ（縦か横）。字に重ならないよう、横線は旗の上の余白・縦線は旗の右端の余白を通る。斜めの位置の旗は直角に折れる
    if(!A||!B) return; const seg=(p,q)=>line(p,q,cls,null,to);
    if(A.orb){ const c=[B.cx,A.y], ty=A.y<B.cy?B.t+3:B.b-3; seg([A.x,A.y],c); seg(c,[B.cx,ty]); return; }
    const dy=Math.abs(A.cy-B.cy), dx=Math.abs(A.cx-B.cx);
    if(dy<10){ const y=Math.min(A.ty,B.ty); seg([A.cx,y],[B.cx,y]); }
    else if(dx<10){ const x=A.l+A.w*.93; seg([x,A.cy],[x,B.cy]); }
    else { const yA=A.cy<gapY?A.b-3:A.t+3, yB=B.cy<gapY?B.b-3:B.t+3; seg([A.cx,yA],[A.cx,gapY]); seg([A.cx,gapY],[B.cx,gapY]); seg([B.cx,gapY],[B.cx,yB]); }   // 斜めの旗どうしは、段のすき間を通る（旗の字の上を通らない）
  };
  const orbP={orb:true,x:orb[0],y:orb[1]};
  order.forEach((f,k)=>{ if(st.get(f)!=='ok') return; route(k===0?orbP:inf(order[k-1]),inf(f),'ren'); });   // つながった（成立）：橙の実線
  const from=order.length?inf(order[order.length-1]):(renCarry?orbP:null);
  if(from) flags.forEach(f=>{ if(!f.closed&&f.renPre) route(from,inf(f),'pre',flags.indexOf(f)); });   // チャンス中：点線（不成立になれば消える）
}
function deckOut(){
  if(gameEnded) return;
  gameEnded=true; busy=true;
  hint('山札が尽きた…！',true);
  setTimeout(()=>showEnd('deckout'),600);
}
function endCheck(){
  refreshClosedFlags();
  if(gameEnded) return;
  if(mushKill){ mushKill=false; if(bossHp<=0){ strikeBoss(0,'🍄 毒の胞子で敵を倒した！','mushroom'); return; } }   // 毒でHPが0になったら、そのまま倒す
  if(activeDeck.length===0) lanternRefill();
  const decksEmpty=activeDeck.length===0;
  const open=flags.filter(f=>!f.closed && !isLocked(f));
  const stuck=decksEmpty&&(hand.length===0||!canPlayAnything());
  if(open.length===0){
    if(flags.some(f=>isLocked(f))){
      if(stuck){ deckOut(); }
      else hint('旗が封鎖中。手札を墓地に捨てて引き直し、ターンを進めよう。',true);
      return;
    }
    checkWaveOutcome();
    return;
  }
  if(stuck) deckOut();
}

function checkWaveOutcome(){
  if(gameEnded) return;
  if(waveAdvancing){   // 攻撃の最中でもないのに「進行中」のまま残っていたら、古い印として解除する
    if(!busy && performance.now()-(window._atkAt||0)>1500){ try{ dlog('error',{fn:'stale-waveAdvancing',msg:'waveAdvancing was left on'}); }catch(_){} waveAdvancing=false; }
    else return;
  }
  waveSerial++;   // このwaveの一斉攻撃が終わった（骨の盾の「続けて使えない」判定に使う）
  const dbgP0=playerHp, dbgB0=bossHp, dbgScore0=score, dbgFlags0=flags.map(dbgFlagStr);
  let dbgSyn=null;
  let synergyBonus=0, synFx=null;
  { const ob=openFlagAtk(); if(ob>0) addScore(ob); }   // 突撃など、完成していない旗があるまま攻撃する時：置いてあるカードの分も攻撃力に入れる（画面の攻撃力と同じにする）
  { const fb=fireBonus(); if(fb>0){ addScore(fb); setTimeout(()=>hint(`🔥 火炎放射！ 赤の旗の攻撃力が${SKP.fireMul}倍（+${fmtCompact(fb)}）`,true),200); } }
  try{
    const synergy=computeMarkSynergyBonus();
    dbgSyn=synergy;
    if(synergy.bonus>0){
      synergy.details.forEach(d=>{ const raw=(carryMap[d.color]||1)+d.count; if(raw>(accStat.super[d.color]||0)) accStat.super[d.color]=raw; });
      frozenMults=Object.assign({},superMults()); frozenHost=Object.assign({},hostMults());
      addScore(synergy.bonus);
      synergyBonus=synergy.bonus;
      synFx=()=>{ triggerSynergyFX(synergy); playSfx('combo'); };
    }
  } catch(err){
    console.error('synergy bonus error:', err);
  }
  const bMult=barrierMult(), hostNx=hostNext();
  if(CHARACTER.combo){  // 役のあった色は全部、次のwaveへ持ち越し（役の無かった色は消える）
    carryMap=carryNext(); scSpent={};
  } else { carryMap={}; scSpent={}; }
  hostCarry=hostNx;
  flags.forEach(f=>{ if(f.closed&&f.result&&f.result.name&&!f.roleCounted) accStat.roles[f.result.name]=(accStat.roles[f.result.name]||0)+1; });
  try{ if(flags.length&&flags.every(f=>f.closed&&f.symbolColor&&f.symbolColor===flags[0].symbolColor)) { accStat.allSame=1; accStat.sameRun=(accStat.sameRun||0)+1; accStat.maxSameRun=Math.max(accStat.maxSameRun||0,accStat.sameRun); } else accStat.sameRun=0; }catch(e){}   // 取得条件：全部の旗が同じ色
  try{ const nm={}; flags.forEach(f=>{ if(f.closed&&f.result&&f.result.name&&f.result.name!=='ホスト') nm[f.result.name]=(nm[f.result.name]||0)+1; });
    accStat.maxKinds=Math.max(accStat.maxKinds||0,Object.keys(nm).length); accStat.maxSame=Math.max(accStat.maxSame||0,0,...Object.values(nm)); }catch(e){}
  const atkTurn=prevSnap?prevSnap.t:enemyTurn, atkPoison=prevSnap?prevSnap.pp:poisonPenalty;
  const qTurn=prevSnap&&prevSnap.wt!=null?prevSnap.wt:waveTurns(), noRoleQ=hasNoRoleFlag(), qm=quickMult(qTurn,noRoleQ), rawAtk=Math.max(0, score-atkPoison)*qm, halved=!!dis.halfNext;
  accStat.minAtkTurn=Math.min(accStat.minAtkTurn==null?99:accStat.minAtkTurn,qTurn);   // 取得条件：いちばん早い攻撃のターン
  if(qTurn<=ACC_PARAM.quickTurns) accStat.fastAtk=(accStat.fastAtk||0)+1;   // 取得条件：ブーツを持っていなくても数える
  if(qm>1){ try{ hint(`👢 早撃ち！ ${qTurn}ターンで攻撃 → 総攻撃力×${qm}`,true); playSfx('combo'); }catch(e){} }
  const accParts=accAtkParts(qTurn), coinHead=hasAcc('gambler')?Math.random()<0.5:null, coinM=coinHead===null?1:coinHead?1+ACC_NEW.coinWin*accX():ACC_NEW.coinLose, accM2=accParts.reduce((a,p)=>a*p[1],1)*coinM;
  const monkM=monkQ.length?monkQ.shift():1, fxM=(atkFx.oath?SKP.oath:1)*(atkFx.rush?5:1)*(atkFx.dive?3:1)*(provenOn()?2:1)*accM2, pAtk=rawAtk*(halved?DIS_PARAM.halfAtk:1)*plAtkMult*monkM*fxM, eAtk=enemyAtkAt(atkTurn)*(atkFx.rush?5:1)*(atkFx.slime?0.5:1);   // 突進（敵も自分も2倍）・闇の誓い（自分10倍）
  if(atkFx.rush||atkFx.oath){ try{ stageDmgPop('player',(atkFx.oath?'🌑闇の誓い ×'+SKP.oath+' ':'')+(atkFx.rush?'🐂突進 ×5':''),'',true); }catch(e){} atkFx.rush=false; atkFx.oath=false; }
  if(atkFx.golem&&!atkFx.dive&&!atkFx.slime) atkFx.golem=false;   // 石の体は攻撃力に影響しないので、表示なしで解除するだけ
  if(atkFx.dive||atkFx.slime){ try{ stageDmgPop('player',[atkFx.dive?'🦅急降下 ×3':'',atkFx.slime?'🐌ぬめり 敵×0.5':''].filter(Boolean).join(' '),'',true); }catch(e){} atkFx.dive=false; atkFx.golem=false; atkFx.slime=false; }   // モンク：ためる（次の攻撃が半分、その次が2倍）   // 敵の防御：次の攻撃は3割減
  if(accParts.length||coinHead!==null){ try{ const tx=accParts.map(p=>p[0]+' ×'+(Math.round(p[1]*100)/100)).concat(coinHead===null?[]:[coinHead?'🪙表！ ×'+coinM:'🪙裏… ×'+coinM]).join('  '); stageDmgPop('player',tx,'',true); hint(tx,true); }catch(e){} }
  if(halved){ dis.halfNext=false; syncGuardFx(); try{ stageDmgPop('monster','🛡防御！ 攻撃'+rawAtk+'→'+pAtk,''); }catch(e){} }
  let diff=pAtk-eAtk;
  if(defendOn){ diff=Math.min(0,pAtk*2-eAtk); defendOn=false; try{ stageDmgPop('player','🛡防御！ 攻撃力×2','',true); }catch(e){} }   // 防御：攻撃にならない（敵のHPは減らない）。攻撃力×2でも負けた分だけ受ける
  const dealt=Math.max(0,diff), taken=Math.max(0,-diff);
  const hpBefore=bossHp;
  bossHp=Math.max(0, bossHp-dealt);
  if(dealt>0&&monIs('ドラキュラ')){ const dh=Math.round(dealt/2); hpBonus+=dh; recalcHpMax(); try{ stageDmgPop('player','🧛吸血 HP+'+fmtCompact(dh)+'・最大HPも+'+fmtCompact(dh),'',true); }catch(e){} }   // 吸血：回復した分だけ最大体力も上がる（ゲームの間ずっと）
  if(dealt>0&&hasAcc('fang')){ const fh=Math.max(1,Math.round(dealt*ACC_NEW.fang*accX())); healPlayer(fh); try{ stageDmgPop('player','🦷吸血の牙 +'+fmtCompact(fh),'',true); }catch(e){} }   // ドラキュラ：吸血（攻撃したダメージの半分が回復）
  lastDealt=Math.max(0,dealt-hpBefore); lastPower=Math.max(0,pAtk); powerHist.push(lastPower); if(powerHist.length>JUMP_PARAM.histN) powerHist.shift();   // 次の敵を選ぶ基準：倒した時の攻撃力（敵の攻撃力を引く前）
  let takenReal=buzzGate(Math.round(taken*damageMult()*guardMul()*bMult)), wallHit=false;
  if(wallOn&&takenReal>0){ takenReal=0; wallHit=true; }   // ゴブリン：仲間の壁（次に受ける敵の攻撃を無効）
  takenReal=shieldAbsorb(takenReal);
  playerHp=Math.max(0, playerHp-takenReal);
  if(takenReal>0&&hasAcc('thorns')){ const tb=takenReal*accX(); bossHp=Math.max(0,bossHp-tb); try{ stageDmgPop('monster','🌵とげの鎧 −'+fmtCompact(tb),'',true); }catch(e){} }
  totalWaves++;
  const defeated = bossHp<=0;
  carryDamage = 0;
  const wave=WAVES[stageIndex];
  waveAdvancing=true; busy=true; window._atkAt=performance.now();
  const sealedCount=flags.filter(f=>isLocked(f)).length;
  let sealPenalty = sealedCount>0 ? buzzGate(Math.max(1,Math.round(eAtk*BALANCE.sealPenaltyRate*guardMul()))) : 0;
  if(wallOn&&sealPenalty>0){ sealPenalty=0; wallHit=true; }
  if(wallHit){ wallOn=Math.max(0,(+wallOn||0)-1); try{ stageDmgPop('monster','🧱仲間の壁！ 攻撃を無効','',true); }catch(e){} try{ playerShieldPop('hit'); }catch(e){} }
  if(guardOn && (taken>0||sealPenalty>0)){ guardOn=false; guardQ=false; }
  if(sealPenalty>0) sealPenalty=shieldAbsorb(sealPenalty);
  if(sealPenalty>0){ playerHp=Math.max(0, playerHp-sealPenalty); }
  if(playerHp<=0 && hasAcc('endure') && playerHpMax>1 && dbgP0>=playerHpMax*0.8){ playerHp=1; hint('ふんばるピアスが光った！体力1で踏みとどまった！',true); }
  if(dealt>accStat.maxDealt) accStat.maxDealt=dealt;
  accStat.minHp=Math.min(accStat.minHp,playerHp/playerHpMax);
  if(defeated&&hasAcc('piggy')){ const iv=Math.floor(gold*ACC_NEW.piggyRate*accX()); if(iv>0){ gold+=iv; setTimeout(()=>hint(`🐷 利子の貯金箱！ 所持金が増えた +${iv}G`,true),500); } }
  if(defeated){ if(dbgP0<=playerHpMax*0.3) accStat.lowHpWin=(accStat.lowHpWin||0)+1; if(dealt>=hpBefore*2) accStat.overkill=(accStat.overkill||0)+1; if(hpBefore>0) accStat.overMax=Math.max(accStat.overMax||0,dealt/hpBefore); }
  checkGoalAnnounce(defeated);
  if(defeated){ try{ saveGame(true); }catch(e){} }   // 敵を倒した瞬間に保存（演出中にアプリが落ちても、勝利の続きから再開できる）
  if(synFx){ try{ synFx(); }catch(e){} }
  dlog('attack_calc',{stage:stageIndex+1, wave:waveAttempt, flags:dbgFlags0, scoreBefore:dbgScore0, superBonus:synergyBonus, superDetail:dbgSyn?dbgSyn.details:[], superMultUsed:dbgSyn&&dbgSyn.bonus>0?[].concat.apply([],dbgSyn.details.map(d=>d.mults)):null, superCarryAfter:carryTxt(), poison:atkPoison, atkTurn:atkTurn, enemyTurnNow:enemyTurn, pAtk:pAtk, eAtk:eAtk, eAtkNow:currentEnemyAtk(), diff:diff, dealt:dealt, taken:taken, dmgMult:damageMult(), takenReal:takenReal, rolesAllDone:allRolesDone(), sealPenalty:sealPenalty, pHpBefore:dbgP0, pHpAfter:playerHp, eHpBefore:dbgB0, eHpAfter:bossHp, defeated:defeated});
  hint(`${halved?`🛡敵の防御で攻撃が3割減！（${rawAtk}→${pAtk}）\n`:''}攻撃！ 戦力${pAtk} − 敵${eAtk} = ${diff>=0?'+':''}${diff}${diff>0?'（敵にダメージ）':(diff<0?(damageMult()>1?`（役が揃っていないためダメージ${takenReal}＝${taken}×2）`:'（自分がダメージ）'):'（相殺）')}${sealPenalty>0?` ／ 封鎖された旗のため追加で${sealPenalty}ダメージ`:''}`, diff<0||sealPenalty>0);
  let revivedNow=false;
  if(!defeated && playerHp<=0 && (hpStock>0||zombieRevive||zombieAuto()||immortalReady||phxReady())){ revivedNow=tryRevive(); }
  if(!defeated && playerHp<=0){
    setTimeout(()=>{
      triggerPlayerHitFX(takenReal+sealPenalty, ()=>{
        renderBattle(); fighterKO('player');
        setTimeout(()=>triggerDefeatFX(()=>{ playerLost(Math.max(0,takenReal+sealPenalty-dbgP0)); }), 800);
      });
    }, synergyBonus>0?1800:300);
    return;
  }
  setTimeout(()=>{
    const proceed=()=>{ finishWaveOutcome(defeated, wave); if(zombieTurnsPend>0){ const zn=zombieTurnsPend; zombieTurnsPend=0; for(let k=0;k<zn&&!gameEnded&&playerHp>0&&bossHp>0;k++){ try{ advanceTurn(null); }catch(e){ break; } } } };   // ゾンビ：蘇ったら5ターン消費
    if(dealt>0){
      triggerBossAttackFX(dealt, ()=>{ animateBossHp(bossHp, 550).then(()=>{ if(defeated){ fighterKO('monster'); setTimeout(proceed,MON_KO_MS); } else proceed(); }); });
    } else if(!wallHit && (taken>0 || sealPenalty>0)){
      triggerPlayerHitFX(takenReal+sealPenalty, ()=>{ renderBattle(); setTimeout(proceed, 350); });
    } else {
      proceed();
    }
  }, synergyBonus>0?1800:250);
}
function playerLost(over){   // 負けたらそこで終わり（降格はしない）。強い敵に負けた時は宇宙人が現れて能力を授ける
  gameEnded=true; victory=false; showEnd('hpzero');
}
/* 宇宙人の贈り物：一定のレベル以上の敵に負けると、その段階の宇宙人が現れて能力を授ける（戦わない）。レベルはここで調整 */
const ALIEN_GIFTS=[{id:'月の民',lv:LV84(13)},{id:'火星人',lv:LV84(26)},{id:'水星人',lv:LV84(38)},{id:'金星人',lv:LV84(50)},{id:'土星人',lv:LV84(74)},{id:'太陽神',lv:LADDER_N}];
let alienEnc=null;   // 負けた後に現れた宇宙人との戦い {id, reason}
function alienEncounterId(){   // 今回の負けで現れる宇宙人（出現ラインに届いていて、まだ現れていない一番手前の1人）
  if(isWeakBody()) return null;   // ミジンコ・ミジンコリーダーの体では宇宙人は出ない（最後のミジンコ＝ミジンコキングは別）
  const lostLv=(WAVES[stageIndex]&&WAVES[stageIndex].lv)||0, beat=alienBeatList().concat(alienMetList());
  for(const g of ALIEN_GIFTS){ if(HIDDEN_BOSSES.includes(g.id)||beat.includes(g.id)) continue; return lostLv>=g.lv?g.id:null; }
  return null;
}
const ALIEN_SURGERY={'月の民':'コンボの制限が解除された！（倍率の上限なし・次の戦いへの持ち越しもできる）',
  '水星人':'モンスター3体を合体できるようになった！<br><span style="opacity:.9">次のゲームのキャラ選択で、頭・胴・足の3体を選ぼう。<br>これからは、2体だけの合体はできない。</span>',
  '火星人':'モンスター2体を合体できるようになった！<br><span style="opacity:.9">次のゲームのキャラ選択で「合体」ボタンを押し、足にするモンスターを選ぼう。<br>見た目は1体目の頭と胴＋2体目の足。特殊技は2体分使える。</span>'};   // 手術で得られる強化。火星人以降は未実装なので、入れたらここへ書く
function alienOverlay(inner){ const ov=document.createElement('div'); ov.className='modal-bg'; ov.style.cssText='display:flex;z-index:99999;background:rgba(8,8,14,.96);flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:20px'; ov.innerHTML=inner; document.body.appendChild(ov); try{ playSfx('combo'); }catch(e){} return ov; }
function alienAppear(reason){   // 負けた後、出現ラインに届いていてまだ現れていない宇宙人がいれば、現れて戦いになる。いなければ false
  let id=null; try{ id=alienEncounterId(); }catch(e){}
  if(!id) return false;
  const w=WAVES.find(x=>x.id===id), lostName=WAVES[stageIndex]?WAVES[stageIndex].name:'強敵';
  let spr=''; try{ spr=spriteSVG(monSprKey(w),96,''); }catch(e){}
  const ov=alienOverlay(`<div style="font-size:16px;font-weight:900;color:var(--gold);line-height:1.8">${lostName}に敗れた…<br>そこへ、宇宙人が現れた。</div>${spr}<div style="font-size:15px;font-weight:900;color:var(--gold)">${dispName(id)}</div><div style="font-size:13px;line-height:1.8;opacity:.92">「キミ、なかなか見込みがあるね。<br>ボクと勝負しよう。<br>勝っても負けても、キミの身体を手術してあげる」</div><button class="btn" id="alienGo" style="width:auto;padding:10px 28px">戦う</button>`);
  document.getElementById('alienGo').onclick=()=>{
    ov.remove(); alienEnc={id,reason}; alienMetAdd(id);
    gameEnded=false; victory=false; busy=false; waveAdvancing=false; pending=null;
    try{ restoreAllMods(); }catch(e){}   // 準備画面を通らないので、鼓舞などの一時的な数字の増減をここで元に戻す
    nextStageIdx=WAVES.findIndex(x=>x.id===id); battleNo=MAX_BATTLES-1; advanceToNextStage();
  };
  return true;
}
function alienSurgery(id,next){   // 宇宙人との戦いが終わった（勝っても負けても）：手術を受けて強化される
  const w=WAVES.find(x=>x.id===id); let spr=''; try{ spr=spriteSVG(monSprKey(w),96,''); }catch(e){}
  const eff=ALIEN_SURGERY[id]||'能力が強化された！（強化の内容は準備中）';
  const ov=alienOverlay(`<div style="font-size:16px;font-weight:900;color:var(--gold);line-height:1.8">${id==='火星人'?'「ふふ、ボクの体と君の体を<br>つなげる技術も教えてあげよう」':'「いいデータが取れたよ。<br>さあ、手術を始めよう」'}</div>${spr}<div style="font-size:15px;font-weight:900;color:var(--gold)">🩺 ${dispName(id)}の手術を受けた</div><div style="font-size:13px;line-height:1.8">${eff}<br><span style="opacity:.85">「${dispName(id)}」の能力を授かった。次のゲームから仲間に選べる。</span></div><button class="btn" id="alienOk" style="width:auto;padding:10px 28px">ありがとう</button>`);
  try{ alienBeatAdd(id); unlockMon(id); }catch(e){}
  document.getElementById('alienOk').onclick=()=>{ ov.remove(); try{ newMonQueue.length=0; }catch(e){} next(); };
}
const isWeakBody=()=>!!CHARACTER&&(CHARACTER.mon==='ミジンコ'||CHARACTER.mon==='ミジンコリーダー');
function weakBodyFinale(wave){   // 弱い体は、1回敵を倒すと調子に乗って一番強い敵に本当に挑む（負けてゲームオーバー）
  busy=true; waveAdvancing=true;
  lastDefeatedIdx=stageIndex; totalScore=WAVES[stageIndex].lv;
  const reclaim=(CHARACTER.mon==='ミジンコリーダー');   // リーダー：まず自分の身体（元の身体）を取り戻しに行く。ミジンコ：魔王に挑む
  const top=reclaim?HUMAN_IDX:LADDER_N-1;
  const ov=document.createElement('div'); ov.className='modal-bg'; ov.style.cssText='display:flex;z-index:10002;flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:20px';
  ov.innerHTML=`<div style="font-size:18px;font-weight:900;color:var(--gold);line-height:1.6">${reclaim?'よし！<br>まずは自分の身体を取り戻すぞ！':'よし！これで準備万端！<br>全ての元凶に挑むぞ！'}</div><div style="display:flex;gap:28px;align-items:flex-end">${charSpr(CHARACTER,56)}${spriteSVG(monSprKey(WAVES[top]),96,'')}</div><button class="btn" id="finaleGo" style="min-width:160px">戦う</button>`;
  document.body.appendChild(ov);
  try{ playSfx('warn'); }catch(e){}
  ov.querySelector('#finaleGo').onclick=()=>{ ov.remove(); nextStageIdx=top; battleNo=MAX_BATTLES-1; advanceToNextStage(); };   // 本当に1位と戦う（負ければそのままゲームオーバー）
}
function healPlayer(n){ n=Number(n)||0; if(n>0&&hasAcc('heal_patch')) n=Math.round(n*(1+accX())); if(n>0) playerHp+=n; }   // 回復湿布：回復量が2倍（倍の腕輪で3倍）。   // 回復は最大値を超えてよい。超過分は戦闘が終わると消える
function finishWaveOutcome(defeated, wave){
  if(playerHp>playerHpMax) playerHp=playerHpMax;
  if(defeated){
    unlockMonAndBelow(wave);
    if(isWeakBody()&&!wave.boss){ weakBodyFinale(wave); return; }
    if(wave.boss&&alienEnc){   // 負けた後に現れた宇宙人に勝った：手術を受けて、元の結果画面へ
      const a=alienEnc; gameEnded=true; victory=false; hint(`${wave.name}を倒した！`,true);
      setTimeout(()=>alienSurgery(a.id,()=>{ alienEnc=null; showEnd(a.reason,true); }),900); return;
    }
    if(wave.boss){
      const wasRes=comboRestricted(); alienBeatAdd(wave.id);
      const endIt=()=>{ gameEnded=true; victory=true; showEnd('finalvictory'); };
      if(wasRes&&!comboRestricted()){
        hint(`${wave.name}を倒した！`,true);
        setTimeout(()=>{
          const ov=document.createElement('div'); ov.className='modal-bg'; ov.style.cssText='display:flex;z-index:99999;background:rgba(8,8,14,.96);flex-direction:column;gap:14px;align-items:center;justify-content:center;text-align:center;padding:20px';
          ov.innerHTML=`<div style="display:flex;justify-content:center">${spriteSVG(monSprKey(wave),96,'')}</div><div style="font-size:16px;font-weight:900;color:var(--gold);line-height:1.8">「キミ、見込みあるね。<br>よし、特別にキミの身体のリミットを外してあげよう。」</div><div style="font-size:12.5px;opacity:.85;line-height:1.6">コンボの制限と、次の戦いへの持ち越し無しが解除された！</div><button class="btn" id="moonOk" style="min-width:160px">…勝手に改造された</button>`;
          document.body.appendChild(ov);
          try{ playSfx('combo'); }catch(e){}
          document.getElementById('moonOk').onclick=()=>{ ov.remove(); endIt(); };
        }, 900);
        return;
      }
      hint(`${wave.name}を倒した！`,true);
      setTimeout(endIt, 900);
      return;
    }
    lastDefeatedIdx=stageIndex; totalScore=WAVES[stageIndex].lv;
    if(stageIndex>=LADDER_N-1 && !wave.immortal){   // 一番上の敵まで倒したらクリア（それ以外は、負けるまで続く）
      hint(`${wave.name}を倒した！`,true);
      setTimeout(()=>{ gameEnded=true; victory=true; showEnd('finalvictory'); }, 900);
      return;
    }
    if(introOn&&wave.id==='ミジンコリーダー'){ nextStageIdx=INTRO_KING; introAdv=true; }
    else if(introOn&&wave.id==='ミジンコキング'){ nextStageIdx=BASE_IDX[0]; introAdv=true; introOn=false; }   // キングを倒したら、ここからは普通（スライムと戦う）
    else { nextStageIdx=pickJump(lastDealt); }
  }
  if(defeated){ growN++; if(monIs('小竜')){ hpBonus+=SKP.growHp; recalcHpMax(); hint(`🐉 成長期！ 最大体力が${SKP.growHp}増えた。`,true); } }
  if(defeated && wave.immortal){
    immortalKills++;
    if(immortalKills>=IMMORTAL_KILLS_TO_WIN){
      hint(`ついに不死身の魔王を倒しきった…！（${immortalKills}度目）`,true);
      setTimeout(()=>{
        triggerFinalBossDeathFX(()=>{
          gameEnded=true; victory=true; showEnd('finalvictory');
        });
      }, 650);
      return;
    }
    hint(`不死身の魔王を倒した…が、魔王は再び立ち上がった！（${immortalKills}度目）`,true);
  } else {
    hint(defeated ? `第${battleNo}戦 クリア！次の敵へ…${carryDamage>0?`（余剰${carryDamage}は次の敵へ）`:''}` : `ダメージを与えた！ボスはまだ倒れていない…`);
  }
  setTimeout(()=>{
    if(defeated){
      grantStageReward();
    } else {
      advanceWaveAttempt();
    }
  }, 650);
}
function resolveMonsterDefeatByRef(mon, enemy, fi){
  const bonus=monsterBonusFor(mon);
  if(!enemy){ const hf=flags[fi]; if(hf) hf.eqBonus=(hf.eqBonus||0)+bonus; }
  delete mon.accumulatedBonus;
  if(!isEnemyEq(mon)) graveyard.push(mon);   // 敵に押し付けられた装備は、使い終わったら消える
  return {monster:mon, bonus, timedOut:!!enemy};
}
function triggerMonsterDefeatFX(fi, defeat){
  if(defeat.timedOut){ hint(`${monsterName(defeat.monster)}の換装に成功したが、無効。`, true); return; }
  if(defeat.monster&&(defeat.monster.sub==='cfield'||defeat.monster.sub==='pfield')) return;   // 敵のフィールドカードは「換装成功」の演出なし
  const el=document.querySelector(`.flag[data-index="${fi}"]`);
  if(!el) return;
  el.classList.add('just-closed');
  el.style.setProperty('--pulse-color', tierColorByTier('monster'));
  setTimeout(()=>el.classList.remove('just-closed'), 800);
  showCloseBanner(el, {result:{name:monsterName(defeat.monster)+' 換装成功', isMonster:true, base:defeat.bonus, sum:0, monsterBonus:defeat.bonus}});
  particles(el, 'monster');
}

let npcCommentTimer=null;
function showComment(text){
  if(!text) return;
  const el=document.getElementById('npcBubble'); if(!el) return;
  el.textContent=text;
  el.classList.add('show');
  if(npcCommentTimer) clearTimeout(npcCommentTimer);
  npcCommentTimer=setTimeout(()=>{ el.classList.remove('show'); }, 3800);
}
function showWildComment(card, f, realBefore){
  if(isDariusCard(card)){
    showComment('きたー！どんなカードの上でも置ける赤インフィニティカードだー！');
    return;
  }
  if(realBefore===0){
    showComment('青インフィニティカードか！次は好きなカードを置け！');
  } else if(realBefore===1){
    const real=f.cards.filter(c=>c.kind==='troop');
    const c0=real[0]; const opts=[];
    if(c0.value>1) opts.push(c0.value-1); if(c0.value<10) opts.push(c0.value+1);
    showComment(`青インフィニティカードか！次は${opts.join('か')}か${CNAME[c0.color]}マークを置け！`);
  } else if(realBefore===2){
    const color=flagSymbolColor(f);
    showComment(`青インフィニティカードか！次も3枚目を${CNAME[color]}マークで揃えたらコンボだ！！`);
  }
}
function showPlacementComment(card, f, posBefore){
  if(CHARACTER.id!=='novice' && CHARACTER.id!=='general') return;
  if(isWildCard(card)){ showWildComment(card, f, posBefore); return; }
  if(posBefore===0){
    const v=card.value; const opts=[];
    if(v>1) opts.push(v-1); if(v<10) opts.push(v+1);
    showComment(`よっしゃ、${opts.join('か')}か${CNAME[card.color]}マークがあれば役になるぞ！`);
  } else if(posBefore===1){
    const real=f.cards.filter(c=>c.kind==='troop');
    const c0=real[0];
    let concept=null;
    if(c0.color===card.color) concept='color';
    else if(c0.value===card.value) concept='number';
    else if(Math.abs(c0.value-card.value)===1) concept='sequence';
    if(concept==='sequence'){
      const vals=[c0.value,card.value].sort((a,b)=>a-b); const opts=[];
      if(vals[0]-1>=1) opts.push(vals[0]-1); if(vals[1]+1<=10) opts.push(vals[1]+1);
      if(opts.length) showComment(`いいぞ！次は${opts.join('か')}で最後だ！`);
    } else if(concept==='color'){
      showComment(`いいぞ！次は${CNAME[card.color]}マークでもう1枚置けば最後だ！`);
    } else if(concept==='number'){
      showComment('いいぞ！次は同じ数字でもう1枚置けば最後だ！');
    }
  } else if(posBefore===2){
    const real=f.cards.filter(c=>c.kind==='troop');
    let msg='決まったーーーー！！';
    if(real.length===3){
      const [a,b,c]=real;
      if(a.color===b.color && b.color===c.color) msg='よっしゃー！同色だー！';
      else if(a.value===b.value && b.value===c.value) msg='同数字で決まった！';
      else if(((f.result||evaluate(f))||{}).mult>1) msg='決まったー！連番数字だー！';   // 置いた直後はまだ旗の役が決まっていないので、その場で判定する
      else msg='役なしか…。次は役を狙おう！';
    }
    showComment(msg);
    if(CHARACTER.id==='general'||CHARACTER.mon==='ミジンコ'){
      const color=flagSymbolColor(f);
      setTimeout(()=>showComment(`次も3枚目を${CNAME[color]}マークで揃えたらコンボだ！！`), 3800);
    }
  }
}
function reEvalClosedFlag(fi){   // 閉じた旗のマークが変わった時：役・得点・象徴の色を計算し直す
  const f=flags[fi], oldBase=(f.result&&f.result.base)||0, oldName=f.result&&f.result.name;
  const res=evaluate(f);
  if(f.negated){ res.base=-Math.abs(res.base||res.sum||0); res.mult=1; }
  f.result=res; f.symbolColor=flagSymbolColor(f); f.baseCombo=res.mult>1;
  if(f.baseCombo) f.comboMult=res.mult; else delete f.comboMult;
  f.sheetSum=res.sum;
  addScore(res.base-oldBase);
  try{ dlog('action',{name:'mark_on_closed',flag:fi+1,旧役:oldName,新役:res.name,差:res.base-oldBase}); }catch(e){}
  return (res.name!==oldName)?`役：${oldName||'なし'}→${res.name||'なし'}`:'';
}
function whyNotPlace(card,fi){   // 置けない理由（できるだけ具体的に。置ける時は空文字）
  const f=flags[fi]; if(!f||!card) return '';
  if(targetsFor(card).includes(fi)) return '';
  const nm=card.short||card.name||'このカード';
  if(card.type==='curse_bomb'){ if(f.closed) return '完成した旗には、ボムを置けません。'; if(isLocked(f)) return '封鎖されている旗には、ボムを置けません。'; if(f.bomb) return 'この旗には、すでにボムが置かれています。'; return 'この旗にはボムを置けません。'; }
  if(card.type==='wipe'){ return '空で、封鎖もされていない旗には使えません。'; }
  if(f.closed) return 'この旗はもう完成しているので、カードを置けません。';
  if(isLocked(f)) return `この旗は敵に封鎖されています（あと${Math.max(1,f.lockedUntil-turnCounter)}ターン）。封鎖が解けるまで置けません。`;
  const m=flagMonster(f);
  if(card.kind==='troop'||isAlexanderCard(card)){
    if(m){
      if(m.pf&&(m.sub==='number'||m.sub==='combined')){ const nv=11-val(card); if(nv<m.value) return `🌀 パニックフィールドで数字が逆転する（${val(card)}→${nv}）ため、${m.value}以上を満たせません。${11-m.value}以下の数字なら置けます。`; }
      if(m.sub==='combined'&&card.color!==m.color&&!isWildCard(card)) return `この旗には${CNAME[m.color]}の${m.value}以上のカードしか置けません。`;
      if(m.sub==='number'&&val(card)<m.value) return `この旗には${m.value}以上の数字しか置けません。`;
      if(m.sub==='mark'&&card.color!==m.color) return `この旗には${CNAME[m.color]}のカードしか置けません。`;
    } else if(f.cards.length>=3) return 'この旗にはもう3枚置いてあるので、これ以上置けません。';
    if(hasAcc('yaku_only')&&!yakuFits(card,f)) return '📜 役のみの指輪を装備中です。置いたあとに役が成り立たない（成り立つ余地もない）カードは、旗に置けません。';
    return `${nm}は、この旗には置けません。`;
  }
  if(isDariusCard(card)){
    if(m) return 'ダリウスは、装備のある旗には条件を満たす時しか置けません。';
    if(f.cards.length!==2) return 'ダリウスは、2枚置いてある旗の3枚目にしか置けません。';
    return 'ダリウスは、この旗には置けません。';
  }
  if(card.kind==='monster'){
    if(card.sub==='mark'){ if(!f.cards.some(c=>c.kind==='troop')) return '色の装備は、数字カードが置いてある旗にだけ使えます。'; if(m&&m.color&&m.color!==card.color) return `この旗の装備は${CNAME[m.color]}なので、同じ色の装備しか使えません。`; return '色の装備は、この旗には使えません。'; }
    if(card.sub==='cfield'||card.sub==='pfield'){ if(m) return 'すでに装備や敵のカードがある旗には置けません。'; return 'この旗には、あと1枚の空きがありません。'; }
    if(m&&(m.sub==='cfield'||m.sub==='pfield')) return m.sub==='cfield'?'カラフルフィールドの旗に重ねられるのは、力の装備（数字）だけです。':'パニックフィールドの旗には、装備を重ねられません。';
    if(m&&card.sub==='number'&&(m.sub==='number'||m.sub==='combined')&&card.value<m.value) return `重ねるなら${m.value}以上の力の装備が必要です。（今ある装備は${m.value}）`;
    if(m) return '装備のある旗には、この装備は重ねられません。';
    if(f.cards.length>=3) return 'この旗にはもう3枚置いてあるので、装備を置けません。';
    if(!equipmentReachable(card,f)) return '既に置かれているカードと条件が矛盾するため、この旗には置けません。';
    return `${nm}は、この旗には置けません。`;
  }
  return `${nm}は、この旗には使えません。`;
}
let yakuSkipAsk=false;
const isYakuRing=a=>{ const o=accOwned.find(x=>x.aid===a); return !!o&&o.id==='yaku_only'; };
function yakuRingBlocks(card,fi){   // 役のみの指輪さえなければ置ける時 true（指輪のせいで置けない）
  if(!card||!hasAcc('yaku_only')) return false;
  const keep=accEq; accEq=accEq.filter(a=>!isYakuRing(a)); try{ return targetsFor(card).includes(fi); }catch(e){ return false; } finally{ accEq=keep; }
}
function yakuRingBreakAsk(card,fi,fromRect){   // 役のみの指輪で詰まないよう、無理に役なしを置くなら指輪が壊れて倍率が戻る
  if(!yakuRingBlocks(card,fi)) return false;
  monConfirm('📜 このカードを置くと、役が成り立ちません。<br>それでも置くと<b>役のみの指輪が壊れて</b>、役のある旗の1.5倍も無くなります。', ()=>{
    accEq.filter(isYakuRing).forEach(a=>{ try{ accUnequip(a); }catch(e){ accEq=accEq.filter(x=>x!==a); } });
    accOwned=accOwned.filter(o=>o.id!=='yaku_only');
    try{ playSfx('warn'); }catch(e){}
    const hi=hand.findIndex(c=>c.uid===card.uid); if(hi<0){ render(); return; }
    yakuSkipAsk=true; let ok=false; try{ ok=playOnFlag(hi,fi,fromRect); }finally{ yakuSkipAsk=false; } if(!ok){ render(); layoutHand(false); }   // 指輪の確認をしたので、「役なし」の最終確認は重ねて出さない
    setTimeout(()=>hint('📜 役のみの指輪が壊れた…（役のある旗の1.5倍も無くなった）',true),450);
  });
  const y=document.getElementById('mcYes'); if(y) y.textContent='指輪を壊して置く';
  return true;
}
function playOnFlag(handIdx, fi, fromRect, noAsk){
  const card=hand[handIdx], f=flags[fi];
  if(!card||!f) return false;   // 手札の並びが変わった直後など、カードが見つからない時は何もしない
  try{ if(!noAsk) dlog('place_try',{置く:dbgCardStr(card), idx:handIdx, 掴んだ表示:dbgGrab, 手札:hand.map(dbgCardStr).join(' '), 画面の手札:[...document.querySelectorAll('.hand .pcard')].map(e=>{ const c=hand.find(x=>x.uid===e.dataset.uid); return (e.querySelector('.corner')||{}).textContent+'/'+(c?dbgCardStr(c):'?'); }).join(' '), 旗:fi+1, 結果:(targetsFor(card).includes(fi)?'置ける':'置けない'), 理由:(targetsFor(card).includes(fi)?'':(f.closed?'閉じた旗':isLocked(f)?'封鎖中':(f.cards.length>=3?'3枚埋まっている':'役・装備の条件に合わない'))), 旗の中:f.cards.map(dbgCardStr).join(' ')}); }catch(e){}
  if(!targetsFor(card).includes(fi)){
    if(!noAsk&&!yakuRingBreakAsk(card,fi,fromRect)) gameAlert(whyNotPlace(card,fi)||'この旗には置けません。');
    return false;
  }
  if(isCurse(card) && haunt[fi]>0){ picked=null; doCurse(handIdx, fi); return true; }   // 呪いカードをワームホールへ：効果を出さずに一緒に消える
  if(card.type==='curse_bomb'){ picked=null; doCurse(handIdx, fi); return true; }
  if(card.type==='promote'){ picked=null; promoteFlag(card.uid, fi); return true; }   // 昇格を旗にドラッグ：その旗をそのまま昇格
  if(isDropTactic(card)){   // ほかの軍師カード：旗にドラッグしたら発動（撤収・聖水は落とした旗を選んだことにする）
    picked=null;
    if(card.type==='guidance'){ useGuidance(handIdx); if(pending&&pending.type==='guidance') tapFlag(fi); return true; }
    if(card.type==='holy'){ useHoly(handIdx); return true; }   // 聖水：どこに落としても、状態異常を全部消す
    useTacticByIdx(handIdx, card); return true;
  }
  if(haunt[fi]>0 && (card.kind==='monster'||card.kind==='troop'||isAlexanderCard(card)||isDariusCard(card))){   // ワームホールの旗：置いたカード（数字・装備・軍師）は、旗に残らず効果なしで墓地へ消える（敵のカードは消えるだけ）
    busy=true; picked=null; lastFi=fi;
    hand.splice(handIdx,1); if(!isEnemyEq(card)) graveyard.push(card);
    hauntBlock(fi,card.kind==='monster'?(monsterName(card)||'装備'):'カード');
    advanceTurn(card);
    const refilled=autoRefill(1);
    render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
    busy=false; endCheck(); render();
    return true;
  }
  if(arrowOn(f) && !noAsk){ picked=null; arrowSlide(card.uid, fi, fromRect); return true; }   // 矢印パネルの旗：置いたカードが矢印の方向へ滑る
  if(arrowOn(f)) f.arrow=null;
  { const cm=flagMonster(f);   // カラフルフィールドの旗に、違う色を無理に置く時の確認
    if(!noAsk && card.kind==='troop' && cm && (cm.sub==='cfield'||cm.sub==='combined') && !satisfiesMonster(card,f)){
      const uidK=card.uid, bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
      bg.innerHTML=`<div class="reward-box"><div class="reward-title">💀 カラフルフィールド</div><div class="reward-sub" style="margin-top:8px">この旗には<b>${CNAME[cm.color]}</b>のカードしか置けません。<br>無理に置くと<b style="color:var(--danger)">${CNAME[cm.color]}のスーパーコンボが−${DIS_PARAM.cfieldPenalty}</b>されます。置きますか？</div><div style="display:flex;gap:10px;margin-top:12px"><button class="btn" id="cfNo" style="flex:1">やめる</button><button class="btn" id="cfYes" style="flex:1">無理に置く</button></div></div>`;
      document.body.appendChild(bg); busy=true;
      bg.querySelector('#cfNo').onclick=()=>{ bg.remove(); busy=false; picked=null; render(); layoutHand(false); };
      bg.querySelector('#cfYes').onclick=()=>{ bg.remove(); busy=false; const i=hand.findIndex(c=>c.uid===uidK); if(i<0||!playOnFlag(i,fi,fromRect,true)){ picked=null; render(); layoutHand(false); } };
      return true;
    } }
  { const pm=flagMonster(f);   // パニックフィールドの旗：逆転後の数字を、置く前に確認する
    if(!noAsk && card.kind==='troop' && pm && (pm.sub==='pfield'||pm.pf)){
      const uidK=card.uid, nv=11-card.value, bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
      bg.innerHTML=`<div class="reward-box"><div class="reward-title">🌀 パニックフィールド</div><div class="reward-sub" style="margin-top:8px">置いた時に<b style="color:var(--gold)">${nv}</b>になるけど良いですか？</div><div style="display:flex;gap:10px;margin-top:12px"><button class="btn" id="pfNo" style="flex:1;margin:0;opacity:.8">やめる</button><button class="btn" id="pfYes" style="flex:1;margin:0">置く</button></div></div>`;
      document.body.appendChild(bg); busy=true;
      bg.querySelector('#pfNo').onclick=()=>{ bg.remove(); busy=false; picked=null; render(); layoutHand(false); };
      bg.querySelector('#pfYes').onclick=()=>{ bg.remove(); busy=false; const i=hand.findIndex(c=>c.uid===uidK); if(i<0||!playOnFlag(i,fi,fromRect,true)){ picked=null; render(); layoutHand(false); } };
      return true;
    } }
  // 3枚目で「役なし（ホスト）」になる置き方は、最終確認を出す
  if(!noAsk && !yakuSkipAsk && !(isWeakBody()&&tutStepNow()===0) && (card.kind==='troop'||isAlexanderCard(card)||isDariusCard(card)) && !flagMonster(f) && f.cards.length===2 && f.cards.every(c=>c.kind==='troop'||c.kind==='wild')){
    const tmp={cards:f.cards.concat(card.kind==='troop'?[card]:[{kind:'wild',color:'wild',label:card.short,uid:card.uid}])};
    const ev0=evaluate(tmp);   // 効果なしの時の役
    let cause='';   // 効果（マイナスレイン・王の炎など）で数字が変わった結果の役
    let ev=ev0;
    if(card.kind==='troop'){
      const pf=placeValueFx(card);
      if(pf.v!==card.value){
        const ev2=evaluate({cards:f.cards.concat([Object.assign({},card,{value:pf.v})])});
        if(ev2 && ev2.mult===1 && !(ev0 && ev0.mult===1)){ ev=ev2; cause=`${pf.fx.join('＆')}で数字が${card.value}→${pf.v}になって、`; }
      }
    }
    if(ev && ev.mult===1){
      const uidK=card.uid, bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
      bg.innerHTML='<div class="reward-box"><div class="reward-title">役なしになります</div><div class="reward-sub" style="margin-top:8px">'+(cause?'<b>'+cause+'</b>':'このカードを置くと、')+'この旗は<b>役なし（ホスト）</b>になります。<br>大丈夫ですか？</div><div style="display:flex;gap:10px;margin-top:12px"><button class="btn" id="hcNo" style="flex:1">やめる</button><button class="btn" id="hcYes" style="flex:1">置く</button></div></div>';
      document.body.appendChild(bg); busy=true;
      bg.querySelector('#hcNo').onclick=()=>{ bg.remove(); busy=false; picked=null; render(); layoutHand(false); };
      bg.querySelector('#hcYes').onclick=()=>{ bg.remove(); busy=false; const i=hand.findIndex(c=>c.uid===uidK); if(i<0||!playOnFlag(i,fi,fromRect,true)){ picked=null; render(); layoutHand(false); } };
      return true;
    }
  }
  busy=true; picked=null; lastFi=fi;
  { const m0=flagMonster(f), msgs=[];
    if(card.kind==='troop'){
      if(m0 && (m0.sub==='pfield'||m0.pf)){ if(card.origValue===undefined) card.origValue=card.value; card.value=11-card.value; msgs.push(`🌀 革命！ 数字が${card.origValue}→${card.value}に逆転した（1回だけ。フィールドは元に戻った）`); if(m0.sub==='pfield'){ const ix=f.cards.indexOf(m0); if(ix>=0) f.cards.splice(ix,1); } else delete m0.pf; }   // パニックフィールドは1回効果が出たら消えて、普通のフィールドに戻る
      { const pf=placeValueFx(card); if(pf.v!==card.value){ if(card.origValue===undefined) card.origValue=card.value; const was=card.value; card.value=pf.v; msgs.push(`${pf.fx.join('＆')}で数字が${was}→${pf.v}`); } }
    } else if(card.kind==='monster' && card.sub==='number' && !card.enemyCard && card.value>0 && poisonOn() && !hasAcc('antidote')){
      if(card.origValue===undefined) card.origValue=card.value; card.value-=1; msgs.push(`☠ 毒で装備の数字が−1（${card.value}）`);
    }
    if(msgs.length) hint(msgs.join(' ／ '),true); }
  if(card.kind==='troop'||isAlexanderCard(card)||isDariusCard(card)){
    const placed=card.kind==='troop'?{kind:'troop',color:card.color,altColor:card.altColor,mixed:card.mixed,value:card.value,uid:card.uid,purchased:card.purchased,temp:card.temp,origValue:card.origValue,origColor:card.origColor,origAlt:card.origAlt,origMixed:card.origMixed}:{kind:'wild',color:'wild',label:card.short,uid:card.uid,purchased:card.purchased,base:card};   // base＝元のカード（戦いが終わったら元の軍師カードに戻す）
    hand.splice(handIdx,1);
    const mon=flagMonster(f);
    const forcedCf = !!(mon && (mon.sub==='cfield'||mon.sub==='combined') && card.kind==='troop' && !satisfiesMonster(card,f));
    const posBefore=f.cards.filter(c=>c.kind==='troop').length;
    if(mon){ const midx=f.cards.indexOf(mon); f.cards[midx]=placed; }
    else { f.cards.push(placed); }
    if(cheerOn&&placed.kind==='troop'&&!placed.cheered){ placed.cheered=true; if((+placed.value||0)<10) placed.value=(+placed.value||0)+1; }   // 応援：出した数字カードは+1
    const ate=eaterEatPlaced(f,placed,mon,mon?f.cards.indexOf(placed):-1);   // 食べられたら、装備は倒せていない（装備は旗に残る）
    showPlacementComment(card, f, posBefore);
    playSfx('place');
    parryNow=!ate&&willYaku(f); parryFlag=f;   // この1枚で役が揃うなら、同じタイミングの妨害わざはパリイで消える
    try{ advanceTurn(placed); } finally { parryNow=false; parryFlag=null; }
    if(forcedCf) comboLoss(DIS_PARAM.cfieldPenalty,`💀 カラフルフィールドに逆らった代償で、スーパーコンボが−${DIS_PARAM.cfieldPenalty}された！`,mon.color);
    if(!mon) closeCheck(fi, false);
    const refilled=autoRefill(1);
    render(); layoutHand(false);
    flyToUid(card.uid, fromRect, ()=>{
      if(refilled[0]) layoutHand(false, refilled[0].uid, refilled[0].fromRect);
      let defeat=null;
      if(mon&&!ate){ defeat=resolveMonsterDefeatByRef(mon, false, fi); closeCheck(fi, false); }
      busy=false; endCheck(); render();
      if(defeat) triggerMonsterDefeatFX(fi, defeat);
    });
    return true;
  }
  if(card.kind==='monster' && card.sub==='mark'){
    hand.splice(handIdx,1);
    { const cfm=flagMonster(f);
      if(cfm&&cfm.sub==='cfield'){   // カラフルフィールドに色の装備を置くと、フィールドがその色に変わる
        const rm=(cfm.color===card.color);   // 同じ色の装備なら、カラフルフィールドを消せる（違う色ならその色に変わる）
        if(rm) f.cards=f.cards.filter(c=>c!==cfm); else cfm.color=card.color;
        graveyard.push(card); playSfx('equipment'); advanceTurn(card);
        const refilled=autoRefill(1); render(); layoutHand(false);
        flyToUid(card.uid, fromRect, ()=>{ if(refilled[0]) layoutHand(false, refilled[0].uid, refilled[0].fromRect); busy=false; hint(rm?'カラフルフィールドを消した！':`カラフルフィールドが${CNAME[card.color]}に変わった！`); endCheck(); render(); });
        return true;
      } }
    const tr=f.cards.filter(c=>c.kind==='troop'), tgt=tr[tr.length-1], idxOf=tgt?f.cards.indexOf(tgt)+1:0;
    if(tgt){ if(tgt.origColor===undefined){ tgt.origColor=tgt.color; tgt.origAlt=tgt.altColor; tgt.origMixed=tgt.mixed; } tgt.color=card.color; tgt.altColor=undefined; tgt.mixed=undefined; }   // 色の装備：最後に置いたカード（3枚目）だけが染まる。その色は、その戦いの間だけ（戦いが終わると元の色に戻す）
    graveyard.push(card);
    playSfx('equipment');
    if(CHARACTER.id==='general') showComment(`お！${CNAME[card.color]}マークに染まったぞ！`);
    advanceTurn(card);
    const refilled=autoRefill(1);
    render(); layoutHand(false);
    flyToUid(card.uid, fromRect, ()=>{
      if(refilled[0]) layoutHand(false, refilled[0].uid, refilled[0].fromRect);
      busy=false; let after=''; try{ if(f.closed) after=reEvalClosedFlag(fi); }catch(e){ console.error(e); }
      hint(`${idxOf}枚目のカードが${CNAME[card.color]}マークに変わった！${after}`); endCheck(); render();
    });
    return true;
  }
  if(card.kind==='monster'){
    hand.splice(handIdx,1);
    const existingMon=flagMonster(f);
    if(existingMon){
      const priorBonus = monsterBonusFor(existingMon);
      const addedBonus = card.sub==='number' ? card.value : 5;
      let value=existingMon.value, color=existingMon.color;
      const mixNeg = card.sub==='number' && (card.value<0 || (existingMon.value!=null && existingMon.value<0));
      if(card.sub==='number') value = mixNeg ? (existingMon.sub==='combined'?priorBonus-5:existingMon.sub==='number'?priorBonus:0)+card.value : card.value;   // マイナスが絡むときは、それまでの合計(重ねた分も含む)に足し算（+7に−4で+3／+7+8に−9で+6）
      else color=card.color;
      const sub = (value!=null && color!=null) ? 'combined' : card.sub;
      const newAccumulated = priorBonus+addedBonus;
      const keep = (card.enemyCard && !existingMon.enemyCard) ? existingMon : card;   // 敵のカードを重ねるときは、こちらの装備のuidを残す
      const bothEnemy = !!card.enemyCard && !!existingMon.enemyCard;
      const placed={kind:'monster', sub, value, color, uid:keep.uid, accumulatedBonus:newAccumulated}; if(existingMon.pf) placed.pf=true;
      if(!keep.enemyCard){ const o={...keep}; delete o.accumulatedBonus; delete o.pf; placed.stackOrig=o; }   // 重ねてできた装備は、旗から離れたら元のカードに戻す（合体カードが山札に残らないように）
      if(bothEnemy) placed.enemyCard=true;
      const midx=f.cards.indexOf(existingMon);
      const cancelled = (sub==='number' && value===0);
      if(cancelled){ f.cards.splice(midx,1); const mine=[card,existingMon].find(x=>!x.enemyCard); if(mine){ delete mine.accumulatedBonus; graveyard.push(mine); } }   // ちょうど0になったら相殺して消える
      else f.cards[midx]=placed;
      delete existingMon.accumulatedBonus; if(!existingMon.enemyCard && keep!==existingMon && !cancelled) graveyard.push(existingMon);
      if(CHARACTER.id==='general' && card.sub==='number') showComment(`え！？更に${card.value}以上！？`);
      advanceTurn(placed);
      const refilled=autoRefill(1);
      render(); layoutHand(false);
      flyToUid(card.uid, fromRect, ()=>{
        if(refilled[0]) layoutHand(false, refilled[0].uid, refilled[0].fromRect);
        busy=false; hint(cancelled?'相殺！ 装備の数字がちょうど0になって消えた。':`${monsterName(placed)}${mixNeg?'になった':'に強化された'}！`); endCheck(); render();
      });
      return true;
    }
    const placed={kind:'monster', sub:card.sub, value:card.value, color:card.color, uid:card.uid}; if(card.origValue!==undefined) placed.origValue=card.origValue;   // 毒で下がった装備の数字は、旗から離れたら元に戻す
    if(card.enemyCard) placed.enemyCard=true;
    if(card.sub==='cfield'||card.sub==='pfield') placed.accumulatedBonus=0;
    f.cards.push(placed); eaterEatPlaced(f,placed,null,-1);
    if(CHARACTER.id==='general'){
      if(card.sub==='number') showComment(`おおっと！${card.value}以上置かないといけないぞ！大丈夫か！？`);
      else if(card.sub==='mark') showComment(`お！${CNAME[card.color]}マークを置くのか！`);
    }
    playSfx('equipment');
    advanceTurn(placed);
    const refilled=autoRefill(1);
    render(); layoutHand(false);
    flyToUid(card.uid, fromRect, ()=>{
      if(refilled[0]) layoutHand(false, refilled[0].uid, refilled[0].fromRect);
      busy=false; hint(monsterName(card)+'が旗に装着された。'); endCheck(); render();
    });
    return true;
  }
  if(card.type==='wipe'){
    if(nullOn()){ busy=false; hint(`🚫 無効の呪いで全滅の効果が無効（あと${dis.nullUntil-turnCounter}ターン）。`,true); return false; }
    const wasClosed=f.closed;
    if(wasClosed && f.result){
      score-=f.result.base;
    }
    const wasSealed=isLocked(f); f.lockedUntil=0; f.bomb=0;
    const cleared=f.cards.splice(0, f.cards.length).filter(c=>!isEnemyEq(c));
    graveyard.push(...cleared);
    f.closed=false; f.result=null; f.baseCombo=false; f.symbolColor=null; f.sheetSum=0; f.ren=false; f.renMul=0; f.renSt=undefined; f.renPre=false; f.renCounted=false;
    hand.splice(handIdx,1);
    graveyard.push(card);
    advanceTurn(card);
    const refilled=autoRefill(1);
    render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
    busy=false;
    hint(wasClosed?'全滅：封鎖済みの旗を未封鎖に戻した。':wasSealed?'全滅：封鎖を解いて、旗を空にした。':'全滅：旗のカードをすべて墓地へ送った（呪いの装備も消える）。');
    endCheck(); return true;
  }
  busy=false; return false;
}

// 墓地に捨てる当たり判定を広く：墓地ボタン・山札ボタンの周り（山札にドラッグすることはないので山札側も含む）と、その上の領域全体
function inGraveZone(x,y){
  const g=document.getElementById('gravePileBtn'), d=document.getElementById('deckPileBtn'); if(!g) return false;
  const gr=g.getBoundingClientRect(), dr=d?d.getBoundingClientRect():gr;
  // 山札・墓地の山のまわり（画面端にあって掴みにくいので少し広め）だけを捨てる範囲にする。以前は「山より上の画面全体」が範囲で、旗を外して離すと手札が捨てられていた
  const right=Math.max(gr.right,dr.right)+50, left=Math.min(gr.left,dr.left)-50, top=Math.min(gr.top,dr.top)-50, bottom=Math.max(gr.bottom,dr.bottom)+60;
  return [y,y-30].some(yy=>x>=left && x<=right && yy>=top && yy<=bottom);
}
function discardDraw(handIdx,okPen){
  const card=hand[handIdx]; if(!card||busy) return false;
  const enemyC=isEnemyCard(card), charm=hasAcc('charm_curse'), gloveFree=hasAcc('discard_glove')&&gloveUsed<ACC_NEW.glove*accX();   // 敵のカード（呪い・敵の装備）も捨てられるが、スーパーコンボ−ペナルティ
  if(activeDeck.length===0) lanternRefill();
  if(activeDeck.length===0){ gameAlert('山札がないので、捨てて引くことはできません。'); return false; }
  if(enemyC && !okPen && !charm){ askComboPenalty(1,()=>{ const j=hand.indexOf(card); if(j>=0) discardDraw(j,true); }); return false; }
  busy=true;
  hand.splice(handIdx,1);
  graveyard.push(card);
  if(gloveFree){ gloveUsed++; tutDiscarded=true; } else { advanceTurn(card); tutDiscarded=true; }
  playSfx('place');
  const refilled=autoRefill(1);
  render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false;
  hint(gloveFree?`🧤 捨て上手の手袋！ 1枚捨てて引いた（ターンは進まない・このwaveあと${Math.max(0,ACC_NEW.glove*accX()-gloveUsed)}回）`:'1枚捨てて、山札から1枚引いた。（1ターン消費）');
  if(enemyC&&!charm) applyComboPenalty(1);
  endCheck(); render();
  return true;
}
function useNecromancer(handIdx){
  busy=true;
  const used=hand.splice(handIdx,1)[0];
  advanceTurn(used);
  const revived=graveyard.filter(c=>c.kind==='monster' && c.sub!=='combined');
  graveyard=graveyard.filter(c=>!(c.kind==='monster' && c.sub!=='combined'));
  graveyard.push(used);
  activeDeck.push(...revived); shuffle(activeDeck);
  const refilled=autoRefill(1);
  render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false; hint(`鍛治職人：墓地の装備${revived.length}個が山札へ戻った。`); endCheck(); render();
}

function guidExists(){ return !!(pending&&(pending.skillCard||hand.some(c=>c.uid===pending.handUid))); }
function guidTake(){ if(pending.skillCard){ spec.mon++; return pending.skillCard; } const i=hand.findIndex(c=>c.uid===pending.handUid); return i<0?null:hand.splice(i,1)[0]; }   // 溶かす：手札のカードではなく特殊技の撤収（使用してもターンは進まず、墓地へ。次の戦いには持ち越さない）
function useGuidance(handIdx){
  if(guidanceTargets(0).length===0) return hint('動かせるカードが盤面にありません。',true);
  busy=false;
  pending={type:'guidance', step:0, handUid:hand[handIdx].uid};
  render();
  hint('カードを移したい旗をタップ');
}
function useDuplicate(handIdx){
  if(hand.length<2) return hint('複製できる他のカードがありません。',true);
  busy=false;
  pending={type:'duplicate', handIdx};
  render();
  hint('複製したい手札のカードをタップしてください。');
}
const holyHandOK=c=>isCurse(c)||isEnemyEq(c);
const holyFlagCands=()=>flags.map((f,i)=>({f,i})).filter(({f,i})=>(f.cards.some(isEnemyEq)||f.bomb>0||isLocked(f)||haunt[i]>0||blindOn(f)||(f.eater&&f.eater>enemyTurn)||arrowOn(f)));
const holyGlobals=()=>{ const L=[];   // 聖水で消せる「今かかっている敵の効果」（旗ではなく全体にかかるもの）
  if(poisonOn()) L.push({k:'rain',label:'🌧 マイナスレインを止める',clear:()=>{ dis.poisonUntil=0; }});
  if(dis.halfColor&&enemyTurn<dis.halfUntil) L.push({k:'col',label:`🎨 ${CNAME[dis.halfColor]}の${dis.halfMul===0?'色封じ':'色半減'}を解く`,clear:()=>{ dis.halfColor=null; dis.halfUntil=0; }});
  if((dis.venomUntil||0)>0&&turnCounter<=dis.venomUntil) L.push({k:'venom',label:'☠ 毒を消す',clear:()=>{ dis.venomUntil=0; }});
  if(disDarkOn()) L.push({k:'dark',label:'🌑 暗闇を晴らす',clear:()=>{ dis.darkUntil=0; }});
  if(nullOn()) L.push({k:'null',label:'🚫 無効を解く',clear:()=>{ dis.nullUntil=0; }});
  if(disGuardOn()||dis.halfNext) L.push({k:'guard',label:'🛡 敵の防御を解く',clear:()=>{ dis.guardN=0; dis.guardUntil=0; dis.halfNext=false; try{ syncGuardFx(); }catch(e){} }});
  return L; };
function holyAll(skipUid){   // 聖水：今かかっている状態異常を全部まとめて消す（予定の妨害や、もう消えたカードは対象外）。消したものの名前を返す
  const done=[];
  holyGlobals().forEach(g=>{ g.clear(); done.push(g.label.replace(/^\S+ /,'').replace(/(を止める|を解く|を消す|を晴らす)$/,'')); });
  let fn=0; holyFlagCands().forEach(({f,i})=>{ f.cards=f.cards.filter(c=>!isEnemyEq(c)); f.bomb=0; f.lockedUntil=0; f.blindUntil=0; f.eater=0; f.arrow=null; delete haunt[i]; fn++; });
  if(fn) done.push(`旗${fn}本の呪い`);
  const hc=hand.filter(c=>c.uid!==skipUid&&holyHandOK(c)); if(hc.length){ hand=hand.filter(c=>!hc.includes(c)); done.push(`手札の呪い${hc.length}枚`); }
  return done;
}
const holyAny=skipUid=>holyGlobals().length>0||holyFlagCands().length>0||hand.some(c=>c.uid!==skipUid&&holyHandOK(c));
function useHoly(handIdx){
  const used=hand[handIdx]; if(!used) return;
  if(!holyAny(used.uid)) return hint('今かかっている状態異常がありません。',true);
  const h0=hand.length, done=holyAll(used.uid), gone=h0-hand.length;   // 手札から消した呪いの枚数ぶん、山札から補充する
  pending={type:'holy', uid:used.uid}; finishHoly(`💧 聖水：状態異常をすべて消した！（${done.join('・')}）`, gone);
}
function finishHoly(msg,extra){
  const hi=hand.findIndex(c=>c.uid===pending.uid), used=hand[hi]; pending=null;
  if(hi>=0){ hand.splice(hi,1); graveyard.push(used); advanceTurn(used); }
  const refilled=autoRefill(1+(extra||0));
  playSfx('shuffle'); render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false; hint(msg); endCheck(); render();
}
function resolveHolyHand(idx){
  const c=hand[idx]; if(!c||c.uid===pending.uid) return;
  if(!holyHandOK(c)) return hint('そのカードは呪いではありません。呪いのカードをタップしてください。',true);
  hand.splice(idx,1); finishHoly(`💧 聖水：${isCurse(c)?c.name:cardDisplayName(c)}を取り除いた！`,1);
}
function resolveHolyFlag(i){
  const f=flags[i]; if(!holyFlagCands().some(x=>x.i===i)) return hint('その旗には取り除ける呪いがありません。',true);
  f.cards=f.cards.filter(c=>!isEnemyEq(c)); f.bomb=0; f.lockedUntil=0; f.blindUntil=0; f.eater=0; f.arrow=null; delete haunt[i];
  finishHoly(`💧 聖水：F${i+1}の呪い（敵の装備・ボム・封鎖・ワームホール・ブラインド）を取り除いた！`,0);
}
function useRevolution(handIdx){
  if(!hand.some((c,i)=>i!==handIdx&&c.kind==='troop')) return hint('手札に数字カードがありません。',true);
  busy=true;
  const used=hand.splice(handIdx,1)[0]; graveyard.push(used);
  hand.forEach(c=>{
    if(c.kind==='troop'){
      if(c.origValue===undefined) c.origValue=c.value;
      c.value=Math.min(10,Math.max(1,11-c.value));
    }
  });
  advanceTurn(used);
  const refilled=autoRefill(1);
  render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false; hint('大革命：手札の数字がすべて反転した！（1↔10、2↔9、3↔8、4↔7、5↔6）'); endCheck(); render();
}
function useAllShuffle(handIdx){   // 特別カード：手札を全部山札に入れて、完全にシャッフルして引き直す
  busy=true;
  const used=hand.splice(handIdx,1)[0]; graveyard.push(used);
  activeDeck.push(...hand.splice(0)); shuffle(activeDeck);
  advanceTurn(used);
  const drawn=[]; for(let i=0;i<currentHandMax();i++){ const c=drawFromPools(); if(!c) break; hand.push(c); drawn.push(c); }
  const from=document.getElementById('deckPileBtn').getBoundingClientRect();
  playSfx('shuffle'); render(); drawn.forEach((c,i)=>setTimeout(()=>layoutHand(false,c.uid,from),i*60));
  setTimeout(()=>{ busy=false; hint('シャッフル：手札を山札に戻して、完全にシャッフルした！'); endCheck(); render(); }, drawn.length*60+380);
}
let orgMap=new Map();   // 新体制で姿が変わったカード uid → 元のカード（この戦いが終わると戻す）
const orgConvertible=c=>!!c&&!c.temp&&!c.purchased&&!c.enemyPlaced&&!c.special&&!isCurse(c)&&(c.kind==='troop'||c.kind==='tactics'||c.kind==='wild'||c.kind==='monster');
function orgNew(c){
  const base={uid:c.uid,inDeck:c.inDeck}, pick=a=>a[Math.floor(Math.random()*a.length)];
  if(c.kind==='troop') return {kind:'monster',...pick(MONSTERS.filter(m=>!(m.sub==='mark'&&!GAME_COLORS.includes(m.color)))),...base};   // 数字→装備
  if(c.kind==='monster') return {kind:'tactics',...pick(TACTICS_ON.filter(t=>t.type==='alexander'?CHARACTER.blueInf:t.type==='darius'?CHARACTER.redInf:true)),...base};   // 装備→軍師
  return {kind:'troop',color:pick(GAME_COLORS),value:1+Math.floor(Math.random()*10),...base};   // 軍師→数字
}
function useOrgRev(handIdx){   // 特別カード：山札と手札のカードの種類をぐるっと入れ替える（この戦いの間だけ）
  busy=true;
  const used=hand.splice(handIdx,1)[0]; graveyard.push(used);
  let n=0;
  lgOp('新体制',()=>{
    const conv=arr=>arr.map(c=>{ if(!orgConvertible(c)) return c; if(!orgMap.has(c.uid)) orgMap.set(c.uid,c); n++; return orgNew(c); });
    hand=conv(hand); activeDeck=conv(activeDeck);
  });
  advanceTurn(used);
  const refilled=autoRefill(1);
  playSfx('shuffle'); render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false; hint(`新体制：山札と手札の${n}枚が別の種類に変わった！（この戦いが終わると元に戻る）`); endCheck(); render();
}
function revertOrgRev(){   // 戦いが終わったら、新体制で変わったカードを元に戻す
  if(!orgMap.size) return;
  lgOp('新体制の終わり',()=>{
    const fix=arr=>arr.map(c=>{ const o=c&&orgMap.get(c.uid); if(!o) return c; o.inDeck=deckUids.has(o.uid); return o; });
    activeDeck=fix(activeDeck); hand=fix(hand); graveyard=fix(graveyard); grandDeck=fix(grandDeck); pendingRewardCards=fix(pendingRewardCards); stomach=fix(stomach);
  });
  orgMap=new Map();
}
function expireSpecial(){   // 特別カードは、使い切れなくても次の戦いに持ち越す（消さない）
  return;
  const sp=c=>c&&c.special;
  if(![activeDeck,hand,graveyard,stomach].some(a=>a.some(sp))) return;
  lgOp('特別カードの期限切れ',()=>{ activeDeck=activeDeck.filter(c=>!sp(c)); hand=hand.filter(c=>!sp(c)); graveyard=graveyard.filter(c=>!sp(c)); stomach=stomach.filter(c=>!sp(c)); });
}
function useSplit(handIdx){
  if(!hand.some((c,i)=>i!==handIdx&&c.kind==='troop')) return hint('分裂できる部隊カードが手札にありません。',true);
  busy=false;
  pending={type:'split', handIdx};
  render();
  hint('分裂させる部隊カードをタップしてください。');
}
function resolveSplit(idx){
  const src=hand[idx];
  if(idx===pending.handIdx||!src||src.kind!=='troop') return;
  busy=true;
  const usedIdx=pending.handIdx, used=hand[usedIdx];
  const a=src.value<2?1:1+Math.floor(Math.random()*(src.value-1)), b=src.value<2?1:src.value-a;   // 1は1と1の2枚になる
  if(src.origValue===undefined) src.origValue=src.value;
  const total=src.value;
  src.value=a;
  const clone={kind:'troop',color:src.color,altColor:src.altColor,mixed:src.mixed,value:b,uid:uid(),temp:true};
  const fromRect=rectOfUid(src.uid);
  hand.splice(usedIdx,1); graveyard.push(used);
  hand.push(clone);
  pending=null;
  advanceTurn(used);
  const refilled=autoRefill(Math.max(0,currentHandMax()-hand.length));   // 使った1枚が減り、分裂で1枚増えるので、手札は上限のまま
  render(); layoutHand(false, clone.uid, fromRect);
  busy=false; endCheck(); render();
  hint(total<2?'分裂！1が1と1の2枚になった。':`分裂！${total}が${a}と${b}に分かれた。`);
}
function useRedye(handIdx){   // 染め直し：手札の数字カード1枚を、好きな色に変える（この戦いの間）
  if(!hand.some((c,i)=>i!==handIdx&&c.kind==='troop')) return hint('色を変えられる数字カードが手札にありません。',true);
  busy=false; pending={type:'redye', handIdx}; render();
  hint('色を変える数字カードをタップしてください。');
}
function resolveRedye(idx){
  const src=hand[idx]; if(idx===pending.handIdx||!src||src.kind!=='troop') return;
  const usedUid=hand[pending.handIdx].uid, srcUid=src.uid, cols=GAME_COLORS.filter(c=>c!==src.color||src.mixed);
  pickDialog('🎨 染め直し：何色に変える？', cols.map(c=>({label:CNAME[c],html:`${miniIcon(EMBLEM[c],CFILL[c])} ${CNAME[c]}`})), a=>{
    const ui=hand.findIndex(c=>c.uid===usedUid), s2=hand.find(c=>c.uid===srcUid); if(ui<0||!s2||!pending||pending.type!=='redye') return;
    busy=true; const col=cols[a], from=CNAME[s2.color];
    if(s2.origColor===undefined){ s2.origColor=s2.color; s2.origAlt=s2.altColor; s2.origMixed=s2.mixed; }
    s2.color=col; s2.altColor=undefined; s2.mixed=false;
    const used=hand.splice(ui,1)[0]; graveyard.push(used); pending=null;
    advanceTurn(used);
    const refilled=autoRefill(1);
    render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
    busy=false; hint(`染め直し：${from}の${s2.value}が${CNAME[col]}に変わった！`); endCheck(); render();
  });
}
function useFusion(handIdx){
  const troopCount=hand.filter(c=>c.kind==='troop').length;
  if(troopCount<2) return hint('融合できる部隊カードが手札に2枚必要です。',true);
  busy=false;
  pending={type:'fusion', handIdx, chosen:[]};
  render();
  hint('融合する部隊カードを2枚タップしてください（0/2）。');
}
function fusionTap(idx){
  const c=hand[idx];
  if(idx===pending.handIdx || c.kind!=='troop') return;
  const i=pending.chosen.indexOf(idx);
  if(i>=0){ pending.chosen.splice(i,1); }
  else if(pending.chosen.length<2){ pending.chosen.push(idx); }
  render();
  hint(`融合する部隊カードを2枚タップしてください（${pending.chosen.length}/2）。`);
  if(pending.chosen.length===2) resolveFusion();
}
function resolveFusion(){
  busy=true;
  const [i1,i2]=pending.chosen.sort((a,b)=>a-b);
  const cardA=hand[i2], cardB=hand[i1];
  const usedIdx=pending.handIdx;
  const used=hand[usedIdx];
  const lo = cardA.value<=cardB.value ? cardA : cardB;
  const hi = cardA.value<=cardB.value ? cardB : cardA;
  const overflow = lo.value + hi.value - 10;
  const newHi={kind:'troop', color:hi.color, altColor:hi.altColor, mixed:hi.mixed, value:Math.min(10,lo.value+hi.value), uid:hi.uid, temp:hi.temp, origValue: hi.origValue!==undefined?hi.origValue:hi.value, origColor:hi.origColor, origAlt:hi.origAlt, origMixed:hi.origMixed};
  const idxHi=hand.indexOf(hi);
  hand[idxHi]=newHi;
  let hintMsg;
  if(overflow>=1){
    const newLo={kind:'troop', color:lo.color, altColor:lo.altColor, mixed:lo.mixed, value:overflow, uid:lo.uid, temp:lo.temp, origValue: lo.origValue!==undefined?lo.origValue:lo.value, origColor:lo.origColor, origAlt:lo.origAlt, origMixed:lo.origMixed};
    const idxLo=hand.indexOf(lo);
    hand[idxLo]=newLo;
    hintMsg=`融合！${CNAME[lo.color]}${overflow}と${CNAME[hi.color]}10に分裂した。`;
  } else {
    hand.splice(hand.indexOf(lo),1);
    graveyard.push(lo);
    hintMsg=`融合！${CNAME[hi.color]}${newHi.value}、1枚にまとまった。`;
  }
  hand.splice(hand.indexOf(used),1);
  graveyard.push(used);
  pending=null;
  advanceTurn(used);
  const refilled=autoRefill(Math.max(1,currentHandMax()-hand.length));   // 手札は常に上限まで補充
  render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false; endCheck(); render();
  hint(hintMsg);
}
function cancelPending(){
  if(pending && pending.type==='discard' && pending.scout && !busy){   // 補充のキャンセル：引いた3枚を山札の上に戻し、補充カードを手札へ戻す（ターンは進んでいない）
    const dr=pending.drawn||[]; const back=[];
    dr.forEach(u=>{ const i=hand.findIndex(c=>c.uid===u); if(i>=0) back.push(hand.splice(i,1)[0]); });
    back.reverse().forEach(c=>activeDeck.push(c));
    hand.splice(Math.min(pending.handIdx,hand.length),0,pending.used);
    pending=null; picked=null; busy=false; render(); layoutHand(false); hint('補充をキャンセルしました。'); return;
  }
  if(!pending || pending.type==='discard' || pending.type==='rehire' || pending.type==='spitdiscard') return;
  if(pending.type==='replace_select' && pending.used){ hand.splice(Math.min(pending.handIdx,hand.length),0,pending.used); }
  pending=null; picked=null; busy=false;
  render(); layoutHand(false);
  hint('キャンセルしました。');
}
function discardGuidanceCard(target){
  if(!pending || pending.type!=='guidance' || pending.step!==1) return false;
  if(!guidExists()){
    console.error('guidance: hand card not found for uid', pending.handUid);
    pending=null; busy=false; render();
    hint('誘導カードが見つかりませんでした。',true);
    return true;
  }
  busy=true;
  const src=flags[pending.from];
  const card=src.cards.splice(pending.cardIdx,1)[0];
  if(!card){
    pending=null; busy=false; render();
    hint('カードの選択が無効になっていました。もう一度お試しください。',true);
    return true;
  }
  const reopened=!!src.closed;
  if(reopened){ if(src.result) score-=src.result.base; src.closed=false; src.result=null; src.baseCombo=false; src.symbolColor=null; src.sheetSum=0; }
  const sk=!!pending.skillCard;
  const usedGuidance=guidTake();
  graveyard.push(usedGuidance);
  if(target==='grave'){ graveyard.push(card); } else { activeDeck.push(card); shuffle(activeDeck); }
  pending=null;
  if(!sk) advanceTurn(usedGuidance);
  render(); layoutHand(false);
  busy=false; endCheck(); render();
  hint((reopened?'封鎖を解いて、':'')+(target==='grave' ? `${cardDisplayName(card)}を墓地に捨てた。` : `${cardDisplayName(card)}を山札に戻した。`));
  return true;
}
function guidanceTargets(step){
  if(step===0) return flags.map((f,i)=>i).filter(i=>flags[i].cards.length>0);   // 役が決まった（完成した）旗も選べる：動かすと、その旗は未完成に戻る   // 封鎖済み(完成)の旗も選べる（その場合は除去のみ）   // 封鎖中の旗も選べる（その場合は除去のみ）
  const from=pending.from;
  const src=flags[from];
  if(!src) return [];
  const card=src.cards[pending.cardIdx];
  if(!card) return [];
  if(pending.step===2) return pending.dest>=0?[pending.dest]:[];
  return flags.map((f,i)=>i).filter(i=>i!==from && guidAddOK(card,i) || (i!==from && guidSwapList(i).length>0));
}
function guidAddOK(card,i){   // 空きに追加できるか（完成した旗には追加できない）
  const f=flags[i]; if(f.closed || isLocked(f)) return false;
  const dm=flagMonster(f);
  if(card.kind==='monster') return !dm && f.cards.length<3;   // 装備は、装備のない旗にだけ動かせる
  if(dm) return monOK(card,f) && fitsFormation(card,f);
  return f.cards.length<3 && fitsFormation(card, f);
}
function guidFlagOK(f,cards,moved){   // cards という並びにした時、その旗として成り立つか
  const old=f.cards; f.cards=cards; let ok=true;
  try{
    const mons=cards.filter(c=>c&&c.kind==='monster'); if(mons.length>1) ok=false;
    if(ok&&mons.length===1) ok=cards.every(c=>c.kind==='monster'||monOK(c,f));
    if(ok&&moved.kind!=='monster'){ f.cards=cards.filter(c=>c!==moved); ok=fitsFormation(moved,f); }
  }catch(e){ ok=false; }
  f.cards=old; return ok;
}
function guidSwapList(i){   // 移すカードと入れ替えられる、i番目の旗のカード（番号）
  const from=pending.from, src=flags[from], d=flags[i]; if(!src||!d||i===from) return [];
  if(isLocked(d)) return [];
  const A=src.cards[pending.cardIdx]; if(!A) return [];
  const out=[];
  d.cards.forEach((B,j)=>{
    if(!B) return;
    if(B===flagMonster(d)) return;   // 旗のフィールド（カラフル等）自体は、カードと交換できない
    const dc=d.cards.map((c,k)=>k===j?A:c), sc=src.cards.map((c,k)=>k===pending.cardIdx?B:c);
    const pfD=flagMonster(d)&&(flagMonster(d).sub==='pfield'||flagMonster(d).pf), pfS=flagMonster(src)&&(flagMonster(src).sub==='pfield'||flagMonster(src).pf);
    if((pfD&&A.kind==='troop')||(pfS&&B.kind==='troop')) return;   // パニックフィールドの旗との交換は、数字が逆転するので対象外
    if(guidFlagOK(d,dc,A)&&guidFlagOK(src,sc,B)) out.push(j);
  });
  return out;
}
function guidReopen(f){ if(f.closed){ if(f.result) score-=f.result.base; f.closed=false; f.result=null; f.baseCombo=false; f.symbolColor=null; f.sheetSum=0; } }
function guidSwap(fi,j){
  if(!pending||pending.type!=='guidance') return;
  if(!guidSwapList(fi).includes(j)) return hint('そのカードとは交換できません。',true);
  if(!guidExists()){ pending=null; busy=false; render(); hint('誘導カードが見つかりませんでした。',true); return; }
  busy=true;
  const from=pending.from, src=flags[from], d=flags[fi], A=src.cards[pending.cardIdx], B=d.cards[j];
  const fromRect=rectOfUid(A.uid), wasClosed=!!d.closed;
  guidReopen(d); guidReopen(src);
  d.cards[j]=A; src.cards[pending.cardIdx]=B;
  const sk=!!pending.skillCard, used=guidTake(); graveyard.push(used);
  pending=null;
  if(!sk) advanceWithParry(A,[fi,from]);
  closeCheck(fi,false); closeCheck(from,false);
  render(); layoutHand(false);
  flyToUid(A.uid, fromRect, ()=>{ try{ busy=false; endCheck(); render(); }catch(e){ busy=false; render(); } });
  hint(`${cardDisplayName(A)}と${cardDisplayName(B)}を入れ替えた。`+(wasClosed?'（完成していた旗は、役を計算し直した）':''));
}
function chooseGuidanceCard(cardIdx){
  if(!pending || pending.type!=='guidance' || pending.step!=='choose') return;
  pending.cardIdx=cardIdx; pending.step=1; render(); hint('移す先の旗をタップ');
}
function guidanceReturn(cardIdx){   // 撤収：選んだ旗のカードを手札に戻す（完成していた旗は未封鎖に戻る）
  if(!guidExists()){ pending=null; busy=false; render(); hint('誘導カードが見つかりませんでした。',true); return; }
  const src=flags[pending.from], card=src&&src.cards.splice(cardIdx,1)[0];
  if(!card){ pending=null; busy=false; render(); hint('カードの選択が無効になっていました。もう一度お試しください。',true); return; }
  const reopened=!!src.closed;
  if(reopened){ if(src.result) score-=src.result.base; src.closed=false; src.result=null; src.baseCombo=false; src.symbolColor=null; src.sheetSum=0; }
  const sk=!!pending.skillCard;
  const used=guidTake(); graveyard.push(used);
  delete card.autoPlaced; delete card.autoFresh;   // 敵が置いたカードも、戻せば普通のカードとして使える
  hand.push(card);
  pending=null; busy=true;
  if(!sk) advanceTurn(used);
  render(); layoutHand(false);
  busy=false; endCheck(); render();
  hint((reopened?'封鎖を解いて、':'')+`${cardDisplayName(card)}を手札に戻した。`);
}
function resolveGuidance(fi){
 try{
  if(pending.step===0){
    if(!guidanceTargets(0).includes(fi)) return hint('その旗にはカードがありません。',true);
    pending.from=fi;
    if(flags[fi].cards.length===1){ pending.cardIdx=0; pending.step=1; render(); hint('移す先の旗をタップ'); }
    else { pending.step='choose'; render(); hint('移したいカードをタップ（旗の中のカードを直接タップ）'); }
    return;
  }
  if(pending.step===2) return;
  if(!guidanceTargets(1).includes(fi)) return gameAlert('そこには移動できません。\n（封鎖中の旗、条件を満たさない旗、交換できるカードがない旗には動かせません）');
  { const card0=flags[pending.from].cards[pending.cardIdx], addOK=card0&&guidAddOK(card0,fi), sw=guidSwapList(fi);
    const askSwap=()=>{ if(!pending) return; if(sw.length===1){ guidSwap(fi,sw[0]); return; } pending.step=2; pending.dest=fi; render(); hint('入れ替えたいカードを、旗の中からタップ'); };
    if(sw.length>0 && addOK){ showConfirm('空きがあります。そのまま追加しますか？\n（「いいえ」を選ぶと、入れ替えるカードを選べます）',()=>{ if(pending) resolveGuidanceAdd(fi); },askSwap); return; }
    if(sw.length>0 && !addOK){ askSwap(); return; } }
  resolveGuidanceAdd(fi);
 } catch(err){ console.error('resolveGuidance error:', err); busy=false; pending=null; render(); hint('誘導でエラーが発生したため中断しました。',true); }
}
function advanceWithParry(c,fis){   // 誘導で役が揃った時も、通常の配置と同じく、同じタイミングの敵の妨害をパリイで消す
  let pf=null; try{ pf=fis.map(i=>flags[i]).find(f=>willYaku(f))||null; }catch(e){}
  parryNow=!!pf; parryFlag=pf;
  try{ dlog('guid_parry',{parry:!!pf, acc:(()=>{ try{ return accEquippedDefs().map(d=>d.id).join(','); }catch(e){ return ''; } })(), vals:fis.map(i=>(flags[i]?flags[i].cards.map(c=>c.kind==='troop'?val(c):'-').join(','):'')).join(' / '), sched:enemySched[enemyTurn+1]||null, flags:fis.map(i=>{ const f=flags[i]; let r=null; try{ r=f&&evaluate(f); }catch(e){} return {i, cards:f?dbgFlagStr(f):'', closed:!!(f&&f.closed), negated:!!(f&&f.negated), monster:!!(f&&flagMonster(f)), mult:r?r.mult:null, name:r&&r.name||null}; })}); }catch(e){}   // 誘導のあとのパリイ判定の記録（パリイされなかった時の原因調べ用）
  try{ advanceTurn(c); } finally { parryNow=false; parryFlag=null; }
}
function resolveGuidanceAdd(fi){
 try{
  if(!guidExists()){
    console.error('guidance: hand card not found for uid', pending.handUid);
    pending=null; busy=false; render();
    hint('誘導カードが見つかりませんでした。',true);
    return;
  }
  busy=true;
  const src=flags[pending.from];
  const card=src.cards.splice(pending.cardIdx,1)[0];
  if(!card){
    pending=null; busy=false; render();
    hint('カードの選択が無効になっていました。もう一度お試しください。',true);
    return;
  }
  const from=rectOfUid(card.uid);
  const destFlag=flags[fi];
  let destMonster=flagMonster(destFlag);
  if(destMonster && card.kind==='monster'){
    src.cards.splice(pending.cardIdx,0,card);
    busy=false; pending=null; render();
    gameAlert('装備のある旗には、装備カードは移動できません。');
    return;
  }
  if(destMonster && !monOK(card,destFlag)){
    src.cards.splice(pending.cardIdx,0,card);
    busy=false; pending=null; render();
    hint('その旗の装備の条件を満たせません。',true);
    return;
  }
  if(destMonster && !fitsFormation(card,destFlag)){
    src.cards.splice(pending.cardIdx,0,card);
    busy=false; pending=null; render();
    hint('旗の他のカードとの並び（色・数字・連番）の条件を満たせません。',true);
    return;
  }
  if(card.kind==='troop' && destMonster && (destMonster.sub==='pfield'||destMonster.pf)){   // パニックフィールドの旗：普通に置く時と同じく、数字が逆転する（1回だけ）
    if(card.origValue===undefined) card.origValue=card.value; card.value=11-card.value;
    if(destMonster.sub==='pfield'){ const ix=destFlag.cards.indexOf(destMonster); if(ix>=0) destFlag.cards.splice(ix,1); } else delete destMonster.pf;
    destMonster=flagMonster(destFlag);
  }
  guidReopen(src);   // 完成していた旗からカードを動かしたら、その旗は未完成に戻る（役の点も消える）
  if(destMonster){ const midx=destFlag.cards.indexOf(destMonster); destFlag.cards[midx]=card; }
  else { destFlag.cards.push(card); }
  const sk=!!pending.skillCard;
  const usedGuidance=guidTake();
  graveyard.push(usedGuidance);
  pending=null;
  if(!sk) advanceWithParry(card,[fi]);
  const triggersDefeat = !!destMonster;
  if(!triggersDefeat) closeCheck(fi, false);
  const refilled=sk?[]:autoRefill(1);
  render(); layoutHand(false);
  flyToUid(card.uid, from, ()=>{
    try{
      if(refilled[0]) layoutHand(false, refilled[0].uid, refilled[0].fromRect);
      let defeat=null;
      if(triggersDefeat){
        defeat=resolveMonsterDefeatByRef(destMonster, false, fi);
        closeCheck(fi, false);
      }
      busy=false; endCheck(); render();
      if(defeat) triggerMonsterDefeatFX(fi, defeat);
    } catch(err){
      console.error('resolveGuidance callback error:', err);
      busy=false; pending=null; render();
    }
  });
 } catch(err){
   console.error('resolveGuidance error:', err);
   busy=false; pending=null; render();
   hint('誘導でエラーが発生したため中断しました。',true);
 }
}

function useScout(handIdx){
  if(activeDeck.length===0) return hint('山札が尽きています。',true);
  busy=true;
  const used=hand.splice(handIdx,1)[0];   // 補充カードは、捨てるカードを確定するまで手札から外して持っておく（キャンセルすれば戻る。ターンも確定まで進まない）
  const drawn=[];
  for(let i=0;i<3;i++){
    const c=drawFromPools();
    if(!c) break;
    hand.push(c); drawn.push(c);
  }
  const from=document.getElementById('deckPileBtn').getBoundingClientRect();
  render(); drawn.forEach((c,i)=>setTimeout(()=>layoutHand(false,c.uid,from),i*90));
  setTimeout(()=>{ pending={type:'discard',chosen:[],scout:true,used,handIdx,drawn:drawn.map(c=>c.uid)}; busy=false; render(); hint('捨てる手札を2枚タップ（0/2）。やめるなら✕キャンセル'); }, 420);
}
function discardTap(idx){
  const i=pending.chosen.indexOf(idx);
  if(i>=0) pending.chosen.splice(i,1); else if(pending.chosen.length<2) pending.chosen.push(idx);
  const en=pending.chosen.filter(j=>isEnemyCard(hand[j])).length;
  render(); hint(`捨てる手札を2枚タップ（${pending.chosen.length}/2）。選び終えたら確定。${en?`⚠敵のカード${en}枚＝スーパーコンボ−${DIS_PARAM.removePenalty*en}`:''}`, !!en);
}
function confirmDiscard(){
  if(!pending || pending.type!=='discard' || pending.chosen.length!==2) return;
  { const en=pending.chosen.filter(j=>isEnemyCard(hand[j])).length; if(en&&!pending.okPen&&!hasAcc('charm_curse')){ askComboPenalty(en,()=>{ if(pending){ pending.okPen=true; confirmDiscard(); } }); return; } }
  busy=true;
  const uids=pending.chosen.map(i=>hand[i].uid);
  uids.forEach(u=>{ const el=document.querySelector(`.hand [data-uid="${u}"]`); if(el){ el.style.transform+=' translateY(80px)'; el.style.opacity=0; } });
  setTimeout(()=>{
    const discarded=pending.chosen.map(i=>hand[i]), enN=discarded.filter(isEnemyCard).length;
    graveyard.push(...discarded.filter(c=>!isEnemyCard(c)));   // 敵のカードは墓地にも行かず消える
    pending.chosen.sort((a,b)=>b-a).forEach(i=>hand.splice(i,1));
    const scoutUsed=pending.scout?pending.used:null;
    pending=null; busy=false;
    if(scoutUsed){ graveyard.push(scoutUsed); advanceTurn(scoutUsed); }   // 補充の確定：ここでカードを使い、ターンが進む
    render(); layoutHand(false); hint(''); if(enN&&!hasAcc('charm_curse')) applyComboPenalty(enN); endCheck(); render();
  },280);
}

function useShuffle(handIdx){
  const usedCard=hand.splice(handIdx,1)[0];   // 使った差し替えカードは、選択中は手札から外しておく
  pending={type:'replace_select', handIdx, used:usedCard, chosen:[]};
  busy=false;
  render(); layoutHand(false);
  hint('墓地に送って引き直したいカードをタップ（何枚でもOK）。選び終えたら確定。');
}
function replaceTap(idx){
  const i=pending.chosen.indexOf(idx);
  if(i>=0) pending.chosen.splice(i,1); else pending.chosen.push(idx);
  const en=pending.chosen.filter(j=>isEnemyCard(hand[j])).length;
  render();
  hint(`墓地に送って引き直したいカードをタップ（${pending.chosen.length}枚選択中）。選び終えたら確定。${en?`⚠敵のカード${en}枚＝スーパーコンボ−${DIS_PARAM.removePenalty*en}`:''}`, !!en);
}
function confirmReplace(){
  if(!pending || pending.type!=='replace_select') return;
  { const en=pending.chosen.filter(j=>isEnemyCard(hand[j])).length; if(en&&!pending.okPen&&!hasAcc('charm_curse')){ askComboPenalty(en,()=>{ if(pending){ pending.okPen=true; confirmReplace(); } }); return; } }
  busy=true;
  const chosen=pending.chosen.slice();
  const uids=chosen.map(i=>hand[i].uid);
  uids.forEach(u=>{ const el=document.querySelector(`.hand [data-uid="${u}"]`); if(el){ el.style.transform+=' translateY(80px)'; el.style.opacity=0; } });
  setTimeout(()=>{
    const used=pending.used;
    const discarded=chosen.map(i=>hand[i]), enN=discarded.filter(isEnemyCard).length;
    graveyard.push(used, ...discarded.filter(c=>!isEnemyCard(c)));   // 敵のカードは墓地にも行かず消える
    chosen.slice().sort((a,b)=>b-a).forEach(i=>hand.splice(i,1));
    pending=null;
    advanceTurn(used);
    const n=discarded.length+1, drawn=[];
    for(let i=0;i<n;i++){
      const c=drawFromPools();
      if(!c) break;
      hand.push(c); drawn.push(c);
    }
    const from=document.getElementById('deckPileBtn').getBoundingClientRect();
    render(); drawn.forEach((c,i)=>setTimeout(()=>layoutHand(false,c.uid,from),i*60));
    setTimeout(()=>{ busy=false; endCheck(); render(); hint(''); if(enN&&!hasAcc('charm_curse')) applyComboPenalty(enN); }, drawn.length*60+380);
  },280);
}
let defeatCause='';   // 敵の攻撃以外（毒など）で倒れた時の原因（敗北画面に出す）
function hurtPlayer(d,msg){   // 敵の効果などで、HPが直接減る（ふんばり・体力ストックの復活・敗北まで面倒を見る）
  d=shieldAbsorb(d);
  if(d>0&&hasAcc('thorns')&&bossHp>1){ bossHp=Math.max(1,bossHp-d*accX()); try{ animateBossHp(bossHp,350); }catch(e){} }
  const preHp=playerHp; playerHp=Math.max(0,playerHp-d);
  screenShake(); hint(msg,true); renderBattle();
  if(playerHp<=0 && tryRevive()){ renderBattle(); return true; }
  if(playerHp<=0){ defeatCause=msg||''; gameEnded=true; busy=true; setTimeout(()=>triggerDefeatFX(()=>{ playerLost(Math.max(0,d-preHp)); }), 400); return false; }
  return true;
}
function performFreeShuffle(recycle){
  busy=true;
  if(recycle){
    const rec=graveyard.filter(c=>!c.purchased);
    graveyard=graveyard.filter(c=>!rec.includes(c));
    grandDeck.push(...rec);
  }
  activeDeck.push(...hand.splice(0));
  shuffle(activeDeck);
  const n=currentHandMax(), drawn=[];
  for(let i=0;i<n;i++){
    const c=drawFromPools();
    if(!c) break;
    hand.push(c); drawn.push(c);
  }
  const from=document.getElementById('deckPileBtn').getBoundingClientRect();
  render(); drawn.forEach((c,i)=>setTimeout(()=>layoutHand(false,c.uid,from),i*60));
  setTimeout(()=>{ busy=false; endCheck(); render(); }, drawn.length*60+380);
}

function useCurse(handIdx){
  const used=hand[handIdx]; if(!used||busy) return;
  const kind=curseKind(used);
  if(kind==='bomb'){
    if(hasAcc('reflect_mirror')) return doCurse(handIdx);   // 手鏡で跳ね返す（旗は選ばない）
    const bc=bombCands();
    if(!bc.length) return hint('ボムを置ける旗がありません。',true);
    if(bc.length>1){ pending={type:'sealpick', uid:used.uid, bomb:true}; picked=null; render(); hint('ボムを置く旗をタップしてください。（キャンセルすると使いません）'); return; }
    return doCurse(handIdx, bc[0].i);
  }
  if(kind==='wipe'){
    if(hasAcc('reflect_mirror')) return doCurse(handIdx);
    const wc=wipeCands();
    if(!wc.length) return hint('全滅を使える旗がありません（完成前の旗が必要です）。',true);
    if(wc.length>1){ pending={type:'sealpick', uid:used.uid, wipe:true}; picked=null; render(); hint('カードを消す旗をタップしてください。（キャンセルすると使いません）'); return; }
    return doCurse(handIdx, wc[0].i);
  }
  if(kind==='minus'){
    if(hasAcc('reflect_mirror')) return doCurse(handIdx);   // 手鏡で跳ね返す（旗は選ばない）
    const mc=minusCands();
    if(!mc.length) return hint('マイナスにできる旗がありません。',true);
    if(mc.length>1){ pending={type:'sealpick', uid:used.uid, minus:true}; picked=null; render(); hint('マイナスにする旗をタップしてください。（キャンセルすると使いません）'); return; }
    return doCurse(handIdx, mc[0].i);
  }
  if(kind==='seal' && !hasAcc('reflect_mirror')){
    const cands=sealCands(), sealedNow=flags.filter(f=>isLocked(f)).length;
    if(cands.length>1 && sealedNow<FLAG_COUNT-1){   // 封鎖する旗は自分で選ぶ
      pending={type:'sealpick', uid:used.uid}; picked=null; render();
      hint('封鎖する旗をタップしてください。（置いてあるカードは墓地へ。キャンセルすると使いません）');
      return;
    }
    if(cands.length===1 && sealedNow<FLAG_COUNT-1) return doCurse(handIdx, cands[0].i);
  }
  return doCurse(handIdx);
}
function doCurse(handIdx, target){
  const used=hand[handIdx]; if(!used) return;
  const kind=curseKind(used);
  busy=true;
  hand.splice(handIdx,1);          // 使った呪いは墓地に行かず消える
  advanceTurn(used);
  playSfx('place');
  if(target!=null && haunt[target]>0 && flags[target] && !flags[target].closed){   // ワームホールの旗に置いた呪いカード：効果を出さず、ワームホールと一緒に消える
    hauntBlock(target, '呪いカード「'+((CURSE_DEF[kind]||{}).name||'呪い')+'」');
    const rf=autoRefill(1); render(); layoutHand(false, rf[0]&&rf[0].uid, rf[0]&&rf[0].fromRect); busy=false; endCheck(); render(); return;
  }
  if(kind==='wipe'){
    if(hasAcc('reflect_mirror')){ hint('🪞 全滅を跳ね返した！ 効果は無効。',true); playSfx('warn'); }
    else if(nullOn()) hint('🚫 全滅は無効化された。',true);
    else { const wf=flags[target]; if(wf&&!wf.closed){ const cl=wf.cards.splice(0,wf.cards.length).filter(c=>!isEnemyEq(c)&&!c.temp); graveyard.push(...cl); wf.bomb=0; wf.lockedUntil=0; delete haunt[target]; hint(`💥 全滅！ F${target+1}のカード（呪いも）がすべて消えた。`,true); playSfx('warn'); try{ screenShake(); }catch(e){} } }
  }
  else if((kind==='bomb'||kind==='dark') && hasAcc('reflect_mirror')){
    if(kind==='bomb'){ bossHp=Math.max(1,Math.ceil(bossHp/2)); animateBossHp(bossHp,500); hint('🪞 ボムを跳ね返した！ 敵のHPが半分になった！',true); }
    else hint('🪞 暗闇を跳ね返した！ 効果は無効。',true);
    playSfx('warn');
  }
  else if(kind==='bomb'){
    const bf=flags[target];
    if(nullOn()) hint('🚫 ボムは無効化された。',true);
    else if(bf&&!bf.closed){ bf.bomb=Math.max(1,used.fuse==null?DIS_PARAM.bombFuse:used.fuse); hint(`💣 F${target+1}にボムを置いた！ ${bf.bomb}ターン以内にこの旗で役を揃えないと、スーパーコンボ−${DIS_PARAM.bombPenalty}！`,true); playSfx('warn'); }
  }
  else if(kind==='dark'&&nullOn()){ hint('🚫 暗闇は無効化された。',true); }
  else if(kind==='dark'){ dis.darkUntil=turnCounter+DIS_PARAM.darkTurns; hint(`🌑 暗闇…！ ${DIS_PARAM.darkTurns}ターン、攻撃の予測が半分にしか見えない。`,true); playSfx('warn'); }
  else if(kind==='null'){ dis.nullUntil=turnCounter+DIS_PARAM.nullTurns; hint(`🚫 無効の呪い！ ${DIS_PARAM.nullTurns}ターンの間、軍師カードの効果が無効。敵の呪いも効かない。`,true); playSfx('warn'); }
  else if(nullOn() && (kind==='poison'||kind==='seal')){ hint(`🚫 ${kind==='poison'?'毒':'封鎖'}は無効化された。`,true); }
  else if(hasAcc('reflect_mirror')){
    if(kind==='seal'){ enemyFreeze+=3; hint('🪞 封鎖を跳ね返した！敵は3ターン動けない。',true); }
    else { enemyPoisonPer+=Math.max(1,Math.round(WAVES[stageIndex].threshold*0.01)); hint(`🪞 毒を跳ね返した！敵は毎ターン${enemyPoisonPer}ずつ弱っていく。`,true); }
    playSfx('warn');
  } else if(kind==='seal'){
    const before=flags.filter(f=>isLocked(f)).length;
    applyEnemyEvent('seal',target,true);
    if(flags.filter(f=>isLocked(f)).length===before) hint('封鎖できる旗がなかった。',true);
  } else applyEnemyEvent('poison',undefined,true);
  const refilled=autoRefill(1);
  render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false; endCheck(); render();
}
function useConscript(handIdx, sure){
  if(!sure){   // 取り返しがつかないので、必ず確認する（うっかり旗に落としても、すぐには攻撃しない）
    const u=hand[handIdx]&&hand[handIdx].uid, openN=flags.filter(f=>!f.closed&&!isLocked(f)).length;
    showConfirm(`突撃：今の盤面のまま、すぐに一斉攻撃します。\n自分の攻撃力 ${fmtCompact(Math.round(liveAtk()))} ／ 敵の攻撃力 ${fmtCompact(Math.round(currentEnemyAtk()))}${openN?`\n⚠ 完成していない旗が${openN}つあります（役やスーパーコンボは付きません）`:''}\n本当に攻撃しますか？`,()=>{ const i=hand.findIndex(c=>c.uid===u); if(i>=0&&!busy&&!pending) useConscript(i,true); });
    return;
  }
  busy=true;
  const used=hand.splice(handIdx,1)[0]; graveyard.push(used);
  conscriptPend=true;   // 突撃：プレイヤーの攻撃のあとに敵が動く順番。攻撃が終わるまでは、敵が動く前の値を表示する
  advanceTurn(used);
  playSfx('place');
  render(); layoutHand(false);
  busy=false; hint('突撃！今の状態で攻撃する！',true);
  try{ checkWaveOutcome(); } finally { conscriptPend=false; }
}
function usePlead(handIdx){
  const left=Object.keys(enemySched).map(Number).filter(t=>t>enemyTurn);   // 攻撃力×2・狂暴化・妨害技、すべて一律で遅らせる（ターンと敵の攻撃力の上昇は普通に進む）
  if(!left.length) return hint('この先に、遅らせられる敵の技はありません。',true);
  busy=true;
  const used=hand.splice(handIdx,1)[0]; graveyard.push(used);
  const ns={}; Object.keys(enemySched).forEach(k=>{ const t=+k; ns[t>enemyTurn?t+PLEAD_TURNS:t]=enemySched[k]; }); enemySched=ns;
  const moved=left;
  try{ dlog('action',{name:'plead_card',delay:PLEAD_TURNS,moved:moved.length}); }catch(e){}
  advanceTurn(used);
  const refilled=autoRefill(1);
  render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false; hint(`🙏 命乞い：敵の技（攻撃力アップ・妨害）が${PLEAD_TURNS}ターン遅れた！`); playSfx('shuffle'); endCheck(); render();
}
function useDefend(handIdx){
  if(defendOn) return hint('もう防御の構えです。',true);
  busy=true;
  const used=hand.splice(handIdx,1)[0]; graveyard.push(used);
  defendOn=true;
  try{ dlog('action',{name:'defend_card'}); }catch(e){}
  advanceTurn(used);
  const refilled=autoRefill(1);
  render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false; hint('🛡 防御：このwaveは攻撃せず、攻撃力×2で防御する！'); playSfx('shuffle'); endCheck(); render();
}

/* ----- 新しい軍師カード（援軍・昇格・買収） ----- */
function pickDialog(title, items, onPick){   // 選択ウィンドウ：items=[{label,html?}] → 選んだ番号を onPick へ
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">${title}</div><div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;max-height:60vh;overflow:auto">${items.map((it,i)=>`<button class="btn" data-i="${i}">${it.html||it.label}</button>`).join('')}</div><button class="btn" id="pdNo" style="margin-top:10px;width:100%">やめる</button></div>`;
  document.body.appendChild(bg);
  bg.querySelector('#pdNo').onclick=()=>bg.remove();
  bg.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ bg.remove(); onPick(+b.dataset.i); });
}
const CSHORT={red:'赤',orange:'橙',yellow:'黄',green:'緑',blue:'青',purple:'紫'};
function ownFlagTroops(){   // 未完成の旗に置いてある自分の数字カード
  const out=[]; flags.forEach((f,fi)=>{ if(f.closed) return; f.cards.forEach((c,ci)=>{ if(c&&c.kind==='troop'&&!c.enemyCard&&!c.autoPlaced) out.push({fi,ci,c}); }); });
  return out;
}
function placeValueFx(card){   // 置いた時にかかる、数字を変える効果（役が崩れる原因にもなるので、置く前の確認にも使う）
  const fx=[]; let v=card.value;
  if(poisonOn()&&!hasAcc('antidote')&&v>1){ v-=1; fx.push('🌧 マイナスレイン'); }
  if(monIs('炎の巨人王')&&card.color==='red'&&v<10){ v+=1; fx.push('🔥 王の炎'); }
  return {v,fx};
}
function useReinforce(handIdx){
  if(!activeDeck.length) return hint('山札がありません。',true);
  const huid=hand[handIdx].uid;
  pickDialog('🪖 援軍：どの色を呼ぶ？', GAME_COLORS.map(c=>({html:`<span style="color:${CFILL[c]};font-weight:900">■</span> ${CSHORT[c]}`})), k=>{
    const col=GAME_COLORS[k], hi=hand.findIndex(c=>c.uid===huid); if(hi<0) return;
    const flipped=[]; let found=null;
    while(activeDeck.length){ const c=activeDeck.pop(); if(c.kind==='troop'&&(c.color===col||(c.mixed&&c.altColor===col))){ found=c; break; } flipped.push(c); }
    flipped.reverse().forEach(c=>activeDeck.unshift(c));   // めくったカードは山札の下へ（もとの順のまま）
    if(!found) return hint(`山札に${CSHORT[col]}の数字カードがありませんでした。（カードは使わない）`,true);
    busy=true; const used=hand.splice(hi,1)[0]; graveyard.push(used); hand.push(found);
    advanceTurn(used); const refilled=autoRefill(1);
    render(); layoutHand(false, found.uid, (document.getElementById('deckPileBtn')||{getBoundingClientRect:()=>null}).getBoundingClientRect());
    busy=false; hint(`🪖 援軍：${cardDisplayName(found)}が来た！（めくった${flipped.length}枚は山札の下へ）`); endCheck(); render();
  });
}
const promotable=c=>!!c&&!c.enemyCard&&c.value<10&&(c.kind==='troop'||(c.kind==='monster'&&(c.sub==='number'||c.sub==='combined')&&c.value>0));   // 昇格の対象：数字カードと、数字のある装備
function usePromote(handIdx){
  const fl=[]; flags.forEach((f,fi)=>{ const cs=f.cards.filter(c=>promotable(c)); if(cs.length) fl.push({fi,cs}); });
  if(!fl.length) return hint('数字を上げられるカードがある旗がありません。',true);
  const huid=hand[handIdx].uid;
  pickDialog(`⬆ 昇格：どの旗のカードを全部+${PROMOTE_UP}する？（旗にドラッグしてもOK）`, fl.map(x=>({label:`旗${x.fi+1}${flags[x.fi].closed?'（完成済み）':''}：${x.cs.map(c=>`${cardDisplayName(c)}→${Math.min(10,c.value+PROMOTE_UP)}`).join('、')}`})), a=>promoteFlag(huid, fl[a].fi));
}
function promoteFlag(huid, fi){   // 昇格の本体：旗fiの数字カード（数字のある装備も）を全部+PROMOTE_UP
  const f=flags[fi], hi=hand.findIndex(x=>x.uid===huid);
  if(hi<0||!f) return hint('盤面が変わったので、もう一度やり直してください。',true);
  const cs=f.cards.filter(c=>promotable(c)); if(!cs.length) return hint('この旗には上げられるカードがありません。',true);
  const ch=cs.map(c=>{ if(c.origValue===undefined) c.origValue=c.value; const was=c.value; c.value=Math.min(10,c.value+PROMOTE_UP); return `${was}→${c.value}`; });
  refreshClosedFlags();   // 完成した旗なら、役と点を計算し直す
  busy=true; const used=hand.splice(hi,1)[0]; graveyard.push(used);
  advanceTurn(used); const refilled=autoRefill(1);
  render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false; hint(`⬆ 昇格：旗${fi+1}のカードが全部上がった！（${ch.join('、')}）`); endCheck(); render();
}
function useBribe(handIdx){
  if(gold<BRIBE_COST) return hint(`お金が足りません。（${BRIBE_COST}G必要）`,true);
  const jt=nextDisTurn(); if(jt==null) return hint('この先に妨害の予定がありません。',true);
  const jty=enemySched[jt]; delete enemySched[jt]; if(FLAG_EVS.includes(jty)) takeAutoPlan(jty); gold-=BRIBE_COST;
  busy=true; const used=hand.splice(handIdx,1)[0]; graveyard.push(used);
  advanceTurn(used); const refilled=autoRefill(1);
  render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false; hint(`💰 買収：${BRIBE_COST}Gで、次の妨害（${(EVENT_INFO[jty]||{}).label||jty}）が消えた！`); playSfx('combo'); endCheck(); render();
}
function useInspire(handIdx){
  busy=true;
  const used=hand.splice(handIdx,1)[0]; graveyard.push(used);
  hand.forEach(c=>{
    if(c.kind==='troop'){
      if(c.origValue===undefined) c.origValue=c.value;
      c.value=Math.min(10, c.value+3);
    }
  });
  advanceTurn(used);
  const refilled=autoRefill(1);
  render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
  busy=false; hint('鼓舞：手札の数字がすべて+3された！'); endCheck(); render();
}

