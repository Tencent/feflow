import { expect } from 'chai';
import { errorMonitor, EventEmitter } from 'events';
import exitOnBrokenOutput from '../../../src/cli/exit-on-broken-output';

describe('exitOnBrokenOutput', () => {
  for (const code of ['EIO', 'EPIPE']) {
    it(`exits before an unhandled ${code} reaches the CLI error reporter`, function () {
      if (!errorMonitor) this.skip();

      const stream = new EventEmitter();
      const exited = new Error('exit');
      exitOnBrokenOutput(stream, (status) => {
        expect(status).to.equal(1);
        throw exited;
      });
      const error = Object.assign(new Error('write failed'), { code });
      expect(() => stream.emit('error', error)).to.throw(exited);
    });
  }

  it('preserves unhandled errors unrelated to a disconnected output', () => {
    const stream = new EventEmitter();
    const error = Object.assign(new Error('disk full'), { code: 'ENOSPC' });
    exitOnBrokenOutput(stream, () => expect.fail('unexpected exit'));
    expect(() => stream.emit('error', error)).to.throw(error);
  });
});
