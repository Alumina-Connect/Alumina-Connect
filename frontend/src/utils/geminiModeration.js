const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error("Gemini API key missing");
}

export async function checkCommentWithGemini({
  postTitle,
  postContent,
  commentContent,
}) {
  const prompt = `
You are a strict JSON API.

POST:
Title: "${postTitle}"
Content: "${postContent}"

COMMENT:
"${commentContent}"

Return ONLY valid JSON.
No markdown.
No explanation.

Schema:
{
  "relevant": boolean,
  "spam": boolean,
  "reason": string
}
`;

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": API_KEY, // CORRECT WAY
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [{ text: prompt }],
          },
        ],
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    console.error("Gemini HTTP error:", err);
    throw new Error("AI moderation failed");
  }

  const data = await res.json();

  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error("Empty Gemini response");
  }

  // Extract JSON safely
  const match = rawText.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error("Invalid JSON from Gemini");
  }

  return JSON.parse(match[0]);
}

export async function checkPostWithGemini({
  title,
  content,
  category,
  tags = [],
}) {
  const prompt = `
You are a strict JSON moderation API for a professional alumni discussion platform.

POST:
Title: "${title}"
Category: "${category}"
Tags: ${tags.join(", ")}

Content:
"${content}"

Rules:
- Spam includes ads, links, promotions, meaningless text, repeated words
- Content must be useful to students or alumni

Return ONLY valid JSON.
No markdown.
No explanation.

Schema:
{
  "allowed": boolean,
  "spam": boolean,
  "reason": string
}
`;

  const res = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": API_KEY,
      },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    }
  );

  if (!res.ok) {
    const err = await res.text();
    console.error("Gemini HTTP error:", err);
    throw new Error("AI moderation failed");
  }

  const data = await res.json();
  const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

  if (!rawText) {
    throw new Error("Empty Gemini response");
  }

  const match = rawText.match(/\{[\s\S]*\}/);
  if (!match) {
    throw new Error("Invalid JSON from Gemini");
  }

  return JSON.parse(match[0]);
}