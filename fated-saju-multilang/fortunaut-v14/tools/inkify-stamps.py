# node tools/render-stamps.js renders the clean stamps; then: python3 tools/inkify-stamps.py <in.webp> <out.webp> ... (needs numpy, Pillow)
# Make a clean stamp look like a real rubber-stamp impression on paper:
# uneven pressure (one side lighter), ink pooling at edges, fine grain, slight bleed, small missed spots.
import sys,numpy as np
from PIL import Image,ImageFilter
def noise(sz,scale,seed):
    r=np.random.default_rng(seed);s=max(2,sz//scale);a=(r.random((s,s))*255).astype('uint8')
    return np.asarray(Image.fromarray(a).resize((sz,sz),Image.BICUBIC),dtype=float)/255
def inkify(src,dst,seed):
    im=Image.open(src).convert('RGBA');W=im.size[0];a=np.asarray(im,dtype=float)
    rgb,al=a[...,:3],a[...,3]/255
    # ink colour: mean of the opaque pixels
    m=al>.5;col=rgb[m].mean(0)
    # 1 pressure: a tilted gradient + blotchy low-frequency noise
    r=np.random.default_rng(seed);ang=r.uniform(0,2*np.pi);yy,xx=np.mgrid[0:W,0:W]/W-.5
    grad=(np.cos(ang)*xx+np.sin(ang)*yy)          # -0.7..0.7
    press=np.clip(.92+.20*grad+.30*(noise(W,24,seed)-.5)+.12*(noise(W,8,seed+1)-.5),.5,1)
    # 2 bleed: soft spread of the ink edge
    blur=np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)),dtype=float)/255
    spread=np.maximum(al,np.clip(blur*1.25-.15,0,1)*.55)
    # 3 pooling: ink gathers at the rim of each shape (darker edge)
    inner=np.asarray(Image.fromarray((al*255).astype('uint8')).filter(ImageFilter.MinFilter(5)),dtype=float)/255
    rim=np.clip(al-inner,0,1)
    # 4 grain and missed spots
    g=noise(W,1,seed+2);fine=.78+.22*g
    miss=(noise(W,40,seed+3)>.9)&(noise(W,3,seed+4)>.45)
    A=spread*press*fine;A=np.where(miss,A*.25,A);A=np.clip(A*(1+.18*rim),0,1)
    # colour: slightly darker where ink is thick, lighter where thin; a little desaturation like real ink
    dens=np.clip(A,0,1)[...,None];c=col*(1.08-.16*dens);grey=c.mean(-1,keepdims=True);c=c*.9+grey*.1
    out=np.dstack([np.clip(c,0,255),A*255]).astype('uint8')
    Image.fromarray(out,'RGBA').save(dst,'WEBP',quality=78,method=6)
if __name__=='__main__':
    for i,(s,d) in enumerate(zip(sys.argv[1::2],sys.argv[2::2])):inkify(s,d,11+i*7)
