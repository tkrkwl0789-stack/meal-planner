importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/11.10.0/firebase-messaging-compat.js');
firebase.initializeApp({apiKey:"AIzaSyB2Ztx1VKtddgaRjvMtwOFBbrc8Ua-l5pQ",authDomain:"bamgaeng-meal-web.firebaseapp.com",projectId:"bamgaeng-meal-web",messagingSenderId:"1065350246308",appId:"1:1065350246308:web:b9fc0de236a35384dfdb31"});
firebase.messaging().onBackgroundMessage(p=>{const n=p.data||{};return self.registration.showNotification(n.title||'밤갱 부부 일상❤️',{body:n.body||'새 알림',tag:n.eventId,data:{url:n.url}})});
self.addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.openWindow('https://tkrkwl0789-stack.github.io/meal-planner/'))});
