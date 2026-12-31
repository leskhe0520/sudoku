// web/logic.js를 Node에서 쓴다. 판의 모양이 바뀌는 값은 X.geo()로 읽는다
const fs=require('fs');module.exports=new Function(fs.readFileSync(__dirname+'/../web/logic.js','utf8')+';return{brute,solve,grade,level,rng,str81,parse81,FIND,TECH,ORDER,LVS,stOf,start,apply,step,shuffle,basic,DG,POP,bit,clash,follow,sees,setGeo,make,dig,geo:()=>({N,NC,U,UOF,SEE,CG,VC})}')();
