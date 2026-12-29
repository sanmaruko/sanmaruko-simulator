// サソマルコシミュレーター Service Worker(プッシュ通知用)
// お知らせ系の通知(payloadに open:"news")は、タップでそのお知らせの
// 画面(該当タブ/該当本文)を開く。open_static_id/sid が付いている時は、
// 運営メッセージ自身ではなく、その既存お知らせ(例: account-about =
// 重要タブ「サソマルコアカウントについて」)の本文を開く。
// それ以外(グルチャ・ランキング等)は従来通りアプリを開くだけで
// 画面遷移しない。
self.addEventListener('push', e => {
  let d = {title:'サソマルコ', body:''};
  try { d = Object.assign(d, e.data.json()); } catch(_) { if(e.data) d.body = e.data.text(); }
  const data = {url: d.url || './'};
  if (d.open === 'news') {
    data.open = 'news';
    // タップ先の静的お知らせID(サーバーは送信payloadの
    // open_static_id をそのまま引き継ぐこと)
    let sid = d.open_static_id || d.sid || d.open_news_key || d.open_news_id || null;
    if (sid && String(sid).indexOf('static:') === 0) sid = String(sid).slice(7);
    // サーバーがタップ先IDを落とした間の保険:
    // アカウント案内の決まった文面はそのお知らせへ飛ばす
    if (!sid && d.title === 'サソマルコアカウントを作ると？？') {
      sid = 'account-about';
      if (!d.open_cat) d.open_cat = 'important';
      if (!d.open_title) d.open_title = 'サソマルコアカウントについて';
    }
    data.open_static_id = sid ? String(sid) : null;
    data.sid = data.open_static_id;
    data.open_title = d.open_title || '';
    // news_cat はタップ先のタブ(open_cat優先。運営メッセージ自体の
    // 掲載タブとは別で、そちらは「その他」のことがある)
    data.news_cat = (d.open_cat || d.news_cat || d.cat) === 'important' ? 'important' : 'minor';
    data.news_id = (d.news_id != null ? d.news_id : (d.nid != null ? d.nid : null));
    if (!data.open_static_id && data.news_id != null
        && String(data.news_id).indexOf('static:') === 0) {
      data.open_static_id = String(data.news_id).slice(7);
      data.sid = data.open_static_id;
      data.news_id = null;
    }
    data.title = d.title || '';
    data.body = d.body || '';
    if (!d.url) {
      data.url = './?open=news&cat=' + encodeURIComponent(data.news_cat)
        + (data.news_id != null ? '&nid=' + encodeURIComponent(data.news_id) : '')
        + (data.open_static_id ? '&sid=' + encodeURIComponent(data.open_static_id) : '');
    } else if (data.open_static_id
        && !/[?&](sid|open_static_id)=/.test(data.url)) {
      // サーバー指定URLにタップ先IDが無ければ補う
      data.url += (data.url.indexOf('?') >= 0 ? '&' : '?')
        + 'sid=' + encodeURIComponent(data.open_static_id);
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
              open_static_id:data.open_static_id, sid:data.sid,
              open_title:data.open_title,
              title:data.title, body:data.body});
          }
        });
      }
    }
    return clients.openWindow(data.url || './');
  }));
});
