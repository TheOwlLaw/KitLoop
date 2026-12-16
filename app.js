const el = (id) => document.getElementById(id);
const items = ["Notebooks", "Folders", "Pencils", "Rulers", "Erasers"];
const names = ["Study", "Writing", "Design"];
function quantity(count, item) {
  const noun = count === 1 ? item.slice(0, -1) : item;
  return count + " " + noun.toLowerCase();
}
const sum = (arr) => arr.reduce((a, b) => a + b, 0);
const table = (heads, rows) =>
  "<table><thead><tr>" +
  heads.map((h) => '<th scope="col">' + h + "</th>").join("") +
  "</tr></thead><tbody>" +
  rows
    .map(
      ([name, ...cells]) =>
        '<tr><th scope="row">' +
        name +
        "</th>" +
        cells.map((c) => "<td>" + c + "</td>").join("") +
        "</tr>",
    )
    .join("") +
  "</tbody></table>";
function field(label, value, max, group) {
  return (
    '<input type="number" aria-label="' +
    label +
    '" class="' +
    group +
    '" min="0" max="' +
    max +
    '" required value="' +
    value +
    '">'
  );
}
function example() {
  el("priority").value = "total";
  const stock = [18, 18, 36, 12, 12];
  const recipe = [
    [1, 1, 0],
    [1, 0, 1],
    [1, 1, 1],
    [0, 0, 1],
    [0, 1, 0],
  ];
  el("inventory").innerHTML = table(
    ["Item", "Available", "Used", "Left"],
    items.map((name, i) => [
      name,
      field(name, stock[i], 999, "stock"),
      '<span id="used' + i + '"></span>',
      '<span id="left' + i + '"></span>',
    ]),
  );
  el("requests").innerHTML = table(names, [
    names.map((name, i) => field(name + " requests", 12, 200, "request")),
  ]);
  el("recipes").innerHTML = table(
    ["Item", ...names],
    items.map((name, i) => [
      name,
      ...names.map((kit, k) =>
        field(kit + " " + name, recipe[i][k], 20, "recipe"),
      ),
    ]),
  );
  el("mode").textContent = "Example school drive · fictional counts";
  render();
}
const inputs = (group) => Array.from(document.querySelectorAll("." + group));
const values = (group) => inputs(group).map((input) => input.valueAsNumber);
let report;
function render() {
  const stock = values("stock"),
    requests = values("request"),
    cells = values("recipe");
  const recipes = items.map((_, i) => cells.slice(i * 3, i * 3 + 3));
  const invalid = document.querySelector(".grid input:invalid");
  const error = invalid
    ? "Use whole numbers from 0 to " +
      invalid.max +
      " for " +
      invalid.getAttribute("aria-label") +
      "."
    : names.some((_, k) => !recipes.some((row) => row[k]))
      ? "Each kit needs at least one item."
      : "";
  el("error").textContent = error;
  el("sheet").hidden = !!error;
  el("print").disabled = !!error;
  document.querySelector(".hero").parentElement.hidden = !!error;
  items.forEach((_, i) => {
    el("used" + i).textContent = el("left" + i).textContent = "—";
  });
  if (error) return;
  const balanced = el("priority").value === "balance";
  const { counts, total, first, left, coverage } = plan(
    stock,
    requests,
    recipes,
    balanced,
  );
  el("explain").textContent = sum(requests)
    ? (balanced
        ? "Prioritize the least-served group."
        : "Pack as many kits as possible.") +
      " Lowest coverage: " +
      Math.floor(coverage * 100) +
      "%."
    : "Add requests to compare plans.";
  el("comparison").innerHTML =
    table(
      ["Method", ...names, "Total"],
      [
        ["In order", ...first, sum(first)],
        ["KitLoop", ...counts, total],
      ],
    ) +
    "<p>Check which classrooms get fewer kits before packing. Try both priorities to compare the trade-off.</p>";
  const gain = total - sum(first);
  el("score").innerHTML =
    "<small>Kits ready to pack</small><div><b>" +
    total +
    "</b> / " +
    sum(requests) +
    " requested</div><p>" +
    (gain
      ? (gain > 0 ? "+" : "") + gain + " vs. packing in order"
      : "Packing in order also fills " + total) +
    " · " +
    (sum(stock) - sum(left)) +
    " items allocated</p>";
  const lines = [];
  el("kits").innerHTML = names
    .map((name, k) => {
      const contents = items
        .flatMap((item, i) =>
          recipes[i][k] ? [quantity(recipes[i][k], item)] : [],
        )
        .join(", ");
      lines.push(name + " × " + counts[k]);
      return (
        '<div class="kit"><div class="row"><b>' +
        name +
        "</b><span>" +
        counts[k] +
        " of " +
        requests[k] +
        '</span></div><div class="track"><div class="fill" style="width:' +
        (requests[k] ? (100 * counts[k]) / requests[k] : 0) +
        '%"></div></div><small>Per kit · ' +
        contents +
        "</small></div>"
      );
    })
    .join("");
  const options = names
    .flatMap((name, k) => {
      if (counts[k] >= requests[k]) return [];
      const need = recipes.map((row, i) => Math.max(0, row[k] - left[i]));
      return [{ name, need }];
    })
    .sort((a, b) => sum(a.need) - sum(b.need));
  const next = options[0];
  const ask = next
    ? "For one more " +
      next.name +
      " kit, collect " +
      items
        .flatMap((name, i) =>
          next.need[i] ? [quantity(next.need[i], name)] : [],
        )
        .join(" and ") +
      "."
    : total
      ? "All requests filled. Set leftovers aside for the next drive."
      : "Add classroom requests to start planning.";
  el("tip").innerHTML =
    "<b>" +
    (next ? "Next donation request" : "Drive status") +
    "</b><p>" +
    ask +
    "</p>";
  const rows = items.map((name, i) => {
    el("used" + i).textContent = stock[i] - left[i];
    el("left" + i).textContent = left[i];
    return [
      name,
      ...counts.map((n, k) => n * recipes[i][k]),
      stock[i] - left[i],
      left[i],
    ];
  });
  const heads = ["Pull from stock", ...names, "Total", "Left"];
  el("summary").textContent =
    el("mode").textContent +
    " · " +
    el("priority").selectedOptions[0].text +
    " · " +
    lines.join(" · ");
  el("list").innerHTML = table(heads, rows);
  el("check").textContent =
    ask +
    "  Packing in order would fill " +
    first.join(" / ") +
    " kits respectively.";
  report = [
    [el("mode").textContent, el("priority").selectedOptions[0].text],
    ["Kit", ...names],
    ["Requested", ...requests],
    ["Pack", ...counts],
    ["In order", ...first],
    heads,
    ...rows,
    [ask],
  ];
}
document.querySelector(".grid").addEventListener("input", () => {
  el("mode").textContent = "Custom drive · unsaved";
  render();
});
el("priority").onchange = () => {
  render();
  previewDonation();
};
el("clear").onclick = () => {
  document
    .querySelectorAll(".stock,.request")
    .forEach((input) => (input.value = 0));
  el("mode").textContent = "Custom drive · unsaved";
  render();
};
el("reset").onclick = example;
el("print").onclick = () => window.print();
el("download").onclick = () => {
  const csv = report
    .map((row) => row.map((value) => '"' + value + '"').join(","))
    .join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  a.download = "KitLoop-packing-list.csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};
example();
