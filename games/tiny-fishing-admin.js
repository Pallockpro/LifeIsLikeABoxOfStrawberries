// Admin menu for Tiny Fishing: a button, a password prompt and a draggable panel
// drawn over the game canvas. Everything lives in a shadow root so the game's
// styles and the menu's styles can't affect each other.
(function () {
  'use strict';

  var PASSWORD = 'blackberry';
  var STORE = 'sb:tf-admin';

  var saved = {};
  try { saved = JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { /* storage blocked */ }
  function save(patch) {
    for (var k in patch) saved[k] = patch[k];
    try { localStorage.setItem(STORE, JSON.stringify(saved)); } catch (e) { /* storage blocked */ }
  }

  var CSS = [
    ':host{all:initial}',
    '*{box-sizing:border-box;font-family:"Plus Jakarta Sans",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif}',
    '[hidden]{display:none!important}',
    '.fab{position:fixed;z-index:2;min-height:36px;padding:0 14px;border:0;border-radius:18px;background:#d23a4b;color:#fff;font-size:13px;font-weight:700;cursor:grab;box-shadow:0 4px 14px rgba(0,0,0,.35);touch-action:none;user-select:none;-webkit-user-select:none}',
    '.fab:hover{background:#b82e3e}',
    '.win{position:fixed;z-index:3;width:290px;max-width:calc(100vw - 16px);max-height:calc(100vh - 16px);display:flex;flex-direction:column;background:#1c1b19;color:#f2eee8;border:1px solid #3c3834;border-radius:12px;box-shadow:0 14px 40px rgba(0,0,0,.55);font-size:13px;line-height:1.4;overflow:hidden}',
    '.bar{display:flex;align-items:center;gap:6px;padding:8px 8px 8px 12px;background:#242220;border-bottom:1px solid #3c3834;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none}',
    '.bar b{flex:1;font-size:14px}',
    '.dragging,.dragging .bar{cursor:grabbing}',
    '.win{-webkit-user-select:none;user-select:none;-webkit-touch-callout:none}input{-webkit-user-select:text;user-select:text}',
    '.x{width:30px;height:30px;border:0;border-radius:7px;background:transparent;color:#cfc8bf;font-size:16px;line-height:1;cursor:pointer}',
    '.x:hover{background:#3c3834;color:#fff}',
    '.body{padding:12px;overflow:auto;display:grid;gap:14px}',
    'section{display:grid;gap:7px}',
    'h3{margin:0;font-size:12px;font-weight:700;color:#f08a95}',
    '.row{display:flex;gap:6px;align-items:center}',
    '.row>label{flex:1;color:#cfc8bf}',
    '.row>label+input,.row>label+select{flex:0 0 140px;width:140px}',
    'input,select{min-width:0;width:100%;height:34px;padding:0 9px;border:1px solid #3c3834;border-radius:7px;background:#141312;color:#f2eee8;font-size:13px}',
    'button.b{flex:1;height:34px;padding:0 10px;border:1px solid #3c3834;border-radius:7px;background:#242220;color:#f2eee8;font-size:13px;font-weight:600;cursor:pointer;white-space:nowrap}',
    'button.b:hover{border-color:#7a736b}',
    'button.p{background:#d23a4b;border-color:#d23a4b;color:#fff}',
    'button.p:hover{background:#b82e3e}',
    'button,input,select{touch-action:manipulation}',
    '@media (pointer:coarse){',
    '.fab{min-height:44px;padding:0 18px;border-radius:22px;font-size:14px}',
    '.win{width:320px}.win.menu{max-height:max(62vh,min(100vh - 16px,380px))}',
    '.x{width:44px;height:44px}.bar{padding:2px 2px 2px 14px}',
    '.body{overscroll-behavior:contain;-webkit-overflow-scrolling:touch}',
    'input,select{height:44px;font-size:16px}button.b{height:44px;font-size:14px}',
    '.grid{grid-template-columns:none;grid-template-rows:repeat(2,1fr);grid-auto-flow:column;grid-auto-columns:66px;max-height:none;overflow-x:auto;overscroll-behavior-x:contain}',
    '.fish{min-height:60px;touch-action:pan-x pan-y}',
    '}',
    ':focus-visible{outline:2px solid #f08a95;outline-offset:1px}',
    'h3 label{color:inherit}',
    '.grid{display:grid;grid-template-columns:repeat(4,1fr);gap:5px;max-height:196px;overflow:auto;padding:2px}',
    '.fish{display:grid;justify-items:center;align-content:space-between;gap:2px;padding:5px 2px;border:1px solid #3c3834;border-radius:7px;background:#2b5d8c;color:#fff;font-size:11px;font-weight:600;cursor:pointer}',
    '.fish canvas{width:48px;height:32px}',
    '.fish .q{font-size:22px;line-height:32px}',
    '.fish:hover{border-color:#f2eee8}',
    '.fish[aria-pressed=true]{border-color:#fff;box-shadow:0 0 0 2px #d23a4b;background:#1d4569}',
    '.r2{color:#ffb38a}.r3{color:#ffe14d}',
    '.note{margin:0;color:#a59d94;font-size:12px}',
    '.err{margin:0;color:#ff9aa4;font-size:12px;min-height:17px}',
    '.shake{animation:shake .3s}',
    '@keyframes shake{25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}',
    '@media (prefers-reduced-motion:reduce){.shake{animation:none}}'
  ].join('\n');

  function el(tag, props, kids) {
    var n = document.createElement(tag);
    for (var k in props) {
      if (k === 'text') n.textContent = props[k];
      else if (k === 'on') for (var ev in props.on) n.addEventListener(ev, props.on[ev]);
      else if (k in n) n[k] = props[k];
      else n.setAttribute(k, props[k]);
    }
    (kids || []).forEach(function (c) { if (c) n.appendChild(c); });
    return n;
  }

  // Keep an element fully on screen.
  function place(node, x, y) {
    var r = node.getBoundingClientRect();
    x = Math.max(4, Math.min(x, innerWidth - r.width - 4));
    y = Math.max(4, Math.min(y, innerHeight - r.height - 4));
    node.style.left = x + 'px';
    node.style.top = y + 'px';
    return { x: x, y: y };
  }

  // Drag `node` by `handle`. A press that doesn't move still counts as a click.
  function draggable(node, handle, key) {
    var start = null;
    handle.addEventListener('pointerdown', function (e) {
      if (e.button || (e.target !== handle && e.target.closest('button'))) return;
      var r = node.getBoundingClientRect();
      start = { id: e.pointerId, dx: e.clientX - r.left, dy: e.clientY - r.top, x: e.clientX, y: e.clientY, moved: false };
      handle.setPointerCapture(e.pointerId);
    });
    handle.addEventListener('pointermove', function (e) {
      if (!start || e.pointerId !== start.id) return;
      if (!start.moved && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 5) return;
      start.moved = true;
      node.classList.add('dragging');
      start.pos = place(node, e.clientX - start.dx, e.clientY - start.dy);
    });
    function end() {
      if (!start) return;
      if (start.moved) {
        var patch = {};
        patch[key] = start.pos;
        save(patch);
        handle.dataset.dragged = '1';
        setTimeout(function () { delete handle.dataset.dragged; }, 0);
      }
      node.classList.remove('dragging');
      start = null;
    }
    handle.addEventListener('pointerup', end);
    handle.addEventListener('pointercancel', end);
  }

  var root;
  function start() {
    var host = el('div', { id: 'tf-admin' });
    host.style.cssText = 'position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000';
    root = host.attachShadow({ mode: 'open' });
    root.appendChild(el('style', { text: CSS }));
    document.body.appendChild(host);

    // The game cancels key presses on window, which would block typing in the menu.
    // Mouse and touch need nothing: the game only listens for those on its canvas.
    ['keydown', 'keypress', 'keyup'].forEach(function (t) {
      host.addEventListener(t, function (e) { e.stopPropagation(); });
    });

    var unlocked = false;
    var fab = el('button', { className: 'fab', type: 'button', text: 'Admin' });
    root.appendChild(fab);
    draggable(fab, fab, 'fab');

    function win(title, body, key) {
      var close = el('button', { className: 'x', type: 'button', text: '\u2715', title: 'Close', 'aria-label': 'Close' });
      var bar = el('div', { className: 'bar' }, [el('b', { text: title }), close]);
      var w = el('div', { className: 'win', role: 'dialog', 'aria-label': title, hidden: true }, [bar, body]);
      root.appendChild(w);
      draggable(w, bar, key);
      close.addEventListener('click', function () { hide(w); });
      w.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(w); });
      return w;
    }
    function show(w, key) {
      w.hidden = false;
      // Top of the screen by default, so a phone keyboard doesn't cover it.
      var p = saved[key] || { x: 12, y: 8 };
      place(w, p.x, p.y);
    }
    function hide(w) { w.hidden = true; fab.focus(); }

    // Password prompt
    var pass = el('input', { type: 'password', placeholder: 'Password', autocomplete: 'off', 'aria-label': 'Password' });
    var err = el('p', { className: 'err', role: 'alert' });
    var form = el('form', { className: 'body', on: { submit: function (e) {
      e.preventDefault();
      if (pass.value.trim().toLowerCase() !== PASSWORD) {
        err.textContent = 'Wrong password.';
        pass.select();
        lock.classList.remove('shake');
        void lock.offsetWidth;
        lock.classList.add('shake');
        return;
      }
      unlocked = true;
      pass.value = err.textContent = '';
      lock.hidden = true;
      openPanel();
    } } }, [pass, err, el('button', { className: 'b p', type: 'submit', text: 'Unlock' })]);
    var lock = win('Admin login', form, 'lock');

    var panel = null;
    function openPanel() {
      if (!panel) {
        panel = win('Tiny Fishing admin', buildMenu(), 'panel');
        panel.classList.add('menu');
      }
      show(panel, 'panel');
    }

    fab.addEventListener('click', function () {
      if (fab.dataset.dragged) return;
      var w = unlocked ? panel : lock;
      if (!w.hidden) { hide(w); return; }
      if (unlocked) openPanel();
      else { show(lock, 'lock'); pass.focus(); }
    });

    function layout() {
      var p = saved.fab || { x: 12, y: innerHeight }; // bottom left, clear of the game's own buttons
      place(fab, p.x, p.y);
      [[lock, 'lock'], [panel, 'panel']].forEach(function (a) { if (a[0] && !a[0].hidden) show(a[0], a[1]); });
    }
    layout();
    addEventListener('resize', layout);
  }

  // ---- Game access ----------------------------------------------------------
  // tf.js is a minified GameMaker build, so its names are cryptic. These are the
  // ones the menu uses:
  //   _qp(id)[0]         instance from an id        _f11._g11(i)  sprite by index
  //   _Lu / _Fu          read / write a ds_map      _u9           catchFish(self, other, fish)
  //   _oa _Y9 _x9 _xb    updateLvlValues, updateMainMenuUI, updateFishesUnlocked, SaveGame
  //   _N9                updateGemsForHook
  // On the game object: _BG money, _YF gems, _xG/_yG/_AG levels for max fish,
  // depth and offline earnings, _aF/_9F fish types, _cF/_bF hooks.
  // On a fish: _zA rarity (1 common, 2 rare, 3 legendary, 4 chest), _jz value.
  var RARITY = { 1: 'Common', 2: 'Rare', 3: 'Legendary' };
  var supported = ['_qp', '_Lu', '_Fu', '_u9', '_oa', '_Y9', '_x9', '_xb', '_N9'].every(function (n) {
    return typeof window[n] === 'function';
  });

  function game() {
    if (!supported || !window.global || window.global._Aw === undefined) return null;
    var g = window._qp(window.global._Aw)[0];
    return g && g._9F > 0 && g._cF ? g : null;
  }

  function fishTypes(g) {
    var out = [];
    for (var i = 0; i < g._9F; i++) {
      var m = g._aF[i];
      var rarity = window._Lu(m, 'type');
      if (!RARITY[rarity]) continue; // treasure chest
      out.push({
        map: m, rarity: rarity, price: window._Lu(m, 'price'), sprite: window._Lu(m, 'sprite_index'), name: (window.TF_FISH_NAMES || {})[window._Lu(m, 'sprite_index')],
        from: window._Lu(m, 'minDepth'), to: window._Lu(m, 'maxDepth')
      });
    }
    return out;
  }

  function commit(g) {
    window._oa(g, g);
    window._x9(g, g);
    window._Y9(g, g);
    window._xb(g, g);
  }

  // The catch the player asked for: { fish, rarity, value, repeat } or null.
  var forced = null;
  var onForced = function () {};

  function morph(fish) {
    var type = forced.fish;
    if (!type) {
      var pool = fishTypes(game()).filter(function (t) { return !forced.rarity || t.rarity === forced.rarity; });
      type = pool[Math.floor(Math.random() * pool.length)];
    }
    var scale = window._Lu(type.map, 'scale');
    fish._Nt(type.sprite);
    fish._Ot(0);
    fish._vF = scale;
    fish._xp(fish._Ip < 0 ? -scale : scale);
    fish._zp(scale);
    fish._xF = window._Lu(type.map, 'animType');
    fish._wF = window._Lu(type.map, 'rarity');
    fish._IE = type.map;
    fish._zA = forced.rarity || type.rarity;
    fish._jz = forced.value === null ? type.price : forced.value;
    if (!forced.repeat) forced = null;
    onForced();
  }

  if (supported) {
    var catchFish = window._u9;
    window._u9 = function (self, other, id) {
      try {
        var fish = window._qp(id)[0];
        if (forced && fish && !fish._Vv && fish._zA !== 4) morph(fish);
      } catch (e) { console.error('Tiny Fishing admin:', e); }
      return catchFish.apply(this, arguments);
    };
  }

  function thumb(sprite) {
    var c = el('canvas', { width: 96, height: 64 });
    var s = window._f11 && window._f11._g11(sprite);
    var f = s && s._uK1 && s._uK1[0];
    var img = f && f._331;
    if (!(img instanceof HTMLImageElement)) return c;
    var draw = function () {
      var k = Math.min(92 / f._7c, 60 / f._8c);
      c.getContext('2d').drawImage(img, f.x, f.y, f._7c, f._8c, 48 - f._7c * k / 2, 32 - f._8c * k / 2, f._7c * k, f._8c * k);
    };
    if (img.complete && img.naturalWidth) draw();
    else img.addEventListener('load', draw);
    return c;
  }

  // ---- Menu contents --------------------------------------------------------
  function buildMenu() {
    var body = el('div', { className: 'body' });
    var g = game();
    if (g) { fill(body, g); return body; }
    var note = el('p', { className: 'note', text: supported ? 'Waiting for the game to load\u2026' : "This version of Tiny Fishing isn't supported by the admin menu." });
    body.appendChild(note);
    if (supported) {
      var t = setInterval(function () {
        if (!(g = game())) return;
        clearInterval(t);
        note.remove();
        fill(body, g);
      }, 300);
    }
    return body;
  }

  function money(n) {
    var units = [[1e15, 'Q'], [1e12, 'T'], [1e9, 'B'], [1e6, 'M']];
    for (var i = 0; i < units.length; i++) {
      if (n >= units[i][0]) return '$' + Number((n / units[i][0]).toPrecision(3)) + units[i][1];
    }
    return '$' + Math.round(n).toLocaleString('en-US');
  }

  function num(input, min, max) {
    var n = Math.floor(Number(input.value));
    if (input.value.trim() === '' || !isFinite(n)) return null;
    n = Math.max(min, Math.min(max, n));
    input.value = n;
    return n;
  }

  function button(text, fn, primary) {
    return el('button', { className: primary ? 'b p' : 'b', type: 'button', text: text, on: { click: fn } });
  }

  function fill(body, g) {
    var MAX = 9e15;
    var said = el('p', { className: 'note', role: 'status' });

    // Next fish
    var types = fishTypes(g);
    var picked = null;
    var grid = el('div', { className: 'grid', role: 'group', 'aria-label': 'Fish' });
    var rarity = el('select', { id: 'r' });
    var value = el('input', { type: 'number', id: 'v', min: 0, inputMode: 'numeric' });
    var many = el('select', { id: 'n' }, [el('option', { value: '', text: 'Next fish' }), el('option', { value: '1', text: 'Every fish' })]);
    var status = el('p', { className: 'note', role: 'status' });
    var clear = button('Clear', function () { forced = null; onForced(); });

    function pick(t, btn) {
      picked = t;
      Array.prototype.forEach.call(grid.children, function (b) { b.setAttribute('aria-pressed', b === btn); });
      rarity.textContent = '';
      if (!t) rarity.appendChild(el('option', { value: '', text: 'Any' }));
      for (var k in RARITY) rarity.appendChild(el('option', { value: k, text: RARITY[k] }));
      rarity.value = t ? t.rarity : '';
      value.value = t ? t.price : '';
      value.placeholder = t ? t.price : 'Normal';
    }
    function tile(t, kids, label) {
      var b = el('button', { className: 'fish', type: 'button', title: label, 'aria-label': label }, kids);
      b.addEventListener('click', function () { pick(t, b); });
      grid.appendChild(b);
      return b;
    }
    var any = tile(null, [el('span', { className: 'q', text: '?' }), el('span', { text: 'Random' })], 'Random fish');
    types.forEach(function (t) {
      tile(t, [thumb(t.sprite), el('span', { className: 'r' + t.rarity, text: money(t.price) })],
        (t.name || 'Fish') + ': ' + RARITY[t.rarity].toLowerCase() + ', worth ' + money(t.price) + ', normally found at ' + t.from + (t.to > 999 ? ' m and deeper' : '\u2013' + t.to + ' m'));
    });
    pick(null, any);

    onForced = function () {
      clear.hidden = !forced;
      if (!forced) { status.textContent = 'Not set: fish are random.'; return; }
      var r = forced.rarity || (forced.fish && forced.fish.rarity);
      status.textContent = (forced.repeat ? 'Every catch' : 'Your next catch') + ' will be a ' + (r ? RARITY[r].toLowerCase() + ' ' : 'random ') + ((forced.fish && forced.fish.name) || 'fish')
        + (forced.value !== null ? ' worth ' + money(forced.value) : '') + '.';
    };
    onForced();

    body.appendChild(el('section', {}, [
      el('h3', { text: 'Next fish' }), grid,
      el('div', { className: 'row' }, [el('label', { htmlFor: 'r', text: 'Rarity' }), rarity]),
      el('div', { className: 'row' }, [el('label', { htmlFor: 'v', text: 'Worth ($)' }), value]),
      el('div', { className: 'row' }, [el('label', { htmlFor: 'n', text: 'Use for' }), many]),
      el('div', { className: 'row' }, [button('Set next fish', function () {
        forced = { fish: picked, rarity: Number(rarity.value) || 0, value: num(value, 0, MAX), repeat: !!many.value };
        onForced();
      }, true), clear]),
      status
    ]));

    // Money and gems
    function amount(id, label, key, steps, after) {
      var input = el('input', { type: 'number', id: id, min: 0, max: MAX, inputMode: 'numeric' });
      function set(n) {
        g[key] = Math.max(0, Math.min(MAX, n));
        input.value = g[key];
        if (after) after(g[key]);
        commit(g);
      }
      input.value = Math.round(g[key]);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') apply(); });
      function apply() { var n = num(input, 0, MAX); if (n !== null) set(n); }
      // Follow the game while the box isn't being edited.
      setInterval(function () { if (root.activeElement !== input && !input.dataset.dirty) input.value = Math.round(g[key]); }, 500);
      input.addEventListener('input', function () { input.dataset.dirty = '1'; });
      var clean = function (fn) { return function () { delete input.dataset.dirty; fn(); }; };
      input.addEventListener('blur', function () { setTimeout(function () { delete input.dataset.dirty; }, 4000); });
      return el('section', {}, [
        el('h3', {}, [el('label', { htmlFor: id, text: label })]),
        el('div', { className: 'row' }, [input, button('Set', clean(apply), true)]),
        el('div', { className: 'row' }, steps.map(function (s) { return button(s[0], clean(function () { set(g[key] + s[1]); })); }))
      ]);
    }
    body.appendChild(amount('m', 'Money', '_BG', [['+1K', 1e3], ['+1M', 1e6], ['+1B', 1e9]]));
    body.appendChild(amount('g', 'Gems', '_YF', [['+100', 100], ['+1,000', 1e3], ['+10,000', 1e4]], function (n) {
      window._qp(90).forEach(function (o) { o._uW = n; }); // the gem counter otherwise ticks up 3 at a time
    }));

    // Upgrades
    function level(id, label, key, offset, max) {
      var input = el('input', { type: 'number', id: id, min: offset, max: max, value: g[key] + offset, inputMode: 'numeric' });
      return { key: key, offset: offset, max: max, input: input, row: el('div', { className: 'row' }, [el('label', { htmlFor: id, text: label }), input]) };
    }
    var levels = [
      level('f', 'Max fish', '_xG', 3, 100),
      level('d', 'Max depth (m)', '_yG', 3, 100),
      level('o', 'Offline earnings level', '_AG', 0, 60)
    ];
    body.appendChild(el('section', {}, [el('h3', { text: 'Upgrades' })].concat(levels.map(function (l) { return l.row; }), [
      el('div', { className: 'row' }, [
        button('Set upgrades', function () {
          levels.forEach(function (l) { var n = num(l.input, l.offset, l.max); if (n !== null) g[l.key] = n - l.offset; });
          commit(g);
          said.textContent = 'Upgrades set.';
        }, true),
        button('Unlock all hooks', function () {
          for (var i = 0; i < g._bF; i++) window._Fu(g._cF[i], 'unlocked', 1);
          window._N9(g, g);
          commit(g);
          said.textContent = 'All hooks unlocked. Pick one under Hooks.';
        })
      ]),
      said
    ])));
  }

  if (document.body) start();
  else addEventListener('DOMContentLoaded', start);
})();
