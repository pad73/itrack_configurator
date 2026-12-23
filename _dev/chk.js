// syntax check: inline scripts of index.html + every js/*.js (classic scripts) — usage: node chk.js <app folder>
const fs=require('fs'),path=require('path');const dir=process.argv[2]||'.';let bad=0,n=0;
const s=fs.readFileSync(path.join(dir,'index.html'),'utf8');const re=/<script(?![^>]*src)[^>]*>([\s\S]*?)<\/script>/g;let m;
while((m=re.exec(s))){n++;try{new Function(m[1]);}catch(e){bad++;console.log('index.html block',n,e.message);}}
for(const f of fs.readdirSync(path.join(dir,'js')).filter(f=>f.endsWith('.js'))){n++;try{new Function(fs.readFileSync(path.join(dir,'js',f),'utf8'));}catch(e){bad++;console.log(f,e.message);}}
console.log('checked',n,'bad',bad);process.exit(bad?1:0);
