import { createServer } from 'node:http';
import { run } from '../domain/run.js';
import { example } from '../domain/example.js';
import { InputError } from '../domain/validate.js';
import { staticAsset } from './static.js';
import { readDocument, RequestError } from './request.js';
import { paths, maxBody } from './config.js';

function json(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(data));
}

export function createApp() {
  const server = createServer(async (req, res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    try {
      const path = new URL(req.url, 'http://localhost').pathname;
      if (req.method === 'GET' && path === paths.example) {
        json(res, 200, example());
        return;
      }
      if (path === paths.run) {
        if (req.method !== 'POST') {
          res.setHeader('Allow', 'POST');
          throw new RequestError(405, '此入口接受 POST 请求');
        }
        const input = await readDocument(req, maxBody);
        json(res, 200, run(input));
        return;
      }
      const asset = req.method === 'GET' ? await staticAsset(path) : null;
      if (!asset) throw new RequestError(404, '找不到该资源');
      res.writeHead(200, { 'Content-Type': asset.mime });
      res.end(asset.content);
    } catch (error) {
      if (res.destroyed) return;
      if (error instanceof RequestError && error.status === 413) {
        res.setHeader('Connection', 'close');
        req.resume();
      }
      if (error instanceof InputError || error instanceof RequestError) {
        json(res, error.status ?? 422, { error: error.message });
      } else {
        console.error(error);
        json(res, 500, { error: '当前计算失败' });
      }
    }
  });
  server.requestTimeout = 30000;
  server.headersTimeout = 10000;
  return server;
}
