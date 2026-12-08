/* 元の1枚のスクリプトでは、var で宣言した変数は先頭に引き上げられて「undefined」として最初から使えた。
   ファイルを分けると、あとのファイルの var は前のファイルから見えなくなるので、ここで先に宣言しておく（値は元の場所で入る）。
   ※新しく最上位に var を足したら、ここにも名前を足すこと（tests/lint.sh が足りなければ教えてくれる） */
var ACC_SLOTS,_streakDone,accSlotBonus,gameFuse,shopOnce,sunUsed;
