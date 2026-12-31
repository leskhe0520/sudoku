// ───────── 판과 풀이 기술 ─────────
// 판의 모양(GEO)은 바꿔 끼운다. ''는 보통 9×9, 'mini'는 6×6, 'pic'은 그림으로 하는 4×4, 'x'는 대각선, 'killer'는 합 묶음.
// 줄(unit)은 행, 열, 상자, (있으면) 대각선 차례. 후보는 비트. 문장은 여기서 만들지 않고 [글 이름, 값들]만 돌려준다(web/lang.js가 말로 바꾼다).
// 값 이름의 첫 글자가 종류다: u 줄, c 칸, l 칸들, D 숫자들, d 숫자, x 지울 후보, n 수, w 줄 묶음
let N=9,NC=81,BW=3,BH=3,ALL=511,KIND='',CG=null,VC=[];let R,K,Q,U,UOF,SEE,EYE;
const bit=d=>1<<d-1,POP=Array.from({length:512},(_,m)=>{let n=0;for(;m;m&=m-1)n++;return n}),DG=Array.from({length:512},(_,m)=>[1,2,3,4,5,6,7,8,9].filter(d=>m&bit(d)));
// cg는 "묶음 이름 81글자|합.합.합…"
function setGeo(kind='',cg=null){KIND=kind||'';N={mini:6,pic:4}[kind]||9;NC=N*N;BW=N==4?2:3;BH=N/BW;ALL=(1<<N)-1;const n=N;R=c=>c/n|0;K=c=>c%n;Q=c=>(R(c)/BH|0)*(n/BW)+(K(c)/BW|0);
  U=Array.from({length:3*N},(_,u)=>Array.from({length:NC},(_,c)=>c).filter(c=>u<N?R(c)==u:u<2*N?K(c)==u-N:Q(c)==u-2*N));if(kind=='x')U.push(Array.from({length:9},(_,i)=>i*10),Array.from({length:9},(_,i)=>i*8+8));
  UOF=Array.from({length:NC},(_,c)=>U.flatMap((l,u)=>l.includes(c)?[u]:[]));CG=null;VC=[];if(cg){const[m,s]=cg.split('|'),id=[...new Set(m)],sum=s.split('.').map(Number);CG=id.map((x,i)=>({s:sum[i],l:[...m].flatMap((y,c)=>y==x?[c]:[])}))}
  SEE=Array.from({length:NC},(_,c)=>{const s=new Set(UOF[c].flatMap(u=>U[u]));for(const g of CG||[])if(g.l.includes(c))g.l.forEach(x=>s.add(x));s.delete(c);return[...s]});EYE=SEE.map(l=>{const a=new Uint8Array(NC);l.forEach(c=>a[c]=1);return a});if(CG)innies()}
const sees=(a,b)=>EYE[a][b]==1;
// 45 규칙: 줄 하나나 이웃한 줄 둘을 덮는 묶음을 빼고 남는 칸(안쪽), 밖으로 삐져나온 한 칸(바깥쪽)
function innies(){const add=us=>{const S=new Set(us.flatMap(u=>U[u])),T=45*us.length;if(S.size!=9*us.length)return;let ins=0,all=0,left=new Set(S),out=[];for(const g of CG){const i=g.l.filter(c=>S.has(c));if(!i.length)continue;all+=g.s;if(i.length==g.l.length){ins+=g.s;i.forEach(c=>left.delete(c))}else out.push(...g.l.filter(c=>!S.has(c)))}
    if(left.size&&left.size<=3)VC.push({u:us,l:[...left],s:T-ins});if(out.length==1)VC.push({u:us,l:out,s:all-T,out:1})};
  for(let u=0;u<27;u++)add([u]);for(const o of[0,9])for(let i=0;i<8;i++)add([o+i,o+i+1]);for(const[a,b]of[[18,19],[19,20],[21,22],[22,23],[24,25],[25,26],[18,21],[21,24],[19,22],[22,25],[20,23],[23,26]])add([a,b])}
setGeo();
const cells=t=>[...t.replace(/[^0-9.\-_*]/g,'')].map(x=>+x||0),parse81=t=>{const s=cells(t);return s.length==NC&&s.every(d=>d<=N)?s:null},str81=v=>Array.from(v).join('');
const basic=v=>{const c=new Uint16Array(NC);for(let i=0;i<NC;i++)if(!v[i]){let m=ALL;for(const p of SEE[i])if(v[p])m&=~bit(v[p]);c[i]=m}return c};
const clash=v=>{const o=new Set;for(let i=0;i<NC;i++)if(v[i])for(const p of SEE[i])if(v[p]==v[i])o.add(i);return[...o]};

// 정답을 센다(많아야 lim개까지, 합 묶음은 따지지 않는다). 가장 좁은 칸부터 채운다
function brute(v,lim=2,rnd){const g=Uint8Array.from(v),r=new Uint16Array(U.length).fill(ALL);let n=0,sol=null,work=0;for(let i=0;i<NC;i++)if(g[i])for(const u of UOF[i]){if(!(r[u]&bit(g[i])))return{n:0,sol};r[u]&=~bit(g[i])}
  const E=[];for(let i=0;i<NC;i++)if(!g[i])E.push(i);
  (function go(k){if(k==E.length){n++;sol??=Uint8Array.from(g);return n>=lim}if(++work>4e5){n=9;return true}
    let b=-1,bm=0,bn=10;for(let i=k;i<E.length;i++){const o=UOF[E[i]];let m=r[o[0]]&r[o[1]]&r[o[2]];for(let j=3;j<o.length;j++)m&=r[o[j]];const q=POP[m];if(q<bn){bn=q;b=i;bm=m;if(q<2)break}}
    if(!bn)return false;const c=E[b];E[b]=E[k];E[k]=c;const l=DG[bm],ds=rnd&&l.length>1?[...l].sort(()=>rnd()-.5):l;
    for(const d of ds){const m=bit(d);g[c]=d;for(const u of UOF[c])r[u]&=~m;const s=go(k+1);for(const u of UOF[c])r[u]|=m;if(s)return true}
    g[c]=0;E[k]=E[b];E[b]=c;return false})(0);return{n,sol}}

const comb=(l,n)=>n?l.flatMap((x,i)=>comb(l.slice(i+1),n-1).map(r=>[x,...r])):[[]];
const at=(s,u,d)=>U[u].filter(c=>s.c[c]&bit(d)),empty=(s,u)=>U[u].filter(c=>!s.v[c]);
const mk=(k,o)=>({k,put:[],del:[],a:[],b:[],u:[],l:[],path:[],w:0,...o});
// 합이 s가 되게 채울 때 칸마다 올 수 있는 숫자
function sums(s,l,sum){const v=l.map(c=>s.v[c]),m=l.map((c,i)=>v[i]?bit(v[i]):s.c[c]),ok=l.map(()=>0),sets=new Set,p=[];if(m.some(x=>!x))return{ok,sets};const lo=m.map(x=>DG[x][0]),hi=m.map(x=>DG[x].at(-1)),L=[0],H=[0];for(let i=l.length;i-->0;){L.unshift(L[0]+lo[i]);H.unshift(H[0]+hi[i])}
  (function go(i,r){if(i==l.length){if(!r){p.forEach((d,j)=>ok[j]|=bit(d));sets.add([...p].sort().join('+'))}return}if(r<L[i]||r>H[i])return;for(const d of DG[m[i]]){if(d>r)break;let bad=false;for(let j=0;j<i;j++)if(p[j]==d&&sees(l[i],l[j])){bad=true;break}if(bad)continue;p[i]=d;go(i+1,r-d)}p.length=i})(0,sum);return{ok,sets:[...sets]}}

const FIND={
  *fs(s){for(let u=0;u<U.length;u++){const e=empty(s,u);if(e.length==1&&POP[s.c[e[0]]]==1){const d=DG[s.c[e[0]]][0];yield mk('fs',{put:[[e[0],d]],u:[u],n:['n.fs',{u}],t:[['t.fs',{u,d}]]})}}},
  *hs(s,k){for(let u=0;u<U.length;u++){if(k=='hb'!=(u>=2*N&&u<3*N))continue;for(let d=1;d<=N;d++){const l=at(s,u,d);if(l.length!=1)continue;const c=l[0],by=new Set;let note=false;const e=empty(s,u).filter(x=>x!=c);for(const x of e){const p=SEE[x].find(y=>s.v[y]==d&&by.has(y))??SEE[x].find(y=>s.v[y]==d);p==null?note=true:by.add(p)}
      yield mk(k,{put:[[c,d]],u:[u],b:[...by].map(x=>[x,d]),w:e.length+by.size+(note?5:0),n:['n.hs',{u,d}],t:[['t.hs',{u,d,c}],[note?'t.hs2':'t.hs1',{d}]]})}}},
  *hb(s){yield*FIND.hs(s,'hb')},*hl(s){yield*FIND.hs(s,'hl')},
  *ns(s){for(let c=0;c<NC;c++)if(POP[s.c[c]]==1){const d=DG[s.c[c]][0],b=[];let cut=false;for(let x=1;x<=N;x++)if(x!=d){const p=SEE[c].find(y=>s.v[y]==x);p==null?cut=true:b.push([p,x])}
      yield mk('ns',{put:[[c,d]],b,w:cut?9:Math.min(...UOF[c].map(u=>empty(s,u).length)),n:['n.ns',{c}],t:[['t.ns',{c,d}],[cut?'t.ns2':'t.ns1',{}]]})}},
  // 합 묶음: 조합에 들 수 없는 숫자를 지운다
  *kc(s){for(const g of CG||[]){const e=g.l.filter(c=>!s.v[c]);if(!e.length)continue;if(g.l.length==1){yield mk('kc',{put:[[g.l[0],g.s]],n:['n.kc',{n:g.s,l:g.l}],t:[['t.kc',{n:g.s,l:g.l,s:String(g.s)}]]});continue}const{ok,sets}=sums(s,g.l,g.s),del=g.l.flatMap((c,i)=>s.v[c]?[]:DG[s.c[c]&~ok[i]].map(d=>[c,d]));if(del.length)yield mk('kc',{del,a:e.flatMap(c=>DG[s.c[c]].filter(d=>!del.some(x=>x[0]==c&&x[1]==d)).map(d=>[c,d])),w:sets.length+e.length,n:['n.kc',{n:g.s,l:g.l}],t:[sets.length<6?['t.kc',{n:g.s,l:g.l,s:sets.join(', ')}]:['t.kc2',{n:g.s,l:g.l}],['del',{x:del}]]})}},
  *kf(s){for(const g of VC){const e=g.l.filter(c=>!s.v[c]);if(!e.length)continue;const{ok}=sums(s,g.l,g.s),del=g.l.flatMap((c,i)=>s.v[c]?[]:DG[s.c[c]&~ok[i]].map(d=>[c,d])),one=g.l.length==1;if(one&&(g.s<1||g.s>9))continue;if(!del.length&&!(one&&POP[s.c[e[0]]]==1))continue;
      yield mk('kf',{put:one?[[e[0],g.s]]:[],del:one?[]:del,a:one?[]:e.flatMap(c=>DG[s.c[c]&ok[g.l.indexOf(c)]].map(d=>[c,d])),u:g.u,w:g.l.length*3+g.u.length,n:['n.kf',{w:g.u}],t:[[g.out?'t.kfo':'t.kf',{w:g.u,n:45*g.u.length,l:g.l,s:g.s}],...one?[]:[['del',{x:del}]]]})}},
  *lk(s,box){for(let u=0;u<U.length;u++){const isB=u>=2*N&&u<3*N;if(isB!=box)continue;for(let d=1;d<=N;d++){const l=at(s,u,d);if(l.length<2||l.length>3)continue;for(const v of UOF[l[0]]){if(v==u||box==(v>=2*N&&v<3*N)||!l.every(c=>UOF[c].includes(v)))continue;const del=at(s,v,d).filter(c=>!l.includes(c)).map(c=>[c,d]);if(!del.length)continue;
        yield mk(box?'lp':'lc',{a:l.map(c=>[c,d]),del,u:[u,v],n:['n.lk',{u,d}],t:[['t.lk',{u,d,l,u2:v}],['del',{x:del}]]})}}}},
  *lp(s){yield*FIND.lk(s,true)},*lc(s){yield*FIND.lk(s,false)},
  *nk(s,n,k){for(let u=0;u<U.length;u++){const e=empty(s,u);if(e.length<=n)continue;for(const l of comb(e.filter(c=>POP[s.c[c]]>1&&POP[s.c[c]]<=n),n)){const m=l.reduce((a,c)=>a|s.c[c],0);if(POP[m]!=n)continue;const D=DG[m],del=[];for(let c=0;c<NC;c++)if(!s.v[c]&&l.every(x=>sees(x,c)))for(const d of DG[s.c[c]&m])del.push([c,d]);if(!del.length)continue;
        yield mk(k,{a:l.flatMap(c=>DG[s.c[c]].map(d=>[c,d])),del,u:[u],w:e.length,n:[n==2?'n.np':'n.nk',{u,n}],t:[['t.nk',{u,l,D,n}],['del',{x:del}]]})}}},
  *np(s){yield*FIND.nk(s,2,'np')},*nt(s){yield*FIND.nk(s,3,'nt')},*nq(s){yield*FIND.nk(s,4,'nq')},
  *hk(s,n,k){for(let u=0;u<U.length;u++){const X=[];for(let d=1;d<=N;d++){const q=at(s,u,d).length;if(q>1&&q<=n)X.push(d)}for(const p of comb(X,n)){const l=[...new Set(p.flatMap(d=>at(s,u,d)))];if(l.length!=n)continue;const m=p.reduce((a,d)=>a|bit(d),0),del=l.flatMap(c=>DG[s.c[c]&~m].map(d=>[c,d]));if(!del.length)continue;
        yield mk(k,{a:l.flatMap(c=>DG[s.c[c]&m].map(d=>[c,d])),del,u:[u],n:['n.hk',{u,n}],t:[['t.hk',{u,l,D:p,n}],['del',{x:del}]]})}}},
  *hp(s){yield*FIND.hk(s,2,'hp')},*ht(s){yield*FIND.hk(s,3,'ht')},*hq(s){yield*FIND.hk(s,4,'hq')},
  *fish(s,n,k){for(let d=1;d<=N;d++)for(const row of[1,0]){const base=Array.from({length:N},(_,i)=>row?i:N+i).filter(u=>{const q=at(s,u,d).length;return q>1&&q<=n}),ix=row?1:0;for(const p of comb(base,n)){const l=p.flatMap(u=>at(s,u,d)),v=[...new Set(l.map(c=>UOF[c][ix]))].sort((a,b)=>a-b);if(v.length!=n)continue;const del=v.flatMap(u=>at(s,u,d)).filter(c=>!l.includes(c)).map(c=>[c,d]);if(!del.length)continue;
        yield mk(k,{a:l.map(c=>[c,d]),del,u:p,n:[row?'n.fr':'n.fc',{d,n}],t:[['t.fish',{w:p,w2:v,d}],['del',{x:del}]]})}}},
  *xw(s){yield*FIND.fish(s,2,'xw')},*sw(s){yield*FIND.fish(s,3,'sw')},*jf(s){yield*FIND.fish(s,4,'jf')},
  *sk(s){for(let d=1;d<=N;d++)for(const o of[0,N])for(let i=o;i<o+N;i++)for(let j=i+1;j<o+N;j++){const p=at(s,i,d),q=at(s,j,d);if(p.length!=2||q.length!=2)continue;const x=o?0:1;for(const[a,b]of[[p[0],p[1]],[p[1],p[0]]])for(const[e,f]of[[q[0],q[1]],[q[1],q[0]]])if(UOF[a][x]==UOF[e][x]&&UOF[b][x]!=UOF[f][x])yield*two(s,'sk',d,b,a,e,f,[i,j],UOF[a][x])}},
  *kt(s){for(let d=1;d<=N;d++)for(let i=0;i<N;i++)for(let j=N;j<2*N;j++){const p=at(s,i,d),q=at(s,j,d);if(p.length!=2||q.length!=2)continue;for(const[a,b]of[[p[0],p[1]],[p[1],p[0]]])for(const[e,f]of[[q[0],q[1]],[q[1],q[0]]])if(a!=e&&Q(a)==Q(e)&&Q(b)!=Q(a)&&Q(f)!=Q(e))yield*two(s,'kt',d,b,a,e,f,[i,j],2*N+Q(a))}},
  *xy(s){for(let p=0;p<NC;p++)if(POP[s.c[p]]==2){const[x,y]=DG[s.c[p]],w=SEE[p].filter(c=>POP[s.c[c]]==2&&POP[s.c[c]&s.c[p]]==1);for(const a of w)if(s.c[a]&bit(x))for(const b of w)if(s.c[b]&bit(y)&&!sees(a,b)){const z=s.c[a]&~bit(x);if(z!=(s.c[b]&~bit(y)))continue;const Z=DG[z][0],del=SEE[a].filter(c=>sees(c,b)&&c!=p&&s.c[c]&z).map(c=>[c,Z]);if(!del.length)continue;
        yield mk('xy',{a:[[p,x],[p,y],[a,x],[b,y]],b:[[a,Z],[b,Z]],del,l:[[p,x,a,x],[p,y,b,y]],n:['n.xy',{c:p}],t:[['t.xy',{c:p,d:x,d2:y,c2:a,c3:b,d3:Z}],['del',{x:del}]]})}}},
  *xz(s){for(let p=0;p<NC;p++)if(POP[s.c[p]]==3){const w=SEE[p].filter(c=>POP[s.c[c]]==2&&!(s.c[c]&~s.c[p]));for(const[a,b]of comb(w,2)){const z=s.c[a]&s.c[b];if(POP[z]!=1)continue;const Z=DG[z][0],del=SEE[p].filter(c=>c!=a&&c!=b&&sees(c,a)&&sees(c,b)&&s.c[c]&z).map(c=>[c,Z]);if(!del.length)continue;const x=DG[s.c[a]&~z][0],y=DG[s.c[b]&~z][0];
        yield mk('xz',{a:[[p,x],[p,y],[a,x],[b,y]],b:[[p,Z],[a,Z],[b,Z]],del,l:[[p,x,a,x],[p,y,b,y]],n:['n.xz',{c:p}],t:[['t.xz',{c:p,d:x,d2:y,c2:a,c3:b,d3:Z}],['del',{x:del}]]})}}},
  *ww(s){const B=[];for(let c=0;c<NC;c++)if(POP[s.c[c]]==2)B.push(c);for(const[a,b]of comb(B,2))if(s.c[a]==s.c[b]&&!sees(a,b))for(const[x,z]of[DG[s.c[a]],[...DG[s.c[a]]].reverse()]){const del=SEE[a].filter(c=>sees(c,b)&&s.c[c]&bit(z)).map(c=>[c,z]);if(!del.length)continue;for(let u=0;u<U.length;u++){const l=at(s,u,x);if(l.length!=2||l.includes(a)||l.includes(b))continue;const[e,f]=sees(l[0],a)&&sees(l[1],b)?l:sees(l[1],a)&&sees(l[0],b)?[l[1],l[0]]:[];if(e==null)continue;
          yield mk('ww',{a:[[a,x],[b,x],[e,x],[f,x]],b:[[a,z],[b,z]],del,u:[u],l:[[a,x,e,x],[e,x,f,x,1],[f,x,b,x]],n:['n.ww',{D:[x,z].sort(),d:x}],t:[['t.ww',{u,d:x,l:[e,f],c:a,c2:b,d2:z}],['del',{x:del}]]})}}},
  // 정답이 하나라는 약속을 쓰는 두 기술은 줄과 상자만 있는 판에서만 맞다
  *ur(s){if(KIND=='x'||KIND=='killer')return;const I=Array.from({length:N},(_,i)=>i);for(const[r,q]of comb(I,2))for(const[x,y]of comb(I,2)){const l=[r*N+x,r*N+y,q*N+x,q*N+y];if(l.some(c=>!s.c[c])||new Set(l.map(Q)).size!=2)continue;for(const c of l){const o=l.filter(z=>z!=c),m=s.c[o[0]];if(POP[m]!=2||!o.every(z=>s.c[z]==m)||(s.c[c]&m)!=m||s.c[c]==m)continue;const D=DG[m],del=D.map(d=>[c,d]);
          yield mk('ur',{a:o.flatMap(z=>D.map(d=>[z,d])),del,n:['n.ur',{}],t:[['t.ur',{D,c}],['del',{x:del}]]})}}},
  *bg(s){if(KIND=='x'||KIND=='killer')return;let z=-1;for(let c=0;c<NC;c++)if(s.c[c]){const n=POP[s.c[c]];if(n==2)continue;if(n!=3||z>=0)return;z=c}if(z<0)return;const d=DG[s.c[z]].find(d=>UOF[z].every(u=>at(s,u,d).length==3));if(!d)return;for(let u=0;u<U.length;u++)for(let x=1;x<=N;x++){const n=at(s,u,x).length-(x==d&&UOF[z].includes(u)?1:0);if(n&&n!=2)return}
    yield mk('bg',{put:[[z,d]],a:DG[s.c[z]].map(x=>[z,x]),n:['n.bg',{}],t:[['t.bg',{c:z,d}]]})},
  // 꼬리 잇기: "이쪽이 아니면 저쪽"을 번갈아 이은 길. 양 끝 가운데 하나는 반드시 참이다
  *ch(s,k){const M=NC*10,id=(c,d)=>c*10+d,st=[],wk=[];for(let c=0;c<NC;c++)for(const d of DG[s.c[c]]){const S=[],W=[];
      if(k!='xc'){for(const u of UOF[c]){const l=at(s,u,d);if(l.length==2)S.push(id(l[0]==c?l[1]:l[0],d))}}if(k!='sc'&&POP[s.c[c]]==2)S.push(id(c,DG[s.c[c]&~bit(d)][0]));
      for(const p of SEE[c])if(s.c[p]&bit(d))W.push(id(p,d));if(k=='ai')for(const x of DG[s.c[c]&~bit(d)])W.push(id(c,x));st[id(c,d)]=S;wk[id(c,d)]=W}
    const best=[];for(let c=0;c<NC;c++)for(const d of DG[s.c[c]]){const a=id(c,d);if(!st[a].length)continue;const on=new Int32Array(M).fill(-1),off=new Int32Array(M).fill(-1);off[a]=a;let q=[a],dep=0;while(q.length&&dep<7){const nx=[];dep++;for(const x of q)for(const y of st[x])if(on[y]<0){on[y]=x;
            const C=y/10|0,D=y%10;if(y>=a){let del=[],put=[];if(y==a)put=[[c,d]];else if(D==d)del=SEE[c].filter(p=>p!=C&&sees(p,C)&&s.c[p]&bit(d)).map(p=>[p,d]);else if(C==c)del=DG[s.c[c]&~bit(d)&~bit(D)].map(x=>[c,x]);else if(sees(c,C)){if(s.c[c]&bit(D))del.push([c,D]);if(s.c[C]&bit(d))del.push([C,d])}
              if(del.length||put.length){const P=[y];let z=y,o=true;while(!(z==a&&!o)){z=o?on[z]:off[z];o=!o;P.push(z)}best.push({P:P.reverse(),del,put,dep})}}
            for(const z of wk[y])if(off[z]<0){off[z]=y;nx.push(z)}}q=nx}}
    best.sort((x,y)=>x.dep-y.dep);for(const{P,del,put}of best){const p=P.map(x=>[x/10|0,x%10]),l=p.slice(1).map((x,i)=>[...p[i],...x,i%2?0:1]).filter(x=>x[0]!=x[2]),[a,b]=[p[0],p.at(-1)];
      yield mk(k,{put,del,a:p.filter((_,i)=>i%2),b:p.filter((_,i)=>!(i%2)),l,w:p.length,n:k=='xc'?['n.xc',{}]:k=='sc'?['n.sc',{d:a[1]}]:['n.ai',{c:a[0],d:a[1]}],
        t:[['t.ch',{c:a[0],d:a[1],p}],put.length?['t.ch1',{c:a[0],d:a[1]}]:['t.ch2',{c:a[0],d:a[1],c2:b[0],d2:b[1]}],...put.length?[]:[['del',{x:del}]]]})}},
  *sc(s){yield*FIND.ch(s,'sc')},*xc(s){yield*FIND.ch(s,'xc')},*ai(s){yield*FIND.ch(s,'ai')},
  // 넣어 보기: 한 숫자를 넣고 뻔한 칸만 따라가다 막히면, 그 숫자는 아니다
  *fc(s){let best=null;for(let c=0;c<NC;c++)for(const d of DG[s.c[c]]){const r=follow(s,c,d,best?best.path.length:60);if(r&&(!best||r.path.length<best.path.length))best={c,d,...r}}
    if(best){const{c,d,path,why}=best;yield mk('fc',{del:[[c,d]],path,u:why.u==null?[]:[why.u],a:[[c,d]],n:['n.try',{c,d}],t:[why.u==null?['t.try1',{c,d,n:path.length-1,c2:why.c}]:['t.try2',{c,d,n:path.length-1,u:why.u,d2:why.d}],['t.try',{c,d}]]})}},
};
function*two(s,k,d,b,a,e,f,us,j){const del=SEE[b].filter(c=>sees(c,f)&&c!=a&&c!=e&&s.c[c]&bit(d)).map(c=>[c,d]);if(!del.length)return;
  yield mk(k,{a:[[a,d],[e,d]],b:[[b,d],[f,d]],del,u:us,l:[[b,d,a,d,1],[a,d,e,d],[e,d,f,d,1]],n:['n.'+k,{d}],t:[['t.two',{d,u:us[0],l:[a,b],u2:us[1],l2:[e,f],c:a,c2:e,c3:b,c4:f}],['del',{x:del}]]})}
function follow(s,c,d,max){const v=s.v.slice(),m=s.c.slice(),path=[];const put=(c,d)=>{v[c]=d;m[c]=0;path.push([c,d]);for(const p of SEE[c])if(m[p]&bit(d))m[p]&=~bit(d)};put(c,d);
  for(;;){if(path.length>=max)return null;for(let i=0;i<NC;i++)if(!v[i]&&!m[i])return{path,why:{c:i}};
    let go=false;for(let u=0;u<U.length&&!go;u++){for(let x=1;x<=N;x++){let n=0,w=-1,has=false;for(const i of U[u]){if(v[i]==x){has=true;break}if(m[i]&bit(x)){n++;w=i}}if(has)continue;if(!n)return{path,why:{u,d:x}};if(n==1){put(w,x);go=true;break}}}
    if(!go){const i=m.findIndex((x,i)=>!v[i]&&POP[x]==1);if(i<0)return null;put(i,DG[m[i]][0])}}}

// ── 기술 차례(쉬운 것부터)와 단계 ──
const TECH={fs:1,hb:1,hl:2,ns:3,kc:3,kf:4,lp:4,lc:4,np:5,hp:5,nt:6,ht:6,nq:6,hq:6,xw:7,sk:7,kt:7,xy:8,xz:8,ww:8,sw:8,ur:8,jf:9,bg:9,sc:9,xc:9,ai:9,fc:10,bf:10},ORDER=Object.keys(TECH).filter(k=>k!='bf');
const stOf=(v,c)=>({v:Uint8Array.from(v),c:c?Uint16Array.from(c):basic(v)});
// 합 묶음 판은 첫머리에 합을 맞출 수 없는 숫자를 한꺼번에 뺀 상태로 시작한다(메모 채우기도 같다)
function start(v){const s=stOf(v);if(CG)for(const g of CG){const{ok}=sums(s,g.l,g.s);g.l.forEach((c,i)=>{if(!s.v[c]&&ok[i])s.c[c]&=ok[i]})}return s}
function apply(s,x){for(const[c,d]of x.put)if(!s.v[c]){s.v[c]=d;s.c[c]=0;for(const p of SEE[c])s.c[p]&=~bit(d)}for(const[c,d]of x.del)s.c[c]&=~bit(d)}
// 지금 판에서 가장 쉬운 다음 한 걸음. 같은 기술이면 눈에 잘 띄는 것부터
const EASY=['fs','hb','hl','ns','np','kc','kf'];
function step(s,sol){for(const k of ORDER){let b=null;for(const x of FIND[k](s)){if(!b||x.w<b.w)b=x;if(!EASY.includes(k))break}if(b)return b}
  if(sol){let c=-1;for(let i=0;i<NC;i++)if(!s.v[i]&&(c<0||POP[s.c[i]]<POP[s.c[c]]))c=i;if(c>=0)return mk('bf',{put:[[c,sol[c]]],n:['n.bf',{c}],t:[['t.bf',{c,d:sol[c]}]]})}return null}
// 난이도: 쉬운 기술로 풀리는 데까지 한꺼번에 풀고, 막힐 때만 다음 기술을 꺼낸다. 그래서 판을 돌리거나 숫자를 바꿔도 같은 단계가 나온다
function grade(v,max=10){const s=stOf(v),use={};let top='fs';for(;;){if(s.v.every(x=>x))return{ok:true,top,lv:TECH[top],use,sol:s.v};let hit=false;for(const k of ORDER){if(TECH[k]>max)break;const a=[...FIND[k](s)];if(!a.length)continue;use[k]=(use[k]||0)+1;if(ORDER.indexOf(k)>ORDER.indexOf(top))top=k;for(const x of a)apply(s,x);hit=true;break}
    if(!hit||s.v.some((x,i)=>!x&&!s.c[i]))return{ok:false,top,lv:10,use}}}
// 정답이 하나인지: 보통 판은 세어 보고, 합 묶음 판은 논리만으로 끝까지 풀리는지 본다(풀리면 정답은 하나뿐이다)
function solve(v){if(!CG)return brute(v,2);const g=grade(v);return g.ok&&!clash(g.sol).length&&CG.every(q=>q.l.reduce((a,c)=>a+g.sol[c],0)==q.s)?{n:1,sol:g.sol}:{n:0,sol:null}}

// ── 새 문제 ──
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const LVS={'':[1,2,3,4,5,6,7,8,9,10],mini:[1,2,3,4,7,8],pic:[1,2,3],x:[1,2,3,4,5,8,9],killer:[3,4,5,6]};
// 조건에 맞는 문제가 나올 때까지 만들고 버리기를 되풀이한다
function dig(kind,lv,rnd,cap=10){const sol=brute(new Uint8Array(NC),1,rnd).sol;if(!sol)return null;
  if(kind=='killer'){const id=new Int8Array(81).fill(-1),L=[],big=lv<5?3:4;for(const c of [...Array(81).keys()].sort(()=>rnd()-.5)){if(id[c]>=0)continue;const l=[c],n=2+(rnd()*(big-.6)|0);id[c]=L.length;while(l.length<n){const o=l.flatMap(x=>[K(x)>0?x-1:-1,K(x)<8?x+1:-1,x-9,x+9]).filter(x=>x>=0&&x<81&&id[x]<0&&!l.some(y=>sol[y]==sol[x]));if(!o.length)break;const x=o[rnd()*o.length|0];id[x]=L.length;l.push(x)}L.push(l)}
    const seen=new Map,nm='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';if(L.length>60||L.filter(l=>l.length==1).length>6)return null;const cg=Array.from(id,i=>{if(!seen.has(i))seen.set(i,seen.size);return nm[seen.get(i)]}).join('')+'|'+[...seen.keys()].map(i=>L[i].reduce((a,c)=>a+sol[c],0)).join('.');setGeo('killer',cg);const v=new Uint8Array(81),g=grade(v,Math.min(lv,9));setGeo('killer');return g.ok?{p:str81(v),lv:g.lv,cg,top:g.top}:null}
  const v=[...sol],o=[...Array((NC+1)/2|0).keys()].sort(()=>rnd()-.5),stop=kind=='pic'?[0,10,7,0][lv]:kind=='mini'?(lv<3?[0,16,13][lv]:0):lv>3?(kind=='x'?17+(rnd()*8|0):0):[0,38,32,26][lv]+(rnd()*6|0),half=rnd()<.6;let n=NC;
  for(const i of o){if(n<=stop)break;const j=NC-1-i,a=v[i],b=v[j];v[i]=v[j]=0;if(brute(v,2).n==1){n-=i==j?1:2;continue}v[j]=b;v[i]=a;if(half||i==j)continue;v[i]=0;if(brute(v,2).n==1){n--;continue}v[i]=a;v[j]=0;if(brute(v,2).n==1){n--;continue}v[j]=b}
  const g=grade(v,kind=='pic'?10:cap);return g.ok?{p:str81(v),lv:KIND=='pic'?level(v):g.lv,top:g.top,n}:null}
// 4×4는 모두 쉬운 기술로 풀리므로 처음 놓인 수로 단계를 나눈다
const level=v=>KIND=='pic'?(n=>n>8?1:n>6?2:3)(v.filter(x=>x).length):grade(v).lv;
function make(kind,lv,rnd,ms=2e4){setGeo(kind);for(const t=Date.now();Date.now()-t<ms;){const x=dig(kind,lv,rnd,lv);if(x&&x.lv==lv)return x}return null}
// 같은 난이도의 다른 판: 숫자 바꾸기, 줄 바꾸기, 돌리기. 대각선 판은 대각선이, 합 묶음 판은 합이 지켜지는 것만 한다
function shuffle(p,cg,rnd){const mix=n=>{const a=Array.from({length:n},(_,i)=>i);for(let i=n;i-->1;){const j=rnd()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a},line=(b,n)=>mix(N/n).flatMap(x=>mix(n).map(i=>x*n+i));let d=[0,...mix(N).map(x=>x+1)],r,c,t=N==9&&rnd()<.5;
  if(KIND=='x'||KIND=='killer'){const I=[0,1,2,3,4,5,6,7,8],f=()=>rnd()<.5?I:[...I].reverse();r=f();c=f();if(KIND=='x'&&rnd()<.5){const s=x=>[2,1,0,3,4,5,8,7,6][x];r=r.map(s);c=c.map(s)}}else{r=line(0,BH);c=line(0,BW)}
  const from=i=>{const y=r[R(i)],x=c[K(i)];return t?x*N+y:y*N+x},at=Array.from({length:NC},(_,i)=>from(i)),v=[...p].map(Number);if(!cg)return{p:at.map(i=>d[v[i]]).join('')};
  const[m,s]=cg.split('|'),ids=[...new Set(m)],S=s.split('.').map(Number),nm=at.map(i=>m[i]).join(''),flip=rnd()<.5,o=[...new Set(nm)];return{p,cg:nm+'|'+o.map(x=>{const q=S[ids.indexOf(x)];return flip?10*[...m].filter(y=>y==x).length-q:q}).join('.')}}
