// Copyright 2026 Matthew Allen. Licensed under the Modified Apache License, Version 2.0.
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { buildMessage } from "./_message.js";

describe("buildMessage", () => {
  it("builds an issue, with contact info only when given", () => {
    const m = buildMessage({
      kind: "issue",
      version: "2.7.1",
      description: " Bug ",
      contact: " me@x.com ",
    });
    assert.deepEqual(m.allowed_mentions, { parse: [] });
    assert.equal(m.embeds[0].description, "Bug");
    assert.deepEqual(m.embeds[0].fields, [
      { name: "Version", value: "v2.7.1", inline: true },
      { name: "Contact Info", value: "me@x.com", inline: true },
    ]);
    const bare = buildMessage({
      kind: "issue",
      version: "2.7.1",
      description: "Bug",
    });
    assert.equal(bare.embeds[0].fields.length, 1);
  });

  it("shortens long text", () => {
    const m = buildMessage({
      kind: "issue",
      version: "1",
      description: "x".repeat(5000),
    });
    assert.equal(m.embeds[0].description, "x".repeat(4000) + "...");
  });

  it("builds a rating, coloured by stars, with feedback shortened", () => {
    const rate = (rating, description) =>
      buildMessage({ kind: "rating", version: "1", rating, description })
        .embeds[0];
    assert.equal(rate(2).color, 16711680);
    assert.equal(rate(3).color, 16753920);
    assert.equal(rate(5).color, 65280);
    assert.equal(
      rate(2, "y".repeat(1200)).fields.at(-1).value,
      "y".repeat(1000) + "...",
    );
  });

  for (const body of [
    null,
    { kind: "other", version: "1" },
    { kind: "issue", version: "1" },
    { kind: "issue", version: "1", description: 5 },
    { kind: "issue", version: "<@everyone>", description: "a" },
    { kind: "issue", description: "a" },
    { kind: "rating", version: "1", rating: 6 },
    { kind: "rating", version: "1", rating: "5" },
  ]) {
    it(`rejects ${JSON.stringify(body)}`, () => {
      assert.equal(typeof buildMessage(body), "string");
    });
  }
});
