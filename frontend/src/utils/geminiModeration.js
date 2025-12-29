const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

if (!API_KEY) {
  throw new Error("Gemini API key missing");
}

// ============================================
// HELPER FUNCTION - API CALL WITH RETRY
// ============================================

async function callGeminiAPI(prompt, retries = 2) {
  const MODEL = "gemini-2.5-flash";
  
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "x-goog-api-key": API_KEY,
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
        const errorData = await res.json();
        
        if (res.status === 429) {
          console.warn(`⚠️ Gemini quota exceeded (attempt ${attempt + 1}/${retries + 1})`);
          
          if (attempt < retries) {
            const waitTime = Math.pow(2, attempt) * 1000;
            console.log(`Retrying in ${waitTime / 1000}s...`);
            await new Promise(resolve => setTimeout(resolve, waitTime));
            continue;
          }
          
          throw new Error("QUOTA_EXCEEDED");
        }
        
        throw new Error(`API Error: ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await res.json();
      const rawText = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!rawText) {
        throw new Error("Empty response from AI");
      }

      const match = rawText.match(/\{[\s\S]*\}/);
      if (!match) {
        throw new Error("Invalid JSON from AI");
      }

      return JSON.parse(match[0]);
      
    } catch (err) {
      if (attempt === retries || err.message === "QUOTA_EXCEEDED") {
        throw err;
      }
      console.warn(`Attempt ${attempt + 1} failed, retrying...`);
    }
  }
}

// ============================================
// COMMENT MODERATION
// ============================================

export async function checkCommentWithGemini({
  postTitle,
  postContent,
  commentContent,
}) {
  try {
    const prompt = `
You are a strict JSON API.

POST:
Title: "${postTitle}"
Content: "${postContent}"

COMMENT:
"${commentContent}"

Return ONLY valid JSON. No markdown. No explanation.

Schema:
{
  "relevant": boolean,
  "spam": boolean,
  "reason": string
}
`;

    return await callGeminiAPI(prompt);
    
  } catch (error) {
    if (error.message === "QUOTA_EXCEEDED") {
      console.warn("⚠️ AI moderation unavailable - allowing comment");
      return {
        relevant: true,
        spam: false,
        reason: "AI moderation temporarily unavailable"
      };
    }
    throw error;
  }
}

// ============================================
// PROJECT MODERATION
// ============================================

export async function checkProjectWithGemini({
  title,
  description,
  fundNeeded,
  tags,
}) {
  try {
    const prompt = `
You are a strict JSON API for moderating student project submissions.

PROJECT SUBMISSION:
Title: "${title}"
Description: "${description}"
Funding Required: ₹${fundNeeded}
Tags: ${tags.length > 0 ? tags.join(", ") : "None"}

Evaluate if this is a legitimate, reasonable college project.

Check for:
1. Real, genuine project (not spam/joke/inappropriate)
2. Reasonable funding (₹5,000 - ₹2,00,000 typical)
3. Clear description with genuine effort
4. Appropriate for college platform
5. Not a scam or get-rich-quick scheme

Return ONLY valid JSON. No markdown. No explanation.

Schema:
{
  "legitimate": boolean,
  "spam": boolean,
  "reasonable": boolean,
  "reason": string
}
`;

    return await callGeminiAPI(prompt);
    
  } catch (error) {
    if (error.message === "QUOTA_EXCEEDED") {
      console.warn("⚠️ AI moderation unavailable - using basic validation");
      
      const titleTooShort = title.trim().length < 5;
      const descTooShort = description.trim().length < 20;
      const fundingTooHigh = fundNeeded > 500000;
      const fundingTooLow = fundNeeded < 1000;
      
      if (titleTooShort || descTooShort) {
        return {
          legitimate: false,
          spam: false,
          reasonable: false,
          reason: "Project title and description are too short. Please provide more details."
        };
      }
      
      if (fundingTooHigh) {
        return {
          legitimate: true,
          spam: false,
          reasonable: false,
          reason: "Funding amount seems unusually high for a student project (>₹5L)."
        };
      }
      
      if (fundingTooLow) {
        return {
          legitimate: true,
          spam: false,
          reasonable: false,
          reason: "Funding amount seems too low (<₹1K). Consider if you need external funding."
        };
      }
      
      return {
        legitimate: true,
        spam: false,
        reasonable: true,
        reason: "Basic validation passed (AI unavailable)"
      };
    }
    throw error;
  }
}

// ============================================
// QUESTION MODERATION
// ============================================

export async function checkQuestionWithGemini({ title, body }) {
  try {
    const prompt = `
You are a strict JSON API for moderating student questions.

QUESTION:
Title: "${title}"
Body: "${body}"

Check if this is a legitimate, relevant question for a college Q&A platform.

Return ONLY valid JSON. No markdown. No explanation.

Schema:
{
  "legitimate": boolean,
  "spam": boolean,
  "reason": string
}

- legitimate: true if genuine question
- spam: true if spam/inappropriate
- reason: brief explanation
`;

    return await callGeminiAPI(prompt);
    
  } catch (error) {
    if (error.message === "QUOTA_EXCEEDED") {
      console.warn("⚠️ AI moderation unavailable");
      return {
        legitimate: title.length >= 5,
        spam: false,
        reason: "Basic validation (AI unavailable)"
      };
    }
    throw error;
  }
}

// ============================================
// ANSWER MODERATION
// ============================================

export async function checkAnswerWithGemini({ questionTitle, questionBody, answerText }) {
  try {
    const prompt = `
You are a strict JSON API for moderating answers to student questions.

QUESTION:
Title: "${questionTitle}"
Body: "${questionBody}"

ANSWER:
"${answerText}"

Check if this answer is helpful, relevant, and appropriate.

Return ONLY valid JSON. No markdown. No explanation.

Schema:
{
  "relevant": boolean,
  "spam": boolean,
  "helpful": boolean,
  "reason": string
}

- relevant: true if answer addresses the question
- spam: true if spam/inappropriate
- helpful: true if provides useful information
- reason: brief explanation
`;

    return await callGeminiAPI(prompt);
    
  } catch (error) {
    if (error.message === "QUOTA_EXCEEDED") {
      console.warn("⚠️ AI moderation unavailable");
      return {
        relevant: true,
        spam: false,
        helpful: answerText.length >= 20,
        reason: "Basic validation (AI unavailable)"
      };
    }
    throw error;
  }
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