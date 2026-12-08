import { listeningBodyLimit } from './config.js';

export class RequestError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export async function readDocument(req, limit) {
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new RequestError(415, '请求须使用 JSON');
  }
  if (Number(req.headers['content-length']) > limit) {
    throw new RequestError(413, '输入超过字节上限');
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    length += chunk.length;
    if (length > limit) throw new RequestError(413, '输入超过字节上限');
    chunks.push(chunk);
  }
  try {
    return JSON.parse(Buffer.concat(chunks, length).toString('utf8'));
  } catch {
    throw new RequestError(400, 'JSON 无法读取');
  }
}

export async function readListening(request) {
  const input = await readDocument(request, listeningBodyLimit);
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new RequestError(422, '复听与合辑输入须为 JSON 对象');
  }
  return input;
}
