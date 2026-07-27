import type {
  CardSearchParams,
  ScryfallCard,
  ScryfallCardIdentifier,
  ScryfallList,
  ScryfallSet,
} from "./scryfall.types";

type RequestMethod = "GET" | "POST" | "PUT" | "PATCH" | "DELETE";

type RequestOptions = {
  method?: RequestMethod;
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
};

export class ScryfallClient {
  private readonly baseUrl = "https://api.scryfall.com";

  private readonly headers = {
    "Accept": "application/json",
    "User-Agent": "PackCracker/0.1 local-development",
  };

  private buildUrl(path: string, query?: RequestOptions["query"]) {
    const url = new URL(`${this.baseUrl}${path}`);

    if (query) {
      Object.entries(query).forEach(([key, value]) => {
        if (value !== undefined) {
          url.searchParams.set(key, String(value));
        }
      });
    }

    return url;
  }

  private async request<T>(path: string, options: RequestOptions = {}): Promise<T> {
    const url = this.buildUrl(path, options.query);

    const response = await fetch(url, {
      method: options.method ?? "GET",
      headers: {
        ...this.headers,
        ...(options.body ? { "Content-Type": "application/json" } : {}),
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });

    if (!response.ok) {
      const errorBody = await response.text();

      throw new Error(
        `Scryfall request failed: ${response.status} ${response.statusText} - ${errorBody}`
      );
    }

    return response.json() as Promise<T>;
  }

  // -------------------------
  // READ ROUTINES
  // -------------------------

  async searchCards(params: CardSearchParams): Promise<ScryfallList<ScryfallCard>> {
    return this.request<ScryfallList<ScryfallCard>>("/cards/search", {
      query: params,
    });
  }

  async getNamedCard(name: string, exact = false): Promise<ScryfallCard> {
    return this.request<ScryfallCard>("/cards/named", {
      query: exact ? { exact: name } : { fuzzy: name },
    });
  }

  async getCardById(id: string): Promise<ScryfallCard> {
    return this.request<ScryfallCard>(`/cards/${id}`);
  }

  async getRandomCard(query?: string): Promise<ScryfallCard> {
    return this.request<ScryfallCard>("/cards/random", {
      query: query ? { q: query } : undefined,
    });
  }

  async getCardsByCollection(
    identifiers: ScryfallCardIdentifier[]
  ): Promise<ScryfallList<ScryfallCard>> {
    return this.request<ScryfallList<ScryfallCard>>("/cards/collection", {
      method: "POST",
      body: {
        identifiers,
      },
    });
  }

  async getSets(): Promise<ScryfallList<ScryfallSet>> {
    return this.request<ScryfallList<ScryfallSet>>("/sets");
  }

  async getSet(code: string): Promise<ScryfallSet> {
    return this.request<ScryfallSet>(`/sets/${code.toLowerCase()}`);
  }

  async getCardsFromSet(setCode: string): Promise<ScryfallList<ScryfallCard>> {
    return this.searchCards({
      q: `set:${setCode}`,
      unique: "art",
      order: "set",
    });
  }

  async getAllCardsFromSet(setCode: string): Promise<ScryfallCard[]> {
    const normalizedSetCode = setCode.trim().toLowerCase();

    const firstPage = await this.searchCards({
      q: `set:${normalizedSetCode}`,
      unique: "prints",
      order: "set",
      include_extras: true,
    });

    const cards: ScryfallCard[] = [...firstPage.data];
    let nextPageUrl = firstPage.next_page;

    while (nextPageUrl) {
      const response = await fetch(nextPageUrl, {
        headers: this.headers,
      });

      if (!response.ok) {
        throw new Error(
          `Scryfall pagination failed: ${response.status} ${response.statusText}`
        );
      }

      const nextPage = (await response.json()) as ScryfallList<ScryfallCard>;

      cards.push(...nextPage.data);
      nextPageUrl = nextPage.next_page;
    }

    return cards;
  }

  // -------------------------
  // FUTURE LOCAL CRUD ROUTINES
  // -------------------------
  // Scryfall itself does not let you create/update/delete card records.
  // These are placeholders for your future local cache/database layer.

  async createLocalCacheRecord(): Promise<never> {
    throw new Error("Not implemented yet. Scryfall is read-only; create belongs to local cache.");
  }

  async updateLocalCacheRecord(): Promise<never> {
    throw new Error("Not implemented yet. Scryfall is read-only; update belongs to local cache.");
  }

  async deleteLocalCacheRecord(): Promise<never> {
    throw new Error("Not implemented yet. Scryfall is read-only; delete belongs to local cache.");
  }
}

export const scryfallClient = new ScryfallClient();