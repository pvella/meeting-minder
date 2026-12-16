import { beforeEach, describe, expect, it, vi } from "vitest";

const store = new Map<string, string>();

vi.mock("@capacitor/preferences", () => ({
  Preferences: {
    get: async ({ key }: { key: string }) => ({ value: store.get(key) ?? null }),
    set: async ({ key, value }: { key: string; value: string }) => {
      store.set(key, value);
    },
    remove: async ({ key }: { key: string }) => {
      store.delete(key);
    },
  },
}));

const { DEFAULT_SUMMARY_MODEL, getSummaryModel, setBaseUrl, setSummaryModel } =
  await import("./settings");

describe("summary model", () => {
  beforeEach(() => store.clear());

  it("replaces a saved model that OpenAI has shut down", async () => {
    store.set("summary-model", "gpt-5-mini");
    expect(await getSummaryModel()).toBe(DEFAULT_SUMMARY_MODEL);
    expect(DEFAULT_SUMMARY_MODEL).not.toBe("gpt-5-mini");
  });

  it("keeps the saved name on a custom gateway", async () => {
    store.set("summary-model", "gpt-5-mini");
    await setBaseUrl("https://gateway.example.com");
    expect(await getSummaryModel()).toBe("gpt-5-mini");
  });

  it("keeps a model the user chose", async () => {
    await setSummaryModel("gpt-6-luna");
    expect(await getSummaryModel()).toBe("gpt-6-luna");
  });

  it("does not store the default by name", async () => {
    await setSummaryModel(DEFAULT_SUMMARY_MODEL);
    expect(store.has("summary-model")).toBe(false);
  });
});
