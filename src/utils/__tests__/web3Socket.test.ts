import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { web3Socket } from '../web3Socket';

class MockWebSocket {
  public static OPEN = 1;
  public readyState = 0;
  public onopen: (() => void) | null = null;
  public onmessage: ((event: MessageEvent<string>) => void) | null = null;
  public onerror: (() => void) | null = null;
  public onclose: (() => void) | null = null;
  public close = vi.fn(() => {
    this.readyState = 3;
  });
}

describe('web3Socket', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('WebSocket', MockWebSocket);
  });

  afterEach(() => {
    web3Socket.disconnect();
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('disconnects cleanly when all subscribers unsubscribe', () => {
    const listener = vi.fn();
    const unsubscribe = web3Socket.subscribe(listener);

    vi.advanceTimersByTime(1300);
    expect(listener).toHaveBeenCalled();

    unsubscribe();
    expect(web3Socket.getData().status).toBe('offline');
  });
});
