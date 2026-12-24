"""Does every file the joint list names exist? python verify.py"""
import json,os,re
d=json.load(open('out/music.json'));n=0;bad=[]
have={f for k in range(1,9) if os.path.isdir(f'out/batch-{k}') for f in os.listdir(f'out/batch-{k}')}
for e in d['pieces']:
    for f in re.findall(r'[\w.-]+\.mp3',json.dumps(e)):
        n+=1
        if f not in have: bad.append(f)
used=set(re.findall(r'[\w.-]+\.mp3',json.dumps(d)))
print(len(d['pieces']),'pieces',n,'files named; missing:',bad,'; not named:',sorted(f for f in have if f.endswith('.mp3') and f not in used))
