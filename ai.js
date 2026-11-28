import { CreateMLCEngine } from "https://esm.run/@mlc-ai/web-llm";

const MODEL_ID = "Qwen2.5-1.5B-Instruct-q4f16_1-MLC";
let enginePromise;

export async function getEngine(onProgress = () => {}) {
  if (!enginePromise) {
    enginePromise = CreateMLCEngine(MODEL_ID, {
      initProgressCallback: (progress) => onProgress(progress.text || "Memuat model AI…")
    }).catch(error => {
      enginePromise = null;
      throw error;
    });
  }
  return enginePromise;
}

export async function* generateReply(engine, messages) {
  const stream = await engine.chat.completions.create({
    messages,
    stream: true,
    temperature: 0.7,
    max_tokens: 1200
  });
  for await (const chunk of stream) {
    const token = chunk.choices?.[0]?.delta?.content;
    if (token) yield token;
  }
}