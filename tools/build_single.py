#!/usr/bin/env python3
"""public/index.html が読み込んでいる style.css と js/*.js を全部埋め込んだ「1枚のHTML」を作る。
使い方: python3 tools/build_single.py [出力先（省略時 solo-siege-single.html）]
（Claudeのアーティファクトで開くときなど、1ファイルで欲しい時用。公開サイトにはこれは使わない）"""
import re,sys,os
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','public')
h=open(os.path.join(root,'index.html'),encoding='utf8').read()
h=re.sub(r'<link rel="stylesheet" href="([^"]+)">',lambda m:'<style>\n'+open(os.path.join(root,m.group(1)),encoding='utf8').read()+'</style>',h)
h=re.sub(r'<script src="(js/[^"]+)"></script>',lambda m:'<script>\n'+open(os.path.join(root,m.group(1)),encoding='utf8').read().replace('</script>','<\\/script>')+'</script>',h)
out=sys.argv[1] if len(sys.argv)>1 else 'solo-siege-single.html'
open(out,'w',encoding='utf8').write(h); print(out,len(h),'bytes')
