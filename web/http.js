import { paths } from './routes.js';

async function value(response) {
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? '计算请求失败');
  return data;
}

export async function getExample() {
  return value(await fetch(paths.example));
}

export async function compute(input) {
  return value(await fetch(paths.run, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }));
}
