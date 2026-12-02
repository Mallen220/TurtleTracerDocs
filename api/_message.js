// Copyright 2026 Matthew Allen. Licensed under the Modified Apache License, Version 2.0.
// Turns a feedback or rating from the Turtle Tracer app into a Discord message.
// The leading underscore keeps Vercel from serving this file as an endpoint.

const ORANGE = 16753920;
const RED = 16711680;
const GREEN = 65280;

const clamp = (text, max) =>
  text.length > max ? text.slice(0, max) + "..." : text;

/** The text if it is a string, trimmed and shortened to `max`, else "". */
function text(value, max) {
  return typeof value === "string" ? clamp(value.trim(), max) : "";
}

/**
 * The Discord message for a submission, or a string saying what is wrong with it.
 * `{ kind: "issue", version, description, contact? }` or
 * `{ kind: "rating", version, rating: 1-5, description? }`.
 */
export function buildMessage(body) {
  if (!body || typeof body !== "object") return "Expected a JSON object.";
  const version = text(body.version, 20);
  if (!/^[\w.+-]+$/.test(version)) return "Missing or invalid version.";
  const description = text(body.description, 4000);
  const footer = { text: "Turtle Tracer Feedback" };
  const timestamp = new Date().toISOString();
  let embed;

  if (body.kind === "issue") {
    if (!description) return "Missing description.";
    const fields = [{ name: "Version", value: `v${version}`, inline: true }];
    const contact = text(body.contact, 200);
    if (contact)
      fields.push({ name: "Contact Info", value: contact, inline: true });
    embed = {
      title: "New Issue / Feature Request",
      color: ORANGE,
      description,
      fields,
    };
  } else if (body.kind === "rating") {
    const stars = body.rating;
    if (!Number.isInteger(stars) || stars < 1 || stars > 5)
      return "Rating must be 1 to 5.";
    const fields = [
      { name: "Rating", value: `Stars: ${stars} / 5`, inline: true },
      { name: "Version", value: `v${version}`, inline: true },
    ];
    if (description) {
      fields.push({
        name: "Additional Feedback",
        value: clamp(description, 1000),
        inline: false,
      });
    }
    embed = {
      title: "New Rating Received",
      color: stars <= 2 ? RED : stars === 3 ? ORANGE : GREEN,
      fields,
    };
  } else {
    return "Unknown kind.";
  }

  // No mentions: a message from a stranger must not ping anyone.
  return {
    allowed_mentions: { parse: [] },
    embeds: [{ ...embed, footer, timestamp }],
  };
}
