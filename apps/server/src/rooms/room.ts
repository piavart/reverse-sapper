import { randomUUID } from 'crypto';
import { createFieldMatrixUtil } from './utils/create-field-matrix.util';
import { CellState, CellValue, RoomStage } from '@reverse-sapper/shared';

// TODO: все типы нужно перенести в packages, классы в отдельные файлы

export enum FieldStatus {
  Process,
  Finished,
}

export class Cell {
  public value: CellValue = 0;
  public state: CellState = CellState.Closed;

  get view() {
    return {
      state: this.state,
      value: this.state === CellState.Closed ? undefined : this.value,
    };
  }
}

export class Field {
  private openedDiamonds = 0;
  private status: FieldStatus = FieldStatus.Process;

  private readonly value: Cell[][];

  constructor(
    width: number,
    height: number,
    private readonly diamondsCount: number,
  ) {
    this.value = createFieldMatrixUtil(width, height, diamondsCount);
  }

  public open(x: number, y: number) {
    if (this.status === FieldStatus.Finished) throw new Error('is finished');

    const cell = this.value[y][x];
    if (!cell) throw new Error('invalid cordinates');
    if (cell.state === CellState.Opened) throw new Error('is opened');

    cell.state = CellState.Opened;

    if (cell.value === -1) {
      this.openedDiamonds++;
      if (this.openedDiamonds === this.diamondsCount) {
        this.status = FieldStatus.Finished;
        // TODO: по хорошему надо делать открытие всех закрытых полей
      }
    }

    return {
      status: this.status,
      cell: cell.view,
    };
  }

  public get view() {
    // TODO: не оптимально, стоит держать отдельно готовое представление клиентское и обновлять по мере изменений
    return this.value.map((row) => {
      return row.map((cell) => cell.view);
    });
  }
}

export class Room {
  public readonly id = randomUUID();

  private readonly field: Field;
  private stage: RoomStage = RoomStage.Created;
  /** incremented version of state */
  private __v = 0;
  private actor: string | null = null;

  private readonly actors: Record<string, { goals: number }> = {};

  constructor(width: number, height: number, diamondsCount: number) {
    this.field = new Field(width, height, diamondsCount);
  }

  public connect(userId: string) {
    if (this.stage !== RoomStage.Created) {
      throw new Error('INVALID_STAGE');
    }

    if (Object.keys(this.actors).length === 2) throw new Error('ROOM_IS_FOOL');
    if (this.actors[userId]) throw new Error('ALREADY_IN_ROOM');
    this.actors[userId] = { goals: 0 };

    if (Object.keys(this.actors).length === 2) {
      this.startGame();
    }

    this.incrementVersion();

    return this.state;
  }

  // TODO: любое модифицрующее действие долюно быть с проверкой флага версии, если версия не совпадает - клиент перезапрашивает состояние
  public open(userId: string, x: number, y: number, __v: number) {
    if (__v !== this.__v) throw new Error('invalid version key');

    if (userId !== this.actor) throw new Error('invalid actor id');
    const { status, cell } = this.field.open(x, y);
    // is deamond !!!
    if (cell.value === -1) {
      this.actors[userId].goals++;
      if (status === FieldStatus.Finished) {
        this.finishGame();
      }
    } else {
      this.setNextActor(userId);
    }

    this.incrementVersion();

    return this.state;
  }

  public get state() {
    // TODO: нужно передавать не весь стейт, а только адейт, но пока занесем в TODO
    return {
      roomId: this.id,
      actors: this.actors,
      actor: this.actor,
      stage: this.stage,
      field: this.field.view,
      __v: this.__v,
    };
  }

  // TODO: нужен функционал определения победителеф и, в целом, финализации игры
  private finishGame() {
    this.stage = RoomStage.Finished;
  }

  private startGame() {
    // TODO: random?
    this.actor = Object.keys(this.actors)[0];
    this.stage = RoomStage.Fight;
  }

  private setNextActor(userId: string) {
    this.actor = this.getNextActor(userId) as string;
  }

  // TODO: проверки состояния
  private getNextActor(userId: string) {
    const ids = Object.keys(this.actors);
    return ids[0] !== userId ? ids[0] : ids[1];
  }

  private incrementVersion() {
    this.__v++;
  }
}
