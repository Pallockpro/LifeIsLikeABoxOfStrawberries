// Makes Moto X3M move smoothly.
//
// The game only moves things 30 times a second, at uneven moments, so on a 60 or
// 120 Hz screen the bike and track jump along. Its physics and camera are tuned for
// that rate, so we leave it alone and draw the in-between positions on every screen
// frame: remember where everything was before and after a tick, place it part way
// between the two while drawing, then put it back.
(function () {
  'use strict';
  var Phaser = window.Phaser;
  var game = Phaser && Phaser.GAMES && Phaser.GAMES[0];
  if (!game || !Phaser.RequestAnimationFrame) return;

  var TICK = 1000 / 30;
  var JUMP = 250; // px in one tick: a restart or checkpoint, not movement

  // ---- Steady clock ----
  // Frame times arrive rounded to whole milliseconds; even them out.
  var real = 0, clock = 0, frame = 1000 / 60;
  function advance(now) {
    var d = now - real;
    real = now;
    if (!(d > 0)) return;
    if (d > 200) { clock = now; return; }
    var n = Math.max(1, Math.round(d / frame));
    if (Math.abs(d - n * frame) < 3) {
      clock += n * frame;
      frame += (d / n - frame) * 0.05;
    } else {
      clock += d;
      if (d < 40) frame += (d - frame) * 0.2;
    }
    clock += (now - clock) * 0.1;
  }
  var updateRAF = Phaser.RequestAnimationFrame.prototype.updateRAF;
  Phaser.RequestAnimationFrame.prototype.updateRAF = function (now) {
    advance(now);
    if (!play && game.state && game.state.states && game.state.states.gameplay) start(game.state.states.gameplay);
    updateRAF.call(this, now);
  };

  // ---- Ticks ----
  var play = null; // the gameplay state
  var runTick;
  var acc = 0, last = 0, updated = 0;
  var ticks = 0, inTick = false;
  var moving = [];

  function before(n) {
    if (!n.visible) return;
    var s = n._sb || (n._sb = { t: 0, x: 0, y: 0, r: 0, sx: 0, sy: 0, X: 0, Y: 0, R: 0, SX: 0, SY: 0, on: false });
    s.t = ticks;
    s.x = n.position.x; s.y = n.position.y; s.r = n.rotation; s.sx = n.scale.x; s.sy = n.scale.y;
    var c = n.children;
    if (c) for (var i = 0; i < c.length; i++) before(c[i]);
  }

  // Returns true if the camera itself jumped
  function after(n) {
    if (!n.visible) return false;
    var s = n._sb, c = n.children, cut = false;
    if (s && s.t === ticks) {
      s.X = n.position.x; s.Y = n.position.y; s.R = n.rotation; s.SX = n.scale.x; s.SY = n.scale.y;
      if (s.x !== s.X || s.y !== s.Y || s.r !== s.R || s.sx !== s.SX || s.sy !== s.SY) {
        if (Math.abs(s.X - s.x) > JUMP || Math.abs(s.Y - s.y) > JUMP) cut = !!c && c.length > 20;
        else {
          s.r = s.R - turn(s.R - s.r);
          if (s.sx * s.SX < 0) s.sx = s.SX;
          if (s.sy * s.SY < 0) s.sy = s.SY;
          moving.push(n);
        }
      }
    }
    if (c) for (var i = 0; i < c.length; i++) if (after(c[i])) cut = true;
    return cut;
  }

  // Shortest way round between two angles
  function turn(d) { return d - Math.PI * 2 * Math.round(d / (Math.PI * 2)); }

  function tick() {
    ticks++;
    moving.length = 0;
    before(game.world);
    inTick = true;
    try { runTick.call(play, 1 / 30); } finally { inTick = false; }
    if (after(game.world)) moving.length = 0;
  }

  function catchUp() {
    acc += Math.min(clock - last, 100);
    last = clock;
    while (acc >= TICK) { acc -= TICK; tick(); }
  }

  function start(state) {
    play = state;
    var Gameplay = state.constructor;
    var base = Object.getPrototypeOf(Gameplay.prototype);
    runTick = state.updateGameController;

    state.update = function () {
      updated = clock;
      if (this.isFirstUpdate || Gameplay.isAdsPause) {
        if (this.isFirstUpdate) { acc = 0; moving.length = 0; }
        this.isFirstUpdate = false;
        last = clock;
        return;
      }
      if (base.update) base.update.call(this);
      catchUp();
    };

    // ---- Drawing ----
    // Phaser works out where everything goes on screen after each update. During play
    // we do that once, here, with the in-between positions.
    var stage = game.stage, waiting = false;
    var updateTransform = stage.updateTransform, updateLogic = game.updateLogic, updateRender = game.updateRender;
    stage.updateTransform = function () { if (!waiting) updateTransform.call(this); };
    game.updateLogic = function (t) {
      waiting = game.state.current === 'gameplay';
      try { updateLogic.call(this, t); } finally { waiting = false; }
    };
    game.updateRender = function (t) {
      if (game.state.current !== 'gameplay') { moving.length = 0; return updateRender.call(this, t); }
      // Phaser sometimes skips an update; don't let that show as a stutter
      if (clock > last && clock - updated < 40 && !game.paused && !Gameplay.isAdsPause) catchUp();
      var a = Math.min(1, acc / TICK), i, n, s;
      for (i = 0; i < moving.length; i++) {
        n = moving[i]; s = n._sb;
        // Skip anything removed or moved by something else since the tick
        s.on = !!n.parent && n.position.x === s.X && n.position.y === s.Y && n.rotation === s.R && n.scale.x === s.SX && n.scale.y === s.SY;
        if (!s.on) continue;
        n.position.x = s.x + (s.X - s.x) * a;
        n.position.y = s.y + (s.Y - s.y) * a;
        n.rotation = s.r + (s.R - s.r) * a;
        n.scale.x = s.sx + (s.SX - s.sx) * a;
        n.scale.y = s.sy + (s.SY - s.sy) * a;
      }
      stage.updateTransform();
      try { updateRender.call(this, t); } finally {
        for (i = 0; i < moving.length; i++) {
          n = moving[i]; s = n._sb;
          if (!s.on) continue;
          n.position.x = s.X; n.position.y = s.Y; n.rotation = s.R; n.scale.x = s.SX; n.scale.y = s.SY;
        }
      }
    };
  }

  // ---- Race clock ----
  // Its text was redrawn and sent to the graphics chip on every tick, which is slow
  // on tablets. Ten times a second looks the same.
  var setText = Phaser.Text.prototype.setText;
  Phaser.Text.prototype.setText = function (text) {
    if (inTick && /^\d+\.\d\d$/.test(text)) {
      if (ticks - (this._sbTick || -9) < 3) return this;
      this._sbTick = ticks;
    }
    return setText.apply(this, arguments);
  };

  // ---- Sounds ----
  // The game asks iPhones and iPads for .m4a files, but its server only has .ogg.
  // Current Safari plays those.
  var loadAudio = Phaser.Loader.prototype.audio;
  Phaser.Loader.prototype.audio = function (key, urls, autoDecode) {
    var list = [].concat(urls).map(function (u) { return typeof u === 'string' ? u.replace(/\.(m4a|mp3)$/, '.ogg') : u; });
    return loadAudio.call(this, key, list, autoDecode);
  };

  // ---- Loading spinner ----
  var waitForMenu = setInterval(function () {
    if (!game.state || !/^(menu|choose_zone|gameplay)$/.test(game.state.current)) return;
    clearInterval(waitForMenu);
    var el = document.getElementById('loader');
    if (el) el.remove();
  }, 100);
})();
