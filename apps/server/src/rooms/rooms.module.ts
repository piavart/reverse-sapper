import { Module } from '@nestjs/common';

import { RoomsRepository } from './rooms.repository';
import { RoomCreateService } from './room-create.service';
import { RoomsController } from './rooms.controller';
import { RoomsService } from './rooms.service';

@Module({
  providers: [RoomsRepository, RoomCreateService, RoomsService],
  controllers: [RoomsController],
  exports: [RoomsService],
})
export class RoomsModule {}
