// Vercel serverless function: find real kids' activity programs via Claude + web search.
//
// Deliberately uses raw fetch (no @anthropic-ai/sdk) so the repo stays build-free and
// zero-install — the rest of the site is plain static HTML/JS on Vercel.
//
// Requires the ANTHROPIC_API_KEY environment variable (set in the Vercel dashboard:
// Project -> Settings -> Environment Variables). Without it, returns 503 {error:"no_key"}
// so the front-end can degrade gracefully to the static link-generator.

const ANTHROPIC_URL = "https://api.anthropic.com/v1/messages";
const MODEL = "claude-opus-4-8"; // switch to "claude-sonnet-4-6" to lower per-search cost
const MAX_CONTINUATIONS = 5; // web-search server loop can return stop_reason: "pause_turn"

function buildPrompt({ age, activities, city, province, area, budget, budgetUnit, schedule }) {
  var place = [area, city, province].filter(Boolean).join(", ");
  var lines = [
    `Find youth activity programs a parent can register a ${age}-year-old child for.`,
    `Activity types wanted: ${activities}.`,
    `Area: ${place}, Canada.`,
  ];
  if (budget) lines.push(`Budget: up to $${budget} per ${budgetUnit || "season"} — only include programs at or under this; note when a subsidy (Jumpstart, KidSport) could help.`);
  if (schedule) lines.push(`Preferred schedule: ${schedule} — prefer programs that fit these times; skip ones that clearly conflict.`);
  lines.push(
    ``,
    `Use web search to find REAL, currently-available programs in this area (municipal`,
    `recreation registration portals, local clubs/associations, schools, studios). Cover`,
    `the requested activity types and all seasons (fall, winter, spring, summer`,
    `camps/clinics) that accept a child of this age. Respect the budget and schedule`,
    `filters above. Prefer official registration pages over directories.`,
    ``,
    `Return ONLY a single JSON array inside a \`\`\`json code fence — no prose before or`,
    `after. Each element must be an object with these exact keys (use null if unknown):`,
    `{`,
    `  "name": string,                 // program / class name`,
    `  "activity": string,             // which requested type this is (e.g. "Soccer")`,
    `  "organization": string,         // who runs it (city, club, studio)`,
    `  "location": string,             // venue or area`,
    `  "cost": string,                 // e.g. "$180 / season" or "$25 drop-in"`,
    `  "schedule": string,             // days/times`,
    `  "season": string,               // e.g. "Fall 2026" or "Summer camp"`,
    `  "registration_opens": string,   // date or "open now"`,
    `  "registration_closes": string,  // date or null`,
    `  "age_range": string,            // e.g. "4-6 yrs (U6)"`,
    `  "signup_url": string,           // direct registration link`,
    `  "notes": string                 // anything useful (resident pricing, waitlist, subsidy)`,
    `}`,
    `Return up to 10 of the best-matching programs. If you genuinely find none, return [].`
  );
  return lines.join("\n");
}

function extractListings(content) {
  // content is the assistant's content array; gather all text blocks.
  const text = (content || [])
    .filter((b) => b && b.type === "text" && typeof b.text === "string")
    .map((b) => b.text)
    .join("\n");

  // Prefer a fenced ```json block; fall back to the first bare [...] array.
  let jsonStr = null;
  const fence = text.match(/```json\s*([\s\S]*?)```/i) || text.match(/```\s*([\s\S]*?)```/);
  if (fence) {
    jsonStr = fence[1].trim();
  } else {
    const start = text.indexOf("[");
    const end = text.lastIndexOf("]");
    if (start !== -1 && end > start) jsonStr = text.slice(start, end + 1);
  }
  if (!jsonStr) return null;
  try {
    const parsed = JSON.parse(jsonStr);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

async function readJsonBody(req) {
  if (req.body) {
    return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  }
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString("utf8");
  return raw ? JSON.parse(raw) : {};
}

module.exports = async function handler(req, res) {
  const apiKey = process.env.ANTHROPIC_API_KEY;

  // Health probe + missing-key signal (lets the UI hide the AI button gracefully).
  if (!apiKey) {
    res.status(503).json({ error: "no_key" });
    return;
  }
  if (req.method === "GET") {
    res.status(200).json({ ok: true });
    return;
  }
  if (req.method !== "POST") {
    res.status(405).json({ error: "method_not_allowed" });
    return;
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    res.status(400).json({ error: "bad_json" });
    return;
  }

  const age = String(body.age || "").trim();
  // Accept either an array of activity types or a comma-separated string.
  const activities = Array.isArray(body.activities)
    ? body.activities.join(", ")
    : String(body.activities || body.activity || "").trim();
  const city = String(body.city || "").trim();
  const province = String(body.province || "").trim();
  const area = String(body.area || "").trim();
  const budget = String(body.budget || "").trim();
  const budgetUnit = String(body.budgetUnit || "").trim();
  const schedule = Array.isArray(body.schedule)
    ? body.schedule.join(", ")
    : String(body.schedule || "").trim();
  if (!age || !activities || !city) {
    res.status(400).json({ error: "missing_fields" });
    return;
  }

  const tools = [{ type: "web_search_20260209", name: "web_search" }];
  let messages = [{ role: "user", content: buildPrompt({ age, activities, city, province, area, budget, budgetUnit, schedule }) }];

  try {
    let final = null;
    for (let i = 0; i <= MAX_CONTINUATIONS; i++) {
      const resp = await fetch(ANTHROPIC_URL, {
        method: "POST",
        headers: {
          "x-api-key": apiKey,
          "anthropic-version": "2023-06-01",
          "content-type": "application/json",
        },
        body: JSON.stringify({ model: MODEL, max_tokens: 8000, tools, messages }),
      });

      if (!resp.ok) {
        const detail = await resp.text();
        res.status(502).json({ error: "upstream", status: resp.status, detail });
        return;
      }

      const data = await resp.json();

      if (data.stop_reason === "pause_turn") {
        // Server-side web-search loop hit its iteration cap — resume by re-sending.
        messages = [messages[0], { role: "assistant", content: data.content }];
        continue;
      }

      final = data;
      break;
    }

    if (!final) {
      res.status(504).json({ error: "no_final_response" });
      return;
    }

    if (final.stop_reason === "refusal") {
      res.status(200).json({ listings: [], refused: true });
      return;
    }

    const listings = extractListings(final.content);
    if (listings === null) {
      res.status(200).json({ listings: [], parse_failed: true });
      return;
    }

    res.status(200).json({ listings });
  } catch (err) {
    res.status(500).json({ error: "server_error", detail: String(err && err.message || err) });
  }
};
