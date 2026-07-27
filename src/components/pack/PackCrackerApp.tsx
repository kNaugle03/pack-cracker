import { useState } from "react";

import { PackControls } from "./PackControls";
import { PackGrid } from "./PackGrid";

import { getCardImageUrl } from "@lib/pack/getCardImageUrl";
import { getRandomItems } from "@/lib/pack/randomCards";

import type {
  MtgSetApiResponse,
  ScryfallCard,
  SetOption,
  TcgOption,
} from "@lib/pack/pack.types";

const TCG_OPTIONS: TcgOption[] = [
  {
    id: "mtg",
    label: "Magic: The Gathering",
  },
];

const SET_OPTIONS: SetOption[] = [
  {
    code: "fdn",
    label: "Foundations",
  },
];

const PACK_SIZE = 14;

export function PackCrackerApp() {
  const [selectedTcg, setSelectedTcg] = useState<string>(TCG_OPTIONS[0].id);
  const [selectedSetCode, setSelectedSetCode] = useState(SET_OPTIONS[0].code);
  const [packCards, setPackCards] = useState<ScryfallCard[]>([]);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [isLoading, setIsLoading] = useState(false);

  async function generatePack() {
    setIsLoading(true);
    setStatusMessage("");

    try {
      const response = await fetch(`/api/mtg/set?code=${selectedSetCode}`);

      if (!response.ok) {
        throw new Error(`Set request failed with status ${response.status}`);
      }

      const setData = (await response.json()) as MtgSetApiResponse;

      const cardsWithImages = setData.cards.filter((card) => {
        return getCardImageUrl(card) !== null;
      });

      const randomCards = getRandomItems(cardsWithImages, PACK_SIZE);

      setPackCards(randomCards);
      setStatusMessage(
        `Generated ${randomCards.length} cards from ${setData.setName}. Source: ${setData.source}.`
      );
    } catch (error) {
      setPackCards([]);
      setStatusMessage(
        error instanceof Error
          ? error.message
          : "Unknown error while generating pack."
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-zinc-900 pr-72 text-zinc-100">
      <div className="mx-auto max-w-7xl px-6 py-8">
        <header className="mb-8">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-amber-500">
            Pack Cracker
          </p>
          <h2 className="mt-2 text-3xl font-bold">Open a simulated pack</h2>
          <p className="mt-2 max-w-2xl text-sm text-zinc-400">
            This prototype pulls a local-json-backed MTG set, selects 14 random
            cards, and displays them face down for reveal testing.
          </p>

          {statusMessage ? (
            <p className="mt-4 rounded-lg border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-zinc-300">
              {statusMessage}
            </p>
          ) : null}
        </header>

        <PackGrid cards={packCards} />
      </div>

      <PackControls
        tcgOptions={TCG_OPTIONS}
        setOptions={SET_OPTIONS}
        selectedTcg={selectedTcg}
        selectedSetCode={selectedSetCode}
        isLoading={isLoading}
        onTcgChange={setSelectedTcg}
        onSetChange={setSelectedSetCode}
        onGeneratePack={generatePack}
      />
    </main>
  );
}