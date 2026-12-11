const { test, before, after, mock } = require("node:test");
const assert = require("node:assert/strict");
const app = require("./server");

let server;
let base;

before(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once("listening", resolve));
  base = `http://localhost:${server.address().port}`;
});

after(() => server.close());

const create = (body) =>
  fetch(`${base}/links`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

const visit = (code) => fetch(`${base}/${code}`, { redirect: "manual" });

test("create returns 201 with code and url", async () => {
  const res = await create({ url: "https://example.com" });
  assert.equal(res.status, 201);
  const body = await res.json();
  assert.deepEqual(Object.keys(body).sort(), ["code", "url"]);
  assert.equal(body.url, "https://example.com");
});

test("create without url returns 400", async () => {
  const res = await create({});
  assert.equal(res.status, 400);
});

test("visiting a link returns 302", async () => {
  const { code } = await (await create({ url: "https://example.com" })).json();
  const res = await visit(code);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), "https://example.com");
});

test("visiting an unknown code returns 404", async () => {
  const res = await visit("nope");
  assert.equal(res.status, 404);
});

// Sent as raw JSON so that 30.0 reaches the server as written.
const createWithTtl = (ttl) =>
  fetch(`${base}/links`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: `{"url":"https://example.com","ttl_days":${ttl}}`,
  });

for (const ttl of ["1", "365", "30.0"]) {
  test(`accepts ttl_days ${ttl}`, async () => {
    const res = await createWithTtl(ttl);
    assert.equal(res.status, 201);
  });
}

for (const ttl of ["0", "-1", "1.5", "366", '"30"', "true", "[]", "{}", "null"]) {
  test(`rejects ttl_days ${ttl}`, async () => {
    const res = await createWithTtl(ttl);
    assert.equal(res.status, 400);
    assert.deepEqual(await res.json(), { error: "ttl_days must be a whole number from 1 to 365" });
  });
}

const CREATED = Date.parse("2026-12-11T10:00:00.000Z");
const EXPIRES = Date.parse("2026-12-12T10:00:00.000Z");

// Creates a link with the clock frozen at CREATED; the test then moves the clock.
const createAtMockedTime = async (t, body) => {
  mock.timers.enable({ apis: ["Date"], now: CREATED });
  t.after(() => mock.timers.reset());
  return (await (await create(body)).json()).code;
};

test("a ttl_days 1 link redirects until the last millisecond", async (t) => {
  const code = await createAtMockedTime(t, { url: "https://example.com", ttl_days: 1 });
  mock.timers.setTime(EXPIRES - 1);
  const res = await visit(code);
  assert.equal(res.status, 302);
  assert.equal(res.headers.get("location"), "https://example.com");
});

test("a ttl_days 1 link returns 410 from the expiry instant on", async (t) => {
  const code = await createAtMockedTime(t, { url: "https://example.com", ttl_days: 1 });
  for (const now of [EXPIRES, EXPIRES + 1, Date.parse("2030-01-01T00:00:00.000Z")]) {
    mock.timers.setTime(now);
    const res = await visit(code);
    assert.equal(res.status, 410);
    assert.equal(res.headers.get("location"), null);
    assert.equal(await res.text(), "Gone");
  }
});

test("a link without ttl_days still redirects years later", async (t) => {
  const code = await createAtMockedTime(t, { url: "https://example.com" });
  mock.timers.setTime(Date.parse("2036-12-11T10:00:00.000Z"));
  const res = await visit(code);
  assert.equal(res.status, 302);
});
