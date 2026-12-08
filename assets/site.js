function setupMenu() {
  const button = document.querySelector('.menu-toggle');
  const nav = document.querySelector('#site-nav');
  const smallScreen = matchMedia('(max-width: 700px)');

  function setOpen(open) {
    nav.hidden = smallScreen.matches && !open;
    button.setAttribute('aria-expanded', String(smallScreen.matches && open));
  }

  function adapt() {
    button.hidden = !smallScreen.matches;
    setOpen(false);
  }

  button.addEventListener('click', () => setOpen(nav.hidden));
  document.querySelector('.site-header').addEventListener('keydown', event => {
    if (event.key === 'Escape' && smallScreen.matches && !nav.hidden) {
      setOpen(false);
      button.focus();
    }
  });
  smallScreen.addEventListener('change', adapt);
  adapt();
}

function setupHero() {
  const hero = document.querySelector('.hero');
  if (!hero) return;

  const canvas = hero.querySelector('canvas');
  const context = canvas.getContext('2d');
  const button = hero.querySelector('.motion-toggle');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let playing = !reducedMotion.matches;
  let inView = true;
  let frame = 0;
  let elapsed = 0;
  let previous = null;
  let width = 0;
  let height = 0;

  function resize() {
    const pixelRatio = Math.min(devicePixelRatio, 2);
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    draw();
  }

  function draw() {
    if (!context || !width || !height) return;
    context.clearRect(0, 0, width, height);
    const narrow = width < 700;
    const centerX = width * (narrow ? .65 : .61);
    const centerY = height * .55;
    const scale = Math.min(width * (narrow ? .96 : .53), height * .94);
    const phase = elapsed / 4400;
    const scanX = width * (.5 - .46 * Math.cos(elapsed / 2400 + 1));
    const scanWidth = width * .18;
    const scan = context.createLinearGradient(scanX - scanWidth, 0, scanX + scanWidth, 0);
    scan.addColorStop(0, 'rgba(105, 155, 177, .29)');
    scan.addColorStop(.35, 'rgba(131, 194, 214, .5)');
    scan.addColorStop(.5, 'rgba(190, 242, 255, .96)');
    scan.addColorStop(.68, 'rgba(126, 193, 225, .42)');
    scan.addColorStop(1, 'rgba(105, 155, 177, .29)');

    for (let ring = 0; ring < 24; ring += 1) {
      const radius = scale * (.12 + ring * .035);
      const indexLine = ring % 5 === 0;
      context.beginPath();
      for (let step = 0; step <= 96; step += 1) {
        const angle = step / 96 * Math.PI * 2;
        const roughness = 1 + .14 * Math.cos(3 * angle + ring * .13)
          + .07 * Math.sin(5 * angle - phase)
          + .04 * Math.cos(8 * angle + phase + ring * .14);
        const lateral = Math.cos(angle) * radius * roughness;
        const vertical = Math.sin(angle) * radius * roughness * .58;
        const x = centerX + lateral * .94 + vertical * .34 - ring * width * .0018;
        const y = centerY - lateral * .34 + vertical * .94 + ring * height * .002;
        if (step === 0) context.moveTo(x, y);
        else context.lineTo(x, y);
      }
      context.closePath();
      context.lineWidth = indexLine ? 1.2 : .7;
      context.globalAlpha = indexLine ? 1 : .78;
      context.strokeStyle = scan;
      context.stroke();
    }
    context.globalAlpha = 1;
  }

  function tick(now) {
    if (previous !== null) elapsed += now - previous;
    previous = now;
    draw();
    frame = requestAnimationFrame(tick);
  }

  function update() {
    const active = playing && inView && !document.hidden;
    if (playing) hero.classList.add('is-playing');
    hero.classList.toggle('is-paused', !active);
    button.querySelector('.motion-text').textContent = playing ? 'Pause motion' : 'Play motion';
    button.querySelector('.motion-icon').textContent = playing ? 'Ⅱ' : '▷';
    if (active && context && !frame) frame = requestAnimationFrame(tick);
    if (!active && frame) {
      cancelAnimationFrame(frame);
      frame = 0;
      previous = null;
    }
  }

  button.hidden = false;
  button.addEventListener('click', () => {
    playing = !playing;
    update();
  });
  reducedMotion.addEventListener('change', () => {
    playing = !reducedMotion.matches;
    update();
  });
  document.addEventListener('visibilitychange', update);
  new ResizeObserver(resize).observe(canvas);
  new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    update();
  }).observe(canvas);
  resize();
  update();
}

setupMenu();
setupHero();
