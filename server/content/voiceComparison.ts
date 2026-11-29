/**
 * Plan a baseline versus voice-aware generation without calling a model.
 *
 * Two runs, one shared input, and the observed-style block as the only
 * intended prompt difference. A call is refused until an approved corpus,
 * an owner-supplied price, a spending cap, and an explicit provider
 * approval are all present.
 */

import { createHash } from "node:crypto";

export const VOICE_COMPARISON_RUNS = 2;

const OBSERVED_STYLE_MARK = "OBSERVED STYLE";

export class VoiceComparisonBlocked extends Error {
  readonly reasons: string[];

  constructor(reasons: string[]) {
    super(reasons.join("; "));
    this.name = "VoiceComparisonBlocked";
    this.reasons = reasons;
  }
}

export interface VoiceComparisonAuthorization {
  approvedSampleCount: number;
  providerId: string;
  modelId: string;
  providerApproved: boolean;
  pricePerRunUsd: number | null;
  spendingCapUsd: number | null;
}

export interface VoiceComparisonPlan {
  runs: typeof VOICE_COMPARISON_RUNS;
  allowed: boolean;
  reasons: string[];
  estimatedCostUsd: number | null;
  spendingCapUsd: number | null;
  topicHash: string;
  sourceHash: string;
  notesHash: string;
  format: string;
  channel: string;
  modelId: string;
  providerId: string;
}

export function planVoiceComparison(
  shared: { topic: string; sourceMaterial: string; creatorNotes: string; format: string; channel: string },
  auth: VoiceComparisonAuthorization,
): VoiceComparisonPlan {
  const reasons = authorizationReasons(auth);
  const price = auth.pricePerRunUsd;
  const estimated = typeof price === "number" && Number.isFinite(price) && price > 0
    ? Number((price * VOICE_COMPARISON_RUNS).toFixed(4))
    : null;
  if (estimated !== null && auth.spendingCapUsd !== null && estimated > auth.spendingCapUsd) {
    reasons.push(`estimated cost ${estimated} exceeds spending cap ${auth.spendingCapUsd}`);
  }
  return {
    runs: VOICE_COMPARISON_RUNS,
    allowed: reasons.length === 0,
    reasons,
    estimatedCostUsd: estimated,
    spendingCapUsd: auth.spendingCapUsd,
    topicHash: sha(shared.topic),
    sourceHash: sha(shared.sourceMaterial),
    notesHash: sha(shared.creatorNotes),
    format: shared.format,
    channel: shared.channel,
    modelId: auth.modelId.trim(),
    providerId: auth.providerId.trim(),
  };
}

export function authorizationReasons(auth: VoiceComparisonAuthorization): string[] {
  const reasons: string[] = [];
  if (auth.approvedSampleCount < 1) reasons.push("no creator-approved corpus");
  if (auth.providerApproved !== true) reasons.push("provider is not explicitly approved");
  if (!auth.providerId.trim() || !auth.modelId.trim()) reasons.push("provider and model must be named");
  if (auth.pricePerRunUsd === null || !Number.isFinite(auth.pricePerRunUsd) || auth.pricePerRunUsd <= 0) {
    reasons.push("price per run is not documented");
  }
  if (auth.spendingCapUsd === null || !Number.isFinite(auth.spendingCapUsd) || auth.spendingCapUsd <= 0) {
    reasons.push("spending cap is not set");
  }
  return reasons;
}

export interface PromptPair {
  baseline: { systemPrompt: string; userPrompt: string };
  voiceAware: { systemPrompt: string; userPrompt: string };
  onlyDifference: "observed style block";
}

export function pairVoicePrompts(input: {
  systemPrompt: string;
  userPrompt: string;
  observedStyleSnippet: string | null;
}): PromptPair {
  const system = redactSecrets(input.systemPrompt);
  const user = redactSecrets(input.userPrompt);
  const without = system
    .split("\n")
    .filter((line) => !line.includes(OBSERVED_STYLE_MARK))
    .join("\n");
  const snippet = input.observedStyleSnippet?.trim() ?? "";
  const voiceSystem = snippet
    ? `${without}\nOBSERVED STYLE (evidence, does not override explicit preference): ${redactSecrets(snippet)}`
    : without;
  return {
    baseline: { systemPrompt: without, userPrompt: user },
    voiceAware: { systemPrompt: voiceSystem, userPrompt: user },
    onlyDifference: "observed style block",
  };
}

export function redactSecrets(text: string): string {
  return text.replace(/\bsk-[A-Za-z0-9_-]{8,}\b/g, "[redacted]");
}

export type BlindLabel = "A" | "B";

export interface BlindPair {
  pairId: string;
  presented: { A: string; B: string };
  key: { A: "baseline" | "voice"; B: "baseline" | "voice" };
}

export function blindComparison(baseline: string, voice: string, pairId: string): BlindPair {
  const voiceFirst = sha(pairId).charCodeAt(0) % 2 === 0;
  if (voiceFirst) {
    return { pairId, presented: { A: voice, B: baseline }, key: { A: "voice", B: "baseline" } };
  }
  return { pairId, presented: { A: baseline, B: voice }, key: { A: "baseline", B: "voice" } };
}

export interface CreatorVoiceAssessment {
  pairId: string;
  soundsLikeCreator: BlindLabel | "neither";
  technicalPerspective: BlindLabel | "neither";
  genericLanguage: BlindLabel | "both" | "neither";
  unsupportedClaims: BlindLabel | "both" | "neither";
  wouldPublish: BlindLabel | "neither";
  note: string | null;
}

export function recordCreatorAssessment(assessment: CreatorVoiceAssessment): CreatorVoiceAssessment {
  return { ...assessment, note: assessment.note?.trim() ? assessment.note.trim() : null };
}

export interface ComparisonCapture {
  plan: VoiceComparisonPlan;
  prompts: PromptPair;
  outputs: null;
  claimCheck: null;
  rubric: null;
  creatorAssessment: null;
  latencyMs: null;
  tokenUsage: null;
}

export function prepareVoiceComparison(input: {
  shared: { topic: string; sourceMaterial: string; creatorNotes: string; format: string; channel: string };
  auth: VoiceComparisonAuthorization;
  systemPrompt: string;
  userPrompt: string;
  observedStyleSnippet: string | null;
}): ComparisonCapture {
  return {
    plan: planVoiceComparison(input.shared, input.auth),
    prompts: pairVoicePrompts({
      systemPrompt: input.systemPrompt,
      userPrompt: input.userPrompt,
      observedStyleSnippet: input.observedStyleSnippet,
    }),
    outputs: null,
    claimCheck: null,
    rubric: null,
    creatorAssessment: null,
    latencyMs: null,
    tokenUsage: null,
  };
}

export async function runVoiceComparison<T>(
  plan: VoiceComparisonPlan,
  generate: (arm: "baseline" | "voice") => Promise<T>,
): Promise<{ baseline: T; voice: T }> {
  if (!plan.allowed) throw new VoiceComparisonBlocked(plan.reasons);
  const baseline = await generate("baseline");
  const voice = await generate("voice");
  return { baseline, voice };
}

function sha(text: string): string {
  return createHash("sha256").update(text).digest("hex").slice(0, 16);
}
