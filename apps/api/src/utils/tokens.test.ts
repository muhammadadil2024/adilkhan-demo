import { describe, expect, it } from "vitest";
import { generateOpaqueToken, hashToken, signAccessToken, verifyAccessToken } from "./tokens";

describe("tokens", () => {
  it("signs and verifies access tokens", () => {
    const token = signAccessToken({ sub: "user-1", role: "CUSTOMER", email: "a@b.com" });
    const payload = verifyAccessToken(token);
    expect(payload.sub).toBe("user-1");
    expect(payload.role).toBe("CUSTOMER");
  });

  it("rejects tampered tokens", () => {
    const token = signAccessToken({ sub: "user-1", role: "CUSTOMER", email: "a@b.com" });
    expect(() => verifyAccessToken(token + "x")).toThrow();
  });

  it("generates unique opaque tokens and deterministic hashes", () => {
    const a = generateOpaqueToken();
    const b = generateOpaqueToken();
    expect(a).not.toBe(b);
    expect(hashToken(a)).toBe(hashToken(a));
    expect(hashToken(a)).not.toBe(hashToken(b));
  });
});
