// Usage: Builds the small, normalized Foundations Play Booster snapshot consumed by the React app.
import { mkdir, readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import path from "node:path";

const scriptDirectory = path.dirname(fileURLToPath(import.meta.url));
const sourcePath = path.resolve(
  scriptDirectory,
  "../../src/data/mtg/sets/fdn.json",
);
const outputPath = path.resolve(
  scriptDirectory,
  "../public/data/mtg/fdn-play-booster.json",
);
const specialGuestUrl =
  "https://api.scryfall.com/cards/search?q=set%3Aspg%20cn%3E%3D74%20cn%3C%3D83&unique=prints";

const commonDualCollectorNumbers = new Set([
  "259",
  "260",
  "261",
  "263",
  "265",
  "266",
  "268",
  "269",
  "270",
  "271",
]);

/** Reads the root reference cache and fetches the ten SPG cards tied to Foundations. */
async function loadSourceCards() {
  const cachedSet = JSON.parse(await readFile(sourcePath, "utf8"));
  const response = await fetch(specialGuestUrl, {
    headers: {
      Accept: "application/json",
      "User-Agent": "PackCrackerReact/0.1",
    },
  });

  if (!response.ok) {
    throw new Error(
      `Special Guest data request failed (${response.status} ${response.statusText}).`,
    );
  }

  const specialGuests = await response.json();

  if (!Array.isArray(cachedSet.cards) || !Array.isArray(specialGuests.data)) {
    throw new Error("A source file did not contain the expected card array.");
  }

  return { foundations: cachedSet.cards, specialGuests: specialGuests.data };
}

/** Converts a Scryfall finish name into the smaller vocabulary used by recipes. */
function normalizeFinishes(finishes) {
  return finishes.flatMap((finish) => {
    if (finish === "nonfoil") return ["nonfoil"];
    if (finish === "foil") return ["traditional-foil"];
    return [];
  });
}

/** Chooses a stable front image for single- and double-faced card records. */
function resolveImageUrl(card) {
  const imageUrl = card.image_uris?.normal ?? card.card_faces?.[0]?.image_uris?.normal;

  if (!imageUrl) {
    throw new Error(`Card "${card.name}" does not have a display image.`);
  }

  return imageUrl;
}

/** Adds the explicit pool categories required by the Foundations recipe. */
function foundationsCategories(card) {
  const collectorNumber = card.collector_number;
  const number = Number(collectorNumber);
  const categories = [];

  if (number <= 271 || (number >= 292 && number <= 361)) {
    categories.push("main-set");
  }

  if (commonDualCollectorNumbers.has(collectorNumber)) {
    categories.push("common-dual-land");
  }

  if (
    card.rarity === "common" &&
    number <= 271 &&
    !commonDualCollectorNumbers.has(collectorNumber)
  ) {
    categories.push("play-common");
  }

  if (number >= 272 && number <= 281) {
    categories.push("regular-basic-land");
  }

  if (number >= 282 && number <= 291) {
    categories.push("character-land");
  }

  return categories;
}

/** Maps Scryfall's visible card colors to the one bucket needed for collation. */
function resolveCollationColor(card) {
  const colors = card.colors ?? card.card_faces?.[0]?.colors ?? [];

  if (colors.length === 0) return "colorless";
  if (colors.length > 1) return "multicolor";

  const collationColor = {
    W: "white",
    U: "blue",
    B: "black",
    R: "red",
    G: "green",
  }[colors[0]];

  if (!collationColor) {
    throw new Error(`Card "${card.name}" has an unsupported color value.`);
  }

  return collationColor;
}

/** Converts a full card record into the public, normalized application contract. */
function normalizeCard(card, categories, treatment) {
  return {
    printingId: card.id,
    name: card.name,
    setCode: card.set,
    collectorNumber: card.collector_number,
    rarity: card.rarity,
    imageUrl: resolveImageUrl(card),
    finishes: normalizeFinishes(card.finishes),
    treatments: [treatment],
    categories,
    collationColor: resolveCollationColor(card),
  };
}

/** Produces and writes the versioned snapshot used by the runtime data loader. */
async function buildSnapshot() {
  const { foundations, specialGuests } = await loadSourceCards();
  const foundationsCards = foundations
    .filter((card) => {
      const number = Number(card.collector_number);
      return card.set === "fdn" && number >= 1 && number <= 361;
    })
    .map((card) =>
      normalizeCard(
        card,
        foundationsCategories(card),
        Number(card.collector_number) >= 292 ? "borderless" : "default",
      ),
    )
    .filter((card) => card.categories.length > 0);
  const specialGuestCards = specialGuests
    .sort(
      (left, right) =>
        Number(left.collector_number) - Number(right.collector_number),
    )
    .map((card) => normalizeCard(card, ["special-guest"], "borderless"));

  if (specialGuestCards.length !== 10) {
    throw new Error(
      `Expected 10 Foundations Special Guests, received ${specialGuestCards.length}.`,
    );
  }

  const snapshot = {
    version: 2,
    setCode: "fdn",
    productId: "play-booster",
    sources: [
      "https://magic.wizards.com/en/news/feature/collecting-foundations",
      "https://magic.wizards.com/en/news/announcements/play-booster-discord-q-and-a",
      "https://api.scryfall.com",
    ],
    cards: [...foundationsCards, ...specialGuestCards],
  };

  await mkdir(path.dirname(outputPath), { recursive: true });
  await writeFile(outputPath, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(`Wrote ${snapshot.cards.length} cards to ${outputPath}.`);
}

await buildSnapshot();
