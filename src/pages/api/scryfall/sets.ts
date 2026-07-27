import type { APIRoute } from "astro";
import { scryfallClient } from "../../../lib/api/scryfall/ScryfallClient";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const code = url.searchParams.get("set");

  try {
    const result = code
      ? await scryfallClient.getSet(code)
      : await scryfallClient.getSets();

    return new Response(JSON.stringify(result), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=86400",
      },
    });
  } catch (error) {
    return new Response(
      JSON.stringify({
        error: error instanceof Error ? error.message : "Unknown Scryfall error",
      }),
      {
        status: 500,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }
};