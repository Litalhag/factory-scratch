const { test, before, after } = require("node:test");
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
