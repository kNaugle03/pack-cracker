import type { APIRoute } from "astro";
import { scryfallClient } from "../../../lib/api/scryfall/ScryfallClient";

export const prerender = false;

export const GET: APIRoute = async ({ url }) => {
  const name = url.searchParams.get("name");
  const exact = url.searchParams.get("exact") === "true";

  if (!name) {
    return new Response(
      JSON.stringify({
        error: "Missing required query parameter: name",
      }),
      {
        status: 400,
        headers: {
          "Content-Type": "application/json",
        },
      }
    );
  }

  try {
    const card = await scryfallClient.getNamedCard(name, exact);

    return new Response(JSON.stringify(card), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "public, max-age=3600",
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