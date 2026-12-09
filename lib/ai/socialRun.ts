import { runHybrid } from "./orchestrator.ts";
import { extractJson } from "./validate.ts";
import { buildSocialAiPrompt, makeSocialCheck, makeSocialParser, mergeSocial, SOCIAL_AI_SYSTEM } from "./social.ts";
import { generateSocialContent } from "../socialGenerator.ts";
import type { AiConfig, AiProvider, Budget, HybridResult } from "./types.ts";
import type { GeneratedContent, GeneratorForm } from "../socialEngine.ts";

export async function runSocialAi(input: { form: GeneratorForm; generation: number; config: AiConfig; provider: AiProvider | null; budget: Budget | null }): Promise<HybridResult<GeneratedContent>> {
  const local = generateSocialContent(input.form, { hooks: [], ctas: [], structures: [], generation: input.generation });
  return runHybrid<GeneratedContent>({
    config: input.config,
    provider: input.provider,
    budget: input.budget,
    local,
    system: SOCIAL_AI_SYSTEM,
    user: buildSocialAiPrompt(input.form, local),
    extract: extractJson,
    parse: makeSocialParser(local),
    check: makeSocialCheck(input.form),
    merge: mergeSocial
  });
}
