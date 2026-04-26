import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  type OnGatewayConnection,
} from '@nestjs/websockets';
import {
  RoomErrorPayload,
  RoomConnectPayload,
  RoomJoinPayload,
  RoomOpenCellPayload,
  SOCKET_PATH,
  type ClientToServerEvents,
  type PingPayload,
  type ServerToClientEvents,
} from '@reverse-sapper/shared';
import { Server, Socket } from 'socket.io';
import { RoomsService } from 'src/rooms/rooms.service';

@WebSocketGateway({
  path: SOCKET_PATH,
  cors: {
    origin: true,
    credentials: true,
  },
})
export class AppGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server<ClientToServerEvents, ServerToClientEvents>;

  constructor(private readonly roomsService: RoomsService) {}

  handleConnection(
    client: Socket<ClientToServerEvents, ServerToClientEvents>,
  ): void {
    client.emit('app:ready', { clientId: client.id });
  }

  @SubscribeMessage('app:ping')
  public handlePing(
    @ConnectedSocket()
    client: Socket<ClientToServerEvents, ServerToClientEvents>,
    @MessageBody() payload?: PingPayload,
  ): void {
    client.emit('app:pong', {
      timestamp: payload?.timestamp ?? new Date().toISOString(),
    });
  }

  @SubscribeMessage('room:join')
  public handleJoin(
    @ConnectedSocket()
    client: Socket<ClientToServerEvents, ServerToClientEvents>,
    @MessageBody() { roomId }: RoomJoinPayload,
  ): void {
    try {
      const state = this.roomsService.getRoomState(roomId);
      const channelId = `room:${roomId}`;
      client.join(channelId);
      client.emit('room:state', state);
    } catch (error) {
      this.emitRoomError(client, roomId, error);
    }
  }

  @SubscribeMessage('room:connect')
  public handleConnect(
    @ConnectedSocket()
    client: Socket<ClientToServerEvents, ServerToClientEvents>,
    @MessageBody() { roomId, userId }: RoomConnectPayload,
  ): void {
    try {
      const state = this.roomsService.connect(userId, roomId);
      const channelId = `room:${roomId}`;
      this.server.to(channelId).emit('room:state', state);
    } catch (error) {
      this.emitRoomError(client, roomId, error);
    }
  }

  @SubscribeMessage('room:open-cell')
  public handleOpen(
    @ConnectedSocket()
    client: Socket<ClientToServerEvents, ServerToClientEvents>,
    @MessageBody() { roomId, userId, x, y, __v }: RoomOpenCellPayload,
  ): void {
    try {
      const state = this.roomsService.openCell(userId, roomId, x, y, __v);
      const channelId = `room:${roomId}`;
      this.server.to(channelId).emit('room:state', state);
    } catch (error) {
      this.emitRoomError(client, roomId, error);
    }
  }

  private emitRoomError(
    client: Socket<ClientToServerEvents, ServerToClientEvents>,
    roomId: string,
    error: unknown,
  ): void {
    const payload: RoomErrorPayload = {
      roomId,
      message: error instanceof Error ? error.message : 'Unknown room error',
    };

    client.emit('room:error', payload);
  }
}
