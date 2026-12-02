// Reveal sections only when the browser can observe them. Content remains readable without scripts.
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('in-view');
      observer.unobserve(entry.target);
    }
  }, {threshold: 0.12});

  document.querySelectorAll('.reveal').forEach(section => observer.observe(section));
}

// Cursor depth is enabled only for a fine hover pointer with full motion allowed.
(function setupPortraitDepth() {
  const hero = document.querySelector('.executive-hero');
  const portrait = document.querySelector('.portrait-depth');
  if (!hero || !portrait) return;

  const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let enabled = false;
  let targetX = 0;
  let targetY = 0;
  let currentX = 0;
  let currentY = 0;
  let frame = 0;

  function renderDepth() {
    hero.style.setProperty('--backdrop-x', (-currentX * 2).toFixed(3) + 'px');
    hero.style.setProperty('--backdrop-y', (-currentY).toFixed(3) + 'px');
    portrait.style.setProperty('--portrait-x', (currentX * 6).toFixed(3) + 'px');
    portrait.style.setProperty('--portrait-y', (currentY * 4).toFixed(3) + 'px');
    portrait.style.setProperty('--portrait-rx', (-currentY * 1.1).toFixed(3) + 'deg');
    portrait.style.setProperty('--portrait-ry', (currentX * 1.4).toFixed(3) + 'deg');
    portrait.style.setProperty('--blue-x', (-currentX * 10).toFixed(3) + 'px');
    portrait.style.setProperty('--blue-y', (-currentY * 6).toFixed(3) + 'px');
    portrait.style.setProperty('--gold-x', (currentX * 4).toFixed(3) + 'px');
    portrait.style.setProperty('--gold-y', (currentY * 2).toFixed(3) + 'px');
  }

  function animateDepth() {
    currentX += (targetX - currentX) * 0.12;
    currentY += (targetY - currentY) * 0.12;
    const settled = Math.abs(targetX - currentX) + Math.abs(targetY - currentY) < 0.001;
    if (settled) {
      currentX = targetX;
      currentY = targetY;
    }
    renderDepth();
    frame = settled ? 0 : window.requestAnimationFrame(animateDepth);
    if (settled && targetX === 0 && targetY === 0) portrait.classList.remove('is-depth-active');
  }

  function scheduleDepth() {
    portrait.classList.add('is-depth-active');
    if (!frame) frame = window.requestAnimationFrame(animateDepth);
  }

  function moveDepth(event) {
    if (event.pointerType !== 'mouse') return;
    const bounds = hero.getBoundingClientRect();
    targetX = Math.max(-1, Math.min(1, (event.clientX - bounds.left) / bounds.width * 2 - 1));
    targetY = Math.max(-1, Math.min(1, (event.clientY - bounds.top) / bounds.height * 2 - 1));
    scheduleDepth();
  }

  function resetDepth() {
    targetX = 0;
    targetY = 0;
    scheduleDepth();
  }

  function stopDepth() {
    window.cancelAnimationFrame(frame);
    frame = 0;
    currentX = currentY = targetX = targetY = 0;
    renderDepth();
    portrait.classList.remove('is-depth-active');
  }

  function configureDepth() {
    const allow = pointer.matches && !motion.matches;
    if (allow === enabled) return;
    enabled = allow;
    if (enabled) {
      hero.addEventListener('pointermove', moveDepth, {passive: true});
      hero.addEventListener('pointerleave', resetDepth);
    } else {
      hero.removeEventListener('pointermove', moveDepth);
      hero.removeEventListener('pointerleave', resetDepth);
      stopDepth();
    }
  }

  pointer.addEventListener('change', configureDepth);
  motion.addEventListener('change', configureDepth);
  window.addEventListener('blur', stopDepth);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stopDepth();
  });
  configureDepth();
}());
