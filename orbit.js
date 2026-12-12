// Matrevi's three strokes sit inside a tilted disk. Split the disk at its
// nodes so its rear arcs pass behind the mark and the near arcs cross it.
(() => {
  const canvas = document.querySelector('#flow-art');
  const toggle = document.querySelector('.motion-toggle');
  const cover = canvas.closest('.cover');
  const ctx = canvas.getContext('2d');
  if (!ctx || !window.Path2D || !window.ResizeObserver || !window.IntersectionObserver) return;

  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const mobile = matchMedia('(max-width: 740px)');
  const pi = Math.PI;
  const tau = pi * 2;
  let seed = 91;
  function random() {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  // Coordinates follow the official icon's 768-unit drawing, centered at (384,384).
  const strokes = [
    new Path2D('M174 530Q145 530 157 503L270 294Q276 281 290 281H335Q365 281 354 311L241 517Q235 530 220 530Z'),
    new Path2D('M329 487Q302 487 312 458L426 250Q432 238 446 238H492Q520 238 510 267L396 474Q390 487 376 487Z'),
    new Path2D('M472 403L498 359Q515 335 532 359L611 503Q623 530 594 530H548Q534 530 528 517L474 421Q469 412 472 403Z')
  ];
  const warm = ['#ffb151', '#ff660a', '#ff4c00', '#f63400', '#fa3700', '#ff5a00', '#ffad47'];
  const silver = ['#fcfaf7', '#c3c1bf', '#595960', '#24252a', '#17171b', '#33333b', '#928d89', '#eee6dc'];
  function gradient(c, x, y, u, v, colors) {
    const fill = c.createLinearGradient(x, y, u, v);
    colors.forEach((color, i) => fill.addColorStop(i / (colors.length - 1), color));
    return fill;
  }

  // Bake the beveled edges once per size. Light reflections are animated separately.
  const mark = document.createElement('canvas');
  function buildMark(density) {
    mark.width = mark.height = Math.ceil(540 * density);
    const c = mark.getContext('2d');
    seed = 82;
    c.scale(mark.width / 540, mark.height / 540);
    c.translate(-114, -114);
    c.lineJoin = 'round';
    for (const i of [2, 0, 1]) {
      const hot = i === 1;
      const path = strokes[i];
      const x = [255, 410, 543][i], y = [405, 362, 440][i];
      const rim = hot ? ['#a92602','#ffdf9e','#ff3800','#ff860b','#ff4600','#fff1be','#f03a00'] :
        ['#24252d','#f8f9ff','#303038','#181a20','#ff8a44','#38373b','#aaaab2','#292b32'];
      const metal = gradient(c, x - 70, y - 115, x + 70, y + 115, rim);
      c.lineWidth = 1.4;
      for (let j = 18; j >= 0; j--) {
        c.save();
        c.translate(j * .61, j);
        c.fillStyle = hot ? '#f33300' : '#1b1b21';
        c.fill(path);
        c.strokeStyle = metal;
        c.globalAlpha = j % 3 === 0 ? 1 : .5;
        c.stroke(path);
        c.restore();
      }
      c.save();
      c.clip(path);
      c.fillStyle = gradient(c, x - 90, y - 120, x + 80, y + 132, hot ? warm : silver);
      c.fill(path);
      const dir = i === 2 ? -1 : 1;
      c.fillStyle = gradient(c, x - 45, y - dir * 25, x + 45, y + dir * 25,
        hot ? ['#ffdb7b','#ff620080','#ff510000','#ff360055','#ffcc70'] :
          ['#fffffff0','#3136402a','#29283020','#fff0','#ff8541aa']);
      c.fill(path);
      // Fine brushed finish, parallel to the long edge.
      for (let j = 0; j < 180; j++) {
        c.strokeStyle = random() > .5 ? '#ffffff08' : '#15151905';
        c.lineWidth = random() * .9;
        c.beginPath();
        const xx = x + (random() - .5) * 125;
        c.moveTo(xx - dir * 110, y + 200);
        c.lineTo(xx + dir * 110, y - 200);
        c.stroke();
      }
      c.strokeStyle = metal;
      c.lineWidth = 7;
      c.stroke(path);
      c.strokeStyle = '#ffffffb0';
      c.lineWidth = 2;
      c.stroke(path);
      c.restore();
    }
  }

  const tracks = Array.from({ length: 104 }, (_, i) => {
    const spread = (i - 52) / 52;
    const radius = 345 + 125 * spread + 370 * Math.max(0, spread) ** 4;
    return {
      radius, speed: .37 * (345 / radius) ** 1.5, phase: random() * tau,
      thickness: random() * .85 + .25, alpha: (.11 + random() * .5) * Math.exp(-5 * spread ** 2),
      eccentricity: random() * .018, tilt: random() * .03, spread,
      white: i % 11 === 0
    };
  });
  const specks = Array.from({ length: 1700 }, () => ({
    radius: 265 + random() ** 2 * 600, phase: random() * tau,
    drift: random() - .5, size: random() ** 4 * 1.4 + .3, intensity: random()
  }));
  const dust = Array.from({ length: 460 }, () => ({
    x: random(), y: random(), size: random() ** 5 * 1.1 + .35, phase: random() * tau
  }));

  let width, height, scale, centerX, centerY, ratio;
  let elapsed = 0, previous = 0, frame = 0, visible = false, paused = motion.matches;
  let aimX = 0, aimY = 0, shiftX = 0, shiftY = 0;
  function halo(x, y, rx, ry, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(rx, ry);
    const light = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    light.addColorStop(0, color);
    light.addColorStop(1, 'rgba(255,60,0,0)');
    ctx.fillStyle = light;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  function disk(time, near) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.rotate(-.42 + .07 * Math.sin(time * .43) + shiftX * .06);
    const slope = .33 + .047 * Math.sin(.58 * time) + shiftY * .06;
    const start = near ? 0 : pi;
    const end = start + pi;
    const step = mobile.matches ? 2 : 1;
    for (let i = 0; i < tracks.length; i += step) {
      const tr = tracks[i];
      const r = tr.radius;
      const angle = tr.phase - time * tr.speed;
      const wave = Math.sin(r * .021 + time * .83);
      const lean = .09 * Math.sin(tr.spread * 3.2 + time * .54) + tr.tilt;
      const b = r * (slope + tr.eccentricity) + wave * 12;
      ctx.strokeStyle = tr.white ? '#ffdfc6' : '#ff500a';
      ctx.lineWidth = tr.thickness;
      ctx.globalAlpha = tr.alpha * .53 + .018;
      ctx.beginPath();
      ctx.ellipse(0, 0, r, b, lean, start, end);
      ctx.stroke();
      // Luminous trails with a bright leading edge and a tapered afterglow.
      const phase = ((angle % tau) + tau) % tau;
      for (let k = 0; k < 5; k++) {
        let from = (phase + k * .21) % tau;
        // A trail crossing the right node continues at zero on the near side.
        if (near && from > tau - .211) from -= tau;
        const to = Math.min(from + .211, end);
        if (to <= start || from >= end) continue;
        ctx.lineWidth = tr.thickness * (1.85 - k * .21);
        ctx.globalAlpha = tr.alpha * (1 - k / 5);
        ctx.beginPath();
        ctx.ellipse(0, 0, r, b, lean, Math.max(start, from), to);
        ctx.stroke();
      }
      if (phase < start || phase > end || i % 4) continue;
      const u = r * Math.cos(phase), v = b * Math.sin(phase);
      const x = u * Math.cos(lean) - v * Math.sin(lean);
      const y = u * Math.sin(lean) + v * Math.cos(lean);
      ctx.globalAlpha = Math.min(.95, tr.alpha * 3);
      halo(x, y, 13, 13, '#ff5400bb');
      ctx.fillStyle = '#fff3dc';
      ctx.beginPath();
      ctx.arc(x, y, 1.6, 0, tau);
      ctx.fill();
    }
    ctx.fillStyle = '#ff9764';
    for (let i = 0; i < specks.length; i += step) {
      const p = specks[i];
      const a = p.phase - time * .29 * (345 / p.radius) ** 1.5;
      const z = Math.sin(a);
      if ((z > 0) !== near) continue;
      const x = Math.cos(a) * p.radius;
      const y = z * slope * p.radius + p.drift * (p.radius - 118) * .64;
      ctx.globalAlpha = p.intensity * (.65 + .3 * Math.sin(p.phase * 26 + time * 1.9));
      ctx.fillRect(x, y, p.size, p.size);
    }
    ctx.restore();
  }
  // A current of filaments from the left edge feeds the near orbit.
  function current(time) {
    const wave = Math.sin(time * .74);
    const bend = Math.sin(time * .52 + 1.7);
    const tail = height * .85;
    const focus = centerY + 120 * scale;
    const color = gradient(ctx, 0, 0, centerX, 0,
      ['#fb4b1450', '#ff622537', '#ff723966', '#fe4b0078', '#ff570936', '#ff5d0000']);
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = color;
    for (let i = 0; i < 52; i++) {
      const f = i / 51;
      const v = f - .5;
      const arc = Math.sin(f * 4 + time * .63);
      const start = tail + (v * .19 + .04 * wave + .05 * arc) * height;
      ctx.beginPath();
      ctx.moveTo(-4, start);
      ctx.bezierCurveTo(
        centerX * .32, tail - height * (.21 * v + .044 * wave),
        centerX * .55, tail + height * (.21 * v + .085 * bend + .065 * arc),
        centerX, focus + scale * (v * 90 + wave * 33));
      ctx.globalAlpha = .12 + .13 * (1 + Math.cos(12 * f - time * 1.6));
      ctx.lineWidth = i % 10 ? .75 : 1.4;
      ctx.stroke();
    }
    ctx.restore();
  }

  function draw(time) {
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.fillStyle = '#0c0c0e';
    ctx.fillRect(0, 0, width, height);
    ctx.save();
    ctx.fillStyle = '#ffbe8e';
    for (const p of dust) {
      ctx.globalAlpha = .24 + .19 * Math.sin(p.phase + time);
      ctx.fillRect(p.x * width, p.y * height + 6 * Math.sin(p.phase + time * .25), p.size, p.size);
    }
    ctx.restore();
    ctx.save();
    ctx.translate(centerX + shiftX * 10, centerY + shiftY * 7);
    ctx.scale(scale, scale);
    halo(0, 0, 520, 445, '#94250065');
    ctx.save();
    ctx.rotate(-.42);
    halo(-270, 4, 320, 138, '#e4340030');
    halo(250, -30, 350, 170, '#ff450042');
    ctx.restore();
    disk(time, false);
    ctx.save();
    ctx.translate(shiftX * 9 - 5, shiftY * 12 + Math.sin(time * .82) * 6 - 26);
    ctx.rotate(-.04 + .015 * Math.sin(time * .45) - .05 * shiftX);
    halo(25, 0, 175, 220, '#ff4a0070');
    ctx.drawImage(mark, -270, -270, 540, 540);
    ctx.translate(-384, -384);
    for (const [i, path] of strokes.entries()) {
      ctx.save();
      ctx.clip(path);
      const y = 400 + 170 * Math.sin(time * .78 + i * .44) + shiftY * 78;
      ctx.fillStyle = gradient(ctx, 380, y - 60, 400, y + 68, ['#fff0','#ffffff39','#fff0']);
      ctx.fill(path);
      ctx.restore();
    }
    ctx.restore();
    disk(time, true);
    ctx.restore();

    // Maintain a quiet reading area at every phase of the animation.
    ctx.fillStyle = mobile.matches
      ? gradient(ctx, 0, centerY - scale * 350, 0, centerY - scale * 151, ['#0c0c0edb','#0c0c0e99','#0c0c0e00'])
      : gradient(ctx, width * .17, 0, centerX - scale * 212, 0, ['#0c0c0ece','#0c0c0ec5','#0c0c0e7e','#0c0c0e00']);
    ctx.fillRect(0, 0, width, height);
    if (!mobile.matches) current(time);
  }

  function resize() {
    if (width === canvas.clientWidth && height === canvas.clientHeight) return;
    width = canvas.clientWidth;
    height = canvas.clientHeight;
    if (!width || !height) return;
    // Bound the backing store on Retina and large external displays.
    ratio = Math.min(devicePixelRatio, 2, Math.sqrt(3900000 / (width * height)));
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    const wrap = cover.querySelector('.cover-in');
    const bottom = cover.querySelector('.actions').getBoundingClientRect().bottom
      - cover.getBoundingClientRect().top;
    centerX = mobile.matches ? width * .5 : width * .5 + wrap.clientWidth * .253;
    centerY = mobile.matches ? (bottom + height - 34) / 2 : height * .49;
    scale = mobile.matches ? Math.min(width * .66, (height - bottom) * .83) / 460
      : Math.min(wrap.clientWidth * .385, height * .7) / 460;
    buildMark(Math.max(1.5, Math.min(2.5, ratio * scale * 1.5)));
    draw(elapsed);
  }
  function tick(now) {
    if (!previous || now - previous >= 1000 / 30 - 1) {
      const dt = previous ? Math.min((now - previous) / 1000, .1) : 0;
      previous = now;
      elapsed += dt;
      shiftX += (aimX - shiftX) * (1 - Math.exp(-dt * 5));
      shiftY += (aimY - shiftY) * (1 - Math.exp(-dt * 5));
      draw(elapsed);
    }
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    toggle.classList.toggle('is-paused', paused);
    toggle.setAttribute('aria-label', paused ? '播放首屏动效' : '暂停首屏动效');
    if (!paused && visible && !document.hidden) frame = requestAnimationFrame(tick);
  }
  new ResizeObserver(resize).observe(cover);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    sync();
  }).observe(cover);
  document.addEventListener('visibilitychange', sync);
  motion.addEventListener('change', () => { paused = motion.matches; sync(); });
  cover.addEventListener('pointermove', event => {
    if (event.pointerType !== 'mouse' || paused) return;
    aimX = event.clientX / width * 2 - 1;
    aimY = (event.clientY - cover.getBoundingClientRect().top) / height * 2 - 1;
  });
  cover.addEventListener('pointerleave', () => { aimX = aimY = 0; });
  toggle.addEventListener('click', () => { paused = !paused; sync(); });
  resize();
  canvas.classList.add('ready');
  toggle.hidden = false;
  sync();
})();
