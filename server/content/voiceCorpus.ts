/**
 * Creator-approved voice corpus.
 *
 * A sample enters only when the owner marks it explicit, says it is their
 * writing, and says it contains no personal information. Generated text,
 * ordinary edits, and method fixtures never qualify. Approval does not
 * activate a style profile.
 */

import { z } from "zod";
import { voiceSampleBlockReason } from "./style";

export const VOICE_CORPUS_VERSION = 1;
export const MAX_VOICE_CORPUS_SAMPLES = 40;

export const voiceCorpusFormats = [
  "technical_explanation",
  "opinion",
  "short_social",
  "long_form",
] as const;

const sampleSchema = z.object({
  id: z.string().trim().min(1).max(80),
  text: z.string().min(1).max(20_000),
  format: z.enum(voiceCorpusFormats),
  platform: z.string().trim().max(30).nullable().optional(),
  provenance: z.string().trim().min(1).max(200),
  origin: z.enum(["creator", "method_fixture"]),
  containsPersonalInformation: z.boolean(),
  approval: z.object({
    status: z.enum(["approved", "revoked", "excluded"]),
    explicit: z.boolean(),
    at: z.string().datetime(),
  }),
});

export const voiceCorpusImportSchema = z.object({
  version: z.literal(VOICE_CORPUS_VERSION),
  samples: z.array(sampleSchema).max(MAX_VOICE_CORPUS_SAMPLES),
});

export type VoiceCorpusImport = z.infer<typeof voiceCorpusImportSchema>;
export type VoiceCorpusSampleInput = VoiceCorpusImport["samples"][number];

export interface AcceptedVoiceSample {
  id: string;
  text: string;
  format: VoiceCorpusSampleInput["format"];
  platform: string | null;
  provenance: string;
  approvedAt: string;
  charCount: number;
  wordCount: number;
}

export interface RejectedVoiceSample {
  id: string;
  reason: string;
}

export interface VoiceCorpusParse {
  accepted: AcceptedVoiceSample[];
  rejected: RejectedVoiceSample[];
}

export function parseVoiceCorpusImport(raw: unknown): VoiceCorpusParse {
  const parsed = voiceCorpusImportSchema.parse(raw);
  const accepted: AcceptedVoiceSample[] = [];
  const rejected: RejectedVoiceSample[] = [];
  const seen = new Set<string>();

  for (const sample of parsed.samples) {
    if (seen.has(sample.id)) {
      rejected.push({ id: sample.id, reason: "duplicate id" });
      continue;
    }
    seen.add(sample.id);
    const reason = corpusRejectionReason(sample);
    if (reason) {
      rejected.push({ id: sample.id, reason });
      continue;
    }
    const text = sample.text.replace(/\r\n/g, "\n").trim();
    accepted.push({
      id: sample.id,
      text,
      format: sample.format,
      platform: sample.platform?.trim() ? sample.platform.trim().toLowerCase() : null,
      provenance: sample.provenance,
      approvedAt: sample.approval.at,
      charCount: text.length,
      wordCount: text.split(/\s+/).filter(Boolean).length,
    });
  }

  return { accepted, rejected };
}

export function corpusRejectionReason(sample: VoiceCorpusSampleInput): string | null {
  if (sample.origin !== "creator") return "method fixtures are not creator writing";
  if (sample.containsPersonalInformation) return "personal information is not accepted in the corpus";
  if (sample.approval.explicit !== true) return "approval must be explicit";
  if (sample.approval.status !== "approved") return `approval status is ${sample.approval.status}`;
  const blocked = voiceSampleBlockReason(sample.provenance);
  if (blocked) return blocked;
  return null;
}

export function revokeVoiceSample(
  corpus: VoiceCorpusImport,
  id: string,
  at: string,
): VoiceCorpusImport {
  return setSampleStatus(corpus, id, "revoked", at);
}

export function excludeVoiceSample(
  corpus: VoiceCorpusImport,
  id: string,
  at: string,
): VoiceCorpusImport {
  return setSampleStatus(corpus, id, "excluded", at);
}

function setSampleStatus(
  corpus: VoiceCorpusImport,
  id: string,
  status: "revoked" | "excluded",
  at: string,
): VoiceCorpusImport {
  z.string().datetime().parse(at);
  const index = corpus.samples.findIndex((sample) => sample.id === id);
  if (index < 0) throw new Error(`voice corpus sample ${id} was not found`);
  const samples = corpus.samples.slice();
  const current = samples[index]!;
  samples[index] = {
    ...current,
    approval: { status, explicit: true, at },
  };
  return { version: corpus.version, samples };
}
