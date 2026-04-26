import {
  type AppReadyPayload,
  type PingPayload,
  type PongPayload,
  SOCKET_PATH,
  type ClientToServerEvents,
  type ServerToClientEvents,
} from '@reverse-sapper/shared';
import type { App, InjectionKey } from 'vue';
import { reactive, readonly } from 'vue';
import { io, type Socket } from 'socket.io-client';

type SocketStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error';

interface SocketState {
  clientId: string | null;
  connected: boolean;
  error: string | null;
  lastPong: string | null;
  status: SocketStatus;
}

export interface SocketService {
  connect: () => void;
  disconnect: () => void;
  emit: <Event extends keyof ClientToServerEvents>(
    event: Event,
    payload?: Parameters<ClientToServerEvents[Event]>[0],
  ) => void;
  off: <Event extends keyof ServerToClientEvents>(
    event: Event,
    listener: ServerToClientEvents[Event],
  ) => void;
  on: <Event extends keyof ServerToClientEvents>(
    event: Event,
    listener: ServerToClientEvents[Event],
  ) => () => void;
  ping: (payload?: PingPayload) => void;
  socket: Socket<ServerToClientEvents, ClientToServerEvents>;
  state: Readonly<SocketState>;
}

export interface SocketPluginOptions {
  autoConnect?: boolean;
}

const socket: Socket<ServerToClientEvents, ClientToServerEvents> = io('/', {
  autoConnect: false,
  path: SOCKET_PATH,
});

const state = reactive<SocketState>({
  clientId: null,
  connected: false,
  error: null,
  lastPong: null,
  status: 'idle',
});

let isInitialized = false;

function applyReady(payload: AppReadyPayload): void {
  state.clientId = payload.clientId;
}

function applyPong(payload: PongPayload): void {
  state.lastPong = payload.timestamp;
}

function ensureInitialized(): void {
  if (isInitialized) {
    return;
  }

  socket.on('connect', () => {
    state.connected = true;
    state.error = null;
    state.status = 'connected';
  });

  socket.on('disconnect', () => {
    state.connected = false;
    state.status = 'disconnected';
  });

  socket.on('connect_error', (error) => {
    state.connected = false;
    state.error = error.message;
    state.status = 'error';
  });

  socket.on('app:ready', applyReady);
  socket.on('app:pong', applyPong);

  isInitialized = true;
}

export const socketServiceKey: InjectionKey<SocketService> =
  Symbol('socket-service');

export const socketService: SocketService = {
  connect(): void {
    ensureInitialized();

    if (socket.connected || socket.active) {
      return;
    }

    state.error = null;
    state.status = 'connecting';
    socket.connect();
  },
  disconnect(): void {
    ensureInitialized();
    socket.disconnect();
  },
  emit<Event extends keyof ClientToServerEvents>(
    event: Event,
    payload?: Parameters<ClientToServerEvents[Event]>[0],
  ): void {
    ensureInitialized();
    if (payload === undefined) {
      (socket.emit as (event: Event) => void)(event);
      return;
    }

    (
      socket.emit as (
        event: Event,
        payload: Parameters<ClientToServerEvents[Event]>[0],
      ) => void
    )(event, payload);
  },
  off<Event extends keyof ServerToClientEvents>(
    event: Event,
    listener: ServerToClientEvents[Event],
  ): void {
    ensureInitialized();
    socket.off(event, listener as never);
  },
  on<Event extends keyof ServerToClientEvents>(
    event: Event,
    listener: ServerToClientEvents[Event],
  ): () => void {
    ensureInitialized();
    socket.on(event, listener as never);

    return () => {
      socket.off(event, listener as never);
    };
  },
  ping(payload?: PingPayload): void {
    ensureInitialized();
    socket.emit('app:ping', payload);
  },
  socket,
  state: readonly(state),
};

export function installSocket(
  app: App,
  options: SocketPluginOptions = {},
): void {
  ensureInitialized();
  app.provide(socketServiceKey, socketService);

  if (options.autoConnect ?? true) {
    socketService.connect();
  }
}
