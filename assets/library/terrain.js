(function () {
  'use strict';
  const variants = {
    forest: {file: 'g01-soft-dunes-forest', position: 'top-left', focalX: 50, focalY: 100},
    teal: {file: 'g02-alpine-ridges-teal', position: 'top-left', focalX: 68, focalY: 80},
    olive: {file: 'g03-bowl-valley-olive', position: 'top-center', focalX: 50, focalY: 70},
    charcoal: {file: 'g04-mesa-cliff-charcoal', position: 'top-right', focalX: 35, focalY: 70}
  };
  const positions = new Set(['top-left', 'top-center', 'top-right', 'center-left', 'center-right']);
  const finite = (value, fallback, min, max) => {
    if (value === undefined || value === null || value === '') return fallback;
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.max(min, Math.min(max, parsed)) : fallback;
  };
  DeckCanon.register('terrain', {
    defaults: {
      title: 'Пространство\nдля главной идеи',
      body: 'Один образ. Один ясный тезис.',
      eyebrow: '',
      position: 'auto',
      focalX: null,
      focalY: null,
      zoom: 1,
      scrim: 0.18,
      tint: 0,
      copyWidth: 62,
      imageAlt: ''
    },
    variants: Object.keys(variants),
    render(ctx) {
      const data = ctx.data || {};
      const variant = variants[ctx.variant] || variants.forest;
      const position = positions.has(data.position) ? data.position : variant.position;
      const focalX = finite(data.focalX, variant.focalX, 0, 100);
      const focalY = finite(data.focalY, variant.focalY, 0, 100);
      const zoom = finite(data.zoom, 1, 1, 1.6);
      const scrim = finite(data.scrim, 0.18, 0, 0.85);
      const tint = finite(data.tint, 0, 0, 0.35);
      const copyWidth = finite(data.copyWidth, 62, 35, 90);
      const e = ctx.escape;
      const src = e(ctx.asset('assets/Terrain/' + variant.file + '.webp'));
      const fallback = e(ctx.asset('assets/Terrain/' + variant.file + '.png'));
      const title = String(data.title || '');
      const body = String(data.body || '');
      const eyebrow = String(data.eyebrow || '');
      const imageAlt = String(data.imageAlt || '');
      ctx.root.innerHTML = '<section class="terrain-scene" data-position="' + position + '" style="--terrain-focal-x:' + focalX + '%;--terrain-focal-y:' + focalY + '%;--terrain-zoom:' + zoom + ';--terrain-scrim:' + scrim + ';--terrain-tint:' + tint + ';--terrain-copy-width:' + copyWidth + '%" aria-label="' + e(title.replace(/\n/g, ' ') || 'Пейзажная сцена') + '">' +
        '<picture class="terrain-picture"><source srcset="' + src + '" type="image/webp"><img class="terrain-image" src="' + fallback + '" alt="' + e(imageAlt) + '" width="1920" height="1080"' + (imageAlt ? '' : ' aria-hidden="true"') + '></picture>' +
        '<div class="terrain-scrim" aria-hidden="true"></div><div class="terrain-tint" aria-hidden="true"></div>' +
        ((title || body || eyebrow) ? '<div class="terrain-copy">' +
          (eyebrow ? '<p class="terrain-eyebrow">' + e(eyebrow) + '</p>' : '') +
          (title ? '<h2 class="terrain-title">' + e(title) + '</h2>' : '') +
          (body ? '<p class="terrain-body">' + e(body) + '</p>' : '') + '</div>' : '') + '</section>';
    }
  });
})();
