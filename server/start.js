import { createApp } from './app.js';
import { port } from './config.js';

const host = process.env.HOST ?? '127.0.0.1';
const listenPort = Number(process.env.PORT ?? port);
if (!Number.isInteger(listenPort) || listenPort < 1 || listenPort > 65535) {
  throw new Error('端口必须介于 1 和 65535 之间');
}
createApp().listen(listenPort, host, () => console.log(`复听与合辑已启动 http://${host}:${listenPort}`));
