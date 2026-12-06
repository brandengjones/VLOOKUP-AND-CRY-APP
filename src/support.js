function unsupportedComponents(cells, neighbors, first = -1, second = -1) {
  const visited = new Uint8Array(cells.length);
  if (first >= 0) visited[first] = 1;
  if (second >= 0) visited[second] = 1;
  const components = [];

  for (let start = 0; start < cells.length; start += 1) {
    if (visited[start]) continue;
    const component = [];
    const pending = [start];
    let grounded = false;
    visited[start] = 1;
    for (let index = 0; index < pending.length; index += 1) {
      const current = pending[index];
      component.push(current);
      if (cells[current].row === 0) grounded = true;
      for (const neighbor of neighbors[current]) {
        if (!visited[neighbor]) {
          visited[neighbor] = 1;
          pending.push(neighbor);
        }
      }
    }
    if (!grounded) components.push(component);
  }
  return components;
}

export function findFallingSections(cells) {
  const byPosition = new Map(cells.map((cell, index) => [`${cell.row},${cell.column}`, index]));
  const neighbors = cells.map((cell) => [
    byPosition.get(`${cell.row - 1},${cell.column}`), byPosition.get(`${cell.row + 1},${cell.column}`),
    byPosition.get(`${cell.row},${cell.column - 1}`), byPosition.get(`${cell.row},${cell.column + 1}`),
  ].filter((index) => index !== undefined));
  const disconnected = unsupportedComponents(cells, neighbors);
  if (disconnected.length) return disconnected.map((section) => section.map((index) => cells[index]));

  // Large sections resting on just one or two cells break away from that narrow neck.
  for (let first = 0; first < cells.length; first += 1) {
    for (let second = first; second < cells.length; second += 1) {
      const supports = first === second ? [first] : [first, second];
      const minimumSize = supports.length === 1 ? 3 : 6;
      const sections = unsupportedComponents(cells, neighbors, first, second).filter((section) => (
        section.length >= minimumSize
        && supports.every((support) => neighbors[support].some((neighbor) => section.includes(neighbor)))
        && section.some((index) => supports.every((support) => cells[index].row > cells[support].row))
      ));
      if (sections.length) return sections.map((section) => section.map((index) => cells[index]));
    }
  }
  return [];
}
