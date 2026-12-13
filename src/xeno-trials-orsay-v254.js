// A shift passes the same lock every 18 seconds. Positions derive from the
// simulation clock and the camera, including on replay seek and pause.
const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const wrap = (n, period) => n - period * Math.floor(n / period);

export function readXenoTrialsOrsayV254(camera, tick, reducedMotion = false) {
  const time = reducedMotion ? 0 : Math.max(0, tick) / 120;
  const cycle = time % 18, pass = Math.floor(time / 18);
  const zoom = clamp(camera.zoom, .08, 1.65);
  const pan = (camera.center - 500) * Math.sqrt(zoom);
  const q = clamp((cycle - 4) / 8, 0, 1);
  const direction = pass % 2 ? -1 : 1;
  const phase = cycle < 2 ? 'idle' : cycle < 4 ? 'beacon' : cycle < 12 ? 'train' : cycle < 15 ? 'vent' : 'idle';
  return {
    phase, pass, direction, time, zoom, floor: camera.floor ?? 453.6,
    lockX: -clamp(pan * .066, -78, 78), riserX: wrap(-pan * .19, 514),
    railX: wrap(-pan * .42, 198), fenceX: wrap(-pan * .71, 126),
    deckX: camera.translateX ?? 500 - camera.center * zoom, sillX: wrap(-pan * 1.26, 304),
    trainX: 500 + direction * (q * 1690 - 845) - clamp(pan * .33, -155, 155),
    warning: phase === 'beacon' ? .55 + .4 * Math.cos(2 * Math.PI * cycle) : phase === 'train' ? .85 : 0,
    mist: phase === 'vent' ? Math.sin((cycle - 12) * Math.PI / 3) : 0
  };
}

function paint(ctx, color, x, y, width, height) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, width, height);
}
function light(ctx, x, y, radius, rgb, opacity) {
  const cone = ctx.createRadialGradient(x, y, 0, x, y, radius);
  cone.addColorStop(0, 'rgba(' + rgb + ',' + opacity + ')');
  cone.addColorStop(1, 'rgba(' + rgb + ',0)');
  paint(ctx, cone, x-radius, y-radius, radius*2, radius*2);
}
function metal(ctx, y, height, top, bottom) {
  const g = ctx.createLinearGradient(0, y, 0, y + height);
  g.addColorStop(0, top);
  g.addColorStop(1, bottom);
  return g;
}
function barrier(ctx, x, y, width) {
  paint(ctx, '#121d21', x, y, width, 8);
  ctx.save();
  ctx.translate(x + 4, y);
  ctx.transform(1, 0, -.5, 1, 0, 0);
  for (let i = 0; i < width-10; i+=16) paint(ctx, '#bf873f', i, 0, 8, 8);
  ctx.restore();
}
function freight(ctx, view, y) {
  if (view.phase !== 'train') return;
  ctx.save();
  ctx.translate(view.trainX, y);
  ctx.scale(view.direction, 1);
  for (let i = 0; i < 3; i++) {
    const x = -178 + 120*i;
    paint(ctx, '#0a1419', x, -59, 119, 58);
    paint(ctx, metal(ctx, -56, 44, i === 1 ? '#7b4732' : '#3d555c', '#142229'), x + 4, -56, 108, 44);
    for (let k=0; k<11; k++) {
      paint(ctx, '#06131666', x+9+k*9, -53, 4, 38);
      paint(ctx, '#9cb8b438', x+13+k*9, -53, 1, 38);
    }
    paint(ctx, '#a57f49', x+4, -57, 108, 2);
    paint(ctx, '#07151a', x+5, -34, 30, 16);
    paint(ctx, '#b8cac3', x+10, -30, 16, 2);
    paint(ctx, '#b8cac3', x+10, -26, 8, 2);
    paint(ctx, '#829a987a', x+3, -10, 110, 1);
    paint(ctx, '#f1a14f', x+93, -8, 9, 3);
  }
  light(ctx, 176, -20, 62, '168,234,255', .58);
  paint(ctx, '#daffff', 173, -28, 5, 15);
  ctx.restore();
}

export function drawXenoTrialsOrsayRearV254(ctx, image, view) {
  const { floor, lockX, zoom, time } = view;
  ctx.save();
  paint(ctx, '#081820', 0, 0, 1000, 560);
  const w = 1160 + Math.max(0, zoom-1)*65, h = w*941/1672;
  const x = 500 + lockX - w/2, y = 275 - h/2;
  if (image) ctx.drawImage(image, x, y, w, h);
  paint(ctx, metal(ctx, 0, floor, '#00111b38', '#0316228c'), 0, 0, 1000, floor);
  light(ctx, x+w*.692, y+h*.513, 124, '255,151,55', .13 + .04*Math.cos(time*1.3));
  // Framing pillars on the far side of the suspended line.
  for (let p=view.riserX-514; p<1000; p+=514) {
    paint(ctx, '#08171cb8', p, 0, 20, floor);
    paint(ctx, '#699e9f62', p+1, 0, 1, floor);
    for (let i=0; i<floor; i+=84) {
      paint(ctx, '#071419', p-3, i, 26, 9);
      paint(ctx, '#415a5b', p-3, i, 26, 1);
    }
  }
  const rail = floor-66;
  for (let p=view.railX-198; p<1000; p+=198) {
    paint(ctx, '#071519', p, rail, 198, 13);
    paint(ctx, '#54635d', p, rail, 198, 2);
    paint(ctx, '#08191f', p+70, rail+13, 14, 66);
    paint(ctx, '#0c1719', p+54, rail-32, 6, 32);
    paint(ctx, '#092025', p+48, rail-40, 18, 13);
    paint(ctx, view.warning ? '#ffc564' : '#649997', p+51, rail-37, 12, 6);
    if (view.warning) light(ctx, p+57, rail-34, 32, '255,132,39', view.warning);
    if (view.mist) for (let i=0; i<4; i++)
      light(ctx, p+41+Math.sin(time*2+i)*10+i*7, rail+10-i*13, 16+i*7, '153,215,223', view.mist*.23);
  }
  freight(ctx, view, rail);
  for (let p=view.fenceX-126; p<1000; p+=126) {
    paint(ctx, '#061317', p, floor-48, 7, 56);
    paint(ctx, '#9c7644', p, floor-48, 126, 3);
    paint(ctx, '#384544', p, floor-28, 126, 2);
  }
  // The surface is keyed to the same floor as feet and shadows. The front
  // edge stays below the fighting lane, even at maximum camera retreat.
  paint(ctx, metal(ctx, floor-13, 98, '#25414a', '#071316'), 0, floor-13, 1000, 130);
  paint(ctx, '#698486', 0, floor-13, 1000, 2);
  const tile = Math.max(36, 96*zoom);
  for (let p=wrap(view.deckX, tile)-tile; p<1000; p+=tile) {
    ctx.beginPath();
    ctx.moveTo(p, floor-11);
    ctx.lineTo(p+(p-500)*.145, floor+86);
    ctx.lineWidth=1.5; ctx.strokeStyle='#07161c'; ctx.stroke();
    paint(ctx, '#85969877', p+3, floor+11, 3, 2);
    paint(ctx, '#060e12', p+6, floor+29, tile*.6, 5);
  }
  paint(ctx, '#78989963', 0, floor+23, 1000, 1);
  paint(ctx, '#060e12', 0, floor+51, 1000, 4);
  ctx.restore();
}

export function drawXenoTrialsOrsayFrontV254(ctx, view) {
  ctx.save();
  const top = view.floor + 65;
  for (let p=view.sillX-304; p<1000; p+=304) {
    paint(ctx, '#071013', p, top, 304, 62);
    paint(ctx, '#35434a', p, top, 304, 3);
    barrier(ctx, p+12, top+4, 96);
    paint(ctx, '#306468', p+133, top+7, 137, 5);
    paint(ctx, '#76c5c3', p+133, top+7, 137, 1);
    for (let k=0; k<6; k++) paint(ctx, '#2e4043', p+17+k*16, top+17, 8, 12);
  }
  ctx.restore();
}
