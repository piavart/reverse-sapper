import { CellValue } from '@reverse-sapper/shared';
import { Cell } from '../room';

export function createFieldMatrixUtil(
  width: number,
  height: number,
  diamondsCount: number,
) {
  if (diamondsCount > width * height) {
    throw new Error('Мин больше, чем клеток на поле');
  }

  // Создаем пустое поле
  const field: Cell[][] = Array.from({ length: height }, () =>
    Array.from({ length: width }, () => new Cell()),
  );

  // Генерируем все возможные координаты
  const cells = [];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      cells.push([y, x]);
    }
  }

  // Перемешиваем координаты
  for (let i = cells.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [cells[i], cells[j]] = [cells[j], cells[i]];
  }

  // 4. Ставим алмазы в первые minesCount клеток
  for (let i = 0; i < diamondsCount; i++) {
    const [y, x] = cells[i];
    field[y][x].value = -1;
  }

  // Считаем касания алмазов для остальных клеток
  const directions = [
    [-1, -1],
    [-1, 0],
    [-1, 1],
    [0, -1],
    [0, 1],
    [1, -1],
    [1, 0],
    [1, 1],
  ];

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (field[y][x].value === -1) continue;

      let count = 0;

      for (const [dy, dx] of directions) {
        const ny = y + dy;
        const nx = x + dx;

        const inside = ny >= 0 && ny < height && nx >= 0 && nx < width;

        if (inside && field[ny][nx].value === -1) {
          count++;
        }
      }

      field[y][x].value = count as CellValue;
    }
  }

  return field;
}
