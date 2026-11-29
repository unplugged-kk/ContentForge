import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  VoiceComparisonBlocked,
  blindComparison,
  pairVoicePrompts,
  planVoiceComparison,
  prepareVoiceComparison,
  recordCreatorAssessment,
  runVoiceComparison,
} from "./voiceComparison";
import { applyVoiceActivationDecision, buildVoiceImprovementProposal, voiceActivationDecision } from "./voiceProposal";

const shared = {
  topic: "queue depth",
  sourceMaterial: "The gauge moved from 4 to 12.",
  creatorNotes: "",
  format: "x_post",
  channel: "x",
};

const blockedAuth = {
  approvedSampleCount: 0,
  providerId: "",
  modelId: "",
  providerApproved: false,
  pricePerRunUsd: null,
  spendingCapUsd: null,
};

describe("voice comparison plan", () => {
  it("refuses a model call when the corpus, price, cap, and provider approval are missing", async () => {
    const plan = planVoiceComparison(shared, blockedAuth);
    assert.equal(plan.allowed, false);
    assert.equal(plan.runs, 2);
    assert.equal(plan.estimatedCostUsd, null);
    let calls = 0;
    await assert.rejects(
      () => runVoiceComparison(plan, async () => {
        calls += 1;
        return "nope";
      }),
      VoiceComparisonBlocked,
    );
    assert.equal(calls, 0);
  });

  it("allows a plan only inside a cap that covers the documented price", () => {
    const plan = planVoiceComparison(shared, {
      approvedSampleCount: 3,
      providerId: "local",
      modelId: "fixture-model",
      providerApproved: true,
      pricePerRunUsd: 0.01,
      spendingCapUsd: 0.02,
    });
    assert.equal(plan.allowed, true);
    assert.equal(plan.estimatedCostUsd, 0.02);
    const over = planVoiceComparison(shared, {
      approvedSampleCount: 3,
      providerId: "local",
      modelId: "fixture-model",
      providerApproved: true,
      pricePerRunUsd: 0.02,
      spendingCapUsd: 0.03,
    });
    assert.equal(over.allowed, false);
  });

  it("keeps the user prompt and strips secrets, and differs only by the observed style line", () => {
    const pair = pairVoicePrompts({
      systemPrompt: "Write the post.\nKey sk-abcdefghijklmnop\nOBSERVED STYLE: old",
      userPrompt: "Topic stays sk-abcdefghijklmnop",
      observedStyleSnippet: "Short sentences.",
    });
    assert.equal(pair.baseline.userPrompt, pair.voiceAware.userPrompt);
    assert.equal(pair.baseline.userPrompt.includes("sk-"), false);
    assert.equal(pair.baseline.systemPrompt.includes("OBSERVED STYLE"), false);
    assert.equal(pair.baseline.systemPrompt.includes("sk-"), false);
    assert.match(pair.voiceAware.systemPrompt, /OBSERVED STYLE \(evidence/);
    assert.equal(pair.onlyDifference, "observed style block");
  });

  it("prepares a capture with empty results", () => {
    const capture = prepareVoiceComparison({
      shared,
      auth: blockedAuth,
      systemPrompt: "Write.",
      userPrompt: "Same input.",
      observedStyleSnippet: "Short sentences.",
    });
    assert.equal(capture.outputs, null);
    assert.equal(capture.creatorAssessment, null);
    assert.equal(capture.claimCheck, null);
    assert.equal(capture.plan.allowed, false);
  });

  it("records a creator assessment without an automated score", () => {
    const blinded = blindComparison("baseline text", "voice text", "pair-1");
    const again = blindComparison("baseline text", "voice text", "pair-1");
    assert.deepEqual(blinded.key, again.key);
    const assessment = recordCreatorAssessment({
      pairId: "pair-1",
      soundsLikeCreator: "A",
      technicalPerspective: "B",
      genericLanguage: "neither",
      unsupportedClaims: "neither",
      wouldPublish: "neither",
      note: "  ",
    });
    assert.equal(assessment.note, null);
    assert.equal("score" in assessment, false);
    assert.notEqual(blinded.presented.A, undefined);
  });
});

describe("voice improvement proposal", () => {
  it("does not activate from an edit, and activates only through the supplied function after approval", async () => {
    const refused = buildVoiceImprovementProposal({
      styleProfileId: 4,
      approvedSampleIds: ["s1"],
      proposedChange: "Prefer shorter sentences.",
      inferredFromArtifactEdit: true,
    });
    assert.equal("proposed" in refused && refused.proposed === false, true);
    const blocked = voiceActivationDecision({ proposal: refused, explicitOwnerApproval: true });
    assert.equal(blocked.activate, false);

    const proposal = buildVoiceImprovementProposal({
      styleProfileId: 4,
      approvedSampleIds: ["s1"],
      proposedChange: "Prefer shorter sentences.",
      inferredFromArtifactEdit: false,
    });
    const waiting = voiceActivationDecision({ proposal, explicitOwnerApproval: false });
    assert.equal(waiting.activate, false);
    let calls = 0;
    const skipped = await applyVoiceActivationDecision(waiting, async () => {
      calls += 1;
    });
    assert.equal(skipped.activated, false);
    assert.equal(calls, 0);

    const approved = voiceActivationDecision({ proposal, explicitOwnerApproval: true });
    const applied = await applyVoiceActivationDecision(approved, async (id) => {
      calls += 1;
      assert.equal(id, 4);
    });
    assert.equal(applied.activated, true);
    assert.equal(calls, 1);
    if ("kind" in proposal) assert.equal(proposal.rewritesExplicitPreference, false);
  });
});
