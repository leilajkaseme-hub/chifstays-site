/* Guided visit of an apartment (6 Dec 2026).
 *
 * The real walk-through video, filmed in the flat, stopped room by room. The
 * guest presses one big button, "Next room", and the camera walks on to the
 * next room and waits there. Back, a list of rooms and Close are the only other
 * controls, so anyone understands it at first sight.
 *
 * Data: the button's data-tour (video, poster, name, stops [{t, name, note}]),
 * written by build.mjs. No library. Keys: arrows = next / back, Esc = close.
 */
(function () {
  'use strict';
  var card = document.querySelector('[data-tour]');
  if (!card) return;
  var data;
  try { data = JSON.parse(card.getAttribute('data-tour')); } catch (e) { return; }
  var stops = data.stops || [];
  if (!stops.length) return;

  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root, video, title, note, count, nextBtn, backBtn, list, listBtn, fade, wait;
  var at = -1;          // the stop we stand at (-1: not started)
  var target = -1;      // the stop we walk to, -1 when standing still
  var lastFocus = null;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function build() {
    root = el('div', 'tv');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', 'Guided visit of ' + data.name);

    var stage = el('div', 'tv-stage');
    /* The sides of the tall film, on a wide screen: the same picture, blurred and dark. */
    stage.style.setProperty('--tv-poster', 'url("' + data.poster + '")');
    stage.onclick = function (e) { if (e.target === video || e.target === stage) root.classList.remove('tv-open-list'); };
    video = document.createElement('video');
    video.className = 'tv-video';
    video.muted = true; video.playsInline = true; video.preload = 'auto';
    video.setAttribute('playsinline', ''); video.setAttribute('muted', '');
    video.poster = data.poster;
    video.src = data.video;
    stage.appendChild(video);
    fade = el('div', 'tv-fade'); stage.appendChild(fade);
    wait = el('div', 'tv-wait', 'Loading the visit…'); stage.appendChild(wait);

    var label = el('div', 'tv-label');
    count = el('span', 'tv-count');
    title = el('span', 'tv-title');
    note = el('span', 'tv-note');
    label.appendChild(count); label.appendChild(title); label.appendChild(note);
    stage.appendChild(label);

    var close = el('button', 'tv-close');
    close.type = 'button';
    close.setAttribute('aria-label', 'Close the visit');
    close.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg><span>Close</span>';
    close.onclick = shut;
    stage.appendChild(close);

    var side = el('div', 'tv-side');
    side.appendChild(el('p', 'tv-name', data.name));
    side.appendChild(el('p', 'tv-help', 'Press “Next room” to walk on. Or choose a room below.'));
    list = el('ol', 'tv-list');
    stops.forEach(function (s, i) {
      var li = el('li');
      var b = el('button', 'tv-room');
      b.type = 'button';
      b.appendChild(el('span', 'tv-n', String(i + 1)));
      var t = el('span', 'tv-rt');
      t.appendChild(el('b', null, s.name));
      if (s.note) t.appendChild(el('small', null, s.note));
      b.appendChild(t);
      b.onclick = function () { go(i, true); if (root.classList.contains('tv-open-list')) root.classList.remove('tv-open-list'); };
      li.appendChild(b);
      list.appendChild(li);
    });
    var sheet = el('div', 'tv-sheet');
    sheet.appendChild(el('p', 'tv-sheet-h', 'Choose a room'));
    sheet.appendChild(list);
    side.appendChild(sheet);

    var bar = el('div', 'tv-bar');
    backBtn = el('button', 'tv-back');
    backBtn.type = 'button';
    backBtn.setAttribute('aria-label', 'Previous room');
    backBtn.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M15 5l-7 7 7 7" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Back</span>';
    backBtn.onclick = function () { go(Math.max(0, (target >= 0 ? target : at) - 1)); };
    nextBtn = el('button', 'tv-next');
    nextBtn.type = 'button';
    nextBtn.onclick = function () { go((target >= 0 ? target : at) + 1); };
    listBtn = el('button', 'tv-listbtn', 'All rooms');
    listBtn.type = 'button';
    listBtn.onclick = function () { root.classList.toggle('tv-open-list'); };
    bar.appendChild(backBtn); bar.appendChild(nextBtn); bar.appendChild(listBtn);
    side.appendChild(bar);

    root.appendChild(stage);
    root.appendChild(side);
    document.body.appendChild(root);

    video.addEventListener('canplay', function () { wait.hidden = true; });
    video.addEventListener('waiting', function () { if (target >= 0) wait.hidden = false; });
    video.addEventListener('playing', function () { wait.hidden = true; });
    video.addEventListener('error', function () {
      wait.hidden = false;
      wait.textContent = 'The visit could not load. Please check your connection and try again.';
    });
    root.addEventListener('keydown', onKey);
  }

  /* Walk to stop i: forward = play on to it (a real walk), up to 2x when the
     next room is far; backwards, or a room picked far ahead in the list = a
     short fade and a jump, since a video cannot walk back. */
  function go(i, picked) {
    if (i < 0 || i >= stops.length) return;
    var to = stops[i].t;
    var now = video.currentTime || 0;
    var ahead = to - now;
    target = i;
    show(i);
    if (!calm && ahead > 0.05 && ahead <= (picked ? 15 : 40)) {
      video.playbackRate = ahead > 12 ? 2 : ahead > 6 ? 1.5 : 1;
      var p = video.play();
      if (p && p.catch) p.catch(function () { jump(to); });
      watch();
    } else {
      jump(to);
    }
  }

  function jump(to) {
    video.pause();
    fade.classList.add('on');
    setTimeout(function () {
      var finished = false;
      var done = function () {
        if (finished) return;
        finished = true;
        video.removeEventListener('seeked', done);
        fade.classList.remove('on');
        arrive();
      };
      video.addEventListener('seeked', done);
      /* A slow network can hold the seek: never leave the screen dark. */
      setTimeout(done, 2500);
      video.currentTime = to;
    }, calm ? 0 : 220);
  }

  function watch() {
    if (target < 0) return;
    var to = stops[target].t;
    if (video.currentTime >= to - 0.04 || video.ended) {
      video.pause();
      video.playbackRate = 1;
      if (Math.abs(video.currentTime - to) > 0.08) video.currentTime = to;
      arrive();
      return;
    }
    requestAnimationFrame(watch);
  }

  function arrive() {
    if (target >= 0) at = target;
    target = -1;
    show(at);
  }

  /* The room name, the counter and the buttons. While walking, the label
     already names the room we are going to. */
  function show(i) {
    var s = stops[i];
    count.textContent = (i + 1) + ' of ' + stops.length;
    title.textContent = s.name;
    note.textContent = s.note || '';
    var last = i >= stops.length - 1;
    nextBtn.innerHTML = last
      ? '<span>Start again</span>'
      : '<span class="tv-nl">Next room</span><span class="tv-nn">' + esc(stops[i + 1].name) + '</span>' +
        '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M9 5l7 7-7 7" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    nextBtn.onclick = last ? function () { go(0); } : function () { go(i + 1); };
    backBtn.disabled = i === 0;
    Array.prototype.forEach.call(list.children, function (li, k) {
      li.firstChild.classList.toggle('on', k === i);
      li.firstChild.setAttribute('aria-current', k === i ? 'step' : 'false');
    });
    var on = list.children[i];
    if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest', behavior: calm ? 'auto' : 'smooth' });
  }

  function esc(t) {
    return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }

  function onKey(e) {
    if (e.key === 'Escape') { e.preventDefault(); shut(); }
    else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); nextBtn.click(); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); if (!backBtn.disabled) backBtn.click(); }
  }

  function open() {
    lastFocus = document.activeElement;
    if (!root) build();
    root.classList.add('on');
    document.documentElement.classList.add('tv-lock');
    nextBtn.focus();
    if (at < 0) {
      /* First open: walk from the door to the first stop. */
      at = 0;
      video.currentTime = 0;
      go(0);
    } else {
      show(at);
    }
    if (history.pushState) history.pushState({ tour: 1 }, '');
  }

  function shut(fromHistory) {
    if (!root || !root.classList.contains('on')) return;
    video.pause();
    target = -1;
    root.classList.remove('on', 'tv-open-list');
    document.documentElement.classList.remove('tv-lock');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
    if (fromHistory !== true && history.state && history.state.tour) history.back();
  }

  /* The phone's back gesture closes the visit instead of leaving the page. */
  window.addEventListener('popstate', function () { shut(true); });
  card.addEventListener('click', open);
})();
