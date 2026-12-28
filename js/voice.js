// Friendly spoken words: real Somali voice clips only (TW.voicePack, see js/voice-pack.js).
// A line with no clip stays silent - there is no browser/device speech.
window.TW = window.TW || {};
TW.voice = (function () {
  const PRAISE = ['Well done!', 'Yay!', 'Wow!', 'Great job!', 'Hooray!'];
  let unlocked = false, praiseI = 0, said = 0;
  let clipAudio = null;

  function stopClip() {
    if (!clipAudio) return;
    try { clipAudio.pause(); clipAudio.currentTime = 0; } catch (e) {}
    clipAudio.onended = clipAudio.onerror = null;
  }

  function playClip(src) {
    if (!clipAudio) clipAudio = new Audio();
    stopClip();
    clipAudio.src = src;
    clipAudio.onended = clipAudio.onerror = function () { TW.sound.duck(false); };
    TW.sound.duck(true);
    try {
      const pr = clipAudio.play();
      if (pr && pr.catch) pr.catch(function () { TW.sound.duck(false); });
    } catch (e) { TW.sound.duck(false); }
  }

  function clipPlaying() {
    return !!(clipAudio && clipAudio.src && !clipAudio.paused && !clipAudio.ended);
  }

  function say(text, opt) {
    opt = opt || {};
    said++;
    if (TW.sound.isMuted()) return;
    const norm = (text == null ? '' : String(text)).trim().replace(/\s+/g, ' ');
    const pack = window.TW && TW.voicePack;
    if (pack && norm && Object.prototype.hasOwnProperty.call(pack, norm)) {
      // Somali clip route.
      if (opt.queue && clipPlaying()) {
        // Chain this clip right after the one that is playing.
        const src = pack[norm];
        clipAudio.onended = function () { playClip(src); };
        clipAudio.onerror = function () { TW.sound.duck(false); };
        return;
      }
      playClip(pack[norm]);
      return;
    }
  }

  return {
    get count() { return said; },
    say: say,
    praise: function (opt) { say(PRAISE[praiseI++ % PRAISE.length], opt); },
    cancel: function () {
      stopClip();
      TW.sound.duck(false);
    },
    // iOS only lets audio start inside a tap; prime the clip player there.
    unlock: function () {
      if (unlocked) return;
      unlocked = true;
      // Prime the clip player inside the same tap so later clips can play.
      try {
        const pack = window.TW && TW.voicePack;
        const first = pack && pack[Object.keys(pack)[0]];
        if (first) {
          if (!clipAudio) clipAudio = new Audio();
          clipAudio.src = first;
          clipAudio.volume = 0;
          const pr = clipAudio.play();
          if (pr && pr.then) pr.then(function () {
            try { clipAudio.pause(); clipAudio.currentTime = 0; clipAudio.volume = 1; } catch (e) {}
          });
        }
      } catch (e) {}
    }
  };
})();
