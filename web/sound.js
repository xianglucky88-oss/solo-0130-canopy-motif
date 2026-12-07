import { element } from './elements.js';

export function recording(parent, base64) {
  const binary = atob(base64);
  const bytes = Uint8Array.from(binary, char => char.charCodeAt(0));
  const url = URL.createObjectURL(new Blob([bytes], {type:'audio/wav'}));
  const player = element('audio', undefined, parent);
  player.src = url;
  player.controls = true;
  player.preload = 'metadata';
  player.setAttribute('aria-label','原录音');
  let limit;
  player.addEventListener('timeupdate', () => {
    if (limit !== undefined && player.currentTime >= limit) {
      player.pause();
      limit = undefined;
    }
  });
  return {
    listen(item) {
      limit = item.toSeconds;
      player.currentTime = item.fromSeconds;
      return player.play();
    },
    dispose() {
      player.pause();
      player.removeAttribute('src');
      player.load();
      URL.revokeObjectURL(url);
    },
  };
}
