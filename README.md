# KitLoop | AI for Sustainability & Equitable Futures

[Try the live planner](https://theowllaw.github.io/KitLoop/). Choose **Add donation**, then **Review matches** to sort a fictional donation note. Check the two matches and leave lunch bags skipped. Adding the reviewed items takes the plan from 30 to 31 kits.

## How intake works

The classifier fits an inverse-document-frequency vocabulary to the labeled English phrases in classifier.js. Each description is represented by overlapping groups of three characters. The nearest example by cosine similarity suggests a category. A score below 0.48 or a margin below 0.13 triggers abstention. These thresholds are heuristics. A separate check skips some mixed, damaged or packaged items. Quantities are parsed from leading digits, never inferred from the similarity score.

Volunteers inspect and correct each row before anything enters stock. Unfamiliar languages, ambiguous products and descriptions of condition can cause errors. Skip uncertain items and verify donations physically. Use one item per line and omit personal details. The 14 phrase tests are regression checks, not an accuracy estimate. A pilot should measure corrections and skipped items on new notes alongside distribution outcomes.

A school supply drive has enough pencils, but two classes need the same folders. Which kits should volunteers pack first?

Open index.html in a browser. No server, sign-in, network connection or student information is required. The example uses fictional counts. Reloading clears changes. Check off each supply in the packing list. Checks reset when packing quantities change or the page reloads. Use Download CSV to keep a packing list. The bundled Plus Jakarta Sans font is distributed under the SIL Open Font License (see FONT-LICENSE.txt).

## Try the prototype

1. Compare packing 12 Study, 6 Writing and 6 Design kits in request order with the recommended 6, 12 and 12. The same stock fills 30 requests instead of 24. Six Study requests remain unfilled.
2. Increase both notebooks and folders from 18 to 19. The total rises to 31. Adding only one of these items leaves the total at 30.
3. Edit kit contents to match your drive, enter counts, and print the pull list. Inspect the class breakdown before distributing.

## Method and limits

The planner enumerates feasible counts for Study and Writing and computes the maximum Design count that fits each pair. A smaller final count could never improve the total for that pair. By default, ties favor the highest minimum fraction served across groups with demand. Select Balanced coverage to maximize the minimum share first and use total kits as the tie-breaker. On the fictional drive, this yields 9/9/9 instead of 6/12/12. Coverage is measured by kit type, not individual need. The donation prompt holds existing allocations fixed. The tool assumes usable, interchangeable supplies within five categories and three kit types. It does not decide individual priority.

Run node test.cjs to compare the optimized search with exhaustive enumeration on 1,000 seeded cases. This tests allocation arithmetic. A school pilot would compare complete kits, volunteer minutes and unused supplies for the same starting inventory, then record how many kits actually reach students.

## Credits

The US EPA recommends checking existing school supplies before buying replacements (https://www.epa.gov/recycle/what-you-can-do). All example quantities are synthetic. KitLoop was built with OpenAI Codex, which generated the concept, code, illustration, tests, and project write-up. No outside datasets or runtime libraries are required.

## What can go wrong

Run `node evaluate.cjs` to reproduce the 45 synthetic English examples. Before expanding the review rules, the model suggested five unsuitable donations, including a notebook computer and eraser caps. These became regression cases. On this same set after the change, 23 of 30 supported phrases received correct suggestions, seven required review and all 15 unsupported or ambiguous descriptions were skipped. This is a development check, not an independent accuracy estimate. Test with unseen, anonymous notes before using this at a school. A skipped item can be assigned manually.

Run `node test.cjs` to check both priorities against exhaustive search on the same 1,000 seeded examples. Neither strategy measures individual need. Volunteers decide which plan to use.

## Does the intake model help?

Run `node benchmark.cjs`. These 56 synthetic English descriptions were written after the first 45 examples, with the classifier frozen at cc3ff17. The baseline looks for exactly one of the five category names in singular or plural form. It does not use synonyms or condition rules. The comparison tests the whole intake classifier, so it cannot isolate the effect of machine learning from the rules.

| Method | Correct suggestions | Wrong suggestions | Usable items skipped | Appropriate skips |
| --- | ---: | ---: | ---: | ---: |
| Category keyword | 23 | 13 | 16 | 4 |
| KitLoop at cc3ff17 | 29 | 7 | 11 | 9 |

Both methods made 36 suggestions. KitLoop made six fewer mistakes, but still confused accessories such as a pencil holder with usable supplies. A volunteer must check the physical item. The test labels reflect the five kit categories, including the assumption that pencil rubbers are erasers. The examples are intentionally difficult and written with knowledge of the model. They cannot predict performance at a real school.

