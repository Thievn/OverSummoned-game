"""Check every layer for the faults that make a stack look wrong."""
import glob, os, numpy as np
from PIL import Image
from scipy import ndimage

base=np.asarray(Image.open("out/smudge_body.png"))[:,:,3]>128
rows=[]
for p in sorted(glob.glob("out/*.png"))+sorted(glob.glob("out/swatches/*.png")):
    n=os.path.basename(p)
    if n.startswith(("smudge_canonical","proof","layers_","wardrobe","pieces_","defects",
                     "fur_variants","colour_swatches","front_back","preview_","rig_","edge_",
                     "cloak_on","layered_on","full_outfit","smudge_nocloak","smudge_vest",
                     "smudge_cape")): continue
    A=np.asarray(Image.open(p))
    if A.ndim<3 or A.shape[2]<4: continue
    al=A[:,:,3]
    solid=al>200; vis=al>8
    if vis.sum()==0: continue
    # stray islands
    lab,k=ndimage.label(vis)
    sz=ndimage.sum(vis,lab,range(1,k+1)) if k else np.array([])
    strays=int(((sz>0)&(sz<800)).sum())
    stray_px=int(sz[(sz>0)&(sz<800)].sum()) if k else 0
    # holes inside the piece
    filled=ndimage.binary_fill_holes(solid)
    holes=filled&~solid
    hl,hk=ndimage.label(holes)
    hsz=ndimage.sum(holes,hl,range(1,hk+1)) if hk else np.array([])
    bigholes=int((hsz>500).sum()); hole_px=int(hsz[hsz>500].sum()) if hk else 0
    # soft-alpha fraction: how much of the piece is a half-transparent rim
    soft=int(((al>8)&(al<200)).sum())
    rows.append((n,int(vis.sum()),strays,stray_px,bigholes,hole_px,soft))

print(f"{'layer':34}{'visible':>9}{'islands':>8}{'is_px':>8}{'holes':>7}{'hole_px':>9}{'softrim':>9}")
bad=[]
for r in rows:
    flag=""
    if r[2]>3 or r[3]>3000: flag+=" ISLANDS"
    if r[4]>0: flag+=" HOLES"
    if r[6]>r[1]*0.09: flag+=" SOFT"
    if flag: bad.append((r[0],flag.strip()))
    print(f"{r[0][:33]:34}{r[1]:>9}{r[2]:>8}{r[3]:>8}{r[4]:>7}{r[5]:>9}{r[6]:>9}{flag}")
print("\nFLAGGED:", len(bad), "of", len(rows))
for n,f in bad: print("  ",n,"->",f)

# body silhouettes: do the fur variants match the canonical one?
print("\nsilhouette match vs original body:")
for v in ["body_snow","body_leopard","body_demon","body_gold","body_void","back_body"]:
    m=np.asarray(Image.open(f"out/{v}.png"))[:,:,3]>128
    inter=(m&base).sum(); union=(m|base).sum()
    print(f"  {v:14} IoU {inter/union:.3f}  outside-canonical {int((m&~base).sum()):>7} px")
