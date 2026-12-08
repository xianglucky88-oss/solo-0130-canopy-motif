import { listeningSample, reviewRecording } from './http.js';
import { exportListening } from './download.js';
import { element, cueTable } from './elements.js';

function render(result, input, target, amend) {
  element('p', `${result.accepted.length} 段已接受 · ${result.pending.length} 段待复听 · ${result.maskedCount} 个候选触及屏蔽区`, target);
  if (result.montage) {
    const player = element('audio', undefined, target);
    player.controls = true;
    player.src = `data:audio/wav;base64,${result.montage.wave}`;
  }
  const rows = cueTable(target,['候选时间（秒）','得分','复听决定'],result.pending.map(cue => [
    `${cue.fromSeconds.toFixed(3)}–${cue.toSeconds.toFixed(3)}`, cue.score.toFixed(3), '',
  ]));
  for (const [index,row] of rows.entries()) {
    for (const [action,label] of [['accept','接受'],['reject','排除']]) {
      const button = element('button', label,row.lastElementChild);
      button.onclick = () => amend(draft => {
        draft.review ??= {};
        draft.review.votes = [...(draft.review.votes ?? []), { cue:result.pending[index].cue, action }];
      });
    }
    const listen = element('button','听原音',row.lastElementChild);
    listen.onclick = () => {
      const cue = result.pending[index];
      const player = target.querySelector('[data-source-audio]') ?? element('audio',undefined,target);
      player.controls = true;
      player.dataset.sourceAudio = '';
      const jump = () => { player.currentTime = cue.fromSeconds; player.play().catch(() => {}); };
      if (!player.src) {
        player.src = `data:audio/wav;base64,${input.wave}`;
        player.addEventListener('loadedmetadata',jump,{ once:true });
      } else jump();
      player.ontimeupdate = () => { if (player.currentTime >= cue.toSeconds) player.pause(); };
    };
  }
  return result.montage;
}

export function mountListening(panel) {
  const select = key => panel.querySelector(`[data-${key}]`);
  const editor = select('input');
  const status = select('status');
  const resultView = select('result');
  const load = select('example');
  const submit = select('run');
  const save = select('export');
  let report;
  let busy = false;
  async function evaluate(read) {
    if (busy) return;
    busy = true;
    load.disabled = submit.disabled = save.disabled = true;
    try {
      const input = await read();
      const result = await reviewRecording(input);
      const rendered = document.createDocumentFragment();
      const amend = change => evaluate(() => {
        const draft = structuredClone(input);
        change(draft);
        return draft;
      });
      const next = render(result, input, rendered, amend);
      editor.value = JSON.stringify(input,null,2);
      resultView.replaceChildren(rendered);
      report = next;
      status.textContent = '复听与合辑完成';
    } catch (error) {
      status.textContent = error.message;
    } finally {
      busy = load.disabled = submit.disabled = false;
      save.disabled = !report;
    }
  }
  load.onclick = () => evaluate(listeningSample);
  submit.onclick = () => evaluate(() => JSON.parse(editor.value));
  save.onclick = () => { if (report) exportListening(report); };
}
