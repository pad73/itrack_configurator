import sys,shutil,os
from PIL import Image,ImageDraw,ImageFont
L=sys.argv[1] if len(sys.argv)>1 else 'en'
R=f'raw/{L}/';O=f'manual/img/{L}/';os.makedirs(O+'ic',exist_ok=True)
F=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf',20)
def badge(d,x,y,n):
    d.ellipse((x-15,y-15,x+15,y+15),fill='#c8102e',outline='white',width=3);d.text((x,y),str(n),fill='white',font=F,anchor='mm')
import json as _j
B=_j.load(open(R+'window.json'))
im=Image.open(R+'window.png').convert('RGB');d=ImageDraw.Draw(im)
px0=Image.open(R+'window.png').convert('L').load()
legr=max([x for x in range(290,1300) for y in range(950,967) if px0[x,y]<110] or [900])
pf=B['perf175Button'];sw=B['kbSelWinBtn'];az=B['kbAlignZBtn']
tx=max([x for x in range(15,232) for y in range(62,75) if px0[x,y]<90] or [150])
pos=[(pf[0]-24,20),(tx+20,68),(sw[0]+sw[2]+20,73),(az[0]+az[2]+40,116),(800,235),(1460,68),(200,762),(legr+28,958)]
for n,(x,y) in enumerate(pos,1):badge(d,x,y,n)
im.save(O+'window.png')
w=Image.open(R+'window.png').convert('RGB')
def crop(n,b,pad=0):w.crop((b[0]-pad,b[1]-pad,b[0]+b[2]+pad,b[1]+b[3]+pad)).save(O+'ic/'+n+'.png')
for n,k in [('undo','undoBtn'),('redo','redoBtn'),('new','newProjectBtn'),('load','loadProjectBtn'),('save','saveProjectBtn'),('impasm','importAssemblyBtn'),('expasm','exportAssemblyBtn'),('fit','fitBtn'),('area','fitAreaBtn'),('mz','measureZBtn'),('zq','kbZqBtn'),('mxy','measureXYBtn'),('selwin','kbSelWinBtn'),('3d','toggle3D'),('placeon','kbAlignZBtn')]:crop(n,B[k],1)
for n,b in zip(['snap','grid','group','ungroup','manip','selall','selnone','color'],B['row2']):crop(n,b,1)
for f in ['plan_demo','3d_iso','left_layers','left_baseboards','left_frames','left_summary','left_notes','left_checks','right_tracks','right_bed','right_sel','right_expert','palette','addmode','zoom_ramp','ron_plan','ron_dialog','bill','print','selwin','joinwin','bed_3d','measurez','kink_plan','kink_checks','bed_on','bed_off','3d_nobed']:
    if os.path.exists(R+f+'.png'): shutil.copy(R+f+'.png',O+f+'.png')
# right_sel is very tall: split into two halves at a section break
import json
im=Image.open(O+'right_sel.png');w,h=im.size;H=json.load(open(R+'sel_h4.json'));cut=(H[3][1] if len(H)>3 else h//2)-6
print('cut',cut);im.crop((0,0,w,cut)).save(O+'right_sel_a.png');im.crop((0,cut,w,h)).save(O+'right_sel_b.png')
sw=Image.open(O+'selwin.png');sw.crop((3,3,sw.size[0]-3,sw.size[1]-3)).save(O+'selwin.png')
rb=json.load(open(R+'ron.json'));Image.open(R+'ron_dialog_full.png').crop((rb[0]+1,rb[1]+1,rb[0]+rb[2]-1,rb[1]+rb[3]-1)).save(O+'ron_dialog.png')
print('ok')
