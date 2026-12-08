import { readFile } from 'node:fs/promises';

const folder = new URL('../web/', import.meta.url);
const publicFiles = new Set(["app.js", "download.js", "elements.js", "frequency-view.js", "http.js", "index.html", "listening-workspace.js", "motif-controls.js", "routes.js", "sound.js", "style.css", "workbench.js"]);
const contentTypes = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
};

export async function staticAsset(path) {
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (!publicFiles.has(file)) return null;
  try {
    return {
      content: await readFile(new URL(file, folder)),
      mime: contentTypes[file.split('.').at(-1)],
    };
  } catch (error) {
    if (error.code === 'ENOENT') return null;
    throw error;
  }
}
