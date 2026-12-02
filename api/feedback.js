// Copyright 2026 Matthew Allen. Licensed under the Modified Apache License, Version 2.0.
import { buildMessage } from "./_message.js";

// Feedback endpoint for the Turtle Tracer app. The Discord webhook addresses are
// the DISCORD_ISSUES and DISCORD_RATINGS environment variables, never shipped in the app.
// The app calls this from its own window, so any origin may. It is public by design.
const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

export default async function handler(req, res) {
  for (const [name, value] of Object.entries(CORS)) res.setHeader(name, value);
  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST")
    return res.status(405).json({ error: "POST only." });

  const message = buildMessage(req.body);
  if (typeof message === "string")
    return res.status(400).json({ error: message });

  const url =
    req.body.kind === "issue"
      ? process.env.DISCORD_ISSUES
      : process.env.DISCORD_RATINGS;
  if (!url) return res.status(500).json({ error: "Not configured." });

  const discord = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(message),
  }).catch(() => null);
  if (!discord?.ok)
    return res.status(502).json({ error: "Could not deliver." });
  res.status(204).end();
}
