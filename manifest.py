"""music.json: everything the game needs, measured from the files themselves. python manifest.py <batch>"""
import json,os,sys,subprocess
H=os.path.dirname(os.path.abspath(__file__));n=int(sys.argv[1]);D=f'{H}/out/batch-{n}/';META=json.load(open(H+'/pieces.json'))
def f(name): return dict(file=name,kB=round(os.path.getsize(D+name)/1000))
def dur(p): return round(float(subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',D+p],capture_output=True,text=True).stdout),3)
L={};out=[]
for x in os.listdir(D):
    if x.startswith('_') and x.endswith('.json'):
        for k,v in json.load(open(D+x)).items():
            if k!='_': L[v['file']]=v['lufs']
for m in META:
    if m['batch']!=n: continue
    e={k:v for k,v in m.items() if k!='batch'};bank=json.load(open(D+f"_{m['src']}.json"))['_'];e.pop('src')
    if 'layers' in e: e['loop']=[round(bank['loopStart'],6),round(bank['loopEnd'],6)];e['layers']=[dict(id=i,**f(p),lufs=L[p]) for i,p in e['layers']]
    if 'phases' in e: e['loop']=[round(bank['loopStart'],6),round(bank['loopEnd'],6)];e['phases']=[dict(**f(p),lufs=L[p]) for p in e['phases']]
    if 'laps' in e: e['loop']=[round(bank['loopStart'],6),round(bank['loopEnd'],6)];e['laps']=[dict(**f(p),lufs=L[p]) for p in e['laps']]
    if 'passes' in e: e['every']=round(bank['every'],6);e['lead']=bank['lead'];e['passes']=[dict(**f(p),lufs=L[p]) for p in e['passes']]
    if 'bar' in bank: e['bar']=round(bank['bar'],6)
    for k in('song','once','answer'):
        if k in e: p=e[k];e[k]=dict(**f(p),seconds=dur(p),lufs=L.get(p))
    out.append(e)
fs=[x for x in os.listdir(D) if x.endswith('.mp3')];tot=sum(os.path.getsize(D+x) for x in fs)
json.dump(dict(version=1,credit='Music by Tiro. Recorded instruments: VSCO 2 CE and VCSL by Versilian Studios (CC0).',totalKB=round(tot/1000),pieces=out),open(D+'music.json','w'),indent=1,ensure_ascii=False);print(len(out),'pieces',len(fs),'files %.1f MB'%(tot/1e6))
# and one list of everything so far, for the game: files keep their batch folder
al=[]
for k in range(1,9):
    p=f'{H}/out/batch-{k}/music.json'
    if os.path.exists(p): al+=json.load(open(p))['pieces']
json.dump(dict(version=n,credit='Music by Tiro. Recorded instruments: VSCO 2 CE and VCSL by Versilian Studios (CC0).',pieces=al),open(H+'/out/music.json','w'),indent=1,ensure_ascii=False)
