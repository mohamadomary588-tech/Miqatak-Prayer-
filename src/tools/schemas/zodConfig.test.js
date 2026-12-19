import "./zodConfig.js";
import * as z from "zod";
import { describe, expect, it } from "vitest";

describe("zodConfig CSP safety", () => {
  it("enables jitless mode via globalThis.__zod_globalConfig before Zod loads", () => {
    expect(z.config().jitless).toBe(true);

    const sampleSchema = z.object({ city: z.string().min(1) });
    expect(sampleSchema.parse({ city: "Makkah" })).toEqual({ city: "Makkah" });
  });
});
