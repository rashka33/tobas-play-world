// New scene: ABC Drive (ported from the Dec 27 upgrade). The puppies' red car
// rolls down a sunny street on its own; the arrows change lanes and the middle
// button honks. Every few seconds a big letter floats into the car's path and
// is collected into the A-Z strip with its Somali "A is for Apple" clip.
// No crash, no timer, no score: friendly cars only bump with a giggle.
// Art and car sounds: assets/drive/, audio/sfx/ (from the upgrade).
(function () {
  const A = TW.art, O = A.O;
  const ABC = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const LETTER = ['A! A is for Apple!', 'B! B is for Ball!', 'C! C is for Cat!', 'D! D is for Dog!', 'E! E is for Elephant!',
    'F! F is for Fish!', 'G! G is for Goat!', 'H! H is for Horse!', 'I! I is for Ice cream!', 'J! J is for Juice!',
    'K! K is for Kite!', 'L! L is for Lion!', 'M! M is for Moon!', 'N! N is for Nose!', 'O! O is for Orange!',
    'P! P is for Puppy!', 'Q! Q is for Queen!', 'R! R is for Rainbow!', 'S! S is for Sun!', 'T! T is for Tree!',
    'U! U is for Umbrella!', 'V! V is for Violin!', 'W! W is for Water!', 'X! X is for Box!', 'Y! Y is for Yellow!',
    'Z! Z is for Zebra!'];
  const ACCENTS = ['#ff68ad', '#ffd43d', '#8de151', '#43ceff', '#be89ff', '#ff9149'];
  const SFX = 'audio/sfx/';

  let el, canvas, ctx, strip, frame = 0, sprites = [], loops = [], quietUntil = 0;
  let collected = 0;
  try { collected = Number(localStorage.getItem('tobaLetters')) || 0; } catch (e) {}

  function sfx(name, vol, loop) {
    if (TW.sound.isMuted()) return null;
    const a = new Audio(SFX + name + '.mp3');
    a.volume = vol; a.loop = !!loop;
    a.play().catch(function () {});
    if (loop) loops.push(a);
    return a;
  }
  function stopLoops() { loops.forEach(function (a) { a.pause(); }); loops = []; }

  // Short words (horn, left, right) never cut off a letter lesson.
  function word(line) { if (performance.now() > quietUntil) TW.voice.say(line); }

  function init() {
    el = document.getElementById('drive');
    el.innerHTML =
      '<button class="rbtn back corner" data-back aria-label="Back to home">' + A.icons.back + '</button>' +
      '<div class="drv-strip">' + ABC.split('').map(function (c) { return '<span>' + c + '</span>'; }).join('') + '</div>' +
      '<canvas class="drv-road"></canvas>' +
      '<div class="drv-wheel">' +
      '<button class="drv-btn" data-drv="left" aria-label="Left"><svg viewBox="0 0 64 64"><path d="M30 13L11 32L30 51M14 32H54" stroke="#fff" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg></button>' +
      '<button class="drv-btn horn" data-drv="horn" aria-label="Horn">📣</button>' +
      '<button class="drv-btn" data-drv="right" aria-label="Right"><svg viewBox="0 0 64 64" style="transform:rotate(180deg)"><path d="M30 13L11 32L30 51M14 32H54" stroke="#fff" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg></button>' +
      '</div>';
    canvas = el.querySelector('canvas');
    ctx = canvas.getContext('2d');
    strip = el.querySelector('.drv-strip');
    // r0-r2 roadside houses/trees, r3 bush, r4 our car, r5 friendly car, f0-f3 puppy friends.
    sprites = ['r0', 'r1', 'r2', 'r3', 'r4', 'r5', 'f0', 'f1', 'f2', 'f3'].map(function (n) {
      const p = new Image(); p.src = 'assets/drive/' + n + '.webp'; return p;
    });
    el.querySelector('.drv-wheel').addEventListener('pointerdown', function (e) {
      const b = e.target.closest('[data-drv]');
      if (!b || !game) return;
      e.preventDefault();
      TW.fx.bounce(b, 'pressed');
      game(b.dataset.drv);
    });
  }

  let game = null;

  function enter() {
    sfx('engine', 0.32, true);
    sfx('street', 0.16, true);
    let w, h, base, horizon;
    function resize() {
      w = canvas.clientWidth; h = canvas.clientHeight;
      const d = Math.min(devicePixelRatio, 1.5);
      canvas.width = w * d; canvas.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0);
      base = Math.min(w, h * 1.4); horizon = h * 0.32;
    }
    resize();
    window.addEventListener('resize', resize);
    function refresh() { [].forEach.call(strip.children, function (s, i) { s.className = i < collected ? 'got' : ''; }); }
    refresh();

    let passed = new Set(), target = 0, lane = 0, bounce = 0, clock = 0, progress = 0.32, last = 0, letterX = 0;
    function poly(fill) {
      const pts = [].slice.call(arguments, 1);
      ctx.fillStyle = fill; ctx.beginPath();
      for (let i = 0; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
      ctx.closePath(); ctx.fill();
    }
    function sprite(n, x, y, size) {
      const pic = sprites[n];
      if (!pic.naturalWidth || size < 5 || x + size / 2 < 0 || x - size / 2 > w) return;
      const ht = size * pic.naturalHeight / pic.naturalWidth;
      if (y - ht > h) return;
      ctx.drawImage(pic, x - size / 2, y - ht, size, ht);
    }
    function collect(x, y) {
      let n = collected % 26;
      if (!n) { collected = 0; passed.clear(); }
      collected++;
      try { localStorage.setItem('tobaLetters', collected); } catch (e) {}
      refresh();
      quietUntil = performance.now() + 2600;
      TW.voice.say(LETTER[n]);
      TW.sound.chime();
      TW.fx.burst(x, y, { count: 18 });
      const span = strip.children[n];
      TW.fx.bounce(span, 'bounce');
      if (n === 25) setTimeout(function () { if (game) TW.celebrate('Hooray!'); }, 2400);
    }
    function draw(now) {
      const dt = Math.min(0.5, (now - (last || now)) / 1000); last = now;
      if (!document.hidden) { clock += dt; progress += dt / 7.8; }
      lane += (target - lane) * (1 - Math.exp(-dt * 7)); bounce = Math.max(0, bounce - dt);
      const mid = w * 0.5, depth = h - horizon, road = base * 0.61;
      const X = function (z, j) { return mid + j * (base * 0.036 + z * road); }, Y = function (z) { return horizon + depth * z; };
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#90cc52'; ctx.fillRect(0, horizon, w, depth);
      [[1.37, '#e1d7bc'], [1.1, '#fff4da'], [1, '#59657a'], [0.94, '#fff7d7'], [0.92, '#636f82']].forEach(function (rc) {
        poly(rc[1], X(0, -rc[0]), Y(0), X(0, rc[0]), Y(0), X(1, rc[0]), h, X(1, -rc[0]), h);
      });
      for (let k = 0; k < 12; k++) {
        const d = ((k + clock * 0.86) % 12) / 12, z = d * d, t = (d + 0.034) * (d + 0.034);
        [-1, 1].forEach(function (side) {
          poly('#fffdf0', X(z, 0.32 * side - 0.013), Y(z), X(z, 0.32 * side + 0.013), Y(z), X(t, 0.32 * side + 0.013), Y(t), X(t, 0.32 * side - 0.013), Y(t));
        });
      }
      const carSize = Math.min(w * 0.29, h * 0.225), carY = h - Math.max(79, Math.min(h, w) * 0.15) - 40;
      const carX = mid + lane * base * 0.238;
      const near = [];
      for (let j = 0; j < 22; j++) {
        const k = j - Math.floor(clock * 0.85) + 10000, zz = (j + (clock * 0.85) % 1) / 19, z = zz * zz, s = base * (z + 0.052), y = Y(z);
        [-1, 1].forEach(function (side) {
          const m = k + (side + 1) * 2;
          if (m % 3 === 0) sprite(Math.floor(m / 3) % 3, X(z, side * 2.02), y, s * 1.43);
          if (m % 3 === 1) sprite(3, X(z, side * 1.46), y, s * 0.93);
          if (m % 8 === 4) near.push(function () { sprite(6 + Math.floor(m / 8) % 4, X(z, side * 1.17), y - Math.abs(Math.sin(clock * 3)) * s * 0.05, s * 0.28); });
          if (m % 12 === 2) near.push(function () {
            const cx = X(z, side * 0.71), key = m + '-' + side;
            if (Math.abs(y - carY) < carSize * 0.45 && Math.abs(cx - carX) < (s * 0.28 + carSize) * 0.5 && !passed.has(key)) {
              passed.add(key); bounce = 0.5; sfx('giggle', 0.32);
            }
            sprite(5, cx, y, s * 0.28);
          });
        });
      }
      near.forEach(function (f) { f(); });
      // The floating letter: drifts down the road, then a gentle magnet pulls it to the car.
      const p = Math.min(1, progress), z = p * p;
      const ly = horizon + (carY - carSize * 0.38 - horizon) * z;
      let lx = mid + letterX * base * 0.238 * (0.17 + 0.83 * z);
      const assist = Math.min(1, Math.max(0, (p - 0.7) / 0.27));
      lx += (carX - lx) * assist;
      const size = base * (0.095 + 0.16 * p);
      ctx.font = '900 ' + size + 'px ' + getComputedStyle(document.body).fontFamily;
      ctx.textAlign = 'center'; ctx.lineWidth = size * 0.1; ctx.lineJoin = 'round';
      ctx.strokeStyle = '#fff'; ctx.fillStyle = ACCENTS[collected % 6];
      const ch = ABC[collected % 26];
      ctx.strokeText(ch, lx, ly); ctx.fillText(ch, lx, ly);
      sprite(4, carX, carY + Math.sin(clock * 7) * 1.7 - 25 * Math.sin(bounce * 6.28), carSize);
      if (progress >= 1 && !document.hidden) { collect(lx, ly - size / 2); progress = 0; letterX = [0, -1, 1][collected % 3]; }
      frame = requestAnimationFrame(draw);
    }
    frame = requestAnimationFrame(draw);
    game = function (id) {
      if (id === 'horn') { sfx('horn', 0.55); word('Beep beep! Horn!'); bounce = 0.5; return; }
      const next = target + (id === 'left' ? -1 : 1);
      if (Math.abs(next) > 1) { bounce = 0.5; sfx('giggle', 0.32); }
      target = Math.max(-1, Math.min(1, next));
      word(id === 'left' ? 'Left!' : 'Right!');
    };
    game.resize = resize;
  }

  function leave() {
    cancelAnimationFrame(frame);
    if (game) window.removeEventListener('resize', game.resize);
    game = null;
    stopLoops();
  }

  document.addEventListener('visibilitychange', function () {
    loops.forEach(function (a) { if (document.hidden) a.pause(); else if (!TW.sound.isMuted()) a.play().catch(function () {}); });
  });

  A.hubArt.drive = `<svg ${A.NS} viewBox="0 0 120 120"><path d="M44 30 L76 30 L104 112 L16 112 Z" fill="#59657a" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><path d="M60 40 V52 M60 64 V80 M60 92 V110" stroke="#fffdf0" stroke-width="5" stroke-linecap="round"/><g transform="translate(60 84)"><rect x="-30" y="-16" width="60" height="26" rx="12" fill="#FF4D4D" stroke="${O}" stroke-width="4"/><path d="M-18 -16 Q-14 -32 0 -32 Q14 -32 18 -16 Z" fill="#BFE8FF" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><circle cx="-18" cy="12" r="8" fill="${O}"/><circle cx="18" cy="12" r="8" fill="${O}"/><circle cx="-20" cy="-4" r="4" fill="#FFD93D"/><circle cx="20" cy="-4" r="4" fill="#FFD93D"/></g><g font-family="Arial Rounded MT Bold, sans-serif" font-weight="900" font-size="26" stroke="#fff" stroke-width="5" paint-order="stroke"><text x="14" y="30" fill="#FF68AD">A</text><text x="48" y="22" fill="#2F8FE8">B</text><text x="84" y="32" fill="#3DBE5E">C</text></g></svg>`;

  TW.registerScene('drive', { init: init, enter: enter, leave: leave });
})();
