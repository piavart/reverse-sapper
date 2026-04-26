import { Injectable } from '@nestjs/common';
import { RoomsRepository } from './rooms.repository';
import { Room } from './room';

@Injectable()
export class RoomCreateService {
  constructor(private readonly repository: RoomsRepository) {}

  public createRoom(userId: string, size: number, diamondsCount: number) {
    const room = new Room(size, size, diamondsCount);
    this.repository.setRoom(room);

    room.connect(userId);

    return room.id;
  }
}
