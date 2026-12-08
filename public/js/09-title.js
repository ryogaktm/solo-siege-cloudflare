/* ===== タイトル画面（ドット絵） ===== */
const TITLE_EMBLEM=[
"......KKKK......",
".....KYYYYK.....",
"....KYyYYyYK....",
"...KYYYYYYYYK...",
"..KKKKKKKKKKKK..",
".KgwwwwwwwwwwgK.",
".KgwwgBBBBgwwgK.",
".KgwwBBYYBBwwgK.",
".KgwwBYRRYBwwgK.",
".KgwwBYRRYBwwgK.",
".KgwwBBYYBBwwgK.",
"..KgwwgBBgwwgK..",
"...KgwwwwwwgK...",
"....KgwwwwgK....",
".....KggggK.....",
"......KKKK......"];
function titleBgSVG(W,H){
  W=W||160; H=H||90; const GY=H-20, CX=Math.round(W/2); let out=''; let s=4242;
  const rnd=()=>{ s=(s*1664525+1013904223)>>>0; return s/4294967296; };
  const R=(x,y,w,h,f,cls)=>{ out+=`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${cls?` class="${cls}"`:''}/>`; };
  const tri=(cx,by,hw,h,f)=>{ for(let r=0;r<h;r++){ const w=Math.max(1,Math.round(hw*(r+1)/h)); R(cx-w,by-h+r,w*2,1,f); } };
  for(let y=0;y<GY;y++) R(0,y,W,1,mixHex('#070a1c','#2a2a5c',y/GY));
  for(let i=0;i<Math.round(W*H/200);i++){ const x=Math.floor(rnd()*W), y=Math.floor(rnd()*(GY-26)); R(x,y,1,1,rnd()<.3?'#fff6c0':'#c8d0ff','tstar s'+(1+Math.floor(rnd()*3))); }
  { const mx=W-42; R(mx+2,8,10,10,'#fff4c8'); R(mx,10,14,6,'#fff4c8'); R(mx+4,6,6,14,'#fff4c8'); R(mx+5,11,3,2,'#e8dcae'); R(mx+9,14,2,2,'#e8dcae'); }
  // 遠くの山
  for(let x=-10;x<W+20;x+=34+Math.floor(rnd()*14)){ tri(x,GY-6,22+Math.floor(rnd()*14),20+Math.floor(rnd()*14),rnd()<.5?'#101430':'#0c1028'); }
  // 城
  const c='#0a0c1c', c2='#141830';
  const hw=W<110?26:36; R(CX-hw,GY-30,hw*2,30,c); R(CX-hw,GY-30,hw*2,1,c2);
  [[CX-hw,0],[CX-4,8],[CX+hw-10,0]].forEach(([x,t])=>{ R(x,GY-40-t,12,40+t,c); for(let k=0;k<12;k+=3) R(x+k,GY-42-t,2,2,c); R(x+2,GY-41-t,8,1,c2); });
  R(CX-1,GY-54,6,6,c); R(CX+1,GY-60,2,6,'#8a3a3a'); R(CX+3,GY-59,5,3,'#e04545'); R(CX+3,GY-57,3,1,'#e04545');
  // 窓の明かり
  [[-hw+4,-24],[-hw+8,-18],[0,-30],[2,-20],[hw-6,-24],[hw-2,-18],[-20,-12],[16,-12],[-10,-20],[10,-26]].forEach(([x,y])=>{ R(CX+x,GY+y,2,3,'#ffb648','tflame'); });
  // 門
  R(CX-6,GY-14,12,14,'#050610'); R(CX-4,GY-14,8,2,'#2a1608'); R(CX-4,GY-16,8,2,'#050610');
  // 松明
  [[CX-10,GY-10],[CX+8,GY-10]].forEach(([x,y])=>{ R(x,y,2,6,'#5a3416'); R(x-1,y-3,4,3,'#ff6a1a','tflame'); R(x,y-5,2,2,'#ffd060','tflame'); });
  // 地面
  R(0,GY,W,H-GY,'#2e5a2a'); for(let x=0;x<W;x+=2) R(x,GY,1,1,'#3f7a36'); R(0,GY+3,W,H-GY-3,'#1f4020');
  for(let i=0;i<40;i++) R(Math.floor(rnd()*W),GY+2+Math.floor(rnd()*(H-GY-3)),2,1,'#2a5028');
  // 道
  for(let y=GY;y<H;y++){ const w=6+Math.round((y-GY)*1.6); R(CX-w/2,y,w,1,y%2?'#7a6a4a':'#6a5a3e'); }
  for(let x=0;x<W;x+=1){ const h=Math.max(1,Math.round(3+2*Math.sin(x/5)+Math.sin(x/2.3))); R(x,GY-h,1,h,'#3f7a36'); }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" shape-rendering="crispEdges" aria-hidden="true">${out}</svg>`;
}
function buildTitleScene(){
  const sc=document.getElementById('titleScene'); if(!sc) return;
  const H=150, W=Math.max(90,Math.round(H*innerWidth/Math.max(1,innerHeight))); sc.innerHTML=titleBgSVG(W,H);
  if(sc.dataset.built) return; sc.dataset.built='1';
  let rt; addEventListener('resize',()=>{ clearTimeout(rt); rt=setTimeout(buildTitleScene,200); });
  SPR.title_emblem=TITLE_EMBLEM;
  const em=document.getElementById('titleEmblem'); if(em) em.innerHTML=spriteSVG('title_emblem',96,'');
  const ac=document.getElementById('titleActors'); if(!ac) return;
  const put=(name,l,b,sz,cls,cyc)=>{ const d=document.createElement('div'); d.className='title-actor '+(cls||''); d.style.cssText=`left:${l};bottom:${b};width:${sz}px;height:${sz}px;--cyc:${cyc||'.9s'}`; d.innerHTML=spriteSVG(name,sz,'',true); ac.appendChild(d); };
  put('hero','8%','9%',64,'',' .8s');
  put('general','22%','5%',56,'','1s');
  put('slime','76%','5%',48,'flip','1.1s');
  put('goblin','84%','10%',52,'flip','.95s');
  put('dragon','50%','1%',72,'flip','1.3s');
  put('bat','0','62%',40,'fly','.5s');
  put('bat','0','70%',32,'fly b2','.45s');
}
function updateTitleHs(){
  const v=loadOverallHighScore(), el=document.getElementById('titleHighScore'), en=document.getElementById('titleHsEnemy');
  if(el) el.textContent=rk(v);
  if(!en) return;
  const w=v>0?WAVES[v-1]:null;   // 保存値＝敵の段（1始まり）
  en.innerHTML=w?`${spriteSVG(monSprKey(w),52,'')}<span>${w.name}</span>`:'';
}
function bodyBack(){ try{ return !!lsGet('soloSiegeBodyBack'); }catch(e){ return false; } }
function possess(el,cb,onLand){
  const g=document.getElementById('spiritGhost'); if(!g||g.dataset.busy) return; g.dataset.busy='1';
  if(document.getElementById('spiritBody')){ g.style.transition='none'; g.style.opacity='1'; void g.offsetWidth; }   // 今の身体はそのまま、魂だけが飛んでいく
  const a=g.getBoundingClientRect(), t=el.getBoundingClientRect();
  const dx=(t.left+t.width/2)-(a.left+a.width/2), dy=(t.top+t.height/2)-(a.top+a.height/2);
  g.style.transition='transform .65s cubic-bezier(.35,0,.25,1), opacity .35s .5s'; g.style.transform=`translate(${dx}px,${dy}px) scale(.45)`; g.style.opacity='0';
  try{ playSfx('shuffle'); }catch(e){}
  setTimeout(()=>{ el.classList.add('possessed'); if(onLand) onLand(); },560);
  setTimeout(()=>{ delete g.dataset.busy; cb(); },1050);
}
function startAs(ch){
  CHARACTER=ch;
  track('character_select', {character:ch.id, character_name:ch.name});
  document.getElementById('charScreen').style.display='none';
  document.getElementById('appRoot').style.display='';
  init();
  if(bgmEnabled) startBgm();
}
function buildCharList(){
  const wrap=document.getElementById('charList'); wrap.innerHTML='';
  const hasLeader=unlockedMons().includes('ミジンコリーダー');
  document.getElementById('spiritStage').innerHTML=hasLeader?`<div style="position:relative;width:72px;height:72px"><div id="spiritBody">${spriteSVG(monSprKey({id:'ミジンコ',tier:0}),72,'')}</div><div class="spirit" id="spiritGhost" style="position:absolute;left:0;top:0;opacity:0"><div>${spriteSVG('spirit',72,'')}</div></div></div>`:`<div class="spirit" id="spiritGhost"><div>${spriteSVG('spirit',72,'')}</div></div>`;
  document.getElementById('charStory').innerHTML=hasLeader?'進めば進むほど遠ざかる。<br>でもまだ心は折れてない。<br><br>倒した敵の身体を乗っ取れるぞ！<br>もっと強い個体に憑依しよう！':'魔王と戦ったけど負けた、<br>でも心は折れてない。<br><br>乗り移る身体を選んでね。';
  [].forEach(ch=>{   // 人間は敵（ラスボス）になったので、選べるのはモンスターだけ
    const el=document.createElement('button'); el.className='char-card';
    const chScore=loadHighScore(ch.id);
    el.innerHTML=`<div class="char-hs">ベスト ${rk(chScore)}</div>${spriteSVG(charSprName(ch.id),64)}<div class="char-info"><div class="char-name">◆ ${ch.name}<small>${ch.rank}</small></div><div class="char-desc">${ch.desc}</div></div>`;
    el.onclick=()=>possess(el,()=>startAs(ch));
    wrap.appendChild(el);
  });
  const grid=document.getElementById('monGrid'); grid.innerHTML='';
  const got=unlockedMons(), defs=[], wide=got.includes('ミジンコキング');   // ミジンコキングを開放すると、全モンスターの図鑑形式になる
  grid.classList.toggle('wide',wide);
  WAVES.forEach((w,i)=>{
    if(wide){ if(HIDDEN_BOSSES.includes(w.baseId)) return; defs.push({id:w.baseId,i,locked:!(i===0||got.includes(w.baseId))}); }
    else if(i===0||got.includes(w.baseId)) defs.push({id:w.baseId,i});
    if(i===HUMAN_IDX){ const g=got.includes('ネクロマンサー'); if(g||wide) defs.push({id:'ネクロマンサー',i,locked:!g}); }
  });
  { const keyOf=d=>{ const w=WAVES[d.i]; if(d.id==='ネクロマンサー') return w.lv+0.1; if(w.boss){ const g=ALIEN_GIFTS.find(x=>x.id===w.baseId); return (g?g.lv:99)+0.5; } return w.lv; };   // 宇宙人は、出てくる強さ（ALIEN_GIFTSのlv）のすぐ後ろに並べる
    defs.forEach((d,n)=>{ d.k=keyOf(d); d.n=n; d.alien=!!WAVES[d.i].boss&&d.id!=='ネクロマンサー'; });
    defs.sort((a,b)=>a.k-b.k||a.n-b.n); }
  document.getElementById('monLabel').style.display='none';
  const scr=document.getElementById('charScreen'); scr.classList.toggle('wide-sel',wide);
  document.getElementById('spiritStage').style.display=wide?'none':'';
  document.getElementById('charStory').style.display=wide?'none':'';
  if(wide){ const h=document.getElementById('charHint'); if(h) h.style.display='none'; }
  document.getElementById('curPanel').style.display=wide?'flex':'none';
  document.getElementById('charFoot').style.display=wide?'flex':'none';
  document.getElementById('charBackBtn').style.display=wide?'none':'';
  let picked=null;
  const fuseOk=fuseOpen()&&wide; let fuse2=lsGet(SEL2_KEY)||'', fuseSlot=1; const f3on=fuseOk&&fuse3Open(); let fuse3=f3on?(lsGet(SEL3_KEY)||''):'';
  if(!fuseOk||!got.includes(fuse2)||isWeakId(fuse2)) fuse2='';
  if(!f3on||!got.includes(fuse3)||isWeakId(fuse3)||fuse3===fuse2) fuse3='';
  const fb=document.getElementById('charFuse');
  if(fb) fb.style.display='none';
  const fuse2Init=fuse2, fuse3Init=fuse3;   // リセットで戻す「前回の選択」
  const markTiles=()=>{ if(!wide) return; const s1=picked?picked.id:curMonId(), s2=fuseOk?fuse2:'', s3=f3on?fuse3:'';
    grid.querySelectorAll('.mon-tile').forEach(t=>{ const id=t.dataset.id; t.classList.toggle('f1',id===s1); t.classList.toggle('f2',(!!s2&&id===s2)||(!!s3&&id===s3)); t.classList.toggle('nofuse',!fuseOk); t.classList.toggle('taken',fuseOk&&((fuseSlot===1&&((!!s2&&id===s2)||(!!s3&&id===s3)))||(fuseSlot===2&&(id===s1||(!!s3&&id===s3)))||(fuseSlot===3&&(id===s1||(!!s2&&id===s2))))); });
    const cb=document.getElementById('charCancel'); if(cb) cb.textContent=(picked||fuse2!==fuse2Init||fuse3!==fuse3Init)?'リセット':'キャンセル'; };
  const fuseUi=()=>{ charFuse2=fuse2; charFuse3=fuse3; charFuseSlot=fuseSlot; charFuseOn=fuseOk; try{ renderCurPanel(picked); }catch(e){} try{ markTiles(); }catch(e){} try{ renderFuseSlots(); }catch(e){} };
  const renderFuseSlots=()=>{   // 合体スロット：空きをタップで今の組み合わせを保存、入っているものをタップで呼び出す（5つまで）
    let box=document.getElementById('fuseSlots');
    if(!box){ box=document.createElement('div'); box.id='fuseSlots'; box.style.cssText='display:flex;flex-wrap:wrap;gap:6px;align-items:stretch;padding:4px 10px'; const cp=document.getElementById('curPanel'); cp.parentNode.insertBefore(box,cp.nextSibling); }
    box.style.display=fuseOk?'flex':'none'; if(!fuseOk){ box.innerHTML=''; return; }
    const slots=fuseSlotsGet(), cur1=picked?picked.id:curMonId();
    const ico=id=>{ const d=defs.find(x=>x.id===id); return d?monIconHtml(makeMonChar(d.i,id),id,d.i,26):'?'; };
    box.innerHTML='<div style="flex:0 0 100%;font-size:11px;opacity:.85">💾 合体スロット（5つまで）— 空きをタップで今の組み合わせを保存／入っているスロットをタップで呼び出し</div>'+slots.map((sl,n)=>{
      const on=sl&&sl[0]===cur1&&sl[1]===fuse2&&(sl[2]||'')===(f3on?fuse3:'');
      return sl?`<div data-sl="${n}" style="flex:1 1 18%;min-width:62px;position:relative;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:2px;padding:6px 4px;border:2px solid ${on?'var(--gold)':'rgba(226,192,106,.45)'};border-radius:8px;background:rgba(226,192,106,${on?.2:.08})">${ico(sl[0])}<span style="font-size:11px">＋</span>${ico(sl[1])}${sl[2]?`<span style="font-size:11px">＋</span>${ico(sl[2])}`:''}<span data-sd="${n}" style="position:absolute;top:-6px;right:-4px;width:18px;height:18px;line-height:16px;text-align:center;border-radius:9px;background:#733;color:#fff;font-size:11px">✕</span></div>`
        :`<div data-sl="${n}" style="flex:1 1 18%;min-width:62px;cursor:pointer;display:flex;align-items:center;justify-content:center;padding:10px 4px;border:2px dashed rgba(226,192,106,.35);border-radius:8px;font-size:11px;opacity:.8">＋ 保存${n+1}</div>`; }).join('');
    box.onclick=e=>{
      const del=e.target.closest&&e.target.closest('[data-sd]');
      if(del){ e.stopPropagation(); const n=+del.dataset.sd, a=fuseSlotsGet(); a[n]=null; fuseSlotsSet(a); renderFuseSlots(); return; }
      const t=e.target.closest&&e.target.closest('[data-sl]'); if(!t) return; const n=+t.dataset.sl, a=fuseSlotsGet();
      if(!a[n]){
        const id1=picked?picked.id:curMonId();
        if(!fuse2||!id1||isWeakId(id1)) return gameAlert('合体2を選んでから、スロットに保存しよう。');
        if(f3on&&!fuse3) return gameAlert('3体合体では、合体3（足）まで選んでから保存しよう。');
        if(a.some(x=>x&&x[0]===id1&&x[1]===fuse2&&(x[2]||'')===(f3on?fuse3:''))) return gameAlert('その組み合わせは、すでにスロットに保存されています。');
        a[n]=f3on?[id1,fuse2,fuse3]:[id1,fuse2]; fuseSlotsSet(a); renderFuseSlots(); hint(`💾 スロット${n+1}に、「${[id1,fuse2,f3on?fuse3:''].filter(Boolean).map(dispName).join('＋')}」を保存した。`,true); return;
      }
      const [id1,id2,id3]=a[n], d1=defs.find(x=>x.id===id1), d2=defs.find(x=>x.id===id2), d3=id3?defs.find(x=>x.id===id3):null;
      if(!d1||d1.locked||!d2||d2.locked||isWeakId(id1)||isWeakId(id2)||(f3on&&(!id3||!d3||d3.locked||isWeakId(id3)))||(!f3on&&id3)) return gameAlert('その組み合わせは、いまは使えません。');
      fuse2=id2; lsSet(SEL2_KEY,fuse2); if(f3on){ fuse3=id3; lsSet(SEL3_KEY,fuse3); } fuseSlot=1;
      if(id1===curMonId()) picked=null; else { const ch=makeMonChar(d1.i,id1); picked={id:id1,i:d1.i,ch,haloOn:(ch.mon===HUMAN_MON&&!bodyBack())}; }
      grid.querySelectorAll('.mon-tile.sel').forEach(x=>x.classList.remove('sel')); if(picked){ const tl=grid.querySelector(`.mon-tile[data-id="${id1}"]`); if(tl) tl.classList.add('sel'); }
      fuseUi(); hint(`スロット${n+1}の「${[id1,id2,id3].filter(Boolean).map(dispName).join('＋')}」を呼び出した。`);
    }; };
  const setFuse=(d,toggle)=>{ if(d.locked||isWeakId(d.id)) return; const first=picked?picked.id:curMonId();
    if(d.id===first) return;   // 合体1に入っているモンスターは、合体2・3には選べない
    if(fuseSlot===3&&f3on){ if(d.id===fuse2) return; fuse3=(toggle&&fuse3===d.id)?'':d.id; lsSet(SEL3_KEY,fuse3); fuseUi(); return; }
    if(f3on&&d.id===fuse3) return;
    fuse2=(toggle&&fuse2===d.id)?'':d.id; lsSet(SEL2_KEY,fuse2); fuseUi(); };   // 合体2を選んだあとも、選択は合体2のまま（能力を見比べやすいように）   // 合体2（足）に入れる
  if(fuseOk){ document.getElementById('curPanel').onclick=e=>{ const t=e.target.closest&&e.target.closest('[data-fs]'); if(!t) return; if(t.dataset.fs==='1') fuseSlot=1; else if(t.dataset.fs==='3'){ if(fuseSlot===3&&fuse3){ fuse3=''; lsSet(SEL3_KEY,''); fuseSlot=1; } else fuseSlot=3; } else if(fuseSlot===2&&fuse2){ fuse2=''; lsSet(SEL2_KEY,''); fuseSlot=1; } else fuseSlot=2; fuseUi(); }; }   // 枠をタップ：合体1／合体2を選ぶ（選んだ合体2をもう一度押すと外れる）
  fuseUi();
  const prevId=wide?curMonId():hasLeader?defs[0].id:((defs.some(x=>x.id===lsGet(SEL_KEY)))?lsGet(SEL_KEY):(defs[0]&&defs[0].id));   // 前回選んだキャラ（なければ先頭）に印を付ける
  if(wide) renderCurPanel(null);
  defs.forEach(d=>{
    const i=d.i, ch=makeMonChar(i,d.id), el=document.createElement('button'); el.className='mon-tile'+(d.locked?' locked':'')+((!wide&&!d.locked&&d.id===prevId)?' cur':''); el.dataset.id=d.id;
    const haloOn=(ch.mon===HUMAN_MON&&!bodyBack());
    const spr=()=>monIconHtml(ch,d.id,i,wide?40:48);
    el.innerHTML=`<span class="mon-spr">${spr()}</span><b>${ch.name.replace('そこらへんの','そこらへんの<br>').replace('史上最強の','史上最強の<br>')}</b>${wide?'':`<small>${ch.sp.length?MON_SP_LABEL[ch.sp[0]]:'&nbsp;'}</small>`}`;
    const go=()=>{ lsSet(SEL_KEY,d.id); possess(el,()=>startAs(ch),()=>{ if(haloOn){ lsSet('soloSiegeBodyBack','1'); const sp=el.querySelector('.mon-spr'); if(sp) sp.innerHTML=spriteSVG('general',wide?40:48,''); } }); };   // 乗り移ると輪っかが消える
    el.onclick=wide?(()=>{
      if(fuseSlot===2||fuseSlot===3){ setFuse(d,true); return; }   // 合体2の枠を選んでいる時は、足にするモンスターを選ぶ   // 合体：足にするモンスターを選ぶ（同じものをもう一度押すと外れる）
      if(d.locked) return;
      if(fuseOk&&fuse2===d.id) return;   // 合体2に入っているモンスターは、合体1には選べない
      const dropDup=()=>{};
      if(d.id===curMonId()){ dropDup(); if(picked){ picked=null; grid.querySelectorAll('.mon-tile.sel').forEach(x=>x.classList.remove('sel')); } fuseUi(); return; }   // 使用中のキャラを押した時：選択中なら選択を取り消すだけ。何も選んでいなければ何も起こさない（タイトルへは戻らない）
      const sel=()=>{ grid.querySelectorAll('.mon-tile.sel').forEach(x=>x.classList.remove('sel')); el.classList.add('sel'); picked={id:d.id,i,ch,haloOn}; dropDup(); fuseUi(); };
      if(isWeakId(d.id)) monConfirm('チュートリアル用です。',sel); else sel();
    }):(hasLeader&&d.id===prevId?(()=>{}):go);   // ミジンコのボスが解放済みなら、今の個体（そこらへんのミジンコ）には憑依できない
    if(wide&&fuseOk&&!d.locked) attachFuseDrag(el,()=>{ fuseSlot=2; setFuse(d,false); },()=>el.onclick&&el.onclick(),()=>{ if(f3on){ fuseSlot=3; setFuse(d,false); } });
    grid.appendChild(el);
  });
  fuseUi();   // ①②の印を付ける
  { const ht=document.getElementById('charHint');   // 次に選ぶと良いモンスター（前回選んだ次に解放されたもの）を案内
    const pi=defs.findIndex(x=>x.id===prevId), nx=(!wide&&pi>=0)?defs[pi+1]:null;
    if(ht){ if(false&&nx&&!nx.locked){ ht.textContent=`次は「${makeMonChar(nx.i,nx.id).name}」を選ぼう`; ht.style.display=''; } else ht.style.display='none'; } }
  if(wide){
    const toTitle=()=>{ document.getElementById('charBackBtn').onclick(); };
    document.getElementById('charCancel').onclick=()=>{
      if(!picked&&fuse2===fuse2Init&&fuse3===fuse3Init){ toTitle(); return; }
      picked=null; fuse2=fuse2Init; lsSet(SEL2_KEY,fuse2); fuse3=fuse3Init; if(f3on) lsSet(SEL3_KEY,fuse3); fuseSlot=1; grid.querySelectorAll('.mon-tile.sel').forEach(x=>x.classList.remove('sel')); fuseUi();   // リセット：前回の選択（合体1・合体2）に戻す
    };
    document.getElementById('charDecide').onclick=()=>{
      const id=picked?picked.id:curMonId(); let ch=picked?picked.ch:curMonChar(); if(fuseOk&&fuse2&&!isWeakId(ch.mon)){ if(f3on&&!fuse3){ gameAlert('3体合体では、合体3（足）まで選ぼう。'); return; } ch=fuseChar(ch,fuse2,fuse3); }   // 決定したら、そのキャラでそのままゲームを始める
      lsSet(SEL_KEY,id); lsSet('soloSiegeWeakOk',isWeakId(id)?'1':''); if(ch.mon===HUMAN_MON&&!bodyBack()) lsSet('soloSiegeBodyBack','1');
      const fused=fuseOk&&fuse2&&!!ch.mon2, fr=document.querySelector('#curPanel .fs-row'); if(fused&&fr){ try{ playFuseAnim(fr,ch); }catch(e){} }   // 合体アニメーションは「この身体で戦う」を押した時だけ
      const tile=grid.querySelector('.mon-tile.f1')||grid.querySelector('.mon-tile.sel')||grid.querySelector('.mon-tile.cur'); if(tile) tile.classList.add('possessed');   // 憑依の演出のあと、ゲーム開始
      document.getElementById('charDecide').disabled=true; try{ playSfx('shuffle'); }catch(e){}
      setTimeout(()=>{ document.getElementById('charDecide').disabled=false; startAs(ch); },fused?2000:(tile?650:0));
    };
  }
}
/* モンスターのタイルを長押ししてドラッグ→合体1／合体2の枠に落とす（スマホは長押しで開始。普通のスクロールは邪魔しない） */
function playFuseAnim(fr,ch){   // 合体の演出：各モンスターが画面の真ん中へ寄って重なり、光って、合体したモンスターに変わる
  const old=document.getElementById('fuseFx'); if(old) old.remove();
  const ov=document.createElement('div'); ov.id='fuseFx';
  ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(6,10,8,.82);overflow:hidden;pointer-events:none;opacity:0';
  document.body.appendChild(ov);
  const cx=innerWidth/2, cy=innerHeight/2, S=88, parts=[];
  [...fr.querySelectorAll('.fs-slot .fs-l')].forEach((l,k,all)=>{
    const ic=[...l.children].find(x=>x.tagName!=='SMALL'); if(!ic) return;
    const r=ic.getBoundingClientRect(), d=document.createElement('div');
    d.style.cssText=`position:absolute;left:${r.left+r.width/2-S/2}px;top:${r.top+r.height/2-S/2}px;width:${S}px;height:${S}px;display:flex;align-items:center;justify-content:center;will-change:transform,opacity`;
    d.innerHTML=ic.outerHTML; const sv=d.firstElementChild; if(sv){ sv.style.width=S+'px'; sv.style.height=S+'px'; }
    ov.appendChild(d); parts.push({d,r,k,n:all.length});
  });
  const fz=document.createElement('div'); fz.style.cssText=`position:absolute;left:${cx-70}px;top:${cy-70}px;width:140px;height:140px;display:flex;align-items:center;justify-content:center;opacity:0`;
  fz.innerHTML=charSpr(ch,140,false); ov.appendChild(fz);
  const ring=document.createElement('div'); ring.style.cssText=`position:absolute;left:${cx-60}px;top:${cy-60}px;width:120px;height:120px;border-radius:50%;border:4px solid #fff;box-shadow:0 0 40px #ffe9a8,inset 0 0 30px #ffe9a8;opacity:0`; ov.appendChild(ring);
  const A=(el,kf,o)=>{ try{ return el.animate(kf,Object.assign({fill:'forwards'},o)); }catch(e){ return null; } };
  A(ov,[{opacity:0},{opacity:1}],{duration:200});
  parts.forEach(({d,r,k,n})=>{   // 3体なら上・真ん中・下の3体すべてが動く。少しずつずらして重ねる
    const ox=(k-(n-1)/2)*16, oy=(k-(n-1)/2)*18, tx=cx+ox-(r.left+r.width/2), ty=cy+oy-(r.top+r.height/2);
    A(d,[{transform:'translate(0,0) scale(.6)',opacity:1},{transform:`translate(${tx*.9}px,${ty*.9}px) scale(1.15)`,opacity:1,offset:.55},{transform:`translate(${tx}px,${ty}px) scale(1.3)`,opacity:1,offset:.78},{transform:`translate(${tx}px,${ty}px) scale(1.6)`,opacity:0}],{duration:1150,easing:'ease-in',delay:150+k*60});
  });
  const t0=1250;   // 重なった瞬間に光って、合体したモンスターが現れる
  A(ring,[{transform:'scale(.3)',opacity:.95},{transform:'scale(3.2)',opacity:0}],{duration:650,delay:t0,easing:'ease-out'});
  A(fz,[{transform:'scale(.2)',opacity:0,filter:'brightness(6)'},{transform:'scale(1.35)',opacity:1,filter:'brightness(3)',offset:.4},{transform:'scale(1)',opacity:1,filter:'brightness(1)'}],{duration:700,delay:t0,easing:'ease-out'});
  setTimeout(()=>{ try{ playSfx('shuffle'); }catch(e){} },t0);
  setTimeout(()=>{ const o=document.getElementById('fuseFx'); if(o) o.remove(); },2600);
}
function attachFuseDrag(el,dropTo2,dropTo1,dropTo3){
  let timer=null, ghost=null, sx=0, sy=0, lx=0, ly=0, dragging=false, mouse=false;
  const slotAt=(x,y)=>{ const e=document.elementFromPoint(x,y); return e&&e.closest?e.closest('[data-fs]'):null; };
  const clearOver=()=>document.querySelectorAll('.fs-slot').forEach(q=>q.classList.remove('over'));
  const begin=()=>{ dragging=true; ghost=el.cloneNode(true); ghost.style.cssText='position:fixed;z-index:99999;pointer-events:none;opacity:.88;width:'+el.offsetWidth+'px;transform:translate(-50%,-50%) scale(.9);left:'+lx+'px;top:'+ly+'px;margin:0'; document.body.appendChild(ghost); try{ navigator.vibrate&&navigator.vibrate(12); }catch(e){} };
  const move=(x,y)=>{ lx=x; ly=y; if(!ghost) return; ghost.style.left=x+'px'; ghost.style.top=y+'px'; const t=slotAt(x,y); document.querySelectorAll('.fs-slot').forEach(q=>q.classList.toggle('over',q===t)); };
  const finish=()=>{ clearTimeout(timer); if(!dragging) return; const t=slotAt(lx,ly); if(ghost) ghost.remove(); ghost=null; dragging=false; clearOver(); el._dragAt=Date.now(); if(t){ if(t.dataset.fs==='2') dropTo2(); else if(t.dataset.fs==='3'&&dropTo3) dropTo3(); else if(t.dataset.fs!=='3') dropTo1(); } };
  el.addEventListener('click',e=>{ if(Date.now()-(el._dragAt||0)<500){ e.stopImmediatePropagation(); e.preventDefault(); } },true);
  el.addEventListener('touchstart',e=>{ const t=e.touches[0]; sx=lx=t.clientX; sy=ly=t.clientY; clearTimeout(timer); timer=setTimeout(begin,280); },{passive:true});
  el.addEventListener('touchmove',e=>{ const t=e.touches[0]; if(!dragging){ if(Math.abs(t.clientX-sx)+Math.abs(t.clientY-sy)>10) clearTimeout(timer); return; } e.preventDefault(); move(t.clientX,t.clientY); },{passive:false});
  el.addEventListener('touchend',e=>{ if(dragging){ e.preventDefault(); finish(); } else clearTimeout(timer); });
  el.addEventListener('touchcancel',()=>{ clearTimeout(timer); if(ghost) ghost.remove(); ghost=null; dragging=false; clearOver(); });
  el.addEventListener('mousedown',e=>{ if(e.button!==0) return; mouse=true; sx=lx=e.clientX; sy=ly=e.clientY;
    const mv=ev=>{ if(!dragging){ if(Math.abs(ev.clientX-sx)+Math.abs(ev.clientY-sy)>8){ lx=ev.clientX; ly=ev.clientY; begin(); } else return; } move(ev.clientX,ev.clientY); };
    const up=()=>{ window.removeEventListener('mousemove',mv); window.removeEventListener('mouseup',up); mouse=false; finish(); };
    window.addEventListener('mousemove',mv); window.addEventListener('mouseup',up); });
}
const SEL_KEY='soloSiegeSel';
const monIdxOf=id=>id==='ネクロマンサー'?HUMAN_IDX:WAVES.findIndex(w=>w.baseId===id);
const isWeakId=id=>id==='ミジンコ'||id==='ミジンコリーダー';
function curMonId(){ let id=lsGet(SEL_KEY); if(isWeakId(id)){ if(!lsGet('soloSiegeWeakOk')) id='ミジンコキング'; } else if(!id||!unlockedMons().includes(id)||monIdxOf(id)<0) id='ミジンコキング'; return id; }
function curMonChar(){ const id=curMonId(); return makeMonChar(monIdxOf(id),id); }
function monIconHtml(ch,id,i,px){ const haloOn=(ch.mon===HUMAN_MON&&!bodyBack()); return (haloOn||ch.mon!==HUMAN_MON)?spriteSVG(monSprKey({id,tier:WAVES[i].tier}),px,''):spriteSVG('general',px,''); }
function monStatHtml(ch){ return ''; }   // 体力は全員100で同じなので、キャラ選択では書かない
function monSkillText(ch,id){
  const m=ch&&ch.monSkill;
  if(m&&m.desc) return `${m.icon||''}${m.name}：${m.desc}`;
  const k=ch&&ch.sp&&ch.sp[0];
  if(k&&SPEC_INFO[k]) return `${SPEC_INFO[k].title}：${SPEC_INFO[k].desc}`;
  return id==='ミジンコキング'?'ここからが本当のスタート！<br>身の程を知って堅実に生きよう！':'特殊技はありません。';
}
function monDesc(id,i){ const ch=makeMonChar(i,id), c=monCostHtml(ch); return monSkillText(ch,id)+(c?`<div class="cp-cost">コスト：${c}</div>`:''); }
function monCostHtml(ch){   // キャラ選択に出す特殊技のコスト（戦闘中の表示と同じ決まり）
  const m=ch&&ch.monSkill; if(!m||!m.desc) return '';
  if(!m.kind) return '常時（使わなくても効く）';
  const sc=MONSC[m.kind]; if(sc){ try{ return `${miniIcon(EMBLEM[sc[0]],CFILL[sc[0]])}×${sc[1]()}（スーパーコンボ）`; }catch(e){} }
  if(m.cost&&!m.cost.count) return skCostHtml(m)||'なし（回数制限なし）';
  const keep=CHARACTER; let n=null; try{ CHARACTER=ch; n=specMax('mon'); }catch(e){} finally{ CHARACTER=keep; }
  const parts=[n&&n<99?`1戦に${n}回まで`:'', m.cost?skCostHtml(m):''].filter(Boolean);
  return parts.length?parts.join('／'):'なし';
}
let charFuse3='', charFuse2='', charFuseSlot=1, charFuseOn=false, charFuseAnim=false;   // キャラ選択で選んでいる合体の相手（足）／いま選ぶ枠（1か2）／合体の枠を出すか
function fuseSlotsHtml(sel){
  const f1=sel?{id:sel.id,ch:sel.ch}:{id:curMonId(),ch:curMonChar()}, i2=charFuse2?monIdxOf(charFuse2):-1;
  const box=(n,lab,id,ch,i,hint)=>`<div class="fs-slot${charFuseSlot===n?' act':''}" data-fs="${n}"><div class="fs-l"><small>${lab}</small>${id?monIconHtml(ch,id,i,44):''}</div>${id?`<div class="fs-r"><b>${ch.name}</b> ${monStatHtml(ch)}<div class="cp-desc" style="margin-top:2px">${monDesc(id,i)}</div></div>`:`<div class="fs-r"><span class="fs-empty">${hint}</span></div>`}</div>`;
  const an=charFuseAnim; charFuseAnim=false;   // 合体2を新しく選んだ時だけ、2体が寄って光るアニメーション
  if(fuse3Open()){ const i3=charFuse3?monIdxOf(charFuse3):-1; return `<div class="fs-row${an?' fusing':''}">${box(1,'合体1（頭）',f1.id,f1.ch,monIdxOf(f1.id),'')}<div class="fs-plus">＋</div>${box(2,'合体2（胴）',charFuse2,charFuse2?makeMonChar(i2,charFuse2):null,i2,'タップして選ぶ／ここへドラッグ')}<div class="fs-plus">＋</div>${box(3,'合体3（足）',charFuse3,charFuse3?makeMonChar(i3,charFuse3):null,i3,'タップして選ぶ／ここへドラッグ')}</div>`; }
  return `<div class="fs-row${an?' fusing':''}">${box(1,'合体1（頭・胴）',f1.id,f1.ch,monIdxOf(f1.id),'')}<div class="fs-plus">＋</div>${box(2,'合体2（足）',charFuse2,charFuse2?makeMonChar(i2,charFuse2):null,i2,'タップして選ぶ／ここへドラッグ')}</div>`;
}
function renderCurPanel(sel){ if(charFuseOn){ try{ document.getElementById('curPanel').innerHTML=fuseSlotsHtml(sel); return; }catch(e){} } renderCurPanelBase(sel); }   // 合体が使える時は、合体1・合体2の2段だけ（それぞれにモンスターの能力も書く）
function fusedPanelHtml(base,withArrow,cc,cid,ci){
  const i2=monIdxOf(charFuse2), i3=charFuse3?monIdxOf(charFuse3):-1, ch=fuseChar(base.ch,charFuse2,charFuse3), A=dispName(base.id), B=dispName(charFuse2), C=charFuse3?dispName(charFuse3):'';
  const spr=(()=>{ try{ return charSpr(ch,64); }catch(e){ return ''; } })();
  const three=!!(C&&ch.mon3), skills=(three?[[A,'頭',monDesc(base.id,base.i)],[B,'胴',monDesc(charFuse2,i2)],[C,'足',monDesc(charFuse3,i3)]]:[[A,'頭・胴',monDesc(base.id,base.i)],[B,'足',monDesc(charFuse2,i2)]]).map(([n,pt,d])=>`<div style="margin-top:4px"><b>${n}</b>（${pt}）<br>${d}</div>`).join('');
  return (withArrow?`<div class="cp-ico">${monIconHtml(cc,cid,ci,48)}<span>${cc.name}</span></div><div class="cp-arrow">▶</div>`:'')+`<div style="flex:1;min-width:0"><div class="cp-box"><div class="cp-ico">${spr}</div><div class="cp-st"><b>${A}＋${B}${three?'＋'+C:''}</b><div style="font-size:12px">${three?`頭：${A}／胴：${B}／足：${C}`:`頭・胴：${A}／足：${B}`}</div>${monStatHtml(ch)}</div></div><div class="cp-desc"><b>合体：特殊技は${three?3:2}体分</b>${skills}</div></div>`;
}
function renderCurPanelBase(sel){
  const cid=curMonId(), ci=monIdxOf(cid), cc=curMonChar(), el=document.getElementById('curPanel');
  { const base=sel||{id:cid,i:ci,ch:cc}; if(charFuse2&&charFuse2!==base.id&&fuseOpen()&&!isWeakId(base.id)&&(!fuse3Open()||(charFuse3&&charFuse3!==base.id&&charFuse3!==charFuse2))){ el.innerHTML=fusedPanelHtml(base,!!sel,cc,cid,ci); return; } }
  if(!sel){ el.innerHTML=`<div style="flex:1;min-width:0"><div class="cp-box"><div class="cp-ico">${monIconHtml(cc,cid,ci,64)}</div><div class="cp-st"><b>${cc.name}</b>${monStatHtml(cc)}</div></div><div class="cp-desc">${monDesc(cid,ci)}</div></div>`; return; }
  el.innerHTML=`<div class="cp-ico">${monIconHtml(cc,cid,ci,48)}<span>${cc.name}</span></div><div class="cp-arrow">▶</div><div style="flex:1;min-width:0"><div class="cp-box"><div class="cp-ico">${monIconHtml(sel.ch,sel.id,sel.i,56)}</div><div class="cp-st"><b>${sel.ch.name}</b>${monStatHtml(sel.ch)}</div></div><div class="cp-desc">${monDesc(sel.id,sel.i)}</div></div>`;
}
function monAlert(msg){
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.zIndex=300;
  bg.innerHTML=`<div class="modal" style="text-align:center"><div style="line-height:1.7;margin-bottom:14px">${msg}</div><button class="btn primary">OK</button></div>`;
  bg.querySelector('button').onclick=()=>bg.remove(); bg.onclick=e=>{ if(e.target===bg) bg.remove(); };
  document.body.appendChild(bg);
}
function monConfirm(msg,onYes){
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.zIndex=300;
  bg.innerHTML=`<div class="modal" style="text-align:center"><div style="line-height:1.7;margin-bottom:14px">${msg}</div><button class="btn primary" id="mcYes">それでも使う</button><button class="btn ghost" id="mcNo" style="margin-top:8px">止める</button></div>`;
  bg.querySelector('#mcYes').onclick=()=>{ bg.remove(); onYes(); }; bg.querySelector('#mcNo').onclick=()=>bg.remove(); bg.onclick=e=>{ if(e.target===bg) bg.remove(); };
  document.body.appendChild(bg);
}
try{ buildTitleScene(); updateTitleHs(); }catch(e){ console.error(e); }
document.getElementById('titleStartBtn').onclick=()=>{
  ensureAudio();
  document.getElementById('titleScreen').style.display='none';
  buildCharList();
  document.getElementById('charScreen').style.display='flex';
};
document.getElementById('sfxToggleBtn').onclick=()=>{
  sfxEnabled=!sfxEnabled;
  localStorage.setItem('soloSiegeSfx', sfxEnabled?'on':'off');
  updateSoundButtons();
  if(sfxEnabled) playSfx('tap');
};
document.getElementById('bgmToggleBtn').onclick=()=>{
  bgmEnabled=!bgmEnabled;
  localStorage.setItem('soloSiegeBgm', bgmEnabled?'on':'off');
  updateSoundButtons();
  if(bgmEnabled) startBgm(); else stopBgm();
};
document.getElementById('titleSfxBtn').onclick=()=>{
  ensureAudio();
  sfxEnabled=!sfxEnabled;
  localStorage.setItem('soloSiegeSfx', sfxEnabled?'on':'off');
  updateSoundButtons();
  if(sfxEnabled) playSfx('tap');
};
document.getElementById('titleBgmBtn').onclick=()=>{
  bgmEnabled=!bgmEnabled;
  localStorage.setItem('soloSiegeBgm', bgmEnabled?'on':'off');
  updateSoundButtons();
};
document.getElementById('menuBtn').onclick=(e)=>{
  e.stopPropagation();
  const panel=document.getElementById('menuPanel');
  panel.style.display = panel.style.display==='none' ? 'flex' : 'none';
};
document.getElementById('menuPanel').addEventListener('click', e=>e.stopPropagation());
/* debug: 戦術カード/操作の記録 */
['useScout','confirmReplace','useRehire','resolveRehire','resolveGuidance','useInspire','useConscript','resolveDuplicate','resolveFusion','useRevolution','resolveSplit','useNecromancer','discardDraw','useFusion','useGuidance','useDuplicate','useShuffle','confirmDiscard','performFreeShuffle'].forEach(n=>{
  try{
    const o=window[n]; if(typeof o!=='function') return;
    window[n]=function(){
      let arg='';
      try{ if(typeof arguments[0]==='number'&&hand[arguments[0]]) arg=dbgCardStr(hand[arguments[0]]); }catch(e){}
      dlog('action',{name:n,arg:arg});
      return o.apply(this,arguments);
    };
  }catch(e){}
});
document.getElementById('titleDbgBtn').onclick=()=>openDbgModal();
document.getElementById('dbgLogBtn').onclick=()=>{ document.getElementById('menuPanel').style.display='none'; openDbgModal(); };
document.getElementById('dbgCloseBtn').onclick=()=>{ document.getElementById('dbgModal').style.display='none'; };
document.getElementById('dbgDownloadBtn').onclick=()=>dbgShare();
document.getElementById('dbgCopyBtn').onclick=()=>dbgCopy();
document.getElementById('dbgClearBtn').onclick=()=>{ dbgClear(); openDbgModal(); };
document.getElementById('dbgModal').addEventListener('click',e=>{ if(e.target.id==='dbgModal') e.target.style.display='none'; });

document.addEventListener('click', ()=>{
  const panel=document.getElementById('menuPanel');
  if(panel && panel.style.display!=='none') panel.style.display='none';
});
updateSoundButtons();
document.getElementById('charBackBtn').onclick=()=>{
  document.getElementById('charScreen').style.display='none';
  updateTitleHs();
  document.getElementById('titleScreen').style.display='flex'; document.body.classList.remove('rain-on');
};
document.getElementById('titleHowtoBtn').onclick=()=>{
  try{ buildHowtoPage(); }catch(e){ console.error('buildHowtoPage error:',e); }
  try{ buildFormationExamples(); }catch(e){ console.error('buildFormationExamples error:',e); }
  try{ buildTacticsList(); }catch(e){ console.error('buildTacticsList error:',e); }
  try{ buildMonsterList(); }catch(e){ console.error('buildMonsterList error:',e); }
  document.getElementById('goalModal').style.display='flex';
};

/* ===== エラー詳細をデバッグログに残す（「Script error.」で原因が見えない対策） ===== */
(function(){
  const names=['render','renderBattle','renderUpcoming','updateEvCountdown','playOnFlag','advanceTurn','checkWaveOutcome','finishWaveOutcome','advanceToNextStage','advanceWaveAttempt','grantStageReward','discardDraw','specUse','performFreeShuffle','applyEnemyEvent','endCheck','closeCheck','showDeckBuild','renderDeckBuild','applyDeckBuild','init','layoutHand','autoRefill','resolveMonsterDefeatByRef'];
  names.forEach(n=>{
    const f=window[n]; if(typeof f!=='function') return;
    window[n]=function(){
      try{ return f.apply(this,arguments); }
      catch(e){ try{ dlog('error',{fn:n,msg:String(e&&e.message||e),stack:String(e&&e.stack||'').split('\n').slice(0,4).join(' / ')}); dbgSave(); }catch(_){} throw e; }
    };
  });
  window.addEventListener('error',e=>{ try{ dlog('error',{fn:'window',msg:String(e.message),line:e.lineno,col:e.colno}); dbgSave(); }catch(_){} });
  window.addEventListener('unhandledrejection',e=>{ try{ dlog('error',{fn:'promise',msg:String(e.reason&&e.reason.message||e.reason)}); dbgSave(); }catch(_){} });

  // 見張り番：全部の旗が埋まったのに攻撃が始まらないまま止まった時は、状態を記録して攻撃の処理をやり直す
  let _wd=0;
  setInterval(()=>{ try{
    const app=document.getElementById('appRoot');
    const vis=[...document.querySelectorAll('.modal-bg')].filter(e=>getComputedStyle(e).display!=='none');
    const stuck=app&&app.style.display!=='none'&&!gameEnded&&typeof flags!=='undefined'&&flags.length>0&&flags.every(f=>f.closed)&&!vis.length;
    _wd=stuck?_wd+1:0;
    const quick=(!waveAdvancing||!busy)&&_wd>=2;   // 攻撃の処理が始まっていない時は2秒で動かす
    if(quick||_wd>=8){   // 3秒で状態を記録、8秒たっても動かなければ強制的に攻撃へ
      dlog('error',{fn:'watchdog',msg:'all flags closed but attack did not start',waveAdvancing:waveAdvancing,busy:busy,pending:pending&&pending.type,locked:flags.map(f=>isLocked(f)),wd:_wd}); dbgSave();
    }
    if(quick||_wd>=8){ _wd=0; waveAdvancing=false; busy=false; pending=null; endCheck(); render(); }
  }catch(e){ try{ dlog('error',{fn:'watchdog-ex',msg:String(e&&e.message||e)}); }catch(_){} } },1000);
})();

