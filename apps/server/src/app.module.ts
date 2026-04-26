import { Module } from '@nestjs/common';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'node:path';
import { API_BASE_PATH, SOCKET_PATH } from '@reverse-sapper/shared';
import { AppGateway } from './socket/app.gateway';
import { RoomsModule } from './rooms/rooms.module';

const clientDistPath = join(__dirname, '../../client/dist');

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: clientDistPath,
      exclude: [`${API_BASE_PATH}{/*path}`, `${SOCKET_PATH}{/*path}`],
    }),
    RoomsModule,
  ],
  controllers: [],
  providers: [AppGateway],
})
export class AppModule {}
