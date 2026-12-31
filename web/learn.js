// ───────── 강의와 문제집 ─────────
// 강의는 같은 판을 쓴다. T가 있는 동안 옆 칸에는 강의가 나오고, 풀던 판은 held에 잠시 넣어 둔다.
// T.sh 0 판만, 1 근거까지, 2 결론까지. T.wait 답을 기다리는 중, T.del 후보를 지우는 문제
const CO=J('course-data'),LES=CO.parts.flatMap(p=>p.L),BK=Object.keys(CO.P);let prog=store.get('learn',{done:{},wrong:{}});
const isDone=id=>!!prog.done[id],keepProg=()=>store.set('learn',prog),pid=([k,i])=>'p/'+k+'/'+CO.P[k][i].slice(0,81),beat=l=>(store.get('rec',{})[l]?.n||0)>0;
const scene=([k,i])=>{const t=CO.P[k][i];return stOf([...t.slice(0,81)].map(Number),t.slice(81).match(/../g).map(a=>parseInt(a,32)))};
const openCourse=()=>show('learn');
function drawCourse(){const n=LES.filter(l=>isDone(l.id)).length,all=BK.flatMap(k=>CO.P[k].map((_,i)=>[k,i])),ok=all.filter(p=>isDone(pid(p))).length,wr=all.filter(p=>prog.wrong[pid(p)]).length,nx=LES.find(l=>l.id==prog.last&&!isDone(l.id))||LES.find(l=>!isDone(l.id));
  $('cgo').textContent=nx?t(n?'l.cont':'l.start',{s:lt(nx)}):t('l.all');$('cgo').disabled=!nx;$('cgo').dataset.l=nx?.id||'';$('cstat').textContent=t('l.stat',{s:n+'/'+LES.length,t:ok+'/'+all.length});$('cbar').style.width=100*(n+ok/4)/(LES.length+all.length/4)+'%';
  $('parts').innerHTML=CO.parts.map(p=>`<section><h2>${ct(p.t)}</h2><p>${ct(p.d)}</p><ol>${p.L.map(l=>`<li><button data-l="${l.id}"><span>${lt(l)}</span><i>${isDone(l.id)?ic('check'):''}</i></button></li>`).join('')}</ol></section>`).join('');$('wrongGo').hidden=!wr;$('wrongGo').textContent=t('l.wrong',{n:wr});
  $('books').innerHTML=BK.map(k=>{const c=CO.P[k].filter((_,i)=>isDone(pid([k,i]))).length,z=CO.P[k].length;return`<button data-b="${k}"><b>${t('q.'+k)}</b><span>${t('l.from',{n:TECH[k]})}</span><i style="--p:${100*c/z}%">${c}/${z}</i></button>`}).join('')}
function startLearn(o){if(!T){save();held={G,SOL,V,g:GEO}}geo('',null);NOTE='';paused=false;V=H=null;$('end').hidden=true;document.body.classList.add('learn');T={...o,i:-1};if(LES.some(l=>l.id==o.id)){prog.last=o.id;keepProg()}stepTo(o.from||0);show('play')}
function leave(){T=null;document.body.classList.remove('learn','ask');({G,SOL,V}=held);geo(...held.g);held=null;sel=null;hot=0;undoS=[];redoS=[]}
function stepTo(i){T.i=i;T.c=T.s[i];T.msg='';T.bad=T.ok=T.hinted=T.showed=T.wait=T.del=false;T.tries=0;T.pick=T.x=null;T.sh=0;sel=null;hot=0;const s=T.c&&{...T.c};T.c=s;if(!s){T.end=true;if(LES.some(l=>l.id==T.id)){prog.done[T.id]=1;keepProg()}return draw()}T.end=false;
  const r=s.e||s.z;if(r){const st=T.st=scene(r);T.k=r[0];T.all=[...FIND[T.k](st)];T.step=step(st);const basicK=TECH[T.k]<4;SOL=brute(st.v,1).sol;G={mode:'learn',k:'',lv:0,p:Array.from(st.v).join(''),v:Array.from(st.v),n:basicK?blank(81):Array.from(st.c),full:true,log:[],t:0};
    if(s.e){T.sh=s.n;T.x=s.n?{...T.step,n0:st.c}:null;if(s.n==1&&basicK)T.x={...T.x,put:[],b:[]};}else{T.wait=true;T.del=!T.step.put.length}}
  else if(!T.st)G={mode:'learn',k:'',lv:0,p:'0'.repeat(81),v:blank(81),n:blank(81),full:false,log:[],t:0};draw()}
const lt=l=>l.k?t('q.'+l.k):l.g?t('l.game',{n:l.g}):ct(l.t);
function solved(m){T.ok=true;T.bad=false;T.wait=false;T.msg=m;const id=pid(T.c.z);if(!T.hinted&&!T.tries)delete prog.wrong[id];else prog.wrong[id]=1;if(!T.showed)prog.done[id]=1;keepProg();click(3);draw()}
function missed(m){T.tries++;T.bad=true;T.msg=m;prog.wrong[pid(T.c.z)]=1;keepProg();click(2);draw()}
function learnPress(d){if(!T.wait)return;if(sel==null){hot=hot==d?0:d;T.msg=t('l.pick',{d});T.bad=false;return draw()}const c=sel,s=T.st;hot=0;const info=m=>{T.msg=m;T.bad=false;draw()};if(s.v[c])return info(t('l.empty'));
  if(!T.del){const x=['fs','hb','hl','ns'].flatMap(k=>[...FIND[k](s)]).find(x=>x.put[0][0]==c&&x.put[0][1]==d);if(x){T.x={...x,n0:s.c};T.sh=2;return solved(say(x.t))}return missed(t(SOL[c]==d?'l.luck':'l.no',{c,d}))}
  if(!(s.c[c]&bit(d)))return info(t('l.nocand',{c,d}));
  T.pick=[c,d];const hit=T.all.find(x=>x.del.some(q=>q[0]==c&&q[1]==d));if(hit){T.pick=null;T.x={...hit,n0:s.c};T.sh=2;return solved(say(hit.t))}
  if(SOL[c]==d)return missed(t('l.keep',{c,d}));const o=ORDER.find(k=>k!='fc'&&k!=T.k&&[...FIND[k](s)].some(x=>x.del.some(q=>q[0]==c&&q[1]==d)));if(o)return info(t('l.other',{s:t('q.'+o),t:t('q.'+T.k)}));missed(t('l.unsure',{c,d}))}
function drawLesson(){const s=T.c,n=T.s.length,p=[];document.body.classList.toggle('ask',!!T.wait);$('ltitle').textContent=T.les?lt(T.les):T.wr?t('l.wrong',{n}):t('q.'+T.bk);$('lcount').textContent=T.end?'':`${T.i+1}/${n}`;$('lfill').style.width=100*(T.end?1:T.i/n)+'%';const btn=(a,s,g)=>`<button data-a="${a}" class="${g?'go':''}">${s}</button>`;let b='';
  if(T.end){const i=LES.findIndex(l=>l.id==T.id),nx=i>=0?LES[i+1]:null;p.push(t(i>=0?'l.end':'l.end2'));b=(nx?btn('nextl',t('l.next',{s:lt(nx)}),1):'')+btn('home',t('l.list'))}
  else{if(s.t!=null)p.push(ct(s.t));if(s.e&&s.n==1)p.push(say(T.step.n));if(s.e&&s.n==2)p.push(say(T.step.t));
    if(s.z)p.push({q:T.del?t('l.qdel',{s:t('q.'+T.k)}):t('l.qput')});
    if(s.g)p.push(t(beat(s.g)?'l.game2':'l.game1',{n:s.g}));
    if(s.z&&!T.ok)b+=btn('hint',t('hint'))+btn('answer',t('l.ans'));if(s.g)b+=btn('game',t('l.game',{n:s.g}),1);b+=`<span class="mv">${T.i?btn('prev',t('prev')):''}${btn('next',t(s.z&&!T.ok?'l.skip':T.i==n-1?'l.finish':'next'),!(s.z&&!T.ok)&&!s.g)}</span>`}
  $('ltext').innerHTML=p.map(t=>t.q?`<p class="q">${co(t.q)}</p>`:`<p>${co(t)}</p>`).join('');const m=$('lmsg');m.hidden=!T.msg;m.className=T.ok?'ok':T.bad?'no':'';m.innerHTML=(T.ok&&!T.showed?`<strong>${t('l.right')}</strong> `:'')+co(T.msg);$('lbtn').innerHTML=b;if(T.msg&&T.at!=T.msg){T.at=T.msg;m.scrollIntoView({block:'nearest'})}if(T.li!=T.i){T.li=T.i;$('lscroll').scrollTop=0}}
$('lbtn').onclick=e=>{const a=e.target.closest('button')?.dataset.a;if(!a||!T)return;if(a=='next')stepTo(T.i+1);else if(a=='prev')stepTo(T.i-1);else if(a=='home')openCourse();else if(a=='nextl')openLesson(LES[LES.findIndex(l=>l.id==T.id)+1].id);
  else if(a=='hint'){T.hinted=true;T.bad=false;T.msg=say(T.step.n);draw()}else if(a=='answer'){T.showed=T.hinted=true;T.pick=null;T.x={...T.step,n0:T.st.c};T.sh=2;solved(say(T.step.t))}
  else if(a=='game'){const lv=T.c.g;prog.done[T.id]=1;keepProg();leave();begin(pick('',lv))}};
const openLesson=id=>{const l=LES.find(l=>l.id==id);startLearn({id,les:l,s:l.s})};
function openBook(k,list){const a=list||CO.P[k].map((_,i)=>[k,i]);startLearn({id:'book',bk:k,wr:!!list,s:a.map(z=>({z})),from:list?0:Math.max(0,a.findIndex(p=>!isDone(pid(p))))})}
$('course').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;if(d.l)openLesson(d.l);else if(d.b)openBook(d.b)};$('wrongGo').onclick=()=>openBook('',BK.flatMap(k=>CO.P[k].map((_,i)=>[k,i])).filter(p=>prog.wrong[pid(p)]));
