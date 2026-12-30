// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { EasyStockCard } from "./easy-stock-card";

describe("Home Assistant history window", () => {
  afterEach(() => { vi.useRealTimers(); });

  it.each([["1T", 1], ["1W", 7]] as const)("requests %s through now", async (range, days) => {
    const now = new Date("2026-12-21T16:45:00Z");
    vi.useFakeTimers();
    vi.setSystemTime(now);
    const callApi = vi.fn().mockResolvedValue([[]]);
    const card = new EasyStockCard();
    // Inject the history API without triggering currency-rate requests.
    card["_hass"] = { callApi } as unknown as EasyStockCard["hass"];

    await card["_fetchHaHistory"]("sensor.amzn", range);

    expect(callApi).toHaveBeenCalledTimes(1);
    const url = new URL(callApi.mock.calls[0][1], "https://example.org/");
    const start = new Date(now);
    start.setDate(start.getDate() - days);
    expect(url.pathname).toBe("/history/period/" + start.toISOString());
    expect(url.searchParams.get("filter_entity_id")).toBe("sensor.amzn");
    expect(url.searchParams.get("end_time")).toBe(now.toISOString());
  });
});
