// ───────── 말 ─────────
// 문장은 lang/의 줄들이고, 자리표시 {이름}의 첫 글자가 값의 종류를 정한다. 한국어는 {d|을}처럼 조사를 붙이고, 다른 말은 칸을 R3C5로 적는다.
const DICT=J('lang'),LNAME={ko:'한국어',en:'English',ja:'日本語',zs:'简体中文',zt:'繁體中文',es:'Español',pt:'Português (Brasil)',fr:'Français',de:'Deutsch',it:'Italiano',ru:'Русский',tr:'Türkçe',vi:'Tiếng Việt',id:'Bahasa Indonesia',th:'ไทย'},HTMLL={zs:'zh-Hans',zt:'zh-Hant',pt:'pt-BR'};
function autoLang(l=navigator.languages?.length?navigator.languages:[navigator.language||'en']){for(const x of l){const a=String(x).toLowerCase(),k=a.split(/[-_]/)[0];if(k=='zh')return/tw|hk|mo|hant/.test(a)?'zt':'zs';const m={in:'id'}[k]||k;if(DICT[m])return m}return'en'}
let L='ko';
// 그림 판에서는 숫자 d를 특별한 글자로 바꿔 두었다가 co()가 작은 그림으로 바꾼다. 조사는 동물 이름을 따른다
const PICS=()=>N==4||N==6&&opt.pics,pd=d=>PICS()&&+d>0&&+d<7?String.fromCharCode(0xE000+ +d):d,ANI=['','토끼','곰','개구리','병아리','돼지','코끼리'];
const bat=w=>{w=String(w);let c=w.at(-1);if(c>='\uE001'&&c<='\uE006')c=ANI[c.charCodeAt(0)-0xE000].at(-1);return/\d/.test(c)?[17,8,0,16,0,0,1,8,8,0][c]:/[가-힣]/.test(c)?(c.charCodeAt(0)-44032)%28:0};
const JO={은:['은','는'],이:['이','가'],을:['을','를'],과:['과','와'],이면:['이면','면']},NUMK={두:[,'한','두','세','네'],둘:[,'하나','둘','셋','넷']};
const mod=(w,m)=>JO[m]?w+JO[m][bat(w)?0:1]:m=='로'?w+(bat(w)&&bat(w)!=8?'으로':'로'):NUMK[m]?.[w]??w;
const BOX4=['왼쪽 위','오른쪽 위','왼쪽 아래','오른쪽 아래'],BOXK=['왼쪽 위','위','오른쪽 위','왼쪽','가운데','오른쪽','왼쪽 아래','아래','오른쪽 아래'],BOX6=['왼쪽 위','오른쪽 위','왼쪽 가운데','오른쪽 가운데','왼쪽 아래','오른쪽 아래'];
const un=u=>u<N?t('u.r',{n:u+1}):u<2*N?t('u.c',{n:u-N+1}):u<3*N?L=='ko'?(N==9?BOXK:N==4?BOX4:BOX6)[u-2*N]+' 상자':t('u.b',{n:u-2*N+1}):t(u==3*N?'u.d1':'u.d2');
const cn=c=>L=='ko'?`${R(c)+1}행 ${K(c)+1}열`:`R${R(c)+1}C${K(c)+1}`,uniq=l=>[...new Set(l)].sort((a,b)=>a-b);
const cns=l=>{l=uniq(l);if(L=='ko'&&l.length>1){if(l.every(c=>R(c)==R(l[0])))return`${R(l[0])+1}행 ${l.map(c=>K(c)+1).join('·')}열`;if(l.every(c=>K(c)==K(l[0])))return`${l.map(c=>R(c)+1).join('·')}행 ${K(l[0])+1}열`}return l.map(cn).join(', ')};
const inU=(l,u)=>u<2*N?uniq(l).map(c=>u<N?K(c)+1:R(c)+1).join('·')+(u<N?'열':'행'):cns(l);
const ds=l0=>{const l=l0.map(pd);return L=='ko'&&l.length==2?mod(l[0],'과')+' '+l[1]:l.join(', ')};
const lines=w=>L=='ko'&&w.every(u=>u<2*N)?w.map(u=>u%N+1).join('·')+(w[0]<N?'행':'열'):w.map(un).join(', ');
function gone(x){const m=new Map;for(const[c,d]of x)m.set(d,[...(m.get(d)||[]),c]);const g=new Map;if(L!='ko'){for(const[d,l]of m){const k=cns(l);g.set(k,[...(g.get(k)||[]),d])}return[...g].map(([k,D])=>`${k} ≠ ${D.sort().map(pd).join(', ')}`).join('; ')+(L=='th'?'':/^z|ja/.test(L)?'。':'.')}
  for(const[d,l]of m){const k=l.length>4?`색칠한 ${l.length}칸`:cns(l);g.set(k,[...(g.get(k)||[]),d])}return[...g].map(([k,D])=>`${k}에서 ${mod(ds(D.sort()),'을')}`).join(', ')+' 지웁니다.'}
// 꼬리: 한국어는 문장으로, 다른 말은 화살표로
const chain=p=>L=='ko'&&p.length<=8?p.slice(1).map((x,i)=>i%2?`${mod(cn(x[0]),'은')} ${mod(pd(x[1]),'이')} 아니고`:`${mod(cn(x[0]),'이')} ${pd(x[1])}`).join(', '):L=='ko'?`선을 따라 번갈아 이어 가면 결국 ${mod(cn(p.at(-1)[0]),'이')} ${pd(p.at(-1)[1])}`:p.slice(1).map((x,i)=>`${cn(x[0])}${i%2?'≠':'='}${pd(x[1])}`).join(' → ');
const FMT={d:pd,u:un,c:cn,l:cns,D:ds,x:gone,w:lines,p:chain};
function t(k,a={}){let s=k=='del'?'{x}':k=='k.mini'?'6×6':DICT[L]?.[k]??DICT.en[k]??k;return s.replace(/\{(\w+?)(?:@(\w+))?((?:\|[^|}]+)*)\}/g,(_,n,at,m)=>{let v=a[n];if(v==null)return'';v=at?inU(v,a[at]):(FMT[n[0]]??String)(v);for(const x of m.split('|').slice(1))v=mod(v,x);return v})}
const SP=()=>/^z|ja/.test(L)?'':' ',say2=(...l)=>l.filter(Boolean).join(SP()),say=q=>say2(...(Array.isArray(q[0])?q:[q]).map(([k,a])=>t(k,a))),lvn=n=>t('lv',{n,s:t('lv'+n)}),ct=i=>DICT[L].course[i]??DICT.en.course[i];
const clock=x=>{x=x/1000|0;const h=x/3600|0,m=(x/60|0)%60;return(h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x%60).padStart(2,'0')},span=x=>{x=Math.max(1,Math.round(x/1000));return x<60?t('sec',{n:x}):t('min',{n:x/60|0})+(x%60?SP()+t('sec',{n:x%60}):'')};
const co=s=>s.replace(/[&<>]/g,c=>'&#'+c.charCodeAt(0)+';').replace(/(\d(?:·\d)*행 \d(?:·\d)*열|R\dC\d)/g,'<b>$1</b>').replace(/[\uE001-\uE006]/g,c=>`<svg class="ani" viewBox="-50 -56 100 106" role="img" aria-label="${c.charCodeAt(0)-0xE000}">${ANIM[c.charCodeAt(0)-0xE000-1]}</svg>`);
// 글자가 단추보다 길면 줄인다
function fit(){for(const b of document.querySelectorAll('#tools button>span,#tabs button,#kinds button,#modes button,#bar button>span,.days b,#fill,#endbtn button')){b.style.fontSize='';const box=b.tagName=='SPAN'||b.tagName=='B'?b.parentNode:b;let s=parseFloat(getComputedStyle(b).fontSize);while(box.clientWidth&&(b.scrollWidth>box.clientWidth||box.scrollWidth>box.clientWidth)&&s>9){s-=.5;b.style.fontSize=s+'px'}}}
function setLang(l){L=DICT[l]?l:'en';document.documentElement.lang=HTMLL[L]||L;document.title=t('app');for(const e of document.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);for(const e of document.querySelectorAll('[data-ta]'))e.ariaLabel=e.title=t(e.dataset.ta);for(const e of document.querySelectorAll('[data-ph]'))e.placeholder=e.ariaLabel=t(e.dataset.ph);document.querySelector('link[rel=manifest]')?.setAttribute('href',`manifest-${L}.json`)}
