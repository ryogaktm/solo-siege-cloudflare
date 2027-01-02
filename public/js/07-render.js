/* ================= RENDER ================= */
function paintCard(d, c, mini){
  d.dataset.uid=c.uid; d.style.background=''; d.style.borderLeft=''; d.style.borderRight='';
  if(c.kind==='troop'){
    if(c.mixed){
      d.className='pcard mixed'+(mini?' mini':'');
      const t1=pastelize(CFILL[c.color],0.8), t2=pastelize(CFILL[c.altColor],0.8);
      d.style.background=`linear-gradient(90deg, ${t1} 0%, ${t1} 50%, ${t2} 50%, ${t2} 100%)`;
      d.style.borderLeft=`3px solid ${CFILL[c.color]}`;
      d.style.borderRight=`3px solid ${CFILL[c.altColor]}`;
      d.innerHTML=`<div class="corner">${val(c)}</div><div class="emblem mixed-emblem"><svg class="left-half" viewBox="0 0 100 100" fill="${CFILL[c.color]}" stroke="${CFILL[c.color]}">${MIXED_SHAPE}</svg><svg class="right-half" viewBox="0 0 100 100" fill="${CFILL[c.altColor]}" stroke="${CFILL[c.altColor]}">${MIXED_SHAPE}</svg></div>`;
    } else {
      d.className='pcard '+c.color+(mini?' mini':'');
      d.innerHTML=`<div class="corner">${miniIcon(EMBLEM[c.color],CFILL[c.color])}${val(c)}</div><div class="emblem"><svg viewBox="0 0 100 100" fill="${CFILL[c.color]}" stroke="${CFILL[c.color]}">${EMBLEM[c.color]}</svg></div>`;
    }
  } else if(c.kind==='wild'||isAlexanderCard(c)||isDariusCard(c)){
    if(c.rv&&CFILL[c.rv.color]){   // 役が決まった♾️：決まった数字とマークのカードに化ける（元が♾️と分かるように、色違いの枠と♾️の印を付ける）
      const rc=c.rv.color, wc0=wildColor(c);
      d.className='pcard '+rc+' wild-as'+(mini?' mini':'');
      d.innerHTML=`<div class="corner">${miniIcon(EMBLEM[rc],CFILL[rc])}${c.rv.value}</div><div class="emblem"><svg viewBox="0 0 100 100" fill="${CFILL[rc]}" stroke="${CFILL[rc]}">${EMBLEM[rc]}</svg></div><div class="wa-mark" style="color:${wc0}">♾️</div>`;
      d.style.boxShadow=`0 0 0 2px ${wc0}, 0 0 8px ${wc0}`;
    } else {
    d.className='pcard wild'+(mini?' mini':'');
    const lab=(c.label||c.short)+(c.purchased?'(景品)':'');
    const wc=wildColor(c);
    d.innerHTML=`<div class="corner">${miniIcon(EMBLEM.wild,wc)}8</div><div class="emblem"><svg viewBox="0 0 100 100" fill="${wc}">${EMBLEM.wild}</svg></div><div class="name">${lab}</div>`;
    }
  } else if(c.kind==='monster'){
    if(c.sub==='cfield'){
      d.className='pcard monster cfield'+(mini?' mini':'');
      d.style.background=CFILL[c.color];
      d.innerHTML=`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:calc(var(--slot-w,60px)*.62);line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.5))">💀</div>`;
    } else if(c.sub==='pfield'){
      d.className='pcard monster pfield'+(mini?' mini':'');
      d.style.background='repeating-linear-gradient(45deg,#4b2a78 0 8px,#7a3fb0 8px 16px)';
      d.innerHTML=`<div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;font-size:calc(var(--slot-w,60px)*.5);line-height:1;filter:drop-shadow(0 1px 2px rgba(0,0,0,.6))">🌀<span style="font-size:.45em;font-weight:900;color:#fff;margin-top:2px">1⇄10</span></div>`;
    } else if(c.sub==='necro'){
      d.className='pcard monster necro'+(mini?' mini':'');
      d.innerHTML=`<div class="ttitle">鍛治</div><div class="emblem"><svg viewBox="0 0 100 100" fill="#caa6e0">${EMBLEM.necro}</svg></div>`;
    } else if(c.sub==='combined'){
      d.className='pcard monster mark'+(mini?' mini':'');
      d.innerHTML=`<div class="corner">${miniIcon(EMBLEM.sword,'#e07a9a')}${eqv(c.value)}</div><div class="emblem"><svg viewBox="0 0 100 100" fill="${CFILL[c.color]}" stroke="${CFILL[c.color]}">${EMBLEM[c.color]}</svg></div><div class="name">${CNAME[c.color]}・${c.value}+</div>`;
    } else if(c.sub==='number'){
      d.className='pcard monster'+(mini?' mini':'');
      d.innerHTML=`<div class="corner">${miniIcon(EMBLEM.sword,'#e07a9a')}${eqv(c.value)}</div><div class="emblem"><svg viewBox="0 0 100 100" fill="#e07a9a" stroke="#e07a9a">${EMBLEM.sword}</svg></div>`;
    } else {
      d.className='pcard monster mark'+(mini?' mini':'');
      d.innerHTML=`<div class="corner">${miniIcon(EMBLEM.armor,CFILL[c.color])}</div><div class="emblem"><svg viewBox="0 0 100 100" fill="${CFILL[c.color]}" stroke="${CFILL[c.color]}">${EMBLEM[c.color]}</svg></div>`;
    }
  } else {
    d.className='pcard tactic'+(isCurse(c)?' curse':'')+(mini?' mini':'');
    d.innerHTML=`<div class="ttitle">${c.short||c.name}</div>${c.type==='curse_bomb'&&c.fuse!=null?`<div class="bomb-cnt${c.fuse<=2?' hot':''}">${c.fuse}</div>`:''}<div class="emblem"><svg viewBox="0 0 100 100" fill="#f0a38a">${EMBLEM.tactic}</svg></div>`;
  }
  if(c.enemyPlaced) d.classList.add('enemy');
  if(c.autoPlaced){ d.classList.add('auto-enemy'); if(c.autoFresh) d.classList.add('auto-new'); }
  if(c.flying) d.style.visibility='hidden';   // 敵のカードが飛んでくる間は、着くまで見せない
  if(c.voided) d.classList.add('voided');
  if(c.purchased) d.classList.add('purchased');
  if(c.special) d.classList.add('special');
}
function cardEl(c, mini){
  const d=document.createElement('div');
  paintCard(d, c, mini);
  if(c&&c.pf&&c.kind==='monster') d.insertAdjacentHTML('beforeend','<span style="position:absolute;right:1px;bottom:1px;font-size:calc(var(--slot-w,60px)*.34);line-height:1;filter:drop-shadow(0 1px 2px #000)">🌀</span>');   // パニックフィールドが乗っている装備
  return d;
}
function upcomingChipLabel(c){
  if(c.kind==='troop') return `${miniIcon(EMBLEM[c.color],CFILL[c.color])}${val(c)}`;
  if(c.kind==='wild'||isAlexanderCard(c)||isDariusCard(c)) return `${miniIcon(EMBLEM.wild,wildColor(c))}8`;
  if(c.kind==='monster'){
    if(c.sub==='combined') return `${miniIcon(EMBLEM[c.color],CFILL[c.color])}${eqv(c.value)}`;
    if(c.sub==='number') return `${miniIcon(EMBLEM.sword,'#e07a9a')}${eqv(c.value)}`;
    if(c.sub==='mark') return `${miniIcon(EMBLEM[c.color],CFILL[c.color])}`;
    return `${miniIcon(EMBLEM.necro,'#caa6e0')}`;
  }
  return c.short||c.name||'？';
}
function enemyOffs(k,pend0,base){
  if(!hasAcc('glass')) return k;
  const after=j=>Math.floor((turnCounter+j)/2)-Math.floor(turnCounter/2);
  return pend0 ? (enemyTurn-base)+after(k-1) : after(k);
}
function eventsIn(pred,max){
  const pend0=atkPend();
  const base=pend0?prevSnap.t:enemyTurn, out=[];
  if(!hasAcc('glass')){ for(let k=1;k<=60&&out.length<max;k++){ const ev=enemySched[base+k]; if(ev&&pred(ev)) out.push({k,ev}); } return out; }
  for(let k=1;k<=100&&out.length<max;k++){
    const t=base+enemyOffs(k,pend0,base), ev=enemySched[t];
    if(ev && pred(ev) && (k===1?(pend0||t>enemyTurn):enemyOffs(k,pend0,base)>enemyOffs(k-1,pend0,base))) out.push({k,ev});
  }
  return out;
}
function nextEventIn(pred){ return eventsIn(pred||(()=>true),1)[0]||null; }
function sweepAlert(k,ev){
  try{
    const el=document.getElementById('evSweep'); if(!el) return;
    const nm=(EVENT_INFO[ev]||{}).label||'特殊攻撃';
    el.innerHTML=`<span>${EVENT_INFO[ev].icon} ${k<=1?'次の1手で':'あと2手で'}${nm}</span>`;
    el.className='ev-sweep'; void el.offsetWidth; el.className='ev-sweep go'+(k<=1?' k1':'');
    if(k<=1) playSfx('warn');
  }catch(e){}
}
function updateEvCountdown(){
  const el=document.getElementById('evCountdown'); if(!el) return;
  const n=nextEventIn();
  const na=nextEventIn(ev=>!isDisEv(ev));   // 敵の攻撃のレーンには攻撃系だけ。妨害は下の専用レーンに出す
  if(!na||gameEnded){ el.style.display='none'; } else {
    el.style.display='block'; el.textContent=`${EVENT_INFO[na.ev].icon}(${na.k})`; el.classList.toggle('near',na.k<=1);
  }
  { const lane=document.getElementById('disLane'), lt=document.getElementById('disLaneTxt');
    const showLane=false;   // 画像が隠れるので妨害マークは出さない（特殊攻撃レーンに任せる）
    if(lane){ lane.style.display=showLane?'flex':'none';
      if(showLane&&lt){ const L=eventsIn(isDisEv,2); lt.innerHTML = L.length ? L.map(x=>`<span class="dis-chip${x.k<=1?' near':''}">${EVENT_INFO[x.ev].icon}${EVENT_SHORT[x.ev]||''}<b>${x.k}</b></span>`).join('') : '<span class="dis-chip none">妨害なし</span>'; } } }
  const bg=document.getElementById('specBeg'), gd=document.getElementById('specGuard');
  const near=n&&n.k<=1&&!gameEnded;
  { const w=document.getElementById('evWarn'), wt=document.getElementById('evWarnTxt');
    const show=!!(n && n.k<=2 && !gameEnded && !waveAdvancing);
    if(w){ w.classList.toggle('on',show); w.classList.toggle('k1',show&&n.k<=1); }
    if(show){ const nm=(EVENT_INFO[n.ev]||{}).label||'特殊攻撃'; wt.textContent=n.k<=1?`${EVENT_INFO[n.ev].icon} 次の1手で${nm}！`:`${EVENT_INFO[n.ev].icon} あと2手で${nm}`;
 }
    // 画面中央をサッと横切るアラート（カウントが2・1に変わるたびに1回）
    if(show){
      const key=(enemyTurn+n.k)+':'+n.k;
      if(window.__sweepKey!==key){ window.__sweepKey=key; sweepAlert(n.k,n.ev); }
    }
  }
  if(bg) bg.classList.toggle('glow', !!(near && specRemain('beg')>0 && !bg.disabled));
  if(gd){
    const pend=atkPend();
    const closedN=flags.filter(f=>f.closed).length;
    const imminent=pend || (flags.length>0 && closedN>=flags.length-1);
    const eA=pend?enemyAtkAt(prevSnap.t):currentEnemyAtk();
    const pA=pend?liveAtk()+(poisonPenalty-prevSnap.pp):liveAtk();
    gd.classList.toggle('glow', !!(imminent && pA<eA && !guardOn && specRemain('guard')>0 && !gameEnded));
  }
}
const _predCache={};
function predictFlag(f){
  if(!f||f.closed||isLocked(f)) return null;
  const mon=flagMonster(f);
  const cs=f.cards.filter(c=>c&&c.kind!=='monster');
  if(cs.length<1||cs.length>2) return null;
  if(!cs.every(c=>c.kind==='troop'&&!c.mixed&&!c.enemyPlaced)) return null;
  const eqb=(f.eqBonus||0)+(mon?monsterBonusFor(mon):0);
  const key=cs.map(c=>c.color+c.value).join('|')+(mon?'#'+mon.sub+(mon.color||'')+(mon.value||''):'')+'+'+eqb;
  if(_predCache[key]!==undefined) return _predCache[key];
  const U=[]; GAME_COLORS.forEach(col=>{ for(let v=1;v<=10;v++) U.push({kind:'troop',color:col,value:v}); });
  const okMon=c=>!mon||satisfiesMonster(c,{cards:[mon]});
  const roles={}, cands=[]; let worst=null;
  const test=add=>{
    if(mon && !add.some(okMon)) return;
    const r=evaluate({cards:cs.concat(add),eqBonus:eqb}); if(!r) return;
    { if(!worst||r.base<worst.base) worst={sym:null,base:r.base,bn:0}; }   // 最悪ケース（役なしも含めて一番低い値）
    if(r.mult<=1) return;
    const o=roles[r.name+r.mult]||(roles[r.name+r.mult]={name:r.name,mult:r.mult,min:Infinity,max:-Infinity});
    const bn=0;
    o.min=Math.min(o.min,r.base); o.max=Math.max(o.max,r.base);
    cands.push({k:r.name+r.mult,base:r.base,bn,cols:[...new Set(cs.concat(add).map(c=>c.color))]});
  };
  if(cs.length===2){ U.forEach(a=>test([a])); }
  else { for(let i=0;i<U.length;i++) for(let j=i;j<U.length;j++) test([U[i],U[j]]); }
  let best=null;
  Object.values(roles).forEach(o=>{ if(!best||o.mult>best.mult||(o.mult===best.mult&&o.max>best.max)) best=o; });
  if(best){
    const om={};
    cands.filter(c=>c.k===best.name+best.mult).forEach(c=>c.cols.forEach(col=>{
      const o=om[col]||(om[col]={sym:col,lo:Infinity,hi:-Infinity,bn:c.bn});
      o.lo=Math.min(o.lo,c.base); o.hi=Math.max(o.hi,c.base);
    }));
    best.opts=[]; Object.values(om).forEach(o=>{ best.opts.push({sym:o.sym,base:o.lo,bn:o.bn}); if(o.hi!==o.lo) best.opts.push({sym:o.sym,base:o.hi,bn:o.bn}); });
    best.worst=worst;
  }
  return (_predCache[key]=best||{none:true});
}
function fmtCompact(n){   // 大きい数は 3.4k / 12.3k / 4.5M / 1.2B のように短くする（1000未満はそのまま）
  n=Math.round(n); if(Math.abs(n)<1000) return String(n);
  const u=['k','M','B','T']; let v=n/1e3, i=0;
  while(Math.abs(Math.round(v*10)/10)>=1000 && i<u.length-1){ v/=1e3; i++; }
  return (Math.abs(v)>=100?String(Math.round(v)):String(Math.round(v*10)/10))+u[i];
}

const EVENT_DESC={
  rage:()=>`敵が怒り狂い、攻撃力が${BALANCE.rageMultiplier}倍になる。`,
  poison:()=>`山札にある「毒」の呪いカード。引いて使うと${DIS_PARAM.poisonTurns}ターンの間、毎ターン${DIS_PARAM.venomDmg}ダメージを受ける。捨てられない。`,
  seal:()=>`山札にある「封鎖」の呪いカード。使うと好きな旗を1つ封鎖できる。捨てられない。`,
  half:()=>'敵が防御の構え。次のあなたの攻撃のダメージが3割減る。',
  colnull:()=>`特定の色の力を${DIS_PARAM.colnullTurns}ターン封じる。その色のコンボが無効になる。`,
  colhalf:()=>`特定の色のコンボ威力が一定ターン半分になる。`,
  guard:()=>`コンボが−1される状態が${DIS_PARAM.guardTurns}ターン続く。`,
  bguard:()=>`コンボが−10される状態が${DIS_PARAM.bguardTurns}ターン続く。`,
  bomb:()=>`「時限ボム」のカードを手札に押し付ける。手札に来た時点からカウントが始まり、${DIS_PARAM.bombFuse}ターン以内に旗へ置いて役を揃えないと（持っていても）爆発し、スーパーコンボが−${DIS_PARAM.bombPenalty}される。`,
  cfield:()=>'ランダムな旗に「カラフルフィールド」を直接置く（色は予測レーンで分かる）。その旗には特定の色のカードしか置けなくなる。',
  pfield:()=>'敵が「パニックフィールド」を空いている旗にランダムで置く。その旗では、次に置くカードの数字が逆転（革命）する。',
  autonum:()=>'敵が勝手に旗へ数字カードを1枚置く（空き・1枚以下の旗が対象）。',
  minus:()=>'「マイナスの武器」を旗に置く。その旗の数字の合計が減る。プラスの武器を重ねれば減らせる。',
  null:()=>`「無効の呪い」のカードを手札に押し付ける。使うと${DIS_PARAM.nullTurns}ターンの間、軍師カードの効果が無効になる。`,
  wipe:()=>'「全滅」のカードを手札に押し付ける。使うと選んだ旗のカード（呪いも）がすべて消える。空の旗にも使える（使わずに持っていることはできるが、捨てられない）。聖水で消せる。',
  dark:()=>`「暗闇」のカードを手札に押し付ける。使うと${DIS_PARAM.darkTurns}ターンの間、攻撃の予測表示が見えなくなる。`,
  punch:()=>`ターンになると強制的に発動。${Math.round(DIS_PARAM.punchRate*100)}%の確率で、あなたに${DIS_PARAM.punchDmg}ダメージ（外れることもある）。`,
  blind:()=>`ターンになると強制的に発動。ランダムな旗（完成済み・封鎖中・すでに煙に覆われた旗は対象外）を前もって決め（旗の右上に予告が出る）、${DIS_PARAM.blindTurns}ターンの間、黒い煙で覆う。カードは置けるが、中身が見えなくなる。煙の間、その旗は敵の他の妨害の対象からも外れる。`,
  assassin:()=>'ターンになると強制的に発動。カードが置いてある旗（完成済み・封鎖中は対象外）を前もって決め（旗の右上に表示）、その旗のカードからランダムに1枚を墓地へ送る。敵が置いたカードや装備も対象。',
  arrow:()=>'敵が「矢印パネル」（8方向のどれか）を、空きのある旗に置く（旗の右上に予告が出る）。その旗にカードを置くと、カードが矢印の方向の旗へ滑っていく。はしの旗では反対側へ回りこむ（右上の旗の右上向きなら、左下の旗へ）。滑った先に置けない時は、その旗に残る。1回で消える。聖水でも消せる。',
  deatheater:()=>'完成していない旗をランダムに1つ選んで（旗の右上に予告が出る）、3ターンの間、その旗の上に居座る。その間にその旗へカードを置くと、置いたカードが食べられて墓地へ行く。3ターン置かなかったら、その旗の1枚目のカードが食べられる（完成済みの旗と、封鎖中の旗は対象外）。',
  ghost:()=>'ランダムな旗にワームホールが開く（旗の右上に予告が出る）。何かカードを置くまで、その旗に居続ける。次にその旗に置いたカード1枚は、旗に残らず、効果も出ずに、ワームホールと一緒に墓地へ行く（数字カードも装備も同じ）。呪いカードを置いても、効果を出さずに一緒に消える。敵が置くカードも同じ。聖水でも消せる。敵が変わると消える。',
  minusrain:()=>`ターンになると強制的に発動。${DIS_PARAM.rainTurns}ターンの間、フィールドに置く数字カードがすべて−1される（1は1のまま）。`,
  comboreset:()=>'ターンになると強制的に発動。積み上げたスーパーコンボがすべて0に戻る（持ち越しも、盤面で揃っている色のコンボも）。各旗の役の基本点は残る。',
  freeze:()=>'いてつくはどう。あなたが敵にかけていた効果（敵を止める時計🕐・敵への毒など）がすべて消し飛ぶ。かけていなければ何も起きない。'
};
function showEventPopup(ev,cd){
  const info=EVENT_INFO[ev]; if(!info) return;
  let bg=document.getElementById('evPopupBg');
  if(!bg){ bg=document.createElement('div'); bg.className='modal-bg'; bg.id='evPopupBg'; bg.style.display='none';
    bg.innerHTML='<div class="cardinfo"><div class="ci-text" id="evPopupTxt"></div><button class="btn ghost" id="evPopupClose">とじる</button></div>';
    document.body.appendChild(bg); bg.addEventListener('click',e=>{ if(Date.now()-(bg._openedAt||0)<450) return; if(e.target===bg||e.target.id==='evPopupClose') bg.style.display='none'; }); }
  const d=(EVENT_DESC[ev]||(()=>info.label))();
  document.getElementById('evPopupTxt').innerHTML=`<p style="font-size:22px;margin:0 0 6px">${info.icon} <b>${info.label}</b></p>${cd?`<p style="margin:0 0 8px;opacity:.8">あと${cd}ターン後</p>`:''}<p style="margin:0">${d}</p>`;
  bg._openedAt=Date.now(); bg.style.display='flex';
}
/* 妨害・特殊攻撃のマークをタップ → 説明のポップアップ。click が届かない端末（iPhone等）でも開くように、指を離した時（pointerup）でも開く。二重に開かないよう0.7秒の間引きをする */
(function(){
  const SEL='#upcomingRow .fc[data-ev],#upcomingRow2 .fc[data-ev]'; let last=0, dn=null;
  const open=c=>{ const n=Date.now(); if(n-last<700) return; last=n;
    showEventPopup(c.dataset.ev,+c.dataset.cd||0); };
  document.addEventListener('pointerdown',e=>{ const c=e.target.closest&&e.target.closest(SEL); dn=c?{c,x:e.clientX,y:e.clientY,t:Date.now()}:null; },true);
  document.addEventListener('pointerup',e=>{ const c=e.target.closest&&e.target.closest(SEL); if(c&&dn&&dn.c===c&&Math.abs(e.clientX-dn.x)<12&&Math.abs(e.clientY-dn.y)<12&&Date.now()-dn.t<800) open(c); dn=null; },true);
  document.addEventListener('click',e=>{ const c=e.target.closest&&e.target.closest(SEL); if(c) open(c); });
})();
function renderUpcoming(){
  const nr=document.getElementById('nextRow');
  { const nb=document.getElementById('nextMain'); const all=hasAcc('clairvoyant'); if(nb) nb.style.display=(hasAcc('host_ring')&&!all)?'none':'';
    if(nr) nr.innerHTML=activeDeck.slice(all?-20:-10).reverse().map(c=>`<div class="upcoming-chip">${upcomingChipLabel(c)}</div>`).join(''); }
  const row=document.getElementById('upcomingRow');
  let html='';
  const pend0=atkPend();
  const baseT=pend0?prevSnap.t:enemyTurn;
  const nClk=Math.min(8,Math.max(0,enemyFreeze));
  let html2='', anySp=false;
  for(let c=0;c<nClk;c++){ html+='<div class="fc fc-clock"><b>🕐</b></div>'; html2+='<div class="fc fc-empty"><b>–</b></div>'; }
  // 山札の呪い（毒・封鎖）：次に引く順に、何ターン後に手札へ来るかを特殊攻撃レーンに出す
  const curseAt={};
  { const nb=document.getElementById('nextMain'); const vis=!(hasAcc('host_ring')&&!hasAcc('clairvoyant'));
    if(vis) activeDeck.slice(-20).reverse().forEach((c,i)=>{ if(c&&(c.type==='curse_poison'||c.type==='curse_seal')) curseAt[i+1]=c.type==='curse_poison'?'poison':'seal'; }); }
  const curseCell=(ck)=>{ const ci=EVENT_INFO[ck]; return `<div class="fc ${ci.cls}" data-ev="${ck}" data-cd="${nClk+kk}" data-curse="1"><b>${ci.icon}</b><small>${EVENT_SHORT[ck]||ci.label}</small><small class="fc-cd">あと${nClk+kk}</small></div>`; };
  let kk=0;
  for(let k=1;k<=8-nClk;k++){
    kk=k;
    const t=baseT+enemyOffs(k,pend0,baseT), ev=enemySched[t];
    const cur=curseAt[nClk+k];
    // 背水のピアス：このターン敵が動かない（攻撃力が上がらない）なら「–」
    const stepped=!hasAcc('glass') || (k===1 ? (pend0 || t>enemyTurn) : enemyOffs(k,pend0,baseT)>enemyOffs(k-1,pend0,baseT));
    if(!stepped){
      html+='<div class="fc fc-empty"><b>–</b></div>';
      html2+=cur?curseCell(cur):'<div class="fc fc-empty"><b>–</b></div>'; if(cur) anySp=true;
      continue;
    }
    if(ev==='rage'){   // 攻撃力×2は上の段
      const info=EVENT_INFO[ev];
      html+=`<div class="fc ${info.cls}" data-ev="rage"${slowStyle(t)}><b>${info.icon}</b><small>${info.label}</small></div>`; html2+=cur?curseCell(cur):'<div class="fc fc-empty"><b>–</b></div>';
    } else {
      html+=`<div class="fc"${slowStyle(t)}><small class="fc-sw">${slowLabel(t,k===1)}</small><b>${fmtCompact(enemyAtkAt(t))}</b></div>`;
      if(ev&&EVENT_INFO[ev]){ const info=EVENT_INFO[ev]; anySp=true; html2+=`<div class="fc ${info.cls}" data-ev="${ev}" data-cd="${k+nClk}" data-t="${t}">${ev==='autonum'?(()=>{ try{ const pl=planAt('autonum',evOrd(t,'autonum',baseT)); return `<b style="display:flex;align-items:center;justify-content:center;gap:2px;color:${CFILL[pl.col]}">${miniIcon(EMBLEM[pl.col],CFILL[pl.col])}${pl.v}</b>`; }catch(e){ return `<b>${info.icon}</b><small>${EVENT_SHORT[ev]}</small>`; } })():ev==='minus'?(()=>{ try{ const pl=planAt('minus',evOrd(t,'minus',baseT)); return `<b>${info.icon}${pl.v}</b><small>${EVENT_SHORT[ev]||info.label}</small>`; }catch(e){ return `<b>${info.icon}</b><small>${EVENT_SHORT[ev]||info.label}</small>`; } })():ev==='cfield'?(()=>{ try{ const pl=planAt('cfield',evOrd(t,'cfield',baseT)); return `<b style="display:flex;align-items:center;justify-content:center;gap:2px;color:${CFILL[pl.col]}">${info.icon}${miniIcon(EMBLEM[pl.col],CFILL[pl.col])}</b><small>${EVENT_SHORT[ev]||info.label}</small>`; }catch(e){ return `<b>${info.icon}</b><small>${EVENT_SHORT[ev]||info.label}</small>`; } })():`<b>${info.icon}</b><small>${EVENT_SHORT[ev]||info.label}</small>`}<small class="fc-cd">あと${k+nClk}</small></div>`; }
      else if(cur) html2+=curseCell(cur);
      else html2+='<div class="fc fc-empty"><b>–</b></div>';
    }
  }
  row.innerHTML=html;
  { const r2=document.getElementById('upcomingRow2'), l2=document.getElementById('upcomingLabel2');
    const show=!gameEnded;   // 初期の敵でも常に表示（妨害がなければ空の枠）
    if(r2){ r2.style.display=show?'':'none'; r2.innerHTML=show?html2:''; } if(l2) l2.style.display=show?'':'none'; }
}
let barrierLv=0;
function updateBarrier(){
  const el=document.getElementById('barrier'); if(!el) return;
  const total=flags.length||1;
  const n=flags.filter(f=>f.closed && f.baseCombo).length;
  const lv = n===0?0 : (n>=total?3 : (n/total>=0.5?2:1));
  if(lv!==barrierLv){
    barrierLv=lv;
    if(lv>0) el.setAttribute('data-lv',lv); else el.removeAttribute('data-lv');
    if(lv>0) playSfx('place');
  }
}
function synergyOf(list){
  if(!CHARACTER.combo) return 0;
  const g={}; list.forEach(x=>(g[x.sym]=g[x.sym]||[]).push(x));
  let bonus=0;
  Object.keys(g).forEach(sym=>{
    const a=g[sym];
    const cr=carryMap[sym];
    if(a.length<2 && !cr){ if(hasAcc('first_ring')) bonus+=Math.round(a[0].base*(superMultFor(sym,2)-1)); return; }
    a.sort((x,y)=>x.seq-y.seq);
    a.forEach((x,k)=>{ bonus+=Math.round(x.base*(superMultFor(sym,(cr||1)+k+1)-1)); });
  });
  return bonus;
}
// この旗1つだけが完成した場合に増える攻撃力の範囲（スーパーコンボ・装備ボーナス込み）
function flagGainRange(f){
  const pr=predictFlag(f); if(!pr||pr.none||!pr.opts||!pr.opts.length) return null;
  const exist=[]; flags.forEach(g=>{ if(g.closed&&g.baseCombo&&g.symbolColor) exist.push({sym:g.symbolColor,base:g.result.base||0,seq:g.closeSeq||0}); });
  const old=synergyOf(exist.map(x=>({...x})));
  const maxSeq=exist.reduce((m,x)=>Math.max(m,x.seq),0);
  const raw=f.cards.reduce((a,c)=>a+(c.kind==='monster'?0:ptv(c)),0)+(f.cards.some(c=>c&&(c.kind==='troop'||c.kind==='wild'))?(f.eqBonus||0):0);
  let lo=Infinity, hi=-Infinity;
  pr.opts.forEach(o=>{
    const g=o.base+o.bn-raw+synergyOf(exist.map(x=>({...x})).concat([{sym:o.sym,base:o.base,seq:maxSeq+1}]))-old;
    lo=Math.min(lo,g); hi=Math.max(hi,g);
  });
  return {min:Math.round(lo),max:Math.round(hi)};
}
// 途中の旗がすべて「最良の役」で完成した場合の攻撃力の範囲（スーパーコンボ・装備ボーナス込み）
function predictAttackRange(pA){
  const exist=[]; flags.forEach(f=>{ if(f.closed&&f.baseCombo&&f.symbolColor) exist.push({sym:f.symbolColor,base:f.result.base||0,seq:f.closeSeq||0}); });
  const old=synergyOf(exist.map(x=>({...x})));
  const preds=[], worsts=[]; let rawSum=0;
  flags.forEach(f=>{ try{ const pr=predictFlag(f); if(pr&&!pr.none&&pr.opts&&pr.opts.length){ preds.push(pr.opts); worsts.push(pr.worst||pr.opts[0]); rawSum+=f.cards.reduce((a,c)=>a+(c.kind==='monster'?0:ptv(c)),0)+(f.cards.some(c=>c&&(c.kind==='troop'||c.kind==='wild'))?(f.eqBonus||0):0); } }catch(e){} });
  if(!preds.length) return null;
  let lo=Infinity, hi=-Infinity;
  const maxSeq=exist.reduce((m,x)=>Math.max(m,x.seq),0);
  let pick=new Array(preds.length);
  const evalPick=asc=>{
    const nw=pick.filter(o=>o.sym).map(o=>({sym:o.sym,base:o.base}));
    nw.sort((x,y)=>asc?x.base-y.base:y.base-x.base);
    nw.forEach((x,i)=>x.seq=maxSeq+1+i);
    const syn=synergyOf(exist.map(x=>({...x})).concat(nw))-old;
    const direct=pick.reduce((a,o)=>a+o.base+o.bn,0)-rawSum;
    return direct+syn;
  };
  const rec=i=>{
    if(i===preds.length){ hi=Math.max(hi,evalPick(true)); lo=Math.min(lo,evalPick(false)); return; }
    preds[i].forEach(o=>{ pick[i]=o; rec(i+1); });
  };
  rec(0);
  pick=worsts; lo=Math.min(lo,evalPick(false));   // 最小値＝残りの旗が全部いちばん低い結果（役なし）で終わった場合
  { const mn=Math.max(0,Math.round(pA+lo)), mx=Math.max(0,Math.round(pA+hi)); return disDarkOn()?{min:Math.round(mn/2),max:Math.round(mx/2)}:{min:mn,max:mx}; }
}
let lastSpecMax=null;
function checkSpecMaxUp(){   // 戦闘中に特殊技の回数の上限が上がったら、はっきり知らせる
  try{
    if(!CHARACTER||gameEnded||inPrep) return;
    const kinds=(CHARACTER.sp||[]).filter(k=>k!=='shuffle'||true), now={}; kinds.forEach(k=>{ now[k]=specMaxBase(k); });
    if(!lastSpecMax){ lastSpecMax=now; return; }
    const ups=kinds.filter(k=>lastSpecMax[k]!==undefined&&now[k]>lastSpecMax[k]).map(k=>{ const t=(specInfoFor(k)||{}).title||k; return `${t}：${lastSpecMax[k]}回 → ${now[k]}回`; });
    lastSpecMax=now;
    if(ups.length) specUpAlert(ups);
  }catch(e){}
}
function specUpAlert(lines){
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10003';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">🆙 特殊技の回数が増えた！</div><div class="reward-sub" style="margin-top:8px;text-align:left;white-space:pre-line">${lines.join('\n')}</div><button class="btn" style="width:100%;margin-top:12px">OK</button></div>`;
  document.body.appendChild(bg); bg.querySelector('button').onclick=()=>bg.remove();
  try{ playSfx('reward'); }catch(e){}
}
function renderBattle(){
  checkSpecMaxUp();
  updateBarrier(); syncGuardFx(); syncPlayerShield();
  const pct=Math.min(100,Math.max(0,playerHp/playerHpMax*100));
  const f=document.getElementById('playerHpFill'); if(f){ f.style.width=pct+'%'; f.classList.toggle('over',playerHp>playerHpMax); }
  { const fp=document.getElementById('fighterPl'); if(fp) fp.classList.toggle('buzz',buzzTurns>0); }
  document.getElementById('playerHpNum').textContent=Math.round(playerHp);
  { const lo=Math.round(playerHp)<=9 && playerHp>0; const pw=document.querySelector('.st-side.pl'); if(pw) pw.classList.toggle('hp-low',lo); document.body.classList.toggle('hp-low-screen',lo); }   // HP1桁：赤く控えめに点滅
  document.getElementById('playerHpMax').textContent=playerHpMax;
  { const hs=document.getElementById('playerHpStock'); if(hs){ let n=0; try{ n=(hpStock>0?hpStock:0)+((zombieRevive||zombieAuto())?1:0)+(immortalReady?1:0)+(hasAcc('sp_phoenix')?Math.max(0,accCount('sp_phoenix')-(accStat.phx||0)):0); }catch(e){}
    hs.style.display=n>0?'':'none'; hs.textContent='💖×'+n; hs.style.color='#ff6b9a'; hs.title='あと'+n+'回、HPが0になっても生き返れる（体力ストック・不死鳥の羽・蘇りなど）'; } }
  // 最後の旗を埋めた（=これから攻撃が確定する）局面では、実際の攻撃計算と同じ「直前の一手の時点」の値を表示する
  const pend = atkPend();
  { let db=document.getElementById('disBadge'); const pb=document.getElementById('predBox');
    if(!db&&pb){ db=document.createElement('div'); db.id='disBadge'; db.style.cssText='grid-column:1/-1;font-size:11px;color:#e3c8ff;text-align:center;min-height:0;white-space:normal;'; pb.appendChild(db); }
    if(db){ const a=[]; if(disGuardOn()) a.push(`🛡コンボ−${dis.guardN}(あと${dis.guardUntil-enemyTurn})`); if(dis.halfNext) a.push('🛡次の攻撃3割減'); if(dis.halfColor&&enemyTurn<dis.halfUntil) a.push(`🎨${CNAME[dis.halfColor]}${dis.halfMul===0?'無効':'×½'}(あと${dis.halfUntil-enemyTurn})`); if(disDarkOn()) a.push(`🌑暗闇(あと${dis.darkUntil-turnCounter})`); if(nullOn()) a.push(`🚫軍師無効(あと${dis.nullUntil-turnCounter})`); if(poisonOn()) a.push(`🌧マイナスレイン:数字−1(あと${dis.poisonUntil-turnCounter})`); if(atkFx.rush) a.push('🐂突進:次の一斉攻撃 敵も自分も×2'); if(atkFx.oath) a.push('🌑闇の誓い:次の攻撃×'+SKP.oath); if(fireOn) a.push('🔥火炎放射:このwaveは赤の旗の攻撃力×'+SKP.fireMul); if(mountOn) a.push('⛰山のように:妨害でコンボが減らない'); if(bulletLeft>0&&CHARACTER&&CHARACTER.monSkill&&CHARACTER.monSkill.kind==='twohead') a.push('🐲次の'+bulletLeft+'回の行動はターンを使わない'); if(immortalReady) a.push('♾不死身:1回だけ生き返る'); if(provenOn()) a.push('🏆最強の証明:総攻撃力×2'); try{ accAtkParts(enemyTurn).forEach(p=>a.push(p[0]+':総攻撃力×'+(Math.round(p[1]*100)/100))); if(hasAcc('discard_glove')) a.push(`🧤手袋あと${Math.max(0,ACC_NEW.glove*accX()-gloveUsed)}回`); if(hasAcc('lantern')) a.push(lanternUsed?'🏮ランタン使用済み':'🏮ランタン待機中'); if(hasAcc('rod')) a.push('⚡避雷針:妨害は一番カードが少ない旗へ'); }catch(e){} db.textContent=a.join('  '); }
    try{ document.body.classList.toggle('rain-on', !!poisonOn()&&!gameEnded&&document.getElementById('titleScreen').style.display!=='flex'); }catch(e){} }
  try{ updateMultBar(); }catch(e){}
  const eA = pend ? enemyAtkAt(prevSnap.t) : currentEnemyAtk();
  const pA = pend ? liveAtk() + (poisonPenalty - prevSnap.pp) : liveAtk();
  document.getElementById('enemyAtkNum').textContent=eA;
  try{ const sw=document.getElementById('plAtkSw'); if(sw) sw.textContent=defendOn?'🛡':'⚔'; }catch(e){}
  const d=defendOn?Math.min(0,pA*2-eA):pA-eA, el=document.getElementById('diffLine');
  try{ const bw=document.querySelector('.board-wrap'); if(bw) bw.dataset.bg=d>0?'win':d<0?'lose':'even'; }catch(e){}   // 盤面の背景色で、いま勝っているかを一目でわかるように
  try{ const mb=document.getElementById('plMulBadge'); if(mb){ const ms=atkMultList(), all=ms.reduce((a,[,v])=>a*v,1); if(ms.length&&all!==1){ mb.style.display=''; mb.textContent='×'+(Math.round(all*100)/100); mb.style.color=all<1?'#ff9a8a':'#ffe08a'; mb.title=ms.map(([n,v])=>n+' ×'+(Math.round(v*100)/100)).join('／'); } else mb.style.display='none'; } }catch(e){}   // 今かかっている倍率（不死身の2倍など）を攻撃力の横に常に出す
  const tot=pA+eA, tug=document.getElementById('tugMe');
  if(tug) tug.style.width=(tot>0?Math.max(4,Math.min(96,pA/tot*100)):50)+'%';
  let txt;
  const bm=barrierMult(), mult=damageMult()*guardMul()*bm;
  try{ const st=document.getElementById('stage'); if(st&&!waveAdvancing){ const r=d>0?Math.min(1,d/Math.max(1,bossHp)):d<0?-Math.min(1,-d*mult/Math.max(1,playerHp)):0; st.style.setProperty('--cx',(50+r*33)+'%'); } }catch(e){}   // 真ん中＝互角／右端＝いま攻撃すれば敵のHPが0になる／左端＝自分のHPが0になる
  { // HPバーの攻撃予測（今攻撃が確定したらどうなるか）を点滅表示
    const pp=document.getElementById('phpPred'), bp=document.getElementById('bossPred');
    const wmax=WAVES[stageIndex].threshold;
    if(pp){ if(d<0 && !waveAdvancing){ const dm=Math.min(playerHp, -d*mult); pp.style.display='block'; pp.style.left=((playerHp-dm)/playerHpMax*100)+'%'; pp.style.width=(dm/playerHpMax*100)+'%'; } else pp.style.display='none'; }
    if(bp){ if(d>0 && !waveAdvancing){ const dm=Math.min(bossHp, d); bp.style.display='block'; bp.style.left=((bossHp-dm)/wmax*100)+'%'; bp.style.width=(dm/wmax*100)+'%'; } else bp.style.display='none'; }
  }
  if(d>0){
    const after=Math.max(0,Math.round(bossHp-d));
    el.className='diffline pos';
    txt=`▶ 敵に ${fmtCompact(d)} ダメージ<small>敵HP ${fmtCompact(bossHp)}→${fmtCompact(after)}</small>`;
  } else if(d<0){
    const after=Math.max(0,Math.round(playerHp+d*mult));
    el.className='diffline neg';
    txt=`◀ 自分に ${fmtCompact(-d*mult)} ダメージ${guardOn?' (防御で半減)':''}${bm<1?' (バリアで軽減)':''}<small>自HP ${fmtCompact(playerHp)}→${fmtCompact(after)}</small>`;
  } else {
    el.className='diffline zero'; txt='相殺（ダメージなし）';
  }
  { const sr=document.getElementById('scoreRange');
    if(sr){ let rg=null; try{ if(!pend) rg=predictAttackRange(pA); }catch(e){}
      const lo=rg?rg.min:Math.round(disDarkOn()?pA/2:pA), hi=rg?rg.max:Math.round(disDarkOn()?pA/2:pA);
      const sg=v=>{ const t=fmtCompact(Math.abs(v)); return v>0?`<span class="pm-pos">+${t}</span>`:v<0?`<span class="pm-neg">-${t}</span>`:`<span class="pm-zero">±0</span>`; };   // 敵の攻撃力との差（−＝自分がダメージ、＋＝敵にダメージ）
      const dl=defendOn?Math.min(0,lo*2-eA):lo-eA, dh=defendOn?Math.min(0,hi*2-eA):hi-eA;
      sr.innerHTML = `<span class="pm-sw">${defendOn?'🛡':'⚔'}</span>` + (lo===hi ? `${fmtCompact(hi)}` : `${fmtCompact(lo)}〜${fmtCompact(hi)}`) + `<span class="pm-diff">(${dl===dh?sg(dh):sg(dl)+'〜'+sg(dh)})</span>`
      + (()=>{ if(pend||!hasAcc('quick_boots')) return ''; const wt=waveTurns(), lim=wt<=ACC_PARAM.quickTurns?ACC_PARAM.quickTurns:wt<=ACC_PARAM.quickTurns2?ACC_PARAM.quickTurns2:0; if(!lim) return ''; const m=quickMult(wt,hasNoRoleFlag()); return `<span class="pm-diff" id="quickLimit" style="display:block;margin:0;font-size:11px;color:#ffd27a"> あと${lim-wt}ターンまでに完成で×${+m.toFixed(2)}</span>`; })(); } }
  if(!pend){ // 置きかけの旗が完成した場合の見込み（範囲）
    const rng=predictAttackRange(pA);
    if(rng){
      const aMin=rng.min, aMax=rng.max;
      const dMin=aMin-eA, dMax=aMax-eA;
      let t2;
      if(dMin>=0) t2=`敵に ${dMin}〜${dMax}`;
      else if(dMax<=0) t2=`自分に ${Math.round(-dMax*mult)}〜${Math.round(-dMin*mult)}`;
      else t2=`自分に ${Math.round(-dMin*mult)} 〜 敵に ${dMax}`;
    }
  }
  el.className='diffline'; el.innerHTML=poisonPer>0?`<small>☠-${poisonPer}/手</small>`:''; el.style.display=poisonPer>0?'':'none';   // 「自分に〇〇ダメージ」の表示はやめて、予測の横の＋−表記に統一
}
function updateSpecGauges(){   // 特殊技ボタンの下に、「次の+1まで」の貯まりゲージを出す（使った回数は戦いをまたいで貯まる）
  [['specBeg','beg'],['specPunch','punch'],['specGuard','guard'],['specCure','cure'],['specBullet','bullet'],['specBack','back'],['specMon','mon'],['specMon2','mon2'],['specMon3','mon3']].forEach(([id,k])=>{ const b=document.getElementById(id); if(!b) return;
    const mx=specEnabled(k)?specMax(k):0; if(!mx||mx>=99||(k==='mon'&&CHARACTER&&CHARACTER.monSkill&&['trick','top'].includes(CHARACTER.monSkill.kind))){ b.removeAttribute('data-gp'); b.title=''; return; }
    const cap=specCapFor(k);
    if(mx>=cap){ b.setAttribute('data-gp','max'); b.style.setProperty('--gp',1); b.title='回数が上限（'+cap+'回）に達している'; return; }
    const got=Math.min(mx,(specProg[k]||0)+(spec[k]||0)); b.setAttribute('data-gp','1'); b.style.setProperty('--gp',got/mx); b.title='貯まり '+got+'/'+mx+'（貯まりきると次の戦いから回数+1）'; });
}
function render(){
  try{ if(waveSnap&&!busy&&!pending&&!waveAdvancing&&!gameEnded&&turnCounter!==lastSnapTurn) turnSnapPush(); }catch(e){}   // 時戻し用に、1ターンごとの状態を控える
  try{ const tg=document.getElementById('topGold'); if(tg) tg.textContent=Math.max(0,Math.floor(gold||0)); }catch(e){}   // 戦闘中も所持金が見える
  refreshClosedFlags();
  if(slotStash&&!pending) slotBack();
  sanitizeHandAndDeck();
  document.getElementById('grandCount').textContent=grandDeck.length;
  document.getElementById('deckCount').textContent=activeDeck.length;
  renderUpcoming(); updateEvCountdown();
  ['Beg:beg','Punch:punch','Guard:guard','Cure:cure','Bullet:bullet','Back:back'].forEach(x=>{ const [id,k]=x.split(':'); const b=document.getElementById('spec'+id), n=document.getElementById('spec'+id+'N'); if(b&&n){ const en=specEnabled(k); b.style.display=en?'':'none'; n.textContent=specRemain(k); b.disabled=specRemain(k)<=0 && !(k==='guard'&&guardOn); b.classList.toggle('on',k==='guard'&&guardOn); } });
  { const mb=document.getElementById('specMon'); if(mb&&CHARACTER&&monDisp()==='毒キノコ'){ mb.style.display=''; document.getElementById('specMonI').textContent='🍄'; document.getElementById('specMonL').textContent='次のダメージ'; document.getElementById('specMonN').textContent=fmtCompact(mushDmg); mb.disabled=false; }
    else if(mb){ const on=specEnabled('mon'), ms=CHARACTER.monSkill; mb.style.display=on?'':'none'; if(on&&ms){ document.getElementById('specMonI').textContent=ms.icon||'✨'; const sw=ms.kind==='swallow'; document.getElementById('specMonL').textContent=(sw&&stomach.length)?'吐き出す':(sw?'飲み込む':(ms.kind==='bash'?'斧 '+fmtCompact(bashDmg)+' '+Math.round(bashRateNow*100)+'％ ×'+Math.round(bashMulNow()*100)/100:(ms.name||''))); { const ne=document.getElementById('specMonN'); ne.textContent=specNoLimit('mon')?'':specRemain('mon'); ne.style.display=specNoLimit('mon')?'none':''; } mb.disabled=specRemain('mon')<=0&&!(sw&&stomach.length);
      { const sc=MONSC[ms.kind]; if(sc){ const col=sc[0], n=wormCost(sc[1]()); document.getElementById('specMonL').innerHTML=`${ms.name||''} ${miniIcon(EMBLEM[col],CFILL[col])}×${n}`; } else if(ms.cost) document.getElementById('specMonL').innerHTML=`${ms.name||''} ${skCostHtml(ms)}`; } } } }
  { const un=c=>{ if(!c||c.kind!=='monster') return c; if(c.stackOrig) return c.stackOrig;   // 旗の上で重ねた装備は、旗から離れたら元のカードに戻す
      if(c.sub==='combined'&&!c.enemyCard){ const d=MONSTERS.find(m=>m.sub==='number'&&m.value===c.value); if(d) return {kind:'monster',...d,uid:c.uid}; }   // 古いセーブで残った合体カード：数字の装備に戻す
      return c; };
    const bad=c=>c&&c.kind==='monster'&&(c.stackOrig||(c.sub==='combined'&&!c.enemyCard));
    if([hand,activeDeck,grandDeck,graveyard,pendingRewardCards].some(a=>a.some(bad))){ hand=hand.map(un); activeDeck=activeDeck.map(un); grandDeck=grandDeck.map(un); graveyard=graveyard.map(un); pendingRewardCards=pendingRewardCards.map(un); } }
  { const isSw=c=>c&&(c.kind==='tactics'||c.kind==='tactic')&&REMOVED_TACTICS.includes(c.type); if([hand,activeDeck,grandDeck,graveyard,pendingRewardCards].some(a=>a.some(isSw))){ hand=hand.filter(c=>!isSw(c)); activeDeck=activeDeck.filter(c=>!isSw(c)); grandDeck=grandDeck.filter(c=>!isSw(c)); graveyard=graveyard.filter(c=>!isSw(c)); pendingRewardCards=pendingRewardCards.filter(c=>!isSw(c)); } }   // 廃止した軍師カード（交換・兵糧）は、古いセーブから取り除く
  if(accOwned.some(o=>o.id==='pocket')){ accOwned=accOwned.filter(o=>o.id!=='pocket'); accEq=accEq.filter(a=>accOwned.some(o=>o.aid===a)); }   // 廃止した「予備のポケット」は、古いセーブから取り除く
  if(pocket){ activeDeck.push(pocket); pocket=null; shuffle(activeDeck); }   // 廃止したポケットに入っていた古いセーブのカードは、山札へ戻す
  { const mb=document.getElementById('specMon2'), ms=CHARACTER&&CHARACTER.monSkillB;   // 合体の2つ目の特殊技ボタン
    if(mb){ const on=!!ms&&specEnabled('mon2'); mb.style.display=on?'':'none'; if(on){ document.getElementById('specMon2I').textContent=ms.icon||'✨'; const L=document.getElementById('specMon2L'); L.textContent=ms.kind==='bash'?'斧 '+fmtCompact(bashDmg)+' '+Math.round(bashRateNow*100)+'％':(ms.name||''); const sc=MONSC[ms.kind]; if(sc){ const col=sc[0], n=wormCost(sc[1]()); L.innerHTML=`${ms.name||''} ${miniIcon(EMBLEM[col],CFILL[col])}×${n}`; } else if(ms.cost) L.innerHTML=`${ms.name||''} ${skCostHtml(ms)}`; { const ne=document.getElementById('specMon2N'); ne.textContent=specNoLimit('mon2')?'':specRemain('mon2'); ne.style.display=specNoLimit('mon2')?'none':''; } mb.disabled=specRemain('mon2')<=0; } } }
  { const mb=document.getElementById('specMon3'), ms=CHARACTER&&CHARACTER.monSkillC;   // 合体の3つ目の特殊技ボタン
    if(mb){ const on=!!ms&&specEnabled('mon3'); mb.style.display=on?'':'none'; if(on){ document.getElementById('specMon3I').textContent=ms.icon||'✨'; const L=document.getElementById('specMon3L'); L.textContent=ms.kind==='bash'?'斧 '+fmtCompact(bashDmg)+' '+Math.round(bashRateNow*100)+'％':(ms.name||''); const sc=MONSC[ms.kind]; if(sc){ const col=sc[0], n=wormCost(sc[1]()); L.innerHTML=`${ms.name||''} ${miniIcon(EMBLEM[col],CFILL[col])}×${n}`; } else if(ms.cost) L.innerHTML=`${ms.name||''} ${skCostHtml(ms)}`; { const ne=document.getElementById('specMon3N'); ne.textContent=specNoLimit('mon3')?'':specRemain('mon3'); ne.style.display=specNoLimit('mon3')?'none':''; } mb.disabled=specRemain('mon3')<=0; } } }
  { const dmgTxt=ms=>{ if(!ms) return ''; if(ms.kind==='coin') return coinUsed>=MONSK.samuraiMax?'(使い切り)':`💥${fmtCompact(gold*MONSK.samuraiMul)} 残り${MONSK.samuraiMax-coinUsed}回`; if(ms.kind==='fire') return `💥${fmtCompact(Math.max(1,Math.floor(Math.max(0,bossHp)*MONSK.gargoyleHp)))}`; if(ms.kind==='spider') return playerHp>bossHp?'💥HP全部':'(HP不足)'; return ''; };   // ダメージを与える特殊技は、使う前にダメージが分かるようにする
    [['specMonL',CHARACTER&&CHARACTER.monSkill],['specMon2L',CHARACTER&&CHARACTER.monSkillB],['specMon3L',CHARACTER&&CHARACTER.monSkillC]].forEach(([id,ms])=>{ const el=document.getElementById(id), t=dmgTxt(ms); if(el&&t) el.insertAdjacentHTML('beforeend',` <small style="color:#ffd75e">${t}</small>`); });
    const pb=document.getElementById('specPunch'); if(pb){ const PS=CHARACTER&&(CHARACTER.monSkillP||CHARACTER.monSkill), D=(PS&&PS.kind==='punch'&&PS.dmg)||50; const sl=pb.querySelector('.sl'); if(sl) sl.innerHTML=`殴る <small style="color:#ffd75e">💥${D}</small>`; } }
  { const mb=document.getElementById('specMon'), ms=CHARACTER&&CHARACTER.monSkill; let chip=document.getElementById('stomachChip');   // 飲み込んだカードを見えるようにする
    if(mb&&ms&&ms.kind==='swallow'&&stomach.length&&specEnabled('mon')){ if(!chip){ chip=document.createElement('div'); chip.id='stomachChip'; chip.style.cssText='position:fixed;z-index:60;pointer-events:none;display:flex;flex-direction:column;align-items:center;gap:2px;font-size:10px;font-weight:700;color:#8ff0c4;text-shadow:0 1px 3px #000'; document.body.appendChild(chip); }
      chip.innerHTML='<span>飲み込み中</span>'; chip.appendChild(cardEl(stomach[0],true)); const r=mb.getBoundingClientRect(); chip.style.left=(r.left+r.width/2)+'px'; chip.style.transform='translateX(-50%)'; chip.style.bottom=(innerHeight-r.top+4)+'px'; }
    else if(chip) chip.remove(); }
  { const fb=document.getElementById('freeShuffleBtn'), inf=(CHARACTER.startShuffles===Infinity);
    document.getElementById('freeShuffleCount').textContent=inf?'∞':specRemain('shuffle');
    if(fb){ fb.style.display=specEnabled('shuffle')?'':'none'; fb.disabled=!inf && specRemain('shuffle')<=0; }
    const row=document.querySelector('.specrow'); if(row){ const nOn=['shuffle','punch','guard','cure','bullet','back'].filter(specEnabled).length+(CHARACTER&&CHARACTER.monSkill?1:0)+(CHARACTER&&CHARACTER.monSkillB?1:0)+(CHARACTER&&CHARACTER.monSkillC?1:0); row.style.display=''; row.querySelectorAll('.spec-ph').forEach((ph,i)=>{ ph.style.display=(i<1-nOn)?'block':'none'; }); } }
  if(graveyard.some(isEnemyCard)) graveyard=graveyard.filter(c=>!isEnemyCard(c));   // 敵の妨害カード（呪い・押し付けられた装備）は、墓地に行かず消える
  document.getElementById('graveCount').textContent=graveyard.length;
  document.getElementById('gravePileBtn').classList.toggle('pile-ready', picked!==null && !pending && !gameEnded);
  const guidanceDiscardable = pending && pending.type==='guidance' && pending.step===1;
  document.getElementById('deckPileBtn').classList.toggle('pile-choosable', guidanceDiscardable);
  document.getElementById('gravePileBtn').classList.toggle('pile-choosable', guidanceDiscardable);
  document.querySelector('.pilerow').classList.toggle('force-visible', guidanceDiscardable);
  const wave=WAVES[stageIndex];
  { const ws=document.getElementById('waveSpr'), key=monSprKey(WAVES[stageIndex]); if(ws.dataset.k!==key+stageIndex){ ws.dataset.k=key+stageIndex; ws.innerHTML=spriteSVG(key,50,'',true); ws.style.filter=''; }
  refreshStage(); }
  document.getElementById('waveTitle').innerHTML=`<span class="wt-badge">${wave.boss?'ラスボス戦':`第${battleNo}戦`}</span><span class="wt-name">${wave.name}${wave.immortal&&immortalKills>0?`（${immortalKills}度撃破）`:''}</span><span class="wt-meta">${wave.boss?'':`${wave.rank}位・`}${(()=>{ const tn=Math.max(0,turnCounter-(accStat.turn0||0)); return tn<=TURN_BONUS.turns?`<b style="color:var(--gold)">ターン${tn}/${TURN_BONUS.turns}★</b>`:`ターン${tn}`; })()}</span>`;
  const bossPct=Math.max(0,(displayedBossHp/wave.threshold)*100);
  document.getElementById('bossHpFill').style.width=bossPct+'%';
  document.getElementById('bossHpNum').textContent=Math.max(0,Math.round(displayedBossHp));
  document.getElementById('bossHpMax').textContent=wave.threshold;
  document.getElementById('totalStat').textContent=rk(totalScore);
  if(totalScore>bestTotal){ bestTotal=totalScore; saveHighScore(CHARACTER.id, bestTotal); }
  document.getElementById('bestTotalStat').textContent=rk(bestTotal);
  animateScore();
  updateTelops();
  renderBattle();

  let targets=[];
  if(pending&&pending.type==='guidance') targets=guidanceTargets(pending.step);
  else if(pending&&pending.type==='skillplace') targets=targetsFor(pending.card);
  else if(pending&&pending.type==='pfpick') targets=pfCands();
  else if(pending&&pending.type==='blindpick') targets=evCands('blind').map(c=>c.i);
  else if(pending&&pending.type==='sealpick') targets=(pending.wipe?wipeCands():pending.bomb?bombCands():pending.minus?minusCands():sealCands()).map(c=>c.i);
  else if(pending&&(pending.type==='holy'||pending.type==='melt')) targets=holyFlagCands().map(c=>c.i);
  else if(picked!==null && !pending) targets=targetsFor(hand[picked]);
  const highlighting=targets.length>0;

  const board=document.getElementById('board'); board.innerHTML='';
  const liveGroups={};
  flags.forEach(f=>{
    if(f.closed && f.symbolColor && f.baseCombo){
      (liveGroups[f.symbolColor]=liveGroups[f.symbolColor]||[]).push(f);
    }
  });
  const smap=CHARACTER.combo?superMults():{}, hmap=CHARACTER.combo?hostMults():{};
  try{ carryBadgeUpdate(); }catch(e){}
  const toTrigger=[];
  const autoFc=autoForecast();
  flags.forEach((f,i)=>{
    const d=document.createElement('div');
    const locked=isLocked(f);
    const captureClass=f.closed ? ' player-captured' : '';
    d.className='flag'+(f.closed?' closed':'')+(locked?' locked-turns':'')+captureClass;
    d.dataset.index=i;
    if(f.closed && f.baseCombo) d.classList.add('role-done');
    if(!f.closed){
      const rc=f.cards.filter(c=>c&&c.kind==='troop');
      if(rc.length===2){
        const [a,b]=rc;
        if(colorsMatch(a,b)||a.value===b.value||Math.abs(a.value-b.value)===1) d.classList.add('link-2');
      }
    }
    if(CHARACTER.combo && f.closed && f.baseCombo && f.symbolColor && liveGroups[f.symbolColor] && smap[i]){
      d.classList.add('combo-live');
      try{ const hx=CFILL[f.symbolColor]||'#f2a0cc', n=[1,3,5].map(k=>parseInt(hx.slice(k,k+2),16)), mx=(a,t)=>`rgb(${n.map((v,q)=>Math.round(v*t+a*(1-t))).join(',')})`; d.style.setProperty('--sc',hx); d.style.setProperty('--sc-bg1',`rgba(${n.map(v=>Math.round(v*.62)).join(',')},.95)`); d.style.setProperty('--sc-bg2',`rgba(${n.map(v=>Math.round(v*.4)).join(',')},.95)`); d.style.setProperty('--sc-glow',`rgba(${n.join(',')},.65)`); }catch(e){}
    }
    if(highlighting) d.classList.add(targets.includes(i)?'drop-ok':'drop-no');
    const jc=justClosed.find(j=>j.fi===i);
    if(jc && !jc.played){
      jc.played=true;
      d.classList.add('just-closed');
      d.style.setProperty('--pulse-color', tierColorByTier(resultTier(jc.result)));
      toTrigger.push({el:d, jc, cards:f.cards});
    }
    let badge='';
    const mon=flagMonster(f);
    let bigResult=null;
    const guidOpen=!!(pending&&pending.type==='guidance'&&((pending.step==='choose'||pending.step===1)&&pending.from===i||pending.step===2&&pending.dest===i)&&f.closed);   // 誘導で封鎖済みの旗のカードを選ぶ間は中身を見せる
    if(f.result && !guidOpen){
      {
        const markIcon = (f.symbolColor && f.result.mult>1) ? miniIcon(EMBLEM[f.symbolColor], CFILL[f.symbolColor]) : '';
        const inCombo = CHARACTER.combo && f.baseCombo && !!smap[i];
        const comboCount = inCombo ? liveGroups[f.symbolColor].length : 0;
        const sm = inCombo ? smap[i] : 1;
        const hv = (!inCombo && hmap[i]) ? hmap[i] : 0;
        const displayVal = Math.round(inCombo ? f.result.base*sm : (hv ? f.result.base*hv : f.result.base));   // 小数は切る
        const dvLen=String(displayVal).length, dvFs=dvLen<=4?32:dvLen===5?27:dvLen===6?23:dvLen===7?20:17;
        const comboTag = inCombo ? `<span class="frb-combo-tag">SUPER ×${Math.round(sm*100)/100}</span>` : (hv ? `<span class="frb-combo-tag">×${Math.round(hv*100)/100}</span>` : ((CHARACTER.combo && f.baseCombo && f.symbolColor) ? `<span class="frb-combo-tag">SUPER ×1</span>` : ''));   // 役が一個だけ揃った時も、コンボ×1として表示する（倍率は変わらない）
        let ordB=''; try{ const rs=renStates(), oi=rs.order.indexOf(f); if(oi>=0) ordB=`<div class="ord-badge ${rs.st.get(f)}">${oi+1}</div>`; }catch(e){}   // 完成した順番（連撃は、この番号の順につながる）
        const renNx='';
        const renCorner=f.ren?`<div class="frb-ren-corner"><span class="frb-ren">🔥連撃×${f.renMul||renMulAt(1)}</span></div>`:'';   // 連撃の字は、旗の四隅（旗の位置に合わせて）
        bigResult=ordB+renCorner+`<div class="flag-result-big${(inCombo||hv)?' combo-boosted':''}">
          <div class="frb-total" style="font-size:${dvFs}px">${markIcon}${displayVal}${comboTag}</div>
          <div class="frb-name">${f.result.isMonster?f.result.name:markNums(f.cards)}</div>
          <div class="frb-grade">×${f.result.mult}${f.trick?` <span class="frb-trick">✨妙手×${TRICK_MUL}</span>`:''}${renNx?' <span class="frb-ren dim">次:'+renNx+'</span>':''}</div>
        </div>`;
      }
    }
    else if(locked) badge=`<div class="badge lockbadge">${f.lockedUntil>100000?'敵に封鎖された':'封鎖中 残り'+(f.lockedUntil-turnCounter)}</div>`;
    else if(mon) badge=`<div class="badge monbadge">⚔ ${monsterName(mon)}</div>`;
    if(f.frz&&f.closed) badge+=`<div class="badge lockbadge" style="background:#9fd8ff;color:#06304f;top:${badge?24:2}px">🧊凍結${f.frz>=2?'（次のwaveも残る）':'（このwaveまで）'}</div>`;
    const eqB=f.eqBonus||0, eqP=mon?monsterBonusFor(mon):0;
    const eqTag=(eqB||mon)?`<div class="eqtag ${(eqB+eqP)<0?'neg':'pos'}">装備 ${eqB>0?'+':''}${eqB}${mon?` ／ 待ち ${eqP>0?'+':''}${eqP}`:''}</div>`:'';
    if(bigResult){
      d.innerHTML=bigResult+eqTag;
    } else {
      d.innerHTML=badge+(haunt[i]>0?`<div class="badge ghostbadge">🕳ワームホール</div>`:'')+(f.bomb?`<div class="badge lockbadge${f.bomb<=2?' hot':''}"${badge?' style="top:24px"':''}>💣あと${f.bomb}ターン</div>`:'')+eqTag;
      const st=document.createElement('div'); st.className='stack';
      const choosingHere = pending && pending.type==='guidance' && pending.step==='choose' && pending.from===i;
      if(choosingHere) st.classList.add('spread-choose');
      const swapList=(pending&&pending.type==='guidance'&&pending.step===2&&pending.dest===i)?guidSwapList(i):null;
      for(let s=0;s<3;s++){
        if(choosingHere && !f.cards[s]) continue;
        const sl=document.createElement('div'); sl.className='slot'+(!f.closed&&s===f.cards.length?' next':'');
        if(f.cards[s]){
          { const ce=cardEl(f.cards[s],true); if(!f.closed && d.classList.contains('link-2') && f.cards[s].kind==='troop') ce.classList.add('card-linked'); sl.appendChild(ce); }
          const alreadyChosen = pending && pending.type==='guidance' && pending.step===1 && pending.from===i && pending.cardIdx===s;
          if(swapList){ if(swapList.includes(s)){ sl.classList.add('choosable'); const jj=s; sl.onclick=()=>guidSwap(i,jj); } else sl.style.opacity='.45'; }
          if(choosingHere || alreadyChosen){
            sl.classList.add('choosable');
            attachGuidanceCardDrag(sl, s, i);
          }
        }
        st.appendChild(sl);
      }
      d.appendChild(st);
      if(!f.closed){
        const sum=f.cards.reduce((a,c)=>a+((c&&(c.kind==='troop'||c.kind==='wild'))?ptv(c):0),0)+(f.cards.some(c=>c&&(c.kind==='troop'||c.kind==='wild'))?(f.eqBonus||0):0);
        if(sum>0){ const sm=document.createElement('div'); sm.className='flag-sum'; sm.textContent=sum; d.appendChild(sm); }
      }
    }
    if(!bigResult && !f.closed){
      try{ const gr=flagGainRange(f);
        if(gr){ const pd=document.createElement('div'); pd.className='flag-pred';
          pd.innerHTML = gr.min===gr.max?`${gr.max}`:`${gr.min}〜${gr.max}`;
          d.appendChild(pd); }
      }catch(e){}
    }
    if(haunt[i]>0&&!f.closed){ const hm=document.createElement('div'); hm.className='hole-panel'; hm.innerHTML='<i></i><span>置いたカードごと墓地へ</span>'; d.appendChild(hm); }
    if(arrowOn(f)){ const am=document.createElement('div'); am.className='arrow-panel'; am.style.setProperty('--ax',(f.arrow.dx*5)+'px'); am.style.setProperty('--ay',(f.arrow.dy*5)+'px'); am.innerHTML=`<svg viewBox="0 0 24 24" style="transform:rotate(${f.arrow.deg}deg)"><path d="M12 2 L21 12 H15.5 V22 H8.5 V12 H3 Z" fill="#ffd75e" stroke="#5a3206" stroke-width="1.4" stroke-linejoin="round"/></svg><span class="ap-cards">${f.cards.filter(c=>c&&!isEnemyCard(c)).map(c=>`<i>${upcomingChipLabel(c)}</i>`).join('')}</span>`; d.appendChild(am); }   // 下にあるカードの色と数字を小さく表示（行き先の旗は出さない）
    if(eaterOn(f)){ const em=document.createElement('div'); em.style.cssText='position:absolute;left:50%;top:-2px;transform:translateX(-50%);z-index:13;pointer-events:none;padding:2px 8px;border-radius:10px;background:rgba(120,20,40,.92);border:1px solid #ff8a9a;color:#fff;font-size:11px;font-weight:800;white-space:nowrap'; em.textContent=`👹 デスイーター あと${f.eater-enemyTurn}ターン`; d.appendChild(em); }
    if(blindOn(f)&&!f.closed){ const sm=document.createElement('div'); sm.className='smoke'; sm.innerHTML=`<span>🌫 あと${f.blindUntil-enemyTurn}ターン</span>`; d.appendChild(sm); }
    d.onclick=()=>tapFlag(i);
    if(autoFc[i]&&autoFc[i].length&&!f.closed){ const w=document.createElement('div'); w.className='auto-fc'; w.innerHTML=autoFc[i].slice(0,2).map(x=>x.type==='autonum'||!x.type?`<span class="afc${x.k<=1?' near':''}">🔢あと${x.k} <i style="color:${CFILL[x.col]}">${miniIcon(EMBLEM[x.col],CFILL[x.col])}${x.v}</i></span>`:`<span class="afc${x.k<=1?' near':''}">${EVFC_LABEL[x.type].icon}あと${x.k} ${EVFC_LABEL[x.type].txt({v:x.v,col:x.col})}</span>`).join(''); d.appendChild(w); }   // 予定：旗の右上に「あとNターンで何が置かれるか」
    board.appendChild(d);
  });
  if(toTrigger.length){
    requestAnimationFrame(()=>{ toTrigger.forEach(({el,jc,cards})=>{ showCloseBanner(el,jc,cards); particles(el,resultTier(jc.result)); }); });
  }
  if(justClosed.length) setTimeout(()=>{ justClosed=justClosed.filter(j=>!j.played); },1200);
  queueComboLines();

  document.getElementById('handCount').textContent=`${hand.length} / ${currentHandMax()}`;
  syncHandDom();
}

{ const _r0=render; render=function(){ wildSync(); const v=_r0.apply(this,arguments); try{ updateSpecGauges(); }catch(e){} return v; }; }
function syncHandDom(){
  const wrap=document.getElementById('hand');
  const keep=new Set(hand.map(c=>c.uid));
  [...wrap.children].forEach(el=>{ if(!keep.has(el.dataset.uid)) el.remove(); });
  hand.forEach((c,i)=>{
    let el=wrap.querySelector(`[data-uid="${c.uid}"]`);
    if(!el){ el=document.createElement('div'); wrap.appendChild(el); attachDrag(el); }
    paintCard(el, c, false);
    el.classList.toggle('picked', picked===i||(pending&&(pending.type==='discard'||pending.type==='replace_select'||pending.type==='fusion')&&pending.chosen.includes(i)));
    el.classList.toggle('dim', false);
  });
}
function layoutHand(instant, newUid, fromRect){
  const wrap=document.getElementById('hand'); const n=hand.length;
  const vw=Math.min(window.innerWidth, 460)-36, cw=80;
  const scale = n<=6 ? 1 : Math.max(0.66, 6/n);
  const kMax=(n-1)/2, rad=kMax*4*Math.PI/180;   // 端のカードは傾くので、傾いた分の幅も画面に収める
  const effCw=cw*scale*(Math.cos(rad)+Math.sin(rad));
  const spread=n>1?Math.max(0,Math.min(60*scale,(vw-effCw)/(n-1))):0;
  let newEl=null;
  hand.forEach((c,i)=>{
    const el=wrap.querySelector(`[data-uid="${c.uid}"]`); if(!el) return;
    const k=i-(n-1)/2, x=k*spread, rot=k*4, y=Math.abs(k)*Math.abs(k)*2.2 + (picked===i?-16:0);
    const t=`translate(${x}px,${y}px) rotate(${rot}deg) scale(${scale})`;
    if(c.uid===newUid&&fromRect){
      const hr=wrap.getBoundingClientRect();
      el.style.transition='none';
      el.style.transform=`translate(${fromRect.left+fromRect.width/2-hr.left}px,${fromRect.top-hr.top}px) scale(${scale*0.6})`;
      el.style.opacity='0';
      newEl=el; requestAnimationFrame(()=>requestAnimationFrame(()=>{ el.style.transition=''; el.style.transform=t; el.style.opacity=''; }));
    } else if(instant){ el.style.transition='none'; el.style.transform=t; requestAnimationFrame(()=>el.style.transition=''); }
    else { el.style.transform=t; }
    el.style.zIndex=10+i;
  });
  return newEl;
}

function rectOfUid(u){ const el=document.querySelector(`[data-uid="${u}"]`); return el?el.getBoundingClientRect():null; }
function flyToUid(u, fromRect, done){
  const dest=document.querySelector(`.board [data-uid="${u}"]`);
  if(!dest||!fromRect){ done&&done(); return; }
  const to=dest.getBoundingClientRect();
  const c=dest.cloneNode(true); c.classList.add('flycard'); c.classList.remove('mini'); c.removeAttribute('data-uid');
  Object.assign(c.style,{left:fromRect.left+'px',top:fromRect.top+'px',width:fromRect.width+'px',height:fromRect.height+'px',transition:'none'});
  document.body.appendChild(c); dest.style.opacity='0';
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ c.style.transition=''; c.style.left=to.left+'px'; c.style.top=to.top+'px'; c.style.width=to.width+'px'; c.style.height=to.height+'px'; }));
  setTimeout(()=>{ c.remove(); dest.style.opacity=''; done&&done(); },360);
}
function particles(flagDiv, tier){
  tier=tier||'host';
  const color=tierColorByTier(tier);
  const count = {wedge:18,phalanx:14,battalion:10,skirmish:8,host:5,monster:16}[tier]||5;
  const spread = (tier==='wedge'||tier==='monster')?46:26;
  for(let i=0;i<count;i++){ const p=document.createElement('div'); p.className='particle';
    p.style.background=color; p.style.boxShadow='0 0 6px '+color;
    const a=Math.random()*Math.PI*2, d=24+Math.random()*spread;
    p.style.setProperty('--pt',`translate(${Math.cos(a)*d}px,${Math.sin(a)*d}px)`);
    p.style.left=(44+Math.random()*12)+'%'; p.style.top=(48+Math.random()*12)+'%';
    flagDiv.appendChild(p); setTimeout(()=>p.remove(),700); }
  if(tier==='wedge') screenFlash();
}
function screenFlash(){
  const f=document.createElement('div'); f.className='screenflash';
  document.body.appendChild(f);
  requestAnimationFrame(()=>{ f.style.transition='opacity .18s ease-out'; f.style.opacity='1';
    setTimeout(()=>{ f.style.transition='opacity .5s ease-in'; f.style.opacity='0'; },160);
  });
  setTimeout(()=>f.remove(),700);
}
function showCloseBanner(flagEl, jc, cards){
  const r=jc.result;
  const rect=flagEl.getBoundingClientRect();
  const banner=document.createElement('div');
  banner.className='closefx tier-'+resultTier(r);
  const calc = r.isMonster ? `換装ボーナス` : `${r.sum} × ${r.mult}`;
  banner.innerHTML=`<div class="cf-name">${(!r.isMonster&&cards&&cards.length)?markNums(cards):r.name}</div><div class="cf-calc">${calc}</div><div class="cf-score">+${r.base}</div>`;
  Object.assign(banner.style,{
    left:(rect.left+rect.width/2)+'px', top:(rect.top+rect.height/2)+'px',
    transform:'translate(-50%,-50%) scale(.55)', opacity:'0'
  });
  document.body.appendChild(banner);
  requestAnimationFrame(()=>{
    banner.style.transition='transform .3s cubic-bezier(.2,.8,.2,1), opacity .22s';
    banner.style.transform='translate(-50%,-50%) scale(1)';
    banner.style.opacity='1';
  });
  setTimeout(()=>{
    banner.style.transition='transform .5s ease-in, opacity .5s ease-in, top .5s ease-in';
    banner.style.top=(rect.top+rect.height/2-40)+'px';
    banner.style.transform='translate(-50%,-50%) scale(.92)';
    banner.style.opacity='0';
  }, 950);
  setTimeout(()=>banner.remove(), 1500);

  const scoreEl=document.querySelector('.power-main');
  if(scoreEl){
    const sRect=scoreEl.getBoundingClientRect();
    const fly=document.createElement('div');
    fly.className='scorefly'; fly.textContent='+'+jc.result.base;
    Object.assign(fly.style,{ left:(rect.left+rect.width/2)+'px', top:rect.top+'px', transform:'translate(-50%,-50%)', opacity:'0' });
    document.body.appendChild(fly);
    setTimeout(()=>{
      fly.style.transition='left .45s cubic-bezier(.3,.6,.3,1), top .45s cubic-bezier(.3,.6,.3,1), opacity .45s, transform .45s';
      fly.style.opacity='1';
      requestAnimationFrame(()=>{
        fly.style.left=(sRect.left+sRect.width/2)+'px';
        fly.style.top=(sRect.top+sRect.height/2)+'px';
        fly.style.transform='translate(-50%,-50%) scale(.4)';
        fly.style.opacity='0';
      });
    }, 120);
    setTimeout(()=>fly.remove(),650);
  }
}
function animateScore(){
  try{ const sw=document.getElementById('plAtkSw'); if(sw) sw.textContent=defendOn?'🛡':'⚔'; }catch(e){}
  const el=document.getElementById('scoreNum'); const liveNow=liveAtk(); if(displayedScore===liveNow){ el.textContent=Math.round(liveNow); return; }   // ×1.3などの倍率で端数が出ても、表示は整数
  const from=displayedScore,to=liveNow,t0=performance.now(); el.classList.add('bump');
  (function step(t){ const p=Math.min(1,(t-t0)/500), e=1-Math.pow(1-p,3); el.textContent=Math.round(from+(to-from)*e);
    if(p<1) requestAnimationFrame(step); else { displayedScore=to; el.classList.remove('bump'); } })(t0);
}
function hint(msg,warn){
  const el=document.getElementById('hint');
  el.classList.toggle('warn',!!warn);
  el.textContent=msg||'';
  if(msg){ try{ const row=document.getElementById('waveTitle').parentElement, r=row.getBoundingClientRect(); if(r.height>0) el.style.top=(r.top+r.height/2)+'px'; }catch(e){} }   // 戦闘情報の行（第〇戦・敵の名前）の上に重ねる。盤面や手札は隠さない
  if(msg){ setTimeout(()=>{ if(el.textContent===msg){ el.textContent=(pending&&pendHintTxt)?pendHintTxt:''; el.classList.remove('warn'); } }, warn?1700:2200); }
}

/* ---- always-on NOW telop ---- */
const HOW_TIPS = {
  beginner: '敵の攻撃力は毎ターン増える。役を揃えて戦力で上回り、全旗そろえて攻撃！',
  equip: '数の装備をシートに置くと、それ以上の数のカードを置かなければいけない。色の装備は、カードが置いてある旗に使うと、そのカードのマークが装備の色にすべて変わる。同じ色の敵のカラフルフィールドは、この装備で消せる。',
  combo: '役を揃えて、3枚目のマークも他の旗と揃えるとさらに2倍',
  tactics: '軍師カードには様々な効果があるぞ'
};
let currentHowTip = HOW_TIPS.beginner;
function pickHowTip(){
  if(!CHARACTER.equipment && !CHARACTER.combo && !CHARACTER.tactics){
    currentHowTip = HOW_TIPS.beginner;
    return;
  }
  if(CHARACTER.tactics){
    if(totalWaves===0){ currentHowTip = HOW_TIPS.tactics; return; }
    const pool=[HOW_TIPS.equip, HOW_TIPS.combo, HOW_TIPS.tactics];
    currentHowTip = pool[Math.floor(Math.random()*pool.length)];
    return;
  }
  const pool=[HOW_TIPS.equip, HOW_TIPS.combo];
  currentHowTip = pool[Math.floor(Math.random()*pool.length)];
}
function nowText(){
  if(gameEnded) return '戦役は終結。結果を確認しよう。';
  if(pending&&pending.type==='discard') return `手札から捨てる2枚をタップしよう（${pending.chosen.length}/2）。選び終えたら確定。`;
  if(pending&&pending.type==='melt') return '呪いを溶かしたい旗をタップしよう。';
  if(pending&&pending.type==='guidance') return pending.step===0 ? 'カードを移したい旗をタップしよう。' : pending.step==='choose' ? '移したいカードをタップしよう。' : pending.step===2 ? '入れ替えたいカードを、旗の中からタップしよう。' : '移す先の旗をタップしよう。';
  if(pending&&pending.type==='eat') return '食べるカードをタップしよう。';
  if(pending&&pending.type==='swallow') return '飲み込むカードをタップしよう。';
  if(pending&&pending.type==='spitdiscard') return '手札から捨てるカードを1枚タップしよう。';
  if(pending&&pending.type==='addcard') return '手札から捨てるカードを1枚タップしよう（'+pending.nm+'が加わる）。';
  if(pending&&pending.type==='holy') return '取り除く呪いを、手札のカードか旗からタップしよう。';
  if(pending&&pending.type==='duplicate') return '複製したいカードをタップしよう。';
  if(pending&&pending.type==='split') return '分裂させる部隊カードをタップしよう。';
  if(pending&&pending.type==='redye') return '色を変える数字カードをタップしよう。';
  if(pending&&pending.type==='skillplace') return '置く旗をタップしよう。';
  if(pending&&pending.type==='blindpick') return '煙で覆う旗をタップしよう。';
  if(pending&&pending.type==='pfpick') return 'パニックフィールドを置く旗をタップしよう。';
  if(pending&&pending.type==='sealpick') return pending.wipe?'カードを消す旗をタップしよう。':pending.bomb?'ボムを置く旗をタップしよう。':pending.minus?'マイナスにする旗をタップしよう。':'封鎖する旗をタップしよう。';
  if(pending&&pending.type==='fusion') return `融合する部隊カードを2枚タップしよう（${pending.chosen.length}/2）。`;
  if(tutorialOn()) return tutText();
  if(picked!==null) return '緑に光っている旗へカードをドラッグ（またはタップ）して置こう。墓地へドラッグすると1枚捨てて1枚引ける（1ターン消費）。';
  return currentHowTip;
}
let tutStep=0, tutT=0;   // ミジンコの案内の段階：0 置く／1 役の説明（シートが1つ完成したあと）／2 スーパーコンボ（役が揃ったあと）／3 墓地へ捨てる／4 敵の攻撃レーン／5 カード予測レーン（1・2・4・5は3ターンずつ。5のあとは0に戻ってくり返す）
const TUT_STEP_TURNS=3;
function tutStepNow(){
  const combos=flags.filter(f=>f.closed&&f.baseCombo).length, closed=flags.filter(f=>f.closed).length;
  if(turnCounter<tutT) tutT=turnCounter;
  const dt=turnCounter-tutT;
  if(tutStep<4&&tutDiscarded){ tutStep=4; tutT=turnCounter; }   // 捨てて交換できたら、敵の攻撃レーンへ
  else if(tutStep===0&&closed>=1){ tutStep=1; tutT=turnCounter; }
  else if(tutStep===1&&dt>=TUT_STEP_TURNS&&combos>=1){ tutStep=2; tutT=turnCounter; }
  else if(tutStep===2&&dt>=TUT_STEP_TURNS){ tutStep=3; tutT=turnCounter; }
  else if(tutStep===3&&combos>=2){ tutStep=4; tutT=turnCounter; }
  else if(tutStep===4&&dt>=TUT_STEP_TURNS){ tutStep=5; tutT=turnCounter; }
  else if(tutStep===5&&dt>=TUT_STEP_TURNS){ tutStep=0; tutDiscarded=false; tutT=turnCounter; }   // 最後まで行ったら、最初に戻ってくり返す
  return tutStep;
}
function tutText(){
  const st=tutStepNow();
  if(st===1) return '同じ色か数、または連番にして置くと更に攻撃力アップ！';
  if(st===2) return 'シート同士で同じマークを揃えたら\n攻撃力が倍になるぞ！';
  if(st===3) return '墓地に手札のカードを捨てて交換出来るぞ';
  if(st===4) return 'ターン毎に敵の攻撃力は上がっていくぞ！\n時々2倍になるから注意が必要だ！';
  if(st===5) return '次くるカードが解るぞ！\n次の手を考える時の参考にしよう！';
  return `手札のカードをドラッグして${String(flags.length).replace(/[0-9]/g,d=>String.fromCharCode(d.charCodeAt(0)+65248))}枚のシートになんでも良いから３枚づつカードを置こう。`;
}
const tutorialOn=()=>!!CHARACTER&&(isWeakBody()||introOn);   // ミジンコで始めた最初の戦い（ミジンコ〜リーダー〜キング）
let pendHintTxt='';
function tutFlagArrows(on){   // シート同士を、時計回りの矢印でつなぐ（同じマークを揃える説明）
  let sv=document.getElementById('tutFlagArrows');
  if(!on){ if(sv) sv.style.display='none'; return; }
  const els=[...document.querySelectorAll('.flag')].filter(e=>e.offsetParent!==null); if(els.length<2){ if(sv) sv.style.display='none'; return; }
  if(!sv){ sv=document.createElementNS('http://www.w3.org/2000/svg','svg'); sv.id='tutFlagArrows'; sv.setAttribute('style','position:fixed;left:0;top:0;width:100vw;height:100vh;z-index:39;pointer-events:none'); document.body.appendChild(sv); }
  sv.style.display='';
  const pts=els.map(e=>{ const r=e.getBoundingClientRect(); return {x:r.left+r.width/2,y:r.top+r.height/2,w:r.width,h:r.height}; });
  const cx=pts.reduce((a,p)=>a+p.x,0)/pts.length, cy=pts.reduce((a,p)=>a+p.y,0)/pts.length;
  pts.sort((a,b)=>Math.atan2(a.y-cy,a.x-cx)-Math.atan2(b.y-cy,b.x-cx));   // 画面では角度が増える向き＝時計回り
  let h='<defs><marker id="tfaH" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="3.2" markerHeight="3.2" orient="auto"><path d="M0,0 L10,5 L0,10 z" fill="#ffd75e"/></marker></defs>';
  pts.forEach((a,i)=>{ const b=pts[(i+1)%pts.length]; const dx=b.x-a.x, dy=b.y-a.y, d=Math.hypot(dx,dy)||1, ux=dx/d, uy=dy/d;
    const mx=(a.x+b.x)/2, my=(a.y+b.y)/2, hl=Math.min(26,d/2-4);   // シート同士のすき間は狭いので、中点を中心に、シートにかぶる長さの矢印にする
    h+=`<line x1="${mx-ux*hl}" y1="${my-uy*hl}" x2="${mx+ux*hl}" y2="${my+uy*hl}" stroke="#ffd75e" stroke-width="4" stroke-linecap="round" stroke-dasharray="9 7" marker-end="url(#tfaH)" opacity=".5" style="filter:drop-shadow(0 0 4px rgba(0,0,0,.8))"><animate attributeName="stroke-dashoffset" from="40" to="0" dur="1s" repeatCount="indefinite"/></line>`; });
  sv.innerHTML=h;
}
function updateTelops(){
  document.getElementById('telopNow').textContent=nowText();
  { let ar=document.getElementById('tutArrow'); const on=tutorialOn()&&!gameEnded&&!pending&&(tutStep<=1||tutStep===3);   // ミジンコの間だけ、手札からシートへ向かう矢印をずっと出す
    if(on&&!ar){ ar=document.createElement('div'); ar.id='tutArrow'; ar.innerHTML='<i>▲</i><i>▲</i><i>▲</i>'; document.body.appendChild(ar); }
    if(ar){ ar.style.display=on?'flex':'none'; if(on){ const hb=document.querySelector('.handbar'), r=hb?hb.getBoundingClientRect():null, g=document.getElementById('gravePileBtn');
      if(r&&g&&tutStep===3){   // 墓地の段階：手札から墓地まで届く長い矢印にする
        const gr=g.getBoundingClientRect(), sx=innerWidth/2, sy=r.top+30, tx=gr.left+gr.width/2, ty=gr.top+gr.height/2, dist=Math.hypot(tx-sx,ty-sy), L=Math.max(60,dist-34), deg=Math.atan2(tx-sx,-(ty-sy))*180/Math.PI, n=Math.max(3,Math.round(L/34));
        if(ar.dataset.n!==String(n)){ ar.innerHTML=Array.from({length:n},(_,i)=>`<i style="animation-delay:${((n-1-i)*0.12).toFixed(2)}s">▲</i>`).join(''); ar.dataset.n=String(n); }
        ar.style.cssText=`left:${sx-20}px;right:auto;width:40px;top:${sy-L}px;height:${L}px;justify-content:space-between;transform-origin:50% 100%;transform:rotate(${deg}deg);display:flex`; ar.dataset.deg=Math.round(deg);
      } else {
        if(ar.dataset.n!=='3'){ ar.innerHTML='<i>▲</i><i>▲</i><i>▲</i>'; ar.dataset.n='3'; }
        ar.style.cssText=`display:flex;top:${r?Math.max(0,r.top-22):0}px`; ar.dataset.deg=0;
      } } } }
  { const uw=document.querySelector('.upcoming-wrap'); if(uw) uw.classList.toggle('tut-glow',tutorialOn()&&tutStep===4&&!gameEnded); }
  { const nb=document.querySelector('.nextbar'); if(nb) nb.classList.toggle('tut-glow',tutorialOn()&&tutStep===5&&!gameEnded); }   // 3ターンたったら、カード予測のレーンを光らせる   // 墓地へ捨てられたら、敵の攻撃レーンを光らせる
  tutFlagArrows(tutorialOn()&&tutStep===2&&!gameEnded);   // 同じマークの説明：シート同士を時計回りの矢印でつなぐ
  { const tp=document.querySelector('.telops'); if(tp) tp.style.display=(tutorialOn()&&!gameEnded)?'flex':'none'; }   // ミジンコの間だけ、HOWの案内を常時出す
  { // カードを選ぶ操作の間は、案内を消さずに出し続ける
    const he=document.getElementById('hint');
    if(pending && ['discard','replace_select','guidance','duplicate','fusion','split','redye','sealpick','holy'].includes(pending.type)){ pendHintTxt=nowText(); he.classList.remove('warn'); he.textContent=pendHintTxt; }
    else if(pendHintTxt){ if(he.textContent===pendHintTxt) he.textContent=''; pendHintTxt=''; }
  }
  document.getElementById('cancelPendingBtn').style.display = (pending && ((pending.type!=='discard' && pending.type!=='rehire' && pending.type!=='spitdiscard') || pending.scout)) ? '' : 'none';
  document.getElementById('confirmPendingBtn').style.display = (pending && (pending.type==='replace_select' || (pending.type==='discard' && pending.chosen.length===2))) ? '' : 'none';
}

/* ---- card info overlay ---- */
function curseInfo(c){
  if(c.type==='curse_bomb') return `旗に置くと時限ボム。<b style="color:var(--danger)">${DIS_PARAM.bombFuse}ターン以内</b>に役を揃えないと、スーパーコンボが−${DIS_PARAM.bombPenalty}。`;
  if(c.type==='curse_null') return `<b style="color:var(--danger)">${DIS_PARAM.nullTurns}ターン</b>の間、軍師カードと敵の呪いの効果が無効になる。普通には捨てられない。`;
  if(c.type==='curse_wipe') return `旗を選ぶと、その旗のカードがすべて墓地へ送られる。普通には捨てられない。`;
  if(c.type==='curse_dark') return `<b style="color:var(--danger)">${DIS_PARAM.darkTurns}ターン</b>の間、攻撃の予測が半分見えなくなる。`;
  if(c.type==='curse_minus') return `旗を選ぶと、その旗の得点が<b style="color:var(--danger)">マイナス</b>になる。`;
  const per=WAVES[stageIndex].poison||(2+WAVES[stageIndex].tier);
  if(c.type==='curse_poison') return `<b style="color:var(--danger)">${DIS_PARAM.poisonTurns}ターン</b>の間、毎ターン${DIS_PARAM.venomDmg}ダメージ。「🧪薬」で止められる。普通には捨てられない。`;
  return `旗を1つ選んで<b style="color:var(--danger)">${BALANCE.sealTurns}ターン</b>使えなくする。「🧪薬」で解除できる。普通には捨てられない。`;
}
function cardInfoContent(c){
  if(isCurse(c)) return `<p><b>${c.name}</b></p><p>${curseInfo(c)}</p>`;
  if(c.kind==='troop'){
    const cname=CNAME[c.color], lo=Math.max(1,c.value-1), hi=Math.min(10,c.value+1);
    return `<p><b>${cname}・強さ${c.value}</b></p><p>同じ色3枚で「バタリオン」×2.5（連番なら「ウェッジ」×5）。同じ数字3枚で「ファランクス」×3.5（同じ色なら×10）。${lo}や${hi}と並べると「スカーミッシュ」×3。</p>`;
  }
  if(c.kind==='monster'){
    if(c.sub==='necro'){
      return `<p><b>鍛治職人</b></p><p>墓地の装備がすべて山札に戻る。</p>`;
    }
    if(c.sub==='pfield'){
      return `<p><b>パニックフィールド</b></p><p>旗に置くと、次にその旗へ置く数字が<b style="color:var(--danger)">逆転</b>する（1↔10…）。捨てられない。</p>`;
    }
    if(c.sub==='cfield'){
      return `<p><b>${CNAME[c.color]}のカラフルフィールド</b></p><p>旗に置くと、その旗には<b style="color:var(--danger)">${CNAME[c.color]}しか置けなく</b>なる。別の色を置くとスーパーコンボ−${DIS_PARAM.cfieldPenalty}。捨てられない。</p>`;
    }
    if(c.sub==='number'&&c.value<0){
      return `<p><b>${c.value}の呪いの装備</b></p><p>旗の数字に<b style="color:var(--danger)">${c.value}</b>が加算される。プラスの装備で相殺できる。捨てられない。</p>`;
    }
    if(c.sub==='number'){
      return `<p><b>${c.value}以上の力の装備</b></p><p>${c.value}以上の数しか置けない。置くと<b>+${monsterBonusFor(c)}</b>加点される。</p>`;
    }
    return `<p><b>${CNAME[c.color]}の装備</b></p><p>旗の3枚目のマークが<b>${CNAME[c.color]}に変わる</b>（1ターン消費）。役やスーパーコンボも変わる。<br><b>同じ色の敵のカラフルフィールドが置かれた旗に使うと、そのフィールドを消せる</b>（違う色だとその色に変わる）。</p>`;
  }
  let extra;
  if(isDariusCard(c)) extra=TACTIC_EXTRA.darius;
  else if(isAlexanderCard(c)) extra=TACTIC_EXTRA.alexander;
  else extra=TACTIC_EXTRA[c.type]||c.desc||'万能カード。強さ8として扱い、配置制限を無視する。';
  if(c.purchased) extra += '<br><b style="color:var(--danger)">景品なので、使ったら無くなります。</b>';
  if(c.special) extra += '<br><b style="color:#ffd75e">✨店だけの特別カード。使い切れなくても、次の戦いに持ち越せます。</b>';
  return `<p><b>${c.name||c.short||cardDisplayName(c)}</b></p><p>${extra}</p>`;
}
function showCardInfo(idx){
  infoIdx=idx; const c=hand[idx];
  const wrap=document.getElementById('ciCardWrap'); wrap.innerHTML='';
  const el=cardEl(c,false); el.classList.add('big'); wrap.appendChild(el);
  document.getElementById('ciText').innerHTML=cardInfoContent(c);
  const primary=document.getElementById('ciPrimary');
  if(GLOBAL_TACTIC_TYPES.includes(c.type)){ primary.style.display=''; primary.textContent='発動する'; }
  else if(isCurse(c)){ primary.style.display=''; primary.textContent='使う'; }
  else if(c.type==='blank'){ primary.style.display=''; primary.textContent='捨てて引く'; }
  else if(c.sub==='necro'){ primary.style.display=''; primary.textContent='発動する'; }
  else if(c.type==='guidance'){ primary.style.display=''; primary.textContent='発動する'; }
  else if(c.type==='duplicate'||c.type==='holy'){ primary.style.display=''; primary.textContent='発動する'; }
  else if(c.type==='fusion'||c.type==='split'||c.type==='redye'){ primary.style.display=''; primary.textContent='発動する'; }
  else { primary.style.display='none'; }
  document.getElementById('cardInfoBg').style.display='flex';
}
function closeCardInfo(){ document.getElementById('cardInfoBg').style.display='none'; infoIdx=null; }

/* ---- deck / graveyard inspection ---- */
function showCardListModal(title, cards, dim){
  document.getElementById('cardListTitle').textContent=title;
  const body=document.getElementById('cardListBody');
  body.innerHTML='';
  if(!cards.length){
    body.innerHTML='<div class="cardlist-empty">カードはありません。</div>';
    document.getElementById('cardListModal').style.display='flex';
    return;
  }
  const kindOrder=c=> c.kind==='troop'?0 : c.kind==='monster'?1 : 2;
  const sorted=cards.slice().sort((a,b)=>{
    if(kindOrder(a)!==kindOrder(b)) return kindOrder(a)-kindOrder(b);
    if(a.kind==='troop'){
      if(a.color!==b.color) return COLORS.indexOf(a.color)-COLORS.indexOf(b.color);
      return a.value-b.value;
    }
    if(a.kind==='monster') return (a.sub>b.sub) ? 1 : (a.sub<b.sub? -1 : (a.value||0)-(b.value||0));
    return (a.type>b.type) ? 1 : -1;
  });
  const grid=document.createElement('div');
  grid.className='cardgrid';
  sorted.forEach(c=>{
    const el=cardEl(c,true);
    if(dim && dim.has(c.uid)) el.style.opacity='.3';
    grid.appendChild(el);
  });
  body.appendChild(grid);
  document.getElementById('cardListModal').style.display='flex';
  try{ body.scrollTop=0; installScrollbars(); updBarsSoon(); }catch(e){}
}
function useRehire(handIdx){
  if(graveyard.length===0) return hint('墓地にカードがありません。',true);
  pending={type:'rehire', handIdx};
  showRehirePicker();
}
function showRehirePicker(){
  const body=document.getElementById('rehireBody');
  body.innerHTML='';
  const grid=document.createElement('div');
  grid.className='cardgrid';
  graveyard.forEach((c,i)=>{
    const el=cardEl(c,true);
    el.style.cursor='pointer';
    el.onclick=()=>resolveRehire(i);
    grid.appendChild(el);
  });
  body.appendChild(grid);
  document.getElementById('rehireModal').style.display='flex';
}
function resolveRehire(idx){
  const handIdx=pending.handIdx;
  const used=hand[handIdx];
  const pickedCard=graveyard.splice(idx,1)[0];
  hand.splice(handIdx,1);
  graveyard.push(used);
  hand.push(pickedCard);
  advanceTurn(used);
  pending=null;
  document.getElementById('rehireModal').style.display='none';
  render(); layoutHand(false, pickedCard.uid);
  hint(`${cardDisplayName(pickedCard)}を墓地から手札に戻した。`);
  endCheck(); render();
}

/* ---- GOAL modal: formation examples + tactics list ---- */
function exampleRow(container, cardDefs, name, mult, desc){
  const row=document.createElement('div'); row.className='formation-example';
  const cardsWrap=document.createElement('div'); cardsWrap.className='ex-cards';
  cardDefs.forEach((c,i)=>{
    const el=cardEl({kind:'troop',color:c.color,value:c.value,uid:'ex-'+name+i}, false);
    el.classList.add('xs'); cardsWrap.appendChild(el);
  });
  const info=document.createElement('div'); info.className='ex-info';
  info.innerHTML=`<div class="ex-name">${name} <span class="mult">×${mult}</span></div><div class="ex-desc">${desc}</div>`;
  row.appendChild(cardsWrap); row.appendChild(info);
  container.appendChild(row);
}
function exRow(container, cards, name, desc){
  const row=document.createElement('div'); row.className='formation-example';
  const cw=document.createElement('div'); cw.className='ex-cards';
  cards.forEach((c,i)=>{
    const el=cardEl({kind:'troop',...c,uid:'howto-ex'+Math.random()}, false); el.classList.add('xs');
    cw.appendChild(el);
  });
  const info=document.createElement('div'); info.className='ex-info';
  info.innerHTML=`<div class="ex-name">${name}</div><div class="ex-desc">${desc}</div>`;
  row.appendChild(cw); row.appendChild(info);
  container.appendChild(row);
}
function fillPage(id, html){
  const wrap=document.getElementById(id); if(wrap.childElementCount||wrap.dataset.filled) return;
  wrap.innerHTML=html; wrap.dataset.filled='1';
}
function buildHowtoPage(){
  const FN=(monIs('次元を砕く者')?6:(CHARACTER&&CHARACTER.flags))||4;   // 旗の数はキャラで違う（4つ、王は6つ）
  fillPage('howtoBasic', `<div class="howto-section" id="howtoBasicSec">
    <p>${FN}つの旗にカードを3枚ずつ揃えて<b style="color:var(--gold)">封鎖</b>し、役に応じた戦力で<b style="color:var(--danger)">ボスにダメージ</b>を与えよう。役が揃うと、役ごとの倍率（×3〜×10）が掛かる。<b style="color:#f2a0cc">スーパーコンボ</b>は、象徴の色が同じ「役の旗」が2つ以上同じマークのつながりごとに、先に閉じた旗から順に<b style="color:#f2a0cc">×2、×3、×4…</b>と倍率が上がっていく。攻撃のあとも連続は続き、次のシートでは続きの倍率（例：2つ決めたあとは×4から）になる。スーパーコンボが決まらない攻撃をするとリセットされる。<b>最初のうちは倍率×${COMBO_CAP}まで・次の敵への持ち越しなし</b>。宇宙人「月の民」を倒すと、倍率の上限がなくなり、次の敵にも連続を持ち越せるようになる。役のない旗はスーパーコンボの対象外</p>
    <p style="margin-top:8px;">${FN}旗すべてが封鎖されると<b style="color:var(--gold)">一斉攻撃</b>！ <b style="color:var(--gold)">自分の戦力と敵の攻撃力がぶつかり合い、その差分だけ</b>が相手のHPを削る。自分が上回れば敵に、下回れば自分にダメージ。旗は空に戻り、敵の攻撃力もリセットされる。</p>
    <p style="margin-top:8px;"><b style="color:var(--gold)">ボスのHPが残っていれば同じステージのままWAVEだけ進み、次の戦いが始まる</b>（鼓舞・複製・融合の効果は次の戦いには持ち越されない）。<b style="color:var(--gold)">ボスを倒すと次のステージへ進み、そこで初めて手札も一新</b>される。</p>
    <p style="margin-top:8px;">敵の攻撃力は<b style="color:var(--danger)">カードを1枚使うごとに増えていく</b>。戦力・敵の攻撃力・その差分は、カードを1枚置くたびにリアルタイムで更新される。ためすぎは禁物、頃合いを見て旗を全部そろえて攻撃しよう。</p>
    <p style="margin-top:8px;"><b style="color:var(--gold)">逆転の鍵はコンボ</b>：役が揃うと役の倍率が掛かり、象徴の色が同じ役の旗を2つ以上つなげると<b style="color:#f2a0cc">スーパーコンボで×2、×3、×4…</b>と旗ごとに倍率が上がる。攻撃して次のシートでもスーパーコンボを決めると、<b style="color:#f2a0cc">続きの倍率</b>から伸びていく。戦力が一気に跳ね上がる。</p>
    <p style="margin-top:8px;">最後に待つ「不死身の魔王」は、<b style="color:#f2d97a">2回撃破するとついに完全勝利</b>——村は護られる。それまでは何度倒しても復活し続ける。</p>
    <p style="margin-top:8px;"><b style="color:var(--danger)">自分のHPが0になったらゲームオーバー</b>。次の戦いの前にHPが全回復する。</p>
    <p style="margin-top:8px;">カードを1枚使うと自動で1枚補充される。山札・大山札・墓地はヘッダーのカードアイコンをタップすると中身の一覧が見られる。</p>
  </div>`);
  addBigResultDemo(document.getElementById('howtoBasicSec'), 'green', 39, 'バタリオン', '×2.5', '旗が3枚揃って封鎖されると、こうして大きく合計値・役名・役の倍率が表示される。');
  addVictoryDemo(document.getElementById('howtoBasicSec'));

  fillPage('howtoPlacement', `<div class="howto-section" id="howtoPlacementSec"><p>部隊カードは<b style="color:var(--gold)">どんなカードでも自由に置ける</b>（役が無くてもOK）。ただし3枚が<b style="color:var(--gold)">色をそろえる・数字をそろえる・連番でつなげる</b>のいずれかで役になると、その旗の得点に<b style="color:#f2a0cc">役の倍率</b>（スカーミッシュ×3／バタリオン×2.5／ファランクス×3.5（同色同数は「ロイヤルファランクス」×10）／ウェッジ×5）が掛かる。役が無い「ホスト」は等倍のまま。赤♾️は3枚目のみに置ける。</p></div>`);
  exRow(document.getElementById('howtoPlacementSec'),
    [{color:'green',value:4},{color:'blue',value:5},{color:'blue',value:6}],
    '役の例','緑4→青5→青6。4→5→6と数字がつながっているので「連番（スカーミッシュ）」の役が成立し、得点×3。');

  fillPage('howtoEnemy', `<div class="howto-section" id="howtoEnemySec"><p>画面の「敵の予測」には、これから先の敵の動きが表示される。何もなければその時点での<b style="color:var(--danger)">敵の攻撃力</b>、特殊行動があれば印がつく。印をタップすると、どんな攻撃が来るかが分かる。</p><p style="margin-top:8px;">敵は最初から攻撃力を持っていて、役を揃えて戦力で上回らないと差分で負けてしまう。ターンが進むほど攻撃力は上がり、厳しい行動も増える。<b style="color:var(--gold)">攻撃するとターンはリセット</b>されるので、その前に攻撃しよう。</p><p style="margin-top:8px;">敵ごとに得意な特殊行動がちがう（同じ技ばかり出す敵もいる）。<b>序盤の敵は、旗やカードに仕掛ける妨害だけ</b>で、プレイで対処できる。防御（次の攻撃が半分）やコンボを減らす技は、強い敵になってから出てくる。</p><p style="margin-top:8px;"><b style="color:var(--gold)">次の敵の決まり方</b>：敵を倒すと、<b>倒した時の攻撃力が高いほど、より強い敵へ飛ぶ</b>（弱い敵を何度も倒さなくていい）。攻撃力が足りないと、少しずつしか進まない。戦いごとにHPは全回復する。</p><p style="margin-top:10px;"><b style="color:var(--gold)">敵の特殊行動の一覧</b></p>${Object.keys(EVENT_DESC).filter(k=>EVENT_INFO[k]).map(k=>`<p style="margin-top:6px;"><b>${EVENT_INFO[k].icon} ${EVENT_INFO[k].label}</b>：${EVENT_DESC[k]()}</p>`).join('')}<p style="margin-top:8px;"><b style="color:var(--gold)">⚔ パリイ</b>：敵の妨害わざ（暗殺・矢印パネル・ワームホールなど、攻撃力×2以外の全部）が来るターンに、カードを置いて旗の<b>役を揃える</b>と、その妨害わざをはじき返して消せる。役なし（ホスト）では発動しない。</p></div>`);


  fillPage('howtoShop', `<div class="howto-section" id="howtoShopSec"><p>敵を倒すと<b style="color:var(--gold)">次の戦いの準備</b>画面になる。ここでお金を使って強くなれる。</p><p style="margin-top:8px;"><b style="color:var(--gold)">お金の入り方</b>：旗で役を作るたびに入る（${Object.entries(YAKU_GOLD).filter(([k,v])=>v>0).map(([k,v])=>`${k}${v}G`).join('、')}）。アクセサリーに書かれた条件を達成した時にも入る。コガネムシを使うキャラなら、特殊技「コガネモチ」で100G。持っているアクセサリーを売ってもお金になる（売値は買値の約2.4割）。</p><p style="margin-top:8px;"><b style="color:var(--gold)">アクセサリーを買う</b>：装備すると毎回効く。付けられるのは${3}つまで。装備枠がいっぱいの時は、どれかを外して付け替える。</p><p style="margin-top:8px;"><b style="color:var(--gold)">デッキを買う</b>：使い捨てのカードなどを山札に加える。</p><p style="margin-top:8px;"><b style="color:var(--gold)">手付金</b>：アクセサリーのお金が足りない時だけ、半額を手付金として払って<b>取り置き</b>できる。取り置いた品は、品揃えが入れ替わっても棚に残り、残りの金額を払えば買える。お金が足りている時は、手付金は出ない。</p><p style="margin-top:8px;"><b style="color:var(--gold)">アクセサリーの入手</b>：お店で買うほか、戦闘中に書かれた条件を満たすと貰えるものもある（例：<b>早撃ちのブーツ</b>＝12ターン以内に旗を全部完成させて攻撃すると、総攻撃力が×5になる。条件達成で入手でき、買うこともできる）。ショップには今の山札と、付けているアクセサリーも表示される。</p><p style="margin-top:8px;"><b style="color:var(--gold)">山札確認</b>：今の山札に何が入っているかを確認できる。</p></div>`);
  fillPage('howtoCurse', `<div class="howto-section"><p>敵は妨害として、手札に<b style="color:var(--danger)">呪いカード</b>を押し付けてくる。呪いカードは普通には捨てられず、使うか、シャッフルで山札に戻すしかない（補充・差し替えで消すと<b>スーパーコンボ−5</b>）。持っているだけで手札を1枠ふさぐ。</p>
    <p style="margin-top:8px;"><b style="color:var(--gold)">呪いカードの種類</b></p>
    <p style="margin-top:6px;"><b>☠ 毒</b>：使うと${DIS_PARAM.poisonTurns}ターン、毎ターン${DIS_PARAM.venomDmg}ダメージを受ける。</p>
    <p style="margin-top:6px;"><b>🔒 封鎖</b>：使うと好きな旗を1つ封鎖できる（置いてあるカードは墓地へ）。</p>
    <p style="margin-top:6px;"><b>💣 時限ボム</b>：手札に来た時点からカウントが始まり、${DIS_PARAM.bombFuse}ターン以内に旗へ置いて役を揃えないと（持っていても）スーパーコンボ−${DIS_PARAM.bombPenalty}。</p>
    <p style="margin-top:6px;"><b>🌑 暗闇</b>：使うと${DIS_PARAM.darkTurns}ターン、攻撃の予測が見えなくなる。</p>
    <p style="margin-top:6px;"><b>🚫 無効の呪い</b>：使うと${DIS_PARAM.nullTurns}ターン、軍師カードの効果が無効になる。</p>
    <p style="margin-top:6px;"><b>💥 全滅</b>：使うと選んだ旗（空の旗でもOK、完成前のみ）のカードがすべて消える。旗に置かれた呪いも一緒に消える。</p>
    <p style="margin-top:6px;"><b>💀 カラフルフィールド／🌀 パニックフィールド／➖ マイナスの武器</b>：旗に置く敵のカード。特定の色しか置けなくなる／数字が逆転する／旗の合計が減る。</p>
    <p style="margin-top:10px;"><b style="color:var(--gold)">💧 聖水（軍師カード）</b>：発動後、<b>手札の呪いカード</b>か、<b>呪いが乗った旗</b>（敵の装備・ボム・封鎖・ワームホール・ブラインド）をタップすると取り除ける。スーパーコンボのペナルティはない。呪いが無い時は使えない。</p>
    <p style="margin-top:8px;"><b style="color:var(--gold)">🧪 薬（特殊技）</b>：毒と封鎖を止め、手札と旗の呪いをまとめて消す（「特殊技」タブ）。</p></div>`);
  fillPage('howtoSkill', `<div class="howto-section"><p>画面の特殊技ボタンから使える。使える技は、いま使っているモンスターの体で決まる（合体中は2体分）。</p><p style="margin-top:6px;"><b style="color:var(--gold)">技の払い方は3種類</b>：<br>・<b>体力を払う技</b>（❤の数字）：払ったあとに体力が1以上残る時だけ使える。<br>・<b>スーパーコンボを払う技</b>（色のマーク×数）：その色でためたスーパーコンボの連続を、数のぶんだけ減らして使う。<br>・<b>回数で使う技</b>：1回の戦闘で使える回数が決まっている。<br>お金を一緒に払う技もある。ボタンを押すと、技の説明と払うものが出る。「体質」と書かれた技は、ボタンを押さなくてもずっと効いている。</p><p style="margin-top:6px;"><b style="color:var(--gold)">共通の特殊技</b>（キャラによって使えるものが違う）：</p>`+Object.values(SPEC_INFO).map(x=>`<p style="margin-top:8px;"><b>${x.title}</b>：${x.desc}</p>`).join('')+`<p style="margin-top:8px;"><b>バレットタイムの注意</b>：連続では使えない。今のバレットタイムが終わるまで待つ必要があり、使うとアラートが出る。</p></div>`);
  fillPage('howtoPanel', `<div class="howto-section"><p>アクセサリーは、<b style="color:var(--gold)">3×3のパネル</b>の条件をクリアして手に入れる。</p>
    <p style="margin-top:6px;">・パネルには9マスあり、マスごとに条件が1つ書いてある。どのマスから狙ってもいい。<br>・<b>1マスクリアするごとに、戦闘後にアクセサリーを1つ選べる</b>（3つの中から1つ）。<br>・<b style="color:var(--gold)">9マス全部クリアすると、特別なアクセサリー</b>を1つ選べて、次の戦闘から次のパネルに進む。パネルは進むほど条件が厳しくなる。<br>・パネルは1ゲームの間ずっと続く（ゲームオーバーで1枚目に戻る）。</p>
    <p style="margin-top:6px;"><b style="color:var(--gold)">マスの種類</b>：<br>・<b>1戦で</b>：1回の戦闘の中で達成する。戦闘が変わると途中までの数は0に戻る（マスは残る）。<br>・<b>累計</b>：パネルが出てからの合計。戦闘をまたいで数える。<br>・<b>倒した時</b>：敵を倒した瞬間に判定する（例：体力が半分を切らずに倒す）。</p>
    <p style="margin-top:6px;"><b style="color:var(--gold)">戦い方の条件</b>：役やスーパーコンボのほかに、<b>パリイを成功させる</b>・<b>連撃を決める／何つの旗をつなげる</b>・特定の軍師カードを使う・○ターン以内に攻撃する・体力1割以下で勝つ・特定の妨害を受ける、など、戦い方やプレイスタイルを問う条件も出る。</p>
    <p style="margin-top:6px;"><b style="color:var(--gold)">見かた</b>：戦闘中は、敵の下のバーにまだクリアしていない条件が流れる（タップで次の条件）。上の🎯ボタンでパネル全体が見られる。</p>
    <p style="margin-top:6px;"><b style="color:var(--gold)">特別なアクセサリー</b>（店には出ない。重ねて持つと効果も重なる）：<br>${ACC_DEFS_ALL.filter(d=>d.special).map(d=>`・${d.icon} <b>${d.name}</b>：${d.desc.replace('【パネル全クリアの特別品】','')}`).join('<br>')}</p>
    <p style="margin-top:6px;opacity:.85;">※ ミジンコの体で遊んでいる間は、パネルは出ない。</p></div>`);
  fillPage('howtoAcc', `<div class="howto-section"><p>アクセサリーは、<b style="color:var(--gold)">装備している間ずっと効く</b>道具。持っているだけでは効かない。</p>
    <p style="margin-top:6px;">・<b>手に入れ方</b>：パネルのマスをクリアして選ぶ／準備画面の「アクセサリーを買う」で買う。<br>・<b>装備</b>：付けられるのは基本3つまで。上の🎒ボタン（準備画面では「装備する」）で付け替える。<br>・<b>売る</b>：準備画面の「売る」で売れる（売値は買値の約2.4割）。<br>・<b>条件つきのアクセサリー</b>：説明に書かれた条件を戦闘中に満たすと、お金やボーナスが入るものがある。<br>・同じアクセサリーは基本1つだけ（「重ねて持てる」と書かれたものは別）。</p></div>`);
  fillPage('howtoMon', `<div class="howto-section"><p><b style="color:var(--gold)">倒したモンスターの体で遊べる</b>。敵を倒すと、その敵とそれより弱い敵が全部、次のゲームからキャラ選択で選べるようになる。</p>
    <p style="margin-top:6px;">・モンスターは全部で${WAVES.length}体。体ごとに<b>体力</b>と<b>特殊技</b>が違う。<br>・強い体ほど強いとは限らない。技の相性で選ぼう。<br>・自分と同じ種類の敵が出る時は「別の○○」と表示される。</p>
    <p style="margin-top:6px;"><b style="color:var(--gold)">次の敵の決まり方</b>：敵を倒した時の攻撃力が高いほど、より強い敵へ飛ぶ。一番上の敵まで倒すとゲームクリア（不死身の魔王は、2回倒すと完全勝利）。</p>
    <p style="margin-top:6px;"><b style="color:var(--gold)">宇宙人</b>：ある強さの敵まで進んでから負けると、宇宙人が現れて勝負になる。勝つと、その宇宙人の体が使えるようになり、ずっと残る強化がもらえる。<br>・🌙 <b>月の民</b>：スーパーコンボの制限がなくなる（倍率の上限なし・次の敵へ持ち越し）。<br>・🔴 <b>火星人</b>：<b>合体</b>ができるようになる。キャラ選択で「合体」を押して、足にするモンスターを選ぶ。見た目は1体目の頭と胴＋2体目の足。特殊技は2体分使える。<br>・その先の宇宙人の強化は準備中。</p></div>`);
  fillPage('howtoExchange', `<div class="howto-section" id="howtoExchangeSec"><p>手札のカードをタップすると説明が見られる。ドラッグで旗に置いてみよう。</p><p style="margin-top:8px;">${FN}つの旗が全て埋まると自動で戦力が確定し、旗が空の状態に戻る。同時に<b style="color:var(--gold)">大山札</b>にある全てのカードがシャッフルされ、そこから40枚が山札に補充されてプレイが続く。<b style="color:var(--danger)">必要戦力に届いていなくても終了にはならず、そのまま次の敵と続けて戦う</b>。ヘッダーには次に引かれるカードが先読みで表示される。</p></div>`);

  fillPage('howtoCombo', `<div class="howto-section" id="howtoComboSec"><p>旗を封鎖すると<b style="color:var(--gold)">最後（3枚目）に置いたカードの色</b>がその旗の「象徴」になる。（役が揃った旗の）象徴の色が同じ旗がWAVE終了時に2つ以上あると、<b style="color:#f2a0cc">スーパーコンボ</b>が発動し、つながった旗は先に閉じた順に×2、×3、×4…と倍率が上がる（役が無い旗は対象外）。攻撃のあとも連続は続き、次のシートは続きの倍率から（色が違ってもOK）。決まらない攻撃でリセット（月の民を倒すまでは、次の敵に進んだ時もリセット）。</p><p style="margin-top:8px;"><b style="color:#9fe8ff">✨ 妙手</b>：<b>手札から出す以外の方法で役が決まる</b>（誘導・昇格・防具で色を変える・敵の妨害で数字や色が変わる／敵が置いたカードで揃う など）と、その旗の<b style="color:var(--gold)">攻撃力が${TRICK_MUL}倍</b>になる。自分の特殊技でカードを出した時は対象外。</p><p style="margin-top:8px;"><b style="color:#ffb347">🔥 連撃</b>：役を完成させた順に、旗に1・2・3…と番号が付く。<b>前に完成した旗の最後の数字と、次に完成した旗の最初の数字が同数か連番</b>（例：3と3、3と4、4と3）なら、つながった側の旗（後から完成した方）の<b style="color:var(--gold)">攻撃力が2倍</b>になる。1番目の旗から途切れずにつながっている間だけ有効で、途切れたらそこで止まる（番号が離れた旗どうしは関係ない）。<br>・つながる数字のカードを新しい旗の最初に置くと「🔥連撃？」と予告が出る。その旗が完成すれば倍率がかかり（つながった順に×1.5・×3・×4.5…と増える）、つながらなければ「連撃失敗」。<br>・旗の最初に♾️を出すと連撃にならない。最後に出すと、その前のカードの数字として数える。全部♾️の旗は、数字なしとして扱う。<br>・完成したあとに、昇格や誘惑で数字が変わっても、つながっていれば有効になる。<br>・倍率は役の点にかかり、そのあとにスーパーコンボの倍率がかかる。</p>
    <p style="margin-top:8px;"><b style="color:#f2a0cc">⚔ パリイ</b>：旗の最後の1枚で役が揃うのと同じタイミングで敵の妨害わざが来ると、妨害をはじき返して打ち消せる。成功すると、その旗の色のスーパーコンボが+1される。</p><p style="margin-top:8px;"><b style="color:var(--gold)">敵を倒すと</b>：①宝箱でお金が入る → ②アクセサリー獲得パネルでクリアしたマスの数だけ、アクセサリーを3つの中から1つずつ選ぶ → ③準備画面（アクセサリーを買う・デッキを買う・売る・装備する）→ 次の敵へ。</p></div>`);
  exRow(document.getElementById('howtoComboSec'),
    [{color:'blue',value:8},{color:'blue',value:4},{color:'blue',value:2}],
    '例：象徴＝青14','この旗が青で締まると「象徴：青14」に。他の旗も青で締まれば合計値どうしが掛け合わされる。');
  addComboMatchDemo(document.getElementById('howtoComboSec'));

  fillPage('howtoTips', `<div class="howto-section" id="howtoTipsSec">
    <p><b style="color:var(--gold)">・象徴を色で揃える</b><br>スーパーコンボ狙いなら、役を揃えたうえで複数の旗をあえて同じ色で締めよう。結果画面では「基本合計→コンボボーナス→本当の合計」の順で、コンボがどれだけ稼いだか確認できる。</p>
    <p style="margin-top:8px;"><b style="color:var(--gold)">・詰んだら「いつでもシャッフル」</b><br>右上の🔄ボタンは、手札を山札に戻してシャッフルし直せる無料の権利（開始時の回数まで）。カードは消費せず、山札の並び（次に引くカード）も変わる。使わなければ持ち越される。ステージクリアの報酬で増やせる。旗が封鎖されて置けなくなったら、手札を墓地へドラッグして捨てて1枚引けば、ターンを進めて封鎖が解けるのを待てる。</p>
    <p style="margin-top:8px;"><b style="color:var(--gold)">・装備は連鎖で強化できる</b><br>数の装備の上にさらに数の装備を重ねると、条件がさらに厳しくなる代わりに、獲得できるボーナスはこれまで重ねた分の合計になる。無理に今すぐ換装せず、育てる選択もある。<b style="color:var(--gold)">色の装備は、置いてあるカードのマークを染め替える</b>（装備のある旗には使えない）。</p>
  </div>`);
  addComboMatchDemo(document.getElementById('howtoTipsSec'), 'この2つの旗のように象徴を揃えると、合計値どうしが掛け合わされて大きなボーナスになる。');
}
function addVictoryDemo(container){
  const box=document.createElement('div');
  box.style.cssText='margin-top:10px; display:flex; align-items:center; justify-content:center; gap:8px; flex-wrap:wrap; border:1px solid var(--gold-3); border-radius:9px; padding:10px;';
  box.innerHTML=`<span style="font-size:12px; color:var(--cream-2);">不死身の魔王</span><span style="color:var(--danger); font-weight:800; font-size:13px;">×2撃破</span><span style="color:var(--gold-2); font-weight:800;">→</span><span class="gradebig victory" style="font-size:17px;">勝った！</span>`;
  container.appendChild(box);
  const cap=document.createElement('p'); cap.style.cssText='font-size:11.5px; color:var(--cream-2); margin-top:6px; text-align:center;'; cap.textContent='不死身の魔王だけは、2回撃破するとついに息絶える。そこで初めてゲームクリアとなる。';
  container.appendChild(cap);
}
function addBigResultDemo(container, color, total, name, grade, caption){
  const box=document.createElement('div');
  box.style.cssText='margin-top:10px; border:1px solid var(--gold-3); border-radius:9px; padding:10px; max-width:150px;';
  box.innerHTML=`<div class="flag-result-big"><div class="frb-total">${miniIcon(EMBLEM[color],CFILL[color])}${total}</div><div class="frb-name">${name}</div><div class="frb-grade">${grade}</div></div>`;
  container.appendChild(box);
  const cap=document.createElement('p'); cap.style.cssText='font-size:11.5px; color:var(--cream-2); margin-top:6px;'; cap.textContent=caption;
  container.appendChild(cap);
}
function addComboMatchDemo(container, caption){
  const box=document.createElement('div');
  box.style.cssText='margin-top:10px; display:flex; align-items:center; justify-content:center; gap:10px;';
  box.innerHTML=`<span class="ft-symbol combo">=${miniIcon(EMBLEM.blue,CFILL.blue)}14</span><span style="color:var(--gold-2); font-weight:800; font-size:15px;">×2</span><span class="ft-symbol combo">=${miniIcon(EMBLEM.blue,CFILL.blue)}20</span><span style="color:#f2a0cc; font-weight:800;">= +68</span>`;
  container.appendChild(box);
  if(caption){
    const cap=document.createElement('p'); cap.style.cssText='font-size:11.5px; color:var(--cream-2); margin-top:6px; text-align:center;'; cap.textContent=caption;
    container.appendChild(cap);
  }
}
function buildFormationExamples(){
  const wrap=document.getElementById('formationExamples'); if(wrap.childElementCount) return;
  exampleRow(wrap,[{color:'red',value:7},{color:'red',value:7},{color:'red',value:7}],'ロイヤルファランクス',10,'同じ色で同じ数字を3枚。最強の役。');
  exampleRow(wrap,[{color:'green',value:4},{color:'green',value:5},{color:'green',value:6}],'ウェッジ',5,'同じ色で連番3枚。');
  exampleRow(wrap,[{color:'blue',value:7},{color:'purple',value:7},{color:'orange',value:7}],'ファランクス',3.5,'色を問わず同じ数字が3枚。');
  exampleRow(wrap,[{color:'purple',value:2},{color:'purple',value:5},{color:'purple',value:9}],'バタリオン',2.5,'同じ色を3枚（連番でなくてOK）。');
  exampleRow(wrap,[{color:'red',value:3},{color:'blue',value:4},{color:'yellow',value:5}],'スカーミッシュ',3,'色はバラバラでも数字が連番。');
  exampleRow(wrap,[{color:'green',value:4},{color:'blue',value:5},{color:'red',value:5}],'ホスト',1,'色や数字がペアでつながっているだけの組み合わせ（緑4↔青5は連番、青5↔赤5は同じ数字。でも3枚まとめては同じ色・同じ数字・連番のどれにも当てはまらない）。');
}
function buildTacticsList(){
  const wrap=document.getElementById('tacticsList'); if(wrap.childElementCount) return;
  TACTICS_ON.forEach(t=>{
    const row=document.createElement('div'); row.className='formation-example';
    const cardsWrap=document.createElement('div'); cardsWrap.className='ex-cards';
    const el=cardEl({...t, uid:'tac-'+t.type}, false); el.classList.add('xs');
    cardsWrap.appendChild(el);
    const info=document.createElement('div'); info.className='ex-info';
    info.innerHTML=`<div class="ex-name">${t.name}</div><div class="ex-desc">${TACTIC_EXTRA[t.type]}</div>`;
    row.appendChild(cardsWrap); row.appendChild(info);
    wrap.appendChild(row);
  });
}
function buildMonsterList(){
  const wrap=document.getElementById('monsterList'); if(wrap.childElementCount) return;
  const entries=[
    {card:{kind:'monster',sub:'number',value:7,uid:'mon-num'},
     name:'力の装備', desc:'表示された数字以上の数しか置けない。置くと加点される。'},
    {card:{kind:'monster',sub:'mark',color:'blue',uid:'mon-mark'},
     name:'色の装備', desc:'カードが置いてある旗（役が固まった旗も可）にドラッグすると、最後に置いたカード（3枚目）のマークが装備の色に変わります（1ターン消費・装備は墓地へ）。数字はそのままで、役やスーパーコンボも変わります。\n同じ色の敵のカラフルフィールドが置かれた旗に使うと、そのフィールドを消せます（違う色だと、フィールドがその色に変わります）。'}
  ];
  entries.forEach(e=>{
    const row=document.createElement('div'); row.className='formation-example';
    const cardsWrap=document.createElement('div'); cardsWrap.className='ex-cards';
    const el=cardEl(e.card, false); el.classList.add('xs');
    cardsWrap.appendChild(el);
    const info=document.createElement('div'); info.className='ex-info';
    info.innerHTML=`<div class="ex-name">${e.name}</div><div class="ex-desc">${e.desc}</div>`;
    row.appendChild(cardsWrap); row.appendChild(info);
    wrap.appendChild(row);
  });
  const note=document.createElement('p');
  note.style.cssText='font-size:11.5px; color:var(--cream-2); margin-top:8px; line-height:1.7;';
  note.innerHTML='装備は山札から自動補充で手札に入ってくることがあります。手札に来たら、なるべく早く旗に配置しましょう（「全滅」で墓地へ送ることもできます）。';
  wrap.appendChild(note);
}
function switchTopTab(tab){
  document.querySelectorAll('.toptabbtn').forEach(b=>b.classList.toggle('active', b.dataset.toptab===tab));
  document.querySelectorAll('.toppage').forEach(p=>p.style.display=(p.dataset.toppage===tab)?'':'none');
}
function switchSubTab(btn){
  const container=btn.closest('.toppage');
  container.querySelectorAll('.subtabbtn').forEach(b=>b.classList.toggle('active', b===btn));
  container.querySelectorAll('.subpage').forEach(p=>p.style.display=(p.dataset.subpage===btn.dataset.subtab)?'':'none');
}

function populateResultModal(){
  document.getElementById('finalScore').textContent=score;
  const baseTotal=flags.reduce((s,f)=>s+(f.result?f.result.base:0),0);
  const comboBonus=score-baseTotal;
  document.getElementById('finalTotal').textContent=rk(totalScore);
  document.getElementById('bestScoreEnd').innerHTML=`ベスト <b>${rk(bestTotal)}</b>`;
  document.getElementById('bestTotalStat').textContent=rk(bestTotal);
  const comboGroups={};
  flags.forEach(f=>{
    if(f.closed && f.symbolColor && f.baseCombo && CHARACTER.combo){
      (comboGroups[f.symbolColor]=comboGroups[f.symbolColor]||[]).push(f.result.base||0);
    }
  });
  const flagRows=flags.map((f,i)=>{
    const isCombo = f.symbolColor && f.baseCombo && comboGroups[f.symbolColor] && comboGroups[f.symbolColor].length>=2;
    const g=f.result?flagGrade(f.result.base):'-';
    const label=f.result?f.result.name+(f.baseCombo?' ×'+f.result.mult:''):'—';
    const scoreTxt=f.result?`${f.result.base>=0?'+':''}${f.result.base}`:'+0';
    let symbolTxt='';
    if(f.symbolColor && f.baseCombo){
      symbolTxt=`<span class="ft-symbol${isCombo?' combo':''}">=${miniIcon(EMBLEM[f.symbolColor],CFILL[f.symbolColor])}${f.sheetSum}</span>`;
    }
    const displayCards = (f.result && (f.result.name==='ウェッジ'||f.result.name==='スカーミッシュ') && f.cards.every(c=>c.kind==='troop'))
      ? f.cards.slice().sort((a,b)=>a.value-b.value)
      : f.cards;
    const cardsLine=f.cards.length ? `<div class="ft-cards">${displayCards.map(cardShortLabel).join(' ')}${symbolTxt}</div>` : '';
    return `<div class="ft-row"><div class="ft-head"><span>${ROMAN[i]}　${label} <span style="color:var(--gold-2);">[${g}]</span></span><b>${scoreTxt}</b></div>${cardsLine}</div>`;
  }).join('');
  const comboLines=Object.keys(comboGroups).filter(c=>comboGroups[c].length>=2).map(color=>{
    const arr=comboGroups[color], sum=arr.reduce((a,b)=>a+b,0), bonus=sum;
    return `<div class="combo-summary">${miniIcon(EMBLEM[color],CFILL[color])} スーパーコンボ：(${arr.join('+')}) ×2 = <b>+${bonus}</b></div>`;
  }).join('');
  let recap='';
  if(comboBonus!==0){
    recap=`<div class="combo-recap">
      <div>コンボなしの合計 <b>${baseTotal}</b></div>
      <div style="color:#f2a0cc;">コンボボーナス <b style="color:#f2a0cc;">+${comboBonus}</b></div>
      <div class="combo-recap-eq">${baseTotal} + ${comboBonus} = <b>${score}</b></div>
    </div>`;
  }
  document.getElementById('flagTable').innerHTML=flagRows+comboLines+recap;
}
function showEnd(reason,giftDone){
  document.body.classList.remove('rain-on');   // マイナスレインの雨は、戦闘が終わったら止める
  closeStrayModals();
  if(!giftDone && (reason==='hpzero'||reason==='deckout'||reason==='giveup')){   // ギブアップも負けと同じ扱い（負けようがない体で進んだ時も、宇宙人に会えるように）
    if(alienEnc){ const a=alienEnc; gameEnded=true; victory=false; alienSurgery(a.id,()=>{ alienEnc=null; showEnd(a.reason,true); }); return; }   // 宇宙人との戦いに負けた
    if(alienAppear(reason)) return;
  }
  dlog('end',{reason:reason}); recordRunResult(reason);
  render();
  bestTotal=Math.max(bestTotal,totalScore);
  saveHighScore(CHARACTER.id, bestTotal);
  track(reason==='finalvictory' ? 'game_victory' : 'game_over', {
    character: CHARACTER.id,
    character_name: CHARACTER.name,
    reason: reason || 'timeup',
    stage: stageIndex+1,
    battles: battleNo,
    wave: waveAttempt,
    score: totalScore,
    best_score: bestTotal,
    immortal_kills: immortalKills
  });
  const grEl=document.getElementById('finalGrade');
  grEl.classList.remove('victory','defeat','wavename');
  const lastW=lastDefeatedIdx>=0?WAVES[lastDefeatedIdx]:null;
  const lastHtml=lastW
    ? `<div style="font-size:13px;letter-spacing:.2em;opacity:.85">― ゲーム終了 ―</div><div style="font-size:15px;margin-top:2px">最終順位</div><div style="font-size:60px;font-weight:900;line-height:1.05">${lastW.rank}<span style="font-size:28px">位</span></div><div style="font-size:15px">${lastW.name}（${LADDER_N}体中）</div>`
    : `<div style="font-size:13px;letter-spacing:.2em;opacity:.85">― ゲーム終了 ―</div><div style="font-size:15px;margin-top:2px">最終順位</div><div style="font-size:34px;font-weight:900;line-height:1.2">なし</div><div style="font-size:14px">倒した敵はいない</div>`;
  { let lm=document.getElementById('endLast'); if(!lm){ lm=document.createElement('div'); lm.id='endLast'; lm.style.cssText='display:flex;justify-content:center;margin:4px 0'; grEl.parentNode.insertBefore(lm,grEl); }
    lm.innerHTML=lastW?spriteSVG(monSprKey(lastW),72,'',true):''; }
  try{
    if(reason==='finalvictory'){
      document.getElementById('endTitle').textContent='勝った！村は護られた！';
      grEl.innerHTML=lastHtml;
      grEl.classList.add('victory');
      document.getElementById('endSubline').textContent=WAVES[stageIndex].boss?`${WAVES[stageIndex].name}を倒した！`:`一番上の敵まで倒した！`;
    } else if(reason==='hpzero'){
      document.getElementById('endTitle').textContent='力尽きた…';
      grEl.innerHTML=lastHtml;
      grEl.classList.add('defeat');
      document.getElementById('endSubline').textContent=(defeatCause?`${defeatCause} 力尽きた…`:`${WAVES[stageIndex].name}の攻撃に耐えきれず、力尽きた。`)+(immortalKills>0?`（不死身の魔王を${immortalKills}度撃破）`:'');
    } else if(reason==='deckout'){
      document.getElementById('endTitle').textContent='GAME OVER';
      grEl.innerHTML=lastHtml;
      grEl.classList.add('defeat');
      document.getElementById('endSubline').textContent=`山札が尽きて、戦えなくなった。`;
    } else if(reason==='giveup'){
      document.getElementById('endTitle').textContent='GAME OVER';
      grEl.innerHTML=lastHtml;
      grEl.classList.add('defeat');
      document.getElementById('endSubline').textContent=`ギブアップ。ここまでの戦いを終える。`;
    } else {
      document.getElementById('endTitle').textContent='GAME OVER';
      grEl.innerHTML=lastHtml;
      grEl.classList.add('defeat');
      document.getElementById('endSubline').textContent=`ここまでの戦いを終える。`+(immortalKills>0?`（不死身の魔王を${immortalKills}度撃破）`:'');
    }
    populateResultModal();
    const END_HINTS={
      novice:'ヒント：圧倒的な火力不足！装備カードやコンボが使える「生え抜きの将軍」に挑戦すると、もっと高得点を狙えるかも。',
      general:'ヒント：圧倒的な火力不足！軍師カードまで使いこなす「歴戦の英雄」に挑戦すると、さらに戦略の幅が広がるかも。',
      hero:'ヒント：圧倒的な火力不足！もう一度挑んで、自己ベストの更新を狙おう。',
      king:'ヒント：圧倒的な火力不足！もう一度挑んで、自己ベストの更新を狙おう。',
    };
    const hintEl=document.getElementById('endHint');
    let hintText = (reason==='finalvictory'||CHARACTER.mon) ? null : END_HINTS[CHARACTER.id];
    if(reason!=='finalvictory' && CHARACTER.id==='hero' && WAVES[stageIndex].tier>=6){
      hintText='ヒント：圧倒的な火力不足！まともにやっても絶対勝てない！！！';
    }
    if(hintText){ hintEl.innerHTML=hintText.replace('ヒント：','<b>ヒント：</b>'); hintEl.style.display=''; }
    else { hintEl.style.display='none'; }
  } catch(err){
    console.error('showEnd error:', err);
  } finally {
    document.getElementById('endRestart').textContent = reason==='finalvictory' ? '次の村へ急ぐ' : 'もう一度、戦う';
    document.getElementById('endRestart').style.display='none';   // 毎回キャラ選択から始める
    { const cc=document.getElementById('endChangeChar'); if(cc){ cc.classList.remove('ghost'); cc.style.marginTop='0'; } }
    document.getElementById('endModal').style.display='flex';
  }
}
function cleanMods(cards){
  const keep=[];
  cards.forEach(c=>{
    if(!c||c.temp) return;
    if(c.kind==='wild'&&c.base) c=c.base;   // 盤面に置いた♾️は、元の軍師カードに戻す
    if(c.kind==='monster'&&c.stackOrig) c=c.stackOrig;   // 重ねてできた装備は、元のカードに戻す
    if(c.origValue!==undefined){ c.value=c.origValue; delete c.origValue; }
    if(c.origColor!==undefined){ c.color=c.origColor; c.altColor=c.origAlt; c.mixed=c.origMixed; delete c.origColor; delete c.origAlt; delete c.origMixed; }
    keep.push(c);
  });
  return keep;
}
function colorPool(color, needRoom){
  const out=[];
  [grandDeck,activeDeck,hand,graveyard,pendingRewardCards].forEach(arr=>arr.forEach(c=>{
    if(c && c.kind==='troop' && !c.mixed && c.color===color && !c.temp && deckUids.has(c.uid) && (!needRoom || c.value<10)) out.push(c);
  }));
  return out;
}
function pickRandom(arr,n){ const a=arr.slice(); shuffle(a); return a.slice(0,n); }
function logShopDeck(kind,n){ try{ const cs=allCardsUnique().filter(c=>(deckEligible(c)&&c.inDeck)||livePur(c)); const col={}, ten={}; cs.forEach(c=>{ if(c.kind==='troop'){ col[c.color]=(col[c.color]||0)+1; if(c.value===10) ten[c.color]=(ten[c.color]||0)+1; } }); dlog('shop_deck',{kind,changed:n,deck:cs.length,colors:col,tens:ten}); }catch(e){} }
function applyColorPlus3(color){
  const targets=pickRandom(colorPool(color,true),3);
  targets.forEach(c=>{ c.value=Math.min(10,c.value+1); if(c.origValue!==undefined) c.origValue=Math.min(10,c.origValue+1); });
  logShopDeck('plus',targets.length);
  return targets.length;
}
function applyColorChange3(from,to){
  const targets=pickRandom(colorPool(from,false),3);
  targets.forEach(c=>{ c.color=to; });
  logShopDeck('change',targets.length);
  return targets.length;
}
function advanceWaveAttempt(){
  clearKO(); clearPf();
  waveAttempt++;
  const frozenKeep=flags.map((f,i)=>(f.frz>=2&&f.closed&&f.result)?[i,f]:null).filter(Boolean);   // 氷漬け：凍った旗は次のwaveも残る
  score=monIs('元の身体')?SKP.growAtk*growN:0; displayedScore=score; resetBattleRound(); try{ accStat.turn0=turnCounter; }catch(e){}   // 体質「成長」の元の攻撃力は、次のwaveでも残る   // 20ターンボーナスは1回の攻撃（wave）の中で仕留めた時だけ：攻撃が終わるたびに数え直す
  flags.forEach(f=>{ if(frozenKeep.some(x=>x[1]===f)) return; graveyard.push(...f.cards); }); graveyard.push(...stomach); stomach=[];
  try{ renCarryTake(); }catch(e){}
  flags=freshFlags();
  frozenKeep.forEach(([i,f])=>{ f.frz=1; flags[i]=f; score+=f.result.base||0; });
  purgeDeleted();
  activeDeck=cleanMods(activeDeck); graveyard=cleanMods(graveyard); hand=cleanMods(hand);
  const persistent = activeDeck.filter(c=>c.purchased);
  const toRecycle = activeDeck.filter(c=>!c.purchased);
  const recyclable = graveyard.filter(c=>!c.purchased);
  const poolAll=toRecycle.concat(recyclable); poolAll.forEach(c=>{ c.inDeck=deckUids.has(c.uid); });
  grandDeck.push(...poolAll.filter(c=>!c.inDeck));
  activeDeck=persistent.concat(poolAll.filter(c=>c.inDeck));
  graveyard=[];
  shuffle(grandDeck); shuffle(activeDeck); removeAllCurses(); addWaveCurses();
  while(hand.length<currentHandMax()){ const c=drawFromPools(); if(!c) break; hand.push(c); }
  waveAdvancing=false; busy=false;
  waveSnapTake(); pickHowTip();
  render(); layoutHand(false);
  hint(`WAVE ${waveAttempt}：${WAVES[stageIndex].name}はまだ健在…次の戦いだ。`);
}
function advanceToNextStage(){
  if(hasAcc('combo_bank')){ const ks=Object.keys(carryMap).filter(c=>carryMap[c]>0); if(ks.length){ ks.forEach(c=>{ carryMap[c]+=accX(); }); hint(`🏦 コンボ貯金のブレスレット！ 持ち越すスーパーコンボが${ks.length}色とも+${accX()}された。`,true); } }
  clearPf(); moonClear(); dyeClear(); possessRevert();
  dlog('stage_advance',{from:stageIndex+1});
  clearKO();
  stageIndex=(nextStageIdx>=0)?nextStageIdx:Math.min(stageIndex+1, LADDER_N-1); foughtIdx.add(stageIndex); noteMarsFought();
  try{   // 使った回数を戦いをまたいで貯めて、技の回数(上限)に届いたら次の戦いから+1（技ごとの上限SPEC_CAPまで）。貯まり具合は特殊技ボタンのゲージで見える
    spTargets().forEach(t=>{ const k=t.k; if(k==='shuffle') return;
      if(specMaxBase(k)>=specCapFor(k)){ specProg[k]=0; return; }
      specProg[k]=(specProg[k]||0)+(spec[k]||0); let up=0;
      while(specMaxBase(k)>0 && specMaxBase(k)<specCapFor(k) && specProg[k]>=specMaxBase(k) && up<5){ specProg[k]-=specMaxBase(k); if(t.acc) t.acc.spb=(t.acc.spb||0)+1; else specBonusK[k]=(specBonusK[k]||0)+1; up++; }
      if(up){ dlog('spec_levelup',{k,max:specMaxBase(k),prog:specProg[k]}); hint(`✨ ${t.label}が貯まりきった！ 次の戦いから回数が${specMax(k)}回になる`,true); }
    });
  }catch(e){}
  spec={beg:0,punch:0,guard:0,cure:0,shuffle:0,bullet:0,back:0,mon:0,mon2:0,mon3:0}; sunUsed=false;   // 特殊技の回数は敵ごとに回復する
  tutStep=0; tutT=turnCounter; tutDiscarded=false;   // ミジンコの案内は、1戦ごとに最初からやり直す
  introAdv=false; battleNo++;   // ミジンコの最初の2戦も「第〇戦」に数える（4戦で終わる）
  nextStageIdx=-1;
  waveAttempt=1;
  const wave=WAVES[stageIndex];
  const carriedIn=carryDamage;
  bossHp=wave.threshold;
  displayedBossHp=wave.threshold;
  let chainedKill=false;
  let finalHp=wave.threshold;
  if(carriedIn>0){
    finalHp=Math.max(0, wave.threshold-carriedIn);
    carryDamage=Math.max(0, carriedIn-wave.threshold);
    if(finalHp<=0) chainedKill=true;
    bossHp=finalHp;
  }
  lastAct=null; mountOn=false; haunt={}; jamArmed=false; score=0; displayedScore=0; atkFx={rush:false,oath:false}; if(monIs('元の身体')){ score=SKP.growAtk*growN; displayedScore=score; }   // 体質「成長」：倒した敵の数だけ、戦闘の最初の攻撃力が増える
  hostCarry=0; guardOn=false; guardQ=false; defendOn=false; disFired=0; disCount={}; disLast=null; autoQ={}; autoSeq=0; resetBattleRound();   // carryMap（スーパーコンボの連続）は次の敵にも持ち越す（月の民を倒すまでは、次の戦いには持ち越せない）
  if(comboRestricted()&&!tutorialOn()) carryMap={};   // ミジンコの間は、スーパーコンボを次の戦いへ引き継げる
  if(zombieMaxStash){ playerHpMax=zombieMaxStash; zombieMaxStash=0; }   // ゾンビ：半分にしていた最大HPを戻す
  if(zombieHalfNext){ zombieHalfNext=false; zombieMaxStash=playerHpMax; playerHpMax=Math.max(1,Math.ceil(playerHpMax/2)); }   // 蘇った次の戦いは、最大HPが半分
  playerHp=playerHpMax; hpStock=CHARACTER.hpStock||0; monAtkMult=1; wormUp=0; plAtkMult=immortalBoost?2:1; applyWormBody(); zombieRevive=false; immortalReady=monIs('不死身の魔王'); monkQ=[]; farmerHealAt=0; wallOn=false; mummyOn=false; copyN=0; armedOn=false; stoneLeft=0; buzzTurns=0; mushDmg=1; stomach=[];  // 毎戦、体力は全回復
  startBattleGoals();
  flags.forEach(f=>{ graveyard.push(...f.cards); }); graveyard.push(...stomach); stomach=[];
  renCarry=null;   // 次の戦い（敵が変わる）では、連撃を引き継がない
  flags=freshFlags();
  purgeDeleted();
  activeDeck=cleanMods(activeDeck); graveyard=cleanMods(graveyard); hand=cleanMods(hand);
  revertOrgRev(); expireSpecial();
  removeAllCurses();
  const handPersistent = hand.filter(c=>c.purchased);
  const handToRecycle = hand.filter(c=>!c.purchased);
  graveyard.push(...handToRecycle);
  hand=[];
  const persistent = activeDeck.filter(c=>c.purchased).concat(handPersistent);
  const toRecycle = activeDeck.filter(c=>!c.purchased);
  const recyclable = graveyard.filter(c=>!c.purchased);
  const poolAll=toRecycle.concat(recyclable); poolAll.forEach(c=>{ c.inDeck=deckUids.has(c.uid); });
  grandDeck.push(...poolAll.filter(c=>!c.inDeck));
  activeDeck=persistent.concat(poolAll.filter(c=>c.inDeck));
  graveyard=[];
  shuffle(grandDeck);
  activeDeck.push(...pendingRewardCards);
  pendingRewardCards=[];
  shuffle(activeDeck); addWaveCurses();
  for(let i=0;i<currentHandMax();i++){ const c=drawFromPools(); if(c) hand.push(c); }
  waveAdvancing=false; busy=false;
  waveSnapTake(); pickHowTip();
  render(); layoutHand(true);
  if(carriedIn>0){
    hint(`前の戦いの余剰ダメージ${carriedIn}が${wave.name}を襲う！`,true);
    waveAdvancing=true; busy=true;
    setTimeout(()=>{
      triggerBossAttackFX(carriedIn, ()=>{
        animateBossHp(finalHp, 550).then(()=>{
          if(chainedKill){
            unlockMonAndBelow(wave);   // 余剰ダメージで即撃破した敵も、次回から選べる
            if(isWeakBody()&&!wave.boss){ setTimeout(()=>weakBodyFinale(wave),700); return; }
            let wonNow=false;
            if(wave.immortal){
              immortalKills++;
              if(immortalKills>=IMMORTAL_KILLS_TO_WIN){
                wonNow=true;
                hint(`貫通したダメージで、ついに不死身の魔王を倒しきった…！（${immortalKills}度目）`,true);
              } else {
                hint(`貫通したダメージで不死身の魔王も即撃破！（${immortalKills}度目）`,true);
              }
            } else {
              hint(`貫通したダメージで${wave.name}も即座に撃破！`,true);
            }
            if(wonNow){
              setTimeout(()=>{
                triggerFinalBossDeathFX(()=>{
                  gameEnded=true; victory=true; showEnd('finalvictory');
                });
              }, 700);
            } else {
              setTimeout(()=>{ grantStageReward(); }, 700);
            }
          } else {
            waveAdvancing=false; busy=false;
            hint(`第${battleNo}戦：${wave.name} 出現！`);
          }
        });
      });
    }, 900);
    return;
  }
  hint(`第${battleNo}戦：${WAVES[stageIndex].name} 出現！`);
}

