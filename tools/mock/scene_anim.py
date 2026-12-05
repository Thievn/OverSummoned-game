import sys, glob, os, subprocess
from PIL import Image, ImageSequence
import numpy as np
from scipy import ndimage as nd
P='/home/user/OverSummoned-game/assets/v2/pixel/scenes'; OUT='/home/user/OverSummoned-game/assets/v2/mock3/scenes'
os.makedirs(OUT,exist_ok=True)
s,base,maskf,yoff=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4])
img=Image.open(base).convert('RGBA'); mask=np.asarray(Image.open(maskf))>0
band=nd.binary_dilation(mask,iterations=4)&nd.binary_dilation(~mask,iterations=4)
def fix(c):
    im=np.asarray(c.convert('RGB')).astype(float); L=im.mean(2)
    dark=band&(L<45); good=~dark
    for _ in range(6):
        acc=np.zeros_like(im); cnt=np.zeros(L.shape)
        for dy in (-1,0,1):
            for dx in (-1,0,1):
                g=np.roll(np.roll(good,dy,0),dx,1); acc+=np.roll(np.roll(im,dy,0),dx,1)*g[...,None]; cnt+=g
        f=dark&(cnt>0); im[f]=acc[f]/cnt[f][:,None]; good|=f; dark&=~f
    return Image.fromarray(im.astype(np.uint8))
parts=[]
for f in sorted(glob.glob(f'{P}/{s}/parts/*.apng')):
    a=Image.open(f); fr=[];du=[]
    for x in ImageSequence.Iterator(a): fr.append(x.convert('RGBA').copy()); du.append(x.info.get('duration',100) or 100)
    parts.append((fr,du))
tmp=f'/tmp/scene_frames/{s}'; os.makedirs(tmp,exist_ok=True)
for i in range(96):
    t=i*1000/24; c=img.copy()
    for fr,du in parts:
        tt=t%sum(du); k=0
        while tt>=du[k]: tt-=du[k]; k+=1
        layer=Image.new('RGBA',c.size,(0,0,0,0)); layer.paste(fr[k],(0,yoff)); c.alpha_composite(layer)
    fix(c).resize((1344,756),Image.NEAREST).save(f'{tmp}/{i:03d}.png')
subprocess.run(['ffmpeg','-y','-loglevel','error','-framerate','24','-i',f'{tmp}/%03d.png','-c:v','libx264','-pix_fmt','yuv420p','-crf','22','-movflags','+faststart',f'{OUT}/{s}.mp4'],check=True)
Image.open(f'{tmp}/000.png').save(f'{OUT}/{s}.webp',quality=85)
Image.open(f'{tmp}/048.png').resize((672,378)).save(f'/tmp/scene_frames/chk_{s}.png')
print(s,len(parts),'parts',os.path.getsize(f'{OUT}/{s}.mp4')//1024,'KB')
