# 把 Gemini 線稿轉成連連看資料：外框路徑＋去掉外框的內部線稿。用法：python3 convert.py  → 產生 images.js
import cv2,numpy as np,base64,json,glob,os,sys
D=os.path.dirname(os.path.abspath(__file__));S=1200;K=S/400
OPEN={'lantern_fine':32,'lantern_easy':24,'magpie':16,'duck':16,'umbrella':12,'butterfly':10,'house_easy':16,'house_fine':14,'fish_easy':20,'pineapple_fine':17,'train_fine':20}   # 開運算半徑：比這更細的突出物（鬍鬚、流蘇繩）不列入外框，直接印出。可寫 id 或 id_版本
def b64(alpha):
    # 16 階透明度的黑色 WebP（無失真）
    from PIL import Image;import io
    a=(np.round(alpha/17)*17).astype(np.uint8);f=io.BytesIO();Image.merge('RGBA',[Image.new('L',a.shape[::-1])]*3+[Image.fromarray(a)]).save(f,'WEBP',lossless=True,quality=90,method=5)
    return 'data:image/webp;base64,'+base64.b64encode(f.getvalue()).decode()
def conv(path,name):
    g=cv2.imread(path,0);h,w=g.shape
    # 依主體裁切置中，留 9% 邊
    ys,xs=np.where(g<128);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max();side=int(max(x1-x0,y1-y0)/.84);cx,cy=(x0+x1)//2,(y0+y1)//2
    pad=side;G=cv2.copyMakeBorder(g,pad,pad,pad,pad,cv2.BORDER_CONSTANT,value=255);G=G[cy+pad-side//2:cy+pad-side//2+side,cx+pad-side//2:cx+pad-side//2+side]
    G=cv2.resize(G,(S,S),interpolation=cv2.INTER_AREA);ink=np.clip((215-G.astype(float))*1.5,0,255)
    b=(ink>90).astype(np.uint8);e=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1))
    # 以最大的連通物件找主體（排除外面的雜點）
    n,l,st,_=cv2.connectedComponentsWithStats(cv2.dilate(b,e(12)));k=1+st[1:,4].argmax();b0=b.copy();b[l!=k]=0
    c=cv2.morphologyEx(cv2.copyMakeBorder(b,20,20,20,20,cv2.BORDER_CONSTANT),cv2.MORPH_CLOSE,e(4));f=c.copy();cv2.floodFill(f,None,(0,0),2);m=(f!=2).astype(np.uint8)[20:-20,20:-20]
    ink[(l!=k)&(m==0)]=0;b=b0*((l==k)|(m>0)).astype(np.uint8)  # 主體內的小物件（眼睛、窗戶、籽）要留著
    r=OPEN.get(name,OPEN.get(name.split('_')[0],9));o=cv2.morphologyEx(m,cv2.MORPH_OPEN,e(r));n,l,st,_=cv2.connectedComponentsWithStats(o);o=(l==1+st[1:,4].argmax()).astype(np.uint8)
    o=(cv2.GaussianBlur(o*255.,(0,0),3)>127).astype(np.uint8);ct=max(cv2.findContours(o,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE)[0],key=cv2.contourArea)[:,0]
    # 外框線寬：從輪廓往內量墨線厚度的中位數
    din=cv2.distanceTransform(o,cv2.DIST_L2,5);dout=cv2.distanceTransform(1-o,cv2.DIST_L2,5);w_=next((t for t in range(3,24) if ((b>0)&(din>t)&(din<=t+1)).sum()/max(1,((din>t)&(din<=t+1)).sum())<.35),10)+3
    inner=ink.copy();inner[(o>0)&(din<=w_)]=0;inner[(o==0)&(dout<=4)]=0
    n,l,st,_=cv2.connectedComponentsWithStats((inner>60).astype(np.uint8))
    for i in range(1,n):
        if st[i,4]<40:inner[l==i]=0
    top=ct[:,1].argmin();ct=np.roll(ct,-top,0)[::4]/K
    d='M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in ct)+'Z'
    print(name,'band',w_,'area',round(o.mean(),2));M=cv2.dilate(m,e(8));mc=max(cv2.findContours(M,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)[0],key=cv2.contourArea);mc=cv2.approxPolyDP(mc,1.5,True)[:,0]/K
    ma='M'+'L'.join(f'{x:.0f} {y:.0f}' for x,y in mc)+'Z'
    return{'o':d,'m':ma,'inner':b64(inner),'full':b64(ink),'tn':b64(cv2.resize(ink,(200,200),interpolation=cv2.INTER_AREA)*1.0)}
out={}
for p in sorted(glob.glob(D+'/gemini-src/*.jpeg')):
    n=os.path.basename(p)[:-5];out[n]=conv(p,n)
bg={}
for p in sorted(glob.glob(D+'/gemini-bg/*.jpeg')):
    g=cv2.resize(cv2.imread(p,0),(1100,1100),interpolation=cv2.INTER_AREA);bg[os.path.basename(p)[:-5]]=b64(np.clip((225-g.astype(float))*1.5,0,255))
open(D+'/images.js','w').write('// 由 convert.py 產生，請勿手改\nconst ART='+json.dumps(out)+';\nconst BG='+json.dumps(bg)+';\n')
print({k:(len(v['inner'])//1024,len(v['full'])//1024) for k,v in out.items()})
print({k:len(v)//1024 for k,v in bg.items()})
