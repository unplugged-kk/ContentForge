/**
 * A reviewable voice-profile suggestion.
 *
 * Accepting a learning proposal still does not change generation. This
 * decision activates a style profile only when the owner says so, and only
 * through the existing activateStyleProfile path. An artifact edit is not
 * approval. Explicit creator preferences are not rewritten.
 */

export interface VoiceImprovementProposal {
  kind: "voice_profile_improvement";
  status: "proposed";
  styleProfileId: number;
  proposedChange: string;
  evidenceSampleIds: string[];
  activation: "activateStyleProfile";
  rewritesExplicitPreference: false;
  inferredFromArtifactEdit: false;
}

export interface VoiceProposalRefusal {
  proposed: false;
  reason: string;
}

export function buildVoiceImprovementProposal(input: {
  styleProfileId: number;
  approvedSampleIds: string[];
  proposedChange: string;
  inferredFromArtifactEdit: boolean;
}): VoiceImprovementProposal | VoiceProposalRefusal {
  if (input.inferredFromArtifactEdit) {
    return { proposed: false, reason: "an artifact edit is not voice approval" };
  }
  if (input.approvedSampleIds.length < 1) {
    return { proposed: false, reason: "a proposal needs at least one creator-approved sample" };
  }
  if (!Number.isInteger(input.styleProfileId) || input.styleProfileId <= 0) {
    return { proposed: false, reason: "style profile id is missing" };
  }
  const change = input.proposedChange.trim();
  if (!change) return { proposed: false, reason: "the proposed change is empty" };
  return {
    kind: "voice_profile_improvement",
    status: "proposed",
    styleProfileId: input.styleProfileId,
    proposedChange: change,
    evidenceSampleIds: input.approvedSampleIds.slice(),
    activation: "activateStyleProfile",
    rewritesExplicitPreference: false,
    inferredFromArtifactEdit: false,
  };
}

export function voiceActivationDecision(input: {
  proposal: VoiceImprovementProposal | VoiceProposalRefusal;
  explicitOwnerApproval: boolean;
}): { activate: false; reason: string } | { activate: true; styleProfileId: number } {
  if (!("kind" in input.proposal)) {
    return { activate: false, reason: input.proposal.reason };
  }
  if (input.explicitOwnerApproval !== true) {
    return { activate: false, reason: "owner approval is required before activation" };
  }
  return { activate: true, styleProfileId: input.proposal.styleProfileId };
}

export async function applyVoiceActivationDecision(
  decision: { activate: false; reason: string } | { activate: true; styleProfileId: number },
  activate: (styleProfileId: number) => Promise<unknown>,
): Promise<{ activated: false; reason: string } | { activated: true; styleProfileId: number }> {
  if (!decision.activate) return { activated: false, reason: decision.reason };
  await activate(decision.styleProfileId);
  return { activated: true, styleProfileId: decision.styleProfileId };
}
