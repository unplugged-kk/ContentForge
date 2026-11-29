import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import {
  excludeVoiceSample,
  parseVoiceCorpusImport,
  revokeVoiceSample,
  type VoiceCorpusImport,
} from "./voiceCorpus";

const AT = "2026-11-29T08:00:00.000Z";

function sample(overrides: Partial<VoiceCorpusImport["samples"][number]> = {}): VoiceCorpusImport["samples"][number] {
  return {
    id: "s1",
    text: "Queue depth is the number I watch. The lock time comes second.",
    format: "technical_explanation",
    platform: "x",
    provenance: "pasted_text",
    origin: "creator",
    containsPersonalInformation: false,
    approval: { status: "approved", explicit: true, at: AT },
    ...overrides,
  };
}

describe("voice corpus import", () => {
  it("the checked-in corpus has no samples", () => {
    const raw = JSON.parse(readFileSync("docs/product-discovery/voice-corpus.import.json", "utf8"));
    const parsed = parseVoiceCorpusImport(raw);
    assert.equal(parsed.accepted.length, 0);
    assert.equal(parsed.rejected.length, 0);
  });

  it("accepts an explicit creator sample and records length from the text", () => {
    const parsed = parseVoiceCorpusImport({ version: 1, samples: [sample()] });
    assert.equal(parsed.rejected.length, 0);
    assert.equal(parsed.accepted[0]?.wordCount, 12);
    assert.equal(parsed.accepted[0]?.platform, "x");
    assert.equal(parsed.accepted[0]?.approvedAt, AT);
  });

  it("rejects generated text, edits, personal information, and method fixtures", () => {
    const parsed = parseVoiceCorpusImport({
      version: 1,
      samples: [
        sample({ id: "gen", provenance: "generated", text: "secret-token-should-not-echo" }),
        sample({ id: "edit", provenance: "human_edit" }),
        sample({ id: "pii", containsPersonalInformation: true, text: "home-address-should-not-echo" }),
        sample({ id: "fixture", origin: "method_fixture" }),
        sample({ id: "quiet", approval: { status: "approved", explicit: false, at: AT } }),
      ],
    });
    assert.equal(parsed.accepted.length, 0);
    const reasons = Object.fromEntries(parsed.rejected.map((row) => [row.id, row.reason]));
    assert.match(reasons.gen, /generated/);
    assert.match(reasons.edit, /human_edit/);
    assert.match(reasons.pii, /personal information/);
    assert.match(reasons.fixture, /method fixtures/);
    assert.match(reasons.quiet, /explicit/);
    assert.equal(JSON.stringify(parsed.rejected).includes("home-address"), false);
    assert.equal(JSON.stringify(parsed.rejected).includes("secret-token"), false);
  });

  it("revoke and exclude take a sample back out of the accepted set", () => {
    const imported: VoiceCorpusImport = { version: 1, samples: [sample()] };
    const revoked = revokeVoiceSample(imported, "s1", "2026-11-29T09:00:00.000Z");
    const excluded = excludeVoiceSample(imported, "s1", "2026-11-29T09:00:00.000Z");
    assert.equal(parseVoiceCorpusImport(revoked).accepted.length, 0);
    assert.equal(parseVoiceCorpusImport(excluded).accepted.length, 0);
    assert.match(parseVoiceCorpusImport(revoked).rejected[0]?.reason ?? "", /revoked/);
  });
});
