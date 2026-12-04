/* 予想くん データサイト v2(2026-12-03 📱集客 和輝「全部今日やれよ」)
   画面:今日(全レース・推奨)/場(?jo=大村)/レース(?r=202612032407)
   データ:../allraces.json(本体が出す今日の全レース)・traits.json(選手の癖) */
(function () {
  var S = document.currentScript, ROOT = S.getAttribute('data-root') || '../', HERE = S.getAttribute('data-here') || '';
  var Q = new URLSearchParams(location.search), JO = S.getAttribute('data-jo') || Q.get('jo'), RC = Q.get('r');
  var app = document.getElementById('app');
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var pct = function (x) { return x == null ? '−' : Math.round(x * 100) + '%'; };
  var KS = ['入る', '入ってもいい', '見送り寄り'];
  var KC = { '入る': 'osu o1', '入ってもいい': 'osu o2', '見送り寄り': 'osu o3' };
  /* 2026-12-04 22時 統括「v2は別ページで作らない。今のサイトに足す」:/v2/ のトップとレース画面は止めて、今のサイトへ送る。場ごとのページ(jo/)は検索の入口として残し、ボタンで今のサイトのその場へ */
  var SITE = ROOT;
  if (RC) { location.replace(SITE + '?r=' + encodeURIComponent(RC)); return; }
  if (JO == null) { location.replace(SITE); return; }
  var JOC = { '桐生': '01', '戸田': '02', '江戸川': '03', '平和島': '04', '多摩川': '05', '浜名湖': '06', '蒲郡': '07', '常滑': '08', '津': '09', '三国': '10', 'びわこ': '11', '住之江': '12', '尼崎': '13', '鳴門': '14', '丸亀': '15', '児島': '16', '宮島': '17', '徳山': '18', '下関': '19', '若松': '20', '芦屋': '21', '福岡': '22', '唐津': '23', '大村': '24' };
  function link(q) { return HERE + 'index.html?' + q; }
  function jlink(v) { return HERE + 'jo/' + (JOC[v] || '') + '.html'; }
  function load(u) { return fetch(u, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw 0; return r.text(); }).then(function (t) { return JSON.parse(t.replace(/\bNaN\b/g, 'null')); }); }
  function now() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function night(r) { return r.nighter === 'N' ? 'ナイター' : r.nighter === 'M' ? 'モーニング' : r.nighter === 'MN' ? 'ミッドナイト' : ''; }
  function badge(r) {
    if (!r.osu) return r.result ? '' : '<span class="osu o0">判定前</span>';
    return '<span class="' + KC[r.osu.t] + '">' + r.osu.t + '</span>';
  }
  function state(r) {
    if (r.result) return '<span class="res">' + esc(r.result) + (r.pay ? ' ' + Number(r.pay).toLocaleString() + '円' : '') + '</span>';
    return '<span class="dl">' + esc(r.deadline || '') + '</span>';
  }
  function row(r) {
    var t = (r.ana && r.ana.tenkai && r.ana.tenkai[0]) || null;
    return '<a class="row" href="' + SITE + '?r=' + r.code + '"><span class="rn">' + esc(r.venue) + ' ' + r.rno + 'R</span>' + badge(r) +
      '<span class="hd">' + (t ? t.w + '号艇の' + esc(t.k) + ' ' + t.ai + '%' : '') + '</span>' + state(r) + '</a>';
  }
  function head(title, sub) { return '<header><a class="logo" href="' + SITE + '"><small>ボートレース予想くんの</small>的中ラボ</a><h1>' + esc(title) + '</h1>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</header>'; }
  function go(v) { return '<a class="go" href="' + SITE + '?jo=' + (JOC[v] || '') + '#races-sec"><b>予想くんのサイトで' + esc(v) + 'を見る</b><span>展示のあとの推奨・6艇分析・オッズ・LINEの予想 ›</span></a>'; }
  function tabs(act) {
    var T = [['今日の予想', SITE], ['全レース', SITE + (JOC[JO] ? '?jo=' + JOC[JO] : '') + '#races-sec'], ['的中・全記録', SITE + '#record'], ['24場データ', SITE + '#venues-sec']];
    return '<nav class="tabs">' + T.map(function (t) { return '<a href="' + t[1] + '"' + (t[0] === act ? ' class="on"' : '') + '>' + t[0] + '</a>'; }).join('') + '</nav>';
  }
  function legend() {
    return '<details class="lg"><summary>推奨の見方</summary><p>本命の4点が当たる確率で3段に分けています。線を決めたあとの988レース(11/16〜12/3)で本命4点が当たった割合は、入る47% / 入ってもいい34% / 見送り寄り21%。当たりやすさの順で、儲かる順ではありません。展示の後に変わることがあります</p></details>';
  }

  // ---------- 今日 ----------
  function today(A) {
    var R = A.races, n = now(), vs = {};
    R.forEach(function (r) { (vs[r.venue] = vs[r.venue] || []).push(r); });
    var up = R.filter(function (r) { return !r.result && (r.deadline || '') >= n; });
    var cnt = {}; KS.forEach(function (k) { cnt[k] = 0; }); up.forEach(function (r) { if (r.osu) cnt[r.osu.t]++; });  // 見出しの数は「これから」の分だけ(12/4 終わったレース込みで数えて、絞ると0件になっていた)
    var h = head('今日のボートレース ' + R.length + 'レース', esc(A.date) + ' ・ ' + Object.keys(vs).length + '場');
    h += '<section><h2>今日の開催</h2><div class="venues">' + Object.keys(vs).map(function (v) {
      var a = vs[v], g = a[0], nx = a.filter(function (r) { return !r.result && (r.deadline || '') >= n; })[0];
      var k1 = a.filter(function (r) { return r.osu && r.osu.t === '入る'; }).length;
      return '<a class="vc" href="' + jlink(v) + '"><b>' + esc(v) + '</b><small>' + esc(/^IP/.test(g.grade || '') ? '一般' : (g.grade || '')) + ' ' + esc(night(g)) + ' ' + esc(g.day || '') + '</small><small>' +
        (nx ? '次 ' + nx.rno + 'R ' + esc(nx.deadline) : '終了') + '</small><small>入る ' + k1 + '</small></a>';
    }).join('') + '</div></section>';
    h += '<section><h2>これからのレース <small>入る ' + cnt['入る'] + ' ・ 入ってもいい ' + cnt['入ってもいい'] + ' ・ 見送り寄り ' + cnt['見送り寄り'] + '</small></h2>' + legend() +
      '<div class="flt">' + ['全部'].concat(KS).map(function (k, i) { return '<button data-k="' + k + '"' + (i ? '' : ' class="on"') + '>' + k + '</button>'; }).join('') + '</div><div id="list">' +
      (up.length ? more(up, 20) : '<p class="empty">今日のレースは終わりました</p>') + '</div></section>';
    var done = R.filter(function (r) { return r.result; }).reverse();
    if (done.length) h += '<section><h2>終わったレース <small>' + done.length + 'レース</small></h2>' + more(done, 10) + '</section>';
    app.innerHTML = h + tabs('今日');
    app.querySelectorAll('.flt button').forEach(function (b) {
      b.onclick = function () {
        app.querySelectorAll('.flt button').forEach(function (x) { x.classList.toggle('on', x === b); });
        var k = b.getAttribute('data-k');
        var L = up.filter(function (r) { return k === '全部' || (r.osu && r.osu.t === k); }); document.getElementById('list').innerHTML = L.length ? more(L, 20) : '<p class="empty">ありません</p>';
      };
    });
  }

  /* 2026-12-04 長い一覧は先に少しだけ、残りは「もっと見る」(Apple の一覧の作り方:いちばん関係のある物を先に・続きを見る手段を置く。156レースが1本の長い一覧だった) */
  function more(L, n) { if (L.length <= n) return L.map(row).join(''); return L.slice(0, n).map(row).join('') + '<div class="mr" hidden>' + L.slice(n).map(row).join('') + '</div><button class="mrb" type="button" onclick="this.previousElementSibling.hidden=false;this.remove()">もっと見る(あと' + (L.length - n) + 'レース)</button>'; }
  // ---------- 場 ----------
  function venue(A, v) {
    var a = A.races.filter(function (r) { return r.venue === v; });
    if (!a.length) {
      var vs = []; A.races.forEach(function (r) { if (vs.indexOf(r.venue) < 0) vs.push(r.venue); });
      app.innerHTML = head(v ? '今日の' + v + 'は開催なし' : '場を選ぶ', '') + '<section><div class="venues">' + vs.map(function (x) { return '<a class="vc" href="' + jlink(x) + '"><b>' + esc(x) + '</b></a>'; }).join('') + '</div></section>' + tabs('全レース');
      return;
    }
    var g = a[0];
    document.title = '今日の' + v + ' 競艇予想 無料|予想くん';
    var cw = [0, 0, 0, 0, 0, 0], nn = 0, km = {};
    a.forEach(function (r) {
      if (!r.result) return; nn++; var w = +r.result[0]; if (w) cw[w - 1]++;
    });
    var h = head('今日の' + v + ' 競艇予想', esc(g.title || '') + ' ・ ' + esc(/^IP/.test(g.grade || '') ? '一般' : (g.grade || '')) + ' ' + esc(night(g)) + ' ' + esc(g.day || ''));
    h += go(v) + '<section><h2>12レースの推奨</h2>' + legend() + a.map(row).join('') + '</section>';
    // 今日の1着の枠(終わった分)
    if (nn) h += '<section><h2>今日ここまでの1着の枠 <small>' + nn + 'レース</small></h2><div class="bars">' + cw.map(function (c, i) {
      return '<div><span>' + (i + 1) + '</span><i style="width:' + Math.round(c / nn * 100) + '%"></i><b>' + c + '</b></div>';
    }).join('') + '</div></section>';
    // モーター上位(今日走る中)
    var M = []; a.forEach(function (r) { (r.ana.boats || []).forEach(function (b) { if (b.mrank) M.push(b); }); });
    var seen = {}; M = M.filter(function (b) { if (seen[b.mno]) return false; seen[b.mno] = 1; return true; }).sort(function (x, y) { return x.mrank - y.mrank; }).slice(0, 5);
    if (M.length) h += '<section><h2>今日走るモーターの2連率 上位</h2><table class="t"><tr><th>順</th><th>モーター</th><th>2連率</th><th>選手</th></tr>' + M.map(function (b) {
      return '<tr><td>' + b.mrank + '</td><td>' + esc(b.mno) + '号機</td><td>' + b.motor + '%</td><td>' + esc(b.name) + '</td></tr>';
    }).join('') + '</table></section>';
    app.innerHTML = h + tabs('全レース');
  }

  function cno(b) { return b.course || b.w; }
  function rel(T, b) { return (T[b.no] || []).filter(function (z) { return z[3] == null || z[3] === cno(b); }); }
  function nlab(z) { return /^攻め/.test(z[0]) ? z[2] + '勝のうち' : /^スタート/.test(z[0]) ? z[2] + '走' : z[2] + '走'; }
  // ---------- 見解の文(選手の癖+展開から作る) ----------
  function kenkai(r, T) {
    var L = [], bs = r.ana.boats || [], tk = r.ana.tenkai || [];
    var tr = function (b) { return rel(T, b); };
    var b1 = bs[0];
    if (b1) {
      var x = tr(b1).filter(function (t) { return t[3] === 1; })[0];
      if (x) L.push('1号艇の' + esc(b1.name) + 'は「' + esc(x[0]) + '」(' + esc(x[1]) + '・' + x[2] + '走)');
    }
    if (tk[0]) {
      var t = tk[0];
      L.push('いちばんありそうなのは' + t.w + '号艇の' + esc(t.k) + '(1着' + t.ai + '%)' + (t.sec && t.sec.length ? '。そのときの2着は' + t.sec.map(function (s) { return s.w + '号艇 ' + s.p + '%'; }).join('・') : ''));
    }
    if (tk[1]) {
      var u = tk[1], bu = bs[u.w - 1], y = bu ? tr(bu).filter(function (z) { return z[3] != null || /^攻め/.test(z[0]); })[0] : null;
      L.push('違う展開なら' + u.w + '号艇の' + esc(u.k) + '(1着' + u.ai + '%)' + (y ? '。この選手は「' + esc(y[0]) + '」(' + esc(y[1]) + ')' : ''));
    }
    bs.forEach(function (b) {
      tr(b).forEach(function (z) { if (/前付け/.test(z[0]) && b.w >= 3) L.push(b.w + '号艇の' + esc(b.name) + 'は前付けしてくる選手(' + esc(z[1]) + ')。進入が崩れるかも'); });
    });
    if (r.osu) L.push('推奨は「' + r.osu.t + '」(本命4点が当たる確率 ' + pct(r.osu.p) + (r.osu.ex ? '・展示の後' : '・展示の前') + ')');
    return L;
  }

  // ---------- レース ----------
  function race(A, T, code) {
    var r = A.races.filter(function (x) { return x.code === code; })[0];
    if (!r) { app.innerHTML = head('このレースは今日の一覧にありません', '') + tabs(''); return; }
    document.title = r.venue + ' ' + r.rno + 'R 競艇予想 無料|予想くん';
    var bs = r.ana.boats || [];
    var h = head(r.venue + ' ' + r.rno + 'R ' + (r.name || ''), '締切 ' + esc(r.deadline) + ' ・ ' + esc(r.title || '') + (r.ana.wind != null ? ' ・ 風' + r.ana.wind + 'm 波' + r.ana.wave + 'cm' : ''));
    h += '<section class="top">' + badge(r) + (r.osu ? '<span class="pp">本命4点が当たる確率 ' + pct(r.osu.p) + '</span>' : (r.result ? '' : '<span class="pp">判定は展示の後</span>')) + (r.result ? '<span class="res">結果 ' + esc(r.result) + ' ' + Number(r.pay || 0).toLocaleString() + '円</span>' : '') + '</section>';
    var K = kenkai(r, T);
    if (K.length) h += '<section><h2>見解</h2><ul class="kk">' + K.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul></section>';
    h += '<section><h2>出走表</h2><table class="t ent"><tr><th>枠</th><th>選手</th><th>全国<br>当地</th><th>モーター</th><th>展示<br>ST</th><th>1着</th></tr>' + bs.map(function (b) {
      return '<tr class="w' + b.w + '"><td class="wk">' + b.w + '</td><td><a href="#p' + b.no + '">' + esc(b.name) + '</a><small>' + esc(b.cls) + ' ' + esc(b.branch || '') + (b.F ? ' F' + b.F : '') + '</small></td><td>' + (b.nat ? b.nat : '−') + '<br>' + (b.local ? b.local : '−') + '</td><td>' + (b.motor ? b.motor + '%' : '−') + (b.mrank ? '<small>' + b.mrank + '/' + b.mcount + '位</small>' : '') + '</td><td>' + (b.ex != null ? b.ex : '−') + '<br>' + (b.exst != null ? Number(b.exst).toFixed(2) : '−') + '</td><td><b>' + (b.ai != null ? b.ai + '%' : '−') + '</b></td></tr>';
    }).join('') + '</table></section>';
    var tk = r.ana.tenkai || [];
    if (tk.length) h += '<section><h2>展開の見立て</h2>' + tk.map(function (t) {
      return '<div class="tk"><b>' + t.w + '号艇 ' + esc(t.name) + 'の' + esc(t.k) + '</b><span>1着 ' + t.ai + '%</span><small>2着の候補 ' + (t.sec || []).map(function (s) { return s.w + '号艇 ' + s.p + '%'; }).join(' / ') + '</small></div>';
    }).join('') + '</section>';
    h += '<section><h2>選手の癖 <small>' + esc(T._from) + '〜' + esc(T._to) + 'の全レースから</small></h2>' + bs.map(function (b) {
      var L = rel(T, b);
      return '<div class="pc" id="p' + b.no + '"><b>' + b.w + ' ' + esc(b.name) + '</b>' + (L.length ? '<ul>' + L.map(function (z) { return '<li>' + esc(z[0]) + ' <small>' + esc(z[1]) + '・' + nlab(z) + '</small></li>'; }).join('') + '</ul>' : '<p class="empty">今日の' + cno(b) + 'コースで目立つ癖はなし</p>') + '</div>';
    }).join('') + '</section>';
    h += '<section class="mem" id="member"><h2>会員</h2><p>本命と押さえの買い目、3連単120通りの確率、オッズと比べた割安・割高は会員向けです(準備中)</p></section>';
    app.innerHTML = h + tabs('');
  }

  Promise.all([load(ROOT + 'allraces.json'), load(HERE + 'traits.json').catch(function () { return { r: {} }; })]).then(function (x) {
    var A = x[0], T = x[1].r || {}; T._from = x[1].from; T._to = x[1].to;
    if (RC) race(A, T, RC); else if (JO != null) venue(A, JO); else today(A);
  }).catch(function () { app.innerHTML = head('データを読み込めませんでした', '少し待ってから開き直してください'); });
})();
