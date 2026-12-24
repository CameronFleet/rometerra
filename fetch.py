"""Fetch only the CC0 sample folders the score uses (VSCO 2 CE and VCSL, both by Versilian Studios) from their GitHub repos."""
import json,sys,os,urllib.parse,urllib.request,concurrent.futures as cf
H=os.path.dirname(os.path.abspath(__file__));S=os.path.join(H,'samples')
PICK={'vsco':('sgossner/VSCO-2-CE',['Woodwinds/Oboe/Sus/','Woodwinds/Oboe/Vib/','Woodwinds/Oboe/Stacc/','Woodwinds/Clarinet/','Woodwinds/Bassoon/vib/','Woodwinds/Bassoon/stac/',
 'Brass/F Horn/sus/','Brass/F Horn/stac/','Brass/Tenor Trombone/sus/','Brass/Tenor Trombone/stac/','Strings/Cello Section/susvib/','Strings/Cello Section/spic/','Strings/Cello Section/pizzT/',
 'Strings/Solo Contrabass/SusNV/','Strings/Solo Contrabass/Pizz/','Strings/Viola Section/susvib/','LICENSE','README']),
 'vcsl':('sgossner/VCSL',['Aerophones/Edge-blown Aerophones/Renaissance Organ/Full/','Aerophones/Edge-blown Aerophones/Renaissance Organ/8\'/','Aerophones/Edge-blown Aerophones/Ocarina, Typical/Sustains/',
 'Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/SusVib/','Aerophones/Edge-blown Aerophones/Baroque Tenor Recorder/Staccato/',
 'Chordophones/Composite Chordophones/Folk Harp/','Chordophones/Zithers/Psaltery, Bowed and Plucked/Pluck/','Membranophones/Struck Membranophones/Frame Drum/','Membranophones/Struck Membranophones/Bass Drum 1/','Membranophones/Struck Membranophones/Tom 1/Mallet/','Membranophones/Struck Membranophones/Tom 2/Mallet/',
 'Idiophones/Struck Idiophones/Finger Cymbals/','Idiophones/Struck Idiophones/Tambourine 1/','Idiophones/Struck Idiophones/Claps/','Idiophones/Struck Idiophones/Claves/','Idiophones/Struck Idiophones/Sleigh Bells/','Idiophones/Struck Idiophones/Slapstick/','Idiophones/Struck Idiophones/Woodblock/','Idiophones/Struck Idiophones/Clash Cymbals 2/','LICENSE','README'])}
jobs=[]
for k,(repo,pre) in PICK.items():
  for x in json.load(open(f'{S}/meta/{k}.json'))['tree']:
    if x['type']=='blob' and any(x['path'].startswith(p) for p in pre): jobs.append((repo,x['path'],x['size'],os.path.join(S,k,x['path'])))
print(len(jobs),'files',sum(j[2] for j in jobs)/1e6,'MB')
def get(j):
  repo,p,n,o=j
  if os.path.exists(o) and os.path.getsize(o)==n: return
  os.makedirs(os.path.dirname(o),exist_ok=True)
  for i in range(4):
    try:
      urllib.request.urlretrieve(f'https://raw.githubusercontent.com/{repo}/master/'+urllib.parse.quote(p),o)
      if os.path.getsize(o)==n: return
    except Exception as e: err=e
  print('FAIL',p)
if '-n' not in sys.argv:
  with cf.ThreadPoolExecutor(16) as ex: list(ex.map(get,jobs))
