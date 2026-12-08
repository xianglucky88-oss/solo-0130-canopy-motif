import { getExample, compute } from './http.js';
import { download } from './download.js';
import { mountListening } from './listening-workspace.js';
import * as workbench from './workbench.js';

const { setup, nextInput, importAsset, present, filename } = workbench;

const at = id => document.getElementById(id);
const form = at('controls');
const editor = at('document');
const picker = at('asset');
const status = at('status');
const sample = at('sample');
const run = at('run');
const save = at('download');
const apply = at('apply-document');
const saveInput = at('download-input');
let current;
let busy = false;
let dispose = () => {};

function message(text, failed = false) {
  status.textContent = text;
  status.toggleAttribute('data-error', failed);
}

async function task(work) {
  if (busy) return;
  busy = true;
  sample.disabled = run.disabled = picker.disabled = apply.disabled = true;
  try {
    message('计算中…');
    await work();
  } catch (error) {
    message(error.message, true);
  } finally {
    sample.disabled = run.disabled = picker.disabled = apply.disabled = false;
    busy = false;
  }
}

function documentInput() {
  try { return JSON.parse(editor.value); }
  catch { throw new Error('输入 JSON 有语法错误'); }
}

async function evaluate(input) {
  const result = await compute(input);
  dispose();
  current = { input, result };
  editor.value = JSON.stringify(input, null, 2);
  at('view').replaceChildren();
  at('evidence').replaceChildren();
  const presentation = present({ view: at('view'), evidence: at('evidence'), form, ...current });
  dispose = presentation.dispose ?? (() => {});
  message(presentation.status);
  save.disabled = false;
  if (saveInput) saveInput.disabled = false;
}

const reset = () => task(async () => {
  const input = await getExample();
  await evaluate(input);
  setup(form, picker, input);
});
sample.addEventListener('click', reset);
run.addEventListener('click', () => task(() => evaluate(nextInput(current?.input ?? documentInput(), form))));
apply.addEventListener('click', () => task(async () => {
  const input = documentInput();
  await evaluate(input);
  setup(form, picker, input);
}));
form.addEventListener('submit', event => {
  event.preventDefault();
  run.click();
});
picker.addEventListener('change', () => {
  const file = picker.files[0];
  picker.value = '';
  if (!file) return;
  task(async () => {
    const input = await importAsset(file, current?.input ?? documentInput(), form);
    if (input) {
      await evaluate(input);
      setup(form, picker, input);
    }
  });
});
save.addEventListener('click', () => {
  if (current) download(filename, current.result);
});
saveInput?.addEventListener('click', () => {
  if (current) download(workbench.inputFilename, current.input);
});
reset();

mountListening(at('listening-panel'));
