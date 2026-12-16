const classify = require("./classifier.js");
// Synthetic challenge set kept separate from training. -1 means manual review.
const groups = [
  [
    "blue spiral notebook",
    "lined exercise books",
    "composition notebooks",
    "small journal",
    "graph paper pad",
    "noteboks",
  ],
  [
    "red file folders",
    "pocket folders",
    "duotangs",
    "plastic document wallet",
    "report covers",
    "two-pocket folders",
  ],
  [
    "HB pencils",
    "graphite pencils",
    "wood pencils",
    "mechanical pencils",
    "No. 2 pencil",
    "pencills",
  ],
  [
    "30 cm rulers",
    "clear ruler",
    "wooden ruler",
    "metric rulers",
    "straight edge",
    "rular",
  ],
  [
    "pink eraser",
    "erasers white",
    "rubber erasers",
    "vinyl erasers",
    "pencil erasers",
    "small eraser",
  ],
  [
    "notebook computer",
    "pencil sharpener",
    "pencil crayons",
    "broken pencils",
    "folder labels",
    "ruler set",
    "eraser caps",
    "pack of folders",
    "pens",
    "sticky notes",
    "used up notebook",
    "bag of erasers",
    "pencils + rulers",
    "scissors",
    "empty pencil box",
  ],
];
let right = 0,
  wrong = 0,
  skipped = 0,
  withheld = 0;
groups.forEach((phrases, i) =>
  phrases.forEach((phrase) => {
    const label = classify(phrase),
      expected = i === 5 ? -1 : i;
    if (label < 0) expected < 0 ? withheld++ : skipped++;
    else if (label === expected) right++;
    else {
      wrong++;
      console.log("Incorrect suggestion:", phrase, label);
    }
  }),
);
console.log({ right, wrong, skipped, withheld });
