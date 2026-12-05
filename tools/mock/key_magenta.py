import sys
from PIL import Image
a=Image.open(sys.argv[1]).convert('RGBA'); W,H=a.size; p=a.load()
def mag(c): r,g,b,_=c; return r>120 and b>120 and g<0.6*min(r,b)
def magish(c): r,g,b,_=c; return (r+b)/2-g>60 and abs(r-b)<90   # pink/purple fringe blends
for y in range(H):
  for x in range(W):
    if mag(p[x,y]): p[x,y]=(0,0,0,0)
for it in range(3):
  rm=[(x,y) for y in range(H) for x in range(W) if p[x,y][3] and magish(p[x,y]) and any(not(0<=x+dx<W and 0<=y+dy<H) or p[x+dx,y+dy][3]==0 for dx,dy in((1,0),(-1,0),(0,1),(0,-1)))]
  for x,y in rm: p[x,y]=(0,0,0,0)
# drop tiny islands
from collections import deque
seen=set()
for y in range(H):
  for x in range(W):
    if p[x,y][3] and (x,y) not in seen:
      q=deque([(x,y)]); blob=[]
      while q:
        u,v=q.popleft()
        if (u,v) in seen or not(0<=u<W and 0<=v<H) or p[u,v][3]==0: continue
        seen.add((u,v)); blob.append((u,v)); q.extend([(u+1,v),(u-1,v),(u,v+1),(u,v-1)])
      if len(blob)<5:
        for u,v in blob: p[u,v]=(0,0,0,0)
a.save(sys.argv[2])
left=sum(1 for y in range(H) for x in range(W) if p[x,y][3] and magish(p[x,y]))
print(sys.argv[2],'magenta-ish left',left, a.getbbox())
