/* ----- 宝箱 ----- */
const ACC_PRICE_MULT=2.5;  // アクセサリー屋の値段倍率（売値は買値の半分）
const ACC_PRICE_CUT={500:100,600:100};   // 手が出しにくい値段の値下げ（元の値段→下げる額）。売値は変わらない
const accPrice=d=>{ const f=Math.round(accPriceBase(d)*ACC_PRICE_MULT); return f-(d.id.startsWith('gold_')?0:(ACC_PRICE_CUT[f]||0)); };
function accPriceBase(d){
  const id=d.id;
  if(id.startsWith('super15_')) return 100; if(id.startsWith('super2_')) return 150; if(id.startsWith('blade_')) return (COMBO_BLADES[d.color]||{}).price||350;
  if(id==='sp_double') return 150; if(id.endsWith('_out')) return 120;
  { const NP={order_ring:80,almost_ring:100,big_bracelet:150,small_bracelet:150,rainbow_brooch:150,tiara:200,medal:250,sandal:150,first_badge:120,last_badge:120,abacus:150,haggle:150,piggy:120,shield_gold:200,fang:150,thorns:200,last_stand:200,full_pride:150,discard_glove:200,lantern:150,pocket:150,charm_curse:100,antidote:100,combo_bank:200,color_bond:200,combo_ins:150,first_ring:150,parry_gauntlet:150,time_scarf:200,foresight:150,rod:100,slow_chain:150,rage_bell:200,saving_anklet:120,union_bond:150,gambler:100}; if(NP[id]) return NP[id]; }   // 新しい40個の基本の値段（ここで調整）
  if(id.startsWith('sp_')) return id==='sp_shuffle'?60:100;
  if(id==='yaku_only') return 200; if(id==='role_royal') return 250; if(id==='role_wedge') return 200; if(id.startsWith('role_')) return 150;
  if(id==='glass') return 200;
  if(id==='combo_barrier'||id==='host_ring') return 200; if(id==='double_x') return 300; if(id==='clairvoyant') return 200; if(id==='hand') return 150;
  if(id==='hp_scarf') return 300; if(id==='reflect_mirror') return 200; if(id==='hp_x15') return 120; if(id==='hp_x2') return 220; if(id==='endure') return 160; if(id==='heal_patch') return 240;
  if(id==='add3_weapon'||id==='add3_armor') return 100;
  return 60;
}
const ACC_SELL_MULT=1.2;  // 売値倍率（元の値段の半分に対して）。1.5だった売値を0.8倍にした（元の値段の0.75倍→0.6倍）
const accSell=d=>Math.floor(accPriceBase(d)/2*ACC_SELL_MULT);  // 売値は倍率をかけない元の値段の半分
const introNoAcc=()=>isWeakBody() || introOn && WAVES[stageIndex] && WAVES[stageIndex].id!=='ミジンコキング';   // ミジンコの最初の段階では、ミジンコキング以外からアクセサリーは出ない
function closeStrayModals(){   // 戦いが終わった時：開きっぱなしのポップアップ（山札・墓地の一覧、カード説明、特殊技など）が、宝箱や結果の上に暗い膜のように残らないよう閉じる
  try{ ['cardInfoBg','specModal','goalModal','cardListModal','confirmModal','pickModal','rehireModal','accModal','dbgModal','deckBuildModal','condModal','shopModal','rankModal'].forEach(id=>{ const m=document.getElementById(id); if(m&&m.style.display!=='none') m.style.display='none'; });
    document.querySelectorAll('body > .modal-bg:not([id])').forEach(m=>{ const z=parseInt(m.style.zIndex)||0; if(z>=10000&&z<=10001) m.remove(); });
    document.querySelectorAll('.dragcard').forEach(g=>g.remove()); }catch(e){}
}
let lastBattleRes={money:[],total:0,dbl:false};   // 直前の戦いの結果（お金の条件）
const MONEY_RATE=0.5;   // お金の条件でもらえる金額の倍率（BONUS_GOALSのcashにかける。数字はここで調整）
function moneyResults(){   // お金の獲得条件（全試合共通）を判定する。戦闘が終わった時の結果画面でだけ使う
  if(introNoAcc()) return [];
  const S=accStat;
  return BONUS_GOALS.filter(b=>!b.avail||b.avail()).map(b=>{ let ok=false; try{ ok=!!b.def(S).done(); }catch(e){} return {text:b.txt?b.txt():b.text,cash:Math.round(b.cash*MONEY_RATE*BATTLE_GOLD_MULT),ok}; });
}
function grantStageReward(){
  if(introNoAcc()&&!isWeakBody()){   // ミジンコ導入の途中：宝箱・準備・装備の画面は出さず、そのまま次の戦いへ
    closeStrayModals(); try{ restoreAllMods(); }catch(e){}
    try{ flags.forEach(f=>{ graveyard.push(...f.cards.filter(Boolean)); f.cards=[]; }); graveyard.push(...stomach.filter(Boolean)); stomach=[]; flags=freshFlags(); }catch(e){}
    inPrep=false; try{ saveGame(); }catch(e){}
    advanceToNextStage(); return;
  }
  closeStrayModals();
  accStat.won=1;
  try{ checkGoalAnnounce(true); }catch(e){}   // 倒した時に判定する条件を、ここで最終判定
  foldPanelBattle();
  inPrep=true; shopRe=false;
  playSfx('bossDefeat');
  setTimeout(()=>playSfx('reward'), 350);
  const res=moneyResults(); let total=res.filter(x=>x.ok).reduce((t,x)=>t+x.cash,0);
  const dbl=!!mummyOn; if(dbl&&total>0) total*=2; mummyOn=false;   // ミイラの財宝：この戦いで手に入るお金が2倍
  if(hasAcc('sp_scale')&&total>0) total*=1+accCount('sp_scale');   // 黄金の天秤
  gold+=total; lastBattleRes={money:res,total,dbl};
  try{ saveGame(); }catch(e){}  // 戦闘が終わったところで保存（やめても準備画面から再開）
  showChest();
}
function showChest(){   // 戦闘が終わった画面：お金の条件の結果と合計 → アクセサリー条件の結果 → 選ぶ
  const m=document.getElementById('chestModal'), R=lastBattleRes;
  const ttl=m.querySelector('.reward-title'); if(ttl) ttl.textContent='📋 戦闘結果';
  const em=document.getElementById('chestEmoji'); em.style.display='none'; em.onclick=null;
  document.getElementById('chestNote').textContent='';
  const sub=document.getElementById('chestSub'); sub.textContent='';
  const box=document.getElementById('chestOptions'); box.innerHTML='';
  const blk=(head,rows)=>{ const d=document.createElement('div'); d.style.cssText='cursor:default;text-align:left;display:flex;flex-direction:column;align-items:stretch;gap:4px;padding:10px 12px;border:1px solid var(--line,rgba(255,255,255,.15));border-radius:12px;background:rgba(255,255,255,.03);pointer-events:none'; d.innerHTML=`<div class="acc-desc" style="color:var(--gold);font-weight:800;text-align:left">${head}</div>`+rows; box.appendChild(d); };
  if(R.money.length){
    const okN=R.money.filter(x=>x.ok).length;
    blk(`💰 基本条件 クリア ${okN}／${R.money.length}`, R.money.map(x=>x.ok?`<div class="acc-desc" style="text-align:left">☑ ${x.text}<span style="color:var(--gold)">　+${x.cash}G</span></div>`:`<div class="acc-desc" style="text-align:left;opacity:.45">☐ ${x.text}</div>`).join('')
      +`<div class="acc-desc" style="text-align:right;color:var(--gold);font-weight:800;margin-top:4px">合計 +${R.total}G${R.dbl?'（過去の財宝で2倍）':''}　所持金 ${gold}G</div>`);
  }
  const cl=panel?panel.cells:[];
  if(cl.length){
    blk(`🎯 パネル${panel.no}枚目　クリア ${cl.filter(c=>c.ok).length}／${cl.length}${accCond.ok.length?`（この戦闘で +${accCond.ok.length}マス）`:''}`, `<div class="pn-grid sm">${cl.map(panelCellHtml).join('')}</div>`+(accCond.special>0?'<div class="acc-desc" style="color:var(--gold);font-weight:800;margin-top:4px">🏆 パネル全部クリア！ 特別なアクセサリーを選べます。次の戦闘から次のパネルへ</div>':''));
  }
  if(!R.money.length&&!cl.length) sub.textContent='今回は、お金もアクセサリーもありません';
  const b=document.createElement('button'); b.className='btn';
  b.textContent=(accCond.picks>0||accCond.special>0)?'アクセサリーを選ぶ':'準備へ'; b.onclick=()=>runAccPicks(); box.appendChild(b);
  m.style.display='flex';
}
function accPickPool(){ return ACC_DEFS.filter(d=>!accOwned.some(o=>o.id===d.id)&&!soldIds.has(d.id)&&(!d.color||GAME_COLORS.includes(d.color))); }
function runAccPicks(resumed){   // 条件をクリアした回数ぶん、ランダムな3つの中から1つずつ選ぶ（パネル全クリアの特別アクセサリーが先）
  if(accCond.special>0&&!isWeakBody()){
    const cs=ACC_DEFS_ALL.filter(d=>d.special);
    const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
    bg.innerHTML=`<div class="reward-box"><div class="reward-title">🏆 特別なアクセサリーを1つ選ぼう</div><div class="reward-sub">パネル全部クリアのごほうび（同じものを重ねて持つと、効果も重なる）</div><div class="reward-options" style="flex-direction:column"></div></div>`;
    const L=bg.querySelector('.reward-options');
    cs.forEach(d=>{ const el=document.createElement('div'); el.className='reward-option acc-opt'; el.style.cursor='pointer';
      el.innerHTML=`<div class="acc-ico">${accIconHtml(d)}</div><div class="acc-txt"><div class="reward-name">${d.name}</div><div class="acc-desc">${d.desc}</div></div>`;
      el.onclick=()=>{ const no={aid:accSeq++,id:d.id}; accOwned.push(no); accCond.special--; bg.remove(); try{ playSfx('reward'); }catch(e){} try{ saveGame(); }catch(e){} hint(`🏆「${d.name}」を手に入れた。`); offerEquip([no],()=>runAccPicks(resumed)); };
      L.appendChild(el); });
    document.body.appendChild(bg); return;
  }
  if(accCond.picks<=0||isWeakBody()){ accCond.picks=0; finishChest(resumed); return; }
  const cs=shuffle(accPickPool().slice()).slice(0,ACC_PICK_N);
  if(!cs.length){ accCond.picks=0; hint('もらえるアクセサリーが残っていません。'); finishChest(resumed); return; }
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">🎁 アクセサリーを1つ選ぼう</div><div class="reward-sub">あと${accCond.picks}回選べます</div><div class="reward-options" style="flex-direction:column"></div></div>`;
  const L=bg.querySelector('.reward-options');
  cs.forEach(d=>{
    const el=document.createElement('div'); el.className='reward-option acc-opt'; el.style.cursor='pointer';
    el.innerHTML=`<div class="acc-ico">${accIconHtml(d)}</div><div class="acc-txt"><div class="reward-name">${d.name}</div><div class="acc-desc">${d.desc}</div></div>`;
    el.onclick=()=>{ const no={aid:accSeq++,id:d.id}; accOwned.push(no); accCond.picks--; bg.remove(); try{ playSfx('reward'); }catch(e){} try{ saveGame(); }catch(e){} hint(`「${d.name}」を手に入れた。`); offerEquip([no],()=>runAccPicks(resumed)); };   // 戦闘で獲得したアクセサリーも、買った時と同じように、すぐ装備するか聞く
    L.appendChild(el);
  });
  document.body.appendChild(bg);
}
function finishChest(resumed){
  document.getElementById('chestModal').style.display='none';
  if(panel&&panel.clear&&!condOff()&&!introNoAcc()&&!(accCond&&accCond.special>0)){ panel=makePanel(panel.no+1); panelNew=true; try{ saveGame(); }catch(e){} }   // 全部クリアしたパネルは、アクセサリーを選び終えたらすぐ次のパネルへ（準備画面で新しい条件が見える）
  if(resumed===true){ refreshPrep(); document.getElementById('prepModal').style.display='flex'; }
  else if(CHARACTER&&['ミジンコ','ミジンコリーダー','ミジンコキング'].includes(CHARACTER.mon)){   // ミジンコは店（準備画面）を出さず、そのまま次の戦いへ
    closeStrayModals(); try{ restoreAllMods(); }catch(e){}
    try{ flags.forEach(f=>{ graveyard.push(...f.cards.filter(Boolean)); f.cards=[]; }); graveyard.push(...stomach.filter(Boolean)); stomach=[]; flags=freshFlags(); }catch(e){}
    inPrep=false; try{ saveGame(); }catch(e){}
    advanceToNextStage();
  } else { let shown=false; try{ if(!gameEnded&&lastDefeatedIdx>=0&&nextStageIdx>lastDefeatedIdx&&!WAVES[nextStageIdx].boss){ shown=true; openRanking(false,{climb:true, onGo:()=>showPrep()}); } }catch(e){ shown=false; } if(!shown) showPrep(); }   // 勝った直後（準備画面の前）に、順位表を駆け上がる演出を見せる
}
/* ----- 準備画面 ----- */
let deckOffer=null;
function rollDeckOffer(){ const cols=shuffle(GAME_COLORS.slice()); deckOffer={up:cols[0],from:cols[1],to:cols[2],upUsed:false,chUsed:false,drinkUsed:false,cards:rollDeckCards()}; }
function rollDeckCards(){ return shuffle(TACTICS_ON.filter(t=>t.type==='alexander'?CHARACTER.blueInf:t.type==='darius'?CHARACTER.redInf:true).map(t=>t.type)).slice(0,2).map(ty=>({type:ty,sold:false})); }
let shopBought=false;  // この準備中に、アクセサリー屋で買い物をしたか（買い切りで空になるのはOK、最初から空なのがNG）
function rollAccStock(){
  shopBought=false;
  const rs=Object.keys((shopOnce&&shopOnce.res)||{}).filter(id=>accDef(id)&&!accOwned.some(o=>o.id===id));   // 手付金で取り置き中の品は、品揃えが変わっても残る
  const pool=ACC_DEFS.filter(d=>!accOwned.some(o=>o.id===d.id) && !d.id.startsWith('gold_') && !d.special && !rs.includes(d.id));
  shopStock=rs.concat(shuffle(pool.slice()).slice(0,5).map(d=>d.id));
}
function rollShopStock(){
  rollDeckOffer();
  rollAccStock();
}
function clearPf(){ try{ [activeDeck,grandDeck,hand,graveyard,stomach,pendingRewardCards,...flags.map(f=>f.cards)].forEach(arr=>{ if(arr) arr.forEach(c=>{ if(c&&c.pf) delete c.pf; }); }); }catch(e){} }   // パニックフィールドの印（装備にかかった🌀）は、その場だけ。山札に戻る時は消す
function restoreAllMods(){ clearPf(); moonClear();   // 鼓舞などの一時的な数字の増減を、準備画面に入る前に元へ戻す（準備画面の山札＝次の戦いの山札にするため）
  [activeDeck,grandDeck,hand,graveyard,stomach,pendingRewardCards,...flags.map(f=>f.cards)].forEach(arr=>{ if(!arr) return; for(let i=0;i<arr.length;i++){ if(arr[i]&&arr[i].kind==='wild'&&arr[i].base) arr[i]=arr[i].base; } arr.forEach(c=>{ if(c&&c.origValue!==undefined){ c.value=c.origValue; delete c.origValue; } if(c&&c.origColor!==undefined){ c.color=c.origColor; c.altColor=c.origAlt; c.mixed=c.origMixed; delete c.origColor; delete c.origAlt; delete c.origMixed; } }); });
}
function showPrep(keepStock){
  try{ restoreAllMods(); }catch(e){}
  try{ flags.forEach(f=>{ graveyard.push(...f.cards.filter(Boolean)); f.cards=[]; }); graveyard.push(...stomach.filter(Boolean)); stomach=[]; flags=freshFlags(); }catch(e){}   // 勝利直後に盤面へ残ったカードを墓地へ（アクセサリーの封印・削除の対象から漏れて、準備画面と実戦の山札がズレるのを防ぐ）
  inPrep=true; shopRe=false;
  if(!keepStock) rollShopStock();
  refreshPrep();
  document.getElementById('prepModal').style.display='flex';
}
function prepSpecHtml(){   // 準備画面：今の特殊技と、次の戦いで使える回数
  if(!CHARACTER) return '';
  const ks=[...new Set([...(CHARACTER.sp||[]), ...(CHARACTER.startShuffles===Infinity?['shuffle']:[]), ...(CHARACTER.monSkillB?['mon2']:[]), ...(CHARACTER.monSkillC?['mon3']:[])])].filter(k=>specEnabled(k)||k==='mon2'||k==='mon3');
  const rows=ks.map(k=>{
    let si; try{ si=specInfoFor(k); }catch(e){ return ''; } if(!si||!si.title) return '';
    const passive=(k==='mon'&&monDisp()==='毒キノコ');
    let cnt;
    if(passive) cnt='常時';
    else if(k==='shuffle'&&CHARACTER.startShuffles===Infinity) cnt='回数制限なし';
    else if(specNoLimit(k)){   // スーパーコンボを払う技：回数ではなく、払うコンボが使用条件
      const ms0=k==='mon'?(CHARACTER.monSkill):k==='mon2'?(CHARACTER.monSkillB):k==='mon3'?(CHARACTER.monSkillC):null, sc0=ms0&&MONSC[ms0.kind];
      if(sc0){ const col=sc0[0], n=wormCost(sc0[1]()); cnt=`使用条件：${miniIcon(EMBLEM[col],CFILL[col])}×${n}`; } else if(ms0&&ms0.cost) cnt=`使用条件：${skCostHtml(ms0)}`; else cnt='回数制限なし';
    } else { const w=wormUp; wormUp=hasWormBody()?MONSK.wormSpec:0; const m=specMax(k); wormUp=w; cnt=`1戦に${m}回まで`; { const mz=k==='mon'?(CHARACTER.monSkill):k==='mon2'?(CHARACTER.monSkillB):k==='mon3'?(CHARACTER.monSkillC):null; if(mz&&mz.cost) cnt+=`／${skCostHtml(mz)}`; } }
    const ms=k==='mon'?(CHARACTER.monSkill):k==='mon2'?(CHARACTER.monSkillB):k==='mon3'?(CHARACTER.monSkillC):null;
    if(ms&&ms.kind==='coin') cnt+=`（ゲーム全体で残り${Math.max(0,MONSK.samuraiMax-coinUsed)}回）`;
    if(ms&&ms.kind==='top') cnt=topUsed?'使用済み（ゲームで1回）':'ゲームで1回';
    const dsc=String(si.desc||'').split('\n').filter(l=>l&&!l.startsWith('使用条件')).join('<br>');   // 技の説明（使用条件の行は、右に出ているので除く）
    return `<div class="ps-row"><span class="ps-n">${si.title}</span><span class="ps-c">${cnt}</span></div>${dsc?`<div class="ps-d">${dsc}</div>`:''}`;
  }).filter(Boolean);
  return rows.length?`<div class="ps-t">特殊技</div>${rows.join('')}`:'';
}
function refreshPrep(){
  try{ const ps=document.getElementById('prepSpec'), h=prepSpecHtml(); if(ps){ ps.style.display=h?'block':'none'; ps.innerHTML=h; } }catch(e){}
  try{ document.getElementById('prepChar').innerHTML=charSpr(CHARACTER,72,true); }catch(e){}
  const nx=WAVES[nextStageIdx>=0?nextStageIdx:Math.min(stageIndex+1,LADDER_N-1)];
  try{ document.getElementById('prepFoe').innerHTML=spriteSVG(monSprKey(nx),72,'',true); }catch(e){}
  const nb=battleNo+1, nbTxt=`第${nb}戦`;
  document.getElementById('prepInfo').innerHTML=`<b style="color:var(--gold);font-size:1.15em">${nbTxt}</b><br>次の敵：${nx.name}${nx.boss?'':`（${nx.rank}位／${LADDER_N}）`}<br>❤ 自分 <b>${playerHpMax}</b>　💀 敵 <b>${fmtCompact(nx.threshold)}</b><br>所持金 <b>${gold}G</b>　装備枠 ${accEq.length}/${ACC_SLOTS}`;
  try{ const pc=document.getElementById('prepCarry'); if(pc&&comboRestricted()){ pc.style.display='flex'; pc.innerHTML='<span class="pc-t">コンボ制限中：倍率×'+COMBO_CAP+'まで・次の戦いへの持ち越し無し（月の民を倒すと解除）</span>'; } else if(pc){ const ks=Object.keys(carryMap).filter(c=>carryMap[c]>0&&CFILL[c]); if(ks.length){ pc.style.display='flex'; pc.innerHTML='<span class="pc-t">引き継ぎ</span>'+ks.map(c=>`<span class="pc-i">${miniIcon(EMBLEM[c],CFILL[c])}×${carryMap[c]}</span>`).join(''); } else pc.style.display='none'; } }catch(e){}
}
function prepGo(){
  document.getElementById('prepModal').style.display='none';
  openRanking(false,{pre:true, onGo:()=>{ inPrep=false; advanceToNextStage(); }, onBack:()=>{ document.getElementById('prepModal').style.display='flex'; }});   // 戦闘前のランキングから、準備画面へ戻れる
}
/* ----- ショップ ----- */
const accSellO=o=>accSell(accDef(o.id))*(o.x2?2:1);   // ミイラの財宝で手に入った指輪は売値2倍
function sellAccessory(o){
  const d=accDef(o.id); if(!d) return;
  if(accEq.includes(o.aid)) accUnequip(o.aid);
  accOwned=accOwned.filter(x=>x!==o); soldIds.add(o.id); gold+=accSellO(o);
  hint(`${d.name}を${accSellO(o)}Gで売った。`);
}
function openShop(mode){
  let m=document.getElementById('shopModal');
  if(!m){ m=document.createElement('div'); m.className='modal-bg'; m.id='shopModal'; m.style.display='none';
    m.innerHTML='<div class="reward-box"><button class="topback" id="shopClose">◀ 準備に戻る</button><div class="reward-title" id="shopTitle"></div><div class="reward-sub" id="shopGold"></div><div class="reward-options" id="shopBody" style="flex-direction:column;margin-top:8px"></div><div id="shopDeckMini"></div></div>';
    document.body.appendChild(m); m.querySelector('#shopClose').onclick=()=>{ m.style.display='none'; refreshPrep(); render(); }; installScrollbars(); }
  if(!shopBought && !shopStock.some(id=>accDef(id)&&!accOwned.some(o=>o.id===id))) rollAccStock();  // 品切れのまま開かない：何かは必ず売っている
  sellSel=[]; buySel=[]; buyQty={}; m.dataset.mode=mode||'buydeck'; renderShop(); m.style.display='flex';
}
let sellSel=[];
function confirmSell(cand){
  const items=sellSel.map(a=>cand.find(o=>o.aid===a)).filter(Boolean); if(!items.length) return;
  const tot=items.reduce((t,o)=>t+accSellO(o),0), eq=items.filter(o=>accEq.includes(o.aid));
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">売却の確認</div><div class="reward-sub" style="text-align:left;margin-top:8px">${items.map(o=>`・${accDef(o.id).name}（${accSellO(o)}G）`).join('<br>')}</div>${eq.length?`<div style="margin-top:10px;padding:8px 10px;border:2px solid #e0584a;border-radius:10px;background:rgba(224,88,74,.16);color:#ffb4aa;font-weight:800;font-size:13px;text-align:left">⚠ 装備中のアクセサリーが含まれています<br>${eq.map(o=>accDef(o.id).name).join('、')}<br>売ると装備が外れます</div>`:''}<div class="reward-sub" style="margin-top:8px"><b>合計 +${tot}G</b><br>一度売ると、もう手に入りません。本当に売りますか？</div><div style="display:flex;gap:10px;margin-top:12px"><button class="btn" id="csNo" style="flex:1">やめる</button><button class="btn" id="csYes" style="flex:1">売る</button></div></div>`;
  document.body.appendChild(bg);
  bg.querySelector('#csNo').onclick=()=>bg.remove();
  bg.querySelector('#csYes').onclick=()=>{ items.forEach(o=>sellAccessory(o)); sellSel=[]; bg.remove(); renderShop(); refreshPrep(); };
}
function attachBar(el,toggle){
  if(!el||el._sb) return; el._sb=1;
  const bar=document.createElement('div'); bar.className='sbar'; bar.innerHTML='<i></i>';
  const par=el.parentElement; if(!par) return;
  try{ if(getComputedStyle(par).position==='static') par.style.position='relative'; }catch(_){}
  par.appendChild(bar);
  const upd=()=>{ const ch=el.clientHeight, sh=el.scrollHeight;
    if(!ch||sh<=ch+14){ bar.style.display='none'; if(toggle&&ch&&el.scrollTop===0) el.style.overflowY='hidden'; return; }
    if(toggle) el.style.overflowY='auto';
    bar.style.display='block'; const th=Math.max(34,Math.round(ch*ch/sh)), maxT=sh-ch, mv=ch-th;
    bar.style.left=(el.offsetLeft+el.offsetWidth-8)+'px'; bar.style.top=(el.offsetTop+2)+'px'; bar.style.height=(ch-4)+'px';
    const i=bar.firstChild; i.style.height=th+'px'; i.style.top=Math.round(maxT>0?el.scrollTop/maxT*(mv-4):0)+'px'; };
  el.addEventListener('scroll',upd,{passive:true});
  try{ new ResizeObserver(upd).observe(el); }catch(_){}
  try{ new MutationObserver(upd).observe(el,{childList:true,subtree:true}); }catch(_){}
  window.addEventListener('resize',upd); el._sbUpd=upd; upd();
}
function installScrollbars(){
  ['shopBody','shopDeckMini','accUpper','accDeckMini','cardListBody'].forEach(id=>attachBar(document.getElementById(id),true));
  try{ document.fonts&&document.fonts.ready.then(()=>updAllBars()); }catch(_){}
}
/* どの画面でも、中身がはみ出してスクロールできる場所には必ず金色のバーを付ける（iPhoneは標準のバーが出ないため、隠れたカードに気づけない） */
function autoBars(){
  try{
    const shown=[...document.querySelectorAll('.modal-bg,.title-screen,.char-screen')].filter(m=>m.style.display==='flex'||m.style.display==='block'); if(!shown.length) return;
    shown.forEach(m=>m.querySelectorAll('*').forEach(e=>{
      if(e._sb||e.classList.contains('sbar')||e.clientHeight<40) return;
      if(e.scrollHeight<=e.clientHeight+14) return;
      const oy=getComputedStyle(e).overflowY; if(oy!=='auto'&&oy!=='scroll') return;
      attachBar(e,false);
    }));
  }catch(_){}
}
setInterval(autoBars,700);
function updAllBars(){ ['shopBody','shopDeckMini','accUpper','accDeckMini','cardListBody'].forEach(id=>{ const e=document.getElementById(id); if(e&&e._sbUpd) e._sbUpd(); }); }
function updBarsSoon(){ updAllBars(); requestAnimationFrame(updAllBars); setTimeout(updAllBars,150); setTimeout(updAllBars,500); }
function renderShopMini(m,sel){
  const box=m.querySelector(sel||'#shopDeckMini'); if(!box) return;
  let cards=[]; try{ cards=allCardsUnique().filter(c=>(deckEligible(c)&&c.inDeck)||livePur(c)); }catch(e){}
  const kindOrder=c=> c.kind==='troop'?0 : c.kind==='monster'?1 : 2;
  cards.sort((a,b)=>{ if(kindOrder(a)!==kindOrder(b)) return kindOrder(a)-kindOrder(b); if(a.kind==='troop'){ if(a.color!==b.color) return COLORS.indexOf(a.color)-COLORS.indexOf(b.color); return a.value-b.value; } return String(a.type||a.name||'')>String(b.type||b.name||'')?1:-1; });
  let eq=[]; if(!sel){ try{ eq=accEq.map(aid=>accOwned.find(o=>o.aid===aid)).filter(Boolean).map(o=>accDef(o.id)).filter(Boolean); }catch(e){} }
  box.innerHTML=(sel?'':`<div class="sdm-head sdm-acchead">装備中のアクセサリー ${eq.length}/${ACC_SLOTS}</div><div class="sdm-grid sdm-acc">${eq.length?'':'<span style="font-size:11px;opacity:.7;padding:2px 4px">なし</span>'}</div>`)+`<div class="sdm-head sdm-deckhead">山札 ${cards.length}枚</div><div class="sdm-grid sdm-deck"></div>`;
  eq.forEach(d=>{ const e=document.createElement('div'); e.className='upcoming-chip sdm-accchip'; e.innerHTML=`<span class="sdm-accico">${d.icon}</span>${d.name}`; e.onclick=ev=>{ ev.stopPropagation(); try{ showAccInfo(d); const bgs=document.querySelectorAll('body > .modal-bg'); const last=bgs[bgs.length-1]; if(last) last.style.zIndex=10000; }catch(_){} }; box.querySelector('.sdm-acc').appendChild(e); });
  const g=box.querySelector('.sdm-deck');
  cards.forEach(c=>{ const e=document.createElement('div'); e.className='upcoming-chip'+(c.purchased?' pur':''); try{ e.innerHTML=upcomingChipLabel(c); }catch(_){ e.textContent=c.name||''; } g.appendChild(e); });
  box.querySelector('.sdm-deckhead').onclick=()=>{ const cl=document.getElementById('cardListModal'); cl.style.zIndex=10000; try{ showCardListModal('いまの山札', cards); }catch(e){} };
}
function renderShop(){   // 再描画してもスクロール位置を保つ（連続でチェックを入れられるように）
  const m=document.getElementById('shopModal'), keep=[]; try{ let e=m.querySelector('#shopBody'); while(e){ keep.push([e,e.scrollTop]); if(e===m) break; e=e.parentElement; } }catch(_){}
  renderShop_();
  const back=()=>keep.forEach(([e,t])=>{ if(e.scrollTop!==t) e.scrollTop=t; }); back(); requestAnimationFrame(back);
}
function renderShop_(){
  const m=document.getElementById('shopModal'), mode=m.dataset.mode||'buydeck', kind=mode==='buyacc'?'acc':'deck', body=m.querySelector('#shopBody'); body.innerHTML='';
  m.querySelector('#shopTitle').textContent={buyacc:'💎 アクセサリーを買う',buydeck:'🃏 デッキを買う',sell:'💰 売る'}[mode]||'';
  m.querySelector('#shopGold').innerHTML=`所持金 <b>${gold}G</b>`+(monIs('四天王の元締め')?` <button class="btn" id="shopReroll" style="margin-left:8px;padding:2px 8px;font-size:12px"${shopRe?' disabled':''}>🤵品ぞろえを入れ替える${shopRe?'（済）':''}</button>`:'');
  { const rb=m.querySelector('#shopReroll'); if(rb) rb.onclick=()=>{ if(shopRe) return; shopRe=true; rollShopStock(); sellSel=[]; buySel=[]; renderShop(); hint('🤵 顔が利く！ 品ぞろえを入れ替えた。',true); }; }
  renderShopMini(m);
  installScrollbars(); updBarsSoon();
  const head=t=>{ const h=document.createElement('div'); h.className='reward-sub'; h.style.cssText='font-weight:bold;margin-top:8px'; h.textContent=t; body.appendChild(h); };
  m.querySelector('#shopClose').textContent='◀ 戻る';
  const row=(icon,name,desc,btnTxt,fn,disabled)=>{
    const el=document.createElement('button'); el.className='reward-option acc-opt'; if(disabled) el.disabled=true;
    el.innerHTML=`<div class="acc-ico">${icon}</div><div class="acc-txt"><div class="reward-name">${name}<span class="acc-tag">${btnTxt}</span></div><div class="acc-desc">${desc}</div></div>`;
    if(!disabled) el.onclick=fn; body.appendChild(el); };
  if(mode==='sell'){
    head('売るアクセサリーをタップして選ぶ（一度売ると、もう手に入らない）');
    const cand=accOwned.slice();
    sellSel=sellSel.filter(a=>cand.some(o=>o.aid===a));
    if(!cand.length){ const e=document.createElement('div'); e.className='reward-sub'; e.textContent='売れるアクセサリーはありません'; body.appendChild(e); }
    else {
      const tot=sellSel.reduce((t,a)=>{ const o=cand.find(x=>x.aid===a); return t+accSellO(o); },0);
      const sb=document.createElement('button'); sb.className='btn'; sb.style.cssText='width:100%;margin:4px 0 8px'; sb.disabled=!sellSel.length;
      sb.textContent=sellSel.length?`売る（${sellSel.length}個 / +${tot}G）`:'売る'; sb.onclick=()=>confirmSell(cand); sb.style.margin='0'; const sw=document.createElement('div'); sw.className='shop-act'; sw.appendChild(sb); body.appendChild(sw);
    }
    cand.forEach(o=>{ const d=accDef(o.id), on=sellSel.includes(o.aid);
      row(accIconHtml(d),(on?'☑ ':'☐ ')+d.name+(accEq.includes(o.aid)?' <span style="display:inline-block;background:#d93a2e;color:#fff;font-size:11px;font-weight:800;padding:1px 8px;border-radius:999px;margin-left:4px;vertical-align:middle">装備中</span>':''),d.desc,`${accSellO(o)}G`,()=>{ sellSel=on?sellSel.filter(a=>a!==o.aid):sellSel.concat(o.aid); renderShop(); },false); });
    return;
  }
  // ---- 買う（チェックボックス式）----
  if(!deckOffer) rollDeckOffer();
  const items=[];
  {
    items.push({key:'cardshop',head:'使い捨てカード（使うと無くなる）',icon:'🃏',name:'使い捨てカードを買う',desc:'軍師カードを全種類の中から選んで、好きな枚数だけ買える。店だけの特別カード（✨シャッフル・✨新体制）もある。次の戦いの山札に加わる。',btn:true,price:0});
    items.push({key:'swap',head:'山札の入れ替え',icon:'🔀',name:'山札のカードを大山札と交換',desc:'好きな山札のカードを（まとめて）選んで、数字・軍師・武器・防具のうち好きな種類を選ぶ。その種類のカードのどれかにランダムで入れ替わる（同じカードが来ることもある）',price:SWAP_PRICE,special:true});
    items.push({key:'up',icon:miniIcon(EMBLEM[deckOffer.up],CFILL[deckOffer.up]),name:`${CNAME[deckOffer.up]}をランダム3枚+1`,desc:`${CNAME[deckOffer.up]}のカード3枚（ランダム）の数字が+1`,price:UP_PRICE,sold:deckOffer.upUsed,
      apply:()=>{ deckOffer.upUsed=true; const n=applyColorPlus3(deckOffer.up); hint(n>0?`${CNAME[deckOffer.up]}のカード${n}枚が+1された！`:`+1できるカードが無かった…`); }});
    items.push({key:'ch',icon:`<span style="display:inline-flex;align-items:center;gap:1px">${miniIcon(EMBLEM[deckOffer.from],CFILL[deckOffer.from])}→${miniIcon(EMBLEM[deckOffer.to],CFILL[deckOffer.to])}</span>`,name:`${CNAME[deckOffer.from]}3枚を${CNAME[deckOffer.to]}に変更`,desc:`${CNAME[deckOffer.from]}のカード3枚（ランダム）が${CNAME[deckOffer.to]}になる`,price:CH_PRICE,sold:deckOffer.chUsed,
      apply:()=>{ deckOffer.chUsed=true; const n=applyColorChange3(deckOffer.from,deckOffer.to); hint(n>0?`${CNAME[deckOffer.from]}のカード${n}枚が${CNAME[deckOffer.to]}に変わった！`:`${CNAME[deckOffer.from]}のカードが無かった…`); }});
    items.push({key:'drink',icon:'🧃',name:'栄養ドリンク',desc:'最大体力が+50（ずっと続く）',price:125,multi:true,
      apply:()=>{ hpBonus+=50; recalcHpMax(); hint('栄養ドリンクを飲んだ！最大体力+50'); }});
    items.push({key:'handplus',icon:'🖐',name:'手札+1',desc:'手札の上限が1枚増える（ずっと続く・1回だけ）',price:300,sold:!!shopOnce.hand,
      apply:()=>{ shopOnce.hand=true; handSlotBonus++; hint('手札の上限が1枚増えた！'); }});
    items.push({key:'slotplus',icon:'💍',name:'アクセサリー枠+1',desc:'アクセサリーを付けられる数が1つ増える（ずっと続く・1回だけ）',price:300,sold:!!shopOnce.slot,
      apply:()=>{ shopOnce.slot=true; accSlotBonus++; ACC_SLOTS++; hint('アクセサリーの装備枠が1つ増えた！'); }});
  }
  const nDeck=items.length; let accEmpty=false;
  {
    shopStock=shopStock.filter(id=>!ACC_OFF.includes(id));
    Object.keys((shopOnce&&shopOnce.res)||{}).forEach(id=>{ if(accDef(id)&&!accOwned.some(o=>o.id===id)&&!shopStock.includes(id)) shopStock.unshift(id); });   // 取り置き中の品は必ず棚に残す
    // 取り下げたアクセサリーが、保存済みの品揃えに残っていたら店から外す
    const stock=shopStock.map(id=>accDef(id)).filter(d=>d && !accOwned.some(o=>o.id===d.id));
    stock.forEach((d,k)=>{ const rv=(shopOnce.res||{})[d.id], full=accPrice(d), paid=rv?Math.min(rv.paid,full):0;
      items.push({key:'acc_'+d.id,head:k===0?'売っているアクセサリー':null,icon:accIconHtml(d),name:d.name,desc:d.desc,price:full-paid,fullPrice:full,paid:paid,reserved:!!rv,
      apply:()=>{ if(shopOnce.res) delete shopOnce.res[d.id]; accOwned.push({aid:accSeq++,id:d.id}); shopStock=shopStock.filter(x=>x!==d.id); hint(`${d.name}を買った。`); }}); });
    accEmpty=!stock.length;
  }
  items.forEach((x,i)=>{ x.tab=i<nDeck?'deck':'acc'; if(hasAcc('haggle')&&!x.sold&&!x.reserved&&x.price>0) x.price=Math.max(1,Math.round(x.price*Math.max(0,1-ACC_NEW.haggle*accX()))); });   // 値切りの財布
  // 個数：＋で1→2…、−で減らす。上限は品ごと（交換は何回でも、それ以外は1個まで）
  items.forEach(x=>{ x.max=x.sold?0:((x.special||x.multi)?99:1); });
  Object.keys(buyQty).forEach(k=>{ const x=items.find(y=>y.key===k); if(!x||buyQty[k]<=0||buyQty[k]>x.max) delete buyQty[k]; });
  const chosen=items.filter(x=>x.tab===kind&&buyQty[x.key]>0).map(x=>({...x,qty:buyQty[x.key]})), n=chosen.reduce((t,x)=>t+x.qty,0), tot=chosen.reduce((t,x)=>t+x.price*x.qty,0), short=tot>gold;
  if(items.length){
    const bb=document.createElement('button'); bb.className='btn'; bb.style.cssText='width:100%;margin:4px 0 8px'; bb.disabled=!chosen.length||short;
    const dep=(chosen.length===1&&chosen[0].key.startsWith('acc_')&&chosen[0].qty===1&&!chosen[0].reserved)?Math.ceil(chosen[0].price/2):0;   // 手付金（足りない時だけ・アクセサリー1点・半額）
    const canDep=short&&dep>0&&gold>=dep;
    bb.disabled=!chosen.length||(short&&!canDep);
    bb.textContent=!chosen.length?'買う（＋で個数を選ぶ）':canDep?`お金が足りない！ 本来${tot}G ／ 手付金${dep}G で取り置く`:short?`お金が足りません（${tot}G / 所持金 ${gold}G）`:`買う（${n}個 / −${tot}G）`;
    bb.onclick=()=>canDep?confirmDeposit(chosen[0],dep):confirmBuy(chosen,tot); bb.style.margin='0'; const bw=document.createElement('div'); bw.className='shop-act'; bw.appendChild(bb); body.appendChild(bw);
  }
  if(kind==='acc'&&accEmpty){ head('売っているアクセサリー'); const e=document.createElement('div'); e.className='reward-sub'; e.textContent='品切れ'; body.appendChild(e); }
  items.filter(x=>x.tab===kind).forEach(x=>{ if(x.head) head(x.head); const q=buyQty[x.key]||0;
    if(x.btn){ const bt=document.createElement('button'); bt.className='reward-option acc-opt'; bt.innerHTML=`<div class="acc-ico">${x.icon}</div><div class="acc-txt"><div class="reward-name">${x.name}<span class="acc-tag">選ぶ</span></div><div class="acc-desc">${x.desc}</div></div>`; bt.onclick=openCardShop; body.appendChild(bt); return; }
    const el=document.createElement('div'); el.className='reward-option acc-opt'; if(x.sold) el.style.opacity='.55';
    el.innerHTML=`<div class="acc-ico">${x.icon}</div><div class="acc-txt"><div class="reward-name">${x.name}<span class="acc-tag">${x.sold?'売り切れ':x.reserved?`取り置き中・残り${x.price}G`:`${x.price}G`}</span>${(!x.sold&&!x.reserved&&x.key.startsWith('acc_')&&x.price>gold)?`<span class="acc-tag" style="margin-left:4px;background:#1e6ee6;color:#fff">手付金${Math.ceil(x.price/2)}G</span>`:''}</div><div class="acc-desc">${x.desc}</div></div>`+
      (x.sold?'':`<div class="qty-box"><button class="qty-btn" data-d="-1" ${q<=0?'disabled':''}>−</button><span class="qty-num ${q>0?'on':''}">${q}</span><button class="qty-btn" data-d="1" ${q>=x.max?'disabled':''}>＋</button></div>`);
    el.querySelectorAll('.qty-btn').forEach(b=>{ b.onclick=ev=>{ ev.stopPropagation(); const d=+b.dataset.d; buyQty[x.key]=Math.max(0,Math.min(x.max,(buyQty[x.key]||0)+d)); renderShop(); }; });
    body.appendChild(el); });
}
let buySel=[], buyQty={}, swapLeft=0, cardQty={};
function shopCardPrice(t){ let p=cardPrice(t); if(hasAcc('haggle')) p=Math.max(1,Math.round(p*Math.max(0,1-ACC_NEW.haggle*accX()))); return p; }
function openCardShop(){   // 使い捨てカード屋：全部の軍師カード＋店だけの特別カードから、好きな枚数を選んで買う
  const old=document.getElementById('cardShopBg'); if(old) old.remove();
  cardQty={};
  const norm=TACTICS_ON.filter(t=>t.type==='alexander'?CHARACTER.blueInf:t.type==='darius'?CHARACTER.redInf:true), spec=TACTICS.filter(t=>t.special);
  const bg=document.createElement('div'); bg.id='cardShopBg'; bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box" style="max-height:88vh;display:flex;flex-direction:column;width:min(94vw,520px)"><div class="reward-title">🃏 使い捨てカードを買う</div><div class="reward-sub" id="csGold" style="margin:2px 0 6px"></div><div id="csList" style="overflow-y:auto;flex:1;min-height:0;text-align:left"></div><div style="display:flex;gap:8px;margin-top:8px"><button class="btn" id="csNo" style="flex:1">閉じる</button><button class="btn" id="csYes" style="flex:2">買う</button></div></div>`;
  document.body.appendChild(bg);
  const list=bg.querySelector('#csList'), ups=[], prices={};
  const sec=t=>{ const h=document.createElement('div'); h.className='reward-sub'; h.style.cssText='font-weight:bold;margin:8px 0 2px'; h.textContent=t; list.appendChild(h); };
  const add=(t,sp)=>{
    const price=shopCardPrice(t), el=document.createElement('div'); el.className='reward-option acc-opt';
    el.innerHTML=`<div class="acc-ico">${sp?'✨':'🃏'}</div><div class="acc-txt"><div class="reward-name">${t.name}<span class="acc-tag">${price}G</span></div><div class="acc-desc">${t.desc}</div></div><div class="qty-box"><button class="qty-btn" data-d="-1">−</button><span class="qty-num">0</span><button class="qty-btn" data-d="1">＋</button></div>`;
    el.querySelectorAll('.qty-btn').forEach(b=>{ b.onclick=ev=>{ ev.stopPropagation(); cardQty[t.type]=Math.max(0,Math.min(99,(cardQty[t.type]||0)+(+b.dataset.d))); upd(); }; });
    list.appendChild(el); ups.push(()=>{ const q=cardQty[t.type]||0, n=el.querySelector('.qty-num'); n.textContent=q; n.classList.toggle('on',q>0); el.querySelector('[data-d="-1"]').disabled=q<=0; });
    prices[t.type]=price;
  };
  sec('店だけの特別カード（使い切れなければ持ち越し）'); spec.forEach(t=>add(t,true));
  sec('軍師カード（全種類）'); norm.forEach(t=>add(t,false));
  const yes=bg.querySelector('#csYes');
  const total=()=>[...spec,...norm].reduce((a,t)=>a+(cardQty[t.type]||0)*prices[t.type],0), count=()=>[...spec,...norm].reduce((a,t)=>a+(cardQty[t.type]||0),0);
  function upd(){ ups.forEach(f=>f()); const tot=total(), n=count(); bg.querySelector('#csGold').innerHTML=`所持金 <b>${gold}G</b>`; yes.disabled=!n||tot>gold; yes.textContent=!n?'買う（＋で枚数を選ぶ）':tot>gold?`お金が足りません（${tot}G）`:`買う（${n}枚 / −${tot}G）`; }
  upd();
  bg.querySelector('#csNo').onclick=()=>bg.remove();
  yes.onclick=()=>{
    const tot=total(), n=count(); if(!n||tot>gold) return;
    gold-=tot; const names=[];
    [...spec,...norm].forEach(t=>{ const q=cardQty[t.type]||0; if(!q) return; names.push(t.name+(q>1?'×'+q:'')); for(let k=0;k<q;k++) pendingRewardCards.push({kind:'tactics',...t,uid:uid(),purchased:true}); });
    bg.remove(); cardQty={}; hint(`${names.join('・')}を買った（次の戦いの山札に加わる）`); renderShop(); refreshPrep();
  };
}
function confirmDeposit(x,dep){   // 所持金が足りない時、半額を手付金として払って取り置きできる
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">お金が足りない！</div><div class="reward-sub" style="text-align:left;margin-top:8px">${x.name}：本来 <b>${x.price}G</b>（所持金 ${gold}G）<br>半額の <b>手付金 ${dep}G</b> を払いますか？<br>払うと取り置きできます。残り ${x.price-dep}G を払えば、いつでも買えます。<br>（所持金 ${gold}G → ${gold-dep}G）</div><div style="display:flex;gap:8px;margin-top:12px"><button class="btn ghost" id="cdNo" style="flex:1">やめる</button><button class="btn" id="cdYes" style="flex:1">手付金を払う</button></div></div>`;
  document.body.appendChild(bg);
  bg.querySelector('#cdNo').onclick=()=>bg.remove();
  bg.querySelector('#cdYes').onclick=()=>{ bg.remove(); if(gold<dep) return; const id=x.key.slice(4); gold-=dep; shopOnce.res=shopOnce.res||{}; shopOnce.res[id]={paid:dep}; buyQty={}; hint(`${x.name}を手付金${dep}Gで取り置いた。`); renderShop(); refreshPrep(); };
}
function confirmBuy(chosen,tot){
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">購入の確認</div><div class="reward-sub" style="text-align:left;margin-top:8px">${chosen.map(x=>`・${x.name}${(x.qty||1)>1?` ×${x.qty}`:''}（${x.price*(x.qty||1)}G）`).join('<br>')}</div><div class="reward-sub" style="margin-top:8px"><b>合計 −${tot}G</b>（所持金 ${gold}G → ${gold-tot}G）<br>本当に買いますか？</div><div style="display:flex;gap:10px;margin-top:12px"><button class="btn" id="cbNo" style="flex:1">やめる</button><button class="btn" id="cbYes" style="flex:1">買う</button></div></div>`;
  document.body.appendChild(bg);
  bg.querySelector('#cbNo').onclick=()=>bg.remove();
  bg.querySelector('#cbYes').onclick=()=>{
    bg.remove(); if(tot>gold) return;
    const swap=chosen.find(x=>x.special);
    const seq0=accSeq;
    chosen.forEach(x=>{ if(x.special) return; for(let k=0;k<(x.qty||1);k++){ gold-=x.price; x.apply(); } });
    const boughtAcc=accOwned.filter(o=>o.aid>=seq0);
    if(chosen.some(x=>x.key.startsWith('acc_'))) shopBought=true;
    buySel=[]; buyQty={};
    if(swap){ swapLeft=99; if(gold<swap.price){ swapLeft=0; renderShop(); refreshPrep(); } else startSwap(); } else { renderShop(); refreshPrep(); }
    if(boughtAcc.length && !swap) offerEquip(boughtAcc.slice());
  };
}
// 買ったアクセサリーを、空きがあれば今すぐ装備するか聞く
function offerEquip(list,done){   // done＝全部聞き終わったあとにやること（戦闘で獲得した時の、次の選択など）
  if(!list.length){ if(done) done(); return; }
  const o=list.shift(), d=accDef(o.id); if(!d) return offerEquip(list,done);
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  const picks=(o.id==='del3'&&!o.del)||(o.id.startsWith('add3_')&&!o.defs);
  if(accEq.length>=ACC_SLOTS){
    // 装備枠がいっぱい：どれか外して付け替えるか聞く
    bg.innerHTML=`<div class="reward-box"><div class="reward-title">装備スロットがいっぱいです</div><div class="reward-sub" style="margin-top:8px">どれか装備を外して、<b>${d.name}</b>を付けますか？</div><div id="eqList" style="display:flex;flex-direction:column;gap:6px;margin-top:10px"></div><button class="btn ghost" id="eqNo" style="margin-top:10px;width:100%">あとで</button></div>`;
    document.body.appendChild(bg);
    const next=()=>{ try{ render(); refreshPrep(); renderShop(); }catch(_){} offerEquip(list,done); };
    bg.querySelector('#eqNo').onclick=()=>{ bg.remove(); next(); };
    const L=bg.querySelector('#eqList');
    accEq.slice().forEach(aid=>{ const oo=accOwned.find(x=>x.aid===aid), dd=oo&&accDef(oo.id); if(!dd) return;
      const b=document.createElement('button'); b.className='btn'; b.textContent=`${dd.name} を外す`;
      b.onclick=()=>{ bg.remove(); accUnequip(aid); accEquip(o.aid, next); if(!picks) next(); };
      L.appendChild(b); });
    return;
  }
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">装備しますか？</div><div class="reward-sub" style="margin-top:8px"><b>${d.name}</b>を今すぐ装備しますか？<br>（装備枠 ${accEq.length}/${ACC_SLOTS}）</div><div style="display:flex;gap:10px;margin-top:12px"><button class="btn" id="eqNo" style="flex:1">あとで</button><button class="btn" id="eqYes" style="flex:1">装備する</button></div></div>`;
  document.body.appendChild(bg);
  const next=()=>{ try{ render(); refreshPrep(); renderShop(); }catch(_){} offerEquip(list,done); };
  bg.querySelector('#eqNo').onclick=()=>{ bg.remove(); next(); };
  bg.querySelector('#eqYes').onclick=()=>{ bg.remove(); accEquip(o.aid, next); if(!picks) next(); };
}
const DECK_PRICE_MULT=2.5;  // デッキ屋の値段倍率
const SWAP_PRICE=Math.round(30*DECK_PRICE_MULT), UP_PRICE=Math.round(50*DECK_PRICE_MULT), CH_PRICE=Math.round(50*DECK_PRICE_MULT);
const CARD_PRICE={redye:50,allshuffle:60,orgrev:100,scout:40,shuffle:40,holy:60,rehire:60,plead:60,defend:60,guidance:50,conscript:80,inspire:60,revolution:70,split:70,duplicate:70,fusion:70,alexander:90,darius:45}   // 赤インフィニティは、青インフィニティの半額;
const cardPrice=t=>Math.round((CARD_PRICE[t.type]||60)*DECK_PRICE_MULT);
function swapPool(){   // 入れ替えで来るカードの元：ゲーム開始時の大山札と同じ構成（完全ランダム。同じカードが来ることもある）
  const a=[];
  GAME_COLORS.forEach(c=>{ for(let v=1;v<=10;v++) a.push({kind:'troop',color:c,value:v}); });
  TACTICS_ON.forEach(t=>{
    if(t.type==='alexander' && !CHARACTER.blueInf) return;
    if(t.type==='darius' && !CHARACTER.redInf) return;
    if(t.type==='conscript'){ if(CHARACTER.id==='novice') return; }
    else if(t.type!=='alexander' && t.type!=='darius' && !CHARACTER.tactics) return;
    for(let i=0;i<t.count;i++) a.push({kind:'tactics',...t});
  });
  if(CHARACTER.equipment) MONSTERS.filter(m=>!(m.sub==='mark' && !GAME_COLORS.includes(m.color))).forEach(m=>{ for(let i=0;i<m.count;i++) a.push({kind:'monster',...m}); });
  return a;
}
function startSwap(){
  const cards=allCardsUnique().filter(deckEligible).filter(c=>c.inDeck).sort(deckSortCmp);
  const items=cards.map(c=>({c,el:()=>cardEl(c,true)}));
  const n=Math.max(1,Math.min(swapLeft,items.length,Math.floor(gold/SWAP_PRICE)));
  document.getElementById('shopModal').style.display='none';
  openPicker({title:'交換するカードを選ぶ',sub:`山札から${n}枚まで選ぼう（このあと、数字・軍師・武器・防具から種類を選びます）`,count:n,need:1,tabs:[{name:'山札',items}],okText:'交換する',
    done:sel=>{
      const all=swapPool(), catOf=c=>c.kind==='troop'?'n':c.kind==='monster'?(c.sub==='number'?'w':'a'):'t';
      const CATS=[['n','数字'],['t','軍師'],['w','武器'],['a','防具']].filter(x=>all.some(c=>catOf(c)===x[0]));   // このキャラの山札に出てくる種類だけ
      const back0=()=>{ document.getElementById('shopModal').style.display='flex'; renderShop(); refreshPrep(); };
      const bgc=document.createElement('div'); bgc.className='modal-bg'; bgc.style.cssText='display:flex;z-index:10000';
      bgc.innerHTML=`<div class="reward-box"><div class="reward-title">どの種類のカードにする？</div><div class="reward-sub" style="margin-top:6px">選んだ${sel.length}枚が、選んだ種類のカードのどれかにランダムで変わります。</div><div style="display:flex;flex-direction:column;gap:8px;margin-top:10px">${CATS.map(x=>`<button class="btn" data-c="${x[0]}">${x[1]}</button>`).join('')}<button class="btn" id="swCancel" style="opacity:.7">やめる</button></div></div>`;
      document.body.appendChild(bgc);
      bgc.querySelector('#swCancel').onclick=()=>{ bgc.remove(); back0(); };
      bgc.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{ bgc.remove(); doSwap(sel,all.filter(c=>catOf(c)===b.dataset.c)); });
    }});
}
function doSwap(sel,pool){
  {
    {
      const res=[];
      lgOp('山札の入れ替え',()=>sel.forEach(it=>{
        const out=it.c, tpl=pool[Math.floor(Math.random()*pool.length)];
        const inn={...tpl,uid:uid(),inDeck:true};
        gold-=SWAP_PRICE;
        [activeDeck,hand,graveyard,pendingRewardCards].forEach(arr=>{ const k=arr.indexOf(out); if(k>=0) arr.splice(k,1); });
        out.inDeck=false; deckUids.delete(out.uid); grandDeck.push(out);
        deckUids.add(inn.uid); activeDeck.push(inn);
        res.push({out,inn});
      }));   // 入れ替えで来たカードは、記録の監査に「正規の入手」として登録する
      shuffle(activeDeck);
      hint(res.map(r=>`${cardDisplayName(r.out)} → ${cardDisplayName(r.inn)}`).join(' ／ ')+' に交換した。');
      swapLeft=Math.max(0,swapLeft-res.length);
      const back=()=>{ swapLeft=0; document.getElementById('shopModal').style.display='flex'; renderShop(); refreshPrep(); };
      showSwapResult(res,back);
    }
  }
}
function showSwapResult(res,cont){
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.display='flex'; bg.style.zIndex=9999;
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">交換しました</div><div id="srList" style="display:flex;flex-direction:column;gap:10px;margin-top:12px;max-height:60vh;overflow:auto"></div><button class="btn" id="srOk" style="margin-top:12px;width:100%">OK</button></div>`;
  document.body.appendChild(bg);
  const L=bg.querySelector('#srList');
  res.forEach(r=>{ const row=document.createElement('div'); row.style.cssText='display:flex;align-items:center;justify-content:center;gap:12px';
    const o=document.createElement('div'); o.style.opacity='.6'; o.appendChild(cardEl(r.out,false));
    const ar=document.createElement('div'); ar.style.cssText='font-size:26px;color:var(--gold)'; ar.textContent='→';
    const i=document.createElement('div'); i.appendChild(cardEl(r.inn,false));
    row.append(o,ar,i); L.appendChild(row); });
  bg.querySelector('#srOk').onclick=()=>{ bg.remove(); cont(); };
}
/* ----- 汎用ピッカー ----- */
let pk=null;
function openPicker(cfg){ pk=Object.assign({sel:[],tab:0},cfg); renderPicker(); document.getElementById('pickModal').style.display='flex'; }
function renderPicker(){
  document.getElementById('pickTitle').textContent=pk.title;
  const need=Math.min(pk.count, pk.need||pk.count);
  document.getElementById('pickSub').innerHTML=`${pk.sub} <b>${pk.sel.length}/${pk.dup?need:pk.count}</b>`;
  const tabs=document.getElementById('pickTabs'); tabs.innerHTML='';
  if(pk.tabs.length>1) pk.tabs.forEach((t,i)=>{ const b=document.createElement('button'); b.className='pick-tab'+(i===pk.tab?' on':''); b.textContent=t.name; b.onclick=()=>{ pk.tab=i; renderPicker(); }; tabs.appendChild(b); });
  const g=document.getElementById('pickGrid'); g.innerHTML='';
  pk.tabs[pk.tab].items.forEach(it=>{
    const el=it.el(); el.classList.add('db-card'); el.style.cursor='pointer';
    const chosen=pk.sel.filter(x=>x===it).length;
    if(chosen) el.classList.add('db-sel');
    if(pk.dup && chosen) { const bd=document.createElement('div'); bd.className='pick-badge'; bd.textContent='×'+chosen; el.appendChild(bd); }
    el.onclick=()=>{
      const i=pk.sel.indexOf(it);
      if(pk.dup){
        if(pk.sel.length<need) pk.sel.push(it);
        else if(chosen) { const j=pk.sel.lastIndexOf(it); if(j>=0) pk.sel.splice(j,1); }   // 選び終わっている時：選んだカードをもう一度押すと取り消す
        else pk.sel[pk.sel.length-1]=it;   // 別のカードを押すと、最後に選んだものと入れ替える
      }
      else if(i>=0) pk.sel.splice(i,1); else if(pk.sel.length<pk.count) pk.sel.push(it);   // 選べるのは count 枚まで（need は最低限の枚数）
      renderPicker();
    };
    g.appendChild(el);
  });
  const sl=document.getElementById('pickSel'); sl.innerHTML='';
  if(pk.dup) pk.sel.forEach((it,i)=>{ const el=it.el(); el.classList.add('db-card'); el.style.cursor='pointer'; el.onclick=()=>{ pk.sel.splice(i,1); renderPicker(); }; sl.appendChild(el); });
  document.getElementById('pickSelLabel').style.display=pk.dup?'':'none';
  const ok=document.getElementById('pickOk'); ok.disabled=pk.sel.length<need; ok.textContent=pk.okText;
}
document.getElementById('pickCancel').onclick=()=>{ pk=null; document.getElementById('pickModal').style.display='none'; };
document.getElementById('pickDeckView').onclick=()=>{ try{ showCardListModal('いまの山札', allCardsUnique().filter(c=>(deckEligible(c)&&c.inDeck)||livePur(c))); }catch(e){} };
document.getElementById('pickOk').onclick=()=>{
  if(!pk) return; const need=Math.min(pk.count, pk.need||pk.count); if(pk.sel.length<need) return;
  const f=pk.done, sel=pk.sel.slice(); pk=null;
  document.getElementById('pickModal').style.display='none'; f(sel);
};
function startDeleteCards(o,cont){
  const cards=allCardsUnique().filter(deckEligible).filter(c=>c.inDeck).sort(deckSortCmp);
  const items=cards.map(c=>({c,el:()=>cardEl(c,true)}));
  openPicker({title:'山札から削除',sub:'削除するカードを選ぼう',count:3,need:Math.min(3,items.length),tabs:[{name:'山札',items}],okText:'削除する',
    done:sel=>{ o.del=sel.map(it=>it.c.uid); accEq.push(o.aid); applyAcc(o); hint(`山札から${sel.length}枚削除した。`); (cont||(()=>{ renderAccModal(); render(); }))(); }});
}
function startAddCards(o,cont){
  const mk=(kind,def)=>({kind,...def});
  const num=[]; GAME_COLORS.forEach(c=>{ for(let v=1;v<=10;v++) num.push({kind:'troop',color:c,value:v}); });
  const tac=TACTICS_ON.map(t=>({kind:'tactics',...t}));
  const weapon=MONSTERS.filter(m=>m.sub==='number').map(m=>({kind:'monster',sub:m.sub,value:m.value}));
  const armor=MONSTERS.filter(m=>m.sub==='mark'&&GAME_COLORS.includes(m.color)).map(m=>({kind:'monster',sub:m.sub,color:m.color}));
  const necro=MONSTERS.filter(m=>m.sub==='necro').map(m=>({kind:'monster',sub:m.sub}));
  const wrap=list=>list.map(d=>({d,el:()=>cardEl(Object.assign({uid:'pk'+Math.random()},d),true)}));
  const K=o.id.slice(5).replace(/\d+$/,''), all={tac:tac.concat(necro),weapon,armor,num}, nm={tac:'軍師',weapon:'武器',armor:'防具',num:'数字'};
  const CNT=K==='tac'?1:K==='num'?2:3;
  openPicker({title:`${nm[K]}カードを${CNT}枚追加`,sub:'山札に加えるカードを選ぼう',count:CNT,dup:true,
    tabs:[{name:nm[K],items:wrap(all[K])}],okText:'山札に加える',
    done:sel=>{ o.defs=sel.map(it=>it.d); accEq.push(o.aid); applyAcc(o); hint(`カードを${sel.length}枚、山札に加えた。`); (cont||(()=>{ renderAccModal(); render(); }))(); }});
}
/* ----- 🎒 装備画面 ----- */
function accEditable(){ return inPrep; }
function openAccModal(){
  try{ installScrollbars(); updBarsSoon(); }catch(e){}
  if(typeof gameEnded!=='undefined' && gameEnded) return;
  if(!inPrep && waveAdvancing) return;   // 敵を倒した直後（結果の演出中）に開くと、すぐ閉じられて一瞬映るだけになるので開かない
  { const cm=document.getElementById('chestModal'); if(cm&&cm.style.display==='flex') return; }
  renderAccModal(); document.getElementById('accModal').style.display='flex';
}
function renderAccModal(){
  const sl=document.getElementById('accSlots'); sl.innerHTML='';
  for(let i=0;i<ACC_SLOTS;i++){
    const aid=accEq[i], o=aid&&accOwned.find(x=>x.aid===aid), d=o&&accDef(o.id);
    const el=document.createElement('div'); el.className='acc-slot'+(d?' on':'');
    el.innerHTML=d?`<div class="acc-ico">${accIconHtml(d)}</div><div class="acc-slotname">${d.name}</div>`:'<div class="acc-slotname" style="opacity:.4">空き</div>';
    if(d && accEditable()) el.onclick=()=>{ accUnequip(aid); renderAccModal(); render(); };
    sl.appendChild(el);
  }
  const list=document.getElementById('accList'); list.innerHTML='';
  if(!accOwned.length) list.innerHTML='<div class="reward-sub">アクセサリーはまだありません。敵を倒すと宝箱から手に入ります。</div>';
  accOwned.forEach(o=>{
    const d=accDef(o.id), on=accEq.includes(o.aid);
    const el=document.createElement('button'); el.className='reward-option acc-opt'+(on?' acc-on':'');
    el.innerHTML=`<div class="acc-ico">${accIconHtml(d)}</div><div class="acc-txt"><div class="reward-name">${d.name}${on?'<span class="acc-tag on">装備中</span>':''}</div><div class="acc-desc">${d.desc}</div></div>`;
    if(!accEditable()){ el.style.cursor='default'; } else el.onclick=()=>{ if(on) accUnequip(o.aid); else if(!accEquip(o.aid,()=>{ renderAccModal(); render(); })){ hint('装備枠がいっぱいです。先に外してください。',true); return; } renderAccModal(); render(); };
    list.appendChild(el);
  });
  document.getElementById('accSlotInfo').textContent=`装備枠 ${accEq.length}/${ACC_SLOTS}`;
  { const am=document.getElementById('accModal'); am.classList.toggle('inprep',!!inPrep); if(inPrep) renderShopMini(am,'#accDeckMini'); try{ updBarsSoon(); }catch(_){} }
}
try{ const pb0=document.getElementById('predBox'), cb0=document.getElementById('carryBadge'); if(pb0&&cb0&&cb0.parentNode!==pb0) pb0.appendChild(cb0); }catch(e){}
document.getElementById('accBtn').onclick=openAccModal;
document.getElementById('prepAcc').onclick=openAccModal;
document.getElementById('prepAccView').onclick=()=>{ if(panel) showPanel(); else hint('いまはアクセサリー獲得パネルがありません。'); };   // 準備画面から、アクセサリー獲得条件のパネルを見る
document.getElementById('prepDeckView').onclick=()=>{ try{ showCardListModal('いまの山札', allCardsUnique().filter(c=>(deckEligible(c)&&c.inDeck)||livePur(c))); }catch(e){ showCardListModal('山札', activeDeck.concat(hand,graveyard)); } };
document.getElementById('prepBuyAcc').onclick=()=>openShop('buyacc');
document.getElementById('prepBuyDeck').onclick=()=>openShop('buydeck');
document.getElementById('prepSell').onclick=()=>openShop('sell');
document.getElementById('panelBtn').onclick=()=>{ if(panel) showPanel(); else hint('いまはアクセサリー獲得パネルがありません。'); };   // 敵ランキングのボタンは廃止（戦闘開始時には今まで通り出る）
function openRanking(first,opts){
  opts=opts||{}; const pre=!!opts.pre, climb=!!opts.climb;
  let m=document.getElementById('rankModal');
  if(!m){ m=document.createElement('div'); m.className='modal-bg'; m.id='rankModal'; m.style.display='none';
    m.innerHTML='<div class="reward-box"><button class="topback" id="rankTop" style="display:none">◀ 戻る</button><div class="reward-title">📊 敵ランキング</div><div class="reward-sub" id="rankSub"></div><div id="rankList" style="display:flex;flex-direction:column;gap:4px;margin-top:8px;text-align:left"></div><button class="btn" id="rankClose" style="margin-top:12px">とじる</button><button class="btn ghost" id="rankBack" style="margin-top:8px;display:none">戻る</button></div>';
    document.body.appendChild(m); }
  const inBoss=!first&&nextStageIdx<0&&WAVES[stageIndex]&&WAVES[stageIndex].boss;
  const nxIdx=first?stageIndex:(nextStageIdx>=0?nextStageIdx:(inBoss?stageIndex:Math.min(stageIndex+1,LADDER_N-1))), lbl=(first||inBoss||pre)?'今回の敵':'次の敵';
  const isBoss=!!WAVES[nxIdx].boss;
  m.querySelector('.reward-title').textContent=isBoss?'👑 ラスボスランキング':'📊 敵ランキング';
  m.querySelector('#rankSub').innerHTML=(isBoss?`<div style="display:flex;justify-content:center;margin:4px 0">${spriteSVG(monSprKey(WAVES[nxIdx]),96,'')}</div>`:'')+`${lbl}：<b>${WAVES[nxIdx].name}</b>${isBoss?'':`（${WAVES[nxIdx].rank}位／${LADDER_N}）`}`;
  { const cb=m.querySelector('#rankClose'), bb=m.querySelector('#rankBack');
    const goMode=((first||pre||climb)&&!opts.view), tb=m.querySelector('#rankTop');
    cb.textContent=goMode?(climb?'次へ':'戦闘開始'):'とじる'; cb.style.display=goMode?'':'none';
    cb.onclick=()=>{ m.__tok=(m.__tok||0)+1; m.style.display='none'; if(opts.onGo) opts.onGo(); };
    bb.style.display='none';
    if(opts.onBack){ tb.style.display=''; tb.onclick=()=>{ m.__tok=(m.__tok||0)+1; m.style.display='none'; opts.onBack(); }; } else if(!goMode){ tb.style.display=''; tb.onclick=cb.onclick; } else tb.style.display='none'; }
  const L=m.querySelector('#rankList'); L.innerHTML='';
  const idxs=[]; if(isBoss){ for(let i=MOON_IDX-1;i>=LADDER_N;i--) if(!HIDDEN_BOSSES.includes(WAVES[i].id)) idxs.push(i); idxs.push(MOON_IDX); } else { for(let i=LADDER_N-1;i>=0;i--) idxs.push(i); }   // 強い順：ラスボスは 太陽神→…→火星人、いちばん弱い月の民が最後。通常は1位（最強）から順に
  let bn=0;
  for(const i of idxs){ const w=WAVES[i], nx=i===nxIdx, last=i===lastDefeatedIdx; bn++;
    const el=document.createElement('div'); el.dataset.i=i;
    el.style.cssText='display:flex;justify-content:space-between;align-items:center;gap:8px;padding:4px 10px;border-radius:8px;border:1px solid '+(nx?'var(--gold,#e8c050)':'rgba(255,255,255,.12)')+';background:'+(nx?'rgba(226,192,106,.22)':'rgba(255,255,255,.04)')+';font-size:13px';
    el.innerHTML=`<span style="display:flex;align-items:center;gap:8px;min-width:0"><b class="rk-no" style="min-width:3.4em;text-align:right;flex:none">${isBoss?bn+'位':w.rank+'位'}</b>${spriteSVG(monSprKey(w),26,'')}<span class="rk-name" style="white-space:nowrap">${w.name}${last?'　✔':''}</span></span><span class="rk-hp" style="opacity:.8;flex:none">HP ${w.hp.toLocaleString()}</span>`;
    L.appendChild(el); }
  m.__tok=(m.__tok||0)+1; L.style.position='relative'; L.style.scrollBehavior='auto';
  m.style.display='flex';
  [...L.children].map(el=>{ const n=el.querySelector('.rk-name'), x=n.getBoundingClientRect(), room=Math.min(el.querySelector('.rk-hp').getBoundingClientRect().left-6, el.getBoundingClientRect().right-80)-x.left; return [n,room/x.width]; })
    .forEach(([n,k])=>{ if(k<1) n.style.fontSize=Math.max(7,Math.floor(13*k*10)/10)+'px'; });   // 長い名前だけ縮めて、HPや「あなた」の札と重ならないようにする
  const t=L.querySelector(`[data-i="${nxIdx}"]`); if(t) L.scrollTop=t.offsetTop-L.clientHeight/2+t.offsetHeight/2;   // 手では動かせない一覧なので、相手の行を必ず真ん中に出す
  if(climb&&!first&&!isBoss&&lastDefeatedIdx>=0&&nxIdx>lastDefeatedIdx) rankClimb(m,L,lastDefeatedIdx,nxIdx);   // 勝ったあと：前の相手の順位から、次の相手の順位までグーっと駆け上がる
}
/* 勝ったあとの「駆け上がり」演出：自分の枠が、倒した相手の順位から次の相手の順位まで上がり、通り道の敵を薙ぎ倒して（下に落として）○人抜きを数える */
function rankClimb(m,L,d,n){
  const tok=m.__tok, live=()=>m.__tok===tok&&m.style.display!=='none', sleep=ms=>new Promise(r=>setTimeout(r,ms));
  const row=i=>L.querySelector(`[data-i="${i}"]`), rd=row(d), rn=row(n); if(!rd||!rn) return;
  rn.querySelector('.rk-hp').style.visibility='hidden';   // 「あなた」の札の下からHPの文字がはみ出さないように
  const N=n-d-1, cl=v=>Math.max(0,Math.min(L.scrollHeight-L.clientHeight,v));
  let mow=m.querySelector('#rankMow'); if(!mow){ mow=document.createElement('div'); mow.id='rankMow'; mow.style.cssText='height:44px;line-height:44px;margin-top:6px;white-space:nowrap;font-weight:900;color:var(--gold,#e8c050);text-shadow:0 0 8px rgba(255,200,60,.6);text-align:center'; m.querySelector('#rankSub').appendChild(mow); }
  mow.textContent=''; mow.style.fontSize='20px';
  const cur=document.createElement('div');
  cur.style.cssText=`position:absolute;left:0;right:0;top:${rd.offsetTop}px;height:${rd.offsetHeight}px;box-sizing:border-box;border:2px solid #ffd54a;border-radius:8px;background:rgba(255,213,74,.22);box-shadow:0 0 14px rgba(255,213,74,.8);pointer-events:none;z-index:3;display:flex;align-items:center;justify-content:flex-end;padding-right:8px`;
  cur.innerHTML='<span style="background:#ffd54a;color:#241a00;font-size:11px;font-weight:900;border-radius:6px;padding:1px 7px">⚔ あなた</span>';
  L.appendChild(cur);
  L.scrollTop=cl(rd.offsetTop-L.clientHeight*0.72);
  (async()=>{
    await sleep(650); if(!live()) return;
    let count=0; L.style.scrollBehavior='smooth';
    for(let i=d+1;i<=n;i++){
      const r=row(i); if(!r) break; const dur=Math.max(65,260*Math.pow(.87,i-d-1));   // だんだん速くなる
      cur.style.transition=`top ${dur}ms ease-in`; cur.style.top=r.offsetTop+'px'; L.scrollTop=cl(r.offsetTop-L.clientHeight*0.5);
      await sleep(dur*0.72); if(!live()) return;
      if(i<n){ count++; const side=i%2?1:-1;
        r.animate([{transform:'none',opacity:1},{transform:`translate(${side*40}px,${L.clientHeight*0.5}px) rotate(${side*32}deg)`,opacity:0}],{duration:560,easing:'cubic-bezier(.5,0,1,.6)',fill:'forwards'});
        mow.textContent=`⚔ ${count}人抜き！`; mow.style.fontSize=(20+Math.min(12,count))+'px'; playSfx(count%2?'tap':'warn'); }
      await sleep(dur*0.28); if(!live()) return;
    }
    L.style.scrollBehavior='auto';
    if(N>=1){ mow.textContent=`⚔ ${N}人抜き！`; mow.animate([{transform:'scale(.5)',opacity:0},{transform:'scale(1.35)',opacity:1},{transform:'scale(1)',opacity:1}],{duration:520,easing:'ease-out'}); playSfx('reward'); }
    else mow.textContent='次の相手は目の前！';
    rn.animate([{background:'rgba(255,213,74,.55)'},{background:'rgba(226,192,106,.22)'}],{duration:900});
  })();
}
document.getElementById('prepGo').onclick=prepGo;
document.getElementById('accClose').onclick=()=>{ document.getElementById('accModal').style.display='none'; if(inPrep) refreshPrep(); };

