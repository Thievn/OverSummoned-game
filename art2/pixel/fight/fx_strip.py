# removes light "effect" bits the AI drew (steam, swoosh arcs): light regions that mostly touch empty space
import numpy as np
from scipy import ndimage
from PIL import Image
def strip_light(img, thr=200, frac=0.3, minkeep=400):
    a=np.array(img); op=a[...,3]>127
    light=op&(a[...,:3].min(-1)>thr)
    lab,k=ndimage.label(light)
    for i in range(1,k+1):
        m=lab==i
        if m.sum()>=minkeep: continue
        ring=ndimage.binary_dilation(m,iterations=1)&~m
        nonlight=(ring&op&~light).sum()
        if nonlight < frac*ring.sum(): a[m]=0
    return Image.fromarray(a)
def strip_hot(img, box):
    # yellow/white fire pixels inside a box
    a=np.array(img).astype(int); x0,y0,x1,y1=box
    r,g,b=a[...,0],a[...,1],a[...,2]
    hot=(r>200)&(g>150)&(b<170)
    ys,xs=np.mgrid[0:a.shape[0],0:a.shape[1]]
    m=hot&(xs>=x0)&(xs<x1)&(ys>=y0)&(ys<y1)
    a[m]=0
    return Image.fromarray(a.astype(np.uint8))
