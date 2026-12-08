import { selectBlastPieces } from "../src/blast.js";

const pieces = ["direct", "near", "edge", "wide", "outside"].map((piece, index) => ({
  piece,
  blastDistance: [0.01, 0.25, 0.49, 0.81, 1.21][index],
}));
const directlyHit = new Set(["direct"]);

function expectSelection(radius, limit, expected) {
  const actual = selectBlastPieces(pieces, radius, limit, directlyHit).map(({ piece }) => piece);
  if (actual.join(",") !== expected.join(",")) {
    throw new Error(`Expected blast selection [${expected}], got [${actual}]`);
  }
}

expectSelection(0.7, 2, ["near", "edge"]);
expectSelection(1, 3, ["near", "edge", "wide"]);
expectSelection(0.3, 3, []);
expectSelection(1, 0, []);
