import { describe, expect, it } from 'vitest';
import { AUTO_UPDATE_KEY, isBusy, registerBusy, STARTUP_WINDOW_MS } from './updateGuard';

describe('penjaga pembaruan otomatis', () => {
  it('tidak sibuk bila tidak ada yang mendaftar; sibuk bila salah satu melapor sibuk; lepas saat dibatalkan', () => {
    expect(isBusy()).toBe(false);
    let mic = false, audio = false;
    const offMic = registerBusy(() => mic), offAudio = registerBusy(() => audio);
    expect(isBusy()).toBe(false); mic = true; expect(isBusy()).toBe(true); mic = false; audio = true; expect(isBusy()).toBe(true);
    offAudio(); expect(isBusy()).toBe(false); offMic();
  });
  it('pemeriksa yang melempar galat dianggap tidak sibuk (tidak memblokir pembaruan selamanya)', () => {
    const off = registerBusy(() => { throw new Error('x'); }); expect(isBusy()).toBe(false); off();
  });
  it('konstanta kebijakan: jendela startup 15 dtk, kunci sesi tersendiri', () => {
    expect(STARTUP_WINDOW_MS).toBe(15000); expect(AUTO_UPDATE_KEY).toBe('midad.autoUpdate');
  });
});
