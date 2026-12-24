# Air between the layers (haze by distance), then small webp files.
import numpy as np,subprocess,sys,os
from PIL import Image
HAZ={'dawn':{'R':.66,'A':.42,'H':.3,'E':.24,'B':.15,'C':.05,'D':0},'night':{'R':.6,'A':.42,'H':.3,'E':.28,'B':.2,'C':.1,'D':0}}
COL={'dawn':(255,170,112),'night':(40,46,88)}
Q={'dawn':int(sys.argv[1]),'night':int(sys.argv[2])};DW,NW=int(sys.argv[3]),int(sys.argv[4]);tot=0;os.makedirs('art',exist_ok=True)
for m in HAZ:
    for L,h in HAZ[m].items():
        a=np.asarray(Image.open(f'r/{m}-{L}.png').convert('RGBA')).astype(float);y=np.linspace(0,1,a.shape[0])[:,None,None]
        k=np.clip(h*(.55+1.0*y),0,.9)
        c=np.array(COL[m]);a[...,:3]=a[...,:3]*(1-k)+c*k
        if L!='R':a[...,3:]*=np.clip((1.0-y)/.0001,0,1)
        w=DW if m=='dawn' else NW;al=a[...,3:]/255;pre=np.concatenate([a[...,:3]*al,a[...,3:]],2)
        r=np.stack([np.asarray(Image.fromarray(pre[...,q].astype('f4')).resize((w,round(w*.56)),Image.LANCZOS)) for q in range(4)],2);v=np.clip(r[...,3:]/255,0,1);rgb=np.where(v>.02,r[...,:3]/np.maximum(v,.02),c*.6 if L!='D' else np.array(COL[m])*.35)
        im=Image.fromarray(np.concatenate([rgb,v*255],2).clip(0,255).astype('uint8'));im.save('/tmp/_l.png' if 0 else f'r/_{m}{L}.png')
        subprocess.run(['cwebp','-quiet','-m','6','-q',str(Q[m]),'-alpha_q','40','-alpha_filter','best',f'r/_{m}{L}.png','-o',f'art/{m}-{L}.webp'],check=True);n=os.path.getsize(f'art/{m}-{L}.webp');tot+=n;print(m,L,n)
print('total',tot)
