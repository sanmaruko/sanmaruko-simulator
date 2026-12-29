// サソマルコシミュレーター Service Worker(プッシュ通知用)
// お知らせ系の通知(payloadに open:"news")は、タップでそのお知らせの
// 画面(該当タブ/該当本文)を開く。それ以外(グルチャ・ランキング等)は
// 従来通りアプリを開くだけで画面遷移しない。
self.addEventListener('push', e => {
  let d = {title:'サソマルコ', body:''};
  try { d = Object.assign(d, e.data.json()); } catch(_) { if(e.data) d.body = e.data.text(); }
  const data = {url: d.url || './'};
  if (d.open === 'news') {
    data.open = 'news';
    data.news_cat = (d.news_cat || d.open_cat || d.cat) === 'important' ? 'important' : 'minor';
    data.news_id = (d.news_id != null ? d.news_id : (d.nid != null ? d.nid : null));
    data.title = d.title || '';
    data.body = d.body || '';
    if (!d.url) {
      data.url = './?open=news&cat=' + encodeURIComponent(data.news_cat)
        + (data.news_id != null ? '&nid=' + encodeURIComponent(data.news_id) : '');
    }
  }
  e.waitUntil(self.registration.showNotification(d.title, {body:d.body, icon:'icon.png', badge:'icon.png', data}));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const data = e.notification.data || {};
  e.waitUntil(clients.matchAll({type:'window', includeUncontrolled:true}).then(cs => {
    for (const c of cs) {
      if ('focus' in c) {
        return c.focus().then(client => {
          // お知らせ系だけ、開く画面の印をページへ渡す
          if (data.open === 'news' && client && client.postMessage) {
            client.postMessage({type:'sasomaruko-open', open:'news',
              news_cat:data.news_cat, news_id:data.news_id,
              title:data.title, body:data.body});
          }
        });
      }
    }
    return clients.openWindow(data.url || './');
  }));
});
