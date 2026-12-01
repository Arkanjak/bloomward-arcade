// A tiny seeded random source so staged screenshot scenes render the
// same field every time, while live play reseeds per run.

export function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  function next() {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    state >>>= 0;
    return state / 4294967296;
  }
  function range(min, max) {
    return min + next() * (max - min);
  }
  function pick(list) {
    return list[Math.floor(next() * list.length)];
  }
  return { next, range, pick };
}

export function runSeed() {
  return (Date.now() % 2147483647) || 7;
}
