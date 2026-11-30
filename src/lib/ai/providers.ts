type Env = Record<string, string | undefined>;
type ProviderName = "gemini" | "groq" | "deepseek" | "openrouter";
type Provider = {
  name: ProviderName;
  keys: string[];
  model: string;
  url: string;
};
export class AIError extends Error {
  constructor(
    public code: "configuration" | "unavailable",
    public retryAfter = 60,
  ) {
    super(code);
  }
}
const csv = (v?: string) => [
  ...new Set(
    (v ?? "")
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean),
  ),
];
export function getProviders(env: Env): Provider[] {
  const names = csv(env.AI_PROVIDER_PRIORITY ?? "gemini,groq,deepseek");
  const definitions = {
    gemini: {
      keys: csv(
        env.GEMINI_API_KEYS ||
          env.GOOGLE_API_KEYS ||
          env.GEMINI_API_KEY ||
          env.GOOGLE_API_KEY,
      ),
      model: env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      url: "https://generativelanguage.googleapis.com/v1beta/models/",
    },
    groq: {
      keys: csv(env.GROQ_API_KEYS || env.GROQ_API_KEY),
      model: env.GROQ_MODEL || "openai/gpt-oss-20b",
      url: "https://api.groq.com/openai/v1/chat/completions",
    },
    deepseek: {
      keys: csv(env.DEEPSEEK_API_KEYS || env.DEEPSEEK_API_KEY),
      model: env.DEEPSEEK_MODEL || "deepseek-flash",
      url: "https://api.deepseek.com/chat/completions",
    },
    openrouter: {
      keys: csv(env.OPENROUTER_API_KEYS || env.OPENROUTER_API_KEY),
      model: env.OPENROUTER_MODEL || "openrouter/free",
      url: "https://openrouter.ai/api/v1/chat/completions",
    },
  };
  if (names.some((name) => !Object.hasOwn(definitions, name)))
    throw new AIError("configuration");
  return names
    .map((name) => ({
      name: name as ProviderName,
      ...definitions[name as ProviderName],
    }))
    .filter((p) => p.keys.length);
}
// Strip code fences and leaked tokenizer markers such as <|endoftext|>.
export const cleanJson = (text: string) =>
  text
    .replace(/<\|[a-z_]+\|>/gi, "")
    .replace(/^\s*```(?:json)?\s*|\s*```\s*$/g, "");
export function retryAfterMs(value: string | null, now = Date.now()) {
  const seconds = value === null ? NaN : Number(value);
  return Math.max(
    1000,
    Math.min(
      86_400_000,
      Number.isFinite(seconds)
        ? seconds * 1000
        : value && Number.isFinite(Date.parse(value))
          ? Date.parse(value) - now
          : 60_000,
    ),
  );
}

// Process-local cooldown only; credentials never leave the server or appear in logs.
export function createAIRouter(
  env: Env,
  fetcher: typeof fetch = fetch,
  now = Date.now,
) {
  const cooldowns = new Map<string, number>();
  const cursors = new Map<string, number>();
  return async function generate<T>(
    system: string,
    input: string,
    validate: (value: unknown) => T,
    signal?: AbortSignal,
  ): Promise<{ result: T; provider: string }> {
    const providers = getProviders(env);
    if (!providers.length) throw new AIError("configuration");
    const tokenSetting = Number(env.AI_MAX_OUTPUT_TOKENS || 3600);
    const maxTokens = Number.isFinite(tokenSetting)
      ? Math.min(8000, Math.max(2000, tokenSetting))
      : 3600;
    const budget = AbortSignal.any([
      AbortSignal.timeout(55_000),
      ...(signal ? [signal] : []),
    ]);
    let attempts = 0;
    let retried = false;
    for (const provider of providers) {
      const start = cursors.get(provider.name) ?? 0;
      for (let offset = 0; offset < provider.keys.length; offset++) {
        if (budget.aborted || attempts >= 12) throw new AIError("unavailable");
        const index = (start + offset) % provider.keys.length;
        const key = provider.keys[index];
        const credential = `${provider.name}:${key}`;
        if ((cooldowns.get(credential) ?? 0) > now()) continue;
        const fail = (reason: string) =>
          console.warn(`AI ${provider.name} #${index + 1} failed: ${reason}`);
        attempts++;
        const gemini = provider.name === "gemini";
        const body = gemini
          ? {
              systemInstruction: { parts: [{ text: system }] },
              contents: [{ role: "user", parts: [{ text: input }] }],
              generationConfig: {
                responseMimeType: "application/json",
                maxOutputTokens: maxTokens,
                temperature: 0.2,
                thinkingConfig: provider.model.startsWith("gemini-2.5")
                  ? { thinkingBudget: 0 }
                  : { thinkingLevel: "minimal" },
              },
            }
          : {
              model: provider.model,
              messages: [
                { role: "system", content: system },
                { role: "user", content: input },
              ],
              response_format: { type: "json_object" },
              max_tokens: maxTokens,
              ...(provider.name === "deepseek"
                ? { thinking: { type: "disabled" } }
                : {}),
              ...(provider.name === "groq" &&
              provider.model.startsWith("openai/gpt-oss")
                ? { reasoning_effort: "low", include_reasoning: false }
                : {}),
            };
        try {
          const response = await fetcher(
            gemini
              ? `${provider.url}${encodeURIComponent(provider.model)}:generateContent`
              : provider.url,
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                ...(gemini
                  ? { "x-goog-api-key": key }
                  : { Authorization: `Bearer ${key}` }),
              },
              body: JSON.stringify(body),
              signal: AbortSignal.any([budget, AbortSignal.timeout(45_000)]),
              cache: "no-store",
            },
          );
          if (!response.ok) {
            await response.body?.cancel();
            fail(`HTTP ${response.status}`);
            if (response.status === 429) {
              cooldowns.set(
                credential,
                now() +
                  retryAfterMs(response.headers.get("retry-after"), now()),
              );
              cursors.set(provider.name, (index + 1) % provider.keys.length);
              continue;
            }
            if ([401, 403].includes(response.status)) {
              cooldowns.set(credential, now() + 300_000);
              continue;
            }
            if (response.status >= 500) {
              cooldowns.set(credential, now() + 10_000);
              continue;
            }
            break; // Invalid model/parameters: another key cannot repair the request.
          }
          const data = await response.json();
          const content = gemini
            ? data.candidates?.[0]?.content?.parts
                ?.filter((p: { thought?: boolean }) => !p.thought)
                .map((p: { text?: string }) => p.text ?? "")
                .join("")
            : data.choices?.[0]?.message?.content;
          if (typeof content !== "string") {
            fail("empty response");
            break;
          }
          const result = validate(JSON.parse(cleanJson(content)));
          cursors.set(provider.name, index); // Keep priority until this credential is limited.
          return { result, provider: provider.name };
        } catch (error) {
          const network = error instanceof TypeError; // fetch connect/reset errors
          fail(
            error instanceof Error
              ? `${error.name}${network ? ` (${String((error as { cause?: { code?: string } }).cause?.code ?? "network")})` : ""}`
              : "unknown",
          );
          if (budget.aborted) throw new AIError("unavailable");
          // A dropped connection costs no output: retry the same key once.
          if (network && !retried) {
            retried = true;
            offset--;
            continue;
          }
          // Timeout/invalid JSON: try the next provider, avoiding repeated paid output.
          break;
        }
      }
    }
    const remaining = [...cooldowns.values()]
      .filter((t) => t > now())
      .map((t) => t - now());
    throw new AIError(
      "unavailable",
      Math.ceil((remaining.length ? Math.min(...remaining) : 60_000) / 1000),
    );
  };
}
export const generateWithFallback = createAIRouter(process.env);
