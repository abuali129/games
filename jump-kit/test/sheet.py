import sys
from PIL import Image
o,cw,ch,c,*n=sys.argv[1:];cw,ch,c=int(cw),int(ch),int(c)
S=Image.new('RGB',(cw*c,ch*((len(n)+c-1)//c)))
for i,k in enumerate(n):S.paste(Image.open(k+'.png').convert('RGB').resize((cw,ch)),((i%c)*cw,(i//c)*ch))
S.save(o)
