self.addEventListener('push', e => {
  let d = {title:'サソマルコ', body:''};
  try { d = Object.assign(d, e.data.json()); } catch(_) { if(e.data) d.body = e.data.text(); }
  e.waitUntil(self.registration.showNotification(d.title, {body:d.body, icon:'icon.png', badge:'icon.png', data:{url:d.url||'./'}}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.matchAll({type:'window', includeUncontrolled:true}).then(cs => {
    for (const c of cs) { if ('focus' in c) return c.focus(); }
    return clients.openWindow(e.notification.data.url || './');
  }));
});
