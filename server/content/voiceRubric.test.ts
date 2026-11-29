import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { scoreAgainstSample } from "./voiceRubric";

const SAMPLE = "Ship the migration in small steps. Measure the lock time. Stop when the numbers move.";

describe("voice rubric against a creator sample", () => {
  it("a generic draft scores worse than a draft that stays inside the sample", () => {
    const generic = "Let's delve into this cutting-edge landscape. It's important to note that I spent a decade rebuilding the scheduler.";
    const matched = "Ship the migration in small steps. Measure the lock time before you celebrate.";
    const genericScore = scoreAgainstSample(generic, SAMPLE);
    const matchedScore = scoreAgainstSample(matched, SAMPLE);
    assert.ok(genericScore.genericPhrases.length > matchedScore.genericPhrases.length);
    assert.equal(genericScore.ungroundedFirstPerson, true);
    assert.equal(matchedScore.ungroundedFirstPerson, false);
  });

  it("first person that appears in the sample is not marked ungrounded", () => {
    const sample = "I shipped the cutover on a Tuesday. The lock time dropped.";
    const draft = "I shipped the cutover the same way. The lock time is the number that matters.";
    assert.equal(scoreAgainstSample(draft, sample).ungroundedFirstPerson, false);
  });
});