require("sucrase/register");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { exampleCarousel, parseCarousel } = require("../web/lib/carousel.ts");
const { cardLayout, wrapCardText } = require("../web/carousel/Card.tsx");
const { zipFiles } = require("../web/carousel/export.ts");
(async () => {
  for (const count of [3, 5])
    for (const mode of ["text", "story"])
      for (const style of ["editorial", "bold", "minimal"])
        for (const format of ["portrait", "square"]) {
          const plan = exampleCarousel(count, mode, style, format);
          assert.equal(plan.cards.length, count);
          const parsed = parseCarousel(
            JSON.stringify(plan),
            count,
            mode,
            style,
            format,
          );
          assert.equal(
            parsed.cards.at(-1).headline,
            plan.cards.at(-1).headline,
          );
          for (let i = 0; i < count; i++) {
            const l = cardLayout(plan, i);
            assert.equal(
              l.overflow,
              false,
              JSON.stringify({ count, mode, style, format, i, l }),
            );
            assert.ok(l.size >= 48);
          }
        }
  assert.throws(() =>
    parseCarousel('{"cards":[]}', 3, "story", "editorial", "portrait"),
  );
  assert.ok(wrapCardText("W".repeat(300), 850, 90).length > 1);
  const long = exampleCarousel(3, "story", "editorial", "square");
  long.cards[0].description = "A long description ".repeat(100);
  assert.equal(cardLayout(long, 0).overflow, true);
  const zip = zipFiles([
    {
      name: "card-01.txt",
      bytes: new TextEncoder().encode("carousel export verified"),
    },
  ]);
  fs.mkdirSync("outputs/carousel-tests", { recursive: true });
  fs.writeFileSync(
    "outputs/carousel-tests/test.zip",
    Buffer.from(await zip.arrayBuffer()),
  );
  console.log(
    "Carousel: 24 count/mode/style/format combinations, safe text layout, malformed output and ZIP fixture passed.",
  );
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});

const { resizeCarousel } = require("../web/lib/carousel.ts");
const five = exampleCarousel(5, "story", "editorial", "portrait");
const three = resizeCarousel(five, 3);
assert.deepEqual(three.cards, [five.cards[0], five.cards[2], five.cards[4]]);
const expanded = resizeCarousel(three, 5);
assert.equal(expanded.cards[0].headline, three.cards[0].headline);
assert.equal(expanded.cards[4].headline, three.cards[2].headline);
assert.equal(cardLayout(expanded, 1).overflow, true);
