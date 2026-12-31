{
const $=i=>document.getElementById(i),J=i=>JSON.parse($(i).textContent);
const store={get(k,d){try{return JSON.parse(localStorage.getItem('sudoku.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('sudoku.'+k,JSON.stringify(v))}catch{}}};
/*<L*/
/*LOGIC*/
/*L>*/
/*LANG*/
// ───────── 상태 ─────────
// G.k 판의 종류, G.p 문제, G.cg 합 묶음, G.v 지금 판, G.n 메모(비트), G.full 메모를 모두 채워 두었는가, G.log [칸,숫자,밀리초,틀림,(1 힌트, 2 함께 푸는 사람)]
// G.net 함께 푸는 판의 이름, G.co 한 판을 나눠 푸는가. V는 복기 화면, T는 강의, H는 떠 있는 힌트, NOTE는 잠깐 보여 줄 말
const VERSION='2.0.0';
const BANK=J('bank'),ART=J('art'),ANIM=J('animals');let G=null,SOL=null,sel=null,hot=0,noteOn=false,H=null,V=null,T=null,held=null,paused=false,fresh=null,flash=[],undoS=[],redoS=[],tick=0,NOTE='',M=26,C=948/9,GEO=['',null];
const opt=Object.assign({check:true,peer:true,same:true,auto:true,first:false,clock:true,sound:true,vib:true,big:false,pics:false,skday:false,skin:'paper',lang:''},store.get('opt',{}));
const calm=matchMedia('(prefers-reduced-motion:reduce)'),blank=n=>Array(n).fill(0),KINDS=['','mini','pic','x','killer'],multi=new Set;
function geo(k,cg){k=k||'';cg=cg||null;if(GEO[0]!==k||GEO[1]!==cg){GEO=[k,cg];setGeo(k,cg)}C=(1000-2*M)/N}
const inGeo=(k,cg,f)=>{const a=GEO;geo(k,cg);try{return f()}finally{geo(...a)}};
const solOf=g=>{geo(g.k,g.cg);return solve(parse81(g.p)).sol};
const today=(d=new Date)=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const given=c=>G.mode!='edit'&&G.p[c]!='0',wrongAt=c=>SOL&&G.v[c]&&G.v[c]!=SOL[c],playing=()=>G.mode=='play'&&!G.done&&!T&&!V;
const save=()=>{if(G&&(G.mode=='play'||G.mode=='edit')&&!T)store.set('game',G)};
const day=(d,o={month:'numeric',day:'numeric'})=>{try{return new Intl.DateTimeFormat(HTMLL[L]||L,o).format(d)}catch{return today(d).slice(5)}},dayOf=s=>new Date(...s.split('-').map((x,i)=>x-(i==1)));
const title=()=>G.mode=='edit'?t('edit'):G.day?`${t('daily')} ${day(dayOf(G.day))}`:`${G.k?t('k.'+G.k)+' · ':''}${lvn(G.lv)}`;

// ───────── 새 문제 ─────────
// 뒤에서 쉬지 않고 새 문제를 만들어 몇 개씩 쟁여 둔다. 아직 없으면 바탕 문제를 섞어 낸다
let W=null,busy=new Set;const stockKey=(k,lv)=>k+'/'+lv;
function refill(k,lv){if(!LVS[k]?.includes(lv))return;const key=stockKey(k,lv);if(busy.has(key)||(store.get('stock',{})[key]||[]).length>2)return;
  try{if(!W){const s=$('app').textContent,a=s.indexOf('/*<L*'+'/'),b=s.indexOf('/*L>*'+'/');W=new Worker(URL.createObjectURL(new Blob([s.slice(a,b)+'\nonmessage=e=>{const[k,lv,s]=e.data;postMessage([k,lv,make(k,lv,rng(s),25000)])}'],{type:'text/javascript'})));
      W.onmessage=e=>{const[k,lv,x]=e.data,key=stockKey(k,lv);busy.delete(key);if(!x)return;const s=store.get('stock',{});(s[key]??=[]).push(x.cg?[x.p,x.cg]:x.p);store.set('stock',s);if(s[key].length<3)refill(k,lv)};W.onerror=()=>{W=null;busy=new Set(['off'])}}
    if(busy.has('off'))return;busy.add(key);W.postMessage([k,lv,crypto.getRandomValues(new Uint32Array(1))[0]|0])}catch{busy.add('off')}}
const fromBank=(k,lv,rnd)=>inGeo(k,null,()=>{const a=BANK[k][lv],x=a[rnd()*a.length|0],s=Array.isArray(x)?shuffle(x[0],x[1],rnd):shuffle(x,null,rnd);return{k,lv,...s}});
function pick(k,lv){const s=store.get('stock',{}),key=stockKey(k,lv),x=s[key]?.shift();let o;if(x){store.set('stock',s);o=inGeo(k,null,()=>({k,lv,...(Array.isArray(x)?shuffle(x[0],x[1],Math.random):shuffle(x,null,Math.random))}))}else o=fromBank(k,lv,Math.random);setTimeout(()=>refill(k,lv),1500);return o}
// 오늘의 문제는 날짜로 정해져 모두에게 같다. 날마다 쉬움, 보통, 어려움 셋이 나온다
const DAYLV=[2,5,8];function daily(d,lv){const[y,m,x]=d.split('-').map(Number);return fromBank('',lv,rng(y*10000+m*100+x+lv*31337))}
const dayDone=d=>{const D=store.get('days',{});return DAYLV.filter(l=>D[d+'/'+l]).length};
const dayRow=d=>{const D=store.get('days',{}),n=DAYLV.find(l=>!D[d+'/'+l]);return DAYLV.map(l=>`<button data-day="${d}" data-lv="${l}" class="${l==n?'go':''}"><b>${t('lv'+l)}</b><small>${D[d+'/'+l]?'✓ '+clock(D[d+'/'+l]):l+' / 10'}</small></button>`).join('')};
function begin(o,stay){keep();G={v:1,mode:'play',id:Date.now().toString(36)+(Math.random()*1e3|0),...o,k:o.k||''};SOL=solOf(G);G.v=parse81(o.p);G={...G,n:blank(NC),full:false,log:[],t:0,miss:0,hints:0,done:0,at:Date.now()};if(G.co)G.w={};reset();store.set('last',[G.k,G.lv]);save();draw();tock();if(!stay)show('play')}
const lastPick=()=>{const l=store.get('last',['',2]),k=Array.isArray(l)?l[0]:'',lv=Array.isArray(l)?l[1]:l;return[k,LVS[k]?.includes(lv)?lv:LVS[k]?.[0]??2]};
// 함께 푸는 자리에 앉아 있으면 모두에게 같은 문제를 연다
const choose=o=>RM?startAll(o):begin(o);
function reset(){multi.clear();sel=null;hot=0;noteOn=false;H=V=null;undoS=[];redoS=[];paused=false;fresh=null;NOTE='';$('end').hidden=true;$('endmsg').textContent='';$('shot').replaceChildren()}
// 풀던 판은 문제함에 넣어 둔다
function keep(){if(!G||G.mode!='play'||T||!G.log.length)return;const l=store.get('lib',[]).filter(x=>x.id!=G.id&&(x.p!=G.p||x.cg!=G.cg));l.unshift({...G,net:undefined,co:undefined});store.set('lib',l.slice(0,60))}
function openSaved(g){keep();G=g;SOL=solOf(G);reset();save();show('play');if(G.done)review();else{draw();tock()}}

// ───────── 적기 ─────────
const snap=()=>({v:G.v.slice(),n:G.n.slice(),full:G.full}),push=()=>{if(G.co)return;undoS.push(snap());if(undoS.length>300)undoS.shift();redoS=[]};
function allNotes(){const b=start(G.v).c;G.n=Array.from(b,(m,c)=>G.full&&G.n[c]?G.n[c]&m:m);G.full=true}
// 틀린 숫자를 지우면, 그 숫자 때문에 사라졌던 메모를 되살린다
function lift(c){const d=G.v[c];G.v[c]=0;if(!G.full)return;const b=basic(G.v);G.n[c]=b[c];if(SOL&&d!=SOL[c])for(const p of SEE[c])if(!G.v[p]&&b[p]&bit(d)&&SOL[p]==d)G.n[p]|=bit(d)}
const lit=c=>{for(const u of UOF[c])if(U[u].every(x=>G.v[x]==SOL[x]))flash.push(...U[u].map(x=>[x,Math.max(Math.abs(R(x)-R(c)),Math.abs(K(x)-K(c)))]))};
function put(c,d,by){if(c==null||given(c)||!(playing()||G.mode=='edit')||paused||d>N)return;NOTE='';if(H&&!by)H=null;
  if(G.mode=='edit'){push();G.v[c]=G.v[c]==d?0:d;G.unsure=G.unsure?.filter(x=>x!=c);fresh=c;click(1);save();return draw()}
  if(G.v[c]==d){push();lift(c);tell(c,0);click(0);save();return draw()}
  push();if(G.v[c])lift(c);G.v[c]=d;G.n[c]=0;fresh=c;const bad=d!=SOL[c];if(bad)G.miss++;G.log.push([c,d,G.t,bad?1:0,by?1:0]);
  if(opt.auto||G.full)for(const p of SEE[c])G.n[p]&=~bit(d);if(!bad)lit(c);tell(c,d);
  if(G.v.every((x,i)=>x==SOL[i]))return finish();click(bad&&opt.check?2:flash.length?3:1);save();draw()}
// 문질러 고른 여러 칸에 한꺼번에 메모한다. 모두 적혀 있으면 지운다
function markAll(d){const l=[...multi].filter(c=>!G.v[c]);if(!l.length||!playing()||paused||d>N)return;H=null;NOTE='';push();const all=l.every(c=>G.n[c]&bit(d));for(const c of l)G.n[c]=all?G.n[c]&~bit(d):G.n[c]|bit(d);click(0);save();draw()}
function mark(c,d){if(c==null||G.v[c]||!playing()||paused||d>N)return;H=null;NOTE='';push();G.n[c]^=bit(d);click(0);save();draw()}
function press(d,note){if(T)return learnPress(d);if(multi.size>1)return markAll(d);if(opt.first&&G.mode=='play'){hot=hot==d?0:d;sel=null;return draw()}
  if(sel==null){hot=hot==d?0:d;return draw()}note?mark(sel,d):put(sel,d)}
function touch(c){multi.clear();if(paused||V){sel=c;return draw()}if(T){sel=c;return draw()}
  if(opt.first&&hot&&playing()&&!given(c)&&!(G.v[c]&&G.v[c]!=hot)){sel=null;return noteOn?mark(c,hot):put(c,hot)}
  if(opt.first&&G.v[c]){hot=G.v[c];sel=null;return draw()}sel=sel==c&&!H&&G.mode!='edit'?null:c;hot=0;draw()}
function wipe(){if(multi.size>1&&playing()&&!paused){push();for(const c of multi)if(!given(c)){if(G.v[c]){lift(c);tell(c,0)}G.n[c]=0}click(0);save();return draw()}if(sel==null||given(sel)||paused||!(playing()||G.mode=='edit')||!G.v[sel]&&!G.n[sel])return;H=null;NOTE='';push();if(G.v[sel]){lift(sel);tell(sel,0)}else G.n[sel]=0;click(0);save();draw()}
function back(a,b){if(!a.length||!(playing()||G.mode=='edit')||paused||G.co)return;H=null;b.push(snap());Object.assign(G,a.pop());click(0);save();draw()}
function finish(){G.done=Date.now();const r=store.get('rec',{}),own=G.src=='own',k=own?0:G.k?G.k+G.lv:G.lv,x=r[k]??={n:0,best:0,sum:0,pure:0},was=x.best;x.n++;x.sum+=G.t;if(!G.hints&&!G.miss)x.pure++;const best=!G.hints&&!G.co&&(!was||G.t<was);if(best)x.best=G.t;(x.h??=[]).push(Math.round(G.t));x.h=x.h.slice(-12);store.set('rec',r);const nx=nextLv(G,x);if(!own)store.set('last',[G.k,nx]);
  if(G.day){const d=store.get('days',{});d[G.day]??=G.t;d[G.day+'/'+G.lv]??=G.t;store.set('days',d)}
  const s=sel??(NC>>1);flash=Array.from({length:NC},(_,i)=>[i,Math.hypot(R(i)-R(s),K(i)-K(s))]);H=null;sel=null;hot=0;keep();save();draw();click(4);publish();confetti();
  $('end').querySelector('h2').textContent=t(best&&was?'f.rec':'f.win');$('fig').innerHTML=[[clock(G.t),t('f.time')],[G.miss,t('r.miss')],[G.hints,t('hint')]].map(([a,b])=>`<div><b>${a}</b><small>${b}</small></div>`).join('');const mx=Math.max(...x.h);$('hist').hidden=x.h.length<2||own;$('hist').innerHTML=`<small>${t('f.graph')}</small><div>${x.h.map((v,i)=>`<i class="${i==x.h.length-1?'on':''}" style="height:${Math.max(6,100*v/mx)}%" title="${clock(v)}"></i>`).join('')}</div>`;const to=own?lastPick():[G.k,nx];$('endNext').textContent=t('f.next',{s:lvn(to[1])});$('endNext').onclick=()=>choose(pick(...to));$('end').querySelector('p').textContent=say2(!G.miss&&!G.hints?t('f.clean'):'',nx>G.lv&&!own?t('f.up'):nx<G.lv&&!own?t('f.down'):'',G.beat?t('f.beat',{s:span(G.beat)}):!best&&was?t('f.best',{s:span(was)}):'');
  const g=G;setTimeout(()=>{if(G==g&&!V&&!T){$('end').hidden=false;$('line').hidden=true;fit()}if(G==g)learnWeak(g)},calm.matches?0:900)}
// 칸마다 그때 필요했던 가장 쉬운 기술에 걸린 시간을 적어 둔다
function learnWeak(g){if(g.seen)return;g.seen=1;const w=store.get('weak',{}),v=parse81(g.p);let p=0;for(const[c,d,at,bad,h]of g.log){const dt=Math.min(at-p,6e5);p=at;if(bad)continue;if(!h){const s=start(v),x=step(s,SOL);if(x&&x.k!='bf'){const q=w[x.k]??=[0,0,0];q[0]++;q[1]+=dt}}v[c]=d}store.set('weak',w)}
// 다음에 권할 단계: 힌트 없이 빠르게 풀었으면 올리고, 많이 막혔으면 내린다
function nextLv(g,x){const l=LVS[g.k],i=l.indexOf(g.lv);if(i<0)return g.lv;const e=[0,4,6,8,10,12,15,18,22,26,30][g.lv]*6e4*(g.k=='pic'?.12:g.k=='mini'?.3:g.k?1.5:1);if(g.hints>6||g.miss>5)return l[Math.max(0,i-1)];return!g.co&&!g.hints&&g.miss<3&&(g.t<e||x.n>4)?l[Math.min(l.length-1,i+1)]:g.lv}
function confetti(){if(calm.matches)return;const c=['#ffd34d','#fff1cf','#ff8f73','#7fe0b0','#8fd4ff','#f7a8c4'],b=document.createElement('div');b.className='conf';b.innerHTML=Array.from({length:46},(_,i)=>`<i style="left:${Math.random()*100}%;background:${c[i%6]};animation-delay:${Math.random()*.7}s;animation-duration:${1.8+Math.random()*1.4}s;--x:${(Math.random()*160-80)|0}px;--r:${(Math.random()*900)|0}deg;width:${6+Math.random()*6}px;height:${9+Math.random()*9}px"></i>`).join('');$('wrap').append(b);setTimeout(()=>b.remove(),4200)}
const weakHint=k=>{const w=store.get('weak',{});(w[k]??=[0,0,0])[2]++;store.set('weak',w)};

// ───────── 판 그리기 ─────────
const X=c=>M+C*(K(c)+.5),Y=c=>M+C*(R(c)+.5),NS=()=>CG?.26:.29,NW=()=>N==4?2:3,nx=(c,d)=>X(c)+((d-1)%NW()-(NW()-1)/2)*C*(N==4?.44:NS())+(CG?C*.03:0),ny=(c,d)=>Y(c)+(((d-1)/NW()|0)-(N/NW()-1)/2)*C*(N==4?.44:N==6?.36:NS())+(CG?C*.08:0);
const INK={paper:{g:'#1c1815',m:'#1443a6',o:'#7a2a86',n:'#4a5568',bad:'#c22a0c',sel:'#ffd34d',peer:'#e9e6cf',same:'#f7c98a',hint:'#bfe3cf',b:'#c9daf5',x:'#f6b8a6',pa:'#0f7a4d',pb:'#2457b8',px:'#c22a0c',ln:'#0f7a4d',dg:'#e4d3a6',cg:'#8a4b12'},
  slate:{g:'#f4f1e6',m:'#ffd95e',o:'#8fd4ff',n:'#c9d6cf',bad:'#ff8f73',sel:'#574f12',peer:'#1c2a26',same:'#553a14',hint:'#1d5a41',b:'#24487f',x:'#7a2a1a',pa:'#2f9d6c',pb:'#4a7fe0',px:'#d9492a',ln:'#7fe0b0',dg:'#33423a',cg:'#ffc48a'}};
// 세계의 판: 색은 어둡고 밝은 두 벌에서 글자색만 바꾸고, 그림은 고를 때 불러온다
const SK=J('skin-data'),SKINS=['paper','slate',...Object.keys(SK)],isDark=k=>k=='slate'||!!SK[k]?.dark;for(const k in SK)INK[k]={...INK[SK[k].dark?'slate':'paper'],...SK[k].ink,...(SK[k].dark?{sel:'#564906',peer:'#1d2b2a',same:'#4a3210'}:{n:'#333b46',same:'#fad8a6'})};
const SFX={9:'',6:'6',4:'4'},skinSrc=(k,n)=>ART[k]?ART[k+SFX[n]]:`skins/${k}${SFX[n]}.webp`,skinName=k=>t(SK[k]?'sk.'+k:k),skinCc=k=>{const c=k=='paper'?'KR':SK[k]?.cc;if(!c)return'';try{return new Intl.DisplayNames([HTMLL[L]||L],{type:'region'}).of(c)}catch{return''}};
const pica=(x,y,d,z,cls='',op=1)=>`<g transform="translate(${x} ${y}) scale(${z})" ${op<1?`opacity="${op}"`:''}><g class="${cls}">${ANIM[d-1]}</g></g>`;
const glyph=(c,d,mine,fill,s=1,op=1,cls='')=>PICS()&&!T?(mine?`<circle cx="${X(c)}" cy="${Y(c)}" r="${C*.44*s}" fill="#fff" fill-opacity=".55" stroke="${fill}" stroke-width="${C*.03}"/>`:'')+pica(X(c),Y(c)+C*.02,d,C/(mine?146:128)*s,cls,op):`<g transform="translate(${X(c)+(CG?C*.03:0)} ${Y(c)+(CG?C*.05:0)})" ${op<1?`opacity="${op}"`:''}><path class="${cls}" transform="scale(${(mine?.74:.6)*(opt.big?1.12:1)*s*C/105.3*(CG?.88:1)})" d="${ART[mine?'pen':'print'][d-1]}" fill="${fill}"${mine?` stroke="${fill}" stroke-width="2.6" stroke-linejoin="round"`:''}/></g>`;
// 합 묶음의 점선 테두리와 합
function cages(I){let p='',s='';const i=C*.075,L2=C/2;for(const g of CG){const S=new Set(g.l),h=(c,dx,dy)=>{const x=K(c)+dx,y=R(c)+dy;return x>=0&&x<9&&y>=0&&y<9&&S.has(y*9+x)};for(const c of g.l){const x=X(c),y=Y(c),l=h(c,-1,0),r=h(c,1,0),u=h(c,0,-1),d=h(c,0,1),a=x-L2+(l?0:i),b=x+L2-(r?0:i),e=y-L2+(u?0:i),f=y+L2-(d?0:i);
      if(!u)p+=`M${a} ${e}H${b}`;if(!d)p+=`M${a} ${f}H${b}`;if(!l)p+=`M${a} ${e}V${f}`;if(!r)p+=`M${b} ${e}V${f}`;
      if(l&&u&&!h(c,-1,-1))p+=`M${x-L2} ${y-L2+i}h${i}v${-i}`;if(r&&u&&!h(c,1,-1))p+=`M${x+L2} ${y-L2+i}h${-i}v${-i}`;if(l&&d&&!h(c,-1,1))p+=`M${x-L2} ${y+L2-i}h${i}v${i}`;if(r&&d&&!h(c,1,1))p+=`M${x+L2} ${y+L2-i}h${-i}v${i}`}
    const c=Math.min(...g.l);s+=`<text x="${X(c)-L2+C*.05}" y="${Y(c)-L2+C*.245}" font-size="${C*.225}" font-weight="600" fill="${I.cg}" stroke="${isDark(opt.skin)?'#1c2422':'#f8f1de'}" stroke-width="7" paint-order="stroke">${g.s}</text>`}
  return`<path d="${p}" fill="none" stroke="${I.cg}" stroke-width="2.6" stroke-dasharray="7 6"/>${s}`}
function draw(){const I=INK[opt.skin],f=V?V.S[V.i]:null,v=f?f.v:G.v,n=f?f.n:G.n,x=f?f.x:H?.st==2?H.x:T?.x,nudge=H?.st==1?H.x:null,Z=new Map;let h='',m='';
  const cur=f?f.c:sel,num=hot||(cur!=null&&v[cur])||0,quiet=paused&&!T,z=C/105.3*(CG?.88:1)*(N==6?.92:N==4?1.15:1)*(opt.big?1.16:1);
  if(!quiet){if(cur!=null&&opt.peer&&!x&&!nudge)for(const p of SEE[cur])Z.set(p,I.peer);
    if(num&&opt.same&&!x)v.forEach((d,c)=>{if(d==num)Z.set(c,I.same)});for(const c of G.unsure||[])if(G.mode=='edit')Z.set(c,I.same);
    for(const u of(x||nudge)?.u||[])for(const c of U[u])Z.set(c,I.peer);
    if(nudge&&!nudge.u.length)for(const[c]of nudge.k=='kc'?nudge.a:nudge.a.slice(0,1))Z.set(c,I.hint);
    if(H?.bad!=null)Z.set(H.bad,I.x);
    if(x){for(const[c]of x.b)Z.set(c,I.b);for(const[c]of x.a)Z.set(c,I.hint);if(!T||T.sh!=1)for(const[c]of x.del)if(!x.a.some(a=>a[0]==c))Z.set(c,I.x);for(const[c]of x.put)Z.set(c,I.sel)}
    else if(cur!=null)Z.set(cur,I.sel);if(!f&&!x)for(const c of multi)Z.set(c,I.sel)}
  for(const[c,k]of Z)h+=`<rect x="${X(c)-C/2+1}" y="${Y(c)-C/2+1}" width="${C-2}" height="${C-2}" fill="${k}"/>`;
  if(KIND=='x')h+=`<path d="M${M+4} ${M+4}L${996-M} ${996-M}M${996-M} ${M+4}L${M+4} ${996-M}" stroke="${I.dg}" stroke-width="17"/>`;
  if(flash.length&&!calm.matches){for(const[c,d]of flash)h+=`<rect class="wave" style="animation-delay:${d*55}ms" x="${X(c)-C/2}" y="${Y(c)-C/2}" width="${C}" height="${C}" fill="${I.sel}"/>`}flash=[];
  if(!quiet){if(CG)m+=cages(I);const A=new Set,B=new Set,D=new Set,E=new Set,key=(c,d)=>c*10+d;if(x){x.a.forEach(q=>A.add(key(...q)));x.b.forEach(q=>v[q[0]]||B.add(key(...q)));if(!T||T.sh!=1)x.del.forEach(q=>D.add(key(...q)))}
    const show=x?Array.from(x.n0||(G.full||T?n:basic(v))):null,zone=x&&new Set([...x.a,...x.b,...x.del].map(q=>q[0]));if(x)for(const[c]of x.path)E.add(c);const bad=new Set(G.mode=='edit'||!opt.check&&!f?clash(v):[]);let mm='';
    for(let c=0;c<NC;c++){if(v[c]){const g=G.mode=='edit'||G.p[c]!='0'||T,w=!f&&!T&&(opt.check&&wrongAt(c)||bad.has(c))||f?.w&&f.c==c;mm+=glyph(c,v[c],!g,w?I.bad:g?I.g:G.w?.[c]&&G.w[c]!=me?I.o:I.m,1,1,fresh==c||f&&f.c==c&&V.go?'new':'')}
      else if(!E.has(c)){const k=zone?.has(c)||T&&n[c]||f?.x?show?.[c]??n[c]:n[c];if(x?.put.some(q=>q[0]==c)&&(!T||T.sh==2)&&!x.a.length)continue;for(const d of DG[k||0]){const q=key(c,d),s=D.has(q)?I.px:B.has(q)?I.pb:A.has(q)?I.pa:0;
          if(s)mm+=`<circle cx="${nx(c,d)}" cy="${ny(c,d)}" r="${16.5*z}" fill="${s}"/>`;else if(num==d&&!x)mm+=`<circle cx="${nx(c,d)}" cy="${ny(c,d)}" r="${16*z}" fill="${I.same}"/>`;
          mm+=PICS()?pica(nx(c,d),ny(c,d),d,C/(N==4?290:400)):`<text x="${nx(c,d)}" y="${ny(c,d)+9.5*z}" font-size="${27*z}" font-weight="${s||num==d?600:400}" text-anchor="middle" fill="${s?'#fff':num==d?I.g:I.n}">${d}</text>`;if(D.has(q))mm+=`<path d="M${nx(c,d)-14*z} ${ny(c,d)+14*z}l${28*z} ${-28*z}" stroke="#fff" stroke-width="4"/>`}}}
    let l='';if(x){for(const[c,d]of x.put)if(!v[c]&&(!T||T.sh==2))mm+=glyph(c,d,1,I.pa,1,1,'new');x.path.forEach(([c,d],i)=>{if(!v[c])mm+=glyph(c,d,1,i?I.pb:I.px,.8,i?.75:1)});
      for(const[a,d,b,e,s]of x.l){const x1=nx(a,d),y1=ny(a,d),x2=nx(b,e),y2=ny(b,e),q=Math.hypot(x2-x1,y2-y1)||1,k=17*z/q,w=q>200?.09:0;l+=`<path d="M${x1+(x2-x1)*k} ${y1+(y2-y1)*k}Q${(x1+x2)/2-(y2-y1)*w} ${(y1+y2)/2+(x2-x1)*w} ${x2-(x2-x1)*k} ${y2-(y2-y1)*k}" ${s?'':'stroke-dasharray="11 9"'}/>`}
      if(l)l=`<g fill="none" stroke="${I.ln}" stroke-width="5" stroke-opacity=".85">${l}</g>`}
    if(cur!=null&&!x&&isDark(opt.skin))m+=`<rect x="${X(cur)-C/2+3}" y="${Y(cur)-C/2+3}" width="${C-6}" height="${C-6}" rx="3" fill="none" stroke="#ffd34d" stroke-width="5"/>`;
    m+=l+mm;if(T?.pick)m+=`<circle cx="${nx(...T.pick)}" cy="${ny(...T.pick)}" r="${18*z}" fill="none" stroke="${I.px}" stroke-width="5"/>`}
  $('shade').innerHTML=h;$('mk').innerHTML=m;fresh=null;if(V)V.go=0;const im=skinSrc(opt.skin,N);if($('bg').dataset.s!=im){$('bg').dataset.s=im;$('bg').src=im}panel(v)}
function panel(v){const ed=G.mode=='edit',P=playing();$('lv').textContent=T?t('l.title'):title();$('miss').textContent=!T&&!ed&&opt.check&&G.miss?t('miss',{n:G.miss}):'';clockUp();$('pause').hidden=!P||!!G.net;$('pause').innerHTML=ic(paused?'play':'pause');$('pause').ariaLabel=t(paused?'resume':'pause');$('cover').hidden=!paused||!!T;
  $('pad').hidden=!(P||ed||T?.wait);$('tools').hidden=!(P||ed);$('edit').hidden=!ed;$('shot').hidden=!ed;$('rev').hidden=!V;$('fill').hidden=!P||G.full||G.lv<4&&G.k!='killer'||paused||!!H;$('undo').disabled=!undoS.length||paused||!!G.co;$('redo').disabled=!redoS.length||paused||!!G.co;$('hint').disabled=$('note').disabled=ed||paused;$('wipe').disabled=paused||multi.size<2&&(sel==null||given(sel)||!G.v[sel]&&!G.n[sel]);
  $('note').className=noteOn?'on':'';$('note').ariaPressed=noteOn;$('pad').className=(noteOn&&!ed||T?.del?'note':'')+(N==6?' six':N==4?' four':'');const cnt=blank(10);v.forEach(d=>cnt[d]++);
  $('pad').querySelectorAll('button').forEach((b,i)=>{const l=N-cnt[i+1];b.hidden=i>=N;const pk=PICS()&&!T&&!ed?'p':'n';if(b.dataset.k!=pk){b.dataset.k=pk;b.firstChild.innerHTML=pk=='p'?co(String.fromCharCode(0xE001+i)):i+1}b.classList.toggle('on',hot==i+1);b.classList.toggle('end',l<=0&&!ed&&!T);b.lastChild.textContent=ed||T?'':l>0?l:'✓';b.disabled=paused});
  document.body.classList.toggle('read',!T&&H?.st==2);if(T)return drawLesson();$('why').hidden=!H||!H.x;$('line').hidden=!!H?.x||!$('end').hidden&&!V;if(H?.x){$('wh').textContent=t(H.st==1?'h.look':'q.'+H.x.k);$('wt').innerHTML=co(say(H.st==1?H.x.n:H.x.t));$('hdo').hidden=H.st==1;$('hdo').textContent=t(H.x.put.length?'h.put':'h.del');$('hmore').hidden=H.st==2}
  let s;const e=V&&V.S[V.i];if(V)s=e.t();else if(NOTE)s=NOTE;else if(ed)s=t('edit2');else if(H?.msg)s=say(H.msg);else if(H)s=t(H.st==1?'h.where':H.x.k=='fc'?'h.c4':H.x.put.length?(H.x.b.length&&!H.x.l.length?'h.c1':'h.c2'):'h.c3');else if(G.done)s=t('s.done');else if(paused)s=t('paused2');
  else{const e=G.v.filter(x=>!x).length;s=multi.size>1?t('multi',{n:multi.size}):CG&&sel!=null&&!G.v[sel]?cageSay(sel):!G.log.length&&!G.full?(G.beat?t('s.beat',{s:span(G.beat)}):t(opt.first?'s.first':'s.start')):hot?t(N-cnt[hot]>0?'s.digit':'s.digit0',{d:hot,n:N-cnt[hot]}):say2(t('s.left',{n:e}),!G.full&&G.lv>3&&!G.n.some(x=>x)?t('s.tip'):'')}
  $('say').innerHTML=`<span>${co(s)}</span>`;if(V)drawLog();drawRoom()}
const cageSay=c=>{const g=CG.find(g=>g.l.includes(c)),q=sums(G.full?{v:G.v,c:G.n}:stOf(G.v),g.l,g.s).sets;return q.length&&q.length<7?t('cage',{n:g.s,s:q.join(', ')}):t('cage2',{n:g.s,m:q.length})};
const clockUp=()=>{$('time').textContent=G&&!T&&G.mode=='play'&&(opt.clock||G.done)?clock(G.t):''};
function tock(){clearInterval(tick);let l=performance.now();tick=setInterval(()=>{const now=performance.now(),d=now-l;l=now;if(!G||!playing()||paused||(document.hidden||VIEW!='play'||document.querySelector('dialog[open]')||d>3000)&&!G.net)return;G.t+=d;clockUp();if(((G.t/1000|0)%5)==0)save()},500)}

// ───────── 힌트 ─────────
function stateNow(){const s=start(G.v);return G.full?stOf(G.v,Array.from(s.c,(m,c)=>G.n[c]?m&G.n[c]:m)):s}
function hint(){if(!playing()||paused)return;sel=null;hot=0;NOTE='';if(H?.x&&H.st==1)return more();if(H?.st==2)return applyHint();
  const w=G.v.findIndex((_,c)=>wrongAt(c));G.hints++;if(w>=0){H={bad:w,msg:['h.fix',{c:w,d:G.v[w]}]};save();return draw()}
  if(G.full){const c=G.v.findIndex((d,c)=>!d&&G.n[c]&&!(G.n[c]&bit(SOL[c])));if(c>=0){H={bad:c,msg:['h.note',{c}]};save();return draw()}}
  const s=stateNow();H={x:step(s,SOL),st:1};H.x.n0=s.c;save();draw()}
function more(){H.st=2;weakHint(H.x.k);draw()}
function applyHint(){const x=H.x;H=null;if(x.put.length){const[c,d]=x.put[0];sel=c;return put(c,d,1)}push();if(!G.full)allNotes();for(const[c,d]of x.del)G.n[c]&=~bit(d);click(0);save();draw()}
function fill(){if(!playing()||paused)return;H=null;push();G.full=false;allNotes();click(0);save();draw()}

// ───────── 복기: 내 풀이를 되짚고, 모범 풀이와 견준다 ─────────
function review(tab='me'){H=null;NOTE='';sel=null;hot=0;paused=false;$('end').hidden=true;V={tab,i:0,go:0,S:[]};tab=='me'?mine():model();V.i=tab=='me'&&G.done>1?V.S.length-1:0;draw()}
function mine(){const v=parse81(G.p),S=V.S;S.push({v:v.slice(),n:blank(NC),c:null,t:()=>S.length>1?slow():t('r.none')});let p=0;const clean=v.slice();
  for(const[c,d,at,w,h]of G.log){v[c]=d;const pre=clean.slice(),dt=at-p;p=at;if(!w)clean[c]=d;S.push({v:v.slice(),n:blank(NC),c,d,w,h,dt,t:()=>why(pre,c,d,w,h,dt)});if(w)v[c]=clean[c]}}
function slow(){const l=V.S.slice(1).filter(x=>!x.w&&!x.h).sort((a,b)=>b.dt-a.dt).slice(0,3);return l.length?t('r.slow',{s:l.map(x=>`${cn(x.c)} (${span(x.dt)})`).join(', ')}):t('r.none')}
function why(pre,c,d,w,h,dt){const head=t('r.cell',{c,d,s:span(dt)});if(w)return say2(head,t('r.bad'));if(h)return h==2?head:say2(head,t('r.hint'));const s=start(pre);for(const k of['fs','hb','hl','ns'])for(const x of FIND[k](s))if(x.put[0][0]==c)return say2(head,say(x.t));
  const e=step(s,SOL);return say2(head,t('r.hard'),dt>60000&&e.put.length?say2(t('r.easy'),say(e.t)):'')}
function model(){const s=start(parse81(G.p)),S=V.S;S.push({v:Array.from(s.v),n:blank(NC),c:null,t:()=>t('r.model',{n:S.length-1})});for(let i=0;i<500&&s.v.some(x=>!x);i++){const x=step(s,SOL),v=Array.from(s.v),n=Array.from(s.c);x.n0=n;S.push({v,n:x.put.length&&TECH[x.k]<4?blank(NC):n,x,c:null,t:()=>say(x.t)});apply(s,x)}S.push({v:Array.from(SOL),n:blank(NC),c:null,end:1,t:()=>t('r.end')})}
function go(i){if(!V)return;i=Math.max(0,Math.min(V.S.length-1,i));V.go=i>V.i;V.i=i;draw()}
function drawLog(){$('tme').className=V.tab=='me'?'on':'';$('tpc').className=V.tab=='me'?'':'on';const B=$('log'),mx=V.tab=='me'?V.S.slice(1).filter(s=>!s.w&&!s.h).sort((a,b)=>b.dt-a.dt).slice(0,3):[];
  B.innerHTML=V.S.map((s,i)=>i?`<button data-i="${i}" class="${i==V.i?'cur':''} ${s.w?'bad':''}"><span>${i}. ${s.x?t('q.'+s.x.k):s.end?t('r.end'):cn(s.c)}</span><i>${V.tab!='me'?(s.x?.put.length?co(String(pd(s.x.put[0][1]))):''):s.w?t('r.miss'):mx.includes(s)?t('r.slow1',{s:clock(s.dt)}):co(String(pd(s.d)))}</i></button>`:'').join('');const c=B.querySelector('.cur');if(c)B.scrollTop=c.offsetTop-70;
  document.querySelectorAll('#nav button').forEach(b=>b.disabled=/first|prev/.test(b.dataset.n)?!V.i:V.i==V.S.length-1)}

// ───────── 소리: 연필, 지우개, 나무 ─────────
let AC=null;function click(k){if(opt.vib&&k>1)try{navigator.vibrate?.(k==2?[40,40,40]:k==3?25:[30,50,30,50,80])}catch{}if(!opt.sound)return;try{AC??=new AudioContext;const t=AC.currentTime+.005,out=AC.destination;const noise=(at,len,f,g)=>{const b=AC.createBuffer(1,AC.sampleRate*len|0,AC.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/d.length)*(.6+.4*Math.sin(i/300));const s=AC.createBufferSource(),q=AC.createBiquadFilter(),a=AC.createGain();q.type='bandpass';q.frequency.value=f;q.Q.value=.8;a.gain.value=g;s.buffer=b;s.connect(q).connect(a).connect(out);s.start(at)},
    tone=(at,f,len,g)=>{const o=AC.createOscillator(),a=AC.createGain();o.frequency.value=f;o.type='triangle';a.gain.setValueAtTime(g,at);a.gain.exponentialRampToValueAtTime(.0001,at+len);o.connect(a).connect(out);o.start(at);o.stop(at+len)};
  if(k==0)noise(t,.06,1800,.1);else if(k==1){noise(t,.07,3600,.2);noise(t+.08,.06,4200,.16)}else if(k==2)tone(t,150,.2,.2);else if(k==3){noise(t,.07,3600,.2);[523,784].forEach((f,i)=>tone(t+.06+i*.08,f,.3,.09))}else[523,659,784,1047].forEach((f,i)=>tone(t+i*.11,f,.6,.11))}catch{}}

// ───────── 창과 단추 ─────────
const WEB='https://leskhe0520.github.io/sudoku/',onWeb=/^https?:/.test(location.protocol)&&location.host!='appassets.androidplatform.net',base=()=>onWeb?location.href.split('#')[0]:WEB,APP=window.AndroidApp;const url=()=>base()+'#'+{'':'p',mini:'p',pic:'p',x:'x',killer:'k'}[G.k]+(G.done>1&&!G.hints&&!G.co?Math.round(G.t/1000):'')+'-'+(G.cg?encodeURIComponent(G.cg):G.p);
async function send(u,w,el){if(APP)return APP.share(w+' '+u);try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title:t('app'),text:w,url:u});return}}catch(e){if(e.name=='AbortError')return}try{await navigator.clipboard.writeText(w+' '+u);el(t('sh.ok'))}catch{el(u)}}
const share=el=>send(url(),say2(t('sh.text',{n:G.lv}),G.done>1&&!G.hints&&!G.co?t('sh.time',{s:span(G.t)}):''),el);
// 다 푼 판을 그림 한 장으로 만들어 문제 주소와 함께 보낸다
async function shareImg(el){const w=say2(t('sh.text',{n:G.lv}),!G.hints&&!G.co?t('sh.time',{s:span(G.t)}):'');let f=null;try{const c=document.createElement('canvas');c.width=1080;c.height=1350;const x=c.getContext('2d'),css=getComputedStyle(document.documentElement);x.fillStyle=css.getPropertyValue('--bg');x.fillRect(0,0,1080,1350);const im=s=>new Promise((a,b)=>{const i=new Image;i.onload=()=>a(i);i.onerror=b;i.src=s});x.drawImage($('bg'),40,190,1000,1000);x.drawImage(await im('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="1000" viewBox="0 0 1000 1000">${$('mk').innerHTML.replace(/class="new"/g,'')}</svg>`)),40,190,1000,1000);
    x.fillStyle='#f6f8ee';x.font='800 64px Hahmlet,Batang,serif';x.fillText(t('app'),44,104);x.font='600 34px "IBM Plex Sans KR",sans-serif';x.fillText(title(),46,158);x.textAlign='right';x.font='800 76px Hahmlet,Batang,serif';x.fillText(clock(G.t),1036,118);x.textAlign='center';x.font='400 32px "IBM Plex Sans KR",sans-serif';x.fillText(base().replace(/^https?:\/\//,''),540,1282);const b=await new Promise(r=>c.toBlob(r,'image/png'));f=b&&new File([b],'sudoku.png',{type:'image/png'})}catch{}
  if(f&&APP)return toApp(f,w+' '+url());
  if(f&&navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches)try{await navigator.share({files:[f],text:w+' '+url()});return}catch(e){if(e.name=='AbortError')return}
  if(f)saveFile(f);try{await navigator.clipboard.writeText(w+' '+url());el(t('sh.ok'))}catch{el(url())}}
const toApp=(f,w)=>{const r=new FileReader;r.onload=()=>APP.file(f.name,f.type,r.result.split(',')[1],w||'');r.readAsDataURL(f)};
const saveFile=f=>{if(APP)return toApp(f);const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),9e3)};
// 기록 옮기기: 파일 하나로 내보내고, 다른 기기에서는 지금 기록과 합친다
const BKEYS=['rec','days','lib','learn','weak','opt'];$('bksave').onclick=async()=>{keep();const f=new File([JSON.stringify({app:'sudoku',v:1,at:Date.now(),data:Object.fromEntries(BKEYS.map(k=>[k,store.get(k,null)]))})],`sudoku-${today()}.json`,{type:'application/json'});if(navigator.canShare?.({files:[f]})&&matchMedia('(pointer:coarse)').matches)try{return await navigator.share({files:[f]})}catch(e){if(e.name=='AbortError')return}saveFile(f)};
function mergeBk(o){if(o?.app!='sudoku'||typeof o.data!='object'||!o.data)return false;const d=o.data,ob=x=>x&&typeof x=='object'&&!Array.isArray(x)?x:{},num=x=>typeof x=='number'&&isFinite(x)&&x>=0;
  const r=store.get('rec',{});for(const[k,x]of Object.entries(ob(d.rec)))if(/^[a-z]{0,6}\d{1,2}$/.test(k)&&['n','best','sum','pure'].every(q=>num(x?.[q]))&&(!r[k]||x.n>r[k].n))r[k]={n:x.n,best:x.best,sum:x.sum,pure:x.pure,h:Array.isArray(x.h)?x.h.filter(num).slice(-12):[]};store.set('rec',r);
  const D=store.get('days',{});for(const[k,x]of Object.entries(ob(d.days)))if(/^\d{4}-\d\d-\d\d(\/\d)?$/.test(k)&&num(x))D[k]=Math.min(D[k]??x,x);store.set('days',D);
  const w=store.get('weak',{});for(const[k,x]of Object.entries(ob(d.weak)))if(TECH[k]&&Array.isArray(x)&&x.length==3&&x.every(num)&&(!w[k]||x[0]+x[2]>w[k][0]+w[k][2]))w[k]=x;store.set('weak',w);
  const l=store.get('lib',[]),ids=new Set(l.map(x=>x.id));for(const g of Array.isArray(d.lib)?d.lib:[]){const n={'':81,mini:36,pic:16,x:81,killer:81}[g?.k??''];if(!n||typeof g.id!='string'||!/^[a-z0-9]{1,24}$/.test(g.id)||ids.has(g.id)||typeof g.p!='string'||!/^\d+$/.test(g.p)||g.p.length!=n||g.k=='killer'&&!okCg(g.cg)||!Array.isArray(g.v)||g.v.length!=n||!g.v.every(num)||!Array.isArray(g.n)||g.n.length!=n||!g.n.every(num)||!Array.isArray(g.log)||!g.log.every(q=>Array.isArray(q)&&q.every(num))||![g.t,g.miss,g.hints,g.done,g.lv].every(num)||g.lv>10||g.day&&!/^\d{4}-\d\d-\d\d$/.test(g.day))continue;l.push({v:g.v,n:g.n,k:g.k||'',id:g.id,p:g.p,cg:g.cg,lv:g.lv,log:g.log,t:g.t,miss:g.miss,hints:g.hints,done:g.done,full:!!g.full,mode:'play',day:g.day,src:g.src=='own'?'own':undefined})}store.set('lib',l.slice(0,60));
  const a=ob(d.learn),b=store.get('learn',{done:{},wrong:{}});for(const q of['done','wrong'])for(const k of Object.keys(ob(a[q])))if(/^[\w/]{1,120}$/.test(k))b[q][k]??=1;store.set('learn',b);prog=b;return true}
$('bkload').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let ok=false;try{ok=mergeBk(JSON.parse(await f.text()))}catch{}if(ok&&opt.lang)setLang(opt.lang);$('lmsg2').textContent=t(ok?'bk.ok':'bk.no')};
const okCg=s=>{const m=/^([A-Za-z0-9]{81})\|([\d.]+)$/.exec(s||'');return!!m&&new Set(m[1]).size==m[2].split('.').length&&m[2].split('.').every(x=>+x>0&&+x<46)&&[...new Set(m[1])].every(x=>[...m[1]].filter(y=>y==x).length<6)};
function fromHash(){let m=/^#t-([a-z0-9]{3,20})$/.exec(location.hash);if(m){enterRoom(m[1]);return}m=/^#p[-=](\d{81})-(\d+)$/.exec(location.hash);if(m)m=[0,'p',m[2],m[1]];else m=/^#([pxk])(\d*)-(.+)$/.exec(location.hash);if(!m)return false;history.replaceState?.(null,'',location.pathname+location.search);let d='';try{d=decodeURIComponent(m[3])}catch{}
  const o=m[1]=='k'?{k:'killer',cg:d,p:'0'.repeat(81)}:{k:m[1]=='x'?'x':d.length==36?'mini':d.length==16?'pic':'',p:d};if(o.cg?!okCg(o.cg):!/^\d+$/.test(d))return false;const r=check(o.p,o.k,o.cg);if(r.err)return false;begin({...o,lv:r.lv,beat:m[2]?+m[2]*1000:0});return true}
function check(p,k='',cg=null){return inGeo(k,cg,()=>{const v=parse81(p);if(!v)return{err:t('e.len',{n:cells(p).length})};if(!cg&&v.filter(x=>x).length<(k=='pic'?4:k?6:17))return{err:t('e.few')};const c=clash(v);if(c.length)return{err:t('e.dup',{l:c})};if(!cg&&v.every(x=>x))return{err:t('e.full')};const b=solve(v);if(!b.n)return{err:t('e.none')};if(b.n>1)return{err:t('e.many')};return{p:str81(v),lv:level(v)}})}
let tabK='';function drawNew(){const r=store.get('rec',{}),[lk,ll]=lastPick();$('kinds').innerHTML=KINDS.map(k=>`<button data-k="${k}" class="${k==tabK?'on':''}">${t('k.'+k)}</button>`).join('');$('kd').textContent=t('kd.'+tabK);$('picl').hidden=tabK!='mini';$('o-pics').checked=opt.pics;
  $('levels').innerHTML=LVS[tabK].map(i=>{const x=r[tabK?tabK+i:i];return`<button data-l="${i}" class="${tabK==lk&&i==ll?'go':''}"><i>${i}</i><b>${t('lv'+i)}</b><small>${x?t('plays',{n:x.n})+(x.best?', '+t('best',{s:clock(x.best)}):''):tabK=='killer'||tabK=='pic'?'':t('need'+i)}</small></button>`}).join('')}
function openNew(k){tabK=typeof k=='string'?k:lastPick()[0];drawNew();$('dnew').showModal();fit()}
function weakList(){const w=store.get('weak',{}),l=Object.entries(w).filter(([k,x])=>TECH[k]&&(x[0]+x[2])>2),avg=x=>x[1]/(x[0]||1),mid=l.map(([,x])=>avg(x)).sort((a,b)=>a-b)[l.length>>1]||1;return l.map(([k,x])=>({k,x,s:x[2]/(x[0]+x[2])*2+Math.min(3,avg(x)/mid)*(x[0]>2?.5:.2)})).filter(q=>q.x[2]||q.s>.6).sort((a,b)=>b.s-a.s).slice(0,3)}
function drawStats(){keep();const l=store.get('lib',[]).filter(x=>x.id!=G.id||G.done);
  $('liblist').innerHTML=l.map(g=>{const e=g.v.filter(x=>!x).length;return`<li><button data-o="${g.id}"><b>${g.day?t('daily')+' '+day(dayOf(g.day)):(g.k?t('k.'+g.k)+' · ':'')+lvn(g.lv)}${g.src=='own'?` (${t('b.own')})`:''}</b><span>${g.done==1?t('b.gave'):g.done?t('b.done',{s:span(g.t)}):t('b.left',{n:e,s:span(g.t)})}</span></button><button data-d="${g.id}" aria-label="${t('erase')}">${ic('x')}</button></li>`}).join('')||`<li><span>${t('b.none')}</span></li>`;
  const D=store.get('days',{}),n=new Date,y=n.getFullYear(),m=n.getMonth();const run=runDays(),R0=Object.values(store.get('rec',{})),tot=R0.reduce((a,x)=>a+x.n,0),ms=R0.reduce((a,x)=>a+x.sum,0);$('sum').innerHTML=[[tot,t('s.total')],[R0.reduce((a,x)=>a+x.pure,0),t('b.pure')],[t('s.days',{n:run}),t('s.streak')],[ms<36e5?t('min',{n:Math.round(ms/6e4)}):clock(ms).replace(/:\d\d$/,''),t('s.time')]].map(([a,b])=>`<div><b>${a}</b><small>${b}</small></div>`).join('');
  $('calt').textContent=`${t('daily')}, ${day(n,{month:'long'})}`;$('cal').innerHTML=[0,1,2,3,4,5,6].map(i=>`<i>${day(new Date(2023,0,1+i),{weekday:'narrow'})}</i>`).join('')+'<span></span>'.repeat(new Date(y,m,1).getDay())+Array.from({length:new Date(y,m+1,0).getDate()},(_,i)=>{const k=today(new Date(y,m,i+1));return`<button data-day="${k}" class="${D[k]?dayDone(k)>2?'ok full':'ok':''}" ${i+1>n.getDate()?'disabled':''}>${i+1}</button>`}).join('');
  const W2=weakList();$('weak').innerHTML=W2.length?W2.map(({k,x})=>`<li><span><b>${t('q.'+k)}</b><small>${t('w.row',{n:x[2],s:span(x[1]/(x[0]||1))})}</small></span>${CO.P[k]?`<button data-w="${k}">${t('w.go')}</button>`:''}</li>`).join(''):`<li><small>${t('w.none')}</small></li>`;
  const r=store.get('rec',{}),nm=k=>{if(k=='0')return t('b.own');const q=/^([a-z]*)(\d+)$/.exec(k);return(q[1]?t('k.'+q[1])+' ':'')+q[2]+'. '+t('lv'+q[2])};$('stat').innerHTML=`<tr>${['lv','n','best','avg','pure'].map(x=>`<th>${t('b.'+x)}</th>`).join('')}</tr>`+(Object.keys(r).map(k=>`<tr><td>${nm(k)}</td><td>${r[k].n}</td><td>${r[k].best?clock(r[k].best):'–'}</td><td>${clock(r[k].sum/r[k].n)}</td><td>${r[k].pure}</td></tr>`).join('')||`<tr><td colspan="5">${t('b.empty')}</td></tr>`);pickDay(today())}
$('pad').innerHTML=[1,2,3,4,5,6,7,8,9].map(d=>`<button data-d="${d}" aria-label="${d}"><b>${d}</b><small></small></button>`).join('');
$('pad').onclick=e=>{const b=e.target.closest('button');if(b)press(+b.dataset.d,noteOn)};
$('board').onpointerdown=e=>{const r=$('board').getBoundingClientRect(),x=(e.clientX-r.left)/r.width*1000,y=(e.clientY-r.top)/r.height*1000,k=Math.floor((x-M)/C),q=Math.floor((y-M)/C);if(k>=0&&k<N&&q>=0&&q<N){touch(q*N+k);dragC=q*N+k}else dragC=null};
let dragC=null;$('board').onpointermove=e=>{if(dragC==null||!e.buttons||opt.first||!playing()||paused)return;const r=$('board').getBoundingClientRect(),k=Math.floor(((e.clientX-r.left)/r.width*1000-M)/C),q=Math.floor(((e.clientY-r.top)/r.height*1000-M)/C),c=q*N+k;if(k<0||k>=N||q<0||q>=N||c==dragC&&!multi.size||multi.has(c))return;multi.add(dragC);multi.add(c);sel=c;hot=0;draw()};addEventListener('pointerup',()=>dragC=null);addEventListener('pointercancel',()=>dragC=null);
$('undo').onclick=()=>back(undoS,redoS);$('redo').onclick=()=>back(redoS,undoS);$('wipe').onclick=wipe;$('note').onclick=()=>{noteOn=!noteOn;draw()};$('hint').onclick=hint;$('hmore').onclick=more;$('hdo').onclick=applyHint;$('hx').onclick=()=>{H=null;draw()};$('fill').onclick=fill;
$('pause').onclick=$('resume').onclick=()=>{paused=!paused;save();draw()};$('new').onclick=$('endNew').onclick=openNew;$('endReview').onclick=()=>review();$('endShare').onclick=()=>shareImg(s=>{$('endmsg').textContent=s});$('share').onclick=()=>share(s=>{$('smsg').textContent=s});
const giveOff=()=>{delete $('give').dataset.y;$('give').firstElementChild.textContent=t('give')};$('give').onclick=()=>{if($('give').dataset.y){giveOff();$('dmenu').close();G.done=1;keep();save();return review('pc')}$('give').dataset.y=1;$('give').firstElementChild.textContent=t('give2');setTimeout(giveOff,4000)};
$('tme').onclick=()=>review('me');$('tpc').onclick=()=>review('pc');$('nav').onclick=e=>{const n=e.target.dataset.n;if(n)go({first:0,prev:V.i-1,next:V.i+1,last:1e9}[n])};$('log').onclick=e=>{const b=e.target.closest('button');if(b)go(+b.dataset.i)};
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());document.querySelectorAll('dialog').forEach(d=>d.onclick=e=>{if(e.target==d)d.close()});
$('kinds').onclick=e=>{const b=e.target.closest('button');if(b){tabK=b.dataset.k;drawNew();fit()}};$('levels').onclick=e=>{const b=e.target.closest('button');if(!b)return;$('dnew').close();choose(pick(tabK,+b.dataset.l))};
const startDay=(d,lv)=>{if(RM)return choose({...daily(d,lv),day:d});const same=x=>x.day==d&&x.lv==lv,l=store.get('lib',[]).find(same);if(l&&l.id!=G.id)return openSaved(l);if(same(G)&&!G.done)return show('play');if(same(G)){show('play');return review()}begin({...daily(d,lv),day:d})};$('day').onclick=$('calday').onclick=e=>{const b=e.target.closest('button');if(!b)return;startDay(b.dataset.day,+b.dataset.lv)};$('cal').onclick=e=>{const d=e.target.dataset.day;if(d)pickDay(d)};
const pickDay=d=>{$('cal').querySelectorAll('button').forEach(b=>b.classList.toggle('now',b.dataset.day==d));$('caldt').textContent=day(dayOf(d));$('calday').innerHTML=dayRow(d)};
$('o-pics').onchange=e=>{opt.pics=e.target.checked;store.set('opt',opt);draw()};
$('pasteGo').onclick=()=>{const r=check($('paste').value);if(r.err)return void($('dmsg').textContent=r.err);$('paste').value='';$('down').close();choose({k:'',p:r.p,lv:r.lv,src:'own'})};
function startEdit(){keep();G={mode:'edit',k:'',p:'0'.repeat(81),v:blank(81),n:blank(81),log:[],t:0,lv:0};SOL=null;geo('',null);reset();sel=0;save();show('play')}
$('hand').onclick=()=>{$('down').close();startEdit()};$('cam').onchange=e=>{const f=e.target.files[0];e.target.value='';if(f)openPhoto(f)};
$('ego').onclick=()=>{const r=check(G.v.join(''));if(r.err){NOTE=r.err;return draw()}choose({k:'',p:r.p,lv:r.lv,src:'own'})};$('ecancel').onclick=()=>{const l=store.get('lib',[]).find(x=>!x.done);l?openSaved(l):begin(pick(...lastPick()))};
$('liblist').onclick=e=>{const b=e.target.closest('button');if(!b)return;const l=store.get('lib',[]);if(b.dataset.d){store.set('lib',l.filter(x=>x.id!=b.dataset.d));if(G.id==b.dataset.d)G.log=[];b.closest('li').remove();return}const g=l.find(x=>x.id==b.dataset.o);if(g)openSaved(g)};
$('weak').onclick=e=>{const k=e.target.dataset.w;if(k)openBook(k)};
const sw=k=>`<label><span data-t="o.${k}"></span><input type="checkbox" id="o-${k}" ${opt[k]?'checked':''}></label>`;
$('opts1').innerHTML=`<label><span data-t="language"></span><select id="o-lang">${Object.entries(LNAME).map(([k,n])=>`<option value="${k}" lang="${HTMLL[k]||k}">${n}</option>`).join('')}</select></label><button id="skinp"></button>`+['big','sound','vib'].map(sw).join('');$('opts2').innerHTML=['check','peer','same','auto','first','clock'].map(sw).join('');
$('prefs').onchange=e=>{const k=e.target.id.slice(2);if(!/^o-/.test(e.target.id))return;opt[k]=e.target.type=='checkbox'?e.target.checked:e.target.value;store.set('opt',opt);if(k=='lang'){setLang(opt.lang);giveOff();skin()}if(k=='first')hot=0,sel=null;NOTE='';draw();fit()};
const drawPrefs=()=>{$('ver').textContent=VERSION;$('lmsg2').textContent=''};
// 판을 갈아 끼운다. 그림을 먼저 받아 두고 바꾸므로 줄과 숫자가 어긋나 보이지 않는다
function skin(){if(!SKINS.includes(opt.skin))opt.skin='paper';const k=opt.skin,s=SK[k];M=s?s.M:26;C=(1000-2*M)/N;$('board').className=isDark(k)?'slate':'paper';const r=document.documentElement.style;['--bg','--deep','--lift','--line'].forEach((v,i)=>s?r.setProperty(v,s.css[i]):r.removeProperty(v));document.querySelector('meta[name=theme-color]').content=s?s.css[0]:'#1f5c49';APP?.color?.(s?s.css[0]:'#1f5c49');$('skinb').innerHTML=$('skinp').innerHTML=`<span>${t('board')}</span><span class="r">${skinName(k)}<img alt="" src="${thumb(k)}"></span>`}
$('skday').onchange=e=>{opt.skday=e.target.checked;store.set('opt',opt);if(opt.skday)setSkin(daySkin())};const daySkin=()=>SKINS[Math.floor((Date.now()-new Date().getTimezoneOffset()*6e4)/864e5)*7%SKINS.length];
const thumb=k=>SK[k]?SK[k].th:ART[k],load=src=>new Promise((a,b)=>{const i=new Image;i.onload=()=>a();i.onerror=b;i.src=src});let want=0;
async function setSkin(k){const w=++want;try{await load(skinSrc(k,N))}catch{return}if(w!=want)return;opt.skin=k;store.set('opt',opt);skin();draw();drawSkins();if(VIEW=='home')drawHome();if(SK[k])for(const n of[9,6,4])if(n!=N)load(skinSrc(k,n)).catch(()=>{})}
function drawSkins(){$('skins').innerHTML=SKINS.map(k=>`<button data-s="${k}" class="${k==opt.skin?'on':''}" aria-pressed="${k==opt.skin}"><img alt="" src="${thumb(k)}"><b>${skinName(k)}</b><small>${skinCc(k)}</small></button>`).join('')}
$('skinb').onclick=$('skinp').onclick=()=>{$('dmenu').close();drawSkins();$('skday').checked=opt.skday;$('dskin').showModal();$('skins').querySelector('.on')?.scrollIntoView({block:'center'})};$('skins').onclick=e=>{const b=e.target.closest('button');if(b){if(opt.skday){opt.skday=false;$('skday').checked=false}setSkin(b.dataset.s)}};
$('bg').onerror=()=>{if(!ART[opt.skin]){opt.skin='paper';skin();draw()}};
addEventListener('keydown',e=>{if(document.querySelector('dialog[open]')||/INPUT|TEXTAREA|SELECT/.test(e.target.tagName)||VIEW!='play')return;const k=e.key,mv={ArrowUp:-N,ArrowDown:N,ArrowLeft:-1,ArrowRight:1}[k],d=/^(?:Digit|Numpad)([1-9])$/.exec(e.code)?.[1];
  if((e.ctrlKey||e.metaKey)&&e.code=='KeyZ'){e.preventDefault();return e.shiftKey?back(redoS,undoS):back(undoS,redoS)}if(e.ctrlKey||e.metaKey||e.altKey)return;
  if(V&&mv){e.preventDefault();return go(V.i+(mv>0?1:-1))}
  if(mv){e.preventDefault();const c=sel;if(c==null)sel=NC>>1;else if(Math.abs(mv)==1)sel=R(c)*N+(K(c)+mv+N)%N;else sel=(c+mv+NC)%NC;hot=0;if(e.shiftKey&&playing()){if(c!=null)multi.add(c);multi.add(sel)}else multi.clear();return draw()}
  if(d&&!V){e.preventDefault();return press(+d,noteOn||e.shiftKey)}if(k=='Backspace'||k=='Delete'||k=='0'){e.preventDefault();return wipe()}
  if(T||e.target.tagName=='BUTTON'&&k=='Enter')return;if(e.code=='KeyN'){noteOn=!noteOn;draw()}else if(e.code=='KeyH')hint();else if(k=='Escape'){multi.clear();H=null;sel=null;hot=0;draw()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden)saveU()});const saveU=()=>{save();if(G)store.set('undo',[G.id,undoS.slice(-60)])};addEventListener('pagehide',saveU);addEventListener('resize',fit);
/*LEARN*/
/*SHELL*/
/*PHOTO*/
/*ROOM*/
/*PWA*/
setLang(opt.lang||autoLang());$('o-lang').value=L;skin();addEventListener('hashchange',fromHash);
{const g=store.get('game',null);if(g?.mode&&g.v?.length&&g.p?.length==g.v.length){G=g;G.k??='';SOL=G.mode=='edit'?(geo('',null),null):solOf(G)}if(G&&(SOL||G.mode=='edit')){if(G.done){if(history.state?.v=='play')review()}else{const u=store.get('undo',null);if(u?.[0]==G.id&&G.id)undoS=u[1];draw();tock()}}else begin(pick('',2),true)}
show(history.state?.v||'home',true);fromHash();if(opt.skday&&daySkin()!=opt.skin)setSkin(daySkin());fit();document.fonts?.ready.then(fit);setTimeout(()=>{const[k,lv]=lastPick();refill(k,lv);refill(k,lv+1)},2500);
if(window.__test)window.__test({get G(){return G},get SOL(){return SOL},get H(){return H},get T(){return T},get V(){return V},get L(){return L},get RM(){return RM},t,say,show,openNew,setSkin,SKINS,INK,multi,mergeBk,nextLv,step:()=>step(stateNow(),SOL),autoLang,PH,cellXY:c=>[X(c)/1000,Y(c)/1000]});
}
