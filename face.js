(function (root) {
  'use strict';

  // Each mood is the SVG markup that goes inside <g id="face-parts">.
  // The tomato body, leaf, stem and blush live in index.html and never change.
  // Drawn on the 130 x 130 viewBox: eyes sit around x 48 and x 82, mouth around y 91.
  const INK = '#3A2418';
  const LINE = 'fill="none" stroke="' + INK + '" stroke-linecap="round" stroke-linejoin="round"';

  const FACE_MOODS = {
    idle:
      '<circle cx="48" cy="73" r="5" fill="' + INK + '"/><circle cx="82" cy="73" r="5" fill="' + INK + '"/>' +
      '<circle cx="50" cy="71" r="1.6" fill="#fff"/><circle cx="84" cy="71" r="1.6" fill="#fff"/>' +
      '<path d="M57 88q8 6 16 0" stroke-width="3.5" ' + LINE + '/>',

    focused:
      '<path d="M38 64h20M72 64h20" stroke-width="4" ' + LINE + '/>' +
      '<circle cx="48" cy="76" r="4.5" fill="' + INK + '"/><circle cx="82" cy="76" r="4.5" fill="' + INK + '"/>' +
      '<path d="M58 92h14" stroke-width="3.5" ' + LINE + '/>',

    smug:
      '<path d="M38 70h20M72 70h20" stroke-width="4" ' + LINE + '/>' +
      '<circle cx="50" cy="75" r="4" fill="' + INK + '"/><circle cx="84" cy="75" r="4" fill="' + INK + '"/>' +
      '<path d="M56 91c6 5 16 4 22-4" stroke-width="3.5" ' + LINE + '/>',

    proud:
      '<path d="M41 75q7-9 14 0M75 75q7-9 14 0" stroke-width="4" ' + LINE + '/>' +
      '<path d="M52 86h26q-13 15-26 0z" fill="' + INK + '" stroke="' + INK + '" stroke-width="3" stroke-linejoin="round"/>',

    annoyed:
      '<path d="M38 60l18 6M92 60l-18 6" stroke-width="4" ' + LINE + '/>' +
      '<path d="M42 71h12a6 6 0 0 1-12 0zM76 71h12a6 6 0 0 1-12 0z" fill="' + INK + '"/>' +
      '<path d="M57 95q8-6 16 0" stroke-width="3.5" ' + LINE + '/>',

    sleepy:
      '<path d="M41 73q7 5 14 0M75 73q7 5 14 0" stroke-width="4" ' + LINE + '/>' +
      '<ellipse cx="65" cy="92" rx="3.5" ry="4" fill="' + INK + '"/>' +
      '<path d="M103 24h9l-9 10h9" stroke-width="3" ' + LINE + '/>' +
      '<path d="M116 9h6l-6 7h6" stroke-width="2.5" ' + LINE + '/>',

    shocked:
      '<circle cx="48" cy="71" r="8.5" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<circle cx="82" cy="71" r="8.5" fill="#fff" stroke="' + INK + '" stroke-width="2.5"/>' +
      '<circle cx="48" cy="71" r="2.5" fill="' + INK + '"/><circle cx="82" cy="71" r="2.5" fill="' + INK + '"/>' +
      '<ellipse cx="65" cy="95" rx="5" ry="7" fill="' + INK + '"/>'
  };

  // Redraws the eyes, brows and mouth. An unknown mood shows the idle face.
  function renderFace(svgElement, mood) {
    if (!svgElement) return;
    const name = Object.prototype.hasOwnProperty.call(FACE_MOODS, mood) ? mood : 'idle';
    const parts = svgElement.querySelector('#face-parts');
    if (!parts) return;

    const changed = svgElement.getAttribute('data-mood') !== name;
    parts.innerHTML = FACE_MOODS[name];
    svgElement.setAttribute('data-mood', name);
    if (!changed) return;

    // Short wobble. Reading the size restarts the animation if one is still playing.
    svgElement.classList.remove('pop');
    svgElement.getBoundingClientRect();
    svgElement.classList.add('pop');
    svgElement.addEventListener('animationend', function () {
      svgElement.classList.remove('pop');
    }, { once: true });
  }

  const api = { FACE_MOODS, renderFace };
  root.PB = Object.assign(root.PB || {}, api);
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
