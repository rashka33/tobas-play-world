// New scene: Videos TV (ported from the Dec 27 upgrade). Six short friend
// films (videos/*.mp4, posters in assets/videos/). Tap a poster to watch it big;
// tap the picture to pause, the arrow for the next film, back for the list.
// When a film ends, its Somali line plays (Pickup Time adds "Hold Baba's hand!").
(function () {
  const A = TW.art, O = A.O;
  const FILMS = ['01-hello', '02-dance', '03-laugh', '04-play', '05-pickup', '06-sharing'];
  const END = ['Hello!', 'Dance!', 'Ha ha ha!', 'Play time!', 'Pickup time! Get your jacket and backpack!', 'Sharing is caring!'];
  const ACCENTS = ['#ff68ad', '#ffd43d', '#8de151', '#43ceff', '#be89ff', '#ff9149'];

  let el, list, player, video, current = 0;

  function watch(i) {
    current = i;
    TW.voice.cancel();
    player.style.setProperty('--frame', ACCENTS[i]);
    player.classList.add('on');
    list.classList.remove('on');
    player.querySelectorAll('.tv-dots b').forEach(function (b, j) { b.classList.toggle('on', j === i); });
    video.src = 'videos/' + FILMS[i] + '.mp4';
    video.muted = TW.sound.isMuted();
    video.play().catch(function () { player.classList.add('paused'); });
    TW.sound.pop();
  }

  function stop() {
    if (!video) return;
    video.pause();
    video.removeAttribute('src');
    video.load();
  }

  function showList() {
    stop();
    player.classList.remove('on', 'paused');
    list.classList.add('on');
  }

  function init() {
    el = document.getElementById('videos');
    el.innerHTML =
      '<div class="tv-list on">' +
      '<button class="rbtn back corner" data-back aria-label="Back to home">' + A.icons.back + '</button>' +
      '<div class="tv-reels scrolly">' + FILMS.map(function (f, i) {
        return '<button class="tv-reel" data-film="' + i + '" aria-label="Video ' + (i + 1) + '" style="--frame:' + ACCENTS[i] + '"><img src="assets/videos/' + f + '.jpg" alt=""><span>▶</span></button>';
      }).join('') + '</div></div>' +
      '<div class="tv-player">' +
      '<video playsinline disablepictureinpicture preload="none" aria-label="Play or pause"></video>' +
      '<button class="rbtn back corner tv-close" aria-label="Back to the videos">' + A.icons.back + '</button>' +
      '<div class="tv-dots">' + FILMS.map(function () { return '<b></b>'; }).join('') + '</div>' +
      '<button class="drv-btn tv-next" aria-label="Next video"><svg viewBox="0 0 64 64" style="transform:rotate(180deg)"><path d="M30 13L11 32L30 51M14 32H54" stroke="#fff" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" fill="none"/></svg></button>' +
      '</div>';
    list = el.querySelector('.tv-list');
    player = el.querySelector('.tv-player');
    video = player.querySelector('video');
    list.addEventListener('click', function (e) {
      const b = e.target.closest('[data-film]');
      if (b) watch(+b.dataset.film);
    });
    player.querySelector('.tv-close').addEventListener('click', function () { TW.sound.swish(); showList(); });
    player.querySelector('.tv-next').addEventListener('click', function () { watch((current + 1) % FILMS.length); });
    video.addEventListener('click', function () { if (video.paused) video.play().catch(function () {}); else video.pause(); });
    video.addEventListener('playing', function () { player.classList.remove('paused'); });
    video.addEventListener('pause', function () { if (video.getAttribute('src')) player.classList.add('paused'); });
    video.addEventListener('ended', function () {
      const c = TW.fx.center(player.querySelector('.tv-next'));
      TW.fx.burst(c.x, c.y, { count: 14 });
      TW.voice.say(END[current]);
      if (current === 4) TW.voice.say("Hold Baba's hand!", { queue: true });
    });
    document.addEventListener('visibilitychange', function () { if (document.hidden && video.getAttribute('src')) video.pause(); });
  }

  function enter() { showList(); }
  function leave() { stop(); }

  A.hubArt.videos = `<svg ${A.NS} viewBox="0 0 120 120"><path d="M44 18 L60 34 L76 18" fill="none" stroke="${O}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><rect x="14" y="32" width="92" height="66" rx="16" fill="#FF68AD" stroke="${O}" stroke-width="5"/><rect x="24" y="42" width="72" height="46" rx="9" fill="#BFE8FF" stroke="${O}" stroke-width="4"/><path d="M52 52 L74 65 L52 78 Z" fill="#fff" stroke="${O}" stroke-width="4" stroke-linejoin="round"/><rect x="30" y="98" width="12" height="10" rx="3" fill="${O}"/><rect x="78" y="98" width="12" height="10" rx="3" fill="${O}"/></svg>`;

  TW.registerScene('videos', { init: init, enter: enter, leave: leave });
})();
