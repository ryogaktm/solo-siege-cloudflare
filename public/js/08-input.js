/* ================= INPUT ================= */
function tapFlag(i){
  if(busy||gameEnded) return;
  if(pending&&pending.type==='guidance'){
    if(pending.step==='choose'||pending.step===2) return;
    resolveGuidance(i);
    return;
  }
  if(pending&&pending.type==='holy'){ resolveHolyFlag(i); return; }
  if(pending&&pending.type==='melt'){
    const f=flags[i]; if(!holyFlagCands().some(x=>x.i===i)) return hint('その旗には溶かせる呪いがありません。',true);
    f.cards=f.cards.filter(c=>!isEnemyEq(c)); f.bomb=0; f.lockedUntil=0; f.blindUntil=0; f.eater=0; f.arrow=null; delete haunt[i];
    pending=null; spec.mon++; playSfx('shuffle'); render(); hint(`🫠 溶かす：F${i+1}の呪い（敵の装備・ボム・封鎖・ワームホール・ブラインド）を溶かした！`,true); return;
  }
  if(pending&&pending.type==='sealpick'){
    if(!(pending.wipe?wipeCands():pending.bomb?bombCands():pending.minus?minusCands():sealCands()).some(c=>c.i===i)){ gameAlert(pending.wipe?'完成済みの旗には使えません。':pending.bomb?'その旗にはボムを置けません。\n（完成した旗・封鎖中の旗・すでにボムがある旗には置けません）':pending.minus?'その旗にはマイナスを付けられません。\n（完成した旗・封鎖中の旗・すでにマイナスの旗には付けられません）':'その旗は封鎖できません。\n（完成した旗・すでに封鎖されている旗は封鎖できません）'); return; }
    const hi=hand.findIndex(c=>c.uid===pending.uid); pending=null;
    if(hi<0){ render(); return; }
    doCurse(hi,i); return;
  }
  if(pending&&pending.type==='pfpick'){
    if(!pfCands().includes(i)){ gameAlert('その旗にはパニックフィールドを置けません。\n（完成した旗・封鎖された旗・3枚埋まった旗・すでにフィールドがある旗・敵の装備の旗には置けません）'); return; }
    const em=flagMonster(flags[i]);
    if(em){ em.pf=true; } else { const pf=makePanicField(); pf.accumulatedBonus=0; pf.enemyCard=false; flags[i].cards.push(pf); } spec.mon++; pending=null; lastFi=i; playSfx('place');
    hint(`🌀 パニックフィールド！ 旗${i+1}に次に置くカードの数字が逆転する。`,true); render(); return;
  }
  if(pending&&pending.type==='blindpick'){
    if(!evCands('blind').some(c=>c.i===i)){ gameAlert('その旗は煙で覆えません。\n（完成した旗・封鎖中の旗・すでに煙がある旗は対象外です）'); return; }
    flags[i].blindUntil=enemyTurn+DIS_PARAM.blindTurns; spec.mon++; pending=null; playSfx('place');
    hint(`🌫 ブラインド！ 旗${i+1}が${DIS_PARAM.blindTurns}ターンの間、黒い煙に覆われた。（敵の妨害の対象から外れる）`,true); render(); return;
  }
  if(pending&&pending.type==='skillplace'){
    const nc=pending.card, f=flags[i];
    if(!targetsFor(nc).includes(i)){ gameAlert(whyNotPlace(nc,i)||'その旗には置けません。'); return; }
    const mon0=flagMonster(f);
    let rev=''; if(nc.kind==='troop'&&mon0&&(mon0.sub==='pfield'||mon0.pf)){ nc.origValue=nc.value; nc.value=11-nc.value; rev=`（🌀革命！ ${nc.origValue}→${nc.value}。フィールドは元に戻った）`; if(mon0.sub==='pfield'){ const ix=f.cards.indexOf(mon0); if(ix>=0) f.cards.splice(ix,1); } else delete mon0.pf; }   // パニックフィールドの旗：数字が逆転する
    if(nc.kind==='troop'&&poisonOn()&&!hasAcc('antidote')&&nc.value>1){ if(nc.origValue===undefined) nc.origValue=nc.value; nc.value-=1; rev+=`（☠毒で数字が−1：${nc.value}）`; }   // 毒の呪い中：置く数字が−1（1は1のまま）
    const mon=flagMonster(f);   // 装備や敵が残っていれば、普通に置く時と同じく、そのカードで置き換えて倒す（上に積むと旗が埋まって完成しない）
    if(mon) f.cards[f.cards.indexOf(mon)]=nc; else f.cards.push(nc);
    spec.mon++; const mk=pending.mk; pending=null; lastFi=i;
    playSfx('place'); if(!mon) closeCheck(i,false);
    let defeat=null; if(mon){ defeat=resolveMonsterDefeatByRef(mon,false,i); closeCheck(i,false); }
    hint((mk==='sting'?'一刺し！赤1':'毒の牙！紫6')+'を旗に置いた。'+rev); render(); endCheck(); render();
    if(defeat) triggerMonsterDefeatFX(i,defeat); return;
  }
  if(pending) return;
  if(picked===null) return;
  const el=document.querySelector(`.hand [data-uid="${hand[picked].uid}"]`);
  playOnFlag(picked,i,el?cardVisualRect(el):null);   // 置けない時は、playOnFlagが理由をアラートで出す
}
function tapHand(idx){
  if(busy||gameEnded) return;
  if(pending&&pending.type==='discard'){ discardTap(idx); return; }
  if(pending&&pending.type==='eat'){ eatTap(idx); return; }
  if(pending&&pending.type==='swallow'){ swallowTap(idx); return; }
  if(pending&&pending.type==='spitdiscard'){ spitDiscardTap(idx); return; }
  if(pending&&pending.type==='addcard'){ addCardTap(idx); return; }
  if(pending&&pending.type==='holy'){ resolveHolyHand(idx); return; }
  if(pending&&pending.type==='duplicate'){ resolveDuplicate(idx); return; }
  if(pending&&pending.type==='split'){ resolveSplit(idx); return; }
  if(pending&&pending.type==='redye'){ resolveRedye(idx); return; }
  if(pending&&pending.type==='fusion'){ fusionTap(idx); return; }
  if(pending&&pending.type==='replace_select'){ replaceTap(idx); return; }
  if(pending) return;
  showCardInfo(idx);
}
function resolveDuplicate(idx){
  if(idx===pending.handIdx) return hint('複製カード自身は選べません。',true);
  busy=true;
  const src=hand[idx];
  const clone={...src, uid:uid(), temp:true};
  const usedIdx=pending.handIdx;
  const used=hand[usedIdx];
  const fromRect=rectOfUid(src.uid);
  hand.splice(usedIdx,1);
  graveyard.push(used);
  hand.push(clone);
  pending=null;
  advanceTurn(used);
  render(); layoutHand(false, clone.uid, fromRect);
  busy=false; endCheck(); render();
  hint('カードを複製しました。');
}

function cardVisualRect(el){
  const r=el.getBoundingClientRect();
  const cx=r.left+r.width/2, cy=r.top+r.height/2;
  const w=el.offsetWidth, h=el.offsetHeight;
  return {left:cx-w/2, top:cy-h/2, width:w, height:h};
}
function attachGuidanceCardDrag(el, cardIdx, flagIdx){
  if(el.dataset.dragBound) return;
  el.dataset.dragBound='1';
  let sx,sy,dragging=false,ghost=null,startRect=null,hoverTarget=null;
  el.addEventListener('pointerdown',e=>{
    if(busy||gameEnded) return;
    document.querySelectorAll('.dragcard').forEach(g=>g.remove());
    sx=e.clientX; sy=e.clientY; dragging=false;
    try{ el.setPointerCapture(e.pointerId); }catch(err){}
  });
  el.addEventListener('pointermove',e=>{
    if(busy) return;
    const dx=e.clientX-sx, dy=e.clientY-sy;
    if(!dragging){
      if(Math.hypot(dx,dy)<8) return;
      if(pending&&pending.type==='guidance') return;   // 誘導はタップで選ぶ（ドラッグしない）
      dragging=true;
      if(pending && pending.type==='guidance'){ pending.cardIdx=cardIdx; pending.from=flagIdx; pending.step=1; }
      startRect=cardVisualRect(el.querySelector('.pcard')||el);
      const srcCard=el.querySelector('.pcard');
      ghost=srcCard?srcCard.cloneNode(true):el.cloneNode(true);
      ghost.style.transform=''; ghost.removeAttribute('data-uid');
      ghost.classList.add('dragcard');
      ghost.style.position='fixed';
      ghost.style.left=startRect.left+'px'; ghost.style.top=startRect.top+'px'; ghost.style.width=startRect.width+'px'; ghost.style.height=startRect.height+'px';
      document.body.appendChild(ghost);
    }
    ghost.style.left=(startRect.left+dx)+'px'; ghost.style.top=(startRect.top+dy-30)+'px';
    ghost.style.display='none';
    const under=document.elementFromPoint(e.clientX,e.clientY-30);
    ghost.style.display='';
    const f=under?under.closest('.flag'):null;
    const deckBtn=under?under.closest('#deckPileBtn'):null;
    const graveBtn=under?under.closest('#gravePileBtn'):null;
    if(hoverTarget && hoverTarget.el) hoverTarget.el.classList.remove('hover','pile-hover');
    if(f && guidanceTargets(1).includes(+f.dataset.index)){
      hoverTarget={type:'flag', fi:+f.dataset.index, el:f};
      f.classList.add('hover');
    } else if(deckBtn){
      hoverTarget={type:'deck', el:deckBtn};
      deckBtn.classList.add('pile-hover');
    } else if(graveBtn){
      hoverTarget={type:'grave', el:graveBtn};
      graveBtn.classList.add('pile-hover');
    } else {
      hoverTarget=null;
    }
  });
  const finish=e=>{
    if(!dragging){
      chooseGuidanceCard(cardIdx);
      return;
    }
    dragging=false;
    if(ghost){ ghost.remove(); ghost=null; }
    const target=hoverTarget; hoverTarget=null;
    if(target){
      target.el.classList.remove('hover','pile-hover');
      if(target.type==='flag') resolveGuidance(target.fi);
      else if(target.type==='deck') discardGuidanceCard('deck');
      else if(target.type==='grave') discardGuidanceCard('grave');
    } else {
      cancelPending();
    }
  };
  el.addEventListener('pointerup',finish); el.addEventListener('pointercancel',finish);
  el.addEventListener('lostpointercapture',()=>{
    if(dragging){
      dragging=false;
      if(ghost){ ghost.remove(); ghost=null; }
      if(hoverTarget && hoverTarget.el){ hoverTarget.el.classList.remove('hover','pile-hover'); hoverTarget=null; }
      cancelPending();
    }
  });
}
let dbgGrab='';
function attachDrag(el){
  let sx,sy,dragging=false,ghost=null,startRect=null,hoverFlag=null,hoverGrave=null,idx=-1;
  el.addEventListener('pointerdown',e=>{
    if(busy||gameEnded||(pending&&pending.type!=='discard'&&pending.type!=='duplicate'&&pending.type!=='holy'&&pending.type!=='split'&&pending.type!=='redye'&&pending.type!=='replace_select'&&pending.type!=='fusion'&&pending.type!=='eat'&&pending.type!=='swallow'&&pending.type!=='spitdiscard'&&pending.type!=='addcard')) return;
    idx=hand.findIndex(c=>c.uid===el.dataset.uid); if(idx<0) return;
    try{ dbgGrab=((el.querySelector('.corner')||{}).textContent||'?')+'→'+dbgCardStr(hand[idx])+'(#'+idx+')'; }catch(_){}
    document.querySelectorAll('.dragcard').forEach(g=>g.remove());
    sx=e.clientX; sy=e.clientY; dragging=false; el.setPointerCapture(e.pointerId);
    if(!pending) document.getElementById('gravePileBtn').classList.add('pile-ready');
  });
  el.addEventListener('pointermove',e=>{
    if(idx<0||busy) return;
    const dx=e.clientX-sx, dy=e.clientY-sy;
    if(!dragging){
      if(Math.hypot(dx,dy)<8) return;
      if(pending) return;
      const c=hand[idx];
      dragging=true; picked=idx; anyDragActive=true; render();
      startRect=cardVisualRect(el);
      ghost=el.cloneNode(true);
      ghost.style.transform=''; ghost.removeAttribute('data-uid');
      ghost.classList.add('dragcard'); ghost.classList.remove('picked','dim');
      ghost.style.left=startRect.left+'px'; ghost.style.top=startRect.top+'px'; ghost.style.width=startRect.width+'px'; ghost.style.height=startRect.height+'px';
      document.body.appendChild(ghost); el.classList.add('ghost');
    }
    ghost.style.left=(startRect.left+dx)+'px'; ghost.style.top=(startRect.top+dy-30)+'px';
    ghost.style.display='none';
    let under=document.elementFromPoint(e.clientX,e.clientY-30);
    if(!under || !under.closest('.flag')){
      const alt=document.elementFromPoint(e.clientX,e.clientY);
      if(alt && alt.closest('.flag')) under=alt;
    }
    let gb=under?under.closest('#gravePileBtn'):null;
    if(!gb && !(under&&under.closest('.flag')) && inGraveZone(e.clientX,e.clientY)) gb=document.getElementById('gravePileBtn');
    if(hoverGrave&&hoverGrave!==gb) hoverGrave.classList.remove('pile-hover');
    hoverGrave=gb; if(gb) gb.classList.add('pile-hover');
    ghost.style.display='';
    const f=under?under.closest('.flag'):null;
    if(hoverFlag&&hoverFlag!==f) hoverFlag.classList.remove('hover');
    hoverFlag=(f&&f.classList.contains('drop-ok'))?f:null;
    if(hoverFlag) hoverFlag.classList.add('hover');
  });
  const finish=e=>{
    if(idx<0) return;
    document.getElementById('gravePileBtn').classList.remove('pile-ready');
    if(!dragging){ const i=idx; idx=-1; tapHand(i); return; }
    dragging=false; const i=idx; idx=-1;
    el.classList.remove('ghost');
    try{
      if(hoverGrave){
        hoverGrave.classList.remove('pile-hover'); hoverGrave=null;
        ghost.remove(); ghost=null; picked=null;
        if(!discardDraw(i)){ render(); layoutHand(false); }
      } else if(hoverFlag){ const fi=+hoverFlag.dataset.index; hoverFlag.classList.remove('hover');
        const gr=cardVisualRect(ghost); ghost.remove(); ghost=null;
        if(!playOnFlag(i,fi,gr)){ picked=null; render(); layoutHand(false); }
      } else {
        try{ ghost.style.display='none'; let u=document.elementFromPoint(e.clientX,e.clientY-30); if(!u||!u.closest('.flag')) u=document.elementFromPoint(e.clientX,e.clientY); ghost.style.display=''; const fl=u&&u.closest('.flag'); if(fl&&fl.dataset.index!==undefined){ if(!yakuRingBreakAsk(hand[i],+fl.dataset.index)){ const why=whyNotPlace(hand[i],+fl.dataset.index); if(why) gameAlert(why); } } }catch(er){}   // 置けない旗に落とした時は、理由を出す
        ghost.style.transition='left .25s, top .25s, transform .25s'; ghost.style.left=startRect.left+'px'; ghost.style.top=startRect.top+'px'; ghost.style.transform='none';
        const g=ghost; ghost=null; setTimeout(()=>g.remove(),250);
        picked=null; render(); layoutHand(false);
      }
    } finally {
      if(ghost){ ghost.remove(); ghost=null; }
      hoverFlag=null; if(hoverGrave){hoverGrave.classList.remove('pile-hover');hoverGrave=null;} anyDragActive=false;
    }
  };
  el.addEventListener('pointerup',finish); el.addEventListener('pointercancel',finish);
}

document.getElementById('cardInfoBg').addEventListener('click', e=>{ if(e.target.id==='cardInfoBg') closeCardInfo(); });
document.getElementById('ciClose').onclick=()=>closeCardInfo();
document.getElementById('ciPrimary').onclick=()=>{
  if(pending || busy) return;
  const idx=infoIdx, c=hand[idx]; closeCardInfo();
  if(!c) return;
  if(nullOn() && c.kind==='tactics' && !isCurse(c) && c.type!=='blank'){ hint(`🚫 無効の呪いで軍師カードの効果が無効（あと${dis.nullUntil-turnCounter}ターン）。`,true); return; }
  useTacticByIdx(idx,c);
};
document.getElementById('cancelPendingBtn').onclick=cancelPending;
document.getElementById('confirmPendingBtn').onclick=()=>{
  if(pending && pending.type==='discard') confirmDiscard();
  else confirmReplace();
};
function useTacticByIdx(idx,c){   // 手札のカードを発動する（軍師カード・呪い・装備など）
  if(c.type==='scout'){ useScout(idx); }
  else if(c.type==='shuffle'){ useShuffle(idx); }
  else if(c.type==='rehire'){ useRehire(idx); }
  else if(c.type==='guidance'){ useGuidance(idx); }
  else if(c.type==='inspire'){ useInspire(idx); }
  else if(c.type==='plead'){ usePlead(idx); }
  else if(c.type==='defend'){ useDefend(idx); }
  else if(c.type==='revolution'){ useRevolution(idx); }
  else if(c.type==='allshuffle'){ useAllShuffle(idx); }
  else if(c.type==='orgrev'){ useOrgRev(idx); }
  else if(c.type==='split'){ useSplit(idx); }
  else if(c.type==='redye'){ useRedye(idx); }
  else if(c.type==='conscript'){ useConscript(idx); }
  else if(c.type==='reinforce'){ useReinforce(idx); }
  else if(c.type==='promote'){ usePromote(idx); }
  else if(c.type==='bribe'){ useBribe(idx); }
  else if(isCurse(c)){ useCurse(idx); }
  else if(c.type==='blank'){ discardDraw(idx); }
  else if(c.type==='holy'){ useHoly(idx); }
  else if(c.type==='duplicate'){ useDuplicate(idx); }
  else if(c.type==='fusion'){ useFusion(idx); }
  else if(c.sub==='necro'){ useNecromancer(idx); }
  else {
    if(targetsFor(c).length===0){ hint('置ける場所がありません。',true); return; }
    picked=idx; render(); layoutHand(false);
  }
}
function showConfirm(message, onYes, onNo){
  document.getElementById('confirmMsg').textContent=message;
  document.getElementById('confirmModal').style.display='flex';
  const yesBtn=document.getElementById('confirmYes');
  const noBtn=document.getElementById('confirmNo');
  const cleanup=()=>{ document.getElementById('confirmModal').style.display='none'; yesBtn.onclick=null; noBtn.onclick=null; };
  yesBtn.onclick=()=>{ cleanup(); onYes(); };
  noBtn.onclick=()=>{ cleanup(); if(onNo) onNo(); };
}
document.getElementById('giveupBtn').onclick=()=>{
  if(gameEnded) return;
  showConfirm('ここでギブアップしますか？現在の記録がそのまま結果になります。', ()=>{
    gameEnded=true; victory=false;
    setTimeout(()=>showEnd('giveup'), 0);
  });
};
document.getElementById('menuToTitleBtn').onclick=()=>{
  document.getElementById('menuPanel').style.display='none';
  showConfirm('タイトルへ戻りますか？「つづきから」で続きを遊べます。', ()=>{
    stopBgm();
    try{ saveGame(); }catch(e){}
    window.__onTitle=true;
    document.getElementById('appRoot').style.display='none';
    document.getElementById('charScreen').style.display='none';
    updateTitleHs();
    document.getElementById('titleScreen').style.display='flex'; document.body.classList.remove('rain-on');
    try{ refreshResumeBtn(); }catch(e){}
  });
};
let slotStash=null;
function slotBack(){ if(!slotStash) return; spec[slotStash.key||'mon2']=spec.mon; spec.mon=slotStash.n; CHARACTER.monSkill=slotStash.ms; slotStash=null; }
function specUse(kind){
  if(gameEnded||busy||pending||waveAdvancing) return;
  slotBack();   // 合体の2つ目の技を使いかけて（払えない等で）止まっていたら、先に元へ戻す（戻さないと1つ目の技が2つ目と同じになる）
  if(kind==='mon'&&CHARACTER.monSkill&&CHARACTER.monSkill.kind==='swallow'&&stomach.length){ monSkillUse(); return; }   // 吐き出すのは回数を使わない
  if(specRemain(kind)<=0) return;
  if(kind==='mon'){ monSkillUse(); return; }
  if(kind==='mon2'){ if(!CHARACTER.monSkillB) return; slotStash={ms:CHARACTER.monSkill,n:spec.mon,key:'mon2'}; CHARACTER.monSkill=CHARACTER.monSkillB; spec.mon=spec.mon2||0; monSkillUse(); return; }
  if(kind==='mon3'){ if(!CHARACTER.monSkillC) return; slotStash={ms:CHARACTER.monSkill,n:spec.mon,key:'mon3'}; CHARACTER.monSkill=CHARACTER.monSkillC; spec.mon=spec.mon3||0; monSkillUse(); return; }   // 合体の2つ目の特殊技：1つ目の枠に入れ替えて使い、終わったら戻す
  if(kind==='beg'){
    const ks=Object.keys(enemySched).map(Number).filter(t=>t>enemyTurn).sort((a,b)=>a-b);
    if(!ks.length){ hint('この先に特殊攻撃はない。',true); return; }
    const ev=enemySched[ks[0]]; delete enemySched[ks[0]]; spec.beg++;
    hint(`命乞い成功！次の特殊攻撃（${EVENT_INFO[ev].label}）をパスした。`); playSfx('shuffle');
  } else if(kind==='cure'){
    const sealed=flags.filter(f=>isLocked(f)).length;
    const isDisC=c=>['curse_bomb','curse_dark','curse_minus','curse_null','curse_wipe'].includes(c.type)||isEnemyEq(c);
    const dn=hand.filter(isDisC).length+flags.filter(f=>!f.closed&&f.cards.some(isEnemyEq)).length, dOn=Object.keys(haunt).length>0||disGuardOn()||(dis.halfColor&&enemyTurn<dis.halfUntil)||disDarkOn()||nullOn()||poisonOn()||dis.halfNext||flags.some(f=>f.bomb);
    if(poisonPer<=0 && sealed===0 && !dn && !dOn){ hint('毒も封鎖も妨害も受けていないので、薬は不要です。',true); return; }
    const was=[poisonPer>0?'毒':'', sealed>0?'封鎖':'', (dn||dOn)?'妨害':''].filter(Boolean).join('と');
    haunt={}; poisonPer=0; flags.forEach(f=>{ f.lockedUntil=0; f.bomb=0; if(!f.closed) f.cards=f.cards.filter(c=>!isEnemyEq(c)); }); spec.cure++;
    dis.guardUntil=0; dis.halfUntil=0; dis.darkUntil=0; dis.nullUntil=0; dis.poisonUntil=0; dis.venomUntil=0; dis.halfNext=false; syncGuardFx();   // 防御・色半減・暗闇・無効を解除し、手札の妨害カードと旗の呪いの装備も消す
    { const before=hand.length; hand=hand.filter(c=>!isDisC(c)); autoRefill(before-hand.length); }
    hint(`薬を使った！${was}が消えた。`); playSfx('shuffle');
  } else if(kind==='back'){
    if(!turnBackDo()){ hint('戻れるターンがありません。',true); return; }
    spec.back++; hint('⏳ 時戻し！ 1ターン前に戻った。'); playSfx('shuffle');
  } else if(kind==='bullet'){
    if(bulletLeft>0){ gameAlert(`バレットタイムは連続では使えません。\n今のバレットタイムが終わる（あと${bulletLeft}ターン）まで待ってください。`); playSfx('warn'); return; }
    bulletLeft=5; enemyFreeze+=5; spec.bullet++;
    hint('⏱ バレットタイム！5ターンの間、時間が止まる（敵も、ターンも進まない）。'); playSfx('shuffle');
  } else if(kind==='guard'){
    if(guardOn) return;
    guardOn=true; spec.guard++;
    hint('防御！次に受けるHPのダメージが半分になる。'); playSfx('place');
  } else if(kind==='punch'){   // 殴る：敵の攻撃力の上昇率を10ターン半分に抑える
    const PS=CHARACTER.monSkillP||CHARACTER.monSkill, T0=(PS&&PS.slow)||SLOW_TURNS;
    slowWins.push([enemyTurn,enemyTurn+T0]); dlog('action',{name:'punch_slow'});
    const D=(PS&&PS.dmg)||50; spec.punch++;   // ダメージはそのまま（コボルト100／ほか50）に、攻撃力の上昇抑制をプラス
    strikeBoss(Math.min(D,bossHp), `👊 殴った！ 敵に${D}ダメージ。さらに${T0}ターンの間、敵の攻撃力の上昇が半分になった。`, 'punch', D); return;
  }
  dlog('action',{name:'spec_'+kind});
  render();
}
function strikeBoss(dmg,text,name,raw){   // raw＝敵のHPで切り捨てる前の本当のダメージ（次の敵のジャンプには、こちらを使う）
  busy=true; lastDealt=raw!=null?Math.max(0,raw-bossHp):Math.max(0,dmg-Math.max(0,bossHp-dmg)); lastPower=Math.max(0,raw!=null?raw:dmg); bossHp=Math.max(0,bossHp-dmg);
  hint(text); playSfx('equipment');
  dlog('action',{name:name,eHpAfter:bossHp});
  const killed=bossHp<=0;
  if(killed){ try{ saveGame(true); }catch(e){} }
  triggerBossAttackFX(dmg,()=>{ animateBossHp(bossHp,500).then(()=>{
    if(killed){ waveAdvancing=true; fighterKO('monster'); setTimeout(()=>finishWaveOutcome(true,WAVES[stageIndex]),MON_KO_MS); }
    else { busy=false; render(); }
  }); });
  render();
}
const wormCost=n=>{ let r=hasWormBody()?Math.max(1,Math.ceil(n/2)):n; if(hasAcc('saving_anklet')) r=Math.max(1,r-ACC_NEW.anklet*accX()); return r; };   // ミミズの特異体質：スーパーコンボを払う技のコストが1減る（もともと1ならそのまま1）
function scPay(col,min,loss){   // スーパーコンボを払う（足りなければ払わずに false）
  min=wormCost(min); const loss0=loss; loss=v=>wormCost(loss0(v));
  const v=CHARACTER.combo?(carryNext()[col]||0):(carryMap[col]||0);   // 盤面で揃った役のコンボも、使える（一個揃った時点で払える）
  if(v<min){ gameAlert(`${CNAME[col]}のスーパーコンボが${min}以上ないと使えません。\n（いま${v}）`); return false; }
  const pay=loss(v), have=carryMap[col]||0, t=Math.min(have,pay), nv=have-t; if(nv>=1) carryMap[col]=nv; else delete carryMap[col];
  if(pay-t>0) scSpent[col]=(scSpent[col]||0)+(pay-t);   // 足りない分は、盤面の役のコンボから払う
  return true;
}
const moonLog=new Map();   // 月光で変えたカードの元の姿（uid→元）。カードの複製などで moonOrig が消えても、戦いが終わったら必ず戻せるように別に持つ
function moonConvert(c){   // 月光：数字カードに変える（戦いが終わると元に戻る）。もとから数字のカードは、点数2倍の印だけ付く
  if(c.kind==='troop'){ c.moon=true; return; }
  if(c.moonOrig) return;
  const o={...c}; delete o.moonOrig; try{ if(c.uid!=null&&!moonLog.has(c.uid)) moonLog.set(c.uid,{...o}); }catch(e){}
  Object.keys(c).forEach(k=>{ if(k!=='uid') delete c[k]; });
  Object.assign(c,{kind:'troop',color:GAME_COLORS[Math.floor(Math.random()*GAME_COLORS.length)],value:1+Math.floor(Math.random()*10),moon:true,moonOrig:o});
}
function moonClear(){ try{ [activeDeck,grandDeck,hand,graveyard,stomach,pendingRewardCards,...flags.map(f=>f.cards)].forEach(arr=>{ if(arr) arr.forEach(c=>{ if(!c) return; if(c.moonOrig){ const o=c.moonOrig; Object.keys(c).forEach(k=>{ if(k!=='uid') delete c[k]; }); Object.assign(c,o); } delete c.moon; }); }); }catch(e){}
  try{ if(moonLog.size){ [activeDeck,grandDeck,hand,graveyard,stomach,pendingRewardCards,...flags.map(f=>f.cards)].forEach(arr=>{ if(arr) arr.forEach(c=>{ if(c&&c.uid!=null&&moonLog.has(c.uid)&&c.kind==='troop'&&moonLog.get(c.uid).kind!=='troop'){ const o=moonLog.get(c.uid); Object.keys(c).forEach(k=>{ if(k!=='uid') delete c[k]; }); Object.assign(c,o); } }); }); } moonLog.clear(); }catch(e){}
}
function possessRevert(){
  if(!possessOrig) return;
  Object.assign(CHARACTER,possessOrig); possessOrig=null; possessUntil=0;
  try{ hint(`👻 憑依が解けて、${CHARACTER.name}に戻った。`,true); render(); }catch(e){}
}
function possessPick(){   // 仲間にしているモンスターの中から1体選んで、3ターンの間変身する
  const cur=CHARACTER.mon, names=unlockedMons();
  const L=names.map(n=>WAVES.find(x=>x.id===n&&!x.boss)).filter(w=>w&&w.id!==cur&&MON_SKILL[dispName(w.id)]&&!['ミジンコ','ミジンコリーダー','ミジンコキング'].includes(w.id));
  if(!L.length){ hint('変身できる仲間がいません。',true); return; }
  const have=(carryMap.purple||0); if(have<MONSK.possessCost){ hint(`紫のスーパーコンボが${MONSK.possessCost}以上必要です。（今は${have}）`,true); return; }
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">👻 憑依</div><div class="reward-sub" style="margin:4px 0 8px">変身する仲間を選ぼう（${MONSK.possessTurns}ターン）</div><div id="psList" style="display:grid;grid-template-columns:repeat(3,1fr);gap:6px;max-height:50vh;overflow-y:auto"></div><button class="btn ghost" id="psNo" style="margin-top:10px;width:100%">やめる</button></div>`;
  document.body.appendChild(bg);
  const G=bg.querySelector('#psList');
  L.forEach(w=>{ const b=document.createElement('button'); b.className='btn ghost'; b.style.cssText='display:flex;flex-direction:column;align-items:center;gap:2px;padding:6px 2px;font-size:11px';
    let spr=''; try{ spr=spriteSVG(monSprKey(w),34,''); }catch(e){}
    b.innerHTML=`${spr}<span>${dispName(w.id)}</span>`;
    b.onclick=()=>{ bg.remove(); if(gameEnded||busy) return;
      if(!scPay('purple',MONSK.possessCost,()=>MONSK.possessCost)) return;
      const idx=WAVES.indexOf(w), nc=makeMonChar(idx);
      if(!possessOrig) possessOrig={name:CHARACTER.name,mon:CHARACTER.mon,monIdx:CHARACTER.monIdx,monSkill:CHARACTER.monSkill,sp:CHARACTER.sp,mon2:CHARACTER.mon2,monIdx2:CHARACTER.monIdx2,monSkillB:CHARACTER.monSkillB,mon3:CHARACTER.mon3,monIdx3:CHARACTER.monIdx3,monSkillC:CHARACTER.monSkillC,monOwner:CHARACTER.monOwner,monSkillP:CHARACTER.monSkillP};
      Object.assign(CHARACTER,{name:nc.name,mon:nc.mon,monIdx:nc.monIdx,monSkill:nc.monSkill,sp:nc.sp,mon2:null,monIdx2:undefined,monSkillB:null,mon3:null,monIdx3:undefined,monSkillC:null,monOwner:undefined,monSkillP:null});
      possessUntil=turnCounter+MONSK.possessTurns; spec.mon++;
      hint(`👻 憑依！ ${nc.name}に変身した。（${MONSK.possessTurns}ターン）`,true); playSfx('combo'); dlog('action',{name:'monskill_possess',to:nc.name}); render(); };
    G.appendChild(b); });
  bg.querySelector('#psNo').onclick=()=>bg.remove();
}
const MONSC={clean:['green',()=>MONSK.orcCost], copy:['yellow',()=>MONSK.copyBase*Math.pow(2,copyN)], treasure:['purple',()=>MONSK.mummyCost], armed:['red',()=>MONSK.armedCost], possess:['purple',()=>MONSK.possessCost], stone:['purple',()=>MONSK.stoneCost], fire:['red',()=>MONSK.gargoyleCost], revive:['green',()=>MONSK.zombieCost], giant:['green',()=>MONSK.trollCost], moon:['yellow',()=>MONSK.moonCost]};   // スーパーコンボを使う特殊技：ボタンに「マーク×数」を出す
function monSkill2(m){   // 21〜28の特殊技。使えた時だけ true（回数を1つ使う）
  const k=m.kind;
  if(k==='clean'){
    if(!hand.some(isEnemyCard)){ hint('手札に妨害札がありません。',true); return false; }
    if(!scPay('green',MONSK.orcCost,()=>MONSK.orcCost)) return false;
    const before=hand.length; hand=hand.filter(c=>!isEnemyCard(c)); const gone=before-hand.length; autoRefill(gone);
    hint(`🧹 きれい好き！ 手札の妨害札を${gone}枚消した。`,true); playSfx('shuffle'); layoutHand(false);
  } else if(k==='copy'){
    const cost=MONSK.copyBase*Math.pow(2,copyN);
    if(!scPay('yellow',cost,()=>cost)) return false;
    giveHandCard({kind:'tactics',...TACTICS.find(t=>t.type==='duplicate'),uid:uid(),temp:true}); copyN++;
    hint(`🪞 模造品！ 複製カードが手札に来た。（黄色−${cost}／次は−${MONSK.copyBase*Math.pow(2,copyN)}）`,true); playSfx('combo');
    dlog('action',{name:'monskill_copy',cost}); render(); layoutHand(false); return true;   // 回数は使わない（コンボがある限り何度でも）
  } else if(k==='moon'){
    if(!scPay('yellow',MONSK.moonCost,()=>MONSK.moonCost)) return false;
    const n=(hasAcc('clairvoyant')?20:10); let cnt=0;
    [...hand,...activeDeck.slice(-n)].forEach(c=>{ if(c){ moonConvert(c); cnt++; } });
    hint(`🌕 月光！ 手札と予測レーンの${cnt}枚が数字カードになった。置くと点数が2倍！`,true); playSfx('combo'); layoutHand(false);
  } else if(k==='giant'){
    if(!scPay('green',MONSK.trollCost,()=>MONSK.trollCost)) return false;
    addScore(MONSK.trollAtk); hint(`💪 大巨漢！ 攻撃力が${fmtCompact(MONSK.trollAtk)}上がった。`,true); playSfx('combo');
  } else if(k==='armed'){
    if(armedOn){ hint('すでに完全武装しています。',true); return false; }
    if(!scPay('red',MONSK.armedCost,()=>MONSK.armedCost)) return false;
    armedOn=true; hint('🛡 完全武装！ このwaveの間、武器カードの攻撃力が2倍になる。',true); playSfx('combo');
  } else if(k==='stone'){
    if(stoneLeft>0){ hint('すでに石化させています。',true); return false; }
    if(!scPay('purple',MONSK.stoneCost,()=>MONSK.stoneCost)) return false;
    stoneLeft=MONSK.stoneTurns; hint(`🗿 石化！ ${MONSK.stoneTurns}ターンの間、敵の攻撃力の上昇と妨害が止まる。`,true); playSfx('combo');
  } else if(k==='treasure'){
    if(mummyOn){ hint('すでに財宝を掘り当てています。',true); return false; }
    if(!scPay('purple',MONSK.mummyCost,()=>MONSK.mummyCost)) return false;
    mummyOn=true; hint('🏺 過去の財宝！ この戦いで手に入るお金が2倍になる。',true); playSfx('combo');
  } else if(k==='fire'){
    if(!(bossHp>0)) return false;
    if(!scPay('red',MONSK.gargoyleCost,()=>MONSK.gargoyleCost)) return false;
    const D=Math.max(1,Math.floor(bossHp*MONSK.gargoyleHp)); spec.mon++;
    strikeBoss(Math.min(D,bossHp),`🔥 ファイアブレス！ 敵のHPを3分の1（${fmtCompact(D)}）減らした。`,'fire',D); return true;
  } else if(k==='revive'){
    if(zombieRevive){ hint('すでに蘇りの準備ができています。',true); return false; }
    if(!scPay('green',MONSK.zombieCost,()=>MONSK.zombieCost)) return false;
    zombieRevive=true; hint('🧟 蘇りの準備ができた！ HPが0になっても半分で生き返る。',true); playSfx('combo');
  } else if(k==='charge'){
    monkQ.push(MONSK.monkHalf,MONSK.monkBoost); hint('🧘 ためる！ 次の攻撃は半分、その次の攻撃は2倍になる。',true); playSfx('shuffle');
  } else if(k==='coin'){
    if(coinUsed>=MONSK.samuraiMax){ hint(`銭投げは、ゲームを通して${MONSK.samuraiMax}回までです。`,true); return false; }
    if(!(gold>0)){ hint('所持金がありません。',true); return false; }
    if(!(bossHp>0)) return false;
    const D=gold*MONSK.samuraiMul, g0=gold; gold=0; coinUsed++; spec.mon++;
    strikeBoss(Math.min(D,bossHp),`🪙 銭投げ！ ${g0}G を投げて、敵に${fmtCompact(D)}ダメージ。`,'coin',D); try{ saveGame(); }catch(_){} return true;
  } else if(k==='harvest'){
    if(farmerHealAt){ hint('すでに収穫祭の準備ができています。',true); return false; }
    farmerHealAt=turnCounter+1; hint(`🌾 収穫祭！ 次のターンに、体力が${MONSK.farmerHeal}回復する。`,true); playSfx('combo');
  }
  spec.mon++; dlog('action',{name:'monskill_'+k}); render(); if(k==='copy') layoutHand(false); return true;   // 複製カードが手札に増えた時は、手札を並べ直す（並べ直さないと、新しいカードが重なって見えない）
}
function monSkillUse(){
  const m=CHARACTER.monSkill; if(!m) return;
  if(SKFN[m.kind]){ skUse(m); return; }
  if(m.kind==='melt'){ if(holyFlagCands().length===0) return hint('溶かせる呪いが、どの旗にもありません。',true); busy=false; pending={type:'melt'}; playSfx('combo'); render(); hint('🫠 溶かす！ 呪いを溶かしたい旗をタップ'); }
  else if(m.kind==='cell'){ playerHp=Math.max(1,Math.ceil(playerHp/2)); plAtkMult*=0.5; hpStock++; spec.mon++; hint(`🧫 細胞分裂！体力と攻撃力が半分になり、体力ストックが1増えた！（ストック${hpStock}）`,true); playSfx('combo'); dlog('action',{name:'cell_split',stock:hpStock}); try{ saveGame(); }catch(_){} }
  else if(m.kind==='bash'){
    const hit=Math.random()<bashRateNow; spec.mon++;
    if(!hit){ hint(`🪓 斧で攻撃…外れた！（命中率${Math.round(bashRateNow*100)}％／次のダメージは${fmtCompact(bashDmg)}のまま）`,true); playSfx('warn'); render(); return; }
    const D=bashDmg, bm=bashMulNow(), wasZero=(D<=0); bashRateNow=Math.max(DIS_PARAM.bashRateMin,bashRateNow-DIS_PARAM.bashHitDown); bashRateHist.push(bashRateNow); if(bashRateHist.length>30) bashRateHist.shift(); /* 当たると命中率が10％下がる（外れたら据え置き） */ bashDmg=wasZero?DIS_PARAM.bashBase:Math.min(Math.round(bashDmg*bm),1e15); /* 0になった攻撃を撃ち終えたら、初期値（200）に戻る */ bashHist.push(bashDmg); if(bashHist.length>30) bashHist.shift();
    strikeBoss(Math.min(D,bossHp), `🪓 斧で攻撃！ 命中！ 敵に${fmtCompact(D)}ダメージ。${wasZero?`攻撃力が初期値の${fmtCompact(bashDmg)}に戻った。`:`攻撃力が${fmtCompact(bashDmg)}に上がった！（×${Math.round(bm*100)/100}）`} 命中率が${Math.round(bashRateNow*100)}％に下がった。`, 'bash', D); return;
  }
  else if(m.kind==='jam'){
    const jt=nextDisTurn(); if(jt==null){ hint('この先に妨害の予定がありません。',true); return; }   // 消す相手がいない時は、使わずに済む
    const jty=enemySched[jt]; spec.mon++;
    if(Math.random()<DIS_PARAM.jamRate){ delete enemySched[jt]; if(FLAG_EVS.includes(jty)) takeAutoPlan(jty); hint(`🔇 行動封じ成功！ 次の妨害（${(EVENT_INFO[jty]||{}).label||jty}）が消えた！`,true); playSfx('combo'); }
    else { hint('🔇 行動封じは効かなかった…（特殊技の回数が残っていれば、もう一度使える）',true); playSfx('warn'); }
    render(); return;
  }
  else if(m.kind==='spider'){
    if(!(playerHp>bossHp)){ hint('捕食できない…自分のHPが敵より多くないと使えない。',true); return; }
    spec.mon++; strikeBoss(bossHp,'捕食！敵を丸ごと食べた。','spider'); return;
  }
  else if(m.kind==='trick'){
    if((spec.mon||0)>=1){ gameAlert('トリックオアトリートは、1回の戦いで1回しか使えません。'); return; }
    showConfirm('🎃 トリックオアトリート！\n2分の1で敵が死に、2分の1で自分が死にます。\n（1回の戦いで1回だけ。ふんばるピアスなどでも防げません）\n使いますか？',()=>{
      if(gameEnded||busy) return;
      spec.mon++;
      if(Math.random()<0.5){ strikeBoss(bossHp,'🎃 トリックオアトリート！ お菓子がもらえず、いたずらが炸裂した…敵が倒れた！','trick_win'); }
      else {
        gameEnded=true; busy=true; playerHp=0; screenShake(); renderBattle();
        hint('🎃 トリックオアトリート！ いたずらは自分に返ってきた…自分が倒れた。',true); playSfx('warn'); dlog('action',{name:'trick_lose'});
        setTimeout(()=>triggerDefeatFX(()=>{ playerLost(0); }), 700);
      }
    });
    return;
  }
  else if(m.kind==='top'){
    if(topUsed){ gameAlert('首席アタックは、1回のゲームに1回しか使えません。'); return; }
    topUsed=true; spec.mon++;
    const drop=hand.filter(c=>!isEnemyCard(c));   // 呪い・敵のカードも、ペナルティなしでそのまま10に書き換わる（墓地へは行かず消える）
    graveyard.push(...drop.filter(c=>!c.temp));
    const n=Math.max(1,currentHandMax()); hand=[];
    const got=[]; for(let i=0;i<n;i++){ const c={kind:'troop',color:GAME_COLORS[Math.floor(Math.random()*GAME_COLORS.length)],value:10,uid:uid(),temp:true}; hand.push(c); got.push(CNAME[c.color]); }
    hint('🎓 首席アタック！ 手札がすべて「10」になった！（'+got.join('・')+'）このゲームでは、もう使えない。',true); playSfx('combo'); dlog('action',{name:'top_attack',got});
    render(); layoutHand(false); try{ saveGame(); }catch(_){}
    return;
  }
  else if(['clean','copy','armed','stone','moon','giant','treasure','fire','revive','charge','coin','harvest'].includes(m.kind)){ if(!monSkill2(m)) return; }
  else if(m.kind==='possess'){ possessPick(); return; }
  else if(m.kind==='gold'){ gold+=100; spec.mon++; hint('コガネモチ！100G手に入れた。',true); playSfx('combo'); try{ saveGame(); }catch(_){} }
  else if(m.kind==='buzz'){ buzzTurns=BUZZ_TURNS; spec.mon++; hint(`ブーン！体が分身して光った。${BUZZ_TURNS}ターンの間、ダメージを受けても50％で無傷になる…（外れるとHPが0）`,true); playSfx('warn'); }
  else if(m.kind==='pfsk'){
    if(!pfCands().length){ hint('パニックフィールドを置ける旗がありません。',true); return; }
    pending={type:'pfpick'}; picked=null; render(); hint('パニックフィールドを置く旗をタップしてください。（やめるなら✕キャンセル）',true); return;
  }
  else if(m.kind==='blind'){
    if(!evCands('blind').length){ hint('煙を置ける旗がありません。',true); return; }
    pending={type:'blindpick'}; picked=null; render(); hint('煙で覆う旗をタップしてください。（やめるなら✕キャンセル）',true); return;
  }
  else if(m.kind==='sting'||m.kind==='fang'){   // 手札を通さず、旗に直接置く
    const nc=m.kind==='sting'?{kind:'troop',color:'red',value:1,uid:uid(),temp:true}:{kind:'troop',color:'purple',value:6,uid:uid(),temp:true};
    const nm=m.kind==='sting'?'一刺し！赤の1':'毒の牙！紫の6';
    if(!targetsFor(nc).length){ hint('置ける旗がありません。',true); return; }
    pending={type:'skillplace',card:nc,mk:m.kind}; picked=null; render();
    hint(nm+'を置く旗をタップしてください。（やめるなら✕キャンセル）',true); return;
  }
  else if(m.kind==='swallow'){
    if(stomach.length){
      hand.push(...stomach.splice(0)); pending={type:'spitdiscard'}; hint('吐き出した！手札から捨てるカードを1枚タップしてください。（吐き出したカードも選べます）'); playSfx('shuffle'); dlog('action',{name:'monskill_spit'}); render(); layoutHand(false); return;
    }
    if(!hand.length){ hint('飲み込めるカードがありません。',true); return; }
    pending={type:'swallow'}; render(); hint('飲み込むカードをタップしてください。'); return;
  }
  else if(m.kind==='eat'){
    if(!hand.length){ hint('食べられるカードがありません。',true); return; }
    pending={type:'eat'}; render(); hint('食べるカードをタップしてください。'); return;
  }
  dlog('action',{name:'monskill_'+m.kind}); render();
}
function addCardTap(idx){
  const c=hand[idx]; if(!c||!pending||pending.type!=='addcard') return;
  const nc=pending.card, nm=pending.nm;
  hand.splice(idx,1); graveyard.push(c); hand.push(nc); spec.mon++; pending=null;
  hint(nm+'が手札に加わった。'); playSfx('combo'); render(); try{ layoutHand(false, nc.uid, null); }catch(_){}
  try{ saveGame(); }catch(_){}
}
function spitDiscardTap(idx){
  const c=hand[idx]; if(!c) return;
  hand.splice(idx,1); graveyard.push(c); pending=null;
  hint('カードを1枚捨てた。'); playSfx('shuffle'); render(); layoutHand(false);
}
function swallowTap(idx){
  const c=hand[idx]; if(!c) return;
  hand.splice(idx,1); stomach.push(c); spec.mon++; pending=null;
  const refilled=autoRefill(1);   // 飲み込んだ分、新しいカードを1枚引く（ほかの行動と同じ）
  hint('丸のみ！カードを飲み込んだ。もう一度押すと吐き出せる。'); playSfx('shuffle'); render(); layoutHand(false, refilled[0]&&refilled[0].uid, refilled[0]&&refilled[0].fromRect);
}
function eatTap(idx){
  const c=hand[idx]; if(!c) return;
  hand.splice(idx,1); graveyard.push(c); healPlayer(50); spec.mon++; pending=null;
  const nc=drawFromPools(); if(nc) hand.push(nc);   // 食べた分、新しいカードを1枚引く
  hint('悪食！カードを食べて体力が50回復し、新しいカードを引いた。'); playSfx('shuffle'); render(); layoutHand(false);
}
function bindSpecTap(id,kind){ const el=document.getElementById(id); if(!el) return; let t=0;
  const go=()=>{ if(Date.now()-t<500) return; t=Date.now(); openSpecModal(kind); };   // 画面を触った時（click が来ない端末でも動くように touchend でも受ける）
  el.addEventListener('click',go);
  let sx=0,sy=0; el.addEventListener('touchstart',e=>{ const q=e.touches[0]; if(q){ sx=q.clientX; sy=q.clientY; } },{passive:true});
  el.addEventListener('touchend',e=>{ if(el.disabled) return; e.preventDefault(); const q=e.changedTouches[0]; if(q){ const r=el.getBoundingClientRect(); if(Math.abs(q.clientX-sx)>12||Math.abs(q.clientY-sy)>12||q.clientX<r.left||q.clientX>r.right||q.clientY<r.top||q.clientY>r.bottom) return; } go(); },{passive:false}); }   // ボタンの外で指を離した時（境目など）は押したことにしない
{ const ag=document.getElementById('atkGrp'); if(ag) ag.addEventListener('click',()=>{ try{ if(!gameEnded&&CHARACTER) showAtkBreakdown(); }catch(e){ console.error(e); } }); }
{ const mb=document.getElementById('multBar'); if(mb) mb.addEventListener('click',()=>{ try{ if(!gameEnded&&CHARACTER) showAtkBreakdown(); }catch(e){} }); }
bindSpecTap('specBeg','beg'); bindSpecTap('specPunch','punch'); bindSpecTap('specGuard','guard'); bindSpecTap('specCure','cure'); bindSpecTap('specBullet','bullet'); bindSpecTap('specBack','back'); bindSpecTap('specMon','mon'); bindSpecTap('specMon2','mon2'); bindSpecTap('specMon3','mon3');
function doShuffle(){
  if(gameEnded||busy||pending) return;
  if(!(CHARACTER.startShuffles===Infinity)){
    if(specRemain('shuffle')<=0) return;
    spec.shuffle++;
  }
  hint('いつでもシャッフルを使った。');
  playSfx('shuffle');
  performFreeShuffle();
  render();
}
const SPEC_INFO={
  back:{title:'⏳ 時戻し',desc:'直前の1ターンを取り消して、盤面・手札・山札・敵のターンを1つ前に戻します。（体力・お金は戻りません。そのwaveの中だけ。）'},
  shuffle:{title:'🔄 シャッフル',desc:'手札をすべて山札に戻して混ぜ、新しく引き直します。（ターンは進みません）'},
  punch:{title:'👊 殴る',desc:'敵にすぐ50ダメージを与え、さらに10ターンの間、敵の攻撃力の上昇率を半分に抑えます。敵のHPが0になればそのままステージクリアです。'},
  guard:{title:'🛡 防御',desc:'次に受けるHPのダメージが半分になります。'},
  bullet:{title:'⏱ バレットタイム',desc:'この先5ターンの間、時間が止まります。敵の動き（攻撃力の上昇や特殊攻撃）も、ターンも進みません。（使った時点ではターンは進みません。連続では使えません）'},
  cure:{title:'🧪 薬',desc:'今かかっている毒を止め、封鎖されている旗をすべて元に戻します。防御・色半減・暗闇・無効の効果や、手札のボム／暗闇／無効／全滅の呪い／呪いの装備、旗に置かれた呪いの装備も消します。すでに減った戦力は戻りません。（ターンは進みません）'}
};
function specInfoFor(k){ if((k==='mon2'||k==='mon3')&&CHARACTER&&(k==='mon2'?CHARACTER.monSkillB:CHARACTER.monSkillC)){ const b=k==='mon2'?CHARACTER.monSkillB:CHARACTER.monSkillC; return {title:(b.icon||'')+' '+b.name,desc:b.desc+(b.cost?'\n使用条件：'+skCostText(b):'')}; } const m=CHARACTER&&CHARACTER.monSkill; if(k==='mon'&&monDisp()==='毒キノコ') return {title:'🍄 毒の胞子',desc:MON_SKILL['毒キノコ'].desc+`（いまの次のダメージ：${fmtCompact(mushDmg)}）`}; if(m&&m.kind==='swallow'&&k==='mon'&&stomach.length) return {title:'🐸 吐き出す',desc:'飲み込んだカードを手札に吐き出し、そのあと手札から1枚捨てます。（吐き出したカードも捨てられます／回数は減りません）'}; if(m&&m.kind==='bash'&&k==='mon') return {title:(m.icon||'')+' '+m.name,desc:m.desc+`（いまの命中率：${Math.round(bashRateNow*100)}％／次のダメージ：${fmtCompact(bashDmg)}／当たると今の手札で×${Math.round(bashMulNow()*100)/100}）\n攻撃力の推移：${bashHist.slice(-8).map(v=>fmtCompact(v)).join('→')}\n命中率の推移：${bashRateHist.slice(-10).map(v=>Math.round(v*100)).join('→')}％`}; if(m&&m.desc&&(k==='mon'||k===m.kind)) return {title:(m.icon||'')+' '+m.name,desc:m.desc}; return SPEC_INFO[k]; }
let specModalKind=null, specOpenedAt=0;
function specLeft(k){ return (k==='shuffle'&&CHARACTER.startShuffles===Infinity)?'∞':specRemain(k); }
function openSpecModal(k){
  if(gameEnded||busy||pending||waveAdvancing){ try{ dlog('action',{name:'spec_blocked',kind:k,gameEnded:!!gameEnded,busy:!!busy,pending:!!pending,waveAdvancing:!!waveAdvancing}); }catch(e){} return; }
  specModalKind=k; specOpenedAt=Date.now();
  const si=specInfoFor(k);
  document.getElementById('specModalTitle').textContent=si.title;
  document.getElementById('specModalDesc').textContent=si.desc+(k==='guard'&&guardOn?'（今すでに発動中です）':'');
  const passive=(k==='mon'&&monDisp()==='毒キノコ');
  document.getElementById('specModalLeft').textContent=specLeft(k);
  document.getElementById('specModalLeft').parentElement.style.display=(passive||specNoLimit(k))?'none':'';
  document.getElementById('specModalGo').style.display=passive?'none':'';
  document.getElementById('specModal').style.display='flex';
}
function closeSpecModal(){ document.getElementById('specModal').style.display='none'; specModalKind=null; }
document.getElementById('specModalGo').onclick=()=>{ if(Date.now()-specOpenedAt<350) return; const k=specModalKind; closeSpecModal(); if(!k) return; if(k==='shuffle') doShuffle(); else specUse(k); };
document.getElementById('specModalCancel').onclick=()=>{ if(Date.now()-specOpenedAt<350) return; closeSpecModal(); };
document.getElementById('specModal').addEventListener('click',e=>{ if(e.target.id==='specModal'&&Date.now()-specOpenedAt>600) closeSpecModal(); });   // 開いた直後の指の離し（幽霊クリック）で閉じてしまわないように
document.getElementById('freeShuffleBtn').onclick=()=>openSpecModal('shuffle');
document.getElementById('helpBtn').onclick=()=>{
  try{ buildHowtoPage(); }catch(e){ console.error('buildHowtoPage error:',e); }
  try{ buildFormationExamples(); }catch(e){ console.error('buildFormationExamples error:',e); }
  try{ buildTacticsList(); }catch(e){ console.error('buildTacticsList error:',e); }
  try{ buildMonsterList(); }catch(e){ console.error('buildMonsterList error:',e); }
  document.getElementById('goalModal').style.display='flex';
};
document.getElementById('dbBack').onclick=()=>{   // 最初の山札画面から、ゲームを始めずにタイトルへ戻る
  document.getElementById('deckBuildModal').style.display='none'; dbDone=null;
  try{ stopBgm(); }catch(_){}
  window.__onTitle=true;
  document.getElementById('appRoot').style.display='none';
  document.getElementById('charScreen').style.display='none';
  try{ updateTitleHs(); }catch(_){}
  document.getElementById('titleScreen').style.display='flex'; document.body.classList.remove('rain-on');
  try{ refreshResumeBtn(); }catch(_){}
};
document.getElementById('dbOk').onclick=()=>{
  if(dbPhase===1) applyDeckBuild();
  else { document.getElementById('deckBuildModal').style.display='none'; const f=dbDone; dbDone=null; if(f) f(); }
};
document.getElementById('goalClose').onclick=()=>document.getElementById('goalModal').style.display='none';
document.getElementById('goalModal').addEventListener('click', e=>{ if(e.target.id==='goalModal') e.currentTarget.style.display='none'; });
document.querySelectorAll('.toptabbtn').forEach(b=>b.onclick=()=>switchTopTab(b.dataset.toptab));
document.querySelectorAll('.subtabbtn').forEach(b=>b.onclick=()=>switchSubTab(b));
document.getElementById('endRestart').onclick=()=>{
  document.getElementById('endModal').style.display='none';
  init();
};
document.getElementById('endChangeChar').onclick=()=>{
  document.getElementById('endModal').style.display='none';
  document.getElementById('appRoot').style.display='none';
  stopBgm();
  buildCharList();
  document.getElementById('charScreen').style.display='flex';
};
document.getElementById('grandPileBtn').onclick=()=>showCardListModal('大山札', grandDeck);
document.getElementById('deckPileBtn').onclick=()=>{ if(discardGuidanceCard('deck')) return; { const rest=new Set(activeDeck.map(c=>c.uid)); showCardListModal('山札', allCardsUnique().filter(c=>(deckEligible(c)&&c.inDeck)||livePur(c)), new Set(allCardsUnique().filter(c=>!rest.has(c.uid)).map(c=>c.uid))); } };
document.getElementById('gravePileBtn').onclick=()=>{ if(discardGuidanceCard('grave')) return; showCardListModal('墓地', graveyard); };
document.getElementById('cardListClose').onclick=()=>document.getElementById('cardListModal').style.display='none';
document.getElementById('rehireCancel').onclick=()=>{
  pending=null;
  document.getElementById('rehireModal').style.display='none';
  render(); layoutHand(false);
};
document.getElementById('cardListModal').addEventListener('click', e=>{ if(e.target.id==='cardListModal') e.currentTarget.style.display='none'; });
window.addEventListener('resize',()=>layoutHand(true));
const SPR_PAL={".": null, "K": "#1b1424", "W": "#ffffff", "w": "#e6e9f2", "g": "#9aa3b5", "G": "#5d6880", "S": "#f5cfa6", "s": "#d49f74", "m": "#b5513f", "Y": "#f4cd4f", "y": "#c4912a", "R": "#e04545", "r": "#a02828", "B": "#4a7fe0", "b": "#2a4fa0", "N": "#8a5428", "n": "#5a3416", "P": "#9a55e0", "p": "#5e3399", "E": "#4fc06a", "e": "#2c8044", "L": "#b9f5b4", "D": "#2c2c40", "d": "#4a4a66", "O": "#7f9e4f", "o": "#58713a", "C": "#7fe4ff", "F": "#ff9a3c", "f": "#ffd75e", "T": "#2fa3a0", "t": "#1d6e6c", "H": "#6b4a2a", "h": "#a87a4a", "Z": "#ffe9a8"};
const SPR={novice:["................", ".....KKKKKK.....", "....KNNNNNNK....", "...KNNNNNNNNK...", "...KNNNNNNNNK...", "..KKSSSSSSSSKK..", "...KSKSSSSKSK...", "...KSSSSSSSSK...", "....KSSmmSSK....", ".....KKKKKK.....", "..KKKKEEEEKKw...", ".KNNNKEEeEEKwg..", ".KNnNKEEEEEKNg..", ".KNNNKEEEEEK.N..", "..KKK.KnnKnK....", "......KKKKKK...."],general:["................", "......KRRK......", ".....KRRRRK.....", "....KggggggK....", "...KgwwggwwgK...", "...KgGGGGGGgK...", "...KgSKSSKSgK...", "...KgSSSSSSgK...", "....KgSmmSgK....", "..KKKKggggKKKK..", ".KBBKgGYYGgKwKK.", ".KBbKgGGGGgKwgK.", ".KBBKggggggKNgK.", "..KKKKGGGGKKNKK.", "....KGGK.KGGK...", "....KKK...KKK..."],hero:["..K..........K..", ".KwK..KYYK..KwK.", ".KwKKKYYYYKKKwK.", "..KKYYYYYYYYKK..", "...KYyyyyyyYK...", "...KYSKSSKSYK...", "...KYSSSSSSYK...", "....KYSmmSYK....", "..KKKKYYYYKKKK..", ".KPPKYyWWyYKwKK.", ".KPpKYyYYyYKwgK.", ".KPPKYYYYYYKYgK.", "..KKKKyYYyKKYKK.", "....KYYK.KYYK...", "....KyyK.KyyK...", "....KKK...KKK..."],slime:["................", "................", "................", "......KKKK......", ".....KLLEEK.....", "....KLLEEEEK....", "...KLEEEEEEEK...", "...KEWKEEWKEK...", "..KKEWKEEWKEKK..", ".KLEEEEEEEEEEEK.", ".KEEEEEmmEEEEEK.", "KLKKKEEEEEEKKKLK", "KEWKLKeeeeeKLKEK", "KeEKEEKKKKKKEEeK", ".KKKKKKKKKKKKKK.", "................"],bat:["................", "..KK........KK..", ".KppK..KK..KppK.", "KppPK.KppK.KPppK", "KpppKKKppKKKpppK", ".KKKKKpPPpKKKKK.", "......KpppK.....", "..KK.KpWppWK.KK.", ".KppKKpRppRKKppK", "KppppKpppppKpppp", "KpPPpKKWWppKpPPp", ".KKKKK.KWWK.KKKK", "......KKpppKK...", ".......KKKK.....", "................", "................"],goblin:["................", "..KK........KK..", ".KEEK..KK..KEEK.", "KEEEEKKEEKKEEEEK", ".KEEEKEEEEKEEEK.", "..KKEEWKEEWKEKK.", "....KEEEEEEEK...", "....KEEmmmEEK...", ".....KKEEEKK....", "...KKKNNNNKKwK..", "..KNNKNnNNKwgK..", "..KEEKNNNNKNK...", "...KK.KNNK.K....", "....KNNK.KNNK...", "....KKK...KKK...", "................"],skeleton:["................", ".....KKKKKK.....", "....KwwwwwwK....", "...KwwwwwwwwK...", "...KwKKwwKKwK...", "...KwKKwwKKwK...", "....KwwKKwwK....", "....KwKwwKwK....", ".....KKKKKK.....", "...KKKgwwgKKKw..", "..KgGKwgwgKwKg..", "..KggKgwwgKwgK..", "..KGGKwgwgKwK...", "...KK.KgwK.K....", "....KwwK.KwwK...", "....KKK...KKK..."],orc:["................", "....KKKKKKKK....", "...KOOOOOOOOK...", "..KOOKOOOOKOOK..", "..KOOOOOOOOOOK..", "..KOOWOOOOWOOK..", "..KOOWKKKKWOOK..", "...KKKOOOOKKK...", "..KGGKKKKKKGGK..", ".KGgGKOOOOKGgGK.", ".KGGGKooooKGGGK.", "KNKKGKOOOOKGKKNK", "KNwKKKooooKKKwNK", "KNK.KGGKKGGK.KNK", "....KGGK.KGGK...", "....KKK...KKK..."],darkknight:["......KRRK......", ".....KRRRRK.....", "....KDDddDDK....", "...KDddddddDK...", "...KDKKKKKKDK...", "...KDRRDDRRDK...", "...KDddDDddDK...", "....KDDDDDDK....", "..KKKKddddKKKK..", ".KdDdKDRRDKdDdK.", ".KDDDKDddDKDDDK.", ".KddDKDDDDKDddK.", "..KKKKDDDDKKKK..", "....KDDK.KDDK...", "....KddK.KddK...", "....KKK...KKK..."],dragon:["K....K....K....K", "KK..KrK..KrK..KK", "KrK.KrrKKrrK.KrK", "KrrKKRRRRRRKKrrK", "KrrrKRYRRYRKrrrK", "KrrrKRRRRRRKrrK.", ".KrrKRRKKRRKrrK.", ".KrrKRRRRRRKrK..", "..KrKRRWKWRKrK..", "...KKRRRRRRKK...", "....KRRyyRRK....", "...KRRryyrRRK...", "..KRRRryyrRRRK..", "..KrKKRRRRKKrK..", "...KKK.KK.KKK...", "................"],giant:["................", "....KKKKKKKK....", "...KHHHHHHHHK...", "..KHHhHHHHhHHK..", "..KHSSSSSSSSHK..", "..KSKKSSSSKKSK..", "..KSSSSSSSSSSK..", "..KHHSSmmSSHHK..", ".KKHHHHHHHHHHKK.", "KSSKSSSSSSSSKSSK", "KSsKSSSSSSSSKSNK", "KSSKSSSSSSSSKNNK", "KKKKKnnnnnnKKNNK", "....KnNNNNnK.KK.", "....KSSKKSSK....", "....KKKK.KKKK..."],demon:["KK............KK", "KwK..KKKKKK..KwK", "KwwK.KppppK.KwwK", ".KwwKKPPPPKKwwK.", "..KwKKppppKKwK..", "..KKKPPPPPPKKK..", "..KDKPRRPPRRPKDK", ".KDdKPRRPPRRPKdD", ".KDdKPPPPPPPPKdK", ".KDdKPPWWWWPPKdK", ".KDDKKPWPPWPKKDK", "KDdDKKpPPPPpKKDd", "KDddKKppppppKKdD", "KDDDKKKppppKKKDD", ".KKKK.KppK.KKKK.", "......KKKKKK...."],immortal:[".F...F.YYYY.F..F", "FfF.FfKYyyYKfF.F", ".FfFKKYYYYYYKKfF", "..KKKwKKYYKKwKK.", "F.KKKKpppppKKKK.", "fFKPPPPPPPPPPKFf", "FfKPPKFFPPFFKPKf", "FFKPPKFFPPFFKPKF", ".FKPPPPPPPPPPKF.", "fFKPPPWRWWRWPKFf", ".FKKKKPPPPKKKKF.", "FfKpPpKPFFPKpPpK", "FFKppPKpPPpKPppK", ".fKKKKKppppKKKKf", "FfFKppKFFFFKppKF", ".FfFKKKFfffFKKKF"]};
const WAVE_SPR=['slime','bat','goblin','skeleton','orc','darkknight','dragon','giant','demon','immortal'];
const MON_ARCH={"slug": ["................", "................", "..K.K...........", "..K.K...........", "..W.W...........", "..KKK...........", ".KLLLK..........", ".KLKLK..........", ".KLLLLKKKKK.....", ".KLLLLLLLLLKK...", "KLLLELLLELLLLK..", "KLLLLLLLLLLLLLK.", "KEEEEEEEEEEEEEEK", ".KKKKKKKKKKKKKK.", "................", "................"], "skeleton": [".....KKKKK......", "....KwwwwwK.....", "...KwwwwwwwK....", "...KwKKwKKwK....", "...KwKRwKRwK....", "...KwwwKwwwK....", "....KwKwKwK.....", ".....KKKKK......", "...KKwwwwwKK....", "..KwKwKwKwKwK...", "..Kw.KwwwK.wK...", ".Kw..KwKwK..wK..", ".....KwwwK......", "....KwK.KwK.....", "....KwK.KwK.....", "...KwwK.KwwK...."], "ghost": ["................", ".....KKKKKK.....", "....KWWWWWWK....", "...KWWWWWWWWK...", "..KWWKKWWKKWWK..", "..KWWKKWWKKWWK..", "..KWWWWWWWWWWK..", "..KWWWWKKWWWWK..", "..KWWWWKKWWWWK..", "..KWWWWWWWWWWK..", ".KWWWWWWWWWWWWK.", ".KWWWWWWWWWWWWK.", ".KWWWWWWWWWWWWK.", ".KWKWWKWWKWWKWK.", ".KK.KK.KK.KK.KK.", "................"], "golem": ["................", ".....KKKKKK.....", "....KggggggK....", "....KgCggCgK....", "....KggggggK....", "..KKKGGGGGGKKK..", ".KggKggggggKggK.", ".KgGKgGggGgKGgK.", ".KggKggggggKggK.", ".KgGKgggGggKGgK.", ".KKKKggggggKKKK.", "....KgGKKGgK....", "....KggK.KggK...", "...KgggK.KgggK..", "...KKKKK.KKKKK..", "................"], "ninja": ["................", ".....KKKKKK.....", "....KDDDDDDK....", "....KDDDDDDKR...", "....KSSSSSSKRR..", "....KSKSSKSK.R..", "....KDDDDDDK....", "...KKDDDDDDKK...", "..KDDKDDDDKDDK..", "..KDDKDRRDKDDKg.", "..KSSKDDDDKSSKg.", "...KKKDDDDKKK.g.", "....KDDKKDDK....", "....KDDKKDDK....", "...KDDDK.KDDDK..", "...KKKKK.KKKKK.."], "witch": [".......KK.......", "......KPPK......", ".....KPPPK......", ".....KPPPPK.....", "....KPPYPPPK....", "..KKPPPPPPPPKK..", ".KPPPPPPPPPPPPK.", "....KSSSSSSK....", "....KSKSSKSK....", "....KSSSmSSK....", "...KKpSSSSpKK...", "..KppKppppKppK..", "..KSSKppppKSSKH.", "...KKppppppKKH..", "...KppppppppKH..", "...KKKKKKKKKKH.."], "minotaur": ["................", ".w.........w....", ".Kw.KKKKK.wK....", "..KwHHHHHwK.....", "...KHHHHHHK.....", "...KHRHHRHK.....", "...KHHHHHHK.....", "....KhwwhK......", "..KKKhKKhKKK....", ".KHHHHHHHHHHK...", ".KHHKHHHHKHHK.g.", ".KhhKHHHHKhhKgg.", "..KKKNNNNKKK.g..", "....KNNKNNK.....", "....KHHKHHK.....", "...KKKK.KKKK...."], "kraken": ["................", ".....KKKKKK.....", "....KRRRRRRK....", "...KRRRRRRRRK...", "...KRWKRRWKRK...", "...KRWKRRWKRK...", "...KRRRRRRRRK...", "....KRRRRRRK....", "..K.KrRrrRrK.K..", ".KRKKrKrrKrKKRK.", ".KrRKRK..KRKRrK.", "..KRrRK..KRrRK..", "...KRK.KK.KRK...", "..KrK.KrrK.KrK..", "..KK..KRRK..KK..", "......KKKK......"], "griffin": ["................", "....KKKK........", "...KwwwwK.......", "..KwwKwwwK......", "..KwwwwwwKYK....", "...KwwwwKYYK....", "..KKwwwwKKK.....", ".KhhKwwwwKKKK...", "KhhhKyyyyyyyyK..", "KhhKyyyyyyyyyyK.", ".KKyyyyyyyyyyyK.", "...KyyyyyyyyyK.y", "...KyKKyyKKyK.y.", "...KyK.KyK.KyKy.", "...KYK.KYK..KK..", "...KKK.KKK......"], "chimera": ["................", "..KKKKK.....K.K.", ".KyYYYyK...KwKwK", "KyYYYYYyK..KwwwK", "KyYKYYKYyK.KwKwK", "KyYYYYYYyK..KwK.", "KyYYmmYYyKKKKK..", ".KyYYYYyKYYYYK..", "..KKKKKYYYYYYYK.", "...KYYYYYYYYYK..", "...KYYYYYYYYYK.E", "...KYKKYYKKYK.EE", "...KYK.KYK.KYEe.", "...KYK.KYK..KE..", "...KyK.KyK......", "...KKK.KKK......"], "fly": ["................", "................", "..CC........CC..", ".CWWC......CWWC.", ".CWWCKKKKKKCWWC.", "..CC.KGGGGK.CC..", "....KGRGGRGK....", "....KGGGGGGK....", ".....KGGGGK.....", "....KKGGGGKK....", "...K.KGGGGK.K...", "..K..KKGGKK..K..", ".....K.KK.K.....", "....K..K.K..K...", "................", "................"], "frog": ["................", "................", "................", "...KKK....KKK...", "..KEEEK..KEEEK..", "..KEWKEKKEKWEK..", "..KEEEEEEEEEEK..", ".KEEEEEEEEEEEEK.", ".KEEmmmmmmmmEEK.", ".KEEEEEEEEEEEEK.", ".KeEEEEEEEEEEeK.", "KEeKEEEEEEEEKeEK", "KEEKeEEEEEEeKEEK", ".KK.KKKKKKKK.KK.", "................", "................"], "worm": ["................", "................", "................", "................", ".....KKKK.......", "....KssssK......", "...KsWKsWKsKKK..", "...KssssssKssK..", "....KmmssKKssK..", ".....KKKKsssK...", "....KKKKKsssK...", "...KssssssssK...", "...KsssKKKKK....", "....KKK.........", "................", "................"], "ant": ["................", "................", "..K..........K..", "...K........K...", "....KK....KK....", "...KNNK..KNNK...", "...KNNKKKKNNK...", "....KKNNNNKK....", ".....KNnnNK.....", "....KKNNNNKK....", "...K.KNNNNK.K...", "..K..KNnnNK..K..", ".K...KNNNNK...K.", "......KKKK......", "................", "................"], "beetle": ["................", "................", "....K......K....", "....KK....KK....", "....KYKKKKYK....", "....KYYYYYYK....", "...KYYWYYWYYK...", "..KYYYYKKYYYYK..", "..KYYYYKKYYYYK..", "..KEEEEKKEEEEK..", "..KEeEEKKEEeEK..", "..KEEEEKKEEEEK..", "...KKEEKKEEKK...", "..K.KKKKKKKK.K..", "................", "................"], "rat": ["................", "................", "................", "...KK.KK........", "..KssKssK.......", "..KsRKsRK.......", "..KKssssKKKK....", "...KssssssssK...", "..KmKgggggggK...", "..KKgggggGgggK..", "...KgggggggggK..", "...KgGgggGgggK.K", "...KKKgggKKKKKK.", "...KsKKK.KsK..K.", "....KK....KK..K.", "................"], "mushroom": ["................", "................", "....KKKKKKKK....", "...KRRRRRRRRK...", "..KRRWWRRRWWRK..", "..KRRWWRRRRRRK..", "..KRRRRRWWRRRK..", "..KKKKKKKKKKKK..", "....KwwwwwwK....", "....KwKwwKwK....", "....KwwwwwwK....", "....KwwmmwwK....", "....KwwwwwwK....", ".....KKKKKK.....", "................", "................"], "spider": ["................", "................", "K...K......K...K", ".K..K.KKKK.K..K.", "..K.KKPPPPKK.K..", "...KKPPRPPRPKK..", "....KPPPPPPK....", "KKKKKPPppPPKKKKK", "...KKPPppPPKK...", "..K.KPPppPPK.K..", ".K..KKPPPPKK..K.", "K....KKKKKK....K", "................", "................", "................", "................"], "snake": ["................", "................", "................", "......KKKK......", ".....KEEEEK.....", "....KEWKEEWK....", "....KEEEEEEK....", "....KEmmmEK.....", "....KKEEEKK.....", "...KEEEEEK......", "..KEeEEEEKKKK...", "..KEEEEEEEEEEK..", "...KKKEeEEEEEK..", "......KKKKKKK...", "................", "................"], "lizardman": ["................", ".....KKKK.......", "....KEEEEKK.....", "...KEWKEEEEK....", "...KEEEEEEEEK...", "...KEmmmEEK.....", "....KKKEEEK.....", "..KKKEEEEEEKK...", ".KgGKEeEEEEKgGK.", ".KgGKEEEEEEKgGK.", "..KKKEEEEEEKKK..", "....KEEKKEEK....", "....KEEK.KEEK...", "...KKEK...KEKK..", "....KKK....KKK..", "................"], "ghost": ["................", "....KKKKKKK.....", "...KwwwwwwwK....", "..KwwwwwwwwwK...", "..KwWKwwwKWwK...", "..KwKKwwwKKwK...", "..KwwwwwwwwwK...", "..KwwwKKKwwwK...", "..KwwwwwwwwwK...", "..KwwwwwwwwwwK..", "..KwwwwwwwwwK...", "..KwKwwKwwKwK...", "..KK.KwK.KK.K...", "................", "................", "................"], "zombie": ["................", "....KKKKKK......", "...KOOOOOOK.....", "..KOOWKOOWKK....", "..KOOOOOOOOK....", "..KOOmmmmOK.....", "...KKKOOKK......", "..KOOOKKOOOOOK..", ".KOOoKGGKoOOOOK.", ".KOOoKGGKKKKKK..", ".KOOoKGGKOOK....", "..KKKKGGKOOK....", "....KGGKKGGK....", "....KGGK.KGGK...", "...KKKK..KKKK...", "................"], "armor": ["......KKKK......", "....KKggggKK....", "...KgGggggGgK...", "...KgKKKKKKgK...", "...KgGRRRRGgK...", "...KgGGGGGGgK...", "....KKKggKKK....", "..KKKgggggGKKK..", ".KGgKgGGGGgKgGK.", ".KGgKggggggKgGK.", ".KGgKgGGGGgKgGK.", "..KKKggKKggKKK..", "....KggK.KggK...", "....KGGK.KGGK...", "...KKKKK.KKKKK..", "................"], "bull": ["................", "KK..........KK..", "KwK........KwK..", ".KwKKKKKKKKwK...", "..KKNNNNNNNKK...", "...KNRNNNRNK....", "...KNNNNNNNKKKK.", "...KNNmmNNNNNNK.", "...KNNNNNNNNNNK.", "....KKNNNNNNnNK.", "....KNNNNNNNNNK.", "....KNNKKNNKNNK.", "....KNNK.KNNK.K.", "....KnnK.KnnK...", "....KKKK.KKKK...", "................"], "troll": ["................", "....KKKKKK......", "...KEEEEEEK.....", "..KEEWKEWEEK....", "..KEEEEEEEEK....", "..KEEEmmEEEK....", "...KKEEEEKK.....", ".KKEEEEEEEEKK...", "KEEKEEeEEEKEEK..", "KEEKEEEEEEKEEK..", "KEEKEEEEEEKEEK..", ".KKKEEEEEEKKK...", "...KEEK.KEEK....", "...KEEK.KEEK....", "..KKKKK.KKKKK...", "................"], "mage": ["......KP........", ".....KPPK.......", "....KPPPPK......", "...KPPPPPPK.....", "..KKKKKKKKKK....", "....KSKSSKSK....", "....KSSSSSSK....", "....KSssssSK....", "...KKPPPPPPKK...", "..KPPPKPPKPPPK..", ".KSKPPPPPPPPKSKY", "..KKPPPpPPPPKKY.", "...KPPPPPPPPKKY.", "...KPPPPPPPPK.Y.", "...KKKKKKKKKK.Y.", "................"], "wyvern": ["................", "...K........K...", "..KKK......KKK..", ".KRRK..KK..KRRK.", ".KRRRKKRRKKRRRK.", "KRRRRKRRRRKRRRRK", "KRRKRKRWRWKRKRRK", "KRK.KRRRRRRK.KRK", ".K..KRRRRRRK..K.", "....KKRrrRRK....", "....KRRrrrRK....", ".....KRRRRK.....", "....KRRKKRRK....", "...KRRK..KRRK...", "...KKK....KKK...", "................"], "shadow": ["................", "................", "....KKKKKKK.....", "...KDDDDDDDK....", "..KDDDDDDDDDK...", "..KDWWDDDWWDK...", "..KDWRDDDWRDK...", "..KDDDDDDDDDK...", "..KDDDKKKDDDK...", "..KDDKDDDKDDK...", ".KDDDDDDDDDDDK..", ".KDdDDKDKDDdDK..", ".KDK.KDDDK.KDK..", "..K...KDK...K...", "................", "................"], "orb": ["................", "......KKKK......", "....KKYYYYKK....", "...KYYYYYYYYK...", "..KYYWWWWWWYYK..", "..KYWWKKKKWWYK..", ".KYYWKRRRRKWYYK.", ".KYYWKRKKRKWYYK.", ".KYYWKRRRRKWYYK.", "..KYWWKKKKWWYK..", "..KYYWWWWWWYYK..", "...KYYYYYYYYK...", "....KKYYYYKK....", "......KKKK......", "................", "................"], "bandit": ["................", "....KKKKKK......", "...KNNNNNNK.....", "...KNNNNNNK.....", "..KKSSSSSSKK....", "..KSKKKKKKSK....", "..KDDDDDDDDK....", "...KDDRDDRDK....", "..KKDDDDDDDKK...", ".KNKDDDDDDDKwK..", ".KNKDDDDDDDKwgK.", "..KKDDKKKDDKK.K.", "....KDDK.KDDK...", "....KNNK.KNNK...", "...KKKKK.KKKKK..", "................"], };
MON_ARCH.mosquito=["................", "................", "......CC.CC.....", ".....CWWCWWC....", "....CWWWCWWWC...", ".....CCWWWCC....", ".K....KGGGK.....", "..K..KGgGGGK....", "...KKKGGRRGK....", "...K..KGRRGK....", "......KGGGK.K...", ".......KGK..K...", "......K.K.K.K...", "......K..K..K...", "................", "................"];
MON_ARCH.jack=["................", ".......KK.......", "......KEeK......", "....KKKEEKKK....", "..KKFFFFFFFFKK..", ".KFFFFFFFFFFFFK.", ".KFFKFFFFFFKFFK.", "KFFKYKFFFFKYKFFK", "KFFKYYKFFKYYKFFK", "KFFFKKFFFFKKFFFK", "KFFFFFFFFFFFFFFK", "KFFKFFKYYKFFKFFK", ".KFKYKYKKYKYKFK.", ".KFFKYKKKKYKFFK.", "..KKFFKKKKFFKK..", "....KKKKKKKK...."];
MON_ARCH.farmer=["................", ".....KKKKKK.....", "....KYYYYYYK....", "...KYYyYYyYYK...", ".KKKKKKKKKKKKKKg", ".KYYYYYYYYYYYYKg", "..KKKKKKKKKKKK.H", "....KOOOOOOK...H", "....KOROOROK...H", "....KOOOOOOK...H", "....KKOmmOKK...H", "...KBBBBBBBBK..H", "..KOKBbBBbBKOKHH", "..KOKBBBBBBKOK.H", "....KBBKKBBK...H", "....KKK..KKK...H"];
MON_ARCH.kobold=["................", "..KK........KK..", ".KNNK......KNNK.", ".KNnNKKKKKKNnNK.", "..KNNNNNNNNNNK..", "..KNYKNNNNKYNK..", "..KNNNNKKNNNNK..", "...KNNNKKNNNK...", "...KNmmmmmmNK...", "....KKwKKwKK....", "..KKGGGGGGGGKK..", ".KGKGGGGGGGGKGK.", ".KGKGGGGGGGGKGK.", "..KKGGKKKKGGKK..", "...KNNK..KNNK...", "...KKKK..KKKK..."];
MON_ARCH.bandit_king=["................", "..K.K.K..K.K.K..", "..KYYYYYYYYYYK..", "..KyYYYYYYYYyK..", "..KKSSSSSSSSKK..", "..KSKSSSSSSKSK..", "..KSSSSSSSSSSK..", "..KRRRRRRRRRRK..", ".KRRRRRRRRRRRRK.", ".KRRrRRRRRRrRRK.", "KFFKRRRRRRRRKFFK", "KFFKNNNNNNNNKFFK", "KFFKNyNNNNyNKFFK", ".KKKNNNNNNNNKKK.", "...KNNK..KNNK...", "...KKKK..KKKK..."];
MON_ARCH.mercenary=["..............g.", "...KKKKKKKKKKgwg", "..KDDDDDDDDDDKH.", "..KDddDDDDddDKH.", "..KDDDDDDDDDDKH.", "..KDKRRRRRRKDKH.", "..KDDDDDDDDDDKH.", "...KKDDDDDDKK.H.", "..KGGGGGGGGGGKH.", ".KGgKDDDDDDKgGH.", ".KGGKDRDDRDKGGH.", ".KGgKDDDDDDKgGH.", "..KKKDDDDDDKKKH.", "...KDDK..KDDK.H.", "...KddK..KddK.H.", "...KKKK..KKKK.H."];
MON_ARCH.necromancer=["................", "....KKKKKKKK.KWK", "...KpppPPpppKWKW", "..KpPPPPPPPPpKWK", "..KpPKKKKKKPpKH.", "..KpPKGGGGKPpKH.", "..KRPPKKKKPPRKH.", "..KppPPPPPPppKH.", "...KpppPPpppK.H.", "..KpPPPPPPPPpKH.", ".KpPPPKPPKPPPpH.", ".KpPPPKPPKPPPpH.", "..KpPPPPPPPPpKH.", "...KpPPppPPpK.H.", "...KpPppppPpK.H.", "...KKKKKKKKKK.H."];
MON_ARCH.time_lord=["....KKKKKKKK....", "..KKYYYYYYYYKK..", ".KYYWWWWKWWWYYK.", ".KYWWWWWKWWWWYK.", "KYWWWWWKKWWWWWYK", "KYWWWWWKKWWWWWYK", "KYWWWWWKKWWWWWYK", "KYWWWKKKKWWWWWYK", "KYWWWWWWWWWWWWYK", ".KYWWWWWWWWWWYK.", "..KKYYYYYYYYKK..", "..KpPPPPPPPPpK..", ".KpPPPPPPPPPPpK.", ".KpPPYPPPPYPPpK.", "KpPPPPPPPPPPPPpK", "KKKKKKKKKKKKKKKK"];
MON_ARCH.dragoon=["K.............WK", "KK...........www", "KwK.KKKKKKKK.KwK", "KwwKDDDDDDDDKwHK", "KKKKDddddddDKKHK", "...KDKKKKKKDK.H.", "...KDRRDDRRDK.H.", "...KDDDDDDDDK.H.", "..KKKddddddKKKH.", "..KGGGGGGGGGGKH.", ".KGgKBBBBBBKgGH.", ".KGGKBbBBbBKGGH.", ".KGgKBBBBBBKgGH.", "..KKKBBBBBBKKK..", "...KGGK..KGGK...", "...KKKK..KKKK..."];
MON_ARCH.guard_elite=["K..............K", "KK..KKKKKKKK..KK", ".KKKDDDDDDDDKKK.", "..KDDddddddDDK..", "..KDDDDDDDDDDK..", "..KDKRRKKRRKDK..", "..KDDDDDDDDDDK..", "...KKDDDDDDKK...", "..KDDDDDDDDDDK..", ".KDDKDDDDDDKDDK.", "KDDDKDRDDRDKDDDK", "KDddKDDDDDDKddDK", "KDDDKDDDDDDKDDDK", "KDDDKDDDDDDKDDDK", ".KDDKDDKKDDKDDK.", "..KKKKKKKKKKKK.."];
MON_ARCH.drakelet=["................", ".K.K........K.K.", ".KRKKKKKKKKKKRK.", "..KRRRRRRRRRRK..", "..KRWKRRRRKWRK..", "..KRRRRRRRRRRK..", "...KRmmmmmmRK...", "..KKRRRRRRRRKK..", "KKFKRYYYYYYRKFKK", "KFFKRYYYYYYRKFFK", "KFFFKRYYYYRKFFFK", ".KKKRRRRRRRRKKK.", "...KRRRRRRRRK...", "...KRRK..KRRK...", "...KRRK..KRRK...", "...KKKK..KKKK..."];
MON_ARCH.ice_dragon=["C...C......C...C", "CC.CWC....CWC.CC", "CWCCWCKKKKCWCCWC", ".CWKCCCCCCCCKWC.", "..KCCwWWWWwCCK..", "..KCCKCCCCKCCK..", "..KCWCCCCCCWCK..", "..KKCCCCCCCCKK..", "...KCCCCCCCCK...", "..KCwwWWWWwwCK..", ".KCCwCCCCCCwCCK.", ".KCCCCCCCCCCCCK.", ".KCwKCCCCCCKwCK.", "..KCKKCCCCKKCK..", "...KK.KCCK.KK...", "................"];
MON_ARCH.thunder_dragon=["Y...KK....KK...Y", "YY.KBBK..KBBK.YY", ".YYKBBBBBBBBKYY.", "..YKbBBBBBBbKY..", "YYYKBYBBBBYBKYYY", "Y.YKBBBBBBBBKY.Y", ".YYKKBBBBBBKKYY.", "..YYKbbbbbbKYY..", ".YYKBBBBBBBBKYY.", "YYKBBYBBBBYBBKYY", "Y.KBBYYBBYYBBK.Y", "..KBBBYBBYBBBK..", "..KKBBYBBYBBKK..", "...KBBBBBBBBK...", "...KKBBKKBBKK...", "....KKKKKKKK...."];
MON_ARCH.colossus_dragon=["....KKK..KKK....", "..KKnNNKKNNnKK..", "..KnNNNKKNNNnK..", "KKKNNnNNNNnNNKKK", "KnKNRNRNNRNRNKnK", "KnnNNNNNNNNNNnnK", "KnNNNmmmmmmNNNnK", "KnNNNwKwwKwNNNnK", "KNNnnNNNNNNnnNNK", "KNNNNNNNNNNNNNNK", "KNnNNnNNNNnNNnNK", "KnNNNGGNNGGNNNnK", "KNNNGGGGGGGGNNNK", "KNnKGGGGGGGGKnNK", ".KKKGGGGGGGGKKK.", "...KKKKKKKKKK..."];
MON_ARCH.evil_lord=["P..K........K..P", "PP.KP......PK.PP", ".PKKPK....KPKKP.", "..KPPPKKKKPPPK..", "..KPPPPPPPPPPK..", "..KPRPPRRPPRPK..", "..KPPPPPPPPPPK..", "..KKRRRRRRRRKK..", "...KPPPPPPPPK...", "KKKKPPKKKKPPKKKK", "KPPKKPPKKPPKKPPK", "KPpPKPpKKpPKPpPK", ".KPpKPpKKpPKpPK.", "..KKKppKKppKKK..", "....KpPKKPpK....", "....KKKKKKKK...."];
MON_ARCH.four_kings=["................", "..K.K.KKKK.K.K..", "..KYYYYYYYYYYK..", "..KYRYCYYCYRYK..", "..KDDDDDDDDDDK..", "..KDKRRDDRRKDK..", "..KDDDDDDDDDDK..", "...KKDDDDDDKK...", ".KKPPPPPPPPPPKK.", "KPPKDDDDDDDDKPPK", "KPpKDYDDDDYDKpPK", "KPpKDDDDDDDDKpPK", "KPPKDDDDDDDDKPPK", ".KKKDDDDDDDDKKK.", "...KDDK..KDDK...", "...KKKK..KKKK..."];
MON_ARCH.abyss_lord=["K..............K", "KK............KK", "KDK..........KDK", "KDDKKKKKKKKKKDDK", "KDDKDDDDDDDDKDDK", "KKDKDDppppDDKDKK", "..KKDDpPPpDDKK..", "..KDDKWWWWKDDK..", "..KDDKWKKWKDDK..", "..KKDDDDDDDDKK..", "..KDDpDDDDpDDK..", ".KDDpPpDDpPpDDK.", "KDDKpPpDDpPpKDDK", "KDDKDpDDDDpDKDDK", "KDKKKDDDDDDKKKDK", "KKK.KKKKKKKK.KKK"];
MON_ARCH.ruin=["................", "..KKKKKKKKKKKK..", ".KGGGGGggGGGGGK.", "KGgGGKGGGGKGGgGK", "KGGKGGGGGGGGKGGK", "KGWKRGGGGGGRKWGK", "KGKKRGGGGGGRKKGK", "KGGGKGGGGGGKGGGK", "KGGKGGKGGKGGKGGK", ".KGGKKGGGGKKGGK.", "..KGKGGGGGGKGK..", "..KGKGGGGGGKGK..", "...KKGGGGGGKK...", "....KGGGGGGK....", "...KKKGGGGKKK...", "...KKKKKKKKKK..."];
MON_ARCH.world_end=["....KKKKKKKK....", "..KKCCBBBBCCKK..", "..KCCEEbbEECCK..", "KKCCEEEbbEEECCKK", "KCCEEeEbbEeEECCK", "KCEEKRRbbRRKEECK", "KCEKRRRrrRRRKECK", "KEEKRRrrrrRRKEEK", "KEEKrrrbbrrrKEEK", "KbEEKrrbbrrKEEbK", "KbbEEKbbbbKEEbbK", "..KbbEKbbKEbbK..", "..KKbbKKKKbbKK..", "....KKKKKKKK....", "................", "................"];
MON_ARCH.avatar=["..YYYYYYYYYYYY..", ".YfffYYYYYYfffY.", "YfYYYYYYYYYYYYfY", "YfYKKKKKKKKKKYfY", "YfKYYYYYYYYYYKfY", "KKKYWKYYYYKWYKKK", "..KYYYYYYYYYYK..", "..KYYYmmmmYYYK..", "..KKYYYYYYYYKK..", "..KfWWWWWWWWfK..", "KKKWWWWWWWWWWKKK", "KfWKWWWWWWWWKWfK", "KfWKWWWWWWWWKWfK", ".KKKWWWWWWWWKKK.", "...KfWWffWWfK...", "...KKKKKKKKKK..."];
MON_ARCH.final_lord=["F.F.F.F..F.F.F.F", "fFfFfFfFFfFfFfFf", "KFfFfFfFFfFfFfFK", "KDDDDDDDDDDDDDDK", "KDDRDDRDDRDDRDDK", "KDDDDDDDDDDDDDDK", "KDKKKKKKKKKKKKDK", "KDDKDDDDDDDDKDDK", "KKDDDDDDDDDDDDKK", ".KDDddDDDDddDDK.", "KDDdKDdDDdDKdDDK", "KDDdKDdDDdDKdDDK", "KDDdKDdDDdDKdDDK", ".KDKKDKKKKDKKDK.", "..KDDDDDDDDDDK..", "..KKKKKKKKKKKK.."];
MON_ARCH.dimension=["....KKKKKKKK....", "..KKCCCCCCCCKK..", ".KCCPPPPPPPPCCK.", ".KCPPKKKKKKPPCK.", "KCPPKPPPPPPKPPCK", "KCPKPPCCCCPPKPCK", "KCPKPCCCCCCPKPCK", "KCPKPCKKKKCPKPCK", "KCPKPCCCCCCPKPCK", "KCPPKPPPPPPKPPCK", "KCCPPKKKKKKPPCCK", ".KCCPPPPPPPPCCK.", "..KKCCCCCCCCKK..", "....KKKKKKKK....", "................", "................"];
MON_ARCH.void=["....KKKKKKKK....", "..KKDDDDDDDDKK..", ".KDDDDDpDDDDDDK.", ".KDDDWWWWWWDDDK.", "KDDDWKKKKKKWDDDK", "KDDWKDDDDDDKWDDK", "KDDWKDDDDDDKWDDK", "KDDWKDDpDDDKWDDK", "KDDWKDDpDDDKWDDK", "KDDDWKKKKKKWDDDK", "KDDDDWWWWWWDDDDK", ".KDDDDDpDDDDDDK.", "..KKDDDDDDDDKK..", "....KKKKKKKK....", "................", "................"];
MON_ARCH.pirate_king=["................", "...KKKKKKKKKK...", "..KDDDDDDDDDDK..", ".KDDDDDWWDDDDDK.", "KKKKKKKKKKKKKKWK", "..KSSSSSSSKKKKw.", "..KSKSSSSSKKKKw.", "..KSSSSSSSSSSKw.", "..KDDDDDDDDDDKw.", ".KDDDDDDDDDDDDw.", "KRRKDDDDDDDDKRwK", "KRYKRRRRRRRRKYwK", "KRRKRYRRRRYRKRwK", ".KKKRRRRRRRRKNNN", "...KNNK..KNNK...", "...KKKK..KKKK..."];
MON_ARCH.sky_pirate_king=["................", "...KKKKKKKKKK...", "..KNNNNNNNNNNK..", ".KNNNNNNNNNNNNK.", ".KNKKKKKKKKKKNK.", ".KNKCCWKKWCCKNK.", "..KSSSSSSSSSSK..", "..KSSSmmmmSSSK..", "..KKSSSSSSSSKK..", "KKKKRRRRRRRRKKKK", "KWWKBBBBBBBBKWWK", "KWwWKBYBBYBKWwWK", "KWWwKBBBBBBKwWWK", ".KWKKBBBBBBKKWK.", "...KbbK..KbbK...", "...KKKK..KKKK..."];
MON_ARCH.k_mock=["................", "..K.K.K..K.K.K..", "..KYYYYYYYYYYK..", "..KYKYKYYKYKYK..", "..KSSSSSSSSSSKW.", "..KSKSSSSSSKSKw.", "..KSSSSSSSSSSKZ.", "..KSSmmmmmmSSKZ.", "..KKSSSSSSSSKKZ.", ".KZZZZZZZZZZZZZ.", "KSZKZhZZZZhZKZZK", "KSZKZZZZZZZZKZZK", ".KKKZZZZZZZZKKK.", "...KbbK..KbbK...", "...KbbK..KbbK...", "...KKKK..KKKK..."];
MON_ARCH.k_cand=["................", "...KKKKKKKKKK...", "..KggggGGggggK..", "..KgGGGGGGGGgK..", "..KSSSSSSSSSSK..", "..KSKSSSSSSKSK..", "..KSSSSSSSSSSK..", "..KSSSmmmmSSSK..", "..KKSSSSSSSSKK..", ".KBBWWBBBBBBBBK.", "KBBKBBWBBBBBKBBK", "KSBKBBBWBBBBKBSK", ".KKKBBBBWBBBKKK.", "...KBBK..KBBK...", "...KBBK..KBBK...", "...KKKK..KKKK..."];
MON_ARCH.k_plain=["................", "...KKKKKKKKKK...", "..KGGGGGGGGGGK..", ".KGggGGGGGGggGK.", ".KGSSSSSSSSSSCK.", ".KGSKSSSSSSKSCW.", ".KGSSSSSSSSSSGw.", "..KSSmmmmmmSSKw.", "..KKGGGGGGGGKKw.", ".KGGGGGGGGGGGGw.", "KGGKGGgGGgGGKGwK", "KGGKGGGGGGGGKGwK", ".KKKGGGGGGGGKKw.", "...KGGK..KGGKNNN", "...KGGK..KGGK...", "...KKKK..KKKK..."];
MON_ARCH.k_chance=["..........K.K...", "...KKKKKKKYKY...", "..KWWWWWWWYYYK..", ".KWWWWWWWWWWWWK.", "..KKKKKKKKKKKK..", "..KSSSSSSSSSSK..", "..KSKSSSSSSKSK..", "..KSSSmmmmSSSK..", "..KKSSSSSSSSKK..", ".KWWWWWWWWWWWWK.", "KSWKWWWWWWWWKWSK", "KSWKWYWWWWYWKWSK", ".KKKWWWWWWWWKKK.", "...KNNK..KNNK...", "...KNNK..KNNK...", "...KKKK..KKKK..."];
MON_ARCH.k_best=["Y.............wg", "YY.KKKK..KKKK.wg", ".YKYYYYYYYYYYKwg", "..KYYRYYYYRYYKwg", "..KDDDDDDDDDDKwg", "..KDKRRDDRRKDKwg", "..KDDDDDDDDDDKwg", "...KKDDDDDDKK.wg", ".KYYYYYYYYYYYYwg", "KYYYKYYYYYYKYYwg", "KYyYKYRYYRYKYywg", "KYYYKYYYYYYKYYwg", ".KKKKYYYYYYKKYYY", "...KYYK..KYYK.N.", "...KyyK..KyyK...", "...KKKK..KKKK..."];
MON_ARCH.k_heir=["................", "...KKKK..KKKK.W.", "..KNNNNNNNNNNKC.", ".KNNNNNNNNNNNWC.", ".KNKSSSSSSSSKWC.", ".KNKSKSSSSKSKWC.", "..KSSSSSSSSSSWC.", "..KSSSmmmmSSSWC.", "..KKRRRRRRRRKWC.", ".KRRRBBBBBBRRWC.", "KRRRKBBBBBBKRWCK", "KRRRKBBBBBBKRRCK", "KRRKKBBBBBBKKNNN", ".KRKBBK..KBBKRK.", "..KKBBK..KBBKK..", "...KKKK..KKKK..."];
MON_ARCH.k_boss=["................", "................", "....KKKKKKKK....", "..KKSSSSSSSSKK..", "..KSSSSSSSSSSK..", "..KWKSSSSSSKWK..", "..KSSSSSSSSSSK..", "..KWWWWWWWWWWK..", "..KWWWWWWWWWWYYY", ".KDDDDDDDDDDDDH.", "KDDKDDRDDRDDKDHK", "KDDKDDDDDDDDKDHK", "KSDKDDDDDDDDKDHK", ".KKKDDDDDDDDKKH.", "..KDDDK..KDDDKH.", "..KKKKK..KKKKKH."];
MON_ARCH.k_anti=["................", "...KKKKKKKKKK...", "..KWWWWWWWWWWK..", ".KWWwwwwwwwwWWK.", ".KWKKKKKKKKKKWK.", ".KWKRRRRRRRRKWK.", ".KWWWWWWWWWWWWK.", "..KKWWWWWWWWKK..", ".KWWWWWWWWWWWWK.", "KWWWKWRRRRWKWWWK", "KWwKWRRKKRRWKwWK", "KWWKWRWRRWRWKWWK", ".KKKWWRRRRWWKKK.", "...KWWK..KWWK...", "...KwwK..KwwK...", "...KKKK..KKKK..."];
MON_ARCH.k_shadow=["................", "...KKKKKKKKKK...", "..KpppPPPPpppK..", ".KppPPPPPPPPppK.", ".KpPPPPPPPPPPpK.", ".KpPYYPPPPYYPpK.", ".KpPPPPPPPPPPpK.", "..KpPPPPPPPPpK..", ".KppPPPPPPPPppK.", "KppPPPPPPPPPPppK", "KpPPPppppppPPPpK", "KpPPPPPPPPPPPPpK", ".KpPPPPppPPPPpK.", "..KpPpK..KpPpK..", "...KpPK..KPpK...", "....K.K..K.K...."];
MON_ARCH.k_called=["................", "...KKKKKKKKKK...", "..KnnnnNNnnnnK..", ".KnNNNNNNNNNNnK.", "KKKKKKKKKKKKKKKK", "..KSSSSSSSSSSK..", "..KSKSSSSSSKSK..", "..KSSSSSSSSSSK..", "..KSSKKKKKWWRK..", ".KttTTTTTTTTttK.", "KttTKTTTTTTKTttK", "KttTKTTTTTTKTttK", "KtTTKTTTTTTKTTtK", ".KKKTTTTTTTTKKK.", "...KttK..KttK...", "...KKKK..KKKK..."];
MON_ARCH.master_knight=["......YYYY......", ".....YYyyYY.....", "....KDDDDDDK....", "...KDDddddDDK...", "...KDKYKKYKDK...", "...KDdWWWWdDK...", "..KKDWWWWWWDKK..", ".KGKDDWWWWDDKGK.", "KGGKDDdDDdDDKGGK", "KGGKDYDDDDYDKGGK", "KGKKDDDDDDDDKKGK", ".KKDDDDDDDDDDKK.", "..KDDKDDDDKDDK..", "..KDDKDDDDKDDK..", "..KddKddddKddK..", "..KKKKKKKKKKKK.."];
MON_ARCH.magician=[".......KK.......", "......KPPK......", ".....KPPPPK.....", "....KPPppPPK....", "...KPYPPPPYPK...", "..KKKKKKKKKKKK..", "...KSSSSSSSSK...", "...KSKSSSSKSK...", "...KSSssssSSK...", "..KPPPPPPPPPPK..", ".KPPYPPPPPPYPPK.", ".KPPPPPppPPPPPK.", ".KSPPPPppPPPPSK.", "..KPPPPppPPPPK..", "..KPPPppppPPPK..", "..KKKKKKKKKKKK.."];
MON_ARCH.three_dragon=[".K...KKKKKK...K.", "KEK.KEEEEEEK.KEK", "KRK.KEREEREK.KRK", "KEEKKEEEEEEKKEEK", ".KEEEWWWWWWEEEK.", "..KEEEEEEEEEEK..", ".KEEEEEeeEEEEEK.", "KEEEEeeeeeeEEEEK", "KEEEeeYYYYeeEEEK", "KEEEeYYYYYYeEEEK", ".KEEeYYYYYYeEEK.", "..KEEeYYYYeEEK..", "..KEEEeeeeEEEK..", "..KEKEKEEKEKEK..", "..KKKKKKKKKKKK..", "................"];
MON_ARCH.asura=[".....KYKKYK.....", "..KK.KYYYYK.KK..", ".KRRKKRRRRKKRRK.", ".KWRKRWRRWRKRWK.", ".KRRKRRRRRRKRRK.", "..KKKKRmmRKKKK..", "S.....KRRK.....S", "rr..KKRYYRKK..rr", ".rrKRRYRRYRRKrr.", "...KRRRYYRRRK...", "SrrrRRRRRRRRrrrS", "...KRRRRRRRRK...", ".rrKKYYYYYYKKrr.", "S...KyYyyYyK...S", "....KRRK.RRK....", "...KKKK..KKKK..."];   // 阿修羅：三つの顔と六本の腕
MON_ARCH.leader=[".....KRRRRK.....", "....KRRrrRRK....", "...KBBBBBBBBK...", "..KBBSSSSSSBBK..", "..KBSKSSSSKSBK..", "..KBSSssssSSBK..", "...KBBBBBBBBK...", "..KYBBBBBBBBYK..", ".KBBYBBbbBBYBBK.", ".KBBBYBbbBYBBBK.", ".KSBBBBbbBBBBSK.", "..KBBBbbbbBBBK..", "..KBBKBbbBKBBK..", "..KbbKbbbbKbbK..", "..KKKKKKKKKKKK..", "................"];
MON_ARCH.seeker=["....KKKKKKKK....", "...KNNNNNNNNK...", "..KNNNnnnnNNNK..", ".KNNNNNnnNNNNNK.", ".KKKKKKKKKKKKKK.", "..KSSSSSSSSSSK..", "..KCCKCCCCKCCK..", "..KCWKCWWCKWCK..", "..KSSSssssSSSK..", "..KsSmmmmmmSsK..", ".KHHHHHHHHHHHHK.", "KHHYHHhhhhHHYHHK", "KhHHHHhhhhHHHHhK", ".KHHKHHhhHHKHHK.", ".KnnKnnnnnnKnnK.", "................"];
MON_ARCH.revolutionary=["....KRRRRRRK....", "...KRRRRRRRRK...", "..KRRRrrrrRRRK..", "..KKKKKKKKKKKK..", "..KSSSSSSSSSSK..", "..KSKSSSSSSKSK..", "..KSSSssssSSSK..", "..KRRRRRRRRRRK..", ".KKDDRRRRRRDDKK.", "KDDDDRDDDDRDDDDK", "KDSDDDDDDDDDDSDK", "KSSDDDDddDDDDSSK", ".KDDDDddddDDDDK.", ".KDDKDddddDKDDK.", ".KddKddddddKddK.", "................"];
MON_ARCH.follower=["....KKKKKKKK....", "...KggGggGggK...", "..KggGGGGGGggK..", "..KgGKKKKKKGgK..", "..KgGKWKKWKGgK..", "..KgGKKKKKKGgK..", "..KggGGGGGGggK..", ".KggggGGGGggggK.", ".KgwgggGGgggwgK.", "KgwwgggGGgggwwgK", "KgwggGGGGGGggwgK", "KggggGGGGGGggggK", ".KgggGGGGGGgggK.", ".KgGgKGGGGKgGgK.", ".KKKKKKKKKKKKKK.", "................"];
MON_ARCH.priest=["....KYYYYYYK....", "...KY......YK...", "....KYYYYYYK....", "...KSSSSSSSSK...", "...KSKSSSSKSK...", "...KSSssssSSK...", "...KWWWWWWWWK...", ".KWWWWYWWYWWWWK.", ".KWWWYYYYYYWWWK.", ".KWWWWYWWYWWWWK.", ".KWWWWYwwYWWWWK.", ".KwWWWWwwWWWWwK.", ".KwWWWwwwwWWWwK.", ".KwwwwKwwKwwwwK.", ".KKKKKKKKKKKKKK.", "................"];
MON_ARCH.loser=[".....KKKKKK.....", "................", "....KKKKKKKK....", "...KWWWWWWWWK...", "...KSKSSSSKSK...", "...KSssssssSK...", "..KKDDDDDDDDKK..", ".KWKDdDDDDdDKWK.", "KWWKDDdDDdDDKWWK", "KSKKDDDDDDDDKKSK", ".KKGDDDDDDDDGKK.", "..KGDDDDDDDDGK..", "..KGDDKDDKDDGK..", "..KGGKGGGGKGGK..", "..KKKKKKKKKKKK..", "................"];
MON_ARCH.dancer=["F..F..FFFF..F..F", ".FFFFFFFFFFFFFF.", ".FFfFFFFFFFFfFF.", "..KSSSSSSSSSSK..", "..KSKSSSSSSKSK..", "..KSSSmmmmSSSK..", "SKYYYYYYYYYYYYKS", "SKYYyYYYYYYyYYKS", ".KYYyYYyyYYyYYK.", "..KYYYyyyyYYYK..", "..KbbbBBBBbbbK..", "..KbBKBBBBKBbK..", ".KSK........KSK.", "KSK..........KSK", "KK............KK", "................"];
Object.assign(SPR,MON_ARCH);
SPR.gunman=["................",".....KKKKK......","....KNNNNNK.....","....KNNNNNK.....",".KKKnnnnnnnKKK..","...KSSSSSSSK....","...KSKSSSKSK....","...KRRRRRRRK....","..KBBBBBBBBBK...",".KBBBBBBBBBBBK..",".KBBBBBBBBBBSggg",".KBBBBBBBBBBBK..","..KDDDDDDDDDK...","...KDDK..KDDK...","...KNNK..KNNK...","..KKKKK.KKKKK..."];   // ガンマン（ポンチョにカウボーイハット、右手にリボルバー）
Object.assign(SPR,{dracula:["................", ".....KKKKKK.....", "....KKKKKKKK....", "....KwwKKwwK....", "....KwRwwRwK....", "....KwwwwwwK....", "....KwWwwWwK....", ".....KwwwwK.....", "..KKKRRwwRRKKK..", ".KRRKRRRRRRKRRK.", "KRRRKRrRRrRKRRRK", "KRrRKRRRRRRKRrRK", "KRRRKKRRRRKKRRRK", ".KRRK.KRRK.KRRK.", "..KK..KKKK..KK..", "................"],medusa:["T..T..T..T..T..T", ".TtTtTTTTtTtTtT.", "..KTTTTTTTTTTK..", "...KEEEEEEEEK...", "...KEfKEEKfEK...", "...KEEEEEEEEK...", "...KEEmmmmEEK...", "....KEEEEEEK....", "...KKPPEEPPKK...", "..KPPPPPPPPPPK..", ".KEKPPpPPpPPKEK.", ".KEKPPPPPPPPKEK.", "..KKPPpPPpPPKK..", "...KPPPPPPPPK...", "...KPPKKKKPPK...", "...KKKK..KKKK..."],werewolf:["................", ".KK..........KK.", ".KNK........KNK.", ".KNNK..KK..KNNK.", "..KNNKNNNNKNNK..", "..KNNNNNNNNNNK..", "..KNfKNNNNKfNK..", "...KNNNNNNNNK...", "....KNNKKNNK....", ".....KNnnNK.....", "....KKNWWNKK....", "..KKNNKNNKNNKK..", ".KNwNKNNNNKNwNK.", "KNNNKKGNNGKKNNNK", ".KKK.KNNNNK.KKK.", "...KKKK..KKKK..."]});   // ドラキュラ・メデューサ・狼男（旧・オーク系の3体）
Object.assign(SPR,{orc_young:["................", ".....KKKKKK.....", "....KOOOOOOK....", "...KOOOOOOOOK...", "..KOOWKOOKWOOK..", "..KOOWKOOKWOOK..", "..KOOOOOOOOOOK..", "...KOWOOOOWOK...", "....KOKKKKOK....", "..KKKOOOOOOKKK..", ".KOOKOOooOOKOOK.", ".KOOKKnnnnKKOOK.", "..KK.KnNNnK.KK..", ".....KOOKOOK....", "....KOOK.KOOK...", "....KKK...KKK..."],mummy:["................", "....KKKKKKK.....", "...KwwwwwwwK....", "...KwgwwwgwK....", "...KKKRKKRKK....", "...KwwwwwwwK....", "....KwgwgwK.....", "..KKKwwwwwKKK...", ".KwwKgwwwgKwwK..", ".KwgKwwgwwKwgK..", "KwwwKwwwwwKwwwK.", "KgKKKgwwgwKKKgK.", "....KwwwwwK.....", "....KwgKgwK.....", "....KwwKwwK.....", "...KKKK.KKKK...."]});   // 若いオーク・ミイラ（旧・ゴブリン系の2体）
Object.assign(SPR,{assassin:["................", "......KKKK......", ".....KGGGGK.....", "....KGGGGGGK....", "....KGKKKKGK....", "....KGKRKRGK....", "....KGKKKKGK....", ".....KGGGGK.....", "....KRRRRRRK...w", "...KGGGGGGGGK.wg", "..KGGGGGGGGGKKw.", "..KGGKGGGGKGGK..", "...KKKGGGGKKK...", ".....KGGGGK.....", ".....KGKKGK.....", "....KKKK.KKKK..."]});   // アサシン（旧・巨大ムカデ）
Object.assign(SPR,{"gargoyle":["..K..........K..", "..KK.KKKKKK.KK..", "..KgKKggggKKgK..", ".KgGKgRggRgKGgK.", ".KgGKggggggKGgK.", "KgGGKgKKKKgKGGgK", "KGGGKKggggKKGGGK", "KGGGGKGGGGKGGGGK", "KGGGKKGGGGKKGGGK", ".KGKKGgGGgGKKGK.", ".KKK.KGGGGK.KKK.", ".....KGGGGK.....", "....KGGKKGGK....", "...KGGK..KGGK...", "...KKGK..KGKK...", "....KKK..KKK...."],"monk":["................", ".....KKKKKK.....", "....KSSSSSSK....", "...KSSSSSSSSK...", "...KSKSSSSKSK...", "...KSSSSSSSSK...", "....KSSmmSSK....", ".....KKSSKK.....", "...KKFFFFFFKK...", "..KSKFFFFFFKSK..", "..KSKFFffFFKSK..", "...KKFFFFFFKK...", "....KFFFFFFK....", "....KFFKKFFK....", "....KssKKssK....", "....KKKK.KKKK..."],"samurai":["......KKK.......", ".....KDDDK......", "....KDDDDDK....w", "...KKKKKKKKK..wg", "...KSSSSSSSK.wg.", "...KSKSSSKSKwg..", "...KSSSSSSSKg...", "....KSSmmSKK....", "..KKKRRRRRRKKK..", "..KRKRRrrRRKRK..", ".KSKKRRRRRRKKSK.", "..KKKRRyyRRKKK..", "....KRRRRRRK....", "....KDDKKDDK....", "....KDDK.KDDK...", "....KKKK.KKKK..."]});   // ガーゴイル・モンク・侍
Object.assign(SPR,{"alien_moon": ["...Y........Y...", "....K......K....", ".....KKKKKK.....", "....KYYYYWYK....", "...KYYyYYYYYK...", "..KYYYYYYyyYYK..", "..KYKKYYYYKKYK..", "..KYKWYYYYKWYK..", "..KYYYYyYYYYYK..", "..KyYYYYYYyYYK..", "...KYYYKKYYYK...", "....KKYYYYKK....", "..KwwwKKKKwwwK..", "..KwgK.KK.KgwK..", "...KK.KggK.KK...", "......KKKK......"], daphnia:["................","...K..K.........","..K.KK.K........",".K...KKKKKKK....","....KCCCCCCCK...","...KCWWCCCCCCK..","..KKCWKCCyyCCCK.","..KWKCCCCyyyCCK.","..KKKCCCCCCCCCK.","...KCCCCCCCCCK..","....KKCCCCCCK...","....K.KKKKKK....","...K...K.K..K...","..K.........K...","................","................"]});
SPR.general_halo=SPR.general.map((r,i)=>i===0?'....yYYYYYYy....':r);   // 輪っか付き（元の身体）
SPR.daphnia_leader=SPR.daphnia.map(r=>r.split('').map(c=>c==='C'?'E':c==='y'?'R':c).join(''));   // 緑のリーダー
SPR.daphnia_king=SPR.daphnia.map((r,i)=>{ r=r.split('').map(c=>c==='C'?'P':c==='y'?'Y':c); if(i===2){ r[6]='Y'; r[8]='Y'; r[10]='Y'; } if(i===1){ r[6]='Y'; r[8]='Y'; r[10]='Y'; } return r.join(''); });   // 紫の王様（冠つき）
SPR.daphnia=["................","................","................","................","................","................","................","................",".....K..K.......","....KKKKKKK.....","....KWKCCCCK....","....KKCCyyCK....","....KCCCCCCK....",".....KKKKKK.....","....K.K..K.K....","................"];   // 最弱のミジンコは小さく（リーダー・キングは元の大きさ）
SPR.spirit=SPR.ghost.map(r=>r.split('').map(c=>c==='w'?'C':c==='W'?'w':c).join(''));
Object.assign(SPR,{"alien_mars": ["..Y..........Y..", "...K........K...", "....KKKKKKKK....", "...KRRRRRRRRK...", "..KRRRRRRRRRRK..", "..KRKKKRRKKKRK..", "..KRKWKRRKWKRK..", "..KRKKKRRKKKRK..", "..KRRRRRRRRRRK..", "...KRRrKKrRRK...", "....KRRRRRRK....", "..KKKRRrrRRKKK..", ".KRRKRRRRRRKRRK.", ".KrKKrRRRRrKKrK.", "..K.KRRKKRRK.K..", "....KKK..KKK...."], "alien_mercury": [".......KK.......", "......KwwK......", ".....KwwwwK.....", "....KwgggwwK....", "...KwgCCCCgwK...", "...KgCKKKKCgK...", "...KgCKWKKCgK...", "...KwgCCCCgwK...", "....KwggggwK....", ".....KKggKK.....", "..KK.KwwwwK.KK..", ".KwwKKgwwgKKwwK.", ".KgwK.KggK.KwgK.", ".KggK.KwwK.KggK.", "..KK..KggK..KK..", "......KKKK......"], "alien_venus": ["...F..F..F..F...", "..FfF.FfF.FfF...", "...KKKKKKKKKK...", "..KYYYYYYYYYYK..", ".KYYyYYYYYYyYYK.", ".KYKKKYYYYKKKYK.", ".KYKPKYYYYKPKYK.", ".KYKKKYYYYKKKYK.", ".KYYYYYmmYYYYYK.", "..KyYYYYYYYYyK..", "...KKyYYYYyKK...", "..KFfKKyyKKfFK..", ".KFfFKYyyYKFfFK.", "..KKKKYYYYKKKK..", "......KFFK......", ".....KKKKKK....."], "alien_saturn": ["................", ".....KKKKKK.....", "...KKZZZZZZKK...", "..KZZZZZZZZZZK..", "..KZKKZZZZKKZK..", "..KZKWZZZZKWZK..", ".KKZZZZZZZZZZKK.", "KYyKKKmmmmKKKyYK", "KyYYyKKKKKKyYYyK", ".KKyYYYYYYYYyKK.", "..KZZKKKKKKZZK..", "..KZZZZZZZZZZK..", "...KKZZZZZZKK...", "....KZK..KZK....", ".....KK..KK.....", "................"], "alien_sun": ["F...F..ff..F...F", ".F.F..fYYf..F.F.", "..F.FKYYYYKF.F..", "F..KKYYYYYYKK..F", "..KYYyYYYYyYYK..", "F.KYKKKYYKKKYK.F", "..KYKRKYYKRKYK..", "F.KYKKKYYKKKYK.F", "..KYYYYmmYYYYK..", "F..KyYYYYYYyK..F", "..KKKKYyyYKKKK..", ".FKFfFKYYKFfFKF.", "F.KFFfKYYKfFFK.F", "..KKKKKYYKKKKK..", "F....KKFFKK....F", "......KKKK......"]});
// 各モンスターの見た目：[元の絵, 色の置き換え]
const MON_SPR={
'ミジンコ':['daphnia'],'ミジンコリーダー':['daphnia_leader'],'ミジンコキング':['daphnia_king'],'駆け出し兵隊長':['novice'],'元の身体':['general_halo'],'ネクロマンサー':['mage',{P:'T',p:'t'}],'歴戦の英雄':['hero'],
'ハエの群れ':['fly'],'蚊':['mosquito'],'カエルの群れ':['frog'],'ミミズの群れ':['worm'],'アリの行列':['ant'],'コガネムシの群れ':['beetle'],
'何匹かのスライム':['slime'],
'野ネズミの群れ':['rat'],'毒キノコの群れ':['mushroom'],'大グモの巣':['spider'],'コボルトの一団':['kobold'],'洞窟のヘビ':['snake',{E:'T',e:'t'}],
'コウモリの群れ':['bat'],'吸血コウモリの大群':['bat',{p:'r',P:'R'}],'ゴブリンの斥候':['gunman'],'野盗の一団':['bandit'],'巨大ムカデ':['assassin'],'沼のリザードマン':['lizardman'],
'ゴブリンの集団':['orc_young'],'ゴブリンの戦士団':['goblin'],'ホブゴブリンの群れ':['mummy'],'墓場の亡霊':['gargoyle'],'ゾンビの群れ':['zombie'],'ジャックランタン':['jack'],
'骸骨戦士の集団':['samurai'],'骸骨弓兵団':['farmer'],'動く鎧の群れ':['armor'],'死霊術師の一団':['necromancer'],'呪われた農夫たち':['monk'],
'オークの軍勢':['medusa'],'オークの斥候隊':['dracula'],'オークの戦士長':['werewolf'],'トロルの群れ':['troll'],'山賊王の軍':['bandit_king'],'猛牛の戦車隊':['bull'],'暗黒の傭兵団':['mercenary'],
'暗黒騎士団':['darkknight'],'暗黒騎士の精鋭':['master_knight'],'魔術師団':['magician'],'小竜の群れ':['drakelet'],'火を吹くワイバーン':['wyvern'],'竜騎士団':['dragoon'],
'古龍':['dragon'],'氷の古竜':['ice_dragon'],'雷を操る竜':['thunder_dragon'],'双頭の竜':['asura'],'山を砕く巨竜':['colossus_dragon'],'巨人の先遣隊':['leader'],
'地平線いっぱいの巨人族':['seeker'],'嵐の巨人族':['revolutionary'],'炎の巨人王':['follower'],'悪魔の斥候':['priest'],'地獄の番犬':['loser'],'悪魔の軍団':['demon',{P:'R',p:'r'}],
'全ての邪悪を背負った魔王':['evil_lord'],'魔王の側近':['dancer'],'魔王の親衛隊':['guard_elite'],'暗黒の四天王':['four_kings'],'魔王の影':['shadow'],'魔王の化身':['avatar'],
'不死身の魔王':['immortal'],
'月の民':['alien_moon'],'火星人':['alien_mars'],'水星人':['alien_mercury'],'金星人':['alien_venus'],'土星人':['alien_saturn'],'太陽神':['alien_sun'],
'深淵の魔王':['abyss_lord'],'終焉の魔王':['final_lord'],'滅びの化身':['ruin'],'星を喰らうもの':['orb'],'次元を砕く者':['dimension'],'時の支配者':['time_lord'],'世界の終わり':['world_end'],'全てを無に帰すもの':['void']
};
function monSprKey(w){
  const id=w.id||w.name, d=MON_SPR[id]||MON_SPR_EXTRA[id]; if(!d||!SPR[d[0]]) return WAVE_SPR[w.tier]||'slime';
  if(!d[1]) return d[0];
  const key='m_'+id;
  if(!SPR[key]) SPR[key]=SPR[d[0]].map(r=>r.split('').map(c=>d[1][c]||c).join(''));
  return key;
}

const SPRF={"novice": [["................", ".....KKKKKK.....", "....KNNNNNNK....", "...KNNNNNNNNK...", "...KNNNNNNNNK...", "..KKSSSSSSSSKK..", "...KSKSSSSKSK...", "...KSSSSSSSSK...", "....KSSmmSSK....", ".....KKKKKK.....", "..KKKKEEEEKKw...", ".KNNNKEEeEEKwg..", ".KNnNKEEEEEKNg..", ".KNNNKEEEEEK.N..", "......KKnKnK....", "........KKKK...."], ["................", ".....KKKKKK.....", "....KNNNNNNK....", "...KNNNNNNNNK...", "...KNNNNNNNNK...", "..KKSSSSSSSSKK..", "...KSKSSSSKSK...", "...KSSSSSSSSK...", "....KSSmmSSK....", ".....KKKKKK.....", "..KKKKEEEEKKw...", ".KNNNKEEeEEKwg..", ".KNnNKEEEEEKNg..", ".KNNNKEEEEEK.N..", "..KKK.KnKKKK....", "......KK........"]], "general": [["................", "......KRRK......", ".....KRRRRK.....", "....KggggggK....", "...KgwwggwwgK...", "...KgGGGGGGgK...", "...KgSKSSKSgK...", "...KgSSSSSSgK...", "....KgSmmSgK....", "..KKKKggggKKKK..", ".KBBKgGYYGgKwKK.", ".KBbKgGGGGgKwgK.", ".KBBKggggggKNgK.", "..KKKKGGGGKKNKK.", "....KKK..KGGK...", "..........KKK..."], ["................", "......KRRK......", ".....KRRRRK.....", "....KggggggK....", "...KgwwggwwgK...", "...KgGGGGGGgK...", "...KgSKSSKSgK...", "...KgSSSSSSgK...", "....KgSmmSgK....", "..KKKKggggKKKK..", ".KBBKgGYYGgKwKK.", ".KBbKgGGGGgKwgK.", ".KBBKggggggKNgK.", "..KKKKGGGGKKNKK.", "....KGGK..KKK...", "....KKK........."]], "hero": [["..K..........K..", ".KwK..KYYK..KwK.", ".KwKKKYYYYKKKwK.", "..KKYYYYYYYYKK..", "...KYyyyyyyYK...", "...KYSKSSKSYK...", "...KYSSSSSSYK...", "....KYSmmSYK....", "..KKKKYYYYKKKK..", ".KPPKYyWWyYKwKK.", ".KPpKYyYYyYKwgK.", ".KPPKYYYYYYKYgK.", "..KKKKyYYyKKYKK.", "....KYYK.KYYK...", "....KKK..KyyK...", "..........KKK..."], ["..K..........K..", ".KwK..KYYK..KwK.", ".KwKKKYYYYKKKwK.", "..KKYYYYYYYYKK..", "...KYyyyyyyYK...", "...KYSKSSKSYK...", "...KYSSSSSSYK...", "....KYSmmSYK....", "..KKKKYYYYKKKK..", ".KPPKYyWWyYKwKK.", ".KPpKYyYYyYKwgK.", ".KPPKYYYYYYKYgK.", "..KKKKyYYyKKYKK.", "....KYYK.KYYK...", "....KyyK..KKK...", "....KKK........."]], "goblin": [["................", "..KK........KK..", ".KEEK..KK..KEEK.", "KEEEEKKEEKKEEEEK", ".KEEEKEEEEKEEEK.", "..KKEEWKEEWKEKK.", "....KEEEEEEEK...", "....KEEmmmEEK...", ".....KKEEEKK....", "...KKKNNNNKKwK..", "..KNNKNnNNKwgK..", "..KEEKNNNNKNK...", "...KKNKNNK.K....", "....KKK..KNNK...", "..........KKK...", "................"], ["................", "..KK........KK..", ".KEEK..KK..KEEK.", "KEEEEKKEEKKEEEEK", ".KEEEKEEEEKEEEK.", "..KKEEWKEEWKEKK.", "....KEEEEEEEK...", "....KEEmmmEEK...", ".....KKEEEKK....", "...KKKNNNNKKwK..", "..KNNKNnNNKwgK..", "..KEEKNNNNKNK...", "...KK.KNNKNKK...", "....KNNK..KKK...", "....KKK.........", "................"]], "skeleton": [["................", ".....KKKKKK.....", "....KwwwwwwK....", "...KwwwwwwwwK...", "...KwKKwwKKwK...", "...KwKKwwKKwK...", "....KwwKKwwK....", "....KwKwwKwK....", ".....KKKKKK.....", "...KKKgwwgKKKw..", "..KgGKwgwgKwKg..", "..KggKgwwgKwgK..", "..KGGKwgwgKwK...", "...KKwKgwK.K....", "....KKK..KwwK...", "..........KKK..."], ["................", ".....KKKKKK.....", "....KwwwwwwK....", "...KwwwwwwwwK...", "...KwKKwwKKwK...", "...KwKKwwKKwK...", "....KwwKKwwK....", "....KwKwwKwK....", ".....KKKKKK.....", "...KKKgwwgKKKw..", "..KgGKwgwgKwKg..", "..KggKgwwgKwgK..", "..KGGKwgwgKwK...", "...KK.KgwKwKK...", "....KwwK..KKK...", "....KKK........."]], "orc": [["................", "....KKKKKKKK....", "...KOOOOOOOOK...", "..KOOKOOOOKOOK..", "..KOOOOOOOOOOK..", "..KOOWOOOOWOOK..", "..KOOWKKKKWOOK..", "...KKKOOOOKKK...", "..KGGKKKKKKGGK..", ".KGgGKOOOOKGgGK.", ".KGGGKooooKGGGK.", "KNKKGKOOOOKGKKNK", "KNwKKKooooKKKwNK", "KNK.KGGKKGGK.KNK", "....KKK..KGGK...", "..........KKK..."], ["................", "....KKKKKKKK....", "...KOOOOOOOOK...", "..KOOKOOOOKOOK..", "..KOOOOOOOOOOK..", "..KOOWOOOOWOOK..", "..KOOWKKKKWOOK..", "...KKKOOOOKKK...", "..KGGKKKKKKGGK..", ".KGgGKOOOOKGgGK.", ".KGGGKooooKGGGK.", "KNKKGKOOOOKGKKNK", "KNwKKKooooKKKwNK", "KNK.KGGKKGGKKKNK", "....KGGK..KKK...", "....KKK........."]], "darkknight": [["......KRRK......", ".....KRRRRK.....", "....KDDddDDK....", "...KDddddddDK...", "...KDKKKKKKDK...", "...KDRRDDRRDK...", "...KDddDDddDK...", "....KDDDDDDK....", "..KKKKddddKKKK..", ".KdDdKDRRDKdDdK.", ".KDDDKDddDKDDDK.", ".KddDKDDDDKDddK.", "..KKKKDDDDKKKK..", "....KDDK.KDDK...", "....KKK..KddK...", "..........KKK..."], ["......KRRK......", ".....KRRRRK.....", "....KDDddDDK....", "...KDddddddDK...", "...KDKKKKKKDK...", "...KDRRDDRRDK...", "...KDddDDddDK...", "....KDDDDDDK....", "..KKKKddddKKKK..", ".KdDdKDRRDKdDdK.", ".KDDDKDddDKDDDK.", ".KddDKDDDDKDddK.", "..KKKKDDDDKKKK..", "....KDDK.KDDK...", "....KddK..KKK...", "....KKK........."]], "giant": [["................", "....KKKKKKKK....", "...KHHHHHHHHK...", "..KHHhHHHHhHHK..", "..KHSSSSSSSSHK..", "..KSKKSSSSKKSK..", "..KSSSSSSSSSSK..", "..KHHSSmmSSHHK..", ".KKHHHHHHHHHHKK.", "KSSKSSSSSSSSKSSK", "KSsKSSSSSSSSKSNK", "KSSKSSSSSSSSKNNK", "KKKKKnnnnnnKKNNK", "....KnNNNNnK.KK.", "....KKKKKSSK....", ".........KKKK..."], ["................", "....KKKKKKKK....", "...KHHHHHHHHK...", "..KHHhHHHHhHHK..", "..KHSSSSSSSSHK..", "..KSKKSSSSKKSK..", "..KSSSSSSSSSSK..", "..KHHSSmmSSHHK..", ".KKHHHHHHHHHHKK.", "KSSKSSSSSSSSKSSK", "KSsKSSSSSSSSKSNK", "KSSKSSSSSSSSKNNK", "KKKKKnnnnnnKKNNK", "....KnNNNNnK.KK.", "....KSSK.KKKK...", "....KKKK........"]], "bat": [["................", "................", ".......KK.......", "......KppK......", "..KK.KKppKK.KK..", ".KppKKpPPpKKppK.", "KppPK.KpppKKPppK", "KpppKKpWppWKpppK", ".KKKKKpRppRKKKK.", ".....Kppppp.....", "..KK.KKWWppK.KK.", ".KppKK.KWWKKKppK", "Kpppp.KKpppKpppp", "KpPPp..KKKKKpPPp", ".KKKK.......KKKK", "...........KK..."], ["................", "................", ".......KK.......", "......KppK......", "..KK.KKppKK.KK..", ".KppKKpPPpKKppK.", "KppPK.KpppKKPppK", "KpppKKpWppWKpppK", ".KKKKKpRppRKKKK.", ".....Kppppp.....", "..KK.KKWWppK.KK.", ".KppKK.KWWKKKppK", "Kpppp.KKpppKpppp", "KpPPp..KKKKKpPPp", ".KKKK.......KKKK", "...........KK..."]], "dragon": [[".....K....K.....", "....KrK..KrK....", "....KrrKKrrK....", "K...KRRRRRRK...K", "KK..KRYRRYRK..KK", "KrK.KRRRRRRK.KrK", "KrrKKRRKKRRKKrrK", "KrrrKRRRRRRKrrrK", "KrrrKRRWKWRKrrK.", ".KrrKRRRRRRKrrK.", ".KrrKRRyyRRKrK..", "..KrRRryyrRRrK..", "...KRRryyrRRK...", "....KKRRRRKK....", "...KKK.KK.KKK...", "..KR........RK.."], [".....K....K.....", "....KrK..KrK....", "....KrrKKrrK....", "K...KRRRRRRK...K", "KK..KRYRRYRK..KK", "KrK.KRRRRRRK.KrK", "KrrKKRRKKRRKKrrK", "KrrrKRRRRRRKrrrK", "KrrrKRRWKWRKrrK.", ".KrrKRRRRRRKrrK.", ".KrrKRRyyRRKrK..", "..KrRRryyrRRrK..", "...KRRryyrRRK...", "....KKRRRRKK....", "...KKK.KK.KKK...", "..KR........RK.."]], "demon": [["................", ".....KKKKKK.....", "KK...KppppK...KK", "KwK.KKPPPPKK.KwK", "KwwKKKppppKKKwwK", ".KwwKPPPPPPKwwK.", "..KwKPRRPPRRwK..", "..KKKPRRPPRRKK..", "..KDKPPPPPPPPKDK", ".KDdKPPWWWWPPKdD", ".KDdKKPWPPWPPKdK", ".KDdKKpPPPPpPKdK", ".KDDKKppppppKKDK", "KDdDKKKppppKKKDd", "KDddK.KppK.KKKdD", "KDDD..KKKKKKKKDD"], ["................", ".....KKKKKK.....", "KK...KppppK...KK", "KwK.KKPPPPKK.KwK", "KwwKKKppppKKKwwK", ".KwwKPPPPPPKwwK.", "..KwKPRRPPRRwK..", "..KKKPRRPPRRKK..", "..KDKPPPPPPPPKDK", ".KDdKPPWWWWPPKdD", ".KDdKKPWPPWPPKdK", ".KDdKKpPPPPpPKdK", ".KDDKKppppppKKDK", "KDdDKKKppppKKKDd", "KDddK.KppK.KKKdD", "KDDD..KKKKKKKKDD"]], "immortal": [[".F...F.YYYY..F.F", "F.F.F.KYyyYKf.f.", ".F.FKKYYYYYYKK.F", "F.KKKwKKYYKKwKK.", ".FKKKKpppppKKKKf", "f.KPPPPPPPPPPKF.", ".fKPPK.FPP.FKPKf", "F.KPPKF.PPF.KPK.", ".FKPPPPPPPPPPK.f", "f.KPPPWRWWRWPKF.", ".FKKKKPPPPKKKK..", "F.KpPpKPF.PKpPpK", ".FKppPKpPPpKPppK", "F.KKKKKppppKKKK.", ".f.KppKF.F.KppKF", "..f.KKK.f.f.KKK."], [".F...F.YYYY..F.F", "F.F.F.KYyyYKf.f.", ".F.FKKYYYYYYKK.F", "F.KKKwKKYYKKwKK.", ".FKKKKpppppKKKKf", "f.KPPPPPPPPPPKF.", ".fKPPK.FPP.FKPKf", "F.KPPKF.PPF.KPK.", ".FKPPPPPPPPPPK.f", "f.KPPPWRWWRWPKF.", ".FKKKKPPPPKKKK..", "F.KpPpKPF.PKpPpK", ".FKppPKpPPpKPppK", "F.KKKKKppppKKKK.", ".f.KppKF.F.KppKF", "..f.KKK.f.f.KKK."]], "slime": [["................", "................", "................", "................", "......KKKK......", ".....KLLEEK.....", "....KLLEEEEK....", "...KLEEEEEEEK...", "...KEWKEEWKEK...", "..KKEWKEEWKEKK..", ".KLEEEEEEEEEEEK.", ".KEEEEEmmEEEEEK.", "KLKKKEEEEEEKKKLK", "KEWKLKeeeeeKLKEK", ".KKKKKKKKKKKKKK.", "................"], ["................", "................", "................", "................", "......KKKK......", ".....KLLEEK.....", "....KLLEEEEK....", "...KLEEEEEEEK...", "...KEWKEEWKEK...", "..KKEWKEEWKEKK..", ".KLEEEEEEEEEEEK.", ".KEEEEEmmEEEEEK.", "KLKKKEEEEEEKKKLK", "KEWKLKeeeeeKLKEK", ".KKKKKKKKKKKKKK.", "................"]]};
function sprRects(g){
  let r='';
  for(let y=0;y<g.length;y++){ const row=g[y]; for(let x=0;x<row.length;x++){ const c=SPR_PAL[row[x]]; if(c&&row[x]!=='.'&&row[x]!==' ') r+=`<rect x="${x}" y="${y}" width="1" height="1" fill="${c}"/>`; } }
  return r;
}
function spriteSVG(name,px,cls,anim){
  const g=SPR[name]; if(!g) return '';
  let body;
  if(anim && SPRF[name]){
    body=`<g class="fr frA">${sprRects(g)}</g><g class="fr frL">${sprRects(SPRF[name][0])}</g><g class="fr frR">${sprRects(SPRF[name][1])}</g>`;
    cls=(cls||'')+' anim';
  } else body=sprRects(g);
  return `<svg class="spr ${cls||''}" width="${px}" height="${px}" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">${body}</svg>`;
}
function charSprName(id){ return id==='king'?'hero':id; }
function charSpr(ch,px,anim){ if(ch.mon===HUMAN_MON) return spriteSVG('general',px,'',false);
  if(ch.mon&&ch.mon2&&ch.mon3){ try{ const mk=(id,ix)=>monSprKey({id,tier:WAVES[ix].tier}); return spriteSVG(fuseSprKey3(mk(ch.mon,ch.monIdx),mk(ch.mon2,ch.monIdx2),mk(ch.mon3,ch.monIdx3)),px,'',false); }catch(e){} }
  if(ch.mon&&ch.mon2){ try{ return spriteSVG(fuseSprKey(monSprKey({id:ch.mon,tier:WAVES[ch.monIdx].tier}),monSprKey({id:ch.mon2,tier:WAVES[ch.monIdx2].tier})),px,'',false); }catch(e){} }
  return ch.mon ? spriteSVG(monSprKey({id:ch.mon,tier:WAVES[ch.monIdx].tier}),px,'',false) : spriteSVG(charSprName(ch.id),px,'',anim); }
