import type { APIRoute } from "astro";
import { scryfallClient } from "../../../lib/api/scryfall/ScryfallClient";

export const prerender = false;

export const GET: APIRoute = async ({ request }) => {
  const url = new URL(request.url);
  const q = url.searchParams.get("q");

  if (!q) {
    return Response.json(
      {
        error: "Missing required query parameter: q",
      },
      { status: 400 }
    );
  }

  try {
    const cards = await scryfallClient.searchCards({
      q,
      unique: "prints",
      order: "set",
    });

    return Response.json(cards, {
      status: 200,
      headers: {
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (error) {
    return Response.json(
      {
        error: error instanceof Error ? error.message : "Unknown Scryfall error",
      },
      { status: 500 }
    ); 
  }
};