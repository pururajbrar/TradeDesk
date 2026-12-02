const express = require("express");

const { auth } = require("../middleware/auth");
const { buildContext, generateReply } = require("../services/aiService");

const router = express.Router();

router.use(auth);

const WINDOW_MS = 60 * 1000;
const MAX_REQUESTS = 30;
const requestBuckets = new Map();

function rateLimit(req, res, next) {
  const now = Date.now();
  const key = String(req.userId);
  const bucket = requestBuckets.get(key);

  if (!bucket || now - bucket.start > WINDOW_MS) {
    requestBuckets.set(key, { start: now, count: 1 });
    return next();
  }

  bucket.count += 1;

  if (bucket.count > MAX_REQUESTS) {
    return res.status(429).json({
      message: "Too many AI requests. Please wait a moment and try again.",
    });
  }

  return next();
}

function normalizeMessages(body = {}) {
  const raw = Array.isArray(body.messages)
    ? body.messages
    : typeof body.message === "string"
      ? [{ role: "user", content: body.message }]
      : [];

  return raw
    .filter(
      (message) =>
        message &&
        (message.role === "user" || message.role === "assistant") &&
        typeof message.content === "string"
    )
    .map((message) => ({
      role: message.role,
      content: message.content.trim().slice(0, 2000),
    }))
    .filter((message) => message.content.length > 0)
    .slice(-12);
}

// POST /ai/chat
router.post("/ai/chat", rateLimit, async (req, res) => {
  const messages = normalizeMessages(req.body);

  if (
    messages.length === 0 ||
    messages[messages.length - 1].role !== "user"
  ) {
    return res.status(400).json({ message: "Send a message to the AI coach." });
  }

  const context = await buildContext(req.userId);

  if (!context) {
    return res.status(404).json({ message: "User not found." });
  }

  const { reply, source } = await generateReply({ messages, context });

  return res.json({ reply, source });
});

module.exports = router;
