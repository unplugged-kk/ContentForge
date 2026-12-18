/**
 * Measurable comparison of a draft to an approved voice corpus.
 *
 * Numbers come from the existing text statistics and the claim check.
 * Subjective creator judgments are left empty. An empty corpus produces
 * no baseline. This module does not call a model and does not score "voice match".
 */

import { getFormatProfile } from "./formatProfiles";
import { auditArtifactClaims } from "../intelligence/quality/claimCheck";
import {
  aggregateTextStatistics,
  computeTextStatistics,
  extractBoundedPhrases,
  type TextStatistics,
} from "./styleStats";
import type { AcceptedVoiceSample } from "./voiceCorpus";
import { scoreAgainstSample } from "./voiceRubric";

export interface VoiceMetricSpec {
  id: string;
  definition: string;
  procedure: string;
  limitation: string;
}

export const VOICE_METRICS: readonly VoiceMetricSpec[] = [
  {
    id: "sentence_length",
    definition: "Mean words per sentence, and the absolute gap from the corpus mean.",
    procedure: "computeTextStatistics on the draft and on each approved sample, then aggregateTextStatistics.",
    limitation: "Sentence splits follow . ! ? and miss fragments that omit those marks.",
  },
  {
    id: "sentence_rhythm",
    definition: "Share of sentences of 8 words or fewer, and share of sentences of 25 words or more.",
    procedure: "shortSentenceFrequency and longSentenceFrequency from computeTextStatistics.",
    limitation: "The 8 and 25 cutoffs are the existing style-statistics cutoffs. They are not a personality measure.",
  },
  {
    id: "vocabulary_overlap",
    definition: "How many recurring 2- and 3-word phrases from the corpus also appear in the draft.",
    procedure: "extractBoundedPhrases on the approved texts, then count those phrases in the lowercased draft.",
    limitation: "A phrase must occur in at least two samples before it counts. One sample yields no recurring phrases.",
  },
  {
    id: "formatting",
    definition: "Paragraph count and list markers per thousand words.",
    procedure: "paragraphCount and listUsage from computeTextStatistics.",
    limitation: "Lists are lines that start with -, *, or a number. Other layouts are not counted.",
  },
  {
    id: "generic_phrasing",
    definition: "Count of a fixed phrase list that is generic in this product's rubric.",
    procedure: "scoreAgainstSample against the joined approved text.",
    limitation: "The list is small and fixed. Absence of those phrases is not proof of a voice.",
  },
  {
    id: "unsupported_first_person",
    definition: "Whether the draft states a first-person experience the claim check cannot ground.",
    procedure: "auditArtifactClaims with the supplied evidence and creator notes.",
    limitation: "Without evidence and creator notes the check is not run, and the result stays unmeasured.",
  },
  {
    id: "factual_preservation",
    definition: "Count of claims the existing claim check marks unsupported, including uncited numbers.",
    procedure: "unsupportedCount from auditArtifactClaims.",
    limitation: "The check sees numbers and a fixed set of first-person patterns. It does not judge truth.",
  },
  {
    id: "platform_suitability",
    definition: "Whether the draft's character count is within the registered format profile limit.",
    procedure: "getFormatProfile(format, channel).constraints.maxCharacters compared with the draft length.",
    limitation: "Only formats that already have a profile have a limit. Others stay unmeasured.",
  },
  {
    id: "repetition",
    definition: "How many of the draft's own 3-word phrases occur more than once.",
    procedure: "Count repeated 3-grams inside the draft after dropping the style-statistics stopwords.",
    limitation: "Repeated function words are already dropped. Technical terms that repeat on purpose still count.",
  },
];

const SUBJECTIVE = [
  "sounds_like_creator",
  "technical_perspective",
  "generic_ai_language",
  "unsupported_personal_claims",
  "would_publish",
] as const;

export interface MeasuredNumber {
  draft: number;
  corpus: number | null;
  absoluteGap: number | null;
}

export interface VoiceEvaluation {
  liveGeneration: false;
  creatorBaseline: boolean;
  sampleCount: number;
  unmeasuredReason: string | null;
  measurable: {
    sentenceLength: MeasuredNumber;
    shortSentenceRate: MeasuredNumber;
    longSentenceRate: MeasuredNumber;
    recurringPhrasesInDraft: number | null;
    paragraphCount: MeasuredNumber;
    listUsagePerThousand: MeasuredNumber;
    genericPhrases: string[];
    repeatedTrigrams: number;
    platform: { characters: number; limit: number | null; withinLimit: boolean | null };
    claimCheck: { measured: false; reason: string } | { measured: true; unsupportedCount: number; flags: string[] };
  };
  subjective: Record<(typeof SUBJECTIVE)[number], null>;
}

export function evaluateVoiceDraft(input: {
  draft: string;
  samples: AcceptedVoiceSample[];
  format?: string;
  channel?: string;
  evidence?: { id: number; text: string }[];
  creatorNotes?: string | null;
}): VoiceEvaluation {
  const draftStats = computeTextStatistics(input.draft);
  const creatorSamples = input.samples;
  const hasCorpus = creatorSamples.length > 0;
  const corpusStats = hasCorpus
    ? aggregateTextStatistics(creatorSamples.map((sample) => computeTextStatistics(sample.text)))
    : null;
  const joined = creatorSamples.map((sample) => sample.text).join("\n");
  const phrases = hasCorpus ? extractBoundedPhrases(creatorSamples.map((sample) => sample.text)) : null;
  const lower = input.draft.toLowerCase();
  const recurringHits = phrases
    ? phrases.recurring.filter((phrase) => lower.includes(phrase)).length
    : null;
  const generic = scoreAgainstSample(input.draft, joined).genericPhrases;
  const profile = input.format && input.channel ? getFormatProfile(input.format, input.channel) : undefined;
  const limit = profile?.constraints.maxCharacters ?? null;

  return {
    liveGeneration: false,
    creatorBaseline: hasCorpus,
    sampleCount: creatorSamples.length,
    unmeasuredReason: hasCorpus ? null : "no creator-approved samples",
    measurable: {
      sentenceLength: gap(draftStats.averageSentenceLength, corpusStats?.averageSentenceLength ?? null),
      shortSentenceRate: gap(draftStats.shortSentenceFrequency, corpusStats?.shortSentenceFrequency ?? null),
      longSentenceRate: gap(draftStats.longSentenceFrequency, corpusStats?.longSentenceFrequency ?? null),
      recurringPhrasesInDraft: recurringHits,
      paragraphCount: gap(draftStats.paragraphCount, corpusStats?.paragraphCount ?? null),
      listUsagePerThousand: gap(draftStats.listUsage, corpusStats?.listUsage ?? null),
      genericPhrases: generic,
      repeatedTrigrams: repeatedTrigrams(input.draft),
      platform: {
        characters: input.draft.length,
        limit,
        withinLimit: limit === null ? null : input.draft.length <= limit,
      },
      claimCheck: claimResult(input),
    },
    subjective: {
      sounds_like_creator: null,
      technical_perspective: null,
      generic_ai_language: null,
      unsupported_personal_claims: null,
      would_publish: null,
    },
  };
}

function gap(draft: number, corpus: number | null): MeasuredNumber {
  return {
    draft,
    corpus,
    absoluteGap: corpus === null ? null : Number(Math.abs(draft - corpus).toFixed(3)),
  };
}

function claimResult(input: {
  draft: string;
  evidence?: { id: number; text: string }[];
  creatorNotes?: string | null;
  format?: string;
  channel?: string;
}): VoiceEvaluation["measurable"]["claimCheck"] {
  if (!input.evidence || !input.format || !input.channel) {
    return { measured: false, reason: "evidence, format, and channel are required before the claim check runs" };
  }
  const audited = auditArtifactClaims({
    format: input.format,
    channel: input.channel,
    payload: { text: input.draft },
    evidence: input.evidence,
    creatorNotes: input.creatorNotes ?? null,
  });
  return {
    measured: true,
    unsupportedCount: audited.unsupportedCount,
    flags: audited.qualityFlags,
  };
}

function repeatedTrigrams(text: string): number {
  const words = text
    .toLowerCase()
    .replace(/[^a-z0-9\s']/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 3);
  const counts = new Map<string, number>();
  for (let i = 0; i <= words.length - 3; i += 1) {
    const gram = words.slice(i, i + 3).join(" ");
    counts.set(gram, (counts.get(gram) ?? 0) + 1);
  }
  let repeated = 0;
  for (const count of Array.from(counts.values())) {
    if (count > 1) repeated += 1;
  }
  return repeated;
}

export function corpusBaseline(samples: AcceptedVoiceSample[]): TextStatistics | null {
  if (samples.length === 0) return null;
  return aggregateTextStatistics(samples.map((sample) => computeTextStatistics(sample.text)));
}
