(function () {
  'use strict';
  let serial = 0;
  function number(value, fallback, min, max) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? Math.max(min, Math.min(max, parsed)) : fallback;
  }
  DeckCanon.register('glass', {
    defaults: {
      background: 'scene',
      glassBlur: 16,
      glassOpacity: 0.36,
      reduceTransparency: false,
      opaqueFallback: false,
      calendar: {
        weekday: 'Пн', day: '19', relative: 'Через 15 мин', progress: 75,
        progressLabel: 'Выполнение плана',
        events: [
          {title: 'Обсуждение продукта', time: '12:00 — 13:00'},
          {title: 'Работа над концепцией', time: '14:00 — 15:30'},
          {title: 'Итоги дня', time: '18:00'}
        ]
      },
      segmented: {options: ['Гибко', 'Даты', 'Месяцы'], selected: 1, label: 'Период'},
      toggle: {checked: true, label: 'Уведомления'},
      composer: {placeholder: 'Чем помочь?', value: '', submitLabel: 'Подготовить текст', clearOnSubmit: false},
      button: {label: 'Начать', disabled: false}
    },
    variants: ['collection', 'calendar', 'composer', 'segmented', 'toggle', 'button'],
    render(ctx) {
      const e = ctx.escape;
      const data = ctx.data;
      const id = 'glass-' + (++serial);
      const variant = ctx.variant;
      const background = ['scene', 'transparent', 'terrain'].includes(data.background) ? data.background : 'scene';
      const style = '--glass-blur:' + number(data.glassBlur, 16, 0, 48) + 'px;--glass-opacity:' + number(data.glassOpacity, 0.36, 0.08, 1) + ';';
      const opaque = Boolean(data.reduceTransparency || data.opaqueFallback);
      function calendar() {
        const c = data.calendar || {};
        const progress = number(c.progress, 75, 0, 100);
        const events = Array.isArray(c.events) ? c.events.slice(0, 3) : [];
        return '<section class="glass-calendar glass-material" aria-label="Расписание на ' + e(c.day || '') + ', ' + e(c.weekday || '') + '">' +
          '<div class="glass-date"><span class="glass-weekday">' + e(c.weekday || '') + '</span><strong class="glass-day-number">' + e(c.day || '') + '</strong><span class="glass-relative">' + e(c.relative || '') + '</span>' +
          '<div class="glass-ring" role="progressbar" aria-label="' + e(c.progressLabel || 'Выполнение') + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + progress + '" style="--glass-progress:' + (progress * 3.6) + 'deg"><span>' + e(progress) + '<span class="glass-percent">%</span></span></div></div>' +
          '<ol class="glass-agenda">' + events.map(item => '<li><strong>' + e(item.title || '') + '</strong><span>' + e(item.time || '') + '</span></li>').join('') + '</ol></section>';
      }
      function segmented() {
        const c = data.segmented || {};
        const options = Array.isArray(c.options) && c.options.length ? c.options.slice(0, 5) : ['Гибко', 'Даты', 'Месяцы'];
        const selected = Math.round(number(c.selected, 1, 0, options.length - 1));
        return '<fieldset class="glass-segmented glass-material glass-pill"><legend class="glass-sr">' + e(c.label || 'Выбор варианта') + '</legend>' +
          options.map((option, index) => '<label><input type="radio" name="' + id + '-segment" value="' + index + '"' + (index === selected ? ' checked' : '') + '><span>' + e(option) + '</span></label>').join('') + '</fieldset>';
      }
      function toggle() {
        const c = data.toggle || {};
        return '<label class="glass-switch glass-material glass-pill"><input type="checkbox" role="switch" aria-label="' + e(c.label || 'Переключатель') + '"' + (c.checked ? ' checked' : '') + '><span class="glass-switch-track" aria-hidden="true"><span class="glass-switch-thumb"></span></span></label>';
      }
      function button() {
        const c = data.button || {};
        return '<button class="glass-action glass-material glass-pill" type="button"' + (c.disabled ? ' disabled' : '') + '><span>' + e(c.label || 'Начать') + '</span><span class="glass-arrow" aria-hidden="true">→</span></button>';
      }
      function composer() {
        const c = data.composer || {};
        return '<div class="glass-compose-wrap"><form class="glass-composer glass-material glass-pill"><span class="glass-add" aria-hidden="true">+</span><label class="glass-sr" for="' + id + '-message">Текст сообщения</label><input id="' + id + '-message" name="message" type="text" maxlength="2000" placeholder="' + e(c.placeholder || '') + '" value="' + e(c.value || '') + '" autocomplete="off"><button type="submit" aria-label="' + e(c.submitLabel || 'Подготовить текст') + '"><span aria-hidden="true">↑</span></button></form><button class="glass-clear glass-material" type="button" aria-label="Очистить текст"><span aria-hidden="true">×</span></button></div>';
      }
      const renderers = {calendar, segmented, toggle, button, composer};
      const content = variant === 'collection'
        ? '<div class="glass-collection">' + calendar() + '<div class="glass-row glass-row-middle">' + toggle() + composer() + '</div><div class="glass-row glass-row-bottom">' + segmented() + button() + '</div></div>'
        : '<div class="glass-single">' + renderers[variant]() + '</div>';
      ctx.root.innerHTML = '<div class="glass-stage" data-background="' + background + '" data-opaque="' + opaque + '" style="' + style + '">' +
        (background === 'terrain' ? '<img class="glass-backdrop" src="' + e(ctx.asset('assets/Terrain/g01-soft-dunes-forest.webp')) + '" alt="" aria-hidden="true">' : '') +
        content + '<span class="glass-live glass-sr" role="status" aria-live="polite"></span></div>';
      ctx.root.insertAdjacentHTML('beforeend', '<p class="glass-feedback" hidden aria-hidden="true"></p>');
      const state = {toggle: Boolean((data.toggle || {}).checked), selected: Number((data.segmented || {}).selected)};
      const live = ctx.root.querySelector('.glass-live');
      const feedback = ctx.root.querySelector('.glass-feedback');
      function announce(message, visible) { live.textContent = message; if (visible) {feedback.hidden = false;feedback.textContent = message;} }
      const cleanups = [];
      function on(node, event, handler) {if (!node) return;node.addEventListener(event, handler);cleanups.push(() => node.removeEventListener(event, handler));}
      on(ctx.root.querySelector('.glass-switch input'), 'change', event => {
        state.toggle = event.currentTarget.checked;
        ctx.setData({toggle: {checked: state.toggle}});
        announce(String((data.toggle || {}).label || 'Переключатель') + ': ' + (state.toggle ? 'включено' : 'выключено'));
        ctx.emit('change', {control: 'toggle', value: state.toggle});
      });
      ctx.root.querySelectorAll('.glass-segmented input').forEach(input => on(input, 'change', () => {
        state.selected = Number(input.value);
        ctx.setData({segmented: {selected: state.selected}});
        ctx.emit('change', {control: 'segmented', value: state.selected, label: input.parentElement.textContent.trim()});
      }));
      const form = ctx.root.querySelector('.glass-composer');
      on(form && form.querySelector('input'), 'input', event => {
        const value = event.currentTarget.value;
        ctx.setData({composer: {value}});
        ctx.emit('change', {control: 'composer', value});
      });
      on(form, 'submit', event => {
        event.preventDefault();
        const input = form.querySelector('input');
        const text = input.value.trim();
        if (!text) {input.focus();announce('Введите текст.', true);return;}
        if ((data.composer || {}).clearOnSubmit) input.value = '';
        ctx.setData({composer: {value: input.value}});
        announce('Текст подготовлен. Дальнейшее действие определяет приложение.', true);
        ctx.emit('submit', {text});
      });
      on(ctx.root.querySelector('.glass-clear'), 'click', () => {
        const input = form.querySelector('input');
        input.value = '';input.focus();announce('Текст очищен.', true);
        ctx.setData({composer: {value: ''}});
        ctx.emit('change', {control: 'composer', value: ''});
      });
      on(ctx.root.querySelector('.glass-action'), 'click', () => {
        const label = String((data.button || {}).label || 'Начать');
        announce('Действие «' + label + '» запрошено.', true);
        ctx.emit('action', {control: 'button', label});
      });
      return () => cleanups.forEach(cleanup => cleanup());
    }
  });
})();
