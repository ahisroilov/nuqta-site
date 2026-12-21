// Motif site: scaled illustrations, scroll reveals and the small live bits
// (the header, the video, the highlights). No libraries.
(function () {
  'use strict';
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---- Header: hides after 8px of scrolling down, returns after 8px up
  // (DESIGN.md, Navigation). Classes only; the look is in style.css.
  var nav = document.querySelector('.nav');
  if (nav) (function () {
    var hover = window.matchMedia('(hover: hover)'), last = 0, run = 0, queued = false;
    // An open menu, focus inside, or the pointer over it keeps the header.
    function held() {
      return nav.querySelector('[aria-expanded="true"]') || nav.contains(document.activeElement) || (hover.matches && nav.matches(':hover'));
    }
    function update() {
      queued = false;
      // Kept inside the page: a rubber-band bounce is not a change of direction.
      var end = document.documentElement.scrollHeight - window.innerHeight;
      var y = Math.max(0, Math.min(window.scrollY, end)), d = y - last;
      last = y;
      if (d) run = d > 0 === run > 0 ? run + d : d;
      nav.classList.toggle('is-top', y < 8);
      if (y < 8 || run <= -8) nav.classList.remove('is-hidden');
      else if (run >= 8 && y > 80 && !held()) nav.classList.add('is-hidden');
    }
    window.addEventListener('scroll', function () {
      if (!queued) { queued = true; requestAnimationFrame(update); }
    }, { passive: true });
    last = window.scrollY;
    update();
  })();

  // ---- Illustrations drawn at a fixed design size, scaled to their box.
  function fitAll() {
    document.querySelectorAll('.fit').forEach(function (el) {
      var m = el.firstElementChild;
      if (!m) return;
      var w = +el.dataset.w || m.offsetWidth;
      var h = +el.dataset.h || m.offsetHeight;
      var max = +el.dataset.max || 1;
      var s = Math.min(max, el.clientWidth / w);
      var centred = el.classList.contains('c');
      m.style.transform = (centred ? 'translateX(-50%) ' : '') + 'scale(' + s + ')';
      if (centred) m.style.transformOrigin = '50% 0';
      el.style.height = Math.ceil(h * s) + 'px';
    });
  }

  // ---- Repeat glyph (the app draws ↻ itself; Geist has none).
  var REP = '<svg class="rp" width="12" height="12" viewBox="0 0 16 16" aria-hidden="true"><path d="M13 6.5A5.2 5.2 0 0 0 3.6 4.6M3 9.5a5.2 5.2 0 0 0 9.4 1.9"/><path d="M3.2 2.2v2.7h2.7M12.8 13.8v-2.7h-2.7"/></svg>';
  document.querySelectorAll('[data-rep]').forEach(function (e) { e.insertAdjacentHTML('afterbegin', REP); });

  // ---- Week view: the hub's 24h grid from 07:30, 44px per hour.
  function week(el) {
    var H = 44, from = 7.5, colW = 100 / 7, now = (15 + 10 / 60 - from) * H;
    var days = [['MON', 16, '3h 10m'], ['TUE', 17, '2h 40m'], ['WED', 18, '2h 25m'], ['THU', 19, '3h 05m'], ['FRI', 20, '1h 01m'], ['SAT', 21, ''], ['SUN', 22, '']];
    var head = '', cols = '', hrs = '', hours = '';
    days.forEach(function (d, i) {
      head += '<div class="' + (i === 4 ? 'today' : '') + '">' + d[0] + '<b>' + d[1] + '</b><small>' + d[2] + '</small></div>';
      cols += '<div class="col' + (i === 4 ? ' today' : '') + '" style="left:' + (i * colW) + '%;width:' + colW + '%"></div>';
    });
    for (var h = 8; h <= 20; h++) {
      var hourTop = (h - from) * H;
      var nearNow = Math.abs(hourTop - now) < 18 ? ' class="near-now"' : '';
      hrs += '<div class="hr" style="top:' + hourTop + 'px"></div>';
      hours += '<span' + nearNow + ' style="top:' + hourTop + 'px">' + (h < 10 ? '0' : '') + h + ':00</span>';
    }
    // [day, start, end, kind, title, time line]. The done blocks add up to the
    // day totals above and to the week's line in index.html.
    var B = [
      [0, 9, 9.67, 'done', 'Plan the week'], [0, 10, 11.5, 'done', 'Rewrite the install guide', '10:00 - 11:30'],
      [0, 14, 14.75, 'done', 'Review two pull requests'], [0, 16.17, 16.42, 'done', 'Pay the electricity bill'],
      [1, 8.5, 10.33, 'done multi', 'Design the pricing page', '08:30 - 10:20 · 2 sessions'], [1, 11, 11.5, 'done', 'Answer support emails'], [1, 15.17, 15.67, 'done', 'Sketch a tray icon'],
      [2, 9.25, 10.92, 'done multi', 'Fix the sync bug', '09:15 - 10:55 · 2 sessions'], [2, 13.5, 14, 'done', 'Write release notes'], [2, 16, 16.42, 'done', 'Call the landlord'],
      [3, 9, 10.67, 'done multi', 'Record the demo', '09:00 - 10:40 · 2 sessions'], [3, 11.25, 11.75, 'done', 'Update the changelog'], [3, 14, 14.75, 'done', 'Sort out tax papers'], [3, 17, 17.33, 'done', 'Order a desk lamp'],
      [4, 9.33, 9.98, 'done', 'Read chapter 4'], [4, 14.8, 15.17, 'act', 'Write the quarterly report'],
      [4, 16.5, 17.25, 'plan', 'Rehearse the talk', '16:30 - 17:15'], [4, 17.5, 18, 'plan', 'Call the bank'], [4, 18.5, 19.5, 'plan rep', 'Gym', '18:30 - 19:30'],
      [5, 10, 10.75, 'plan', 'Clean the bike'], [6, 9.5, 10.25, 'plan', 'Long walk']
    ];
    var blocks = '';
    B.forEach(function (b) {
      var top = (b[1] - from) * H + 1, ht = Math.max(24, (b[2] - b[1]) * H - 3);
      var t = (b[3].indexOf('rep') > -1 ? REP + ' ' : '') + b[4];
      var sub = b[5] && ht >= 56 ? '<small>' + b[5] + '</small>' : '';
      blocks += '<div class="blk ' + b[3] + '" style="left:calc(' + (b[0] * colW) + '% + 3px);top:' + top + 'px;width:calc(' + colW + '% - 6px);height:' + ht + 'px">' + t + sub + '</div>';
    });
    blocks += '<div class="nowl" style="left:' + (4 * colW) + '%;width:' + colW + '%;top:' + now + 'px"></div>';
    el.innerHTML = '<div class="cal-head">' + head + '</div><div class="cal-hours">' + hours + '<b class="nowpill" style="top:' + now + 'px">15:10</b></div><div class="cal-grid">' + cols + hrs + blocks + '</div>';
  }
  document.querySelectorAll('[data-week]').forEach(week);

  // ---- Month: November 2026, Monday first, today = Fri 20. An example month:
  // at most two short names a day (14 letters, so nothing is ever cut).
  function month(el) {
    // Day: [hours in focus, chips]. Chip: 'name' = done, or [status, name, time].
    // The hours and today's one add up to the 39h in features.html.
    var D = {
      2: [3, 'Plan the week', 'Write API docs'], 3: [3.5, 'Fix login bug', 'Test slow PC'], 4: [2.5, 'User interview'],
      5: [4, 'Draft the post', 'Fix tray icon'], 9: [3, 'Plan the week', 'Sort receipts'], 10: [3.5, 'Edit the post'],
      12: [2.5, 'Read contract', ['drop', 'Redo the logo']], 13: [3, 'Send invoices', 'Week review'], 14: [2, 'Back up photos'],
      16: [3, 'Plan the week', 'Install guide'], 17: [2.5, 'Pricing page'], 18: [2.5, 'Fix sync bug', 'Release notes'],
      19: [3, 'Record demo', 'Tax papers'], 20: [0, ['active', 'Write report'], ['rep', 'Gym']],
      23: [0, ['plan', 'Invoices', '09:00'], ['rep', 'Gym']], 24: [0, ['plan', 'Dentist', '11:30']], 25: [0, ['rep', 'Gym']],
      27: [0, ['plan', 'Demo', '10:00'], ['rep', 'Gym']], 30: [0, ['rep', 'Gym']]
    };
    var wd = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var out = wd.map(function (d) { return '<div class="wd">' + d + '</div>'; }).join('');
    for (var i = 0; i < 42; i++) {
      var day = i - 5; // Oct 26 = -5 .. Dec 6 = 36
      if (day < 1 || day > 30) { out += '<div class="m-day out"><div class="d">' + (day < 1 ? day + 31 : day - 30) + '</div></div>'; continue; }
      var x = D[day] || [0], h = x[0];
      out += '<div class="m-day' + (day === 20 ? ' td' : '') + (day > 15 && day < 23 ? ' this-week' : '') + '"><div class="d"><i>' + wd[i % 7] + '</i><b>' + day + '</b>' +
        (h ? '<small>' + Math.floor(h) + 'h' + (h % 1 ? ' 30m' : '') + '</small>' : '') + '</div>';
      x.slice(1).forEach(function (t) {
        if (typeof t === 'string') t = ['done', t];
        out += '<div class="mc ' + t[0] + '">' + (t[0] === 'rep' ? REP : '') + (t[2] ? '<time>' + t[2] + '</time>' : '') + t[1] + '</div>';
      });
      out += (h ? '<div class="bar" style="--w:' + h / 4 * 100 + '%"></div>' : '') + '</div>';
    }
    el.innerHTML = out;
    // As a strip (narrow screens) it opens on today.
    var now = el.querySelector('.td');
    el.scrollLeft = now.offsetLeft - el.offsetLeft - (el.clientWidth - now.offsetWidth) / 2;
  }
  document.querySelectorAll('[data-month]').forEach(month);

  // ---- Focus map: weekdays × 07-22, sharpest Tue-Thu mornings.
  function heat(el) {
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    var html = '<span></span>';
    for (var h = 7; h <= 22; h++) html += '<span class="hh">' + (h % 3 === 1 ? (h < 10 ? '0' : '') + h : '') + '</span>';
    days.forEach(function (d, i) {
      html += '<span>' + d + '</span>';
      for (var h = 7; h <= 22; h++) {
        var v = 0;
        if (i < 5) {
          if (h === 7) v = 3;
          else if (h >= 9 && h <= 11) v = i >= 1 && i <= 3 ? (h === 9 ? 4 : 5) : 3;
          else if (h === 12) v = 2;
          else if (h >= 14 && h <= 16) v = 2;
          else if (h === 17 && i === 2) v = 3;
        } else if (h === 7 || (i === 5 && (h === 10 || h === 11))) v = h === 7 ? 3 : 2;
        html += '<i class="' + (v ? 'h' + v : '') + '"></i>';
      }
    });
    el.innerHTML = html;
  }
  document.querySelectorAll('[data-heat]').forEach(heat);

  // ---- Medal strip: duplicate the track so it loops.
  document.querySelectorAll('.medal-strip').forEach(function (s) {
    var t = s.querySelector('.medal-track');
    if (t && !reduce) { var c = t.cloneNode(true); c.setAttribute('aria-hidden', 'true'); s.appendChild(c); }
  });

  // ---- The video: plays only while it can be seen. With reduced motion it waits
  // on its poster for a click.
  document.querySelectorAll('.video video').forEach(function (v) {
    if (reduce) {
      v.autoplay = false;
      v.load(); // back to the poster if it had already started
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'video-play';
      b.setAttribute('aria-label', 'Play the video');
      b.innerHTML = '<svg width="20" height="20" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.8v10.4L13 8z" fill="currentColor"/></svg>';
      b.addEventListener('click', function () { b.remove(); v.controls = true; v.focus(); v.play(); });
      v.parentNode.appendChild(b);
      return;
    }
    var seen = true;
    function sync() {
      if (!seen || document.hidden) { v.pause(); return; }
      var p = v.play();
      if (p) p.catch(function () {}); // autoplay refused: the poster stays
    }
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (es) { seen = es[es.length - 1].isIntersecting; sync(); }, { threshold: 0.1 }).observe(v);
  });

  // ---- Highlights: the arrows move one card; swipe and the arrow keys scroll too.
  document.querySelectorAll('.hl-track').forEach(function (track) {
    var btns = track.closest('section').querySelectorAll('[data-hl]'), cards = track.querySelectorAll('.hl');
    function ends() {
      btns[0].disabled = track.scrollLeft < 8;
      btns[1].disabled = track.scrollLeft > track.scrollWidth - track.clientWidth - 8;
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        track.scrollBy({ left: +b.dataset.hl * (cards[1].offsetLeft - cards[0].offsetLeft), behavior: reduce ? 'auto' : 'smooth' });
      });
    });
    track.addEventListener('scroll', ends, { passive: true });
    window.addEventListener('resize', ends);
    ends();
  });

  fitAll();
  window.addEventListener('resize', fitAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();

  // ---- Scroll reveal: blocks fade up once as they arrive (DESIGN.md, Motion).
  // A block is a list of elements that move together; the first one is watched.
  if ('IntersectionObserver' in window && !reduce) (function () {
    var ROWS = '.split, .aside, .notch-row, .details, .cols, .steps-row, .hub-intro, .hub-feature, .hub-workflows, .kgrid, .nots';
    var blocks = [], moved = false;
    var add = function (els, i, watch) { blocks.push({ els: els, i: i || 0, watch: watch || els[0] }); };
    var kids = function (el) { return [].filter.call(el.children, function (e) { return e.offsetWidth; }); };
    // A row's children follow each other; a new line starts again at 0.
    function row(el) {
      var top = null, n = 0;
      kids(el).forEach(function (k) {
        n = top !== null && Math.abs(k.offsetTop + k.offsetHeight / 2 - top) < k.offsetHeight / 2 ? n + 1 : 0;
        top = k.offsetTop + k.offsetHeight / 2;
        add([k], Math.min(n, 3));
      });
    }
    // Otherwise: a heading takes the text after it along (all of it, with rest).
    function column(el, rest) {
      var open = null;
      kids(el).forEach(function (k) {
        if (k.matches(ROWS)) { open = null; row(k); }
        else if (k.matches('.hub-features')) { open = null; column(k); }
        else if (/^H[1-3]$/.test(k.tagName)) add(open = [k]);
        else if (open && (rest || k.tagName === 'P')) open.push(k);
        else { open = null; add([k]); }
      });
    }
    document.querySelectorAll('main section > *').forEach(function (el) {
      if (el.matches('.hl-track')) el.querySelectorAll('.hl').forEach(function (c, n) { add([c], Math.min(n, 3), el); });
      else if (el.matches('.hl-head, .hero > *, .closing > *')) add([el]);
      else if (el.matches(ROWS)) row(el);
      else column(el);
    });
    document.querySelectorAll('.doc, .tale').forEach(function (el) { column(el, true); });
    document.querySelectorAll('.log-item').forEach(function (el) { add([el]); });

    function each(b, fn) { b.els.forEach(fn); }
    function show(b, still) {
      io.unobserve(b.watch);
      blocks = blocks.filter(function (x) { return x !== b; });
      each(b, function (e) { if (still) e.classList.remove('rv'); else { e.style.setProperty('--i', b.i); e.classList.add('in'); } });
    }
    // Everything down to `limit` (px from the top of the window) is simply there.
    function settle(limit) { blocks.slice().forEach(function (b) { if (b.watch.getBoundingClientRect().top < limit) show(b, true); }); }
    function jump(hash) {
      var t = hash.length > 1 && document.getElementById(decodeURIComponent(hash.slice(1)));
      if (t) settle(t.getBoundingClientRect().top + window.innerHeight);
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        // Moved by the browser, not the reader (a restored position, #faq): no animation.
        if (e.isIntersecting) blocks.filter(function (b) { return b.watch === e.target; }).forEach(function (b) { show(b, !moved); });
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    ['wheel', 'touchmove', 'keydown', 'pointerdown'].forEach(function (n) {
      window.addEventListener(n, function () { moved = true; }, { passive: true, once: true });
    });
    document.addEventListener('click', function (e) {
      var a = e.target.closest && e.target.closest('a[href*="#"]');
      if (a && a.pathname === location.pathname) jump(a.hash);
    });
    window.addEventListener('hashchange', function () { jump(location.hash); });
    blocks.forEach(function (b) { each(b, function (e) { e.classList.add('rv'); }); });
    settle(window.innerHeight);
    jump(location.hash);
    blocks.forEach(function (b) { io.observe(b.watch); });
    document.documentElement.classList.add('js-reveal');
  })();
})();
