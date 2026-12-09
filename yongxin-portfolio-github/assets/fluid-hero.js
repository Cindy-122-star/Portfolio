(() => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduceMotion.matches) return;

  const initialise = () => document.querySelectorAll('.hero:not([data-fluid-ready])').forEach((hero) => {
    const canvas = hero.querySelector('.fluid-hero');
    if (!canvas) return;
    hero.dataset.fluidReady = 'true';
    const context = canvas.getContext('2d');
    const waves = [];
    let width = 0;
    let height = 0;
    let pixelRatio = 1;
    let lastPoint = null;
    let lastRipple = 0;

    const resize = () => {
      const bounds = hero.getBoundingClientRect();
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(1, bounds.width);
      height = Math.max(1, bounds.height);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const addWave = (event, strength = 1) => {
      const bounds = hero.getBoundingClientRect();
      const x = event.clientX - bounds.left;
      const y = event.clientY - bounds.top;
      if (x < 0 || y < 0 || x > width || y > height) return;
      waves.push({ x, y, started: performance.now(), strength });
      if (waves.length > 7) waves.shift();
    };

    const onPointerMove = (event) => {
      if (event.pointerType === 'touch') return;
      const now = performance.now();
      const next = { x: event.clientX, y: event.clientY };
      const distance = lastPoint ? Math.hypot(next.x - lastPoint.x, next.y - lastPoint.y) : Infinity;
      if (distance > 34 && now - lastRipple > 70) {
        addWave(event, Math.min(1.25, .72 + distance / 150));
        lastRipple = now;
        lastPoint = next;
      }
    };

    const onPointerDown = (event) => {
      addWave(event, 1.35);
      setTimeout(() => addWave(event, .72), 110);
    };

    const draw = (time) => {
      if (!canvas.isConnected) return;
      context.clearRect(0, 0, width, height);
      for (let i = waves.length - 1; i >= 0; i -= 1) {
        const wave = waves[i];
        const elapsed = time - wave.started;
        const progress = elapsed / 1350;
        if (progress >= 1) {
          waves.splice(i, 1);
          continue;
        }
        const radius = (42 + Math.min(width, height) * .42 * progress) * wave.strength;
        const alpha = (1 - progress) * .30;
        const gradient = context.createRadialGradient(wave.x, wave.y, Math.max(0, radius - 34), wave.x, wave.y, radius + 40);
        gradient.addColorStop(0, 'rgba(0,113,227,0)');
        gradient.addColorStop(.38, `rgba(0,113,227,${alpha})`);
        gradient.addColorStop(.56, 'rgba(0,113,227,0)');
        gradient.addColorStop(.72, `rgba(87,190,205,${alpha * .7})`);
        gradient.addColorStop(1, 'rgba(87,190,205,0)');
        context.fillStyle = gradient;
        context.beginPath();
        context.arc(wave.x, wave.y, radius + 42, 0, Math.PI * 2);
        context.fill();

        const bloom = context.createRadialGradient(wave.x, wave.y, 0, wave.x, wave.y, 110 * wave.strength);
        bloom.addColorStop(0, `rgba(122,205,219,${alpha * .55})`);
        bloom.addColorStop(1, 'rgba(122,205,219,0)');
        context.fillStyle = bloom;
        context.fillRect(wave.x - 120, wave.y - 120, 240, 240);
      }
      requestAnimationFrame(draw);
    };

    resize();
    new ResizeObserver(resize).observe(hero);
    hero.addEventListener('pointermove', onPointerMove, { passive: true });
    hero.addEventListener('pointerdown', onPointerDown, { passive: true });
    requestAnimationFrame(draw);
  });

  initialise();
  window.addEventListener('fluidhero:refresh', initialise);
})();
