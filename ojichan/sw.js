
self.addEventListener('push',e=>{
 let data={title:'お爺ちゃんLINE',body:'新しいメッセージが来たよ',url:'./'};
 try{data={...data,...e.data.json()}}catch(_){}
 e.waitUntil(self.registration.showNotification(data.title,{body:data.body,icon:'icon.png',badge:'icon.png',data:{url:data.url}}));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const url=e.notification.data&&e.notification.data.url||'./';
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
  for(const c of cs){if('focus' in c){c.navigate(url);return c.focus()}}
  return clients.openWindow(url);
 }));
});
self.addEventListener('fetch',e=>{});
