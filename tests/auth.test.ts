import { describe, expect, it } from "vitest";
import {
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from "@/lib/auth";

describe("password hashing", () => {
  it("hashes with a random salt and verifies matching passwords", () => {
    const hashA = hashPassword("correct-horse-battery");
    const hashB = hashPassword("correct-horse-battery");

    expect(hashA).not.toBe(hashB);
    expect(verifyPassword("correct-horse-battery", hashA)).toBe(true);
    expect(verifyPassword("wrong-password", hashA)).toBe(false);
    expect(verifyPassword("correct-horse-battery", "malformed")).toBe(false);
  });
});

describe("session tokens", () => {
  it("signs and verifies a payload, and rejects tampering", () => {
    const token = signSessionToken({ userId: "user_1", workspaceId: "ws_1" });
    const parsed = verifySessionToken(token);

    expect(parsed).not.toBeNull();
    expect(parsed?.userId).toBe("user_1");
    expect(parsed?.workspaceId).toBe("ws_1");

    const [encoded, sig] = token.split(".");
    const tampered = `${encoded}.${sig.slice(0, -2)}xx`;
    expect(verifySessionToken(tampered)).toBeNull();
    expect(verifySessionToken("invalid")).toBeNull();
  });
});
