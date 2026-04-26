import { IsNumber, IsString, Max, Min } from 'class-validator';

export class CreateRoomDto {
  @IsString()
  userId!: string;

  @IsNumber()
  @Min(3)
  @Max(20)
  size!: number;

  @IsNumber()
  @Min(1)
  diamondsCount!: number;
}
