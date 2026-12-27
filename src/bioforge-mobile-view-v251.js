// T105: presentation coordinates only; level geometry and saved cameras stay native.
import { autoTranslateV185 } from './i18n-auto-v185.js';

const WIDTH = 1280, HEIGHT = 720;
const clamp = (value, minimum, maximum) => Math.max(minimum, Math.min(maximum, value));

export function resolveBioforgeCanvasViewV251({ rect, player, camera, world } = {}) {
  const cssWidth = Number(rect?.width) > 0 ? Number(rect.width) : WIDTH;
  const cssHeight = Number(rect?.height) > 0 ? Number(rect.height) : HEIGHT;
  const mobile = cssWidth <= 720 && Boolean(player && world);
  const width = mobile ? clamp(cssWidth / .6, 640, WIDTH) : WIDTH;
  const zoom = WIDTH / width, height = HEIGHT / zoom;
  const x = mobile ? clamp(player.x + player.w / 2 - width * .45, 0, Math.max(0, world.width - width)) : Number(camera?.x || 0);
  const y = mobile ? clamp(player.y + player.h - height * .86, 0, Math.max(0, world.height - height)) : 0;
  return { mobile, x, y, width, height, zoom, cssWidth, cssHeight };
}

export function projectBioforgePointerV251(frame, clientX, clientY, rect) {
  return { x: frame.x + (clientX - rect.left) / rect.width * frame.width,
    y: frame.y + (clientY - rect.top) / rect.height * frame.height };
}

// Translate the complete message before splitting it, so the canvas catalogue sees its original key.
export function wrapBioforgeTextV251(ctx, text, width) {
  const words = autoTranslateV185(String(text || '')).trim().split(/\s+/).filter(Boolean), lines = [];
  let line = '';
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > width) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

export function drawBioforgeMobileHudV251(ctx, frame, { title, summary, instruction, caption, secure, combat, issue, obstruction } = {}) {
  ctx.save();
  ctx.scale(WIDTH / frame.cssWidth, HEIGHT / frame.cssHeight);
  let x = 8, y = 8;
  if (obstruction?.bottom > 0 && obstruction.top < frame.cssHeight && obstruction.right > 0 && obstruction.left < frame.cssWidth) {
    if (frame.cssWidth - obstruction.right - 16 >= 240) x = Math.max(x, obstruction.right + 8);
    else y = Math.max(y, obstruction.bottom + 8);
  }
  const width = frame.cssWidth - x - 8, lines = [];
  const add = (text, font, color, lineHeight) => {
    if (!text) return;
    ctx.font = font;
    for (const line of wrapBioforgeTextV251(ctx, text, width - 16)) lines.push({ text: line, font, color, lineHeight });
  };
  add(title, 'bold 12px monospace', '#9be0ae', 15);
  if (issue) add(issue, '12px monospace', '#f4d394', 15);
  else if (caption?.text) {
    add(caption.text, '12px monospace', '#dff3ea', 15);
    add(caption.note, '12px monospace', '#f1dca8', 15);
  } else {
    add(summary, '12px monospace', '#ccd9cc', 15);
    add(instruction, '12px monospace', combat ? '#df8f7d' : '#d8bd79', 15);
  }
  const height = 14 + lines.reduce((sum, line) => sum + line.lineHeight, 0);
  ctx.fillStyle = 'rgba(3,10,8,.9)'; ctx.fillRect(x, y, width, height);
  ctx.strokeStyle = secure ? '#668b71' : '#c84e4e'; ctx.lineWidth = 1; ctx.strokeRect(x + .5, y + .5, width - 1, height - 1);
  let baseline = y + 7;
  for (const line of lines) {
    baseline += line.lineHeight; ctx.font = line.font; ctx.fillStyle = line.color;
    ctx.fillText(line.text, x + 8, baseline);
  }
  ctx.restore();
}
