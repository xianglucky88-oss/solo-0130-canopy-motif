import { readFile } from 'node:fs/promises';

const folder = new URL('../web/', import.meta.url);
const contentTypes = {
  html: 'text/html; charset=utf-8',
  css: 'text/css; charset=utf-8',
  js: 'text/javascript; charset=utf-8',
};

export async function staticAsset(path) {
  const file = path === '/' ? 'index.html' : path.slice(1);
  if (!/^[a-z][a-z0-9-]*(\.html|\.css|\.js)$/.test(file)) return null;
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
