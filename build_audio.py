# re-encode each ayah to 16 kbps mono MP3, then join each surah's ayat into one file with byte offsets
import os,sys,subprocess,json,concurrent.futures as cf
SRC=sys.argv[1];OUT='/home/claude/hifz/audio';TMP='/home/claude/hifz/abuild/enc';os.makedirs(OUT,exist_ok=True);os.makedirs(TMP,exist_ok=True)
AC=json.load(open('/home/claude/hifz/mushaf.json'))['ac']
def enc(name):
    o=os.path.join(TMP,name)
    if os.path.exists(o) and os.path.getsize(o)>0:return
    subprocess.run(['ffmpeg','-v','error','-y','-i',os.path.join(SRC,name),'-map_metadata','-1','-id3v2_version','0','-write_xing','0','-ac','1','-ar','16000','-b:a','16k',o+'.tmp.mp3'],check=True)
    os.replace(o+'.tmp.mp3',o)
names=[f'{s:03d}{a:03d}.mp3' for s in range(1,115) for a in range(1,AC[s-1]+1)]
missing=[n for n in names if not os.path.exists(os.path.join(SRC,n))]
if missing:print('missing',len(missing),missing[:5]);sys.exit(1)
with cf.ThreadPoolExecutor(os.cpu_count() or 4) as ex:list(ex.map(enc,names))
idx={};total=0
for s in range(1,115):
    off=[0];data=bytearray()
    for a in range(1,AC[s-1]+1):data+=open(os.path.join(TMP,f'{s:03d}{a:03d}.mp3'),'rb').read();off.append(len(data))
    open(os.path.join(OUT,f'{s:03d}.mp3'),'wb').write(data);idx[s]=off;total+=len(data)
json.dump({'r':'afasy','src':'Mishary Alafasy, verse by verse (versebyversequran.com / everyayah.com), re-encoded 16 kbps','s':idx},open(os.path.join(OUT,'index.json'),'w'),separators=(',',':'))
print('total MB',round(total/1e6,1),'largest',max((os.path.getsize(os.path.join(OUT,f)),f) for f in os.listdir(OUT)))
