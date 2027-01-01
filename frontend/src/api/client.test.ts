import { afterEach, describe, expect, it, vi } from "vitest";
import { apiFetch } from "./client";

afterEach(() => vi.unstubAllGlobals());

describe("apiFetch request bodies", () => {
  it("leaves multipart content type and boundary to the browser", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(JSON.stringify({ assetId: "asset" }), { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);
    const body = new FormData();
    body.append("file", new Blob(["%PDF-1.7"], { type: "application/pdf" }), "file.pdf");

    await apiFetch("/api/assets", { method: "POST", body });

    const request = fetchMock.mock.calls[0][1] as RequestInit;
    expect(new Headers(request.headers).has("Content-Type")).toBe(false);
    expect(request.body).toBe(body);
  });

  it("keeps JSON content type for JSON bodies", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("{}", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    await apiFetch("/api/data", { method: "POST", body: JSON.stringify({ value: 1 }) });

    expect(new Headers((fetchMock.mock.calls[0][1] as RequestInit).headers).get("Content-Type")).toBe("application/json");
  });

  it("returns undefined for empty 201 Created responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 201 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await apiFetch<void>("/api/git/proj/init", { method: "POST" });

    expect(result).toBeUndefined();
  });

  it("returns undefined for 204 No Content responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await apiFetch<void>("/api/recovery/drafts/projects/proj/file?fileId=1");

    expect(result).toBeUndefined();
  });

  it("returns undefined for whitespace-only 200 OK responses", async () => {
    const fetchMock = vi.fn().mockResolvedValue(new Response("   ", { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await apiFetch<void>("/api/git/proj/stage", { method: "POST" });

    expect(result).toBeUndefined();
  });

  it("returns raw text when Accept header requests text/plain", async () => {
    const diff = "diff --git a/main.py b/main.py\n+print('hi')";
    const fetchMock = vi.fn().mockResolvedValue(new Response(diff, { status: 200 }));
    vi.stubGlobal("fetch", fetchMock);

    const result = await apiFetch<string>("/api/git/proj/diff?path=main.py", {
      headers: { Accept: "text/plain" },
    });

    expect(result).toBe(diff);
  });
});
