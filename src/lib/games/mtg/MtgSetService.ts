import { scryfallClient } from "@lib/api/scryfall/ScryfallClient";
import { mtgSetFileStore } from "./MtgSetFileStore";

import type { MtgSetJsonFile, MtgSetResult } from "./mtgSet.types";

export class MtgSetService {
  async getSet(setCode: string, options?: { refresh?: boolean }): Promise<MtgSetResult> {
    const normalizedSetCode = setCode.trim().toLowerCase();

    if (!normalizedSetCode) {
      throw new Error("Set code is required.");
    }

    const fileUrl = mtgSetFileStore.getFileUrl(normalizedSetCode);

    if (!options?.refresh && mtgSetFileStore.exists(normalizedSetCode)) {
      const data = await mtgSetFileStore.read(normalizedSetCode);

      return {
        source: "local-json",
        fileUrl,
        data,
      };
    }

    const set = await scryfallClient.getSet(normalizedSetCode);
    const cards = await scryfallClient.getAllCardsFromSet(normalizedSetCode);

    const data: MtgSetJsonFile = {
      source: "scryfall",
      cachedAt: new Date().toISOString(),
      setCode: normalizedSetCode,
      set,
      cardCount: cards.length,
      cards,
    };

    await mtgSetFileStore.write(normalizedSetCode, data);

    return {
      source: "scryfall-api",
      fileUrl,
      data,
    };
  }
}

export const mtgSetService = new MtgSetService();