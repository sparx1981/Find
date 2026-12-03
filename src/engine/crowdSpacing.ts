import type { Pt } from '../levels/schema';

const GROUP_RADIUS = 110;
const MAX_LOCAL_PEOPLE = 4;
const MIN_SEPARATION = 62;
const STAGED_SEPARATION = 26;

interface CrowdPoint extends Pt { neighbours: number }

/** Track foot anchors in screen-space so the cap follows what players see at any zoom. */
export function createCrowdSpacing(scale = 1) {
  const radius = GROUP_RADIUS * scale;
  const minimumSeparation = MIN_SEPARATION * scale;
  const cells = new Map<string, CrowdPoint[]>();
  const cellAt = (coordinate: number) => Math.floor(coordinate / radius);
  const key = (x: number, y: number) => `${x}:${y}`;

  function* nearby(x: number, y: number) {
    const col = cellAt(x), row = cellAt(y);
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      for (const person of cells.get(key(col + dx, row + dy)) ?? []) {
        const distance = (person.x - x) ** 2 + (person.y - y) ** 2;
        if (distance < radius ** 2) yield { person, distance };
      }
    }
  }

  return {
    allows(x: number, y: number, staged = false) {
      const minimum = staged ? STAGED_SEPARATION : minimumSeparation;
      let count = 1;
      for (const { person, distance } of nearby(x, y)) {
        if (distance < minimum ** 2 || person.neighbours + 1 >= MAX_LOCAL_PEOPLE || ++count > MAX_LOCAL_PEOPLE) return false;
      }
      return true;
    },
    add(x: number, y: number) {
      let neighbours = 0;
      for (const { person } of nearby(x, y)) {
        person.neighbours++;
        neighbours++;
      }
      const id = key(cellAt(x), cellAt(y));
      const cell = cells.get(id) ?? [];
      cell.push({ x, y, neighbours });
      cells.set(id, cell);
    },
    clear() { cells.clear(); },
  };
}
