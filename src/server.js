const express = require("express");
const crypto = require("crypto");

const app = express();
app.use(express.json());

const links = new Map(); // code -> { url, createdAt, expires_at (ISO UTC, or null for no expiry) }

app.post("/links", (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: "url is required" });
  if (Object.hasOwn(req.body, "ttl_days")) {
    const ttl = req.body.ttl_days;
    if (!Number.isInteger(ttl) || ttl < 1 || ttl > 365) {
      return res.status(400).json({ error: "ttl_days must be a whole number from 1 to 365" });
    }
  }
  const code = crypto.randomBytes(4).toString("hex");
  const now = Date.now();
  const createdAt = new Date(now).toISOString();
  const expires_at = Object.hasOwn(req.body, "ttl_days")
    ? new Date(now + req.body.ttl_days * 86_400_000).toISOString()
    : null;
  links.set(code, { url, createdAt, expires_at });
  res.status(201).json({ code, url });
});

app.get("/:code", (req, res) => {
  const link = links.get(req.params.code);
  if (!link) return res.status(404).send("Not found");
  if (link.expires_at !== null && Date.now() >= Date.parse(link.expires_at)) {
    return res.status(410).send("Gone");
  }
  res.redirect(link.url);
});

const PORT = process.env.PORT || 3200;
if (require.main === module) {
  app.listen(PORT, () => console.log(`snipshort listening on ${PORT}`));
}

module.exports = app;
