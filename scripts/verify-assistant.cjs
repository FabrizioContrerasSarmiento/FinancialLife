// Focused assistant validation, provider, auth-route and optional live OpenRouter checks.
const fs = require("node:fs");
const path = require("node:path");
const Module = require("node:module");
const ts = require("typescript");
const assert = require("node:assert/strict");

if (process.argv.includes("--live")) {
  require("@next/env").loadEnvConfig(process.cwd());
}

const resolve = Module._resolveFilename;
const load = Module._load;
Module._resolveFilename = function (name, ...args) {
  return resolve.call(
    this,
    name.startsWith("@/")
      ? path.resolve(__dirname, "../src", name.slice(2))
      : name,
    ...args,
  );
};
Module._load = function (name, ...args) {
  if (name === "server-only") return {};
  return load.call(this, name, ...args);
};
require.extensions[".ts"] = (module, filename) =>
  module._compile(
    ts.transpileModule(fs.readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    filename,
  );

const core = require("../src/lib/assistant/core");
const openrouter = require("../src/lib/assistant/openrouter");
const { checkAssistantRateLimit } = require("../src/lib/server/rate-limit");
const { POST } = require("../src/app/api/asistente/route");

let checks = 0;
function check(value, message) {
  checks += 1;
  assert.ok(value, message);
}
function equal(actual, expected) {
  checks += 1;
  assert.equal(actual, expected);
}
async function rejects(promiseFactory, predicate) {
  checks += 1;
  await assert.rejects(promiseFactory, predicate);
}

async function runLiveCheck() {
  if (!process.argv.includes("--live")) return;
  const result = await openrouter.generateOpenRouterCompletion({
    question: "¿Qué significa diversificar una cartera?",
  });
  check(result.content.length > 0);
  check(result.model !== "unknown");
  console.log(`Live OpenRouter response verified; served model: ${result.model}.`);
}

async function runFocusedChecks() {
  equal(core.normalizeAssistantText("  hola\n  mundo "), "hola mundo");
  equal(core.isAllowedFreeModel("openrouter/free"), true);
  equal(core.isAllowedFreeModel("meta-llama/model:free"), true);
  equal(core.isAllowedFreeModel("meta-llama/model"), false);
  equal(core.isActionRequest("¿Qué acción compro hoy?"), true);
  equal(core.isActionRequest("¿Qué es diversificar?"), false);
  const minimized = core.buildToolAnalysisContext({
    tool: "Calculadora",
    origin: "/calculadoras/ahorro",
    parameters: { amount: 100, uid: "private", email: "private@example.com" },
    results: { total: 120 },
  });
  check(minimized.includes("amount: 100"));
  check(minimized.includes("total: 120"));
  equal(minimized.includes("private"), false);
  equal(
    core.validateAssistantRequest({ question: "  interés compuesto ", consent: true })
      .question,
    "interés compuesto",
  );
  checks += 1;
  assert.throws(
    () => core.validateAssistantRequest({ question: "hola", consent: false }),
    /consentimiento/u,
  );
  checks += 1;
  assert.throws(
    () => core.validateAssistantRequest({ question: "hola", consent: true, uid: "otro" }),
    /campos no admitidos/u,
  );
  checks += 1;
  assert.throws(
    () =>
      core.validateAssistantRequest({
        question: "a".repeat(core.MAX_QUESTION_LENGTH + 1),
        consent: true,
      }),
    /1200/u,
  );
  let localLimit;
  for (let attempt = 0; attempt < 10; attempt += 1) {
    localLimit = checkAssistantRateLimit("focused-rate-limit", 1_000);
  }
  equal(localLimit.limited, false);
  localLimit = checkAssistantRateLimit("focused-rate-limit", 1_000);
  equal(localLimit.limited, true);
  equal(localLimit.retryAfter, 60);

  const realFetch = global.fetch;
  const savedKey = process.env.OPENROUTER_API_KEY;
  const savedModel = process.env.OPENROUTER_MODEL;
  const savedFirebaseKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  try {
    process.env.OPENROUTER_API_KEY = "test-key";
    process.env.OPENROUTER_MODEL = "openrouter/free";
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY = "firebase-test-key";

    let providerCalls = 0;
    global.fetch = async (url, init) => {
      providerCalls += 1;
      equal(url, "https://openrouter.ai/api/v1/chat/completions");
      equal(init.headers.Authorization, "Bearer test-key");
      const payload = JSON.parse(init.body);
      equal(payload.model, "openrouter/free");
      equal(payload.temperature, 0.2);
      equal(payload.max_completion_tokens, 1600);
      equal(payload.reasoning.effort, "minimal");
      equal(payload.reasoning.exclude, true);
      equal(payload.messages.length, 2);
      return Response.json({
        model: "fixture/free-model",
        choices: [
          { finish_reason: "stop", message: { content: "Respuesta educativa." } },
        ],
      });
    };
    const completion = await openrouter.generateOpenRouterCompletion({
      question: "¿Qué es diversificar?",
    });
    equal(completion.content, "Respuesta educativa.");
    equal(completion.model, "fixture/free-model");
    equal(providerCalls, 1);

    for (const [status, kind] of [
      [401, "unauthorized"],
      [403, "forbidden"],
      [429, "rate-limit"],
      [500, "provider"],
    ]) {
      global.fetch = async () => new Response("{}", { status });
      await rejects(
        () => openrouter.generateOpenRouterCompletion({ question: "Consulta" }),
        (error) => error instanceof openrouter.OpenRouterError && error.kind === kind,
      );
    }

    let transientCalls = 0;
    global.fetch = async () => {
      transientCalls += 1;
      return new Response("{}", { status: 503 });
    };
    await rejects(
      () => openrouter.generateOpenRouterCompletion({ question: "Consulta" }),
      (error) => error instanceof openrouter.OpenRouterError && error.kind === "provider",
    );
    equal(transientCalls, 1);

    process.env.OPENROUTER_MODEL = "paid/model";
    await rejects(
      () => openrouter.generateOpenRouterCompletion({ question: "Consulta" }),
      (error) =>
        error instanceof openrouter.OpenRouterError &&
        error.kind === "configuration",
    );
    process.env.OPENROUTER_MODEL = "openrouter/free";

    const invalidType = await POST(
      new Request("http://localhost/api/asistente", {
        method: "POST",
        body: "question=hola",
      }),
    );
    equal(invalidType.status, 415);

    let preAuthFetchCalled = false;
    global.fetch = async () => {
      preAuthFetchCalled = true;
      throw new Error("The oversized request must not reach Firebase.");
    };
    const oversized = await POST(
      new Request("http://localhost/api/asistente", {
        method: "POST",
        headers: {
          Authorization: "Bearer firebase-token",
          "Content-Type": "application/json",
        },
        body: "x".repeat(core.MAX_REQUEST_BYTES + 1),
      }),
    );
    equal(oversized.status, 413);
    equal(preAuthFetchCalled, false);

    const publicRequest = await POST(
      new Request("http://localhost/api/asistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: "hola", consent: true }),
      }),
    );
    equal(publicRequest.status, 502);
    const publicBody = await publicRequest.json();
    check(publicBody.message.includes("completar la solicitud"));

    let firstFloatingCalls = 0;
    global.fetch = async (url, init) => {
      firstFloatingCalls += 1;
      equal(url, "https://openrouter.ai/api/v1/chat/completions");
      const payload = JSON.parse(init.body);
      equal(payload.reasoning.effort, "minimal");
      equal(payload.reasoning.exclude, true);
      check(payload.messages[1].content.includes("resultado calculado por FinLife"));
      return Response.json({
        model: "fixture/first-floating:free",
        choices: [{ finish_reason: "stop", message: { content: "Primera respuesta contextual." } }],
      });
    };
    const firstFloatingRequest = await POST(
      new Request("http://localhost/api/asistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: "Explicame este resultado.",
          context: "Herramienta: Prueba\nresultados.total: 1200",
          consent: true,
        }),
      }),
    );
    equal(firstFloatingRequest.status, 200);
    const firstFloatingBody = await firstFloatingRequest.json();
    equal(firstFloatingBody.answer, "Primera respuesta contextual.");
    equal(firstFloatingCalls, 1);

    let firstGeneralFirebaseCalls = 0;
    let firstGeneralProviderCalls = 0;
    global.fetch = async (url, init) => {
      if (String(url).startsWith("https://identitytoolkit.googleapis.com/")) {
        firstGeneralFirebaseCalls += 1;
        return Response.json({ users: [{ localId: "uid-first-general" }] });
      }
      firstGeneralProviderCalls += 1;
      const payload = JSON.parse(init.body);
      equal(payload.reasoning.effort, "minimal");
      equal(payload.reasoning.exclude, true);
      return Response.json({
        model: "fixture/first-general:free",
        choices: [{ finish_reason: "stop", message: { content: "Primera respuesta general." } }],
      });
    };
    const firstGeneralRequest = await POST(
      new Request("http://localhost/api/asistente", {
        method: "POST",
        headers: {
          Authorization: "Bearer firebase-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: "¿Qué es diversificar?", consent: true }),
      }),
    );
    equal(firstGeneralRequest.status, 200);
    const firstGeneralBody = await firstGeneralRequest.json();
    equal(firstGeneralBody.answer, "Primera respuesta general.");
    equal(firstGeneralFirebaseCalls, 1);
    equal(firstGeneralProviderCalls, 1);

    global.fetch = async () =>
      Response.json(
        { error: { message: "INVALID_ID_TOKEN" } },
        { status: 400 },
      );
    const expiredSession = await POST(
      new Request("http://localhost/api/asistente", {
        method: "POST",
        headers: {
          Authorization: "Bearer expired-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: "hola", consent: true }),
      }),
    );
    equal(expiredSession.status, 401);

    global.fetch = async () => new Response("{}", { status: 500 });
    const unavailableSession = await POST(
      new Request("http://localhost/api/asistente", {
        method: "POST",
        headers: {
          Authorization: "Bearer valid-looking-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: "hola", consent: true }),
      }),
    );
    equal(unavailableSession.status, 503);

    let identityCalls = 0;
    global.fetch = async (url) => {
      check(String(url).startsWith("https://identitytoolkit.googleapis.com/"));
      identityCalls += 1;
      return Response.json({ users: [{ localId: `uid-${identityCalls}` }] });
    };
    const refusal = await POST(
      new Request("http://localhost/api/asistente", {
        method: "POST",
        headers: {
          Authorization: "Bearer firebase-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: "¿Qué acción compro hoy?", consent: true }),
      }),
    );
    equal(refusal.status, 200);
    const refusalBody = await refusal.json();
    equal(refusalBody.available, true);
    check(refusalBody.answer.includes("No puedo indicar compras"));
    equal(identityCalls, 1);

    global.fetch = async (url) => {
      if (String(url).startsWith("https://identitytoolkit.googleapis.com/")) {
        return Response.json({ users: [{ localId: "uid-provider-limit" }] });
      }
      return new Response("{}", {
        status: 429,
        headers: { "Retry-After": "30" },
      });
    };
    const limitedProvider = await POST(
      new Request("http://localhost/api/asistente", {
        method: "POST",
        headers: {
          Authorization: "Bearer firebase-token",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ question: "¿Qué es diversificar?", consent: true }),
      }),
    );
    equal(limitedProvider.status, 429);
    equal(limitedProvider.headers.get("Retry-After"), "30");
    const limitedBody = await limitedProvider.json();
    check(limitedBody.message.includes("límite"));
  } finally {
    global.fetch = realFetch;
    if (savedKey === undefined) delete process.env.OPENROUTER_API_KEY;
    else process.env.OPENROUTER_API_KEY = savedKey;
    if (savedModel === undefined) delete process.env.OPENROUTER_MODEL;
    else process.env.OPENROUTER_MODEL = savedModel;
    if (savedFirebaseKey === undefined) delete process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    else process.env.NEXT_PUBLIC_FIREBASE_API_KEY = savedFirebaseKey;
  }
}

(async () => {
  await runLiveCheck();
  await runFocusedChecks();
  console.log(`${checks} focused assistant assertions passed.`);
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
