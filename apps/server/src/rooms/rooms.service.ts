import { Injectable } from '@nestjs/common';
import { RoomsRepository } from './rooms.repository';

@Injectable()
export class RoomsService {
  constructor(private readonly repository: RoomsRepository) {}

  public getRoomState(roomId: string) {
    const room = this.repository.getRoom(roomId);
    if (!room) throw new Error('not found');
    else return room.state;
  }

  public connect(userId: string, roomId: string) {
    const room = this.repository.getRoom(roomId);
    if (!room) throw new Error('not found');

    return room.connect(userId);
  }

  public openCell(
    userId: string,
    roomId: string,
    x: number,
    y: number,
    __v: number,
  ) {
    const room = this.repository.getRoom(roomId);
    if (!room) throw new Error('not found');

    return room.open(userId, x, y, __v);
  }
}
