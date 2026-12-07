import { element } from './elements.js';

export function frequencyView(view, result) {
  const canvas = element('canvas', undefined, view);
  canvas.width = 840;
  canvas.height = 440;
  canvas.setAttribute('aria-label', '鸣句频谱与录音包络');
  const ctx = canvas.getContext('2d');
  function paint(active) {
    const { width, height, values, upperHz } = result.spectrum;
    const x0 = 49;
    const wide = canvas.width - x0 - 20;
    const top = 20;
    const high = 285;
    ctx.fillStyle = '#172923';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    for (let x = 0; x < width; x++) {
      for (let y = 0; y < height; y++) {
        const value = values[x * height + y] / 255;
        ctx.fillStyle = `rgb(${Math.floor(19 + value * 164)} ${Math.floor(34 + value * 185)} ${Math.floor(33 + value * 79)})`;
        ctx.fillRect(x0 + x * wide / width, top + (height - 1 - y) * high / height, Math.ceil(wide / width), Math.ceil(high / height));
      }
    }
    ctx.font = '12px system-ui';
    ctx.fillStyle = '#c8ead7';
    for (let step = 0; step <= 4; step++) {
      ctx.fillText(`${Math.round(upperHz * step / 4)}`, 4, top + high - step * high / 4 + 4);
      ctx.fillText(`${(result.duration * step / 4).toFixed(2)}秒`, x0 - 9 + (wide - 22) * step / 4, 425);
    }
    ctx.strokeStyle = '#91d9ae';
    ctx.beginPath();
    result.wave.forEach(([low, high], index) => {
      const x = x0 + (index + .5) * wide / result.wave.length;
      ctx.moveTo(x, 365 - high * 39);
      ctx.lineTo(x, 365 - low * 39);
    });
    ctx.stroke();
    for (const event of result.events) {
      const from = x0 + event.fromSeconds / result.duration * wide;
      const to = x0 + event.toSeconds / result.duration * wide;
      ctx.strokeStyle = active === event.id ? '#ffd28e' : '#7edea3';
      ctx.lineWidth = active === event.id ? 3 : 1;
      ctx.strokeRect(from, top, to - from, high);
      if (active !== event.id) continue;
      for (const point of event.evidence) {
        const x = x0 + point.at / result.duration * wide;
        const y = top + high * (1 - point.observed / upperHz);
        ctx.fillStyle = '#ffd28e';
        ctx.fillRect(x - 3,y - 3,6,6);
      }
    }
    ctx.lineWidth = 1;
  }
  paint();
  return paint;
}
