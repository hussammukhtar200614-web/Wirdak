import os,shutil,sys
out=sys.argv[1];shutil.rmtree(out,ignore_errors=True);os.makedirs(out)
src=open('hifz-planner.html',encoding='utf-8').read()
i=src.index('<style>');head,body=src[:i],src[i:]
doc=('<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'
 '<style>:root{padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px)}body{margin:0;font:14px system-ui,sans-serif}img{max-width:100%}[hidden]{display:none!important}</style>'
 +head+'</head><body>'+body+'</body></html>')
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(doc)
for f in ['sw.js','manifest.webmanifest','mushaf.json','hafs.ttf']:shutil.copy(f,out)
shutil.copytree('assets',os.path.join(out,'assets'))
if len(sys.argv)>2 and sys.argv[2]=='audio':shutil.copytree('audio',os.path.join(out,'audio'))
