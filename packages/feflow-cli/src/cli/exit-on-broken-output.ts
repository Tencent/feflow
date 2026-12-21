import { errorMonitor, EventEmitter } from 'events';

export default function exitOnBrokenOutput(stream: EventEmitter, exit: (code: number) => void = process.exit) {
  // 旧版 Node.js 不支持 errorMonitor，保留原有异常处理。
  if (!errorMonitor) return;

  // 终端断开后，异常处理器再次写 stderr 会递归触发日志和错误上报。
  stream.on(errorMonitor, (err: NodeJS.ErrnoException) => {
    if (err?.code === 'EIO' || err?.code === 'EPIPE') exit(1);
  });
}
