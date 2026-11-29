import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseVoiceCorpusImport } from "./voiceCorpus";
import { VOICE_METRICS, evaluateVoiceDraft } from "./voiceEval";

const AT = "2026-11-29T08:00:00.000Z";

function accepted(text: string, id: string) {
  const parsed = parseVoiceCorpusImport({
    version: 1,
    samples: [{
      id,
      text,
      format: "technical_explanation",
      platform: "x",
      provenance: "pasted_text",
      origin: "creator",
      containsPersonalInformation: false,
      approval: { status: "approved", explicit: true, at: AT },
    }],
  });
  return parsed.accepted[0]!;
}

describe("voice evaluation", () => {
  it("defines every metric and leaves subjective judgments empty", () => {
    for (const metric of VOICE_METRICS) {
      assert.ok(metric.definition.length > 0);
      assert.ok(metric.procedure.length > 0);
      assert.ok(metric.limitation.length > 0);
    }
    const result = evaluateVoiceDraft({ draft: "Short line.", samples: [] });
    assert.equal(result.liveGeneration, false);
    assert.equal(result.creatorBaseline, false);
    assert.equal(result.unmeasuredReason, "no creator-approved samples");
    assert.equal(result.measurable.sentenceLength.corpus, null);
    assert.equal(result.subjective.would_publish, null);
    assert.equal(result.subjective.sounds_like_creator, null);
  });

  it("computes a sentence-length gap from accepted samples without producing a voice score", () => {
    const samples = [
      accepted("Queue depth matters here. Watch the lock.", "a"),
      accepted("Queue depth matters here. Watch the lag.", "b"),
    ];
    const result = evaluateVoiceDraft({
      draft: "Queue depth matters here. Queue depth matters here.",
      samples,
      format: "x_post",
      channel: "x",
      evidence: [{ id: 1, text: "Queue depth is a gauge." }],
      creatorNotes: null,
    });
    assert.equal(result.creatorBaseline, true);
    assert.equal(typeof result.measurable.sentenceLength.absoluteGap, "number");
    assert.equal(result.measurable.recurringPhrasesInDraft !== null, true);
    assert.ok((result.measurable.recurringPhrasesInDraft ?? 0) >= 1);
    assert.equal(result.measurable.platform.limit, 280);
    assert.equal(result.measurable.platform.withinLimit, true);
    assert.equal(result.measurable.claimCheck.measured, true);
    assert.equal("score" in result, false);
  });

  it("reports an over-long post and an ungrounded first-person claim", () => {
    const result = evaluateVoiceDraft({
      draft: `${"x".repeat(281)} I migrated the cluster.`,
      samples: [],
      format: "x_post",
      channel: "x",
      evidence: [{ id: 1, text: "No first-person experience is in the source." }],
    });
    assert.equal(result.measurable.platform.withinLimit, false);
    assert.equal(result.measurable.claimCheck.measured, true);
    if (result.measurable.claimCheck.measured) {
      assert.ok(result.measurable.claimCheck.unsupportedCount >= 1);
    }
  });
});
