import { Room } from './room';

export class RoomsRepository {
  private rooms: Map<string, Room> = new Map();

  public setRoom(room: Room): void {
    this.rooms.set(room.id, room);
  }

  public getRoom(roomId: string): Room | undefined {
    return this.rooms.get(roomId);
  }

  public getRoomsList() {}

  public deleteRoom(roomId: string) {
    this.rooms.delete(roomId);
  }
}
