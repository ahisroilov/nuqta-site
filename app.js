// Motif site: scaled illustrations, scroll reveals and the small live bits
// (the header, the product shot, the highlights). No libraries.
(function () {
  'use strict';
  document.documentElement.classList.add('js');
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
      // data-sm: on narrow screens only the middle of the picture is shown.
      var view = el.clientWidth < 700 && +el.dataset.sm || w;
      var s = Math.min(max, el.clientWidth / view);
      var centred = el.classList.contains('c');
      m.style.transform = (view < w ? 'translateX(' + (view - w) / 2 * s + 'px) ' : '') + (centred ? 'translateX(-50%) ' : '') + 'scale(' + s + ')';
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

  // ---- Month: November 2026, Monday first, today = Fri 20.
  function month(el) {
    var wd = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
    var out = wd.map(function (d) { return '<div class="wd">' + d + '</div>'; }).join('');
    // Day: [minutes in focus, finished tasks shown, "+n more"]; '~' = dropped.
    var D = {
      1: [25, 'Plan November'], 2: [170, 'Set up the test laptop', 'Write API docs', 1], 3: [205, 'Write API docs', 'Fix the login crash'],
      4: [140, 'Interview notes', 'Answer support emails'], 5: [225, 'Draft the blog post', 'Fix the tray icon', 2], 6: [95, 'Look back at the week'],
      7: [0, 'Repair the bike'], 9: [180, 'Plan the week', 'Refactor the timer', 1], 10: [215, 'Test on a slow PC', 'Edit the blog post', 1],
      11: [130, 'Translate the FAQ', 'Buy printer paper'], 12: [60, 'Read the contract', '~Redo the logo'], 13: [160, 'Send two invoices', 'Look back at the week'],
      14: [40, 'Back up the photos'], 15: [0, 'Cook for the week'], 16: [190, 'Plan the week', 'Rewrite the install guide', 2],
      17: [160, 'Design the pricing page', 'Answer support emails', 1], 18: [145, 'Fix the sync bug', 'Write release notes', 1], 19: [185, 'Record the demo', 'Update the changelog', 2]
    };
    var span = function (m) { return m < 60 ? m + 'm' : Math.floor(m / 60) + 'h ' + (m % 60 < 10 ? '0' : '') + m % 60 + 'm'; };
    for (var i = 0; i < 35; i++) {
      var day = i - 5; // Oct 26 = -5 .. Nov 29 = 29
      var label = day < 1 ? 26 + i : day;
      var out_ = day < 1, cls = 'cell' + (out_ ? ' out' : '') + (day === 20 ? ' td' : '');
      var dow = i % 7, chips = '', focus = '';
      if (!out_ && day < 20) {
        (D[day] || [0]).forEach(function (x, n) {
          if (!n) focus = x ? span(x) : '';
          else if (typeof x === 'number') chips += '<span class="m-more">+' + x + ' more</span>';
          else chips += '<span class="mc ' + (x[0] === '~' ? 'dr' : 'dn') + '">' + x.replace('~', '') + '</span>';
        });
      } else if (day === 20) {
        focus = '1h 01m';
        chips = '<span class="mc fo"><span class="t">now</span> Quarterly report</span><span class="mc"><span class="t">16:30</span> Rehearse</span><span class="m-more">+3 more</span>';
      } else if (!out_) {
        if (day === 23) chips += '<span class="mc"><span class="t">09:00</span> Newsletter</span>';
        if (day === 24) chips += '<span class="mc"><span class="t">11:30</span> Renew passport</span>';
        if (day === 25) chips += '<span class="mc">Try the new mic</span>';
        if (dow === 0 || dow === 2 || dow === 4) chips += '<span class="mc up"><span class="t">18:30</span> Gym</span>';
      }
      out += '<div class="' + cls + '"><div class="d">' + (day === 20 ? '<b>20</b>' : label) + (focus ? '<small>' + focus + '</small>' : '') + '</div>' + chips + '</div>';
    }
    el.innerHTML = out;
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

  // ---- Timers drawn in pictures (count up, mm:ss).
  function mmss(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  document.querySelectorAll('[data-timer]').forEach(function (el) {
    var p = el.dataset.timer.split(':'), s = +p[0] * 60 + +p[1];
    if (!reduce) setInterval(function () { el.textContent = mmss(++s); }, 1000);
  });

  // ---- The product shot: a task is typed and added, looped while on screen (a
  // still frame with reduced motion).
  document.querySelectorAll('[data-shot]').forEach(function (root) {
    if (reduce || !('IntersectionObserver' in window)) return;
    var typed = root.querySelector('.typed'), toks = root.querySelector('.cb-tokens'), text = typed.textContent, timers = [];
    var at = function (ms, fn) { timers.push(setTimeout(fn, ms)); };
    function add() { typed.textContent = ''; toks.classList.remove('on'); root.classList.remove('typing'); root.classList.add('added'); }
    function run() {
      timers = [];
      root.classList.remove('typing', 'added');
      toks.classList.remove('on');
      typed.textContent = '';
      for (var i = 1; i <= text.length; i++) (function (i) {
        at(1200 + i * 85, function () { typed.textContent = text.slice(0, i); root.classList.add('typing'); });
      })(i);
      var end = 1200 + text.length * 85;
      at(end + 120, function () { toks.classList.add('on'); });
      at(end + 2200, add);
      at(end + 6000, run);
    }
    new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        timers.forEach(clearTimeout);
        // The page arrives with the task typed: add it first, then loop.
        if (e.isIntersecting) { at(root.classList.contains('typing') ? 2600 : 600, add); at(6400, run); }
      });
    }, { threshold: 0.2 }).observe(root.parentElement);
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

  // ---- Reveal on scroll.
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.reveal').forEach(function (r) { io.observe(r); });
  } else {
    document.querySelectorAll('.reveal').forEach(function (r) { r.classList.add('in'); });
  }

  fitAll();
  window.addEventListener('resize', fitAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
