# SOLO SIEGE（Cloudflare Workers版・ログ収集つき）

- public/ … ゲーム本体
- src/ … ログを受け取るプログラム（/api/collect と /api/admin）
- wrangler.jsonc … 設定。`database_id` の所を、D1のデータベースIDに書き換える

## 手順
1. Cloudflare → Storage & databases → D1 → Create database（名前: solo-siege-logs）
2. 作ったデータベースを開き、「Database ID」をコピー
3. GitHubのリポジトリの wrangler.jsonc を開き、`ここにD1のデータベースIDを貼る` の所をそのIDに置き換えて保存（Commit）
4. Cloudflare → Workers & Pages → solo-siege-cloudflare → Settings → Variables and Secrets → Add
   - Type: Secret / Name: `ADMIN_PASS` / Value: 好きなパスワード
5. Deployments（または Builds）で再デプロイが走るのを待つ

見る画面: https://（あなたのworkers.dev）/api/admin （パスワードだけ入れる）

## テスト
`sh tests/run_all.sh` ですべて実行（Playwrightが必要）。
- `tests/rules.py` … 敵の並び・序盤の妨害・防御の演出・手付金などのルール
- `tests/card_conservation.py` … カード効果の前後で、カードが勝手に増減しないか
- `tests/tools/economy_sim.py` … 簡易ボットで1WAVEあたりの獲得Gを測る（目安）

## ファイル構成（2026-12 に1ファイルから分割）
- `public/index.html` … HTML本体（画面の部品だけ）
- `public/style.css` … 見た目（CSS）
- `public/js/*.js` … ゲームのプログラム。番号順に読み込まれる（`00-hoist` → データ → 音・敵 → 状態 → … → 描画 → 操作 → 画面 → アクセサリー → 保存）。元の1枚のスクリプトを段落ごとに分けただけで、中身は同じ
- `public/js/00-hoist.js` … 最上位の `var` を先に宣言するための小さなファイル（分割すると前のファイルから見えなくなるため）。最上位に `var` を足したら名前を追加する
- `tools/build_single.py` … 全部を1枚のHTMLにまとめる（アーティファクトで開く用）
- `tests/run_all.sh` … lint（未定義の関数・変数の検出）＋ルール・カード保存・攻撃力のテスト
