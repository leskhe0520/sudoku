// ───────── 앱으로 설치, 인터넷 없이 열기 ─────────
let askInst=null;if(onWeb&&!/claude/.test(location.host)){for(const[r,h]of[['icon','icon-192.png'],['manifest',`manifest-${L}.json`],['apple-touch-icon','icon-192.png']]){const l=document.createElement('link');l.rel=r;l.href=h;document.head.append(l)}
  navigator.serviceWorker?.register('sw.js').catch(()=>{});$('inst').hidden=matchMedia('(display-mode:standalone)').matches||!!navigator.standalone;
  addEventListener('beforeinstallprompt',e=>{e.preventDefault();askInst=e});addEventListener('appinstalled',()=>{$('inst').hidden=true;askInst=null})}
$('inst').onclick=()=>{$('lmsg2').scrollIntoView({block:'center'});if(askInst){askInst.prompt();askInst=null;return}const u=navigator.userAgent;$('lmsg2').textContent=t(/iPhone|iPad/.test(u)||navigator.maxTouchPoints>1&&/Mac/.test(u)?'i.ios':/Android/.test(u)?'i.and':'i.pc')};
