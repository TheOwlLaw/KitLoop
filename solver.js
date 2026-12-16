// Each column represents one kind of kit. Counts are bounded by the school requests.
function plan(stock, requests, recipes, balanced = false) {
  function capacity(left, kit) {
    const limits = recipes.map((row, i) =>
      row[kit] ? Math.floor(left[i] / row[kit]) : Infinity,
    );
    return Math.min(requests[kit], ...limits);
  }
  const take = (left, kit, n) => left.map((v, i) => v - recipes[i][kit] * n);
  let remaining = [...stock];
  const first = requests.map((_, k) => {
    const count = capacity(remaining, k);
    remaining = take(remaining, k, count);
    return count;
  });
  let best = { total: -1 };
  for (let a = 0; a <= capacity(stock, 0); a++) {
    const afterA = take(stock, 0, a);
    for (let b = 0; b <= capacity(afterA, 1); b++) {
      const afterB = take(afterA, 1, b);
      const c = capacity(afterB, 2);
      const counts = [a, b, c];
      const total = a + b + c;
      const coverage = Math.min(
        ...counts.map((n, i) => (requests[i] ? n / requests[i] : 1)),
      );
      if (
        best.total < 0 ||
        (balanced
          ? coverage > best.coverage ||
            (coverage === best.coverage && total > best.total)
          : total > best.total ||
            (total === best.total && coverage > best.coverage))
      ) {
        best = { counts, total, coverage, left: take(afterB, 2, c), first };
      }
    }
  }
  return best;
}
if (typeof module !== "undefined") module.exports = plan;
