import { Body, Controller, Post } from '@nestjs/common';

import { CreateRoomDto } from './dtos/create-room.dto';
import { RoomCreateService } from './room-create.service';

@Controller('rooms')
export class RoomsController {
  constructor(private readonly roomCreateService: RoomCreateService) {}

  @Post('create')
  public createRoom(@Body() { userId, size, diamondsCount }: CreateRoomDto) {
    const roomId = this.roomCreateService.createRoom(
      userId,
      size,
      diamondsCount,
    );

    return { roomId };
  }
}
