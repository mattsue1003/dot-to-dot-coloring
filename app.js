{
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const FF=`font-family="'PingFang TC','Microsoft JhengHei','Noto Sans TC','Noto Sans CJK TC','WenQuanYi Zen Hei',sans-serif"`;
const fields=['aud','n','seq','size','aid','lw','inner','bg','title','org','lead','mins','ppl','goals','note'],checks=['pS','p3','pF','pA','pL','pR'];
const preset=a=>({...AUD[a].set,aud:a,goals:AUD[a].goals.join('\n')});
let S={sel:['lantern_fine'],th:'全部',page:0,custom:[],title:'連連看・著色畫',org:'',lead:'',note:'',bg:'auto',pS:true,p3:false,pF:false,pA:true,pL:true,pR:true,...preset('elder')};
const KEY='dot-coloring-v3';
try{S.custom=JSON.parse(localStorage.getItem('dot-coloring-v2')||'{}').custom||[];Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch{}
if(window.claude?.hot?.data)Object.assign(S,window.claude.hot.data);
S.sel=S.sel.filter(i=>[...PICS,...S.custom].some(p=>p.id==i));
const noNum=s=>s=='dot'||s=='dash',plain=t=>noNum(S.seq)?NONUM.reduce((x,[a,b])=>x.replace(a,b),t):t,unplain=t=>NONUM.reduce((x,[a,b])=>x.replace(b,a),t);
const all=()=>[...PICS,...S.custom],nm=p=>p.lab||p.name;

/* ---- 取點 ---- */
const NS='http://www.w3.org/2000/svg',probe=document.createElementNS(NS,'svg');probe.setAttribute('style','position:absolute;width:0;height:0;visibility:hidden');document.body.append(probe);
const memo={},tmp=d=>{const p=document.createElementNS(NS,'path');p.setAttribute('d',d);probe.append(p);return p};
const samples=d=>{if(memo[d])return memo[d];const p=tmp(d),L=p.getTotalLength(),N=900,a=[];for(let i=0;i<N;i++){const q=p.getPointAtLength(L*i/N);a.push([q.x,q.y])}p.remove();return memo[d]={a,L}};
const center=d=>{const k='c'+d;if(!memo[k]){const p=tmp(d),b=p.getBBox();p.remove();memo[k]=[b.x+b.width/2,b.y+b.height/2]}return memo[k]};
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const segd=(p,a,b)=>{const x=b[0]-a[0],y=b[1]-a[1],l=x*x+y*y,t=l?Math.max(0,Math.min(1,((p[0]-a[0])*x+(p[1]-a[1])*y)/l)):0;return Math.hypot(p[0]-a[0]-t*x,p[1]-a[1]-t*y)};
const tolOf=p=>p.sty=='easy'?13:7; // 簡易版容許外形簡化多一點，點數才會少
// 從外框挑出 n 個點：先補偏離最大的地方，再補間距最長的地方；外形仍走樣時會自動多加幾點
function dots(d,n,size,cap,TOL=7){const key=[d,n,size,cap,TOL].join('|');if(memo[key])return memo[key];
 const {a}=samples(d),N=a.length,gap=Math.max(12,size*1.2);
 const mk=(i,j)=>{let m=0,k=-1;for(let t=i+1;t<j;t++){const e=segd(a[t],a[i],a[j%N]);if(e>m&&dist(a[t],a[i])>=gap&&dist(a[t],a[j%N])>=gap){m=e;k=t}}
  const len=dist(a[i],a[j%N]);if(m<1.5){const h=(i+j)>>1;k=dist(a[h],a[i])>=gap&&dist(a[h],a[j%N])>=gap?h:-1}return{i,j,m,k,s:m*4+len*.35}};
 let far=0,fd=0;a.forEach((p,i)=>{const e=dist(p,a[0]);if(e>fd){fd=e;far=i}});
 let seg=[mk(0,far),mk(far,N)];
 while(seg.length<cap){const bad=seg.filter(s=>s.k>=0);if(!bad.length)break;const w=Math.max(...bad.map(s=>s.m));if(seg.length>=n&&w<=TOL)break;
  const s=bad.reduce((p,q)=>w>TOL?(q.m>p.m?q:p):(q.s>p.s?q:p));seg.splice(seg.indexOf(s),1,mk(s.i,s.k),mk(s.k,s.j))}
 return memo[key]=seg.map(s=>a[s.i])}
// 沒有數字時點要密一點，才看得出該往哪裡連
const dotsOf=(p,o,b=bgOf(p,o))=>noNum(o.seq)?dots(p.o,o.hard?o.n:Math.max(o.n,36),8/(b?FIT:1),99,o.hard?7:5):dots(p.o,o.n,o.size/(b?FIT:1),SEQ[o.seq][1],tolOf(p));
const minDots=(p,size)=>dots(p.o,3,size/(S.bg=='none'?1:FIT),99,tolOf(p)).length;

/* ---- 圖 ---- */
const poly=P=>'M'+P.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z';
function labels(P,t,f){const n=P.length,out=[];let area=0;P.forEach((p,i)=>{const q=P[(i+1)%n];area+=p[0]*q[1]-q[0]*p[1]});const sg=area>0?1:-1;
 P.forEach((p,i)=>{const T=lab(t,i,n),w=T.length*f*(/[ㄅ-ㄦ]/.test(T)?1:.6),h=f*.8,a=P[(i+n-1)%n],b=P[(i+1)%n];
  let nx=sg*((b[1]-a[1])),ny=-sg*((b[0]-a[0])),l=Math.hypot(nx,ny)||1;nx/=l;ny/=l;let best,bc=1e9;
  for(let r=0;r<3;r++)for(let k=0;k<16;k++){const u=Math.cos(k*Math.PI/8),v=Math.sin(k*Math.PI/8),x=p[0]+u*(w/2+4+r*3+(i?0:4)),y=p[1]+v*(h/2+4.5+r*3+(i?0:4));
   let c=r*2.5-(u*nx+v*ny)*2.5;const bx=[x-w/2-1,y-h/2-1,x+w/2+1,y+h/2+1];
   if(bx[0]<2||bx[1]<2||bx[2]>398||bx[3]>398)c+=60;
   P.forEach((q,j)=>{if(q[0]>bx[0]-3&&q[0]<bx[2]+3&&q[1]>bx[1]-3&&q[1]<bx[3]+3)c+=40;
    const e=P[(j+1)%n];for(let s=1;s<12;s++){const X=q[0]+(e[0]-q[0])*s/12,Y=q[1]+(e[1]-q[1])*s/12;if(X>bx[0]&&X<bx[2]&&Y>bx[1]&&Y<bx[3]){c+=5;break}}});
   out.forEach(o=>{if(o.bx[0]<bx[2]&&o.bx[2]>bx[0]&&o.bx[1]<bx[3]&&o.bx[3]>bx[1])c+=40});
   if(c<bc){bc=c;best={x,y,T,bx}}}
  out.push(best)});return out}
let uid=0;
const FIT=.8; // 有背景時主體縮小，讓四周放得下場景
const scaled=(P,k)=>P.map(q=>[200+(q[0]-200)*k,204+(q[1]-200)*k]);
const bgOf=(p,o)=>{const b=o.bg=='auto'?AUTO[p.id]||'garden':o.bg;return BG[b]?b:''};
// mode: sheet 學習單 / full 完整線稿 / solve 解答。有 inner 的是 Gemini 線稿，沒有的是自己描的圖
function pic(p,mode,o){const b=mode=='solve'||!o.bg?'':bgOf(p,o),k=b?FIT:1,nn=noNum(o.seq),dash=o.seq=='dash',P0=mode=='full'||dash?null:dotsOf(p,o),P=P0&&(b?scaled(P0,k):P0),d=P?poly(P):p.o,lw=o.lw,id='m'+(++uid),tf=b?`transform="translate(${200-200*k} ${204-200*k}) scale(${k})"`:'';
 const im=u=>`<image href="${u}" width="400" height="400"/>`,g=(s,w,c='#222',m='')=>`<path d="${s}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round" ${m}/>`;
 let s='';
 // 背景：主體和數字周圍挖白，避免干擾找點
 if(b)s+=`<mask id="${id}" maskUnits="userSpaceOnUse" x="0" y="0" width="400" height="400"><rect width="400" height="400" fill="#fff"/><g ${tf}><path d="${p.m||p.o}" fill="#000" stroke="#000" stroke-linejoin="round" stroke-width="${mode=='full'?6:(nn?16:o.size*2+12)/k}"/></g></mask><g mask="url(#${id})" opacity="${mode=='full'?1:.75}">${im(BG[b])}</g>`;
 s+=`<g ${tf}>`;
 if(mode=='full')s+=p.full?im(p.full):g(p.o,3);
 else if(o.inner!='no')s+=p.inner?im(p.inner):'';
 if(!p.full&&(mode=='full'||o.inner!='no'))s+=(p.lines||[]).map(l=>g(l,lw)).join('');
 if(mode=='sheet'&&dash)s+=g(p.o,Math.max(1.8,lw)/k,'#333',`stroke-dasharray="${7/k} ${7/k}"`);
 s+='</g>';
 if(mode=='solve')s+=g(d,2.4,'#c92a2a');
 if(mode=='sheet'&&P&&o.aid=='full')s+=g(d,lw,'#999','stroke-dasharray="1 6"');
 if(mode=='sheet'&&P&&o.aid=='first')s+=g('M'+P.slice(0,4).map(q=>q.join(' ')).join('L'),lw,'#888','stroke-dasharray="1 6"');
 if(P){const L=nn?[]:labels(P,o.seq,o.size);s+=L.map((l,i)=>`<text x="${l.x.toFixed(1)}" y="${(l.y+o.size*.36).toFixed(1)}" font-size="${o.size}" text-anchor="middle" ${i?'':'font-weight="bold"'} fill="#111" stroke="#fff" stroke-width="4.5" paint-order="stroke">${l.T}</text>`).join('');
  const r=o.size>14||nn?3.6:2.8;s+=P.map((q,i)=>i||nn?`<circle cx="${q[0].toFixed(1)}" cy="${q[1].toFixed(1)}" r="${r}" fill="#111"/>`:star(q[0],q[1],r*2.3)).join('')}
 return s}
const star=(x,y,r)=>`<path fill="#111" d="M${Array.from({length:10},(_,i)=>{const a=i*Math.PI/5-Math.PI/2,k=i%2?r*.42:r;return(x+k*Math.cos(a)).toFixed(1)+' '+(y+k*Math.sin(a)).toFixed(1)}).join('L')}Z"/>`;
const place=(s,x,y,w)=>`<g transform="translate(${x} ${y}) scale(${w/400})">${s}</g>`;

/* ---- 紙張 ---- */
const T=(x,y,z,s,more='')=>`<text x="${x}" y="${y}" font-size="${z}" ${more}>${esc(s)}</text>`;
const page=(name,body)=>({name,svg:`<svg xmlns="${NS}" viewBox="0 0 210 297" ${FF} fill="#111"><rect width="210" height="297" fill="#fff"/>${body}</svg>`});
const cw=c=>/[ -~]/.test(c)?.56:1;
function wrap(s,z,w){const out=[];for(const para of String(s).split('\n')){let l='',n=0;for(const c of para){const k=cw(c)*z;if(n+k>w&&!'，。、；：！？）」…'.includes(c)){let carry='';while(l&&'（「'.includes(l.at(-1))){carry=l.at(-1)+carry;l=l.slice(0,-1)}out.push(l);l=carry;n=[...carry].length*z}l+=c;n+=k}out.push(l)}return out}
const foot=()=>S.org?T(196,290,3.2,S.org,'text-anchor="end" fill="#555"'):'';
const opt=()=>({n:+S.n,size:+S.size,seq:S.seq,aid:S.aid,lw:+S.lw,inner:S.inner,bg:S.bg});
function sheet(p,o,mark){const nn=noNum(o.seq),N=nn?0:dotsOf(p,o).length,a=nn?'':lab(o.seq,0,N),z=nn?'':lab(o.seq,N-1,N);
 let b=T(14,22,8,S.title||'連連看・著色畫','font-weight="bold"')+(mark?T(196,14,4,mark,'text-anchor="end"'):'');
 b+=T(14,33,4.6,'姓名：')+T(118,33,4.6,'日期：')+'<path d="M28 34H110M132 34H196" stroke="#111" stroke-width=".3"/>';
 b+=T(14,43.5,4.8,o.seq=='dash'?'1. 沿著虛線描出外框，看看是什麼圖案。':nn?`1. ${o.aid=='first'?'從有虛線的地方開始':'選一個點開始'}，沿著外框一點接一點，最後連回起點。`:`1. 從星星 ${a} 開始，依序連到 ${z}，最後連回星星。`)+T(14,51,4.8,`2. ${o.seq=='dash'?'描':'連'}好後，塗上您喜歡的顏色。`.replace('您',/kid|low|high/.test(S.aud)?'你':'您'));
 b+=place(pic(p,'sheet',o),8,56,194);
 b+=T(14,276,5,'我連出來的是：')+'<path d="M50 277.5H110" stroke="#111" stroke-width=".3"/>'+foot();
 return page('學習單：'+nm(p)+(mark?'（'+mark+'）':''),b)}
function colorPage(p){return page('完整著色頁：'+nm(p),T(14,22,8,S.title||'連連看・著色畫','font-weight="bold"')+T(14,33,4.6,'姓名：')+T(118,33,4.6,'日期：')+'<path d="M28 34H110M132 34H196" stroke="#111" stroke-width=".3"/>'+place(pic(p,'full',opt()),8,46,194)+T(14,262,5,'我最喜歡的顏色是：')+'<path d="M60 263.5H130" stroke="#111" stroke-width=".3"/>'+foot())}
function answer(p){const o=opt();let b=T(14,22,7,p.name+'：完整圖與解答','font-weight="bold"');
 b+=T(14,32,4.4,'完整線稿（可影印給跳過連線、直接著色的參與者）')+place(pic(p,'full',{...o,bg:''}),45,36,120);
 b+=T(14,168,4.4,'連線解答（紅線）')+place(pic(p,'solve',o,1),50,171,110)+foot();return page('解答：'+nm(p),b)}
// 兒童對象：稱呼改成「你」，需要長輩回憶的提問換成孩子答得出來的
// 同一種圖案選了兩個版本時，教案合併成一份
const sibs=p=>p.kind?S.sel.map(i=>all().find(q=>q.id==i)).filter(q=>q?.kind==p.kind):[p],first=p=>sibs(p)[0]?.id==p.id||sibs(p).length<2;
function lesson(p){const G=sibs(p).length>1?sibs(p):[p];const kid=/kid|low|high/.test(S.aud);if(kid)p={...p,q:p.q.map(x=>/小時候|車掌|養鴨|以前|想念|您家包/.test(x)?'你想把它塗成什麼顏色？為什麼？':x.replace(/您/g,'你'))};const A=AUD[S.aud],o=opt(),nn=noNum(S.seq),dash=S.seq=='dash',N=dotsOf(p,o).length,M=Math.max(20,+S.mins||40),t=[.15,.1,.3,0,.15].map(k=>Math.max(3,Math.round(M*k)));t[3]=0;t[3]=M-t.reduce((x,y)=>x+y);
 const aid={none:'不提示',first:'前三段虛線',full:'全程虛線描線'}[S.aid];
 return{title:`${p.name}連連看著色畫活動教案`,info:[['對象',A.name],['時間',M+' 分鐘'],['人數',(S.ppl||'')+' 人'],['帶領者',S.lead||'＿＿＿＿'],['難度',dash?(G.length>1?'':p.ver?`著色${p.ver}，`:'')+'沒有數字，沿虛線描外框':`${G.length<2&&p.ver?`著色${p.ver}，`:''}${G.length>1?G.map(q=>`${q.ver} ${dotsOf(q,o).length}`).join('、'):N} 點，${nn?'沒有數字':SEQ[S.seq][0].replace(/（.*/,'')}，${aid}`],['背景',[...new Set(G.map(q=>BGN[bgOf(q,o)]||'無'))].join('、')]],
 goals:S.goals.split('\n').filter(x=>x.trim()),
 prep:`學習單每人 1 張（多印 2 張備用）、解答頁 1 張、鉛筆或簽字筆、橡皮擦、彩色筆、色鉛筆或蠟筆 8 色以上。`,
 lead:plain(A.lead),
 flow:[['暖身',t[0],p.warm+(p.q[0]?`再問：「${p.q[0]}」`:'')],['說明示範',t[1],dash?'發下學習單，先不說出答案。示範沿著虛線慢慢描一小段，並提醒描完一圈回到起點。':nn?'發下學習單，先不說出答案。示範選一個點開始，沿著外框找最近的下一個點，連前三個點，並提醒最後要連回起點。':'發下學習單，先不說出答案。示範找到星星起點，連前三個點，並提醒最後要連回起點。'],['連連看',t[2],(dash?'參與者沿著虛線描出外框，':nn?'參與者沿著外框連線，':'參與者依序連線，')+'帶領者巡視協助。連到一半時請大家猜猜是什麼圖案，完成後一起揭曉。'],['著色',t[3],'請參與者自選顏色，先塗大區塊再塗小區塊，不必全部塗滿。'+(p.fact?`邊塗邊介紹：${p.fact}`:'')],['分享收拾',t[4],'邀請 3 到 5 位展示作品，說說選色的想法。貼上展示牆後，一起收拾畫具。']],
 q:p.q,adapt:[['需要協助時',plain(A.easy)],['想要挑戰時',plain(A.hard)]],care:A.care,note:S.note.trim()}}
function lessonPages(p){for(const h of[6.6,6.2,5.8,5.35]){const r=lessonFit(p,h);if(r.length==1||h==5.35)return r}}
function lessonFit(p,H){const L=lesson(p),pg=[];let b='',y=0;const Z=3.8,W=182;
 const flush=()=>{pg.push(b);b='';y=22},need=h=>{if(y+h>286)flush()};
 const para=(s,x=14,w=W)=>wrap(s,Z,w).forEach(l=>{need(H);b+=T(x,y,Z,l);y+=H});
 const head=s=>{y+=H*.35;need(14);b+=`<rect x="14" y="${y-4.6}" width="2" height="5.6" fill="#c92a2a"/>`+T(18.5,y,4.8,s,'font-weight="bold"');y+=H+1.6};
 y=24;b+=T(14,y,7.4,L.title,'font-weight="bold"');y+=11;
 for(let i=0;i<6;i+=2){[0,1].forEach(j=>{const[a,v]=L.info[i+j];b+=T(14+j*100,y,Z,a+'：','font-weight="bold"')+T(14+j*100+[...a].length*Z+4.5,y,Z,v)});y+=H}
 head('活動目標');L.goals.forEach((g,i)=>para(`${i+1}. ${g}`));
 head('準備材料');para(L.prep);head('帶領重點');para(L.lead);
 head('活動流程');y+=1.2;L.flow.forEach(([a,m,s])=>{const ls=wrap(s,Z,W-48),h=ls.length*H+3;need(h);b+=`<path d="M14 ${y-5.4}H196" stroke="#999" stroke-width=".25"/>`+T(14,y,Z,a,'font-weight="bold"')+T(38,y,Z,m+' 分鐘');ls.forEach((l,i)=>b+=T(62,y+i*H,Z,l));y+=h});
 if(L.q.length){head('引導提問');L.q.forEach((g,i)=>para(`${i+1}. ${g}`))}
 head('難度調整');L.adapt.forEach(([a,s])=>para(a+'：'+s));head('注意事項');L.care.forEach((g,i)=>para(`${i+1}. ${g}`));
 if(L.note){head('補充說明');para(L.note)}pg.push(b);
 return pg.map((x,i)=>page('教案：'+(sibs(p).length>1?p.name:nm(p))+(pg.length>1?`（${i+1}/${pg.length}）`:''),x+foot()))}
function record(){const n=Math.min(20,Math.max(8,+S.ppl||10)),cols=[['姓名',32],[noNum(S.seq)?'連線描繪':'依序連線',22],['握筆著色',22],['專注參與',22],['互動分享',22],['觀察備註',62]],h=Math.min(13,200/n),y0=62,tot=Math.ceil((+S.ppl||10)/20),out=[];
 for(let g=0;g<tot;g++){let b=T(14,22,7.4,'連連看著色畫觀察紀錄表','font-weight="bold"')+T(14,33,4.2,`單位：${S.org||'＿＿＿＿＿＿'}　帶領者：${S.lead||'＿＿＿＿'}　日期：＿＿＿＿＿＿`);
 b+=T(14,42,4,'3 獨立完成　2 口頭或手勢提示　1 需要動手協助　0 今天沒有參與')+T(14,49,4,'分數用來和自己的上一次比較，不做為參與者之間的排名。');
 let x=14;cols.forEach(([c,w])=>{b+=T(x+w/2,y0-2.2,4.1,c,'text-anchor="middle" font-weight="bold"');x+=w});
 let d='';for(let i=0;i<=n;i++)d+=`M14 ${y0+i*h}H196`;x=14;[0,...cols.map(c=>c[1])].forEach(w=>{x+=w;d+=`M${x} ${y0-8}V${y0+n*h}`});
 b+=`<path d="${d}M14 ${y0-8}H196" stroke="#111" stroke-width=".3" fill="none"/>`+T(14,274,4.2,'下次調整：')+'<path d="M36 275H196" stroke="#111" stroke-width=".3"/>'+foot();out.push(page('觀察紀錄表'+(tot>1?`（${g+1}/${tot}）`:''),b))}return out}
function build(){const out=[],o=opt(),ps=S.sel.map(i=>all().find(p=>p.id==i)).filter(Boolean);
 for(const p of ps){if(S.pS){if(S.p3&&noNum(o.seq))out.push(sheet(p,{...o,seq:'dash',lw:2.4},'A 描線'),sheet(p,{...o,seq:'dot'},'B 標準'),sheet(p,{...o,seq:'dot',n:12,hard:1,aid:'none',inner:'no'},'C 挑戰'));else if(S.p3){const big=Math.min(16,Math.max(12,o.size+(o.size<12?3:4)));out.push(sheet(p,{...o,n:Math.max(8,Math.round(o.n*.6)),size:big,aid:'full',lw:2.4},'A 描線'),sheet(p,o,'B 標準'),sheet(p,{...o,n:Math.round(o.n*1.6),size:9,aid:'none'},'C 挑戰'))}else out.push(sheet(p,o))}
  if(S.pF)out.push(colorPage(p));
  if(S.pA)out.push(answer(p));if(S.pL&&first(p))out.push(...lessonPages(p))}
 if(S.pR&&ps.length)out.push(...record());return out}

/* ---- 介面 ---- */
let pages=[];const say=t=>$('msg').textContent=t;
function show(){S.page=Math.max(0,Math.min(S.page,pages.length-1));const p=pages[S.page];$('paper').innerHTML=p?p.svg:'';$('pn').textContent=p?`${p.name}　${S.page+1} / ${pages.length}`:'請選擇圖案與頁面';$('prev').disabled=S.page<1;$('next').disabled=S.page>=pages.length-1;$('pdf').disabled=$('prt').disabled=!pages.length}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
function draw(){pages=build();show();const p=all().find(q=>q.id==S.sel.at(-1));const nn=noNum(S.seq),dash=S.seq=='dash';$('size').disabled=nn;$('aid').disabled=$('n').disabled=dash;const N=p?dotsOf(p,opt()).length:0;$('nv').textContent=dash?'只印虛線，不印點':nn&&p?`${N} 點（沒有數字時，至少約 36 點才好辨認）`:S.n+' 點'+(p&&N!=S.n?`（${nm(p)}實際 ${N} 點，${N>S.n?'自動補點以保持外形':'再多會太擠或超過順序上限'}）`:'');save()}
function tiles(){const L=all(),th=['全部',...new Set(L.map(p=>p.th))];if(!th.includes(S.th))S.th='全部';$('themes').innerHTML=th.map(t=>`<button data-t="${t}" aria-pressed="${t==S.th}">${t}</button>`).join('');
 const G={};L.filter(p=>S.th=='全部'||p.th==S.th).forEach(p=>(G[p.kind||p.id]??=[]).push(p));
 $('pics').innerHTML=Object.values(G).map(g=>`<div class="kind" role="group" aria-label="${esc(g[0].name)}"><h3>${esc(g[0].name)}</h3><div>${g.map(p=>`<button data-p="${p.id}" aria-pressed="${S.sel.includes(p.id)}" aria-label="${esc(nm(p))}">${p.tn?`<img src="${p.tn}" alt="" width="200" height="200">`:`<svg viewBox="0 0 400 400" aria-hidden="true">${pic(p,'full',{lw:3})}</svg>`}<span>${p.ver||'自己描的'}</span>${noNum(S.seq)?'':`<small>${minDots(p,+S.size)} 點起</small>`}</button>`).join('')}</div></div>`).join('')+(S.custom.length&&(S.th=='全部'||S.th=='自己描的')?'<button id="delc">刪除自己描的圖</button>':'');chosen()}
const verOf=()=>{const v=new Set(S.sel.map(i=>all().find(p=>p.id==i)?.sty).filter(Boolean));return v.size>1?'both':[...v][0]||''};
const chosen=()=>{$('ver').value=verOf();$('ver').disabled=!verOf();const n=S.sel.map(i=>all().find(p=>p.id==i)).filter(Boolean).map(nm);$('cho').textContent=n.length?`已選 ${n.length} 張：${n.join('、')}`:'還沒有選圖案';$('clrs').hidden=!n.length;$('rec').textContent=`${AUD[S.aud].name}建議從${AUD[S.aud].sty=='easy'?'簡易版':'精緻版'}開始，也可以兩種都印，讓參與者自己挑。`};
function form(){fields.forEach(f=>$(f).value=S[f]);checks.forEach(f=>$(f).checked=S[f])}
$('aud').innerHTML=Object.entries(AUD).map(([k,a])=>`<option value="${k}">${a.name}</option>`).join('');
$('bg').innerHTML='<option value="auto">自動搭配圖案</option><option value="none">無背景</option>'+[['簡易背景',k=>BGE.includes(k)],['精緻背景',k=>!BGE.includes(k)]].map(([t,f])=>`<optgroup label="${t}">${Object.entries(BGN).filter(([k])=>f(k)).map(([k,a])=>`<option value="${k}">${a}</option>`).join('')}</optgroup>`).join('');
$('seq').innerHTML=[['有數字或符號',k=>!noNum(k)],['沒有數字',noNum]].map(([t,f])=>`<optgroup label="${t}">${Object.entries(SEQ).filter(([k])=>f(k)).map(([k,a])=>`<option value="${k}">${a[0]}</option>`).join('')}</optgroup>`).join('');
fields.forEach(f=>$(f).addEventListener('input',()=>{if(f=='aud'){const q=S.seq;Object.assign(S,preset($('aud').value));if(noNum(q)){S.seq=q;S.goals=plain(S.goals)}form();tiles()}else{S[f]=$(f).value;if(f=='seq'){S.goals=plain(unplain(S.goals));form()}if(f=='size'||f=='bg'||f=='seq')tiles()}draw()}));
checks.forEach(f=>$(f).addEventListener('change',()=>{S[f]=$(f).checked;if(f=='p3'&&S.p3)S.pS=$('pS').checked=true;draw()}));
$('themes').addEventListener('click',e=>{const b=e.target.closest('button');if(b){S.th=b.dataset.t;tiles();save()}});
let del=0;
$('pics').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.id=='delc'){if(!del){del=1;b.textContent='再按一次確認刪除';return}del=0;S.sel=S.sel.filter(i=>!S.custom.some(c=>c.id==i));S.custom=[];if(!S.sel.length)S.sel=['lantern_fine'];S.th='全部'}
 else{del=0;const i=b.dataset.p;if(S.sel.includes(i))S.sel=S.sel.filter(x=>x!=i);else S.sel.push(i);}
 tiles();pages=build();if(b.dataset.p&&S.sel.includes(b.dataset.p)){const m=nm(all().find(p=>p.id==b.dataset.p)),k=pages.findIndex(p=>p.name.includes('：'+m));if(k>=0)S.page=k}draw()});
$('ver').addEventListener('input',()=>{const v=$('ver').value,out=[];S.sel.forEach(i=>{const p=all().find(q=>q.id==i);(p?.kind?(v=='both'?['easy','fine']:[v]).map(k=>p.kind+'_'+k):[i]).forEach(x=>out.includes(x)||out.push(x))});S.sel=out;S.page=0;tiles();draw()});
$('clrs').onclick=()=>{S.sel=[];S.page=0;tiles();draw()};
$('see').onclick=()=>$('view').scrollIntoView();
$('prev').onclick=()=>{S.page--;show();save()};$('next').onclick=()=>{S.page++;show();save()};

/* ---- PDF：每頁轉成圖片後組成 A4 PDF ---- */
async function raster(svg){const W=1736,H=2455,im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.replace('<svg ',`<svg width="${W}" height="${H}" `));await im.decode();const c=document.createElement('canvas');c.width=W;c.height=H;c.getContext('2d').drawImage(im,0,0,W,H);const b=await new Promise(r=>c.toBlob(r,'image/jpeg',.9));c.width=0;return{W,H,d:new Uint8Array(await b.arrayBuffer())}}
async function makePdf(tick){const enc=new TextEncoder(),out=[],off=[];let len=0;const put=x=>{const u=typeof x=='string'?enc.encode(x):x;out.push(u);len+=u.length},obj=(i,...a)=>{off[i]=len;put(i+' 0 obj\n');a.forEach(put);put('\nendobj\n')};
 put('%PDF-1.4\n');const n=pages.length;obj(1,'<</Type/Catalog/Pages 2 0 R>>');obj(2,`<</Type/Pages/Count ${n}/Kids[${pages.map((_,i)=>3+i*3+' 0 R').join(' ')}]>>`);
 for(let i=0;i<n;i++){tick(i+1,n);const r=await raster(pages[i].svg),k=3+i*3,cs='q 595.28 0 0 841.89 0 0 cm /I Do Q';
  obj(k,`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595.28 841.89]/Resources<</XObject<</I ${k+2} 0 R>>>>/Contents ${k+1} 0 R>>`);obj(k+1,`<</Length ${cs.length}>>stream\n${cs}\nendstream`);
  obj(k+2,`<</Type/XObject/Subtype/Image/Width ${r.W}/Height ${r.H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${r.d.length}>>stream\n`,r.d,'\nendstream')}
 const x=len,c=off.length;put(`xref\n0 ${c}\n0000000000 65535 f \n`+off.slice(1).map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+`trailer<</Size ${c}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);return new Blob(out,{type:'application/pdf'})}
const hosted=()=>!!window.claude?.use;
$('pdf').onclick=async()=>{const b=$('pdf');b.disabled=true;try{const blob=await makePdf((i,n)=>say(`正在製作第 ${i} / ${n} 頁`)),name='連連看著色畫教案.pdf';
 if(hosted()){const d=await window.claude.use('downloads');if(!d){say('這個檢視方式不能下載。請登入 Claude 後開啟，或改用離線版檔案。');return}await d.save({filename:name,data:blob})}
 else{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),6e4)}
 say(`PDF 已完成，共 ${pages.length} 頁。列印時請選 A4、實際大小。`)}catch(e){say('沒有下載成功，請再按一次「下載 PDF」。')}finally{b.disabled=false}};
if(!hosted()&&self===top){$('prt').hidden=false;$('prt').onclick=()=>{$('print').innerHTML=pages.map(p=>p.svg).join('');print()}}
$('copy').onclick=async()=>{const t=S.sel.map(i=>all().find(p=>p.id==i)).filter(Boolean).filter(first).map(p=>{const L=lesson(p),n=a=>a.map((x,i)=>`${i+1}. ${x}`).join('\n');return`${L.title}\n\n${L.info.map(i=>i.join('：')).join('\n')}\n\n活動目標\n${n(L.goals)}\n\n準備材料\n${L.prep}\n\n帶領重點\n${L.lead}\n\n活動流程\n${L.flow.map(f=>`${f[0]}（${f[1]} 分鐘）：${f[2]}`).join('\n')}${L.q.length?'\n\n引導提問\n'+n(L.q):''}\n\n難度調整\n${L.adapt.map(a=>a.join('：')).join('\n')}\n\n注意事項\n${n(L.care)}${L.note?'\n\n補充說明\n'+L.note:''}`}).join('\n\n──────────\n\n');
 try{await navigator.clipboard.writeText(t);say('教案文字已複製，可以貼到 Word 或 Google 文件修改。')}catch{say('瀏覽器不允許複製，請改用下載 PDF。')}};

/* ---- 自己描圖 ---- */
let D={o:[],s:[],img:'',m:'O',log:[]},cur=null;
const line=a=>'M'+a.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L');
const pad=()=>{$('pad').innerHTML=(D.img?`<image href="${D.img}" width="400" height="400" opacity=".55"/>`:'')+`<g fill="none" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${D.s.map(a=>`<path d="${line(a)}" stroke="#2b6cff"/>`).join('')}${D.o.length?`<path d="${line(D.o)}${D.o.length>2?'Z':''}" stroke="#c92a2a"/>`:''}</g>`+D.o.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="${i?4:7}" fill="#c92a2a"/>`).join('');$('mO').setAttribute('aria-pressed',D.m=='O');$('mI').setAttribute('aria-pressed',D.m=='I');$('dm').textContent=`外框 ${D.o.length} 點，內部線條 ${D.s.length} 筆`};
const at=e=>{const r=$('pad').getBoundingClientRect(),k=v=>Math.max(6,Math.min(394,v));return[k((e.clientX-r.left)/r.width*400),k((e.clientY-r.top)/r.height*400)]};
$('trace').onclick=()=>{pad();$('dlg').showModal()};$('no').onclick=()=>$('dlg').close();
$('mO').onclick=()=>{D.m='O';pad()};$('mI').onclick=()=>{D.m='I';pad()};
$('undo').onclick=()=>{const k=D.log.pop();if(k)D[k].pop();pad()};$('clr').onclick=()=>{D.o=[];D.s=[];D.log=[];pad()};
$('pad').addEventListener('pointerdown',e=>{e.preventDefault();const p=at(e);if(D.m=='O'){D.o.push(p);D.log.push('o')}else{cur=[p];D.s.push(cur);D.log.push('s');$('pad').setPointerCapture(e.pointerId)}pad()});
$('pad').addEventListener('pointermove',e=>{if(cur){const p=at(e);if(dist(p,cur.at(-1))>4){cur.push(p);pad()}}});
['pointerup','pointercancel'].forEach(t=>$('pad').addEventListener(t,()=>cur=null));
$('file').onchange=async e=>{const f=e.target.files[0];if(!f)return;try{const u=URL.createObjectURL(f),im=new Image();im.src=u;await im.decode();const c=document.createElement('canvas');c.width=c.height=800;const k=Math.min(800/im.width,800/im.height),x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,800,800);x.drawImage(im,(800-im.width*k)/2,(800-im.height*k)/2,im.width*k,im.height*k);D.img=c.toDataURL('image/jpeg',.8);URL.revokeObjectURL(u);pad()}catch{$('dm').textContent='這個檔案打不開，請改用 JPG 或 PNG 圖片。'}};
$('ok').onclick=()=>{if(D.o.length<8){$('dm').textContent=`外框至少要 8 點，目前 ${D.o.length} 點。`;return}
 const p={id:'my'+Date.now(),name:$('cn').value.trim()||'我的圖案',th:'自己描的',o:line(D.o)+'Z',lines:D.s.filter(a=>a.length>1).map(line),fact:'',q:['這個圖案讓您想到什麼？','您在哪裡看過它？','您想替它加上什麼？'],warm:'轉動手腕、伸展手指，各做五次。'};
 S.custom.push(p);S.sel=[p.id];S.page=0;S.th='全部';D={o:[],s:[],img:'',m:'O',log:[]};$('cn').value='';$('file').value='';$('dlg').close();tiles();draw()};

window.claude?.hot?.snapshot?.(()=>S);
form();tiles();draw();
window.__t={S,PICS,pic,dots,pages:()=>pages,draw,form,tiles,makePdf,opt};
}
