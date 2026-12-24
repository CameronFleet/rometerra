import mido,sys
from engine import NAMES
for f in sys.argv[1:]:
    m=mido.MidiFile(f);bpm=None;N=[]
    for t in m.tracks:
        name='';k=0;on={}
        for e in t:
            k+=e.time
            if e.type=='track_name':name=e.name
            if e.type=='set_tempo':bpm=mido.tempo2bpm(e.tempo)
            if e.type=='note_on':on[e.note]=(k,e.velocity)
            if e.type=='note_off' and e.note in on:a,v=on.pop(e.note);N.append((a/480,k/480,e.note,name))
    N=[n for n in N if n[3] in 'lyre kithara tibia tibia2 panpipes organ horns bass bed ostinato'.split() or '(' in n[3] and not any(q in n[3] for q in('drum','low'))]
    out=[]
    for i,a in enumerate(N):
        for b in N[i+1:]:
            o=min(a[1],b[1])-max(a[0],b[0]);iv=abs(a[2]-b[2])
            if o>.7 and iv%12 in(1,11) or o>.7 and iv==6: out.append((round(max(a[0],b[0]),1),round(o,1),a[3],NAMES[a[2]%12]+str(a[2]//12-1),b[3],NAMES[b[2]%12]+str(b[2]//12-1)))
    print(f,'semitone/tritone overlaps >0.7 beat:');[print('  ',o) for o in sorted(set(out))]
