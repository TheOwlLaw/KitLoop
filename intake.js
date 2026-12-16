function resetReview() {
  el("preview").textContent = "";
  el("review").replaceChildren();
  el("apply").hidden = true;
  el("feedback").textContent = "Check every match before adding stock.";
}
el("note").oninput = resetReview;
el("reset").addEventListener("click", () => {
  el("note").value = el("note").defaultValue;
  resetReview();
});
el("clear").addEventListener("click", () => {
  el("note").value = "";
  resetReview();
});
el("sort").onclick = () => {
  resetReview();
  const lines = el("note")
    .value.split(/\n/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (!lines.length || lines.length > 40) {
    el("feedback").textContent = "Enter between 1 and 40 lines.";
    return;
  }
  let skipped = 0;
  for (const line of lines) {
    const match = line.match(/^([1-9]\d{0,2})\s+(.*)$/);
    const { label, phrase } = match ? classify(match[2], true) : { label: -1 };
    const row = document.createElement("div");
    const text = document.createElement("span");
    text.textContent = line;
    const select = document.createElement("select");
    select.setAttribute("aria-label", "Category for " + line);
    select.add(new Option("Skip item", "-1"));
    items.forEach((name, i) => select.add(new Option(name, String(i))));
    select.value = String(label);
    const count = document.createElement("input");
    count.type = "number";
    count.min = 1;
    count.max = 999;
    count.value = match?.[1] || "";
    count.setAttribute("aria-label", "Quantity for " + line);
    const reason = document.createElement("small");
    reason.textContent =
      label < 0
        ? "Uncertain · skipped by default"
        : "Closest example: “" + phrase + "” · Verify before adding";
    if (label < 0) skipped++;
    row.append(text, select, count, reason);
    el("review").append(row);
  }
  el("feedback").textContent =
    lines.length -
    skipped +
    " suggested · " +
    skipped +
    " skipped. Edit any match below.";
  el("apply").hidden = false;
  previewDonation();
};
el("apply").onclick = () => {
  const stock = inputs("stock");
  const totals = values("stock");
  let added = 0;
  for (const row of el("review").children) {
    const index = Number(row.querySelector("select").value);
    if (index < 0) continue;
    const count = row.querySelector("input");
    if (!count.value || !count.validity.valid) {
      el("feedback").textContent =
        "Each included item needs a whole quantity from 1 to 999.";
      count.focus();
      return;
    }
    totals[index] += count.valueAsNumber;
    added += count.valueAsNumber;
  }
  if (
    !added ||
    totals.some((n) => !Number.isInteger(n) || n < 0 || n > 999) ||
    stock.some((input) => !input.validity.valid)
  ) {
    el("feedback").textContent =
      "Include at least one item and keep each supply total between 0 and 999.";
    return;
  }
  stock.forEach((input, i) => (input.value = totals[i]));
  resetReview();
  el("note").value = "";
  el("mode").textContent = "Custom drive · unsaved";
  render();
  el("feedback").textContent =
    "Added " + added + " items. Packing plan updated.";
};

function previewDonation() {
  const out = el("preview");
  out.textContent = "";
  if (el("apply").hidden || el("error").textContent) return;
  const stock = values("stock"),
    proposed = stock.slice(),
    requests = values("request"),
    cells = values("recipe");
  const recipes = items.map((_, i) => cells.slice(i * 3, i * 3 + 3));
  for (const row of el("review").children) {
    const i = Number(row.querySelector("select").value);
    if (i < 0) continue;
    const field = row.querySelector("input");
    if (
      !field.validity.valid ||
      !field.value ||
      (proposed[i] += field.valueAsNumber) > 999
    ) {
      out.textContent =
        "Check quantities. Each supply total must be 999 or less.";
      return;
    }
  }
  const before = plan(
      stock,
      requests,
      recipes,
      el("priority").value === "balance",
    ).total,
    after = plan(
      proposed,
      requests,
      recipes,
      el("priority").value === "balance",
    ).total;
  out.textContent =
    "With these items: " +
    before +
    " → " +
    after +
    " complete kits (" +
    (after - before ? "+" + (after - before) : "no change") +
    ").";
}
el("review").addEventListener("input", previewDonation);
document.querySelector(".grid").addEventListener("input", previewDonation);
el("apply").addEventListener("click", () => {
  if (!el("apply").hidden) return;
  el("intake").close();
  el("notice").textContent = el("feedback").textContent;
  setTimeout(() => (el("notice").textContent = ""), 3500);
});
