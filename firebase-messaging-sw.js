self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
// V12.25: reuse the installed app when possible; preserve exact notification target.
const appBase=new URL('./',self.location.href);
const appPath=p=>p.replace(/index\.html$/,'');
function isAppUrl(u){return u.origin===appBase.origin&&appPath(u.pathname)===appPath(appBase.pathname)}
function askClient(client,data,ms=350){return new Promise(resolve=>{const ch=new MessageChannel();let done=false;const finish=v=>{if(done)return;done=true;clearTimeout(timer);ch.port1.close();resolve(v)};const timer=setTimeout(()=>finish(null),ms);ch.port1.onmessage=e=>finish(e.data);try{client.postMessage(data,[ch.port2])}catch{finish(null)}})}
self.addEventListener('notificationclick',e=>{e.notification.close();e.stopImmediatePropagation();e.waitUntil((async()=>{let url;try{url=new URL(e.notification.data?.url||e.notification.data?.FCM_MSG?.data?.url||e.notification.data?.FCM_MSG?.fcmOptions?.link||appBase.href,appBase);if(!isAppUrl(url))url=appBase}catch{url=appBase}const windows=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>{try{return isAppUrl(new URL(c.url))}catch{return false}});const statuses=await Promise.all(windows.map(async c=>({c,status:await askClient(c,{type:'BAMGAENG_PWA_STATUS'})})));const ordered=statuses.sort((a,b)=>Number(!!b.status?.standalone)-Number(!!a.status?.standalone)||Number(!!b.status?.ready)-Number(!!a.status?.ready));for(const {c:client,status} of ordered){try{await client.focus();if(status?.ready){const reply=await askClient(client,{type:'BAMGAENG_OPEN',url:url.href},650);if(reply?.accepted)return}const moved=await client.navigate(url.href);if(moved){await moved.focus();return}}catch{} }await self.clients.openWindow(url.href)})())});
// Network-first navigation only. No private data or HTML is stored in Cache Storage.
self.addEventListener('fetch',e=>{if(e.request.mode!=='navigate'||e.request.method!=='GET')return;try{if(!isAppUrl(new URL(e.request.url)))return}catch{return}e.respondWith(fetch(e.request).catch(()=>new Response('<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>밤갱 부부 일상</title><body style="font:16px system-ui;background:#f4f6f1;padding:24px;color:#253b30"><h2>인터넷 연결을 확인해 주세요.</h2><p>연결 후 앱을 다시 열거나 새로고침해 주세요.</p><button onclick="location.reload()">다시 연결</button></body></html>',{status:503,headers:{'Content-Type':'text/html; charset=utf-8'}})))});
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');
firebase.initializeApp({apiKey:"AIzaSyB2Ztx1VKtddgaRjvMtwOFBbrc8Ua-l5pQ",authDomain:"bamgaeng-meal-web.firebaseapp.com",projectId:"bamgaeng-meal-web",messagingSenderId:"1065350246308",appId:"1:1065350246308:web:b9fc0de236a35384dfdb31"});


const diagCache='bamgaeng-push-diag-v1228';
const diagKey=new URL('__push_diagnostic_local__',appBase).href;
let diagState={};
async function diagRead(){try{const c=await caches.open(diagCache);const r=await c.match(diagKey);if(r)diagState={...await r.json(),...diagState}}catch{}return diagState}
async function diagSave(patch){await diagRead();Object.assign(diagState,patch);try{const c=await caches.open(diagCache);await c.put(diagKey,new Response(JSON.stringify(diagState),{headers:{'Content-Type':'application/json'}}))}catch{}}
self.addEventListener('message',e=>{if(e.data?.type!=='BAMGAENG_PUSH_DIAG')return;e.waitUntil((async()=>{const d=await diagRead();e.ports[0]?.postMessage({version:'12.30',received:d.received||null,shown:d.shown||null})})())});
firebase.messaging().onBackgroundMessage(async p=>{await diagSave({received:Date.now(),shown:'표시 처리 중'});if(p.notification){await diagSave({shown:'FCM 자동 표시 메시지 접수 (휴대폰 알림창 확인)'});return}const n=p.data||{};try{await self.registration.showNotification(n.title||'밤갱 부부 일상❤️',{body:n.body||'새 알림',tag:n.eventId,icon:new URL('icon-192.png',appBase).href,vibrate:[200,100,200],data:{url:n.url}});await diagSave({shown:'직접 표시 요청 성공'})}catch(e){await diagSave({shown:'표시 실패: '+e.message});throw e}});
