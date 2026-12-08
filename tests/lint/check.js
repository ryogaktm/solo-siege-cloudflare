// 静的チェック：①未定義の関数・変数（ファイルを分けても、全部つなげた状態で見る）②最上位の var が 00-hoist.js に入っているか
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..','..','public');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const srcs=[...html.matchAll(/<script src="(js\/[^"]+)"><\/script>/g)].map(m=>m[1]);
const inline=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
const code=inline.concat(srcs.map(f=>fs.readFileSync(path.join(root,f),'utf8'))).join('\n');
const {ESLint}=require('eslint'); const espree=require('espree');
let bad=0;
(async()=>{
  const eslint=new ESLint({useEslintrc:false,overrideConfig:{env:{browser:true,es2022:true},parserOptions:{ecmaVersion:2022},globals:{gtag:'readonly',dataLayer:'writable',claude:'readonly'},rules:{'no-undef':'error'}}});
  const res=await eslint.lintText(code);
  res[0].messages.forEach(m=>{ bad++; console.log(`NG 未定義: ${m.message}（連結後 ${m.line}行目）`); });
  // 最上位の var（00-hoist.js に先に宣言が要る）
  const names=new Set();
  const pat=p=>{ if(!p) return; if(p.type==='Identifier') names.add(p.name); else if(p.type==='ObjectPattern') p.properties.forEach(x=>pat(x.value||x.argument)); else if(p.type==='ArrayPattern') p.elements.forEach(pat); else if(p.type==='RestElement') pat(p.argument); else if(p.type==='AssignmentPattern') pat(p.left); };
  const walk=n=>{ if(!n||typeof n.type!=='string') return; if(/^(Function|ArrowFunction|Class)/.test(n.type)) return; if(n.type==='VariableDeclaration'&&n.kind==='var') n.declarations.forEach(d=>pat(d.id)); for(const k in n){ const v=n[k]; if(Array.isArray(v)) v.forEach(walk); else if(v&&typeof v.type==='string') walk(v); } };
  srcs.forEach(f=>{ if(f.includes('00-hoist')) return; espree.parse(fs.readFileSync(path.join(root,f),'utf8'),{ecmaVersion:2022}).body.forEach(walk); });
  const hoist=fs.readFileSync(path.join(root,'js/00-hoist.js'),'utf8').split('\n').filter(l=>/^var /.test(l)).join(',').replace(/var |;.*$/g,'').split(',').map(s=>s.trim()).filter(Boolean);
  names.forEach(n=>{ if(!hoist.includes(n)){ bad++; console.log(`NG 最上位の var「${n}」が js/00-hoist.js に入っていません（分割したファイルでは、先に宣言しておかないと前のファイルから見えません）`); } });
  console.log(bad?`lint: ${bad}件の問題`:'lint: OK（未定義なし）');
  process.exit(bad?1:0);
})();
