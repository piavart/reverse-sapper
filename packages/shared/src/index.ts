export const API_BASE_PATH = '/api';
export const SOCKET_PATH = '/socket.io';

export enum RoomStage {
  Created,
  Fight,
  Finished,
}

export enum CellState {
  Closed,
  Opened,
}

export type CellValue = -1 | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export interface HealthResponse {
  status: 'ok';
  service: 'reverse-sapper-server';
  timestamp: string;
}

export interface AppReadyPayload {
  clientId: string;
}

export interface PingPayload {
  timestamp?: string;
}

export interface PongPayload {
  timestamp: string;
}

export interface RoomJoinPayload {
  roomId: string;
}

export interface RoomOpenCellPayload {
  roomId: string;
  userId: string;
  x: number;
  y: number;
  __v: number;
}

export interface RoomConnectPayload {
  roomId: string;
  userId: string;
  __v: number;
}

export interface RoomStatePayload {
  roomId: string;
  actors: Record<string, { goals: number }>;
  actor: string | null;
  stage: RoomStage;
  field: { state: CellState; value: CellValue | undefined }[][];
  __v: number;
}

export interface RoomErrorPayload {
  roomId: string;
  message: string;
}

export type RoomChannelName = `room:${string}`;

export interface ServerToClientEvents {
  'app:ready': (payload: AppReadyPayload) => void;
  'app:pong': (payload: PongPayload) => void;
  'room:error': (payload: RoomErrorPayload) => void;
  'room:state': (payload: RoomStatePayload) => void;
}

export interface ClientToServerEvents {
  'app:ping': (payload?: PingPayload) => void;
  'room:join': (payload?: RoomJoinPayload) => void;
  'room:connect': (payload?: RoomConnectPayload) => void;
  'room:open-cell': (payload?: RoomOpenCellPayload) => void;
}
