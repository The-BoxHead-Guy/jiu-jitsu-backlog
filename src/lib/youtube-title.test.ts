import { describe, expect, it, vi } from "vitest";

import { fetchYouTubeTitle } from "./youtube-title";

const ID = "dQw4w9WgXcQ";

function respond(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json" },
  });
}

describe("fetchYouTubeTitle", () => {
  it("returns the trimmed title", async () => {
    const fetchImpl = vi.fn(async () => respond({ title: "  Triángulo básico  " }));
    await expect(fetchYouTubeTitle(ID, fetchImpl)).resolves.toEqual({
      ok: true,
      title: "Triángulo básico",
    });
  });

  it("calls oEmbed with a reconstructed watch URL", async () => {
    const fetchImpl = vi.fn(async (_input: URL, _init?: RequestInit) =>
      respond({ title: "Video" }),
    );
    await fetchYouTubeTitle(ID, fetchImpl);
    const requested = fetchImpl.mock.calls[0]![0];
    expect(requested.origin).toBe("https://www.youtube.com");
    expect(requested.pathname).toBe("/oembed");
    expect(requested.searchParams.get("url")).toBe(`https://www.youtube.com/watch?v=${ID}`);
    expect(requested.searchParams.get("format")).toBe("json");
  });

  it("maps a 400 response to not_found", async () => {
    const fetchImpl = vi.fn(async () => respond({ error: "bad" }, 400));
    await expect(fetchYouTubeTitle(ID, fetchImpl)).resolves.toEqual({
      ok: false,
      error: "not_found",
    });
  });

  it("maps a network rejection to fetch_failed", async () => {
    const fetchImpl = vi.fn(async () => {
      throw new Error("offline");
    });
    await expect(fetchYouTubeTitle(ID, fetchImpl)).resolves.toEqual({
      ok: false,
      error: "fetch_failed",
    });
  });

  it("maps an invalid JSON body to fetch_failed", async () => {
    const fetchImpl = vi.fn(
      async () => new Response("<html>", { status: 200, headers: { "content-type": "text/html" } }),
    );
    await expect(fetchYouTubeTitle(ID, fetchImpl)).resolves.toEqual({
      ok: false,
      error: "fetch_failed",
    });
  });

  it("maps a payload without a title to no_title", async () => {
    const fetchImpl = vi.fn(async () => respond({ author_name: "Canal" }));
    await expect(fetchYouTubeTitle(ID, fetchImpl)).resolves.toEqual({
      ok: false,
      error: "no_title",
    });
  });

  it("rejects an invalid id without fetching", async () => {
    const fetchImpl = vi.fn(async () => respond({ title: "Video" }));
    await expect(fetchYouTubeTitle("short", fetchImpl)).resolves.toEqual({
      ok: false,
      error: "invalid_id",
    });
    expect(fetchImpl).not.toHaveBeenCalled();
  });
});
