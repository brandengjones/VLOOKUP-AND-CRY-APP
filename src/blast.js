export function selectBlastPieces(candidates, radius, limit, directlyHit) {
  const radiusSquared = radius ** 2;
  return candidates
    .filter(({ piece, blastDistance }) => !directlyHit.has(piece)
      && blastDistance <= radiusSquared + Number.EPSILON * Math.max(1, radiusSquared))
    .sort((a, b) => a.blastDistance - b.blastDistance)
    .slice(0, limit);
}
