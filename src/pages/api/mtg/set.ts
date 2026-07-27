import type { APIRoute } from "astro";
import { mtgSetService } from "@lib/games/mtg/MtgSetService";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const code = url.searchParams.get("code")?.toString().trim().toLowerCase();
  const refresh = url.searchParams.get("refresh") === "true";

  if (!code) {
    return Response.json(
      {
        error: "Missing required query parameter: code",
      },
      { status: 400 }
    );
  }

  try {
    const result = await mtgSetService.getSet(code, { refresh });

    return Response.json({
      source: result.source,
      fileUrl: result.fileUrl,
      cachedAt: result.data.cachedAt,
      setCode: result.data.setCode,
      setName: result.data.set.name,
      cardCount: result.data.cardCount,
      cards: result.data.cards,
    });
  } catch (error) {
    return Response.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unknown error while loading MTG set.",
      },
      { status: 500 }
    );
  }
};