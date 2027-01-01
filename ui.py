# 網頁的色鉛筆素材：gemini-ui/banner.jpeg、swatch.jpeg → ui.css（內嵌圖片）
import cv2,numpy as np,base64,io,os
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))
def uri(im,q=80):
    f=io.BytesIO();im.save(f,'WEBP',quality=q,method=6);print(im.size,len(f.getvalue())//1024,'KB');return 'url(data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()+')'
def cut(bgr):
    # 紙色去背：越接近紙色越透明
    a=bgr.astype(float);paper=np.array([242,246,247.]);al=np.clip((np.abs(paper-a).max(2)-8)/60,0,1)[...,None]
    c=np.clip((a-paper*(1-al))/np.maximum(al,.05),0,255);return Image.fromarray(np.dstack([c[...,::-1],al*255]).astype(np.uint8),'RGBA')
b=cv2.imread(D+'/gemini-ui/banner.jpeg');h,w=b.shape[:2]
st=b[int(h*.645):];v={'banner':uri(cut(cv2.resize(st,(1800,round(1800*st.shape[0]/w)),interpolation=cv2.INTER_AREA)),82)}
# 紙張紋理：鏡射成可無縫重複，對比壓低
t=cv2.resize(cv2.medianBlur(b,9)[200:700,1200:1800],(300,250),interpolation=cv2.INTER_AREA).astype(float);t-=cv2.GaussianBlur(t,(0,0),20);t=np.clip(np.array([240,247,250])+t*2.2,0,255).astype(np.uint8);t=np.hstack([t,t[:,::-1]]);t=np.vstack([t,t[::-1]])
v['paper']=uri(Image.fromarray(t[...,::-1]),70)
s=cv2.imread(D+'/gemini-ui/swatch.jpeg');H,W=s.shape[:2]
for i,n in enumerate(['yellow','red','blue','green','purple','orange']):
    r,c=divmod(i,3);k=s[int(H*(.12+.425*r)):int(H*(.46+.425*r)),int(W*(.055+.308*c)):int(W*(.325+.308*c))]
    v[n]=uri(cut(cv2.resize(k,(420,round(420*k.shape[0]/k.shape[1])),interpolation=cv2.INTER_AREA)),70)
# 鉛筆線外框（九宮格）：兩道略微抖動、有顆粒的線
def frame(rgb,seed,wd):
    g=np.random.default_rng(seed);N=360;a=np.zeros((N,N),np.uint8);R=26
    for off in(0,3):
        P=[]
        def arc(cx,cy,s0):
            for q in np.linspace(s0,s0+90,14):P.append((cx+R*np.cos(np.radians(q)),cy+R*np.sin(np.radians(q))))
        m=12+off;arc(N-m-R,m+R,-90);arc(N-m-R,N-m-R,0);arc(m+R,N-m-R,90);arc(m+R,m+R,180);P=np.array(P)
        P=np.vstack([P,P[:1]]);Q=np.vstack([np.linspace(P[i],P[i+1],max(2,int(np.hypot(*(P[i+1]-P[i]))/9))) for i in range(len(P)-1)])
        j=np.convolve(g.normal(0,2.2,len(Q)+4),np.ones(5)/5,'valid');Q=Q+np.stack([j,np.roll(j,7)],1)
        cv2.polylines(a,[np.round(Q*16).astype(np.int32)],True,255,wd,cv2.LINE_AA,4)
    n=cv2.GaussianBlur(g.random((N,N)),(0,0),.8);n=(n-n.min())/(n.max()-n.min());al=a*np.clip(n*2.3-.35,.12,1)
    return Image.fromarray(np.dstack([np.full((N,N),c) for c in rgb]+[al]).astype(np.uint8),'RGBA')
v['line']=uri(frame((122,114,104),3,3),75);v['linehot']=uri(frame((201,60,52),5,8),75)
open(D+'/ui.css','w').write('/* 由 ui.py 產生 */\n:root{'+';'.join(f'--{k}:{x}' for k,x in v.items())+'}\n')
