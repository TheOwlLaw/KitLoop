// Character trigrams make nearby spellings share features. The nearest training
// phrase supplies a label only when it clearly beats competing categories.
const training = [
  [
    "notebook",
    "exercise book",
    "spiral bound notebook",
    "composition book",
    "lined journal",
    "writing pad",
    "cahier",
  ],
  [
    "folder",
    "two pocket file",
    "paper folder",
    "duotang",
    "file folder",
    "document wallet",
    "report cover",
  ],
  [
    "pencil",
    "graphite pencil",
    "mechanical pencil",
    "HB writing pencil",
    "number two pencil",
    "wooden pencils",
  ],
  [
    "ruler",
    "metric ruler",
    "straightedge",
    "measuring stick",
    "plastic ruler",
    "centimetre rule",
  ],
  [
    "eraser",
    "rubber eraser",
    "pencil rubber",
    "pink erasers",
    "white vinyl eraser",
    "rubber",
  ],
];
function features(text) {
  const chars =
    " " +
    text
      .toLowerCase()
      .replace(/[^a-z]+/g, " ")
      .trim() +
    " ";
  const grams = new Set();
  for (let i = 0; i < chars.length - 2; i++) grams.add(chars.slice(i, i + 3));
  return grams;
}
const examples = training.flatMap((phrases, label) =>
  phrases.map((phrase) => ({ phrase, label, grams: features(phrase) })),
);
const weights = new Map();
for (const sample of examples)
  for (const gram of sample.grams)
    weights.set(gram, (weights.get(gram) || 0) + 1);
function weight(gram) {
  return 1 + Math.log((examples.length + 1) / (1 + (weights.get(gram) || 0)));
}
function norm(grams) {
  return Math.sqrt([...grams].reduce((s, g) => s + weight(g) ** 2, 0));
}
function classify(text, explain = false) {
  const grams = features(text);
  const scores = examples
    .map(({ phrase, label, grams: ref }) => {
      let dot = 0;
      for (const gram of ref) if (grams.has(gram)) dot += weight(gram) ** 2;
      return { label, phrase, score: dot / (norm(grams) * norm(ref) || 1) };
    })
    .sort((a, b) => b.score - a.score);
  const best = scores[0];
  const other = scores.find((s) => s.label !== best.label);
  const reject =
    best.score < 0.48 ||
    best.score - other.score < 0.13 ||
    /\b(computers?|laptops?|labels?|sets?|caps?|used up|torn|sharpeners?|crayons?|refills?|case|cases|bag|bags|broken|empty|damaged|pack|packs|box|boxes|and|or|no|without)\b|[+&,]/i.test(
      text,
    );
  if (explain) return { label: reject ? -1 : best.label, phrase: best.phrase };
  return reject ? -1 : best.label;
}
if (typeof module !== "undefined") module.exports = classify;
