// node tools/mine.js 종류(-, mini, x, killer) 단계(0이면 전부) 씨앗 초 : 문제를 만들어 한 줄씩 적는다
const X=require('./lib'),[,,k,lv,seed,sec]=process.argv,kind=k=='-'?'':k,rnd=X.rng(+seed*7919),t=Date.now(),S=X.LVS[kind];let i=0;
while(Date.now()-t<sec*1000){X.setGeo(kind);const x=X.dig(kind,+lv||S[i++%S.length],rnd);if(x)console.log(JSON.stringify({k:kind,...x}))}
