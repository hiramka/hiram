// Honest Binance Spot WebSocket Feed Manager (no simulated/randomized metrics)
export type FeedStatus = 'connecting' | 'connected' | 'reconnecting' | 'offline';

export interface Web3Data {
  ethPrice: string | null;
  solPrice: string | null;
  latencyMs: number | null;
  status: FeedStatus;
  lastUpdated: string | null;
  source: string;
}

type Listener = (data: Web3Data) => void;

const BINANCE_COMBINED_STREAM =
  'wss://stream.binance.com:9443/stream?streams=ethusdt@ticker/solusdt@ticker';

class Web3SocketManager {
  private ws: WebSocket | null = null;
  private listeners: Set<Listener> = new Set();
  private reconnectTimer: number | null = null;
  private connectionTimeout: number | null = null;
  private pingStart = 0;
  private isConnecting = false;
  private lastNotifyTime = 0;

  private data: Web3Data = {
    ethPrice: null,
    solPrice: null,
    latencyMs: null,
    status: 'connecting',
    lastUpdated: null,
    source: 'Binance Spot WS',
  };

  public subscribe(listener: Listener): () => void {
    this.listeners.add(listener);
    listener({ ...this.data });

    if (!this.isConnecting && !this.ws && typeof window !== 'undefined') {
      const defer =
        window.requestIdleCallback || ((cb: () => void) => window.setTimeout(cb, 1200));
      defer(() => this.connect());
    }

    return () => {
      this.listeners.delete(listener);
      if (this.listeners.size === 0) {
        this.disconnect();
      }
    };
  }

  public disconnect() {
    this.clearTimers();
    this.isConnecting = false;
    if (this.ws) {
      const socket = this.ws;
      this.ws = null;
      try {
        socket.onopen = null;
        socket.onmessage = null;
        socket.onerror = null;
        socket.onclose = null;
        socket.close();
      } catch {
        // Ignore close errors during cleanup
      }
    }
    this.data.status = 'offline';
    this.data.latencyMs = null;
  }

  private notify(force = false) {
    const now = Date.now();
    if (!force && now - this.lastNotifyTime < 2000) {
      return;
    }
    this.lastNotifyTime = now;
    const snapshot = { ...this.data };
    this.listeners.forEach((listener) => listener(snapshot));
  }

  private clearTimers() {
    if (this.connectionTimeout !== null) {
      window.clearTimeout(this.connectionTimeout);
      this.connectionTimeout = null;
    }
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private scheduleReconnect() {
    if (this.listeners.size === 0 || this.reconnectTimer !== null) return;
    this.data.status = 'reconnecting';
    this.notify(true);
    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null;
      this.connect();
    }, 10000);
  }

  private connect() {
    if (this.isConnecting || typeof window === 'undefined' || this.listeners.size === 0) {
      return;
    }

    this.clearTimers();
    this.isConnecting = true;
    this.data.status = this.data.ethPrice ? 'reconnecting' : 'connecting';
    this.notify(true);

    try {
      this.pingStart = Date.now();
      this.ws = new WebSocket(BINANCE_COMBINED_STREAM);

      this.connectionTimeout = window.setTimeout(() => {
        if (this.ws && this.ws.readyState !== WebSocket.OPEN) {
          try {
            this.ws.close();
          } catch {
            // Ignore close errors during timeout
          }
          this.isConnecting = false;
          this.ws = null;
          this.data.status = 'offline';
          this.data.latencyMs = null;
          this.notify(true);
        }
      }, 4000);

      this.ws.onopen = () => {
        this.clearTimers();
        this.isConnecting = false;
        this.data.status = 'connected';
        this.data.latencyMs = Math.max(1, Date.now() - this.pingStart);
        this.notify(true);
      };

      this.ws.onmessage = (event: MessageEvent<string>) => {
        try {
          const payload = JSON.parse(event.data) as {
            stream?: string;
            data?: { c?: string };
          };
          const lastPriceRaw = payload?.data?.c;
          if (!lastPriceRaw) return;

          const price = parseFloat(lastPriceRaw);
          if (!Number.isFinite(price)) return;

          const formatted = price.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
          });

          if (payload.stream === 'ethusdt@ticker') {
            this.data.ethPrice = formatted;
          } else if (payload.stream === 'solusdt@ticker') {
            this.data.solPrice = formatted;
          }

          this.data.lastUpdated = new Date().toLocaleTimeString();
          this.notify();
        } catch {
          // Ignore malformed frames
        }
      };

      this.ws.onerror = () => {
        this.clearTimers();
        this.isConnecting = false;
        this.data.status = 'offline';
        this.data.latencyMs = null;
        this.notify(true);
      };

      this.ws.onclose = () => {
        this.clearTimers();
        this.isConnecting = false;
        this.ws = null;
        if (this.listeners.size > 0) {
          this.scheduleReconnect();
        } else {
          this.data.status = 'offline';
        }
      };
    } catch {
      this.isConnecting = false;
      this.ws = null;
      this.data.status = 'offline';
      this.data.latencyMs = null;
      this.notify(true);
    }
  }

  public getData(): Web3Data {
    return { ...this.data };
  }
}

export const web3Socket = new Web3SocketManager();
