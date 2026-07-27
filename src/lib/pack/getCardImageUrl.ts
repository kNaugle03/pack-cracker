import type { ScryfallCard } from "./pack.types";

export function getCardImageUrl(card: ScryfallCard): string | null {
  return (
    card.image_uris?.normal ??
    card.image_uris?.large ??
    card.card_faces?.[0]?.image_uris?.normal ??
    card.card_faces?.[0]?.image_uris?.large ??
    null
  );
}