/* ================= DATA ================= */
const COLORS = ['red','orange','yellow','green','blue','purple'];
// 実際にゲームで使う色（橙・紫は除外中。戻したい時はここに足すだけ）
const GAME_COLORS = ['red','yellow','green','blue','purple'];
const ALL_GAME_COLORS = GAME_COLORS.slice();
const CNAME = {red:'赤旗',orange:'橙旗',yellow:'黄旗',green:'緑旗',blue:'青旗',purple:'紫旗'};
const CFILL = {red:'#d92e2e',orange:'#e2670f',yellow:'#e0b400',green:'#2f9153',blue:'#2864b8',purple:'#8341ba'};
function miniIcon(pathHtml, fill){
  return `<svg class="mini-mark" viewBox="0 0 100 100" fill="${fill}" stroke="${fill}">${pathHtml}</svg>`;
}
// 役名のかわりに、固まったカードの「マーク＋数字」を並べて見せる
function markNums(cards){
  return (cards||[]).map(c=>{
    if(c.kind==='troop') return `<span class="mn">${miniIcon(EMBLEM[c.color],CFILL[c.color])}${val(c)}</span>`;
    if(c.kind==='wild') return c.rv&&CFILL[c.rv.color]?`<span class="mn">${miniIcon(EMBLEM[c.rv.color],CFILL[c.rv.color])}${c.rv.value}<span style="font-size:.7em;color:${wildColor(c)}">♾️</span></span>`:`<span class="mn">${miniIcon(EMBLEM.wild,wildColor(c))}${val(c)}</span>`;
    return '';
  }).join('');
}
function cardShortLabel(c){
  if(c.kind==='troop') return `<span class="cl-item">${miniIcon(EMBLEM[c.color],CFILL[c.color])}${c.value}</span>`;
  if(c.kind==='wild') return c.rv&&CFILL[c.rv.color]?`<span class="cl-item">${miniIcon(EMBLEM[c.rv.color],CFILL[c.rv.color])}${c.rv.value}<span style="font-size:.7em;color:${wildColor(c)}">♾️</span></span>`:`<span class="cl-item">${miniIcon(EMBLEM.wild,wildColor(c))}8</span>`;
  if(c.kind==='monster'){
    if(c.sub==='combined') return `<span class="cl-item">${miniIcon(EMBLEM[c.color],CFILL[c.color])}${eqv(c.value)}</span>`;
    if(c.sub==='number') return `<span class="cl-item">${miniIcon(EMBLEM.sword,'#e07a9a')}${eqv(c.value)}</span>`;
    if(c.sub==='mark') return `<span class="cl-item">${miniIcon(EMBLEM[c.color],CFILL[c.color])}</span>`;
    return `<span class="cl-item">${miniIcon(EMBLEM.necro,'#caa6e0')}職</span>`;
  }
  return `<span class="cl-item">${c.name||c.type}</span>`;
}
const EMBLEM = {
  red:    '<path d="M50 6 L86 20 V50 C86 74 50 94 50 94 C50 94 14 74 14 50 V20 Z"/>',
  orange: '<circle cx="50" cy="50" r="30"/><g stroke-width="8" stroke-linecap="round"><line x1="50" y1="4" x2="50" y2="14"/><line x1="50" y1="86" x2="50" y2="96"/><line x1="4" y1="50" x2="14" y2="50"/><line x1="86" y1="50" x2="96" y2="50"/><line x1="18" y1="18" x2="25" y2="25"/><line x1="75" y1="75" x2="82" y2="82"/><line x1="82" y1="18" x2="75" y2="25"/><line x1="25" y1="75" x2="18" y2="82"/></g>',
  yellow: '<path d="M50 4 L61 36 L96 36 L68 57 L79 90 L50 70 L21 90 L32 57 L4 36 L39 36 Z"/>',
  green:  '<path d="M50 6 L94 90 H6 Z"/>',
  blue:   '<path d="M50 4 L96 50 L50 96 L4 50 Z"/>',
  purple: '<path d="M27 8 H73 L96 50 L73 92 H27 L4 50 Z"/>',
  plus:   '<path d="M40 8 H60 V40 H92 V60 H60 V92 H40 V60 H8 V40 H40 Z"/>',
  wild:   '<path fill-rule="evenodd" d="M10,50 a22,22 0 1,0 44,0 a22,22 0 1,0 -44,0 Z M22,50 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0 Z M46,50 a22,22 0 1,0 44,0 a22,22 0 1,0 -44,0 Z M58,50 a10,10 0 1,0 20,0 a10,10 0 1,0 -20,0 Z"/>',
  tactic: '<path d="M50 8 L58 42 L92 50 L58 58 L50 92 L42 58 L8 50 L42 42 Z"/>',
  monster:'<path d="M12 88 L26 14 L42 58 L50 8 L58 58 L74 14 L88 88 Z"/>',
  sword:  '<path d="M46 4 H54 V56 H64 V66 H54 V86 L50 96 L46 86 V66 H36 V56 H46 Z"/>',
  armor:  '<path d="M50 6 L78 18 V32 C78 58 66 78 50 92 C34 78 22 58 22 32 V18 Z M50 20 C42 20 34 24 34 24 V34 C34 52 42 66 50 78 C58 66 66 52 66 34 V24 C66 24 58 20 50 20 Z" fill-rule="evenodd"/>',
  necro:  '<path d="M50 6 L90 50 L50 94 L10 50 Z" fill-opacity=".55"/><circle cx="50" cy="50" r="16"/>'
};
const NEWTAC_COUNT=2, PROMOTE_UP=2, BRIBE_COST=100;   // 新しい軍師カード：山札に入る枚数／昇格の上がる数／買収の値段
const TACTICS = [
  {type:'alexander',name:'青♾️',short:'青♾️',desc:'どの色・どの数字にもなれる万能カード（点数は8として数える）',count:1},
  {type:'darius',name:'赤♾️',short:'赤♾️',desc:'どの色・どの数字にもなれる万能カード（点数は8として数える）。旗の3枚目にだけ置ける',count:1},
  {type:'scout',name:'補充',short:'補充',desc:'山札から3枚引いて、手札から2枚を選んで墓地へ捨てる',count:4},
  {type:'shuffle',name:'差し替え',short:'差し替え',desc:'手札から好きな枚数を選んで墓地へ捨て、同じ枚数を山札から引き直す',count:3},
  {type:'holy',name:'聖水',short:'聖水',desc:'今かかっている状態異常をすべて一度に消す（マイナスレイン・色封じ・毒などの効果／旗の呪い：敵の装備・ボム・封鎖・ワームホール・煙・デスイーター／手札の呪いのカード）。これから来る妨害は防げない。暗殺のように、もう消えたカードは戻らない',count:2},
  {type:'rehire',name:'再雇用',short:'再雇用',desc:'墓地のカードを1枚選んで、手札に戻す',count:2},
  {type:'guidance',name:'誘導',short:'誘導',desc:'旗（シート）にあるカードを1枚選んで、別の旗に移す（敵が置いたカードや、呪いの装備も移せる）。役が決まった（完成した）旗のカードも動かせる（その旗は未完成に戻る）',count:2},
  {type:'conscript',name:'突撃',short:'突撃',desc:'今の盤面のまま、すぐに一斉攻撃する（完成した旗の役とスーパーコンボは有効）',count:2},
  {type:'inspire',name:'鼓舞',short:'鼓舞',desc:'手札の数字カードを全部+3する',count:3},
  {type:'plead',name:'命乞い',short:'命乞い',desc:'これから来る敵の技（攻撃力×2・妨害、すべて）を3ターン遅らせる（ターンと敵の攻撃力の上昇は普通に進む）',count:2,isNew:true},
  {type:'defend',name:'防御',short:'防御',desc:'このwaveは攻撃しない。代わりに攻撃力を2倍にして、敵の攻撃を受け止める（敵の体力は減らない）',count:2},
  {type:'duplicate',name:'複製',short:'複製',desc:'手札のカードを1枚選んで、同じカードをもう1枚手札に作る（作ったカードはこの戦闘だけ）',count:2},
  {type:'revolution',name:'大革命',short:'大革命',desc:'手札の数字カードを全部反転する（1↔10、2↔9、3↔8、4↔7、5↔6）',count:2,isNew:true},
  {type:'split',name:'分裂',short:'分裂',desc:'手札の数字カードを1枚選んで、数字を足すと元になる2枚にランダムで分ける（8なら2と6、3と5など。1は1と1。増えた1枚はこの戦闘だけ）',count:2,isNew:true},
  {type:'fusion',name:'融合',short:'融合',desc:'手札の数字カードを2枚選んで、数字を1枚にまとめる（最大10。10を超えた分はもう1枚に残る。まとまったカードのマークは数字が高い方）',count:2},
  {type:'reinforce',name:'援軍',short:'援軍',desc:'色を1つ選ぶ。山札をめくって、その色の最初の数字カードを手札に加える（めくった他のカードは山札の下へ）',count:NEWTAC_COUNT,isNew:true},
  {type:'promote',name:'昇格',short:'昇格',desc:`旗を1つ選んで、そこの数字カード（数字のある装備も）を全部+${PROMOTE_UP}する。完成した旗でもOK（役と点を計算し直し、役が上がれば役ボーナスも出る）`,count:NEWTAC_COUNT,isNew:true},
  {type:'redye',name:'染め直し',short:'染め直し',desc:'手札の数字カードを1枚選んで、好きな色に変える（この戦いの間）',count:NEWTAC_COUNT,isNew:true},
  {type:'bribe',name:'買収',short:'買収',desc:`${BRIBE_COST}Gを払って、次に来る敵の妨害を1つ取り消す`,count:NEWTAC_COUNT,isNew:true},
  {type:'allshuffle',name:'シャッフル',short:'シャッフル',desc:'手札をすべて山札に入れて、山札を完全にシャッフルする。そのあと手札を引き直す。（店だけの特別カード・使い切れなくても次の戦いに持ち越せる）',count:0,special:true},
  {type:'orgrev',name:'新体制',short:'新体制',desc:'山札と手札のカードの種類が入れ替わる。軍師カード→数字カード、装備カード→軍師カード、数字カード→装備カード。この戦いが終わると元に戻る。（店だけの特別カード・使い切れなくても次の戦いに持ち越せる）',count:0,special:true},
];
const TACTIC_OFF=['plead','allshuffle','orgrev'];   // 一旦、山札・報酬・店に出さないカード（命乞い）。持っている分は使える
const TACTICS_ON=TACTICS.filter(t=>!TACTIC_OFF.includes(t.type));
const REMOVED_TACTICS=['swap','ration'];   // 廃止した軍師カード
const GLOBAL_TACTIC_TYPES=['reinforce','promote','bribe','scout','shuffle','inspire','rehire','conscript','revolution','plead','defend','allshuffle','orgrev'];
const PLEAD_TURNS=3;   // 命乞いカード：敵の大技を遅らせるターン数
const HAND_MAX_BASE = 6, WAVE_DRAW = 40;
let FLAG_COUNT = 6;
/* =====================================================================
   ★★★ バランス調整はここだけ編集すればOK ★★★
   数字を書き換えて保存するだけで、ゲーム全体に反映されます。
   ===================================================================== */
const BALANCE = {

  /* ---- 主人公（キャラごと） -------------------------------------------
     hp          : 最大HP
     shuffles    : 「いつでもシャッフル」の開始時の回数（Infinity=無制限）
     maxShuffles : 報酬で増やせる上限回数
     handSlotMax : 報酬で増やせる手札の枠の上限
     ------------------------------------------------------------------ */
  players: {
    novice:  { hp:150, shuffles:Infinity, maxShuffles:Infinity, handSlotMax:0 },
    general: { hp:120, shuffles:3,        maxShuffles:3,        handSlotMax:1 },
    hero:    { hp:100, shuffles:1,        maxShuffles:3,        handSlotMax:3 },
    king:    { hp:100, shuffles:0,        maxShuffles:3,        handSlotMax:3 },
  },

  /* ---- 全体ルール ---------------------------------------------------- */
  stageHealRate    : 0.25,  // ステージクリア時に回復する最大HPの割合
  sealTurns        : 3,     // 旗が封鎖されたとき、何ターンで解除されるか
  sealPenaltyRate  : 0.2,   // 旗が封鎖されて置けず自動攻撃になる時の追加ダメージ（敵攻撃力×この値）
  flagCountAtkBase : 4,     // 敵攻撃力は「旗の数÷この値」倍される（4旗=1倍、6旗=1.5倍）
  rageMultiplier   : 2,     // 「攻撃力アップ」の倍率

  /* ---- 敵（上から順にステージ1〜10） -----------------------------------
     hp      : 敵のHP
     atk     : 敵の攻撃力の初期値（0ターン時点）
     grow    : カードを1枚使うごとに増える攻撃力
     ★攻撃パターン（特殊行動）
       first      : 最初の特殊行動が起きるターン（幅は firstRange で+0〜n）
       firstRange : 上の「ばらつき」
       gap        : 特殊行動どうしの間隔（ターン）の初期値
       gapMin     : 間隔が詰まっていく下限
       gapShrinkEvery : 何ターンごとに間隔が1ずつ縮むか
       events     : 出る特殊行動と重み（rage=攻撃力×2 / poison=毒 / seal=旗の封鎖）
                    ※書かなければその敵では出ません。数字が大きいほど出やすい
       poison     : 毒1回あたりの「毎ターン戦力減少」量
       fixed      : 固定パターン（{ターン:'rage'|'poison'|'seal'}）。
                    指定するとランダムではなく必ずその通りに起きます。
                    例）fixed:{12:'rage', 16:'poison', 20:'seal'}
     ------------------------------------------------------------------ */
  enemies: [
    { name:'何匹かのスライム',         hp:240,  atk:72,  grow:6.6, first:10, firstRange:0, gap:10, gapMin:10, gapShrinkEvery:99, poison:2,  events:{rage:50} },
    { name:'コウモリの群れ',           hp:480, atk:108,  grow:10.4, first:10, firstRange:0, gap:10, gapMin:10, gapShrinkEvery:99, poison:3,  events:{rage:50} },
    { name:'ゴブリンの集団',           hp:680, atk:120,  grow:12,   first:9, firstRange:0, gap:9, gapMin:9, gapShrinkEvery:99, poison:4,  events:{rage:50, poison:30} },
    { name:'骸骨戦士の集団',           hp:920, atk:134,  grow:14, first:9, firstRange:0, gap:9, gapMin:9, gapShrinkEvery:99, poison:5,  events:{rage:50, poison:35, seal:15} },
    { name:'オークの軍勢',             hp:1200, atk:150,  grow:16,   first:8, firstRange:0, gap:8, gapMin:8, gapShrinkEvery:99, poison:6,  events:{rage:50, poison:40, seal:20} },
    { name:'暗黒騎士団',               hp:1560, atk:168,  grow:18.4, first:8, firstRange:0, gap:8, gapMin:8, gapShrinkEvery:99, poison:7,  events:{rage:40, poison:40, seal:40} },
    { name:'古龍',                     hp:2000, atk:226,  grow:25.4, first:7, firstRange:0, gap:7, gapMin:7, gapShrinkEvery:99, poison:8,  events:{rage:40, poison:40, seal:40}, enrageAt:30 },
    { name:'地平線いっぱいの巨人族',   hp:2520, atk:252, grow:28.8,   first:7, firstRange:0, gap:7, gapMin:7, gapShrinkEvery:99, poison:9,  events:{rage:35, poison:40, seal:50}, enrageAt:28 },
    { name:'全ての邪悪を背負った魔王', hp:3120, atk:284, grow:32.6, first:7, firstRange:0, gap:7, gapMin:7, gapShrinkEvery:99, poison:10, events:{rage:35, poison:40, seal:50}, enrageAt:26 },
    { name:'不死身の魔王',             hp:3840, atk:320, grow:37, first:7, firstRange:0, gap:7, gapMin:7, gapShrinkEvery:99, poison:11, events:{rage:35, poison:40, seal:50}, enrageAt:24, immortal:true },
  ],
};
/* ===================== ここまで（以降は触らなくてOK） ===================== */

const CHARACTERS = [
  {id:'novice', name:'駆け出し兵隊長', rank:'初心者用',
   desc:'数字カードだけ出てくるから遊びやすい。<br>まずはこのキャラを使って基本的なルールを覚えよう。',
   flags:4, tactics:false, equipment:false, combo:false, blueInf:false, redInf:true,
   waveLimit:1, rewardMode:'redOnly'},
  {id:'general', name:'生え抜きの将軍', rank:'中級者用',
   desc:'装備カードが使えて、コンボもできるから高得点が狙えるぞ！<br>強いモンスターを倒したかったらこれ！',
   flags:4, tactics:false, equipment:true, combo:true, blueInf:true, redInf:true,
   waveLimit:2, rewardMode:'normal'},
  {id:'hero', name:'歴戦の英雄', rank:'上級者用',
   desc:'すべてのカードが使いこなせる。<br>魔王に届く唯一の存在。',
   flags:4, tactics:true, equipment:true, combo:true, blueInf:true, redInf:true,
   waveLimit:3, rewardMode:'normal'},
  {id:'king', name:'王', rank:'超上級者用', hidden:true,
   desc:'無数のフィールドを使いこなす伝説の英雄。<br>すべての事象のその先に。',
   flags:6, tactics:true, equipment:true, combo:true, blueInf:true, redInf:true,
   waveLimit:3, rewardMode:'normal'},
];
CHARACTERS.forEach(ch=>{
  const b=BALANCE.players[ch.id]||{};
  ch.hp=b.hp; ch.startShuffles=b.shuffles; ch.maxShuffles=b.maxShuffles; ch.maxHandSlot=b.handSlotMax;
});
let CHARACTER = CHARACTERS[2];
/* ===== モンスターキャラ：倒したモンスターは次回からキャラ選択で選べる（固有の特殊技つき） ===== */
const MON_SP_KINDS=['punch','guard','cure','guard','bullet','shuffle'];   // 命乞いは軍師カードになったので、その枠は防御に（並びを変えないため枠は残す）
const MON_SP_LABEL={punch:'👊殴る',guard:'🛡防御',cure:'🧪薬',beg:'🙏命乞い',bullet:'⏱バレットタイム',back:'⏳時戻し',shuffle:'🔄シャッフル'};
const MON_SKILL={   // モンスターが自分のキャラになった時の特殊技（kind 無し＝毎ターン働く常時効果）
  'ハエ':{kind:'buzz',name:'ブーン',icon:'🪰',desc:'体が分身して光り、1ターンの間、HPにダメージを受けると50％の確率で無傷になります。残りの50％はHPが0になります。（ダメージが1でも1万でも同じです）'},
  'カエル':{kind:'swallow',name:'丸のみ',icon:'🐸',desc:'手札のカードを1枚飲み込みます。飲み込んだカードは、もう一度押すと手札に吐き出せますが、吐き出したあと手札から1枚捨てます。（吐き出したカードも捨てられます／処理不能のカードも飲み込めます）'},
  '蚊':{kind:'sting',name:'一刺し',icon:'🦟',desc:'赤の1のカードを、手札を通さず、好きな旗に直接置きます。'},
  'スライム':{kind:'melt',name:'溶かす',icon:'🫠',desc:'選んだ旗の呪い（敵の装備・ボム・封鎖・ワームホール・ブラインドなど）を溶かして消します。'},
  'ガンマン':{kind:'bullet',name:'バレットタイム',icon:'⏱',desc:'この先5ターンの間、時間が止まります。敵の動き（攻撃力の上昇や特殊攻撃）も、ターンも進みません。（使った時点ではターンは進みません。連続では使えません）'},
  'コボルト':{kind:'punch',dmg:100,slow:10,name:'殴る',icon:'👊',desc:'敵にすぐ100ダメージを与え、さらに10ターンの間、敵の攻撃力の上昇率を半分に抑えます。敵のHPが0になればそのままステージクリアです。'},
  'ミミズ':{name:'エサになる',icon:'🪱',get desc(){ return `特異体質：戦いが始まると体力が半分になる代わりに、特殊技の回数の上限が${MONSK.wormSpec}増え、特殊技のコスト（体力・スーパーコンボ・お金）が半分になります。（技ではなく、常に働きます）`; }},
  'アリ':{name:'砂糖供給',icon:'🍬',desc:'毎ターン、最大体力が1%ずつ増えます。（増えた分だけ現在の体力も増える）'},
  '毒キノコ':{name:'毒の胞子',icon:'🍄',desc:'数字カードを場に置くと、表示されているダメージを敵に与え、そのダメージが2倍になります（最初は1）。数字カード以外の行動をすると、次のダメージは半分になります。敵のHPが0になれば、そのまま倒せます。（敵が変わると1に戻ります）'},
  '野ネズミ':{kind:'eat',name:'悪食',icon:'🐭',desc:'手札のカードを1枚食べて、体力が50回復し、新しいカードを1枚引きます。（なんでも食べられます）'},
  '大グモ':{kind:'spider',name:'捕食',icon:'🕷',desc:'自分のHPが敵より多い時、敵のHPを0にします。'},
  'コガネムシ':{kind:'gold',name:'コガネモチ',icon:'💰',desc:'金箔を集めて、すぐに100Gを手に入れます。'},
  '四天王候補生首席':{kind:'top',name:'首席アタック',icon:'🎓',desc:'手札を、ランダムなマークの「10」のカードで上限いっぱいにする（今の手札は墓地へ。呪いのカードも、ペナルティなしで10に書き換わる）。1回のゲームに1回だけ（戦いごとではなく、ゲーム全体で1回）。'},
  'ジャックランタン':{kind:'trick',name:'トリックオアトリート',icon:'🎃',desc:'「お菓子をくれなきゃ、いたずらしちゃうぞ！」2分の1の確率で敵が死に、残りの2分の1で自分が死ぬ。1回の戦いで1回だけ。ふんばるピアスやブーンでも防げない。'},
  'コウモリ':{kind:'blind',name:'ブラインド',icon:'🌫',desc:'好きな旗を3ターンの間、黒い煙で覆います。カードは置けますが中身が見えなくなり、その間その旗は敵の妨害の対象から外れます。'},
  'バイキング':{kind:'bash',name:'斧で攻撃',icon:'🪓',desc:'70％の確率で敵に200ダメージ。当たると次のダメージが「手札の数字カードの枚数×0.3倍」になります（0枚なら0倍で、次の攻撃は0。その0の攻撃を撃つと、初期値の200に戻ります）。外れてもダメージは変わりません。命中率は1ターン進むごとに5％、当たるたびに10％下がり、攻撃して次のwaveになると70％に戻ります。敵のHPが0になればそのままステージクリアです。'},
  'アサシン':{kind:'tac_conscript',name:'不意打ち',icon:'🗡',cost:{count:2},desc:'突撃のカード効果を発動させる。（今の盤面のまま、すぐに一斉攻撃する）'},
  '沼のリザードマン':{kind:'pfsk',name:'パニックフィールド',icon:'🌀',desc:'好きな旗に「パニックフィールド」を置きます。その旗に次に置くカードの数字が逆転（革命）します。（自分の力の装備の上には置けます。敵のカードがある旗・3枚埋まった旗・完成した旗には置けません）'},
  '若いオーク':{kind:'clean',name:'意外ときれい好き',icon:'🧹',desc:'緑のスーパーコンボを1減らす代わりに、手札の妨害札をすべて消します。'},
  'ゴブリン':{kind:'copy',name:'模造品',icon:'🪞',desc:'黄色のスーパーコンボを1減らす代わりに、手札に複製カードを1枚加えます。コンボがある限り何度でも使えますが、同じwaveの中で続けて使うと、減らす数が1→2→4→8と倍になります。'},
  'ミイラ':{kind:'treasure',name:'過去の財宝',icon:'🏺',desc:'紫のスーパーコンボを1失う代わりに、この戦いで手に入るお金が2倍になります。'},
  'ガーゴイル':{kind:'fire',name:'ファイアブレス',icon:'🔥',desc:'赤のスーパーコンボを5減らす代わりに、敵の今のHPを3分の1減らします。（赤のスーパーコンボが5以上ないと使えません）'},
  'ゾンビ':{name:'蘇り',icon:'🧟',desc:'体質：HPが0になると、緑のスーパーコンボ5を払って、自動で半分のHPで生き返ります。（緑が5以上ある時だけ）そのかわり、蘇ると5ターン消費し、次の戦いは最大HPが半分になります。'},
  'モンク':{kind:'charge',name:'ためる',icon:'🧘',cost:{count:2},desc:'ターンを5つ使う代わりに、次の攻撃の攻撃力が2倍になる。'},
  '侍':{kind:'coin',name:'銭投げ',icon:'🪙',get desc(){ return `所持金×${MONSK.samuraiMul}のダメージを敵に与えます。（所持金は0になります／ゲームを通して${MONSK.samuraiMax}回まで）`; }},
  '農夫':{kind:'harvest',name:'収穫祭',icon:'🌾',desc:'次のターンに、HPが100回復します。'},
  '騎士':{kind:'armed',name:'完全武装',icon:'🛡',desc:'赤のスーパーコンボを3減らす代わりに、このwaveの間、武器カードの攻撃力が2倍になります。（カードを置く条件は同じ）'},
  '死霊術師':{kind:'possess',name:'憑依',icon:'👻',desc:'紫のスーパーコンボを1消費して、3ターンの間、仲間にしているモンスターの1体に変身します。（見た目も特殊技もそのモンスターになります）'},
  'ドラキュラ':{name:'吸血',icon:'🧛',desc:'攻撃したダメージの半分だけ、HPが回復します。最大HPもその分だけ上がります（ゲームの間ずっと）。'},
  'メデューサ':{kind:'stone',name:'石化',icon:'🗿',desc:'紫のスーパーコンボを1消費して、3ターンの間、敵の攻撃力の上昇と妨害を止めます。（ターンは進みます）'},
  '狼男':{kind:'moon',name:'月光',icon:'🌕',desc:'黄色のスーパーコンボを1消費して、その時の手札と予測レーンのカードをすべて数字カードに変えます。この戦いの間、それらを置くと点数が2倍になります。（置く条件の数字は同じ）'},
  'トロル':{kind:'giant',name:'大巨漢',icon:'💪',desc:'緑のスーパーコンボを1消費して、攻撃力を10000上げます。'},
  '洞窟のヘビ':{kind:'fang',name:'毒の牙',icon:'🐍',desc:'紫の6のカードを、手札を通さず、好きな旗に直接置きます。'}
};

/* ===== 新しい特殊技（lv36〜）：コスト（体力・お金・スーパーコンボ・回数）を共通で扱う ===== */
const SKP={oath:3, fireMul:3, exploreSec:5, exploreCount:3, weak:5, diceHeal:100, diceHp:0.1, shadowMiss:0.5, usurpRate:0.1, stareat:0.1, rewind:5, growAtk:3000, growHp:50, fireUp:1, sacrifice:3, spy:3};   // 体質「成長」「成長期」の増える量
const MON_SKILL_NEW={
  '魔王の側近':{kind:'turnback',name:'時戻し',icon:'⏳',cost:{count:3},desc:'直前の1ターンを取り消して、盤面・手札・山札・敵のターンを1つ前に戻す。（体力・お金は戻らない。そのwaveの中だけ。続けて何ターンでも戻せるが、回数を使う）'},
  'ナメクジ':{kind:'slimy',name:'ぬめり',icon:'🐌',cost:{hp:45},desc:'次の一斉攻撃で、敵の攻撃力が半分になる。'},
  'スケルトン':{kind:'boneshield',name:'骨の盾',icon:'🦴',cost:{hp:50},desc:'次に受ける敵の攻撃を1回無効にする。何度でも使えるが、続けて2つのwaveでは使えない（使ったwaveの次のwaveは休み）。'},
  '幽霊':{kind:'phase',name:'すり抜け',icon:'👻',cost:{hp:20},desc:'次に来る敵の妨害を1つ消す。'},
  'ゴーレム':{kind:'stonebody',name:'石の体',icon:'🗿',cost:{combo:['green',1]},desc:'このwaveは受けるダメージが4分の1になる。'},
  '忍者':{kind:'nitou',name:'2回攻撃',icon:'🥷',cost:{hp:50},desc:'このターン、もう1回動ける（1ターンに2回動ける）。敵の予測に時計マークが1つ入り、その分だけ敵の動きもターンも止まる。'},
  '魔女':{kind:'cauldron',name:'呪いの鍋',icon:'🧙',cost:{count:2},desc:'染め直しのカードを手札に加える。'},
  'ミノタウロス':{kind:'stampede',name:'猛進',icon:'🐃',cost:{combo:['red',1]},desc:'閉じた旗のうち一番強い旗の攻撃力を2倍にする（そのwaveだけ）。'},
  'クラーケン':{kind:'tentacle',name:'8本の足',icon:'🐙',cost:{count:2},desc:'旗の数字カードを1枚、手札の数字カードと交換する。（完成した旗でも交換できる）'},
  'グリフォン':{kind:'dive',name:'急降下',icon:'🦅',cost:{combo:['yellow',1],hp:50},desc:'次の一斉攻撃の攻撃力を3倍にする。'},
  'キメラ':{kind:'chimera',name:'3つの顔',icon:'🦁',cost:{hp:40},desc:'ぬめり・骨の盾・すり抜け・呪いの鍋・猛進・急降下のうち、今使えるものからランダムに1つ発動する。'},
  '山賊王':{kind:'plunder',name:'強奪',icon:'🏴‍☠️',cost:{count:2},desc:'ターンを5つ使う代わりに、アクセサリー獲得条件（パネルのマス）のどれか1つを、ランダムでクリアする。'},
  '海賊王':{kind:'tmap',name:'宝の地図',icon:'🗺',cost:{hp:50},desc:'敵が出そうとしているカードを手札のカードと交換出来る。(敵の攻撃予測に出てるカードのみ)'},
  '空賊王':{kind:'airraid',name:'空襲',icon:'🛩',cost:{hp:50},desc:'手札の数字カードを全て一気に置く。(ターンを消費しない。使い切らないといけない、役が全て揃ってwaveが終われば止まる)'},
  '猛牛の戦車':{kind:'rush',name:'突進',icon:'🐂',cost:{combo:['red',1]},desc:'次の一斉攻撃で、敵と自分の攻撃力が5倍。'},
  '暗黒の傭兵':{kind:'hire',name:'雇われ仕事',icon:'💼',cost:{combo:['blue',1],hp:10,gold:20},desc:'お金を払って、好きな軍師カードを1枚、手札に加える（その戦いの間だけ）。'},
  '暗黒騎士の師匠':{kind:'lead',name:'導く',icon:'🧭',cost:{combo:['purple',1]},desc:'閉じた旗のうち一番弱い旗の攻撃力を、一番強い旗と同じにする（そのwaveだけ）。'},
  'マジシャン':{kind:'dye',name:'色替えの魔法',icon:'🪄',cost:{combo:['green',1]},desc:'手札の数字カードを全部、青色に変える（その戦いの間）。'},
  '二股竜':{kind:'twohead',name:'3つの頭',icon:'🐲',cost:{combo:['red',1]},desc:'次の行動はターンを使わない。（1ターンに3回動ける）'},
  '阿修羅':{name:'六本の腕',icon:'🦾',desc:'体質：アクセサリーを最初から6つ付けられる（ふつうは3つ）。'},
  '先導者':{kind:'ahead',name:'先回り',icon:'🧭',cost:{hp:15},desc:'予測に出ている「旗を狙う妨害」を、自分で選んだ旗にまとめる。'},
  '探究者':{kind:'explore',name:'探索',icon:'🔎',cost:{count:2},desc:'手札をすべて山札に加えてシャッフルした後、山札から好きなカードを選んで手札に加える（3秒カウントダウンのあと、制限時間5秒）。選びきれなかった分は、ランダムで手札に加わる。'},
  '革命者':{kind:'tac_revolution',name:'革命',icon:'🔁',cost:{hp:30},desc:'大革命のカード効果を発動させる。'},
  '追従者':{kind:'tac_duplicate',name:'複製',icon:'📑',cost:{hp:30},desc:'複製のカード効果を発動させる。'},
  '聖職者':{kind:'tac_holy',name:'聖水',icon:'💧',cost:{hp:30},desc:'聖水のカード効果を発動させる。'},
  '敗者':{kind:'tac_wipe',name:'全滅',icon:'💥',cost:{hp:30},desc:'全滅のカード効果を発動させる。'},
  '躍動者':{kind:'tac_inspire',name:'鼓舞',icon:'📣',cost:{hp:30},desc:'鼓舞のカード効果を発動させる。'},
  '元の身体':{name:'成長',icon:'🌱',desc:`体質：敵を倒すごとに、戦闘の最初から持ってる攻撃力が＋${SKP.growAtk}される。`},
  '暗黒騎士':{kind:'oath',name:'闇の誓い',icon:'🌑',cost:{hp:100},desc:'旗をすべて更地にする（旗のカードは墓地へ、敵のカードや効果もなくなる。貯めたスーパーコンボは消えない）。次の一斉攻撃の攻撃力を3倍にする。（体力100を払う。払ったあとに体力が1以上残る時だけ使える）'},
  '小竜':{name:'成長期',icon:'🐉',desc:`体質：敵を倒すたびに、最大体力が${SKP.growHp}増える（ゲームを通して）。`},
  '火を吹くワイバーン':{kind:'flame',name:'火炎放射',icon:'🔥',cost:{combo:['red',1]},desc:'シートが炎に包まれる。このwaveの間、赤の旗の攻撃力が3倍になる。'},
  '古龍':{kind:'wisdom',name:'古の知恵',icon:'📜',cost:{combo:['purple',1]},desc:'手札とシートの異常を全て消す。'},
  '氷の古竜':{kind:'ice',name:'氷漬け',icon:'🧊',cost:{combo:['blue',1]},desc:'閉じた旗を1つ凍らせる。その旗は一斉攻撃のあとも消えず、次のwaveも閉じたまま残る。（今のwaveもその旗で攻撃して、次のwaveでもそのまま使える。その次は消える）'},
  '雷を操る竜':{kind:'bolt',name:'いなずま',icon:'⚡',cost:{combo:['yellow',1]},desc:'閉じた旗を一つ切り離して、敵のHPにダメージを与える。(waveは消費しない)'},
  '山を砕く巨竜':{kind:'mountain',name:'山のように',icon:'⛰',cost:{combo:['green',1]},desc:'このwaveの間、敵の妨害でスーパーコンボが減らなくなる。（自分で使った場合は減る）'},
  '悪魔の将軍':{kind:'order',name:'号令',icon:'📣',cost:{combo:['purple',1]},desc:'手札の数字カードを全部、同じ数字にそろえる。（手札で一番大きい数字）'},
  '全ての邪悪を背負った魔王':{kind:'sacrifice',name:'生贄',icon:'🩸',cost:{hp:100},desc:`体力100を払って、好きな1色のスーパーコンボを${SKP.sacrifice}増やす。`},
  '魔王の親衛兵':{kind:'cheer',name:'応援',icon:'📣',cost:{gold:20},desc:'このwaveの間、出した数字カードは必ず+1される。（最大10）'},
  '四天王もどき':{kind:'mimic',name:'見よう見まね',icon:'🎭',cost:{gold:10,hp:10,comboBest:1,count:3},desc:'直前の自分の行動と、同じ行動をもう1回する。数字カードや装備を置いた直後なら、同じカードの写しをもう1枚、好きな旗に置く。軍師カードの直後なら、同じ効果をもう1回。特殊技の直後なら、その技をもう1回（その技のコストは払わない）。見よう見まね自身は真似できない。使うたびにお金10G・体力10・スーパーコンボ1（一番多い色から）を払う。1戦に3回まで。どれか1つでも足りないと使えない。'},
  '最弱の四天王':{kind:'feint',name:'猫だまし',icon:'🐱',cost:{hp:20},desc:'この先の敵の妨害技を、2ターン遅らせる。'},
  '普通の四天王':{kind:'finish',name:'フィニッシュ',icon:'🏁',cost:{count:2},desc:'赤のインフィニティカード（赤♾️）を手札に加える。'},
  'たまたま四天王':{kind:'dice',name:'たまたま',icon:'🎲',cost:{count:3},desc:'サイコロを振る。1：何も起きない／2：100G／3：体力が全回復／4：手札の数字カード1枚が10になる／5：次の敵の妨害が消える／6：敵の体力が最大の1割減る。'},
  '影の四天王':{name:'影分身',icon:'👥',desc:'体質：旗を狙う敵の妨害が、50%の確率で外れる。'},
  'アンチ四天王':{kind:'anti',name:'アンチ',icon:'🚫',cost:{count:2},desc:'敵がかけている効果（色封じ・コンボダウン・マイナスレイン・暗闇・防御）を全部打ち消す。'},
  '四天王を継ぐ者':{kind:'inherit',name:'継承',icon:'🔱',cost:{count:1},desc:'今あるスーパーコンボを1色選び、別の色へ丸ごと移す。'},
  '四天王を超えた男':{kind:'limitbreak',name:'限界突破',icon:'💥',cost:{count:1},desc:'使い切った特殊技（自分と合体相手）の回数を、1回ずつ回復する。'},
  '四天王の元締め':{name:'顔が利く',icon:'🤵',desc:'体質：お店の品ぞろえを、1回の準備につき1回、入れ替えられる。'},
  '最強の四天王':{name:'最強の証明',icon:'🏆',desc:'体質：閉じた旗が全部役ありなら、総攻撃力が2倍になる。'},
  '魔王の影':{kind:'shadow',name:'影うつし',icon:'🪞',cost:{count:1},desc:'閉じた旗を1つ選ぶ。その3枚の写しを、空の旗に置いて閉じる。'},
  '魔王の化身':{kind:'usurp',name:'乗っ取り',icon:'👿',cost:{combo:['red',1]},desc:'敵の今の攻撃力の1割を吸い取って、自分の攻撃力に足す（そのwaveだけ）。'},
  '不死身の魔王':{name:'不死身',icon:'♾',desc:'体質：1戦に1回、体力が0になっても全回復で生き返る。一度蘇ると、そのWAVEの途中から、以降ずっと攻撃力が2倍。'},
  '深淵の魔王':{kind:'bloodwrite',name:'血文字',icon:'✒',cost:{hp:50},desc:'体力50を払って、手札の数字カード1枚を、好きな色・好きな数字に書き換える。'},
  '終焉の魔王':{kind:'end',name:'終焉',icon:'🌌',cost:{hp:100},desc:'体力100を払って、この戦いの残りの「攻撃力×2」の予定を全部消す。'},
  '滅びの化身':{kind:'annihilate',name:'滅ぼす',icon:'☠',cost:{allCombo:3},desc:'すべての色のスーパーコンボを3ずつ払って、敵を倒す。（5色すべてが3以上ないと使えません）'},
  '星を喰らうもの':{kind:'stareat',name:'星喰い',icon:'⭐',cost:{comboAll:'yellow'},desc:'黄（★）のスーパーコンボを全部食べる。食べた1つにつき、敵の最大体力の10%のダメージを与える。'},
  '次元を砕く者':{name:'六つの次元',icon:'🌀',desc:'体質：シート（旗）が6つになる。'},
  '時の支配者':{kind:'rewind',name:'巻き戻し',icon:'⏪',cost:{count:2},desc:'そのwaveの始まりの状態に戻る。（盤面・手札・山札・敵のターン・スーパーコンボも戻る。体力・お金は戻らない）'},
  '世界の終わり':{kind:'doomsday',name:'終末',icon:'🌍',cost:{hpPct:50},desc:'今の体力の半分を払って、敵の今の体力を半分にする。'},
  '全てを無に帰すもの':{kind:'win',name:'無に帰す',icon:'⚫',cost:{},desc:'敵のHPが0になる。使用回数は無制限。'},
  '竜騎士':{kind:'eye',name:'上空からの目',icon:'🦅',cost:{hp:35},desc:'山札の上5枚を見て、好きな1枚を引く。（残りの4枚は山札の上に残る）'},
};
Object.assign(MON_SKILL,MON_SKILL_NEW);
const provenOn=()=>monIs('最強の四天王')&&flags.length>0&&flags.every(f=>f.closed&&f.result&&f.result.mult>1);   // 最強の証明：閉じた旗が全部役あり
let fireOn=false;   // 火炎放射：このwaveの間、赤の旗の攻撃力が3倍
const flagMul=f=>{ const i=flags.indexOf(f); let m={}, hm={}; try{ m=superMults()||{}; hm=hostMults()||{}; }catch(e){} return (m[i]||1)+((hm[i]||1)-1); };   // その旗にかかっているスーパーコンボ（ホスト）の倍率
const flagShown=f=>(f&&f.result)?(f.result.base||0)*flagMul(f):0;   // 旗に出ている攻撃力（スーパーコンボの倍率こみ）。「旗の攻撃力」に効く技は、必ずこの数字を基準にする
function openFlagAtk(){ let v=0; flags.forEach(f=>{ if(!f.closed){ let has=false; f.cards.forEach(c=>{ if(c && (c.kind==='troop'||c.kind==='wild')){ v+=ptv(c); has=true; } }); if(has) v+=(f.eqBonus||0); } }); return v; }   // 完成していない旗に置いてあるカードの攻撃力
const fireBonus=()=>{   // 赤の旗の攻撃力（スーパーコンボの倍率を含めた、旗に出ている数字）を2倍にする＝増える分だけ足す
  if(!fireOn) return 0;
  let m={}, hm={}; try{ m=superMults()||{}; hm=hostMults()||{}; }catch(e){}
  let sum=0;
  flags.forEach((f,i)=>{ if(f.closed&&f.symbolColor==='red'&&f.result){ const b=Math.max(0,f.result.base||0); sum+=b*(m[i]||1)+b*((hm[i]||1)-1); } });
  return Math.round(sum*(SKP.fireMul-1));
};
let pocket=null, gloveUsed=0, lanternUsed=false;   // 予備のポケットの中のカード／捨て上手の手袋の今のwaveの使用数／墓守のランタン（1戦に1回）
let growN=0, immortalReady=false, shopRe=false, atkFx={rush:false,oath:false};   // growN＝倒した敵の数（体質）／atkFx＝次の攻撃にかかる倍率（突進・闇の誓い）
let lastAct=null, mimicFree=null, mountOn=false;   // lastAct＝直前の行動（見よう見まね用）／mountOn＝山のように／buried＝埋めたカード
function skHpCost(c){ const v=c.hpPct?Math.floor(playerHp*c.hpPct/100):(c.hp||0); return (v&&hasWormBody())?Math.max(1,Math.ceil(v/2)):v; }   // ミミズの体：体力のコストが半分
function skGoldCost(c){ const v=c.gold||0; return (v&&hasWormBody())?Math.max(1,Math.ceil(v/2)):v; }   // ミミズの体：お金のコストが半分
function skCombo(c){   // 払うスーパーコンボ：[色,数]。comboBest＝いちばん多い色から
  if(c.combo) return c.combo;
  if(c.comboBest){ const mp=CHARACTER.combo?carryNext():carryMap; let best=null,bv=0; GAME_COLORS.forEach(k=>{ const v=mp[k]||0; if(v>bv){ bv=v; best=k; } }); return [best||GAME_COLORS[0],c.comboBest]; }
  return null; }
function skCostHtml(m){ const c=m&&m.cost; if(!c) return ''; const a=[];
  if(c.combo) a.push(miniIcon(EMBLEM[c.combo[0]],CFILL[c.combo[0]])+'×'+wormCost(c.combo[1]));
  if(c.comboBest) a.push('最多色コンボ×'+wormCost(c.comboBest));
  if(c.comboAll) a.push(miniIcon(EMBLEM[c.comboAll],CFILL[c.comboAll])+'×全部');
  if(c.allCombo) a.push('全色×'+wormCost(c.allCombo));
  const wb=hasWormBody(), hf=v=>wb?Math.max(1,Math.ceil(v/2)):v;
  if(c.hp) a.push('❤'+hf(c.hp)); if(c.hpPct) a.push('❤'+(wb?c.hpPct/2:c.hpPct)+'%'); if(c.gold) a.push(hf(c.gold)+'G'); return a.join(' '); }
function skCostText(m){ const c=m&&m.cost; if(!c) return ''; const a=[];
  if(c.combo) a.push(CNAME[c.combo[0]].replace('旗','')+'のスーパーコンボ'+wormCost(c.combo[1]));
  if(c.comboBest) a.push('一番多い色のスーパーコンボ'+wormCost(c.comboBest));
  if(c.comboAll) a.push(CNAME[c.comboAll].replace('旗','')+'のスーパーコンボ全部');
  if(c.allCombo) a.push('全色のスーパーコンボ'+wormCost(c.allCombo)+'ずつ');
  const wb=hasWormBody(), hf=v=>wb?Math.max(1,Math.ceil(v/2)):v;
  if(c.hp) a.push('体力'+hf(c.hp)); if(c.hpPct) a.push('体力'+(wb?c.hpPct/2:c.hpPct)+'%'); if(c.gold) a.push(hf(c.gold)+'G'); if(c.count) a.push('1戦に'+c.count+'回まで'); return a.join('＋'); }
function skCheck(m){   // 払えるか（払わずに調べる）。払えない時は理由を返す
  if(mimicFree&&mimicFree.kind===m.kind) return null;   // 見よう見まねで真似する時は、コストなし
  const c=m.cost||{}, hpN=skHpCost(c);
  if(hpN && playerHp-hpN<1) return `体力が足りません。（${hpN}払うと体力が残らない／いま${Math.round(playerHp)}）\n最大体力を増やすと使えます。`;
  if(c.gold && gold<skGoldCost(c)) return `お金が足りません。（${skGoldCost(c)}G必要／いま${gold}G）`;
  if(c.comboAll){ const v=CHARACTER.combo?(carryNext()[c.comboAll]||0):(carryMap[c.comboAll]||0); if(v<1) return `${CNAME[c.comboAll]}のスーパーコンボがありません。`; }
  if(c.allCombo){ const need=wormCost(c.allCombo), low=GAME_COLORS.filter(k=>(CHARACTER.combo?(carryNext()[k]||0):(carryMap[k]||0))<need); if(low.length) return `全色のスーパーコンボが${need}以上ないと使えません。\n（足りない色：${low.map(k=>CNAME[k].replace('旗','')).join('・')}）`; }
  { const cb=skCombo(c); if(cb){ const v=CHARACTER.combo?(carryNext()[cb[0]]||0):(carryMap[cb[0]]||0), need=wormCost(cb[1]); if(v<need) return c.comboBest?`スーパーコンボが${need}以上ないと使えません。\n（いまは最大でも${v}）`:`${CNAME[cb[0]]}のスーパーコンボが${need}以上ないと使えません。\n（いま${v}）`; } }
  return null; }
function skPay(m){ const bad=skCheck(m); if(bad){ gameAlert(bad); return false; }
  if(m.kind!=='mimic') lastAct={type:'skill',m};
  if(mimicFree&&mimicFree.kind===m.kind){ mimicFree=null; return true; }
  const c=m.cost||{}, hpN=skHpCost(c), cb=skCombo(c);
  if(cb && !scPay(cb[0],cb[1],()=>cb[1])) return false;
  if(c.comboAll && !scPay(c.comboAll,1,v=>v)) return false;
  if(c.allCombo){ for(const k of GAME_COLORS){ if(!scPay(k,c.allCombo,()=>c.allCombo)) return false; } }
  if(hpN) playerHp-=hpN; if(c.gold) gold-=skGoldCost(c); if(c.count) spec.mon++; return true; }
function skDone(msg){ if(msg) hint(msg,true); playSfx('combo'); render(); try{ layoutHand(false); }catch(e){} trimHand(); }
function trimHand(cb,reserve=0){   // 鉄則：手札が上限をこえたら、こえた分を選んで墓地へ捨てる（キャンセル不可）。reserve＝これから加えるカードの分の空きを先に作る
  const over=hand.length-(currentHandMax()-reserve), cand=hand.filter(c=>!isCurse(c)&&!isEnemyEq(c));
  if(over<=0||!cand.length){ if(cb) cb(); return; }
  const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">${reserve?'手札がいっぱいです（カードを加える前に捨てます）':`手札が上限（${currentHandMax()}枚）をこえました`}</div><div class="reward-sub">捨てるカードを選んでください（あと${over}枚）</div><div style="display:flex;flex-direction:column;gap:8px;margin-top:10px;max-height:60vh;overflow:auto">${cand.map((c,i)=>`<button class="btn" data-i="${i}">${cardLabelHtml(c)}</button>`).join('')}</div></div>`;
  document.body.appendChild(bg);
  bg.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{ bg.remove(); const c=cand[+b.dataset.i], ix=hand.indexOf(c); if(ix>=0) graveyard.push(hand.splice(ix,1)[0]); render(); try{ layoutHand(false); }catch(e){} trimHand(cb,reserve); });
}
function waitIdle(){ return new Promise(res=>{ const t=()=>{ if(!busy&&!pending) res(); else setTimeout(t,80); }; t(); }); }
function dyeClear(){ try{ [activeDeck,grandDeck,hand,graveyard,stomach,pendingRewardCards,...flags.map(f=>f.cards)].forEach(arr=>{ if(arr) arr.forEach(c=>{ if(c&&c.dyeOrig){ Object.assign(c,c.dyeOrig); delete c.dyeOrig; } }); }); }catch(e){} }
const SKFN={};
function skUse(m){
  if(gameEnded||busy||pending) return; const f=SKFN[m.kind]; if(!f) return;
  mimicFree=null; const bad=skCheck(m); if(bad) return gameAlert(bad);
  f(m);
}
SKFN.plunder=m=>{   // 強奪：ターンを5つ使って、パネルのマスを1つランダムでクリアする
  if(condOff()||introNoAcc()||!ensurePanel()) return hint('いまはアクセサリーの獲得条件がありません。',true);
  const left=panel.cells.filter(c=>!c.ok); if(!left.length) return hint('クリアできるマスが残っていません。',true);
  if(!skPay(m)) return;
  const c=left[Math.floor(Math.random()*left.length)], g=condDef(c.key); c.ok=true; accCond.picks++; accCond.ok.push(g?g.text:'？');
  goalToastQ.push(`🏴‍☠️ 強奪！ マス「${g?g.text:'？'}」をクリア！\n戦闘後にアクセサリーを1つ選べます`);
  if(!panel.clear&&panel.cells.every(x=>x.ok)){ panel.clear=true; accCond.special=(accCond.special||0)+1; goalToastQ.push(`🏆 パネル${panel.no}枚目を全部クリア！\n戦闘後に特別なアクセサリーを選べます`); }
  runGoalToast(); try{ renderCondBar(); }catch(e){}
  for(let k=0;k<5&&!gameEnded&&playerHp>0;k++){ try{ advanceTurn(null); }catch(e){ break; } }   // ターンを5つ進める（敵の動きも5ターン分進む）
  skDone();
};
SKFN.tmap=m=>{
  const ts=Object.keys(enemySched).map(Number).filter(t=>t>enemyTurn&&enemySched[t]==='autonum').sort((a,b)=>a-b);
  if(!ts.length) return hint('この先に、敵の数字カードの予定がありません。',true);
  const hv=hand.map((c,i)=>({c,i})).filter(x=>x.c.kind==='troop'); if(!hv.length) return hint('手札に数字カードがありません。',true);
  const plans=ts.map((t,j)=>({t,pl:planAt('autonum',j)})).filter(x=>x.pl&&x.pl.col);
  if(!plans.length) return hint('この先に、敵の数字カードの予定がありません。',true);
  pickDialog('🗺 宝の地図：敵のどのカードを交換する？', plans.map(x=>({html:`あと${x.t-enemyTurn}ターン：<span style="color:${CFILL[x.pl.col]}">■</span> ${CNAME[x.pl.col].replace('旗','')}${x.pl.v}`})), a=>{
    pickDialog('🗺 宝の地図：手札のどのカードと交換する？', hv.map(x=>({html:`<span style="color:${CFILL[x.c.color]}">■</span> ${cardDisplayName(x.c)}`})), b=>{
      const pl=plans[a].pl, hc=hv[b].c, hi=hand.indexOf(hc); if(hi<0||!pl.col) return;
      if(!skPay(m)) return; const oc=pl.col, ov=pl.v;
      pl.col=hc.color; pl.v=hc.value; hand[hi]={kind:'troop',color:oc,value:ov,uid:uid(),temp:true};
      skDone(`🗺 宝の地図！ 敵が置く予定のカードが${CNAME[pl.col].replace('旗','')}${pl.v}に変わった。手札に${CNAME[oc].replace('旗','')}${ov}が来た。`); }); });
};
SKFN.airraid=m=>{
  if(!hand.some(c=>c.kind==='troop')) return hint('手札に数字カードがありません。',true);
  showConfirm('🛩 空襲：手札の数字カードを全部、一気に置きます。\n使い切るまで止まりません（新しく引いた数字カードも置きます）。\n役が揃ってwaveが終わったら止まります。使いますか？',async()=>{
    if(busy||pending||!skPay(m)) return; render();
    const w0=totalWaves, bl0=bulletLeft; let n=0;
    while(!gameEnded && totalWaves===w0){
      await waitIdle(); if(gameEnded||totalWaves!==w0) break;
      const hi=hand.findIndex(c=>c.kind==='troop'); if(hi<0) break;
      const card=hand[hi], tg=targetsFor(card); if(!tg.length) break;
      let best=tg[0], bs=-1;
      tg.forEach(fi=>{ const f=flags[fi], cs=f.cards.filter(c=>c&&c.kind==='troop'); let sc=cs.length;
        cs.forEach(c=>{ if(c.color===card.color) sc+=2; if(c.value===card.value) sc+=2; if(Math.abs(c.value-card.value)===1) sc+=1; });
        if(cs.length===2){ try{ const ev=evaluate({cards:f.cards.concat(card)}); if(ev&&ev.mult>1) sc+=20+ev.mult; else sc-=3; }catch(e){} }
        if(sc>bs){ bs=sc; best=fi; } });
      busy=false; picked=null; bulletLeft=Math.max(bulletLeft,1); if(!playOnFlag(hi,best,null,true)) break; n++;   // ターンを消費しない
      await new Promise(r=>setTimeout(r,250));
    }
    bulletLeft=Math.min(bulletLeft,bl0); await waitIdle(); hint(`🛩 空襲！ ${n}枚を一気に置いた。（ターンは消費しない）`,true); render(); try{ layoutHand(false); }catch(e){} });
};
SKFN.rush=m=>{ if(atkFx.rush) return hint('すでに突進の準備ができています。',true); if(!skPay(m)) return; atkFx.rush=true; skDone('🐂 突進！ 次の一斉攻撃は、敵と自分の攻撃力が5倍になる。'); };
SKFN.hire=m=>{
  // 手札がいっぱいでも使える（上限をこえた分は、あとで選んで捨てる）
  const ts=TACTICS_ON.filter(t=>t.type!=='alexander'&&t.type!=='darius');
  pickDialog('💼 雇われ仕事：軍師カードを1枚選ぶ', ts.map(t=>({html:`<b>${t.name}</b> <small>${t.desc}</small>`})), i=>{
    if(!skPay(m)) return; const t=ts[i]; hand.push({kind:'tactics',...t,uid:uid(),temp:true});
    skDone(`💼 雇われ仕事！ 軍師カード「${t.name}」を手札に加えた。（この戦いの間だけ）`); });
};
SKFN.oath=m=>{
  if(atkFx.oath) return hint('すでに誓いを立てています。',true);
  if(!skPay(m)) return;
  const had=flags.reduce((n,f)=>n+f.cards.length,0);
  flags.forEach(f=>{ graveyard.push(...f.cards.filter(c=>c&&!c.temp&&!isEnemyCard(c)&&!isEnemyEq(c))); });   // 旗のカードは墓地へ（敵のカード・効果は消える）
  if(CHARACTER.combo) carryMap=carryNext(); scSpent={}; hostCarry=hostNext();   // 盤面で揃っていたスーパーコンボも、持ち越しに移してから更地にする（倍率は失わない）
  try{ renCarryTake(); }catch(e){}
  flags=freshFlags(); haunt={}; score=monIs('元の身体')?SKP.growAtk*growN:0; displayedScore=score; frozenMults={}; frozenHost={}; justClosed=[]; try{ clearPf(); }catch(e){}
  atkFx.oath=true; skDone(`🌑 闇の誓い！ 旗をすべて更地にした（${had}枚）。次の一斉攻撃の攻撃力が${SKP.oath}倍になる。`);
};
SKFN.lead=m=>{
  const cl=flags.filter(f=>f.closed&&f.result&&f.result.base!=null); if(cl.length<2) return hint('閉じた旗が2つ以上ないと使えません。',true);
  const mx=cl.reduce((a,f)=>flagShown(a)>=flagShown(f)?a:f), mn=cl.reduce((a,f)=>flagShown(a)<=flagShown(f)?a:f);   // 強い・弱いは、旗に出ている攻撃力（スーパーコンボこみ）で比べる
  if(flagShown(mx)<=flagShown(mn)) return hint('すでに旗の攻撃力が同じです。',true);
  if(!skPay(m)) return; const before=flagShown(mn), nb=Math.round(flagShown(mx)/flagMul(mn)), db=nb-mn.result.base; mn.result.base=nb; score+=db; const d=flagShown(mn)-before;
  skDone(`🧭 導く！ いちばん弱い旗の攻撃力が、いちばん強い旗と同じになった。（+${fmtCompact(d)}）`);
};
SKFN.dye=m=>{
  const T=hand.filter(c=>c.kind==='troop'&&(c.color!=='blue'||c.mixed)); if(!T.length) return hint('青に変えられる数字カードがありません。',true);
  if(!skPay(m)) return;
  T.forEach(c=>{ if(!c.dyeOrig) c.dyeOrig={color:c.color,altColor:c.altColor,mixed:c.mixed}; c.color='blue'; c.altColor=undefined; c.mixed=false; });
  skDone(`🪄 色替えの魔法！ 手札の数字カード${T.length}枚が青になった。（この戦いの間）`);
};
SKFN.flame=m=>{ if(fireOn) return hint('すでにシートが炎に包まれています。',true); if(!skPay(m)) return; fireOn=true; try{ document.body.classList.add('fire-on'); }catch(e){} skDone(`🔥 火炎放射！ シートが炎に包まれた。このwaveの間、赤の旗の攻撃力が${SKP.fireMul}倍になる。`); };

function tacSkill(kind,type,chk){   // 軍師カード（呪い）のカード効果を、カードなしで発動する
  SKFN[kind]=m=>{
    const bad=chk&&chk(); if(bad) return hint(bad,true);
    if(!skPay(m)) return;
    const base=type==='wipe'?makeCurse('wipe'):{kind:'tactics',...TACTICS.find(x=>x.type===type)};
    const c=Object.assign({},base,{uid:uid(),temp:true}); hand.push(c);
    skDone(`${m.icon} ${m.name}！ 「${c.name}」のカード効果を発動。`); useTacticByIdx(hand.length-1,c);
  };
}
const hasTroopInHand=()=>hand.some(c=>c.kind==='troop');
tacSkill('tac_revolution','revolution',()=>hasTroopInHand()?null:'手札に数字カードがありません。');
tacSkill('tac_inspire','inspire',()=>hasTroopInHand()?null:'手札に数字カードがありません。');
tacSkill('tac_duplicate','duplicate',()=>hand.length?null:'複製できる手札のカードがありません。');
tacSkill('tac_holy','holy',()=>holyAny()?null:'今かかっている状態異常がありません。');
tacSkill('tac_conscript','conscript',()=>bossHp>0?null:'敵がいません。');
tacSkill('tac_wipe','wipe',()=>flags.some(f=>f.cards.length>0||isLocked(f))?null:'カードのある旗がありません。');
SKFN.explore=m=>{
  const keep=hand.filter(c=>isCurse(c)||isEnemyEq(c)), need=currentHandMax()-keep.length;
  if(need<=0) return hint('手札がいっぱいで探索できません。',true);
  if(!activeDeck.length&&hand.length===keep.length) return hint('探せるカードがありません。',true);
  if(!skPay(m)) return;
  const back=hand.filter(c=>!keep.includes(c)); hand=keep.slice(); activeDeck.push(...back); shuffle(activeDeck);
  const pool=activeDeck.filter(c=>!isCurse(c)&&!isEnemyEq(c)).sort((a,b)=>(a.kind==='troop'?0:1)-(b.kind==='troop'?0:1)||GAME_COLORS.indexOf(a.color)-GAME_COLORS.indexOf(b.color)||(b.value||0)-(a.value||0));
  busy=true; try{ render(); layoutHand(true); }catch(e){}
  const sel=new Set(), bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10000';
  bg.innerHTML=`<div class="reward-box"><div class="reward-title">🔎 探索</div><div class="reward-sub" id="exSub"></div><div style="height:8px;background:rgba(255,255,255,.15);border-radius:4px;margin:8px 0"><div id="exBar" style="height:100%;width:100%;background:var(--gold);border-radius:4px"></div></div><div id="exCount" style="font-size:44px;font-weight:900;text-align:center;display:none"></div><div id="exGrid" style="display:none;flex-wrap:wrap;gap:4px;max-height:50vh;overflow:auto"></div><button class="btn" id="exOk" style="display:none;margin-top:8px;width:100%">決定</button></div>`;
  document.body.appendChild(bg);
  const $=id=>bg.querySelector('#'+id); let done=false, timer=null;
  const finish=()=>{
    if(done) return; done=true; clearInterval(timer); bg.remove();
    const chosen=pool.filter(c=>sel.has(c.uid)); chosen.forEach(c=>{ const i=activeDeck.indexOf(c); if(i>=0) activeDeck.splice(i,1); hand.push(c); });
    let rnd=0; while(hand.length<currentHandMax()){ const i=activeDeck.findIndex(c=>!isCurse(c)&&!isEnemyEq(c)); if(i<0) break; hand.push(activeDeck.splice(i,1)[0]); rnd++; }
    busy=false; try{ render(); layoutHand(false); }catch(e){}
    skDone(`🔎 探索！ ${chosen.length}枚を選び、${rnd}枚がランダムで手札に加わった。`);
  };
  const grid=$('exGrid'); pool.forEach(c=>{ const b=document.createElement('button'); b.className='btn'; b.style.cssText='padding:3px 6px;font-size:12px;min-width:0'; b.innerHTML=cardLabelHtml(c);
    b.onclick=()=>{ if(sel.has(c.uid)){ sel.delete(c.uid); b.style.outline=''; } else if(sel.size<need){ sel.add(c.uid); b.style.outline='2px solid var(--gold)'; } $('exSub').textContent=`好きなカードを${need}枚まで選ぶ（${sel.size}/${need}）`; if(sel.size>=need) finish(); }; grid.appendChild(b); });
  let cd=SKP.exploreCount; $('exSub').textContent='デッキをシャッフルした…まもなく選択開始'; $('exCount').style.display='block'; $('exCount').textContent=cd;
  const tick=setInterval(()=>{ cd--; if(done){ clearInterval(tick); return; }
    if(cd>0){ $('exCount').textContent=cd; return; }
    clearInterval(tick); $('exCount').style.display='none'; grid.style.display='flex'; $('exOk').style.display='block'; $('exOk').onclick=finish; $('exSub').textContent=`好きなカードを${need}枚まで選ぶ（0/${need}）`;
    const t0=performance.now(), T=SKP.exploreSec*1000; timer=setInterval(()=>{ const r=1-(performance.now()-t0)/T; $('exBar').style.width=Math.max(0,r*100)+'%'; if(r<=0) finish(); },80);
  },1000);
};
SKFN.eye=m=>{
  if(!activeDeck.length) return hint('山札がありません。',true);
  const top=activeDeck.slice(-5).reverse();   // 先頭＝いちばん上
  pickDialog('🦅 上空からの目：山札の上'+top.length+'枚から1枚引く', top.map(c=>({html:cardLabelHtml(c)})), i=>{
    const c=top[i], ix=activeDeck.indexOf(c); if(ix<0) return;
    if(!skPay(m)) return; activeDeck.splice(ix,1); hand.push(c); skDone(`🦅 上空からの目！ ${cardDisplayName(c)}を引いた。`); });
};

SKFN.wisdom=m=>{
  const isE=c=>c&&(c.autoPlaced||isEnemyEq(c)||(c.kind==='monster'&&(c.enemyCard||c.sub==='cfield'||c.sub==='pfield')));
  const hc=hand.filter(isEnemyCard).length; let n=hc; flags.forEach(f=>{ n+=f.cards.filter(isE).length+(f.bomb?1:0)+(f.lockedUntil>turnCounter?1:0)+(f.blindUntil?1:0)+(f.eater?1:0)+(f.arrow?1:0); }); n+=Object.keys(haunt).length;
  if(!n) return hint('消せる異常がありません。',true);
  if(!skPay(m)) return;
  const before=hand.length; hand=hand.filter(c=>!isEnemyCard(c)); const gone=before-hand.length; autoRefill(gone);
  Object.keys(haunt).forEach(k=>delete haunt[k]);
  flags.forEach(f=>{ if(!f.closed) f.cards=f.cards.filter(c=>!isE(c)); f.bomb=0; f.lockedUntil=0; f.blindUntil=0; f.eater=0; f.arrow=null; });
  skDone(`📜 古の知恵！ 手札と旗の異常を${n}個消した。`);
};
SKFN.ice=m=>{
  const cl=flags.map((f,i)=>({f,i})).filter(x=>x.f.closed&&x.f.result&&!x.f.frz);
  if(!cl.length) return hint('凍らせられる閉じた旗がありません。',true);
  pickDialog('🧊 氷漬け：どの旗を凍らせる？', cl.map(x=>({label:`旗${x.i+1}：${x.f.result.name||'役なし'}（攻撃力${fmtCompact(flagShown(x.f))}）`})), a=>{
    const x=cl[a]; if(!x.f.closed||!skPay(m)) return; x.f.frz=2; skDone(`🧊 氷漬け！ 旗${x.i+1}が凍った。次のwaveもこの旗が残る。`); });
};
SKFN.bolt=m=>{
  const cl=flags.map((f,i)=>({f,i})).filter(x=>x.f.closed&&x.f.result&&x.f.result.base>0);
  if(!cl.length) return hint('切り離せる閉じた旗がありません。',true);
  pickDialog('⚡ いなずま：どの旗を切り離して撃つ？', cl.map(x=>({label:`旗${x.i+1}：${x.f.result.name||'役なし'}（攻撃力${fmtCompact(flagShown(x.f))}）`})), a=>{
    const x=cl[a], f=x.f; if(!f.closed||!bossHp||!skPay(m)) return; const D=Math.round(flagShown(f));   // 旗に出ている攻撃力（スーパーコンボこみ）で撃つ
    score-=f.result.base; graveyard.push(...f.cards.filter(c=>c&&!c.temp&&!isEnemyEq(c)&&c.kind!=='monster'||c&&c.kind==='monster'&&!c.enemyCard)); 
    flags[x.i]=freshFlags()[x.i]; render();
    strikeBoss(Math.min(D,bossHp),`⚡ いなずま！ 旗${x.i+1}を切り離して、敵に${fmtCompact(D)}ダメージ。`,'bolt',D); });
};
SKFN.twohead=m=>{ if(bulletLeft>0) return hint('すでに次の行動はターンを使いません。',true); if(!skPay(m)) return; bulletLeft+=2; skDone('🐲 3つの頭！ 次の2回の行動はターンを使わない。（1ターンに3回動ける）'); };
SKFN.nitou=m=>{ if(!skPay(m)) return; bulletLeft+=1; enemyFreeze+=1; skDone('🥷 2回攻撃！ 次の行動はターンを使わない（1ターンに2回動ける）。敵の予測に⏱が1つ入った。'); };   // バレットタイムと同じ仕組みで、1回分だけ時間を止める
SKFN.mountain=m=>{ if(mountOn) return hint('すでに山のように構えています。',true); if(!skPay(m)) return; mountOn=true; skDone('⛰ 山のように！ このwaveの間、敵の妨害でスーパーコンボが減らない。'); };
function forecastPlans(){   // 予測レーンに出ている、旗を狙う妨害の予定（autoForecastと同じ数え方）
  const out=[]; try{
    const pend0=atkPend(), baseT=pend0?prevSnap.t:enemyTurn, nClk=Math.min(8,Math.max(0,enemyFreeze));
    for(let k=1;k<=8-nClk;k++){
      const t=baseT+enemyOffs(k,pend0,baseT);
      const stepped=!hasAcc('glass')||(k===1?(pend0||t>enemyTurn):enemyOffs(k,pend0,baseT)>enemyOffs(k-1,pend0,baseT));
      const et=enemySched[t]; if(!stepped||!FLAG_EVS.includes(et)) continue;
      out.push({k:k+nClk,type:et,pl:planAt(et,evOrd(t,et,baseT))});
    }
  }catch(e){} return out;
}
SKFN.ahead=m=>{
  const plans=forecastPlans(); if(!plans.length) return hint('予測に、旗を狙う妨害がありません。',true);
  const opts=flags.map((f,i)=>({i,n:plans.filter(x=>evCands(x.type).some(c=>c.i===i)).length})).filter(o=>o.n>0);
  if(!opts.length) return hint('妨害が狙える旗がありません。',true);
  pickDialog(`🧭 先回り：予測にある旗への妨害（${plans.length}つ）を、1つの旗にまとめる`, opts.map(o=>({label:`旗${o.i+1}（${o.n}つ集まる）`})), a=>{
    if(!skPay(m)) return; const fi=opts[a].i; let n=0; plans.forEach(x=>{ if(evCands(x.type).some(c=>c.i===fi)){ x.pl.flag=fi; n++; } });
    skDone(`🧭 先回り！ 予測の妨害${n}つを、旗${fi+1}に集めた。`); });
};
SKFN.order=m=>{
  const T=hand.filter(c=>c.kind==='troop'); if(!T.length) return hint('手札に数字カードがありません。',true);
  const v=Math.max(...T.map(c=>c.value));   // 手札で一番大きい数字にそろえる
  if(T.every(c=>c.value===v)) return hint('手札の数字はすでにそろっています。',true);
  if(!skPay(m)) return; T.forEach(c=>{ if(c.origValue===undefined) c.origValue=c.value; c.value=v; });
  skDone(`📣 号令！ 手札の数字カードがすべて${v}になった。`);
};
SKFN.sacrifice=m=>{
  pickDialog(`🩸 生贄：どの色のスーパーコンボを+${SKP.sacrifice}する？`, GAME_COLORS.map(c=>({html:`<span style="color:${CFILL[c]};font-weight:900">■</span> ${CNAME[c].replace('旗','')}`})), k=>{
    const col=GAME_COLORS[k]; if(!skPay(m)) return; carryMap[col]=(carryMap[col]||0)+SKP.sacrifice; skDone(`🩸 生贄！ ${CNAME[col].replace('旗','')}のスーパーコンボが${SKP.sacrifice}増えた。`); });
};
/* ----- 100体目までの10体の特殊技 ----- */
const NEWMON_FX={   // [使えない理由（なければ null）, 効果（メッセージを返す）]
  slimy:[()=>atkFx.slime?'すでにぬめりの準備ができています。':null, ()=>{ atkFx.slime=true; return '🐌 ぬめり！ 次の一斉攻撃で、敵の攻撃力が半分になる。'; }],
  boneshield:[()=>boneUsedAt===null||waveSerial>=boneUsedAt+2?null:(waveSerial===boneUsedAt?'骨の盾は、このwaveではもう使いました。':'骨の盾は、続けて2つのwaveでは使えません。（次のwaveで使えます）'), ()=>{ wallOn=(+wallOn||0)+1; boneUsedAt=waveSerial; return `🦴 骨の盾！ 次に受ける敵の攻撃を無効にする。（次のwaveは使えません）`; }],   // 何度でも使えるが、続けて2つのwaveでは使えない   // 何度でも重ねて使える（重ねた回数ぶん、敵の攻撃を無効）
  phase:[()=>nextDisTurn()==null?'この先に妨害の予定がありません。':null, ()=>{ const jt=nextDisTurn(), jty=enemySched[jt]; delete enemySched[jt]; if(FLAG_EVS.includes(jty)) takeAutoPlan(jty); try{ playerShieldPop('pop'); }catch(e){} return `👻 すり抜け！ 次の妨害（${(EVENT_INFO[jty]||{}).label||jty}）が消えた。`; }],
  stonebody:[()=>atkFx.golem?'すでに石の体になっています。':null, ()=>{ atkFx.golem=true; guardOn=true; guardQ=true; try{ syncGuardFx(); }catch(e){} return '🗿 石の体！ このwaveは受けるダメージが4分の1になる。'; }],
  cauldron:[()=>{ graveyard=graveyard.filter(c=>!isEnemyCard(c)); return !graveyard.some(c=>!c.temp)?'墓地にカードがありません。':null; }, ()=>{ const got=[]; for(let i=0;i<2;i++){ const ix=graveyard.map((c,j)=>c.temp?-1:j).filter(j=>j>=0); if(!ix.length) break; const c=graveyard.splice(ix[Math.floor(Math.random()*ix.length)],1)[0]; hand.push(c); got.push(c.kind==='troop'?`${CNAME[c.color]||''}${c.value}`:(c.name||'カード')); } return `🧙 呪いの鍋！ 墓地から${got.join('・')}が手札に戻った。`; }],
  stampede:[()=>flags.some(f=>f.closed&&f.result&&f.result.base>0)?null:'攻撃力のある閉じた旗がありません。', ()=>{ const cl=flags.filter(f=>f.closed&&f.result&&f.result.base>0); const mx=cl.reduce((a,f)=>flagShown(a)>=flagShown(f)?a:f); const d=flagShown(mx); score+=mx.result.base; mx.result.base*=2; return `🐃 猛進！ 一番強い旗の攻撃力が2倍になった。（+${fmtCompact(d)}）`; }],
  dive:[()=>atkFx.dive?'すでに急降下の準備ができています。':null, ()=>{ atkFx.dive=true; return '🦅 急降下！ 次の一斉攻撃の攻撃力が3倍になる。'; }],
};
Object.keys(NEWMON_FX).forEach(k=>{ SKFN[k]=m=>{ const bad=NEWMON_FX[k][0](); if(bad) return hint(bad,true); if(!skPay(m)) return; skDone(NEWMON_FX[k][1]()); }; });
SKFN.chimera=m=>{   // キメラ：今使えるものからランダムに1つ
  const ok=['slimy','boneshield','phase','cauldron','stampede','dive'].filter(k=>!NEWMON_FX[k][0]()); if(!ok.length) return hint('今発動できる顔がありません。',true);
  if(!skPay(m)) return; const k=ok[Math.floor(Math.random()*ok.length)]; skDone('🦁 3つの顔！ '+NEWMON_FX[k][1]());
};
SKFN.bunshin=m=>{
  if(!skPay(m)) return;
  picked=null;   // 手札がいっぱいなら、先に捨てるカードを自分で選ぶ。そのあとで複製のカードを手札に加える
  trimHand(()=>{ hand.push({kind:'tactics',...TACTICS.find(t=>t.type==='duplicate'),uid:uid(),temp:true}); skDone('🥷 分身！ 複製のカードが手札に来た。（この戦いの間だけ）'); },1);
};
SKFN.tentacle=m=>{   // 8本の足：旗の数字カードと手札の数字カードを交換（完成した旗でも可）
  const fl=[]; flags.forEach((f,fi)=>f.cards.forEach(c=>{ if(c&&c.kind==='troop'&&!c.enemyCard&&!c.autoPlaced) fl.push({fi,c}); }));
  const hs=hand.map((c,i)=>({c,i})).filter(x=>x.c&&x.c.kind==='troop');
  if(!fl.length) return hint('旗に、入れ替えられる数字カードがありません。',true); if(!hs.length) return hint('手札に数字カードがありません。',true);
  pickDialog('🐙 8本の足：旗のどのカードを入れ替える？', fl.map(x=>({label:`旗${x.fi+1}${flags[x.fi].closed?'（完成）':''}：${cardDisplayName(x.c)}`})), a=>{
    const x=fl[a];
    pickDialog('🐙 手札のどのカードと入れ替える？', hs.map(h=>({label:cardDisplayName(h.c)})), b=>{
      const f=flags[x.fi], ci=f?f.cards.findIndex(c=>c&&c.uid===x.c.uid):-1, hi=hand.findIndex(c=>c&&c.uid===hs[b].c.uid);
      if(ci<0||hi<0) return hint('盤面が変わったので、もう一度やり直してください。',true);
      if(!skPay(m)) return;
      const fc=f.cards[ci], hc=hand[hi]; if(fc.origValue!==undefined){ fc.value=fc.origValue; delete fc.origValue; } delete fc.autoFresh;
      f.cards[ci]=hc; hand[hi]=fc; try{ refreshClosedFlags(true); }catch(e){}
      skDone(`🐙 8本の足！ 旗${x.fi+1}の${cardDisplayName(fc)}と、手札の${cardDisplayName(hc)}を入れ替えた。`); try{ endCheck(); }catch(e){} });
  });
};
SKFN.cheer=m=>{ if(cheerOn) return hint('すでに応援しています。',true); if(!skPay(m)) return; cheerOn=true; skDone('📣 応援！ このwaveの間、出した数字カードは必ず+1される。'); };
SKFN.wall=m=>{ if(guardOn) return hint('すでに鉄壁で守っています。',true); if(!skPay(m)) return; guardOn=true; syncGuardFx(); skDone('🧱 鉄壁！ このwaveの間、受けるダメージが半分になる。'); };
SKFN.mimic=m=>{
  const la=lastAct; if(!la) return hint('真似できる直前の行動がありません。',true);
  if(la.type==='skill' && !SKFN[la.m.kind]) return hint('その特殊技は真似できません。',true);
  if(!skPay(m)) return;
  if(la.type==='skill'){ const k=la.m.kind; mimicFree={kind:k}; skDone(`🎭 見よう見まね！ 「${la.m.name}」をもう1回。`); SKFN[k](la.m); return; }
  if(la.type==='tactic'){ const c={kind:'tactics',...TACTICS.find(t=>t.type===la.t),uid:uid(),temp:true}; hand.push(c); skDone(`🎭 見よう見まね！ 軍師カード「${c.name}」をもう1回。`); useTacticByIdx(hand.length-1,c); return; }
  const c={...la.card,uid:uid(),temp:true}; delete c.autoPlaced; delete c.autoFresh; if(c.origValue!==undefined){ c.value=c.origValue; delete c.origValue; }
  const ts=targetsFor(c); if(!ts.length){ hint('写しを置ける旗がありません。（コストは払い済み）',true); return; }
  pickDialog(`🎭 見よう見まね：${cardDisplayName(c)}の写しを置く旗を選ぶ`, ts.map(i=>({label:`旗${i+1}`})), k=>{
    hand.push(c); skDone(`🎭 見よう見まね！ ${cardDisplayName(c)}の写しを旗${ts[k]+1}に置く。`); playOnFlag(hand.length-1,ts[k],null,true); });
};

SKFN.dice=m=>{
  if(!skPay(m)) return; const r=1+Math.floor(Math.random()*6); let msg='';
  if(r===1) msg='しかし、何も起きなかった。';
  else if(r===2){ gold+=SKP.diceHeal; msg=`${SKP.diceHeal}Gを拾った！`; }
  else if(r===3){ playerHp=playerHpMax; msg='体力が全回復した！'; }
  else if(r===4){ const T=hand.filter(c=>c.kind==='troop'); if(T.length){ const c=T[Math.floor(Math.random()*T.length)]; if(c.origValue===undefined) c.origValue=c.value; c.value=10; msg=`手札の${cardDisplayName(c)}が10になった！`; } else msg='数字カードがなかった。'; }
  else if(r===5){ const jt=nextDisTurn(); if(jt!=null){ const jty=enemySched[jt]; delete enemySched[jt]; if(FLAG_EVS.includes(jty)) takeAutoPlan(jty); msg=`次の妨害（${(EVENT_INFO[jty]||{}).label||jty}）が消えた！`; } else msg='消せる妨害の予定がなかった。'; }
  else { const D=Math.floor(WAVES[stageIndex].threshold*SKP.diceHp); skDone(); strikeBoss(Math.min(D,bossHp),`🎲 たまたま！ 出目6：敵の体力が最大の1割（${fmtCompact(D)}）減った！`,'dice',D); return; }
  skDone(`🎲 たまたま！ 出目${r}：${msg}`);
};
SKFN.anti=m=>{
  const on=disGuardOn()||dis.halfNext||(dis.halfColor&&enemyTurn<dis.halfUntil)||disDarkOn()||nullOn()||poisonOn();
  if(!on) return hint('打ち消せる敵の効果がかかっていません。',true);
  if(!skPay(m)) return;
  dis.guardN=0; dis.guardUntil=0; dis.halfNext=false; dis.halfColor=null; dis.halfUntil=0; dis.darkUntil=0; dis.nullUntil=0; dis.poisonUntil=0; syncGuardFx();
  skDone('🚫 アンチ！ 敵がかけている効果を全部打ち消した。');
};
SKFN.inherit=m=>{
  const mp=CHARACTER.combo?carryNext():carryMap, from=GAME_COLORS.filter(c=>(mp[c]||0)>0);
  if(!from.length) return hint('スーパーコンボがありません。',true);
  const nm=c=>CNAME[c].replace('旗','');
  pickDialog('🔱 継承：どの色のコンボを移す？', from.map(c=>({html:`<span style="color:${CFILL[c]};font-weight:900">■</span> ${nm(c)}（${mp[c]}）`})), a=>{
    const f=from[a], to=GAME_COLORS.filter(c=>c!==f);
    pickDialog('🔱 継承：どの色へ移す？', to.map(c=>({html:`<span style="color:${CFILL[c]};font-weight:900">■</span> ${nm(c)}`})), b=>{
      const t=to[b], n=(CHARACTER.combo?carryNext():carryMap)[f]||0; if(n<=0||!skPay(m)) return;
      if(CHARACTER.combo){ const have=carryMap[f]||0, rest=n-have; delete carryMap[f]; if(rest>0) scSpent[f]=(scSpent[f]||0)+rest; } else delete carryMap[f];
      carryMap[t]=(carryMap[t]||0)+n; skDone(`🔱 継承！ ${nm(f)}のスーパーコンボ${n}を、${nm(t)}へ移した。`); }); });
};
SKFN.limitbreak=m=>{
  const ks=['beg','punch','guard','cure','bullet','back','mon','mon2','mon3'].filter(k=>specEnabled(k)&&!specNoLimit(k)&&specMax(k)<99&&(spec[k]||0)>0&&(spec[k]||0)>=specMax(k));
  const list=ks.filter(k=>k!=='mon').concat(slotStash&&slotStash.n>0?['stash']:[]);   // 合体の2つ目の技を使っている間は、1つ目の技の回数が退避されている（この技自身は回復しない）
  if(!list.length) return hint('使い切った特殊技がありません。',true);
  if(!skPay(m)) return; list.forEach(k=>{ if(k==='stash') slotStash.n=Math.max(0,slotStash.n-1); else spec[k]=Math.max(0,(spec[k]||0)-1); });
  skDone(`💥 限界突破！ 使い切った特殊技${list.length}個が1回ずつ回復した。`);
};
SKFN.shadow=m=>{
  const cl=flags.map((f,i)=>({f,i})).filter(x=>x.f.closed&&x.f.result), em=flags.filter(f=>!f.closed&&f.cards.length===0&&!isLocked(f));
  if(!cl.length) return hint('写せる閉じた旗がありません。',true); if(!em.length) return hint('空の旗がありません。',true);
  pickDialog('🪞 影うつし：どの旗を写す？', cl.map(x=>({label:`旗${x.i+1}：${x.f.result.name||'役なし'}（攻撃力${fmtCompact(flagShown(x.f))}）`})), a=>{
    const src=cl[a].f, dst=flags.find(f=>!f.closed&&f.cards.length===0&&!isLocked(f)); if(!src.closed||!dst||!skPay(m)) return;
    dst.cards=src.cards.map(c=>({...c,uid:uid(),temp:true})); dst.closed=true; dst.closeSeq=++closeSeqCounter; dst.result={...src.result}; dst.baseCombo=src.baseCombo; dst.symbolColor=src.symbolColor; dst.comboMult=src.comboMult; dst.sheetSum=src.sheetSum; dst.eqBonus=src.eqBonus; dst.trick=src.trick; dst.rawBase=src.rawBase; dst.sig=flagSig(dst);
    addScore(dst.result.base||0); skDone(`🪞 影うつし！ 旗${cl[a].i+1}の写しを、空の旗に置いて閉じた。`); try{ endCheck(); }catch(e){} render(); });
};
SKFN.charge=m=>{   // ためる：ターンを5つ使って、次の攻撃を2倍にする
  if(!skPay(m)) return;
  for(let k=0;k<5&&!gameEnded&&playerHp>0;k++){ try{ advanceTurn(null); }catch(e){ break; } }
  if(!gameEnded){ monkQ.push(2); skDone('🧘 ためる！ ターンを5つ使って、次の攻撃の攻撃力が2倍になる。'); }
};
SKFN.feint=m=>{   // 猫だまし：この先の妨害を2ターン遅らせる
  const ks=Object.keys(enemySched).map(Number).filter(t=>t>enemyTurn&&isDisEv(enemySched[t])).sort((a,b)=>b-a);
  if(!ks.length) return hint('この先に妨害の予定がありません。',true); if(!skPay(m)) return;
  ks.forEach(t=>{ const ty=enemySched[t]; delete enemySched[t]; let n=t+2; while(enemySched[n]) n++; enemySched[n]=ty; });
  skDone('🐱 猫だまし！ この先の妨害が2ターン遅れた。');
};
SKFN.finish=m=>{ if(!skPay(m)) return; giveHandCard({kind:'tactics',...TACTICS.find(t=>t.type==='darius'),uid:uid(),temp:true}); skDone('🏁 フィニッシュ！ 赤のインフィニティカードが手札に来た。'); };
SKFN.cauldron=m=>{ if(!skPay(m)) return; giveHandCard({kind:'tactics',...TACTICS.find(t=>t.type==='redye'),uid:uid(),temp:true}); skDone('🧙 呪いの鍋！ 染め直しのカードが手札に来た。'); };
SKFN.usurp=m=>{ const e=currentEnemyAtk(), d=Math.floor(e*SKP.usurpRate); if(d<=0) return hint('奪える攻撃力がありません。',true); if(!skPay(m)) return; addScore(d); usurpMul*=(1-SKP.usurpRate); skDone(`👿 乗っ取り！ 敵の攻撃力の1割（${fmtCompact(d)}）を吸い取って、自分の攻撃力に足した。`); };
SKFN.bloodwrite=m=>{
  const T=hand.filter(c=>c.kind==='troop'); if(!T.length) return hint('手札に数字カードがありません。',true);
  pickDialog('✒ 血文字：どのカードを書き換える？', T.map(c=>({html:cardLabelHtml(c)})), a=>{
    const c=T[a]; pickDialog('✒ 血文字：どの色にする？', GAME_COLORS.map(k=>({html:`<span style="color:${CFILL[k]};font-weight:900">■</span> ${CNAME[k].replace('旗','')}`})), b=>{
      const col=GAME_COLORS[b]; pickDialog('✒ 血文字：どの数字にする？', [1,2,3,4,5,6,7,8,9,10].map(v=>({label:String(v)})), d=>{
        const v=d+1; if(hand.indexOf(c)<0||!skPay(m)) return;
        if(!c.dyeOrig) c.dyeOrig={color:c.color,altColor:c.altColor,mixed:c.mixed}; if(c.origValue===undefined) c.origValue=c.value;
        c.color=col; c.altColor=undefined; c.mixed=false; c.value=v; skDone(`✒ 血文字！ カードが${cardDisplayName(c)}に書き換わった。`); }); }); });
};
SKFN.end=m=>{
  const ts=Object.keys(enemySched).map(Number).filter(t=>enemySched[t]==='rage');
  if(!ts.length) return hint('残りの「攻撃力×2」の予定がありません。',true);
  if(!skPay(m)) return; ts.forEach(t=>delete enemySched[t]); skDone(`🌌 終焉！ 残りの攻撃力×2の予定${ts.length}個を消した。`);
};
SKFN.annihilate=m=>{   // 滅ぼす：全色のスーパーコンボを3ずつ払って、敵を倒す
  if(!(bossHp>0)) return;
  if(!skPay(m)) return; const D=bossHp; strikeBoss(D,'☠ 滅ぼす！ 全色のスーパーコンボを払って、敵を滅ぼした。','annihilate',D);
};
SKFN.stareat=m=>{
  const v=CHARACTER.combo?(carryNext()['yellow']||0):(carryMap['yellow']||0); if(v<1||!(bossHp>0)) return hint('黄のスーパーコンボがありません。',true);
  if(!skPay(m)) return; const D=Math.floor(WAVES[stageIndex].threshold*SKP.stareat*v);
  strikeBoss(Math.min(D,bossHp),`⭐ 星喰い！ 黄のスーパーコンボ${v}を食べて、敵に${fmtCompact(D)}ダメージ。`,'stareat',D);
};
SKFN.dimension=m=>{
  if(guidanceTargets(0).length===0) return hint('動かせるカードが盤面にありません。',true);
  const sc={kind:'tactics',...TACTICS.find(t=>t.type==='guidance'),uid:uid(),temp:true}; busy=false; pending={type:'guidance',step:0,handUid:sc.uid,skillCard:sc}; playSfx('combo'); render();
  hint('🌀 次元移動！ 動かしたいカードがある旗をタップ');
};
SKFN.rewind=m=>{   // 巻き戻し：waveの始まりに戻る（盤面・手札・山札・敵のターン・スーパーコンボ）
  if(!waveSnap) return hint('戻れる地点がありません。',true); if(!skPay(m)) return;
  const q=JSON.parse(JSON.stringify(waveSnap)); flags=q.flags; hand=q.hand; activeDeck=q.activeDeck; grandDeck=q.grandDeck; graveyard=q.graveyard; enemyTurn=q.enemyTurn; enemySched=stripDisabledEv(q.enemySched||{}); carryMap=q.carryMap||{}; renCarry=q.renCarry||null; scSpent=q.scSpent||{}; score=q.score; displayedScore=q.score; turnCounter=q.turnCounter; hostCarry=q.hostCarry||0; poisonPenalty=q.poisonPenalty||0; haunt=q.haunt||{}; lastFi=q.lastFi;
  bulletLeft=0; enemyFreeze=0; prevSnap=null; guardOn=false; guardQ=false; resetBattleRound(); try{ clearKO(); }catch(e){}
  skDone('⏪ 巻き戻し！ このwaveの始まりに戻った。（スーパーコンボも戻った）'); try{ layoutHand(true); }catch(e){}
};
SKFN.turnback=m=>{ if(!turnBackTarget()) return hint('戻れるターンがありません。',true); if(!skPay(m)) return; if(!turnBackDo()) return; skDone('⏳ 時戻し！ 1ターン前に戻った。'); };
SKFN.doomsday=m=>{ if(!(bossHp>1)) return; const D=Math.floor(bossHp/2); if(!skPay(m)) return; strikeBoss(D,`🌍 終末！ 敵の体力が半分（${fmtCompact(D)}）になった。`,'doomsday',D); };
SKFN.win=m=>{ if(!(bossHp>0)) return; if(!skPay(m)) return; const D=bossHp; strikeBoss(D,'👑 勝つ！ 無条件で勝利した。','win',D); };
function cardLabelHtml(c){ if(c.kind==='troop') return `<span style="color:${CFILL[c.color]}">■</span> ${cardDisplayName(c)}`; return cardDisplayName(c); }
function monDisp(){ return (CHARACTER&&CHARACTER.mon)?dispName(CHARACTER.monOwner||CHARACTER.mon):''; }
const monIs=n=>!!CHARACTER&&!!CHARACTER.mon&&(dispName(CHARACTER.mon)===n||(!!CHARACTER.mon2&&dispName(CHARACTER.mon2)===n)||(!!CHARACTER.mon3&&dispName(CHARACTER.mon3)===n));   // 合体中は、2体のどちらかがその種類ならtrue（パッシブ技用）
/* ----- 合体（火星人と戦った後に解放）：1体目＝頭＋胴、2体目＝足。特殊技は2体分使える ----- */
const FUSE_KEY='soloSiegeFuse', SEL2_KEY='soloSiegeSel2', FUSE_SLOTS_KEY='soloSiegeFuseSlots', FUSE_SLOT_N=5;
const SEL3_KEY='soloSiegeSel3';
const fuse3Open=()=>{ try{ return alienBeatList().includes('水星人'); }catch(e){ return false; } };   // 水星人を倒すと3体合体（頭・胴・足）が使えるようになる。それ以降、2体だけの合体はできない
const fuseSlotsGet=()=>{ let a=[]; try{ a=JSON.parse(lsGet(FUSE_SLOTS_KEY)||'[]'); }catch(e){} const o=[]; for(let i=0;i<FUSE_SLOT_N;i++){ const x=a[i]; o.push(Array.isArray(x)&&x[0]&&x[1]?[String(x[0]),String(x[1]),x[2]?String(x[2]):'']:null); } return o; };   // 合体スロット（5つ）：[合体1,合体2] または空
const fuseSlotsSet=a=>{ try{ lsSet(FUSE_SLOTS_KEY,JSON.stringify(a.slice(0,FUSE_SLOT_N))); }catch(e){} };
const fuseOpen=()=>{ try{ return !!lsGet(FUSE_KEY)||alienBeatList().includes('火星人')||alienBeatList().includes('水星人'); }catch(e){ return false; } };   // 水星人（3体合体）を倒した（勝っても負けても手術を受ける）なら、火星人の記録がなくても合体は使える
function noteMarsFought(){ try{ if(WAVES[stageIndex]&&WAVES[stageIndex].baseId==='火星人'&&!lsGet(FUSE_KEY)) lsSet(FUSE_KEY,'1'); }catch(e){} }
function fuseChar3(ch,id2,id3){   // 3体合体：1体目＝頭、2体目＝胴、3体目＝足。特殊技は3体分使える
  const idx=id=>id==='ネクロマンサー'?HUMAN_IDX:WAVES.findIndex(w=>w.baseId===id);
  const i2=idx(id2), i3=idx(id3); if(i2<0||i3<0) return ch;
  const c2=makeMonChar(i2,id2), c3=makeMonChar(i3,id3), all=[ch,c2,c3];
  const isCu=c=>!!(c.monSkill&&c.monSkill.kind&&!MON_SP_KINDS.includes(c.monSkill.kind));
  const mush=all.find(c=>dispName(c.mon)==='毒キノコ'), cu=all.filter(c=>isCu(c)&&c!==mush);
  const out=Object.assign({},ch,{mon2:id2,monIdx2:i2,mon3:id3,monIdx3:i3,name:all.map(c=>c.name).join('＋'),monSkillB:null,monSkillC:null,monOwner:ch.mon});
  out.sp=[]; all.forEach(c=>(c.sp||[]).forEach(k=>{ if(k!=='mon'&&!out.sp.includes(k)) out.sp.push(k); }));
  if(mush){ out.monOwner=mush.mon; out.monSkill=mush.monSkill; if(cu[0]){ out.monSkillB=cu[0].monSkill; out.sp.push('mon2'); } if(cu[1]){ out.monSkillC=cu[1].monSkill; out.sp.push('mon3'); } }
  else { if(cu[0]){ out.monSkill=cu[0].monSkill; out.monOwner=cu[0].mon; out.sp.push('mon'); } else out.monSkill=ch.monSkill||c2.monSkill||c3.monSkill; if(cu[1]){ out.monSkillB=cu[1].monSkill; out.sp.push('mon2'); } if(cu[2]){ out.monSkillC=cu[2].monSkill; out.sp.push('mon3'); } }
  out.monSkillP=all.map(c=>c.monSkill).find(m=>m&&m.kind&&MON_SP_KINDS.includes(m.kind))||null;
  if(!out.startShuffles){ const x=all.find(c=>c.startShuffles); if(x) out.startShuffles=x.startShuffles; } if(!out.maxShuffles){ const x=all.find(c=>c.maxShuffles); if(x) out.maxShuffles=x.maxShuffles; }
  return out;
}
function fuseChar(ch,id2,id3){
  if(!ch||!id2||!ch.mon||ch.mon===id2) return ch;
  if(fuse3Open()){ if(!id3||id3===ch.mon||id3===id2) return ch; return fuseChar3(ch,id2,id3); }   // 3体合体が解放されたら、2体だけの合体はできない
  const i2=id2==='ネクロマンサー'?HUMAN_IDX:WAVES.findIndex(w=>w.baseId===id2); if(i2<0) return ch;
  const c2=makeMonChar(i2,id2);
  const isCu=c=>!!(c.monSkill&&c.monSkill.kind&&!MON_SP_KINDS.includes(c.monSkill.kind));
  const cu=[ch,c2].filter(isCu), mush=[ch,c2].find(c=>dispName(c.mon)==='毒キノコ');
  const out=Object.assign({},ch,{mon2:id2,monIdx2:i2,name:ch.name+'＋'+c2.name,monSkillB:null,monOwner:ch.mon});
  out.sp=[]; [ch,c2].forEach(c=>(c.sp||[]).forEach(k=>{ if(k!=='mon'&&!out.sp.includes(k)) out.sp.push(k); }));
  if(mush){ out.monOwner=mush.mon; out.monSkill=mush.monSkill; if(cu[0]){ out.monSkillB=cu[0].monSkill; out.sp.push('mon2'); } }
  else { if(cu[0]){ out.monSkill=cu[0].monSkill; out.monOwner=cu[0].mon; out.sp.push('mon'); } else out.monSkill=ch.monSkill||c2.monSkill; if(cu[1]){ out.monSkillB=cu[1].monSkill; out.sp.push('mon2'); } }
  out.monSkillP=[ch,c2].map(c=>c.monSkill).find(m=>m&&m.kind&&MON_SP_KINDS.includes(m.kind))||null;   // 殴る等（基本の技）の数値
  if(!out.startShuffles&&c2.startShuffles) out.startShuffles=c2.startShuffles; if(!out.maxShuffles&&c2.maxShuffles) out.maxShuffles=c2.maxShuffles;
  return out;
}
/* 合体の見た目：1体目の頭〜胴＋2体目の足（絵のある範囲の上2/3と下1/3を切り貼り） */
function fuseSprKey3(k1,k2,k3){   // 3体合体の見た目：頭（上1/3）＋胴（真ん中1/3）＋足（下1/3）
  const key='f3_'+k1+'_'+k2+'_'+k3; if(SPR[key]) return key;
  const bb=g=>{ let t=-1,b=-1; g.forEach((r,y)=>{ if(/[^. ]/.test(r)){ if(t<0) t=y; b=y; } }); return [t<0?0:t,b<0?15:b]; };
  const g1=SPR[k1], g2=SPR[k2], g3=SPR[k3]; if(!g1||!g2||!g3) return fuseSprKey(k1,k2);
  const [t1,b1]=bb(g1), [t2,b2]=bb(g2), [t3,b3]=bb(g3), h1=b1-t1+1, h2=b2-t2+1, h3=b3-t3+1;
  const H=Math.min(16,Math.max(h1,h2,h3)), n1=Math.max(1,Math.round(H/3)), n3=Math.max(1,Math.round(H/3)), n2=Math.max(1,H-n1-n3);
  const top=g1.slice(t1,t1+Math.min(n1,h1)), ms=t2+Math.max(0,Math.round((h2-n2)/2)), mid=g2.slice(ms,ms+Math.min(n2,h2)), bot=g3.slice(Math.max(t3,b3-n3+1),b3+1);
  const rows=top.concat(mid,bot).slice(0,16), pad=16-rows.length;
  SPR[key]=Array(pad).fill('.'.repeat(16)).concat(rows);
  return key;
}
function fuseSprKey(k1,k2){
  const key='f_'+k1+'_'+k2; if(SPR[key]) return key;
  const bb=g=>{ let t=-1,b=-1; g.forEach((r,y)=>{ if(/[^. ]/.test(r)){ if(t<0) t=y; b=y; } }); return [t<0?0:t,b<0?15:b]; };
  const g1=SPR[k1], g2=SPR[k2]; if(!g1||!g2) return k1;
  const [t1,b1]=bb(g1), [t2,b2]=bb(g2), h1=b1-t1+1, h2=b2-t2+1;
  const H=Math.min(16,Math.max(h1,h2)), n1=Math.max(1,Math.round(H*2/3)), n2=Math.max(1,H-n1);
  const top=g1.slice(t1,t1+Math.min(n1,h1)), bot=g2.slice(Math.max(t2,b2-n2+1),b2+1);
  const rows=top.concat(bot).slice(0,16), pad=16-rows.length;
  SPR[key]=Array(pad).fill('.'.repeat(16)).concat(rows);
  return key;
}
const MON_KEY='soloSiegeMons';
function unlockedMons(){ try{ return JSON.parse(lsGet(MON_KEY)||'[]').map(n=>(n==='生え抜きの将軍'||n==='元の体')?HUMAN_MON:n); }catch(e){ return []; } }
let newMonQueue=[];
function unlockMonAndBelow(wave){ try{ unlockMon(wave.id); if(wave.boss){ announceNewMons(); return; } const i=WAVES.indexOf(wave); for(let j=0;j<i;j++){ if(WAVES[j]&&!WAVES[j].boss) unlockMon(WAVES[j].id); } backfillMons(); if(isWeakBody()) newMonQueue.length=0; announceNewMons(); }catch(e){} }   // 倒した敵と、それより弱い敵をすべて使えるようにして、新しく増えた分は知らせる
function backfillMons(){ try{ let mx=-1; unlockedMons().forEach(n=>{ const i=WAVES.findIndex(w=>w.id===n&&!w.boss); if(i>mx) mx=i; }); for(let j=0;j<mx;j++){ if(WAVES[j]&&!WAVES[j].boss) unlockMon(WAVES[j].id); } }catch(e){} }
function unlockMon(name){ try{ const L=unlockedMons(); if(!L.includes(name)){ L.push(name); lsSet(MON_KEY,JSON.stringify(L)); newMonQueue.push(name); } }catch(e){} }
function announceNewMons(){
  const names=newMonQueue.splice(0);
  if(!names.length) return;
  setTimeout(()=>{
    const bg=document.createElement('div'); bg.className='modal-bg'; bg.style.cssText='display:flex;z-index:10005';
    const rows=names.map(n=>{ const w=WAVES.find(x=>x.id===n); let spr=''; try{ spr=spriteSVG(monSprKey(w),34,''); }catch(e){} return `<div style="display:flex;align-items:center;gap:10px;padding:4px 8px;border-radius:8px;background:rgba(255,255,255,.05)">${spr}<b>${dispName(n)}</b></div>`; }).join('');
    bg.innerHTML=`<div class="reward-box"><div class="reward-title">🆕 新しいモンスターを使えるようになった！</div><div style="display:flex;flex-direction:column;gap:4px;margin:10px 0;max-height:46vh;overflow-y:auto">${rows}</div><div class="reward-sub">次のゲームから、キャラ選択で選べます。</div><button class="btn" style="margin-top:10px;width:100%">OK</button></div>`;
    bg.querySelector('button').onclick=()=>bg.remove();
    document.body.appendChild(bg);
  },900);
}
function monSpKind(idx){ return MON_SP_KINDS[idx%MON_SP_KINDS.length]; }
function makeMonChar(idx,id){
  id=id||WAVES[idx].baseId;
  const HB={'駆け出し兵隊長':'novice','元の身体':'general','歴戦の英雄':'hero','ミジンコ':'novice','ミジンコリーダー':'general','ミジンコキング':'hero'}, base=CHARACTERS.find(c=>c.id===(HB[id]||(idx===0?'novice':'hero')));
  const ch=Object.assign({},base,{name:dispName(id),rank:'モンスター',mon:id,monIdx:idx,sp:[monSpKind(id==='ネクロマンサー'?idx+1:idx)]});
  { const ms=MON_SKILL[dispName(id)]; if(ms){ ch.monSkill=ms; ch.sp=ms.kind?(MON_SP_KINDS.includes(ms.kind)?[ms.kind]:['mon']):[]; } }
  if(id==='ミジンコ') ch.combo=true;   // 基本ルールを覚えるため、ミジンコからスーパーコンボが使える
  if(id==='ミジンコ'||id==='ミジンコリーダー'||id==='ミジンコキング'){ ch.sp=[]; ch.startShuffles=0; ch.maxShuffles=0; }   // ミジンコ3種は特殊技なし（シャッフルも無し）
  return ch;
}

