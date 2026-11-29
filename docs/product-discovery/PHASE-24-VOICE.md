# Phase 24 — voice, as of 2026-11-29

Phase 24 is not complete. The archive called the style pipeline implemented. This page is the current reading of the code plus the one change made in this session.

## What already existed

Creator writing and observed style are separate stores.

- Explicit preference lives on `user_profile` and is rendered by `getBrandSystemPrompt` in `server/brandSystemPrompt.ts`. Observations do not overwrite it.
- Samples are `references` (`shared/schema.ts`). `sourceType` is the channel. `provenance` is how the row entered.
- `requestStyleAnalysis` freezes the text, then `runStyleAnalysis` writes an inactive `style_profiles` row. `activateStyleProfile` is the only activation. New profiles stay `isActive: false`.
- `assembleContext` labels an active observed profile as evidence that does not override the explicit preference.
- Generation policy in `server/content/policy.ts` forbids invented metrics, quotes, dates, and first-person experiences that are absent from evidence or creator notes.
- `server/intelligence/quality/claimCheck.ts` flags ungrounded first person. Expertise is a separate profile in `server/intelligence/expertise/profile.ts`.
- Creator edits are recorded by `server/content/learning/edit.ts` and `record.ts` as `artifact_revision`. Those records do not activate a style profile.

## What this session changed

`voiceSampleBlockReason` in `server/content/style.ts` refuses provenance `generated`, `artifact`, `ai`, `model`, and `human_edit`. `requestStyleAnalysis` throws `StyleServiceInputError` before it claims an analysis row, unless `approveAsVoiceSample` is true. The snapshot then stores `voiceSampleApproval: "explicit"`. The resulting profile is still inactive until `activateStyleProfile`.

The flag is optional on `POST /references/:id/style-analysis`, `POST /style/analyses`, and the agent tool `analyze_reference_content`. Omitting it keeps the refusal.

No schema change. No new generation pipeline. Video Factory was not touched.

## Humanizer

The humanizer skill (`~/.cursor/skills/humanizer/SKILL.md`) removes signs of AI-generated writing. `docs/product-discovery/ENVIRONMENT_INVENTORY.md` says not to use it to evade detectors or to invent anecdotes. It is not called from generation. A sample outranks a generic phrase list. The product already has the claim check for invented experience.

## Evaluation

`server/content/voiceRubric.ts` scores a draft against a fixture sample. It counts a short list of generic phrases and flags first person when the sample has none. That is a comparison of two strings.

`server/content/voiceEval.ts` adds measurable gaps against an approved corpus: sentence length, short and long sentence rates, recurring phrases, paragraph and list counts, the same generic-phrase list, repeated trigrams, the registered format character limit, and `auditArtifactClaims`. Each metric's definition, procedure, and limitation is `VOICE_METRICS`. Subjective fields stay null. There is no voice-match score.

With the checked-in corpus empty, a fixture draft `I migrated the cluster.` measured: sentence length 4, corpus baseline null, reason `no creator-approved samples`, 23 characters against the existing x_post limit of 280, `withinLimit` true, claim check `unsupportedCount` 1 with flag `ungrounded_first_person`, generic phrases none. That fixture is not creator writing and is not a live generation.

## Phase 24B

Not complete. Live generation did not run.

The import file is `docs/product-discovery/voice-corpus.import.json`. It has `version: 1` and `samples: []`. `parseVoiceCorpusImport` accepts a sample only when `origin` is `creator`, `containsPersonalInformation` is false, `approval.explicit` is true, `approval.status` is `approved`, and provenance is not `generated`, `artifact`, `ai`, `model`, or `human_edit`. Revoke and exclude set that status and remove the sample from the accepted set. Approval does not call `activateStyleProfile`. Personal text is not copied into the rejection reason.

`planVoiceComparison` fixes the run count at 2. It allows a call only when the approved sample count is at least 1, the provider and model are named, `providerApproved` is true, `pricePerRunUsd` is a positive number, and `spendingCapUsd` covers `pricePerRunUsd * 2`. None of those owner values are set in the repo. The repo has no model price, so this session did not invent one. `runVoiceComparison` throws `VoiceComparisonBlocked` before the generate function is called. `pairVoicePrompts` keeps one user prompt, redacts `sk-` tokens, and adds or removes only the `OBSERVED STYLE` line. `prepareVoiceComparison` leaves outputs, claim check, rubric, creator assessment, latency, and token usage null.

`recordCreatorAssessment` stores the blind labels the owner picks. It has no score field. `blindComparison` is stable for a pair id.

Learning proposal accept still only updates proposal status. It does not change generation settings. `buildVoiceImprovementProposal` refuses a suggestion inferred from an artifact edit. `applyVoiceActivationDecision` calls the supplied activate function only after `explicitOwnerApproval`. That function is not mounted on a new route. The existing activation path remains `activateStyleProfile`. Explicit `user_profile` fields are not rewritten. `approveAsVoiceSample` stays the analysis flag it already was. It does not put a row into this corpus.

## Still open

- The owner has not supplied creator writing. Until `voice-corpus.import.json` has real samples, there is no creator baseline and no live comparison.
- No spending cap and no provider approval are recorded. Do not run the comparison before both are set.
- Tone, personality, technical depth, analogies, and expertise are not measured here. They stay in the creator assessment.
- Stability across repeated generations was not measured, because generation did not run.
- The owner asked to merge this with the UI edits on 2026-11-29. Phase 24 is still not complete.

## Owner request

Paste your own writing into `docs/product-discovery/voice-corpus.import.json`. Do not include addresses, private names, credentials, or unpublished personal stories. One object per sample:

```json
{
  "id": "short-stable-id",
  "text": "the writing, unchanged",
  "format": "technical_explanation",
  "platform": "x",
  "provenance": "pasted_text",
  "origin": "creator",
  "containsPersonalInformation": false,
  "approval": { "status": "approved", "explicit": true, "at": "2026-11-29T08:00:00.000Z" }
}
```

`format` is one of `technical_explanation`, `opinion`, `short_social`, `long_form`. `provenance` for your own paste is `pasted_text` or `manual`. To drop a sample later, set `approval.status` to `revoked` or `excluded` and update `at`.

Also name the provider, the model, a price per run in USD, and a spending cap that covers two runs. Say in writing that the provider is approved. Recommended default until then: leave the corpus empty and do not generate.

## Owner question

Should a generated artifact the owner has edited be eligible for voice analysis only through `approveAsVoiceSample: true`, which is the default now, or should an edit that the owner marks "this is my voice" be a separate stored decision? Recommended default: keep the explicit flag, and do not infer approval from the edit itself. That flag still does not add the row to the corpus.
