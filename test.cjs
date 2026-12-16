const plan = require("./solver.js");
const assert = require("node:assert/strict");
let seed = 42;
function random(limit) {
  seed = (1664525 * seed + 1013904223) >>> 0;
  return seed % limit;
}
for (let trial = 0; trial < 1000; trial++) {
  const stock = Array.from({ length: 5 }, () => random(16));
  const requests = Array.from({ length: 3 }, () => random(8));
  const recipes = stock.map((_, i) =>
    requests.map((_, k) => (i === k ? 1 : random(3))),
  );
  const result = plan(stock, requests, recipes);
  let fairShare = -1,
    fairTotal = -1;
  let total = -1,
    coverage = -1;
  for (let a = 0; a <= requests[0]; a++)
    for (let b = 0; b <= requests[1]; b++)
      for (let c = 0; c <= requests[2]; c++) {
        if (recipes.some(([x, y, z], i) => a * x + b * y + c * z > stock[i]))
          continue;
        const fraction = Math.min(
          ...[a, b, c].map((n, k) => (requests[k] ? n / requests[k] : 1)),
        );
        if (
          fraction > fairShare ||
          (fraction === fairShare && a + b + c > fairTotal)
        ) {
          fairShare = fraction;
          fairTotal = a + b + c;
        }
        if (a + b + c > total) {
          total = a + b + c;
          coverage = fraction;
        } else if (a + b + c === total) coverage = Math.max(coverage, fraction);
      }
  const fair = plan(stock, requests, recipes, true);
  assert.equal(fair.coverage, fairShare);
  assert.equal(fair.total, fairTotal);
  assert.equal(result.total, total);
  assert.equal(result.coverage, coverage);
  result.left.forEach((left, i) =>
    assert.equal(
      left,
      stock[i] - recipes[i].reduce((s, v, k) => s + v * result.counts[k], 0),
    ),
  );
}
console.log("1,000 exhaustive comparisons passed");
const classify = require("./classifier.js");
const checks = [
  ["spiral exercise book", 0],
  ["notebok", 0],
  ["math notebook", 0],
  ["blue folders", 1],
  ["two-pocket file", 1],
  ["pencils", 2],
  ["rulers", 3],
  ["erasers", 4],
  ["pencil case", -1],
  ["lunch bags", -1],
  ["broken ruler", -1],
  ["pencils and folders", -1],
  ["erasor", -1],
  ["", -1],
];
for (const [phrase, expected] of checks)
  assert.equal(classify(phrase), expected, phrase);
console.log("14 phrase regression checks passed");
