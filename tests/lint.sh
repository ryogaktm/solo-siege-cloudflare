#!/bin/sh
# 静的チェック（未定義の関数・変数など）。初回だけ eslint を /tmp に入れる。入れられない環境ではスキップ（失敗扱いにはしない）。
D=/tmp/ss_lint
if [ ! -d "$D/node_modules/eslint" ]; then mkdir -p "$D" && (cd "$D" && npm init -y >/dev/null 2>&1 && npm i eslint@8 --silent >/dev/null 2>&1); fi
if [ ! -d "$D/node_modules/eslint" ]; then echo "lint: SKIP（eslint を入れられませんでした）"; exit 0; fi
NODE_PATH="$D/node_modules" node "$(dirname "$0")/lint/check.js"
