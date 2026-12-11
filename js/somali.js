// Somali listening game: Dhageyso oo Taabo (Somali Animal Words).
// The game itself stays the standalone page somali-listen-tap.html; this
// scene brings it inside Play World so the family only needs the one
// Play World link. It runs in a full-screen frame — leaving the scene
// unloads it so its sounds stop, and coming back starts it fresh.
(function () {
  const A = TW.art, O = A.O;

  A.hubArt.somali = `<svg ${A.NS} viewBox="0 0 120 120"><path d="M38 34 Q26 12 40 8 M82 34 Q94 12 80 8" fill="none" stroke="#C9A86A" stroke-width="7" stroke-linecap="round"/><ellipse cx="24" cy="52" rx="16" ry="9" fill="#FFF6E6" stroke="${O}" stroke-width="4" transform="rotate(-24 24 52)"/><ellipse cx="96" cy="52" rx="16" ry="9" fill="#FFF6E6" stroke="${O}" stroke-width="4" transform="rotate(24 96 52)"/><ellipse cx="60" cy="62" rx="34" ry="38" fill="#FFF6E6" stroke="${O}" stroke-width="5"/><ellipse cx="60" cy="84" rx="16" ry="11" fill="#F3E3C2" stroke="${O}" stroke-width="3.5"/><circle cx="54" cy="82" r="2.4" fill="${O}"/><circle cx="66" cy="82" r="2.4" fill="${O}"/><path d="M54 91 Q60 95 66 91" fill="none" stroke="${O}" stroke-width="3" stroke-linecap="round"/><path d="M55 99 L60 109 L65 99 Z" fill="#E8DCC4" stroke="${O}" stroke-width="3" stroke-linejoin="round"/><circle cx="46" cy="56" r="5" fill="${O}"/><circle cx="48" cy="54" r="1.8" fill="#fff"/><circle cx="74" cy="56" r="5" fill="${O}"/><circle cx="76" cy="54" r="1.8" fill="#fff"/><g transform="translate(99 20)"><circle r="16" fill="#FFD23F" stroke="${O}" stroke-width="4"/><path d="M-6 -4 H-2 L4 -9 V9 L-2 4 H-6 Z" fill="#2F8FE8"/><path d="M7 -4 Q11 0 7 4" fill="none" stroke="#2F8FE8" stroke-width="2.6" stroke-linecap="round"/></g></svg>`;

  let frame = null, loaded = false;

  TW.registerScene('somali', {
    init: function () {
      const el = document.getElementById('somali');
      el.style.background = '#FFF6E9';
      el.innerHTML = '<button class="rbtn back corner" data-back aria-label="Back to all games">' + A.icons.back + '</button>' +
        '<iframe title="Somali listening game" allow="autoplay" style="position:absolute;inset:0;width:100%;height:100%;border:0;"></iframe>';
      frame = el.querySelector('iframe');
    },
    enter: function () {
      if (frame && !loaded) { frame.src = 'somali-listen-tap.html'; loaded = true; }
    },
    leave: function () {
      if (frame && loaded) { frame.src = 'about:blank'; loaded = false; }
    }
  });
})();
