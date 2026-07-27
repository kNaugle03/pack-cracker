export type TcgOption = {
  id: string;
  label: string;
};

export type SetOption = {
  code: string;
  label: string;
};

export type ScryfallImageUris = {
  small?: string;
  normal?: string;
  large?: string;
  png?: string;
  art_crop?: string;
  border_crop?: string;
};

export type ScryfallCardFace = {
  name: string;
  image_uris?: ScryfallImageUris;
};

export type ScryfallCard = {
  id: string;
  name: string;
  set: string;
  set_name: string;
  collector_number: string;
  rarity: string;
  image_uris?: ScryfallImageUris;
  card_faces?: ScryfallCardFace[];
};

export type MtgSetApiResponse = {
  source: "local-json" | "scryfall-api";
  fileUrl: string;
  cachedAt: string;
  setCode: string;
  setName: string;
  cardCount: number;
  cards: ScryfallCard[];
};