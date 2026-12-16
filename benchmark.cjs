const classify = require("./classifier.js");
// Fixed before running. Five groups of usable supplies, then items needing review.
const groups = [
  [
    "college ruled notebook",
    "unused composition book",
    "spiral notebooks",
    "lined journals",
    "exercise books",
    "notebook 80 pages",
    "writing pads",
    "red notbook",
  ],
  [
    "yellow folder",
    "paper folders",
    "duotang with prongs",
    "report cover blue",
    "plastic folders",
    "single file folder",
    "two pocket files",
    "green fol der",
  ],
  [
    "sharpened pencil",
    "graphite HB pencil",
    "No 2 pencils",
    "wooden pencil",
    "HBs",
    "mechanical pencils 0.7mm",
    "penc il",
    "unused pencils",
  ],
  [
    "clear plastic ruler",
    "metric measuring stick",
    "wood rulers",
    "straightedge 30cm",
    "12 inch ruler",
    "centimetre rules",
    "school ruler",
    "metal straightedges",
  ],
  [
    "pink erasers large",
    "soft eraser",
    "white vinyl erasers",
    "unused rubber eraser",
    "pencil rubbers",
    "eraser pink",
    "block erasers",
    "erasr",
  ],
  [
    "notebook sleeve",
    "folder stickers",
    "pencil holder",
    "ruler stencil combo",
    "eraser dust",
    "pencil tin",
    "ruler snapped in half",
    "soaked notebooks",
    "folders with tears",
    "pencils with broken tips",
    "pencil grips",
    "ruled paper",
    "empty folder box",
    "felt pens",
    "pencil and eraser",
    "bottle of glue",
  ],
];
const names = ["notebook", "folder", "pencil", "ruler", "eraser"];
function keyword(text) {
  const matches = names
    .map((name, i) =>
      new RegExp("\\b" + name + "s?\\b", "i").test(text) ? i : -1,
    )
    .filter((i) => i >= 0);
  return matches.length === 1 ? matches[0] : -1;
}
for (const [name, predict] of Object.entries({ keyword, KitLoop: classify })) {
  let correct = 0,
    wrong = 0,
    missed = 0,
    withheld = 0;
  const errors = [];
  groups.forEach((phrases, i) =>
    phrases.forEach((text) => {
      const expected = i === 5 ? -1 : i;
      const output = predict(text);
      if (output < 0) expected < 0 ? withheld++ : missed++;
      else if (output === expected) correct++;
      else {
        wrong++;
        errors.push(text);
      }
    }),
  );
  console.log(name, { correct, wrong, missed, withheld }, errors);
}
