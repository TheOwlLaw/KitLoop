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
  lastPull = "";
  el("priority").value = "total";
  const stock = [18, 18, 36, 12, 12];
  const recipe = [
    [1, 1, 0],
    [1, 0, 1],
    [1, 1, 1],
    [0, 0, 1],
    [0, 1, 0],
  ];
  el("inventory").innerHTML = items
    .map(
      (name, i) =>
        '<article><div class="art">' +
        icons[i] +
        "</div><b>" +
        name +
        "</b>" +
        stepper(name, stock[i], 999, "stock") +
        '<small><span id="used' +
        i +
        '"></span> used · <span id="left' +
        i +
        '"></span> left</small></article>',
    )
    .join("");
  el("requests").innerHTML = names
    .map(
      (name, i) =>
        "<article><b>" +
        name +
        "</b>" +
        stepper(name + " requests", 12, 200, "request") +
        "</article>",
    )
    .join("");
  el("recipes").innerHTML = table(
    ["Item", ...names],
    items.map((name, i) => [
      name,
      ...names.map((kit, k) =>
        field(kit + " " + name, recipe[i][k], 20, "recipe"),
      ),
    ]),
  );
  el("mode").textContent = "Example drive · Fictional counts";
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
  document.querySelector(".results").hidden = !!error;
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
  el("comparison").innerHTML = [
    ["In order", first],
    ["Most kits", plan(stock, requests, recipes, false).counts],
    ["Balanced", plan(stock, requests, recipes, true).counts],
  ]
    .map(
      ([method, parts]) =>
        '<div class="method"><div class="row"><b>' +
        method +
        "</b><b>" +
        sum(parts) +
        ' kits</b></div><div class="segments">' +
        parts
          .map(
            (n) =>
              '<i style="width:' + (100 * n) / (sum(requests) || 1) + '%"></i>',
          )
          .join("") +
        "</div><small>" +
        parts.map((n, i) => names[i] + " " + n).join(" · ") +
        "</small></div>",
    )
    .join("");
  const gain = total - sum(first);
  el("score").innerHTML =
    "<small>Ready to pack</small><div><b>" +
    total +
    "</b> / " +
    sum(requests) +
    " kits</div><p>" +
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
  document
    .querySelectorAll(".track")
    .forEach((t, i) =>
      t.style.setProperty("--unit", 100 / Math.min(40, requests[i] || 1) + "%"),
    );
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
  showPackingTasks(rows, counts);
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
let lastPull = "";
function showPackingTasks(rows, counts) {
  const key = JSON.stringify(rows.map((row) => row.slice(1, 4)));
  if (key === lastPull) return;
  lastPull = key;
  const board = el("tasks");
  board.innerHTML = names
    .map((name, k) => {
      const supplies = rows
        .map((row, i) =>
          row[k + 1]
            ? '<label><input type="checkbox" aria-label="' +
              name +
              " " +
              quantity(row[k + 1], row[0]) +
              '">' +
              icons[i] +
              "<span>" +
              quantity(row[k + 1], row[0]) +
              "</span></label>"
            : "",
        )
        .join("");
      return (
        "<section><h3>" +
        name +
        " · " +
        counts[k] +
        (counts[k] === 1 ? " kit" : " kits") +
        "</h3>" +
        (supplies || "<small>No kits to pack</small>") +
        "</section>"
      );
    })
    .join("");
  board.onchange = () => {
    const n = board.querySelectorAll("input").length,
      done = board.querySelectorAll(":checked").length;
    el("progress").textContent = !n
      ? "No supplies to pull yet."
      : n === done
        ? "All supplies pulled. Ready to assemble."
        : done + " of " + n + " supply lines checked";
  };
  board.onchange();
}

const icons = [
  '<g transform="rotate(-14 40 40)"><rect x="18" y="13" width="46" height="59" rx="5" fill="#fff"/><rect x="18" y="9" width="46" height="58" rx="5" fill="#9783ff"/><path d="M26 10v56M15 18h6m-6 9h6m-6 9h6m-6 9h6m-6 9h6"/><path fill="#fffdf4" d="M32 21h25v15H32z"/><path d="M37 28h14"/></g>',
  '<g transform="rotate(9 40 40)"><path d="M8 60V16h23l6 6h32v38Z" fill="#f89043"/><path fill="#fff" d="M14 24h50v27H14z"/><path d="M8 61l6-29h61l-7 29Z" fill="#ffcf51"/><path d="M22 40h17"/></g>',
  '<g transform="rotate(34 40 40)"><path fill="#ffb84c" d="M23 17h13v48H23z"/><path fill="#ff9075" d="M44 12h13v48H44z"/><path fill="#ffe2bc" d="M23 17l6-12 7 12zM44 60h13l-7 12z"/><path d="M29 18v38m21-35v39M23 57h13m8-37h13"/><path fill="#fff" d="M23 58h13v8H23zm21-46h13v8H44z"/></g>',
  '<g transform="rotate(40 40 40)"><rect x="27" y="5" width="26" height="70" rx="3" fill="#73cfb2"/><path d="M27 13h11m-11 6h6m-6 6h6m-6 6h11m-11 6h6m-6 6h6m-6 6h11m-11 6h6m-6 6h6m-6 6h11"/><circle cx="46" cy="13" r="2" fill="#fff"/></g>',
  '<g transform="rotate(-31 40 40)"><path d="M11 30l9-8h51v28l-9 8H11z" fill="#ff917e"/><path d="M11 30h51l9-8m-9 8v28" fill="none"/><path d="M25 30l9-8h23l-9 8v28H25z" fill="#fffaf0"/><path d="M25 30h23M32 38h9m-9 5h6"/></g>',
].map(
  (d) =>
    '<svg viewBox="0 0 80 80" stroke="#23233e" stroke-width="2.4" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">' +
    d +
    "</svg>",
);
function stepper(label, n, max, type) {
  return (
    '<div class="step"><button data-step="-1" aria-label="Decrease ' +
    label +
    '">−</button>' +
    field(label, n, max, type) +
    '<button data-step="1" aria-label="Increase ' +
    label +
    '">+</button></div>'
  );
}
document.querySelector(".grid").addEventListener("click", (e) => {
  const btn = e.target.closest("[data-step]");
  if (!btn) return;
  const input = btn.parentElement.querySelector("input");
  if (btn.dataset.step === "1") input.stepUp();
  else input.stepDown();
  input.dispatchEvent(new Event("input", { bubbles: true }));
});
el("open").onclick = () => el("intake").showModal();
el("close").onclick = () => el("intake").close();

example();
