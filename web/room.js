// ───────── 함께 풀기 ─────────
// 같은 주소를 연 사람들이 모인다. 누군가 문제를 고르면 모두에게 열린다. 방장이 없고, 누구나 문제와 자기 진도를 걸어 두므로 나갔다 와도 이어진다.
// 겨루기는 저마다 풀며 진도만 나누고, 나눠 풀기는 칸마다 [숫자, 차례, 적은 사람]을 나눠 차례가 큰 것을 따른다.
/*SECP*/
/*NET*/
/*QR*/
const me=(()=>{try{return sessionStorage.sid??=Math.random().toString(36).slice(2,12)}catch{return Math.random().toString(36).slice(2,12)}})();
var RM=null;let nick=store.get('nick','')||'',rname='',rmode=store.get('rmode','race');
const cleanN=s=>String(s||'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e<>&]/g,'').slice(0,10),nameOf=p=>cleanN(p.n)||t('m.guest')+' '+(10+[...String(p.id)].reduce((a,c)=>a*31+c.charCodeAt(0)|0,7)%90+90)%100,people=()=>{const m=new Map(RM.net?.peers()||[]);m.set(me,RM.P);return[...m.values()].sort((a,b)=>(+a.t||0)-(+b.t||0)||(a.id<b.id?-1:1))};
const okG=g=>g&&typeof g=='object'&&typeof g.id=='string'&&g.id.length<20&&Number.isInteger(g.rd)&&g.rd>0&&g.rd<1e6&&KINDS.includes(g.k)&&Number.isInteger(g.lv)&&g.lv>0&&g.lv<11&&['race','coop'].includes(g.m)&&typeof g.p=='string'&&(g.k=='mini'?/^[0-6]{36}$/:g.k=='pic'?/^[0-4]{16}$/:/^\d{81}$/).test(g.p)&&(g.k!='killer'||okCg(g.cg));
const newer=(a,b)=>!b||a.rd>b.rd||a.rd==b.rd&&a.id<b.id;
const roomUrl=()=>base()+'#t-'+rname;
const newRoom=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');
function enterRoom(name){if(RM&&rname==name)return;if(RM)leaveRoom();if(T)leave();rname=name;store.set('nick',nick);RM={P:{id:me,n:cleanN(nick),t:Date.now()},g:null,net:null,cw:{},born:Date.now(),fin:new Set};show('play');history.replaceState?.({v:'play'},'','#t-'+name);const poke=()=>pull();RM.net=new OpenNet(name,me,poke);RM.iv=setInterval(poke,1500);
  if(G.net&&G.room==name&&!G.done){RM.g=G.net;RM.cw=G.cw||{}}publish();draw();fit()}
function leaveRoom(){const r=RM;RM=null;if(!r)return;clearInterval(r.iv);r.net?.close();if(location.hash.startsWith('#t-'))history.replaceState?.(history.state,'',location.pathname+location.search);if(G.net){delete G.net;delete G.co;save()}draw()}
const prog2=()=>G.net&&RM.g?.id==G.net.id?[G.v.filter((d,c)=>G.p[c]=='0'&&d&&d==SOL[c]).length,G.miss,G.done>1?Math.max(1,Math.round(G.t)):0]:null;
function publish(){if(!RM)return;RM.P={...RM.P,n:cleanN(nick),g:RM.g||undefined,pr:prog2()||undefined,cw:RM.g?.m=='coop'?RM.cw:undefined};RM.net?.set({...RM.P})}
function startAll(o){const g={id:Math.random().toString(36).slice(2,10),rd:(RM.g?.rd||0)+1,k:o.k||'',lv:o.lv,p:o.p,...(o.cg?{cg:o.cg}:{}),m:rmode};adopt(g)}
function adopt(g){const s=solOf(g);geo(G.k,G.cg);if(!s)return;RM.g=g;RM.cw={};RM.fin=new Set;if(T)leave();document.querySelectorAll('dialog[open]').forEach(d=>d.close());begin({k:g.k,lv:g.lv,p:g.p,...(g.cg?{cg:g.cg}:{}),net:g,room:rname,co:g.m=='coop'});publish()}
// 내가 한 칸을 바꿨다
function tell(c,d){if(!RM||!G.net)return;if(G.co){const q=Math.max(0,...Object.values(RM.cw).map(x=>x[1]))+1;RM.cw[c]=[d,q,me];G.w[c]=d?me:undefined;G.cw=RM.cw}publish()}
function pull(){if(!RM)return;let ch=false;for(const p of people()){if(p.id==me)continue;if(okG(p.g)&&newer(p.g,RM.g))adopt(p.g);if(!RM.g||p.g?.id!=RM.g.id||G.net?.id!=RM.g.id)continue;
    if(G.co&&p.cw&&typeof p.cw=='object')for(const[k,x]of Object.entries(p.cw)){const c=+k;if(!(c>=0&&c<NC)||G.p[c]!='0'||!Array.isArray(x)||!Number.isInteger(x[0])||x[0]<0||x[0]>N||!Number.isInteger(x[1])||typeof x[2]!='string')continue;const o=RM.cw[c];if(o&&(o[1]>x[1]||o[1]==x[1]&&o[2]>=x[2]))continue;RM.cw[c]=x;ch=true;if(G.done)continue;if(G.v[c]!=x[0]){if(G.v[c])lift(c);if(x[0]){G.v[c]=x[0];G.n[c]=0;for(const q of SEE[c])G.n[q]&=~bit(x[0]);G.log.push([c,x[0],G.t,x[0]==SOL[c]?0:1,2]);if(x[0]==SOL[c])lit(c)}}G.w[c]=x[0]?x[2]:undefined;if(H)H=null}
    if(!G.co&&p.pr?.[2]>0&&!RM.fin.has(p.id)){RM.fin.add(p.id);NOTE=t('m.done',{s:nameOf(p)});ch=true}}
  if(ch&&!T){G.cw=RM.cw;if(G.co&&!G.done&&G.v.every((x,i)=>x==SOL[i])){finish();return}publish();save();draw()}else drawRoom()}
let rOpen=false,rFor;function drawRoom(){const b=$('table');b.hidden=!RM||!!T;if(b.hidden)return;const l=people(),up=RM.net?.up,on=RM.g&&G.net?.id==RM.g.id;const lo=on&&!G.done;if(rFor!=G.net?.id){rFor=G.net?.id;rOpen=false}b.className=lo&&!rOpen?'low':'';$('tmore').hidden=!lo;$('tmore').innerHTML=ic(rOpen?'x':'menu');$('tmore').ariaExpanded=rOpen;const tot=G.p?[...G.p].filter(x=>x=='0').length:1;
  $('tstat').textContent=!up?t(Date.now()-RM.born>15000?'m.fail':'m.wait'):l.length<2?t('m.alone'):on&&!G.done?t('m.on',{n:l.length}):t('m.ready',{n:l.length});
  $('seats').innerHTML=l.slice(0,8).map(p=>{const q=on&&p.g?.id==RM.g.id&&Array.isArray(p.pr)?p.pr:null,n=q?Math.min(100,100*(+q[0]||0)/tot):0;return`<div><b>${co(nameOf(p))}${p.id==me?` (${t('m.me')})`:''}</b><i style="--p:${n}%">${q?(+q[2]>0?clock(+q[2]):Math.round(n)+'%'):''}</i></div>`}).join('');
  $('modes').innerHTML=['race','coop'].map(m=>`<button data-m="${m}" class="${m==rmode?'on':''}">${t('m.'+m)}</button>`).join('');$('mdesc').textContent=t('m.'+rmode+'2')}
$('modes').onclick=e=>{const m=e.target.dataset.m;if(m){rmode=m;store.set('rmode',m);drawRoom();fit()}};$('tout').onclick=leaveRoom;$('tinv').onclick=openNet;const roomMore=v=>{rOpen=v;drawRoom();$('mid').scrollTop=0;fit()};$('tmore').onclick=()=>roomMore(!rOpen);
function openNet(){if(!rname||!RM)rname=RM?rname:newRoom();$('nick').value=nick;$('nin').hidden=!!RM;const u=roomUrl(),q=qrcode(0,'M');q.addData(u);q.make();const n=q.getModuleCount();let d='';for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(q.isDark(y,x))d+=`M${x+2} ${y+2}h1v1h-1z`;
  $('qr').innerHTML=`<svg viewBox="0 0 ${n+4} ${n+4}" role="img" aria-label="QR" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${n+4}v${n+4}H0z"/><path d="${d}"/></svg>`;$('addr').value=u;$('nshare').hidden=!navigator.share&&!APP;$('invm').textContent='';$('dnet').showModal()}
$('net').onclick=()=>RM?show('play'):openNet();$('nick').onchange=e=>{nick=e.target.value.trim()?cleanN(e.target.value.trim()):'';store.set('nick',nick);publish();drawRoom()};$('nin').onclick=()=>{nick=$('nick').value.trim()?cleanN($('nick').value.trim()):'';$('dnet').close();enterRoom(rname)};
$('ncopy').onclick=async()=>{try{await navigator.clipboard.writeText(roomUrl());$('invm').textContent=t('sh.ok')}catch{$('addr').select()}};$('nshare').onclick=()=>APP?APP.share(t('m.ask')+' '+roomUrl()):navigator.share({title:t('app'),text:t('m.ask'),url:roomUrl()}).catch(()=>{});
addEventListener('pagehide',()=>RM?.net?.bye?.());
