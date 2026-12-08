import { paths } from './routes.js';

async function value(response) {
  const data = await response.json();
  if (!response.ok) throw new Error(data.error ?? '计算请求失败');
  return data;
}

export async function getExample() {
  return value(await fetch(paths.example));
}

async function submit(route, input) {
  return value(await fetch(route, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(input),
  }));
}

export const compute = input => submit(paths.run, input);
export const listeningSample = async () => value(await fetch(paths.listening));
export const reviewRecording = input => submit(paths.listening, input);
