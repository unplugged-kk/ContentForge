/**
 * Offline comparison of a draft against a creator sample.
 * This does not call a model and does not rewrite text.
 * A lower generic-phrase count is not proof that live generation matches a voice.
 */

const GENERIC_PHRASES = [
  "delve",
  "tapestry",
  "it's important to note",
  "as an ai",
  "leverage",
  "cutting-edge",
  "in today's fast-paced",
];

const UNGROUNDED_FIRST_PERSON = /\bI (spent|led|built|shipped|remember|watched)\b/i;

export interface VoiceRubricScore {
  genericPhrases: string[];
  ungroundedFirstPerson: boolean;
}

export function scoreAgainstSample(draft: string, sample: string): VoiceRubricScore {
  const lower = draft.toLowerCase();
  const genericPhrases = GENERIC_PHRASES.filter((phrase) => lower.includes(phrase));
  const sampleHasFirstPerson = /\bI\b/.test(sample);
  return {
    genericPhrases,
    ungroundedFirstPerson: !sampleHasFirstPerson && UNGROUNDED_FIRST_PERSON.test(draft),
  };
}
