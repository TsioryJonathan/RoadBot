import { test } from "node:test";
import assert from "node:assert/strict";
import {
  createAIRouter,
  getProviders,
  retryAfterMs,
  AIError,
  cleanJson,
} from "../src/lib/ai/providers";
import { parseSurveyResult } from "../src/lib/ai/schema";
const json = (value: unknown) =>
  new Response(JSON.stringify(value), {
    headers: { "Content-Type": "application/json" },
  });
const completion = () =>
  json({ choices: [{ message: { content: '{"ok":true}' } }] });
const validate = (v: unknown) => {
  assert.deepEqual(v, { ok: true });
  return v;
};

test("free providers take precedence; duplicate and empty CSV keys are removed", () => {
  const providers = getProviders({
    GEMINI_API_KEYS: " a, b, a, ,",
    GROQ_API_KEY: "c",
    DEEPSEEK_API_KEYS: "d",
  });
  assert.deepEqual(
    providers.map((p) => p.name),
    ["gemini", "groq", "deepseek"],
  );
  assert.deepEqual(providers[0].keys, ["a", "b"]);
  assert.deepEqual(
    getProviders({ AI_PROVIDER_PRIORITY: "groq", DEEPSEEK_API_KEY: "paid" }),
    [],
  );
  assert.throws(() => getProviders({ AI_PROVIDER_PRIORITY: "grok" }), AIError);
});
test("429 rotates keys, respects Retry-After and avoids the paid provider", async () => {
  let now = 1000;
  const calls: string[] = [];
  const fetcher = (async (_url, init) => {
    const key = (init?.headers as Record<string, string>).Authorization;
    calls.push(key);
    return key === "Bearer limited"
      ? new Response(null, { status: 429, headers: { "Retry-After": "120" } })
      : completion();
  }) as typeof fetch;
  const generate = createAIRouter(
    {
      AI_PROVIDER_PRIORITY: "groq,deepseek",
      GROQ_API_KEYS: "limited,working",
      DEEPSEEK_API_KEYS: "paid",
    },
    fetcher,
    () => now,
  );
  await generate("system", "input", validate);
  await generate("system", "input", validate);
  assert.deepEqual(calls, [
    "Bearer limited",
    "Bearer working",
    "Bearer working",
  ]);
  now += 121000;
});
test("falls back to next provider only after all limited keys", async () => {
  const calls: string[] = [];
  const fetcher = (async (url) => {
    calls.push(String(url));
    return String(url).includes("groq")
      ? new Response(null, { status: 429 })
      : completion();
  }) as typeof fetch;
  const generate = createAIRouter(
    {
      AI_PROVIDER_PRIORITY: "groq,deepseek",
      GROQ_API_KEYS: "a,b",
      DEEPSEEK_API_KEYS: "paid",
    },
    fetcher,
  );
  const result = await generate("system", "input", validate);
  assert.equal(result.provider, "deepseek");
  assert.equal(calls.length, 3);
});
test("free-only configuration never spends DeepSeek credit", async () => {
  const calls: string[] = [];
  const generate = createAIRouter(
    {
      AI_PROVIDER_PRIORITY: "groq",
      GROQ_API_KEYS: "a",
      DEEPSEEK_API_KEYS: "paid",
    },
    (async (url) => {
      calls.push(String(url));
      return new Response(null, { status: 429 });
    }) as typeof fetch,
  );
  await assert.rejects(generate("system", "input", validate), AIError);
  assert.equal(calls.length, 1);
  assert.ok(calls[0].includes("groq"));
});
test("cooldown expires and the priority provider is retried", async () => {
  let now = 0;
  let limited = true;
  const calls: string[] = [];
  const generate = createAIRouter(
    {
      AI_PROVIDER_PRIORITY: "groq,deepseek",
      GROQ_API_KEYS: "free",
      DEEPSEEK_API_KEYS: "paid",
    },
    (async (url) => {
      calls.push(String(url));
      return String(url).includes("groq") && limited
        ? new Response(null, { status: 429, headers: { "Retry-After": "3" } })
        : completion();
    }) as typeof fetch,
    () => now,
  );
  await generate("s", "i", validate);
  await generate("s", "i", validate);
  now = 4000;
  limited = false;
  assert.equal((await generate("s", "i", validate)).provider, "groq");
  assert.equal(calls.filter((c) => c.includes("groq")).length, 2);
});
test("Gemini uses a header key, bounded output and parses text parts", async () => {
  const generate = createAIRouter(
    { GEMINI_API_KEYS: "secret", AI_MAX_OUTPUT_TOKENS: "999999" },
    (async (url, init) => {
      assert.ok(!String(url).includes("secret"));
      assert.equal(
        (init?.headers as Record<string, string>)["x-goog-api-key"],
        "secret",
      );
      const body = JSON.parse(String(init?.body));
      assert.equal(body.generationConfig.maxOutputTokens, 8000);
      assert.equal(body.generationConfig.responseMimeType, "application/json");
      return json({
        candidates: [
          {
            content: {
              parts: [
                { thought: true, text: "internal" },
                { text: '{"ok":true}' },
              ],
            },
          },
        ],
      });
    }) as typeof fetch,
  );
  assert.equal((await generate("s", "i", validate)).provider, "gemini");
});
test("bad credentials rotate and invalid provider JSON falls back without billing another key", async () => {
  const calls: string[] = [];
  const generate = createAIRouter(
    {
      AI_PROVIDER_PRIORITY: "groq,deepseek",
      GROQ_API_KEYS: "bad,malformed,unused",
      DEEPSEEK_API_KEYS: "paid",
    },
    (async (url, init) => {
      const key = (init?.headers as Record<string, string>).Authorization;
      calls.push(key);
      if (key === "Bearer bad") return new Response(null, { status: 401 });
      if (key === "Bearer malformed")
        return json({ choices: [{ message: { content: "broken json" } }] });
      return completion();
    }) as typeof fetch,
  );
  await generate("s", "i", validate);
  assert.deepEqual(calls, ["Bearer bad", "Bearer malformed", "Bearer paid"]);
});
test("aborted requests and missing configuration fail safely", async () => {
  await assert.rejects(createAIRouter({})("s", "i", validate), AIError);
  let calls = 0;
  const generate = createAIRouter({ GROQ_API_KEY: "a" }, (async () => {
    calls++;
    return completion();
  }) as typeof fetch);
  await assert.rejects(
    generate("s", "i", validate, AbortSignal.abort()),
    AIError,
  );
  assert.equal(calls, 0);
});
test("Retry-After supports seconds, HTTP dates and invalid values", () => {
  assert.equal(retryAfterMs("120", 0), 120000);
  assert.equal(retryAfterMs("Thu, 01 Jan 1970 00:02:00 GMT", 0), 120000);
  assert.equal(retryAfterMs("bad", 0), 60000);
  assert.equal(retryAfterMs(null, 0), 60000);
  assert.equal(retryAfterMs("-1", 0), 1000);
});
test("result validation rejects missing fields, unsafe URLs and missing steps", () => {
  const job = {
    title: "Développeur",
    duration: "1 an",
    salary: "Variable",
    prerequisites: [],
    description: {
      overview: "Profil adapté",
      environment: "Bureau",
      missions: [],
      responsibilities: [],
      skills: [],
    },
    resources: [{ name: "MDN", href: "https://developer.mozilla.org" }],
    steps: Array.from({ length: 4 }, () => ({
      title: "Apprendre",
      description: "Pratiquer",
      duration: "1 mois",
    })),
  };
  assert.equal(parseSurveyResult({ jobs: Array(4).fill(job) }).jobs.length, 4);
  assert.throws(() => parseSurveyResult({ jobs: [job] }));
  assert.throws(() =>
    parseSurveyResult({
      jobs: Array(4).fill({
        ...job,
        resources: [{ name: "Bad", href: "javascript:alert(1)" }],
      }),
    }),
  );
  assert.throws(() =>
    parseSurveyResult({ jobs: Array(4).fill({ ...job, steps: [] }) }),
  );
});

test("leaked tokenizer markers and code fences are stripped", () => {
  assert.equal(
    cleanJson('```json\n{"ok":<|endoftext|>true}\n```'),
    '{"ok":true}',
  );
});

test("a dropped connection is retried once on the same key", async () => {
  let calls = 0;
  const router = createAIRouter(
    { AI_PROVIDER_PRIORITY: "deepseek", DEEPSEEK_API_KEYS: "k" },
    async () => {
      if (calls++ === 0) throw new TypeError("fetch failed");
      return completion();
    },
  );
  const { provider } = await router("s", "i", validate);
  assert.equal(provider, "deepseek");
  assert.equal(calls, 2);
});
