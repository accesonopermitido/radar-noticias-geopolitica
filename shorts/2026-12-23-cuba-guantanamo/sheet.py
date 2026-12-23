import sys,glob
from PIL import Image,ImageDraw
d,out,step=sys.argv[1],sys.argv[2],float(sys.argv[3])
fs=sorted(glob.glob(d+'/*.jpg'));W=270;H=480;cols=8
rows=(len(fs)+cols-1)//cols;c=Image.new('RGB',(W*cols,(H+18)*rows),'white');dr=ImageDraw.Draw(c)
for i,f in enumerate(fs):
    n=int(f.split('/')[-1][:5]);x,y=(i%cols)*W,(i//cols)*(H+18)
    c.paste(Image.open(f).resize((W,H)),(x,y+18));dr.text((x+4,y+3),f'{n*step:.1f}s',fill='black')
c.save(out)
