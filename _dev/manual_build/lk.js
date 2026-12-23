// node lk.js "English phrase" ... → cs key / de value from lang.js (__KB_DICT) and main.js tr dict
const fs=require('fs');global.window={};global.document={addEventListener(){},querySelectorAll(){return []},documentElement:{}};
try{eval(fs.readFileSync('/root/w/a100/js/lang.js','utf8'));}catch(e){}
const D=window.__KB_DICT||{};const en=D.en||{},de=D.de||{};
const main=fs.readFileSync('/root/w/a100/js/main.js','utf8');
for(const q of process.argv.slice(2)){const ql=q.toLowerCase();let n=0;
  for(const [k,v] of Object.entries(en)){if(typeof v==='string'&&v.toLowerCase().includes(ql)){console.log('KB|',JSON.stringify(v).slice(0,90),'| cs:',JSON.stringify(k).slice(0,90),'| de:',JSON.stringify(de[k]||'').slice(0,90));if(++n>4)break;}}
  // main.js dict: find key:"..." in en block with that text
  const re=new RegExp('([A-Za-z0-9_]+):"([^"]*'+q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'[^"]*)"','gi');let m,c=0;
  while((m=re.exec(main))&&c<3){const key=m[1];const cs=(main.match(new RegExp('cs:\\{[^\\n]*?\\b'+key+':"([^"]*)"'))||[])[1];const dd=(main.match(new RegExp('de:\\{[^\\n]*?\\b'+key+':"([^"]*)"'))||[])[1];console.log('MAIN|',key,'|',m[2].slice(0,70),'| cs:',cs,'| de:',dd);c++;}
}
