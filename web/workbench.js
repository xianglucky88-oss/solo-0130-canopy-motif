import { element, cueTable } from './elements.js';
import { recording } from './sound.js';
import { frequencyView } from './frequency-view.js';
import { apply, controls } from './motif-controls.js';

export const filename = 'canopy-motif-evidence.json';
export const nextInput = apply;

export function setup(form, picker, input) {
  picker.accept = '.wav,audio/wav';
  controls(form,input);
}

export async function importAsset(file, previous) {
  if (file.size > 1_200_000) throw new Error('WAV 文件过大');
  const samples = new Uint8Array(await file.arrayBuffer());
  const chunks = [];
  for (let index = 0; index < samples.length; index += 8192) {
    chunks.push(String.fromCharCode(...samples.subarray(index,index + 8192)));
  }
  return { ...previous, wave:btoa(chunks.join('')) };
}

export function present({ view, evidence, result, input }) {
  const show = frequencyView(view,result);
  const audio = recording(view,input.wave);
  element('h2',`${result.label} · 候选区间`,evidence);
  const rows = cueTable(evidence,['起止（秒）','得分','倍率'],result.events.map(row => [
    `${row.fromSeconds.toFixed(3)}–${row.toSeconds.toFixed(3)}`,row.score.toFixed(3),row.tempo,
  ]));
  rows.forEach((row,index) => {
    const button = element('button','回听',element('td',undefined,row));
    button.addEventListener('click', () => {
      const item = result.events[index];
      rows.forEach(peer => peer.toggleAttribute('data-active',peer === row));
      show(item.id);
      audio.listen(item).catch(() => {
        document.querySelector('#status').textContent = '请使用录音上的播放控件回听';
      });
    });
  });
  return { status:`${result.duration.toFixed(2)} 秒 · ${result.frameCount} 帧 · ${result.events.length} 段候选`, dispose:audio.dispose };
}
