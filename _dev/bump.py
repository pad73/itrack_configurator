import os,sys,shutil
src,dst,OLD,NEW=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4])
if os.path.exists(dst):shutil.rmtree(dst)
shutil.copytree(src,dst,ignore=shutil.ignore_patterns('data'))
rd=lambda f:open(dst+'/'+f,encoding='utf-8').read()
def wr(f,s):open(dst+'/'+f,'w',encoding='utf-8').write(s)
for f in os.listdir(dst+'/js'):
    s=rd('js/'+f);a='"]=%d;\n'%OLD;assert s.count(a)==1,f;wr('js/'+f,s.replace(a,'"]=%d;\n'%NEW,1).replace('(krok %d)'%OLD,'(krok %d)'%NEW,1))
s=rd('css/itrack-base.css');assert ':root{--itrack-build:%d}'%OLD in s;wr('css/itrack-base.css',s.replace(':root{--itrack-build:%d}'%OLD,':root{--itrack-build:%d}'%NEW,1))
s=rd("index.html");assert s.count("?v=%d"%OLD)>=11
for a,b in [('?v=%d','?v=%d'),('· krok %d','· krok %d'),('var V=%d,','var V=%d,'),('(krok %d)','(krok %d)'),('(step %d)','(step %d)'),('(Schritt %d)','(Schritt %d)'),('(étape %d)','(étape %d)')]:s=s.replace(a%OLD,b%NEW)
wr('index.html',s);print('bumped',OLD,'->',NEW)
