// node test/logic.js : 모든 기술의 모든 결론을 정답과 맞춰 보고, 섞어도 단계가 같은지 본다
const X=require('../tools/lib'),fs=require('fs'),{brute,solve,setGeo,grade,FIND,ORDER,stOf,apply,step,shuffle,parse81,rng,DG,bit}=X,f=process.argv[2];
let L=f?fs.readFileSync(f,'utf8').trim().split('\n').map(l=>JSON.parse(l)):Object.entries(JSON.parse(fs.readFileSync(__dirname+'/../course/bank.json','utf8'))).flatMap(([k,o])=>Object.entries(o).flatMap(([lv,a])=>a.map(p=>({k,p:(Array.isArray(p)?p[0]:p),cg:Array.isArray(p)?p[1]:null,lv:+lv}))));if(process.argv[3])L=L.slice(0,+process.argv[3]);
let bad=0,n={},mix=0,moved=0;const rnd=rng(7),fail=(...a)=>{if(bad++<20)console.log('틀림',...a)};
for(const x of L){setGeo(x.k,x.cg);const g=parse81(x.p),b=solve(g);if(b.n!=1){fail('정답 수',x.p,b.n);continue}
  const s=stOf(g);s.g=g;for(let it=0;it<400&&s.v.some(v=>!v);it++){for(const k of ORDER){if(k=='fc'&&it%9)continue;let i=0;for(const y of FIND[k](s)){n[k]=(n[k]||0)+1;for(const[c,d]of y.put)if(b.sol[c]!=d)fail(k,'넣기',x.p,JSON.stringify(y.t));for(const[c,d]of y.del){if(b.sol[c]==d)fail(k,'지우기',x.p,JSON.stringify(y.t));if(!(s.c[c]&bit(d)))fail(k,'없는 후보',y.t)}if(!y.put.length&&!y.del.length)fail(k,'빈 결론');if(!Array.isArray(y.t[0])||typeof y.n[0]!='string')fail(k,'글',JSON.stringify(y.t));if(++i>25)break}}
    const y=step(s,b.sol);if(!y){fail('멈춤',x.p);break}apply(s,y)}
  if(String(s.v)!=String(b.sol))fail('다 못 풂',x.p);
  const h=grade(g);if(X.level(g)!=x.lv)fail('단계 기록',x.p,x.lv,h.lv);const z=shuffle(x.p,x.cg,rnd);setGeo(x.k,z.cg);const g2=grade(parse81(z.p));mix++;if(g2.lv!=h.lv){moved++;}}
console.log('문제',L.length,'기술별 확인',n,'섞은 뒤 단계가 달라진 문제',moved+'/'+mix,'잘못',bad);process.exit(bad?1:0);
