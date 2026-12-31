// node course/build_course.js [뽑은 문제.txt …] : 단계별 문제 은행(bank.json), 기술별 연습 문제와 강의(course.json)
// 연습 문제는 "더 쉬운 기술을 다 써서, 이제 이 기술이 있어야 나아가는 장면"만 쓴다. 파일을 주지 않으면 있는 문제로 강의만 다시 엮는다.
const fs=require('fs'),D=__dirname+'/',X=require('../tools/lib'),{TECH,ORDER,FIND,stOf,apply,parse81,brute,rng,POP}=X,files=process.argv.slice(2),rnd=rng(20261227);
const pack=s=>Array.from(s.v).join('')+Array.from(s.c,m=>m.toString(32).padStart(2,'0')).join('');
const KEYS=ORDER.filter(k=>!['fs','jf','nq','hq','bg','fc','kc','kf'].includes(k));let P;
if(files.length){
  const all=files.flatMap(f=>fs.readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l))),bank=JSON.parse(fs.readFileSync(D+'bank.json','utf8')),B={},need=[,[38,46],[31,37],[26,32]];
  for(let lv=1;lv<=10;lv++){const g={};for(const x of all)if(x.lv==lv&&(!need[lv]||x.n>=need[lv][0]&&x.n<=need[lv][1]))(g[x.top]??=[]).push(x);const out=[],ks=Object.keys(g);for(const k of ks)g[k].sort(()=>rnd()-.5);while(out.length<120&&ks.some(k=>g[k].length))for(const k of ks)if(g[k].length&&out.length<120){const x=g[k].pop();if(lv<9||X.grade(parse81(x.p)).lv==lv)out.push(x.p)}B[lv]=out;console.log(lv,out.length,ks.join(' '))}
  bank['']=B;fs.writeFileSync(D+'bank.json',JSON.stringify(bank));
  P={};for(const k of KEYS){const src=all.filter(x=>k=='ns'?x.top=='ns':k=='hb'||k=='hl'?x.top==k&&x.n<38:x.use[k]&&TECH[x.top]<=Math.max(TECH[k],5)+1).sort(()=>rnd()-.5).slice(0,900),C=[];
    for(const x of src){const s=stOf(parse81(x.p));for(let i=0;i<300;i++){let j;for(j of ORDER){const a=[...FIND[j](s)];if(!a.length)continue;if(j==k){C.push([a.length+(a[0].del.length>1?-.4:0)+(a[0].w>9?1:0),pack(s)]);i=999}else for(const y of a)apply(s,y);break}}if(C.length>150)break}
    C.sort((a,b)=>a[0]-b[0]);P[k]=C.slice(0,k=='hb'||k=='hl'||k=='ns'?40:16).sort(()=>rnd()-.5).slice(0,14).map(x=>x[1]);console.log(k,C.length,'→',P[k].length)}
  fs.writeFileSync(D+'problems.json',JSON.stringify(P))}
else P=JSON.parse(fs.readFileSync(D+'problems.json','utf8'));
// 0번과 1번은 강의의 그림으로, 2~4번은 강의 끝 연습으로, 전체는 문제집으로 쓴다
const show=(k,i,n,...t)=>({e:[k,i],n,t}),pz=(k,...i)=>i.map(j=>({z:[k,j]})),L=(id,t,k,...s)=>({id,t,k,s:s.flat()});
const parts=[
 {t:'처음 풀어 보기',d:'규칙을 익히고, 메모 없이 한 칸씩 채웁니다.',L:[
  L('rule','규칙과 첫 칸','',{t:['스도쿠는 빈칸을 1부터 9까지의 숫자로 채우는 퍼즐입니다.','가로 한 줄(행), 세로 한 줄(열), 굵은 선으로 묶인 3×3 상자마다 1부터 9까지가 꼭 한 번씩 들어갑니다. 더하기나 빼기는 쓰지 않습니다.'],e:['hb',0],n:0},
    {t:['추측은 필요 없습니다. 잘 만든 문제는 정답이 하나뿐이고, 앞뒤를 따져 보면 확실한 칸이 늘 있습니다.','이 게임에서는 막힐 때마다 힌트가 다음에 볼 곳과 그 까닭을 알려 줍니다.']},show('hb',0,2,'가장 쉬운 길은 숫자 하나를 골라 상자 하나를 들여다보는 것입니다.')),
  L('box','상자에서 한 자리 찾기','hb',show('hb',1,1,'숫자 하나를 정하고, 상자의 빈칸마다 그 숫자가 들어갈 수 있는지 봅니다. 같은 행이나 열에 이미 그 숫자가 있으면 들어갈 수 없습니다.'),show('hb',1,2,'하나씩 지워 가다 한 칸만 남으면 그곳이 답입니다.'),{t:['판에 많이 나온 숫자부터 살펴보면 빨리 찾습니다. 숫자판 아래의 작은 수가 그 숫자의 남은 개수입니다.']},pz('hb',2,3,4)),
  L('line','행과 열에서 한 자리 찾기','hl',show('hl',0,1,'상자에서 더 나오지 않으면 같은 일을 가로줄과 세로줄에서 합니다.'),show('hl',0,2,'줄의 빈칸을 하나씩 짚으며, 그 칸의 상자와 다른 방향 줄에 숫자가 있는지 봅니다.'),pz('hl',2,3,4)),
  L('one','숫자 하나뿐인 칸','ns',show('ns',0,1,'이번에는 거꾸로 칸 하나를 정하고, 들어갈 수 있는 숫자를 1부터 세어 봅니다.'),show('ns',0,2,'같은 행, 열, 상자를 합쳐 여덟 숫자가 이미 보이면 남은 하나가 답입니다. 빈칸이 적은 줄이 만나는 곳에서 잘 나옵니다.'),pz('ns',2,3,4)),
  {id:'g2',t:'실전: 2단계 풀기',g:2,s:[{g:2,t:['지금까지 배운 것만으로 풀리는 문제입니다. 힌트를 써도 괜찮습니다.']}]}]},
 {t:'후보를 적고 지우기',d:'메모를 시작합니다. 숫자를 넣는 대신 안 되는 숫자를 지웁니다.',L:[
  L('point','상자가 줄을 막기','lp',{t:['여기부터는 칸마다 들어갈 수 있는 숫자, 곧 후보를 작게 적습니다. 메모 단추를 켜고 숫자를 누르거나, 설정 옆의 ‘메모 채우기’로 한 번에 적을 수 있습니다.','후보를 지워 나가다 보면 하나만 남는 칸이 생깁니다.'],e:['lp',0],n:0},show('lp',0,1,'어떤 숫자의 자리가 한 상자 안에서 한 줄에 몰려 있으면, 정확히 어느 칸인지는 몰라도 그 줄의 몫이라는 것은 알 수 있습니다.'),show('lp',0,2),pz('lp',2,3,4)),
  L('claim','줄이 상자를 막기','lc',show('lc',0,1,'앞의 것을 뒤집은 모양입니다. 한 줄에서 숫자의 자리가 모두 같은 상자 안에 있는 경우입니다.'),show('lc',0,2),pz('lc',2,3,4)),
  L('pair','두 칸 짝','np',show('np',0,1,'같은 줄이나 상자에 후보가 똑같이 둘뿐인 칸이 두 곳 있으면, 두 숫자는 그 두 칸이 나눠 갖습니다.'),show('np',0,2),show('np',1,2,'다른 판에서 한 번 더 보겠습니다.'),pz('np',2,3,4)),
  L('hpair','숨은 두 칸 짝','hp',show('hp',0,1,'이번에는 칸이 아니라 숫자를 봅니다. 두 숫자가 똑같은 두 칸에만 들어갈 수 있으면, 그 칸에 적힌 다른 후보는 모두 거짓입니다.'),show('hp',0,2,'다른 후보에 가려 잘 보이지 않아 ‘숨은’ 짝이라고 부릅니다.'),pz('hp',2,3,4)),
  L('triple','세 칸 짝','nt',show('nt',0,1,'세 칸의 후보를 모두 합쳐 숫자가 셋뿐이면 같은 일이 일어납니다. 칸마다 셋을 다 갖고 있을 필요는 없습니다.'),show('nt',0,2),show('ht',0,2,'숫자 셋이 세 칸에만 들어가는 ‘숨은 세 칸 짝’도 있습니다.'),pz('nt',2,3),pz('ht',2)),
  {id:'g5',t:'실전: 5단계 풀기',g:5,s:[{g:5,t:['두 칸 짝까지 쓰면 풀리는 문제입니다. ‘메모 채우기’로 시작해 보세요.']}]}]},
 {t:'숫자 하나로 판 전체 보기',d:'한 숫자만 남기고 보면 멀리 떨어진 줄이 서로 묶입니다.',L:[
  L('xwing','X윙','xw',show('xw',0,1,'숫자 하나만 봅니다. 두 행에서 그 숫자의 자리가 똑같은 두 열에만 있으면, 두 행은 두 열을 하나씩 나눠 갖습니다.'),show('xw',0,2,'놓이는 모양이 대각선 둘 가운데 하나라서 X윙이라고 부릅니다.'),pz('xw',2,3,4)),
  L('sky','고층 건물','sk',show('sk',0,1,'두 자리뿐인 줄이 두 개 있고 한쪽 끝만 나란한 모양입니다. 높이가 다른 건물 두 채처럼 보입니다.'),show('sk',0,2,'나란한 쪽에는 둘 다 올 수 없으니, 반대쪽 끝 가운데 적어도 하나는 참입니다.'),pz('sk',2,3,4)),
  L('kite','연 모양','kt',show('kt',0,1,'두 자리뿐인 행 하나와 열 하나가 같은 상자 안에서 만나는 모양입니다.'),show('kt',0,2),pz('kt',2,3,4)),
  L('sword','황새치','sw',show('sw',0,1,'X윙을 세 줄로 넓힌 것입니다. 세 줄의 자리를 모두 합쳐 세 줄 안에 들어가면 됩니다. 영어로 스워드피시라고 부릅니다.'),show('sw',0,2),pz('sw',2,3))]},
 {t:'후보 둘인 칸으로 엮기',d:'후보가 둘뿐인 칸은 “이것 아니면 저것”이라 가장 좋은 실마리입니다.',L:[
  L('xyw','XY윙','xy',show('xy',0,1,'후보가 둘뿐인 칸 세 개가 숫자 셋을 돌려 가며 나눠 가진 모양입니다. 가운데 칸이 나머지 두 칸을 모두 봅니다.'),show('xy',0,2),show('xy',1,2,'다른 판입니다. 가운데 칸이 어느 쪽이든 결과가 같다는 점을 따라가 보세요.'),pz('xy',2,3,4)),
  L('xyz','XYZ윙','xz',show('xz',0,1,'가운데 칸이 후보를 셋 다 가진 경우입니다. 지울 수 있는 곳은 세 칸을 모두 보는 칸으로 좁아집니다.'),show('xz',0,2),pz('xz',2,3)),
  L('wwing','W윙','ww',show('ww',0,1,'후보가 똑같은 두 칸이 멀리 떨어져 있을 때, 한 숫자의 두 자리가 다리를 놓아 줍니다.'),show('ww',0,2),pz('ww',2,3,4)),
  L('rect','네모 금지','ur',show('ur',0,1,'정답이 하나뿐이라는 약속을 이용합니다. 네 칸이 모두 같은 두 후보만 가지면 서로 맞바꿀 수 있어 정답이 둘이 됩니다.'),show('ur',0,2,'그런 모양은 나올 수 없으므로, 네 번째 칸은 두 숫자가 아닙니다.'),pz('ur',2,3))]},
 {t:'길게 이어 따라가기',d:'“아니라면”을 이어 붙여 멀리 있는 두 칸을 묶습니다.',L:[
  L('single','한 숫자 잇기','sc',show('sc',0,1,'고층 건물과 연을 길게 늘인 것입니다. 두 자리뿐인 줄(실선)과 서로 보는 사이(점선)를 번갈아 잇습니다.'),show('sc',0,2,'실선으로 시작해 실선으로 끝나면, 양 끝 가운데 하나는 반드시 참입니다.'),pz('sc',2,3)),
  L('stone','징검다리','xc',show('xc',0,1,'후보가 둘뿐인 칸을 징검다리처럼 밟고 갑니다. 한 칸이 정해지면 다음 칸도 정해집니다.'),show('xc',0,2),pz('xc',2,3)),
  L('chain','꼬리 잇기','ai',show('ai',0,1,'두 자리뿐인 줄과 후보 둘인 칸을 가리지 않고 잇습니다. 지금까지 배운 거의 모든 기술이 이 하나에 들어 있습니다.'),show('ai',0,2),pz('ai',2,3)),
  {id:'g8',t:'실전: 8단계 풀기',g:8,s:[{g:8,t:['윙과 황새치가 나오는 문제입니다. 막히면 힌트를 한 번만 눌러 어디를 볼지만 확인하고 직접 찾아보세요.']}]}]}];
// 강의에 쓰는 장면이 모두 있고, 설명이 나오는지 확인한다
for(const p of parts)for(const l of p.L)for(const s of l.s){const r=s.e||s.z;if(!r)continue;const x=P[r[0]]?.[r[1]];if(!x)throw Error('장면 없음 '+l.id+' '+r);const st=stOf([...x.slice(0,81)].map(Number),x.slice(81).match(/../g).map(a=>parseInt(a,32)));const y=X.step(st);if(y.k!=r[0])throw Error('기술이 다름 '+r+' '+y.k)}
for(const k in P)for(const x of P[k]){const v=[...x.slice(0,81)].map(Number);if(brute(v,2).n!=1)throw Error('정답 수 '+k)}
// 말은 차례대로 번호를 붙여 떼어 내고, 번역은 lang/course/에 같은 차례로 적는다
const T=[],w=x=>T.push(x)-1;for(const p of parts){p.t=w(p.t);p.d=w(p.d);for(const l of p.L){if(l.k||l.g)delete l.t;else l.t=w(l.t);for(const s of l.s)if(s.t?.length)s.t=w(s.t.join(' '));else delete s.t}}
fs.mkdirSync(D+'../lang/course',{recursive:true});fs.writeFileSync(D+'../lang/course/ko.txt',T.join('\n')+'\n');fs.writeFileSync(D+'course.json',JSON.stringify({parts,P}));console.log('강의',parts.reduce((a,p)=>a+p.L.length,0),'문제',Object.values(P).reduce((a,x)=>a+x.length,0),(fs.statSync(D+'course.json').size>>10)+'KB');
