"""Put a raw generated image on a US Letter page at 300 DPI (2550x3300), centered with margins, pure black/white."""
import sys
from PIL import Image
W,H,M=2550,3300,150
for src,dst in zip(sys.argv[1::2],sys.argv[2::2]):
    im=Image.open(src).convert('L')
    s=min((W-2*M)/im.width,(H-2*M)/im.height)
    im=im.resize((round(im.width*s),round(im.height*s)),Image.LANCZOS)
    im=im.point(lambda v:255 if v>170 else (0 if v<90 else v))
    page=Image.new('L',(W,H),255); page.paste(im,((W-im.width)//2,(H-im.height)//2))
    page.save(dst,dpi=(300,300)); print(dst,page.size)
