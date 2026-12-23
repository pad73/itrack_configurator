import re,json
# manual v2 image processing: python3 post2.py LANG
import sys,os,json,shutil
from PIL import Image,ImageDraw,ImageFont
L=sys.argv[1] if len(sys.argv)>1 else 'en'
R=f'raw2/{L}/';O=f'manual2/img/{L}/';os.makedirs(O+'ic',exist_ok=True)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
def badge(d,x,y,n):
    d.ellipse((x-15,y-15,x+15,y+15),fill='#c8102e',outline='white',width=3);d.text((x,y),str(n),fill='white',font=F,anchor='mm')
def have(f): return os.path.exists(R+f+'.png')
# --- part A
if have('a_window'):
    B=json.load(open(R+'a_window.json'))
    im=Image.open(R+'a_window.png').convert('RGB');px=im.convert('L').load();d=ImageDraw.Draw(im)
    legr=max([x for x in range(290,1300) for y in range(950,967) if px[x,y]<110] or [900])
    tx=max([x for x in range(15,232) for y in range(62,75) if px[x,y]<90] or [150])
    pf=B['perf175Button'];sw=B['kbSelWinBtn'];az=B['kbAlignZBtn']
    for n,(x,y) in enumerate([(pf[0]-24,20),(tx+20,68),(sw[0]+sw[2]+20,73),(az[0]+az[2]+40,116),(800,235),(1460,68),(200,762),(legr+28,958)],1):badge(d,x,y,n)
    im.save(O+'window.png')
    w=Image.open(R+'a_window.png').convert('RGB')
    def crop(n,b,pad=1): w.crop((b[0]-pad,b[1]-pad,b[0]+b[2]+pad,b[1]+b[3]+pad)).save(O+'ic/'+n+'.png')
    for n,k in [('undo','undoBtn'),('redo','redoBtn'),('new','newProjectBtn'),('load','loadProjectBtn'),('save','saveProjectBtn'),('impasm','importAssemblyBtn'),('expasm','exportAssemblyBtn'),('fit','fitBtn'),('area','fitAreaBtn'),('mz','measureZBtn'),('zq','kbZqBtn'),('mxy','measureXYBtn'),('selwin','kbSelWinBtn'),('3d','toggle3D'),('placeon','kbAlignZBtn')]: crop(n,B[k])
    for n,b in zip(['snap','grid','group','ungroup','manip','selall','selnone','color'],B['row2']): crop(n,b)
    crop('pin',B['pins'][0],2)
    w.crop((280,52,1320,93)).save(O+'bar1.png'); w.crop((280,96,1320,136)).save(O+'bar2.png')
    w.crop((8,50,268,90)).save(O+'pin_left.png')
for f in ['a_unpinned','a_reveal']:
    if have(f): Image.open(R+f+'.png').save(O+f+'.png')
for f in ['a_sel1','a_sel2','a_marq1','a_marq2','a_cyc1','a_cyc2','a_drag','a_rot','a_po1','a_po2','a_po3','a_mz1','a_mz2','a_zq','a_mxy']:
    if have(f): shutil.copy(R+f+'.png',O+f+'.png')
if have('a_3d_full'):
    a=Image.open(R+'a_3d_full.png');a.crop((300,250,1290,965)).save(O+'a_3d_iso.png');a.crop((286,146,520,178)).save(O+'a_3d_bar.png')
for f in ['a_3d_top','a_3d_side']:
    if have(f): Image.open(R+f+'.png').crop((0,40,990,820)).save(O+f+'.png')
# --- part B
import glob
for f in glob.glob(R+'b_*.png'):
    shutil.copy(f,O+os.path.basename(f))
# --- part C
for f in glob.glob(R+'c_*.png'):
    if not re.search(r'_(full|full3|dbg|probe\d|side)\.png$',f) or f.endswith('c_f_side.png'): shutil.copy(f,O+os.path.basename(f))
if have('c_palette_full'):
    P=json.load(open(R+'c_palette.json'));w=Image.open(R+'c_palette_full.png').convert('RGB')
    vis=[r for r in P if r and r[3]>0]
    for r in vis:
        n=r[0].replace('dr-','').replace('tb','').replace('pal','').lower()
        w.crop((int(r[1])-1,int(r[2])-1,int(r[1]+r[3])+1,int(r[2]+r[4])+1)).save(O+'ic/p_'+n+'.png')
    x0=min(r[1] for r in vis)-30;x1=max(r[1]+r[3] for r in vis)+6;y0=min(r[2] for r in vis)-6;y1=max(r[2]+r[4] for r in vis)+6
    w.crop((int(x0),int(y0),int(x1),int(y1))).save(O+'c_palette_bar.png')
    P3=json.load(open(R+'c_palette3.json'));w3=Image.open(R+'c_palette_full3.png').convert('RGB')
    for r in P3:
        if r and r[3]>0 and r[0] in ('dr-tbSplit','dr-tbBoard','dr-tbFlip','dr-tbAngle'):
            n=r[0].replace('dr-tb','').lower();
            if not os.path.exists(O+'ic/p_'+n+'.png'): w3.crop((int(r[1])-1,int(r[2])-1,int(r[1]+r[3])+1,int(r[2]+r[4])+1)).save(O+'ic/p_'+n+'.png')
for f in glob.glob(R+'d_*.png'): shutil.copy(f,O+os.path.basename(f))
for f in glob.glob(R+'e_*.png'): shutil.copy(f,O+os.path.basename(f))
# example layout (user's scene): raw2/L/big_plan.png, big_3d.png → trimmed
def _trim(src,dst,mask,pad,skip_top=0):
    import numpy as np
    i=Image.open(src).convert('RGB');a=np.asarray(i).astype(int);m=mask(a);m[:skip_top]=False
    ys,xs=np.where(m);
    if not len(xs):return
    i.crop((max(0,xs.min()-pad),max(0,ys.min()-pad),min(i.width,xs.max()+pad),min(i.height,ys.max()+pad))).save(dst)
if have('big_plan'): _trim(R+'big_plan.png',O+'big_scene.png',lambda a:(abs(a[:,:,0]-243)<14)&(abs(a[:,:,1]-213)<14)&(abs(a[:,:,2]-107)<25),70)
if have('big_3d'): _trim(R+'big_3d.png',O+'big_scene_3d.png',lambda a:a.sum(2)<600,25,60)
# placeholder for the big scene (replace later with the same file names and size)
for src,dst in [('plan_demo.png','big_scene.png'),('3d_iso.png','big_scene_3d.png')]:
    s=f'manual/img/{L}/'+src
    if os.path.exists(s) and not os.path.exists(O+dst): shutil.copy(s,O+dst)
print('ok')
