/* Core Agency — static frontend. No API, tracking, storage, or form submission. */
(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Mobile navigation.
  const nav = $('.nav');
  const menu = $('#mobile-menu');
  const burger = $('.nav-burger');
  const closeMenu = () => {
    burger.classList.remove('active');
    burger.setAttribute('aria-expanded', 'false');
    menu.classList.remove('open');
    menu.inert = true;
    document.body.classList.remove('menu-open');
  };
  burger.addEventListener('click', () => {
    if (menu.classList.contains('open')) return closeMenu();
    burger.classList.add('active');
    burger.setAttribute('aria-expanded', 'true');
    menu.classList.add('open');
    menu.inert = false;
    document.body.classList.add('menu-open');
    $('a', menu)?.focus();
  });
  $$('a', menu).forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.classList.contains('open')) {
      closeMenu();
      burger.focus();
    }
  });
  window.addEventListener('resize', () => {
    if (menu.classList.contains('open') && getComputedStyle(burger).display === 'none') closeMenu();
  });
  const updateNav = () => nav.classList.toggle('scrolled', window.scrollY > 24);
  window.addEventListener('scroll', updateNav, { passive: true });
  updateNav();

  // Reveal sections only when the browser supports IntersectionObserver.
  if ('IntersectionObserver' in window && !reducedMotion) {
    document.documentElement.classList.add('js');
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.05 });
    $$('.reveal').forEach(element => observer.observe(element));
  }

  // Draw the lightweight starfield, no WebGL library needed.
  const canvas = $('.starfield');
  function drawStars() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(innerWidth * dpr);
    canvas.height = Math.round(innerHeight * dpr);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    let seed = 42;
    const random = () => ((seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < Math.min(280, Math.round(innerWidth * innerHeight / 5000)); i++) {
      const x = random() * innerWidth, y = random() * innerHeight;
      ctx.fillStyle = `rgba(255, ${Math.round(150 + random() * 100)}, 120, ${0.13 + random() * 0.42})`;
      ctx.beginPath(); ctx.arc(x, y, 0.3 + random() * 1.2, 0, Math.PI * 2); ctx.fill();
    }
  }
  drawStars();
  window.addEventListener('resize', drawStars, { passive: true });

  // Radio-like controls: only one option in each group.
  $$('.entity-radio').forEach(group => {
    const buttons = $$('[role=radio]', group);
    function pick(button) {
      buttons.forEach(option => {
        const selected = option === button;
        option.classList.toggle('is-active', selected);
        option.setAttribute('aria-checked', String(selected));
        option.tabIndex = selected ? 0 : -1;
      });
    }
    buttons.forEach((button, index) => {
      button.tabIndex = index === 0 ? 0 : -1;
      button.addEventListener('click', () => pick(button));
      button.addEventListener('keydown', event => {
        const direction = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
        if (!direction) return;
        event.preventDefault();
        const next = buttons[(index + direction + buttons.length) % buttons.length];
        pick(next); next.focus();
      });
    });
  });
  // This is a div with form semantics, not an actual submit-capable HTML form.
  $('.contact-submit').addEventListener('click', () => {
    const status = $('#form-status');
    status.textContent = 'Демо: кнопка работает. Данные не отправлены и не сохранены.';
    status.classList.add('confirmed');
  });

  // Local, no-stakes mini-game. No real prizes or promo codes.
  const spin = $('.slot-btn');
  const reels = $('.slot-reels');
  const cells = $$('.slot-cell', reels);
  const triesLabel = $('.slot-tries');
  let tries = 3;
  const symbols = ['logo', '✦', '★', '◆'];
  const logoPath = 'assets/images/logo.svg';
  function showSymbol(cell, symbol) {
    cell.replaceChildren();
    const item = document.createElement(symbol === 'logo' ? 'img' : 'span');
    if (symbol === 'logo') {
      item.className = 'slot-logo'; item.src = logoPath; item.alt = 'Core Agency';
    } else {
      item.className = 'slot-sym'; item.textContent = symbol;
    }
    cell.append(item);
  }
  spin.addEventListener('click', () => {
    if (!tries) {
      tries = 3;
      cells.forEach(cell => showSymbol(cell, 'logo'));
      reels.classList.remove('win');
      triesLabel.textContent = 'Осталось попыток: 3';
      spin.textContent = 'Крутить';
      return;
    }
    spin.disabled = true; reels.classList.remove('win'); reels.classList.add('spinning');
    setTimeout(() => {
      const result = cells.map(cell => {
        const value = symbols[Math.floor(Math.random() * symbols.length)];
        showSymbol(cell, value); return value;
      });
      const won = result.every(value => value === 'logo');
      tries -= 1;
      reels.classList.remove('spinning');
      reels.classList.toggle('win', won);
      triesLabel.textContent = won ? 'Три логотипа! Демо завершено.' : `Осталось попыток: ${tries}`;
      if (won) tries = 0;
      spin.textContent = tries ? 'Крутить' : 'Начать заново';
      spin.disabled = false;
    }, reducedMotion ? 0 : 650);
  });

  // Audio is local and only starts on user interaction.
  const audio = $('audio');
  const music = $('.music-toggle');
  const updateMusic = () => {
    const playing = !audio.paused;
    music.classList.toggle('is-playing', playing);
    music.setAttribute('aria-pressed', String(playing));
    music.setAttribute('aria-label', playing ? 'Выключить музыку' : 'Включить музыку');
    music.title = playing ? 'Выключить музыку' : 'Включить музыку';
  };
  music.addEventListener('click', async () => {
    if (!audio.paused) audio.pause();
    else {
      try { await audio.play(); }
      catch { music.title = 'Не удалось воспроизвести музыку'; }
    }
    updateMusic();
  });
  audio.addEventListener('play', updateMusic);
  audio.addEventListener('pause', updateMusic);
})();
