import {
  matchDemoScenario,
  resolveDemoAnswer,
  type DemoScenario,
} from "@kodiai/shared";
import { env } from "./env";

export function useDemoAi(): boolean {
  if (env.demoMode) return true;
  return !env.deepseekApiKey;
}

export function resolveDemoAnalysis(code: string, language?: string) {
  const scenario = matchDemoScenario(code, language);
  return {
    scenario,
    analysis: {
      ...scenario.analysis,
      // If user edited code, still show fixture fixed/findings but keep their source in DB separately
      fixedCode: scenario.analysis.fixedCode,
    },
  };
}

export function resolveDemoChatAnswer(
  sourceCode: string | null,
  language: string | null,
  question: string,
): { scenario: DemoScenario; answer: string } {
  const scenario = matchDemoScenario(sourceCode ?? "", language);
  return { scenario, answer: resolveDemoAnswer(scenario, question) };
}

/** SSE body that streams answer word-by-word like real model. */
export function demoAnswerStream(answer: string, messageId: string): ReadableStream<Uint8Array> {
  const encoder = new TextEncoder();
  const chunks = answer.match(/\S+\s*/g) ?? [answer];

  return new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: "start", messageId })}\n\n`),
      );
      let full = "";
      for (const chunk of chunks) {
        full += chunk;
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "delta", content: chunk })}\n\n`),
        );
        await Bun.sleep(18);
      }
      controller.enqueue(
        encoder.encode(
          `data: ${JSON.stringify({ type: "done", messageId, content: full })}\n\n`,
        ),
      );
      controller.close();
    },
  });
}
