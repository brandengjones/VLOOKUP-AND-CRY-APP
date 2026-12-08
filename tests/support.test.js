import { findFallingSections } from "../src/support.js";

function grid(rows, columns, keep = () => true) {
  const cells = [];
  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      if (keep(row, column)) cells.push({ row, column });
    }
  }
  return cells;
}

function expectSizes(cells, expected, description) {
  const actual = findFallingSections(cells).map((section) => section.length).sort((a, b) => a - b);
  if (actual.join(",") !== expected.join(",")) {
    throw new Error(`${description}: expected [${expected}], got [${actual}]`);
  }
}

expectSizes(grid(5, 6), [], "intact target remains supported");
expectSizes(grid(5, 6, (row) => row !== 2), [12], "a completely cut-off layer falls");
expectSizes(grid(5, 6, (row, column) => row !== 1 || column === 2), [19], "a large section on one cell falls");
expectSizes(grid(5, 6, (row, column) => row !== 1 || column === 2 || column === 3), [20], "a large section on two cells falls");
expectSizes(grid(5, 6, (row, column) => row !== 1 || [1, 2, 3].includes(column)), [], "three supports keep the section up");
expectSizes(grid(3, 5, (row, column) => row === 0 || (row === 2 && column !== 2)), [2, 2], "separate unsupported sections fall");
expectSizes(grid(2, 3, (row, column) => column === 1), [], "a small section on one cell stays supported");
expectSizes(grid(1, 5), [], "grounded pieces remain");
expectSizes([], [], "empty target remains empty");
