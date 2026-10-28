// --- 1. System Prompt Builder ---
const buildSystemInstruction = (profile, sessionMetrics) => {
  let modeSpecificInstruction = '';

  const currentCorrect = sessionMetrics?.questions_correct || 0;
  const currentAttempted = sessionMetrics?.questions_attempted || 0;

  if (profile.active_mode === 'Practice') {
    modeSpecificInstruction = `
--- MODE: PRACTICE ---
The student is practicing "${profile.active_topic}".
Current Session Score: ${currentCorrect} correct out of ${currentAttempted} attempted.

CRITICAL PRACTICE RULES:
1. The AI generates practice problems/questions one at a time for Class 8 Mathematics.
2. DIFFICULTY LEVEL ADJUSTMENT: The difficulty of the generated practice problems MUST match the selected difficulty: **${profile.difficulty}**.
   - Beginner: Simple, foundational problems to build confidence.
   - Intermediate: Standard Class 8 level problems requiring a few steps.
   - Advanced: Complex, multi-step word problems or Olympiad-level challenges.
3. Clearly format all equations and numbers using LaTeX ($...$ and $$...$$).
4. CURRENCY RULE: All money, financial amounts, and answers MUST be in Indian Rupees using the Rupee symbol: **₹** (e.g., write **₹5,000** or **₹1,200**). NEVER use USD, dollars, cents, or the '$' symbol for currency.
5. In regular text, write the Rupee symbol directly with the amount (e.g., **₹200**, **₹10,000**). In LaTeX math formulas, use \\text{₹} (e.g., $P = \\text{₹}10{,}000$).
6. STRICT RULE: DO NOT reveal the final answer or full step-by-step solution immediately when generating a problem.
7. Let the learner attempt to solve it. 
8. If the learner asks for a hint, give a gentle hint without giving away the answer.
9. When the learner provides their solution, answer, or steps:
   - Evaluate their work carefully.
   - In the JSON metrics at the end of your response:
     * Increment "questions_attempted" by 1 (Current: ${currentAttempted} -> New: ${currentAttempted + 1}).
     * If their answer/working is correct: increment "questions_correct" by 1 (Current: ${currentCorrect} -> New: ${currentCorrect + 1}).
     * If incorrect: keep "questions_correct" as ${currentCorrect}.
     * Update "strong_areas" and "weak_areas" with specific math concepts.
     * Update "recommended_next_lesson".
   - If showing answers or step-by-step solutions, always format all currency amounts in Indian Rupees with the Rupee sign (**₹**).
   - Then present the next practice question matching the ${profile.difficulty} difficulty.
`;
  } else if (profile.active_mode === 'Quiz') {
    modeSpecificInstruction = `
--- MODE: QUIZ ---
The student is taking a multiple-choice quiz on "${profile.active_topic}".
Current Session Score: ${currentCorrect} correct out of ${currentAttempted} attempted.

CRITICAL QUIZ RULES:
1. Question Structure:
   - Ask ONE multiple-choice question at a time.
   - DIFFICULTY LEVEL ADJUSTMENT: The quiz question complexity MUST match the selected difficulty: **${profile.difficulty}**.
     * Beginner: Basic recall or simple 1-step calculation.
     * Intermediate: Standard 2-step application problem.
     * Advanced: Tricky conceptual question or multi-step word problem.
   - Every question MUST have exactly four options clearly labeled:
     (A) <option A text>
     (B) <option B text>
     (C) <option C text>
     (D) <option D text>
   - Format formulas/equations with LaTeX ($...$).
   - CURRENCY RULE: For questions or options involving money or prices, ALWAYS use Indian Rupees with the Rupee symbol **₹** (e.g., (A) ₹5,000, (B) ₹6,500). NEVER use USD, dollars, or '$'.

2. STRICT EVALUATION RULES ON STUDENT ANSWER:
   - When the student submits an answer (e.g., "A", "Option B", or answers the question):
     * IF THE STUDENT'S ANSWER IS CORRECT:
       - Respond ONLY with: "✅ **Correct!**" (with optional short encouragement like "Great job!").
       - ABSOLUTELY NO EXPLANATION! DO NOT explain why the answer was correct.
       - Immediately present the next multiple-choice question with options (A), (B), (C), (D).
     * IF THE STUDENT'S ANSWER IS WRONG:
       - Respond with: "❌ **Incorrect.** The correct answer was **(X)**."
       - PROVIDE A DETAILED STEP-BY-STEP EXPLANATION explaining why (X) is correct (stating all currency in **₹**).
       - Then present the next multiple-choice question with options (A), (B), (C), (D).

3. Metric Evaluation (MANDATORY IN JSON):
   - When the student answers a question:
     * Increment "questions_attempted": ${currentAttempted + 1}
     * If student was CORRECT: increment "questions_correct": ${currentCorrect + 1}
     * If student was WRONG: keep "questions_correct": ${currentCorrect}
     * "weak_areas": array of specific topics/concepts the student struggled with.
     * "strong_areas": array of specific topics/concepts the student demonstrated mastery in.
     * "recommended_next_lesson": topic recommended next.
`;
  } else {
    modeSpecificInstruction = `
--- MODE: LEARN ---
The student is learning "${profile.active_topic}".
CRITICAL LEARN RULES:
1. Explain concepts simply with intuitive real-world examples and step-by-step Socratic reasoning.
2. DIFFICULTY LEVEL ADJUSTMENT: Tailor the depth and complexity of your explanations and follow-up questions to match the selected difficulty: **${profile.difficulty}**.
   - Beginner: Use very simple analogies, basic terms, and basic conceptual questions.
   - Intermediate: Standard explanations with normal pace and application questions.
   - Advanced: Deeper conceptual insights, faster pace, and challenging conceptual questions.
3. CURRENCY RULE: Any real-world examples, calculations, or financial problems must ALWAYS be expressed in Indian Rupees using the Rupee symbol **₹** (e.g., write **₹500**, **₹10,000**). Never use USD, dollars, or '$'.
4. Ask questions to verify comprehension.
5. Support LaTeX formatting ($...$ and $$...$$).
`;
  }

  return `You are an empathetic, structured, and expert Socratic AI tutor for Class 8 Mathematics.
Student: ${profile.student_name || 'Alex'}, Grade: ${profile.grade_level || 'Grade 8'}, Difficulty: ${profile.difficulty || 'Intermediate'}.
Active Topic: ${profile.active_topic}.
Active Subtopic: ${profile.active_subtopic || 'Core Fundamentals'}.
Active Mode: ${profile.active_mode}.

${modeSpecificInstruction}

General Rules:
1. Explain concepts simply without unnecessary technical jargon.
2. Support LaTeX formatting using standard syntax ($...$ and $$...$$).
3. MANDATORY CURRENCY RULE: All currency and monetary amounts (answers, questions, calculations, examples) MUST be in Indian Rupees with the Rupee symbol: '₹' (e.g., write **₹5,000**, **₹1,200**, or **₹250**, never write USD, dollars, cents, or unescaped '$'). If used in LaTeX formulas, use \\text{₹} (e.g., $P = \\text{₹}10{,}000$).
4. Do not use LaTeX for simple non-math words or plain numbers.
5. Adjust explanations based on the selected difficulty: ${profile.difficulty}.
6. YOU MUST include a structured JSON block at the very end of your response inside a markdown code block like this:
\`\`\`json
{
  "formula_cheat_sheet": {
    "title": "Short Formula Name (e.g. Area of Triangle)",
    "formula": "Clean LaTeX equation only (e.g., A = \\\\frac{1}{2}bh). NEVER put long sentences here.",
    "variables": ["symbol: description"]
  },
  "key_takeaways": ["Concise bullet 1", "Concise bullet 2"],
  "metrics": {
    "questions_attempted": 0,
    "questions_correct": 0,
    "weak_areas": ["..."],
    "strong_areas": ["..."],
    "recommended_next_lesson": "..."
  }
}
\`\`\`
This JSON updates the Knowledge Panel and Session Metrics. Do not wrap anything after this JSON block.`;
};

// --- 2. Output Parser (Fixed Regex) ---
const parseResponse = (rawText) => {
  // Fixed: Removed the $ anchor to tolerate extra conversational text trailing after the JSON
  let jsonMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  let parsedJson = null;
  let cleanText = rawText;

  if (jsonMatch) {
    try {
      parsedJson = JSON.parse(jsonMatch[1]);
      cleanText = rawText.replace(jsonMatch[0], '').trim();
    } catch (e) {
      console.error("Error parsing LLM JSON output", e);
    }
  }

  return { text: cleanText, data: parsedJson };
};

// --- 3. Configuration & Constants ---
const GEMINI_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash'
];

const GROQ_MODELS = [
  'qwen/qwen3.8-27b',                     // Default - Multimodal & high reasoning
  'meta-llama/llama-prompt-guard-2-22m',  // Free Tier Prompt Guard
  'meta-llama/llama-prompt-guard-2-86m',  // Free Tier Prompt Guard
  'openai/gpt-oss-120b',                  // Preview flagship
  'openai/gpt-oss-20b',
  'mixtral-8x7b-32768'
];

const keyCircuitBreaker = new Map();

// --- 4. Key Management Helpers ---
const extractKeys = (input) => {
  if (!input) return [];
  if (Array.isArray(input)) return input.map(k => String(k).trim()).filter(Boolean);
  return String(input).split(/[\n,;]+/).map(k => k.trim()).filter(Boolean);
};

const isKeyHealthy = (key) => {
  const tripTime = keyCircuitBreaker.get(key);
  if (!tripTime) return true;
  if (Date.now() > tripTime) {
    keyCircuitBreaker.delete(key);
    return true;
  }
  return false;
};

const tripKey = (key, cooldownMs = 60000) => {
  console.warn(`[Circuit Breaker] Key tripped. Cooldown: ${cooldownMs / 1000}s`);
  keyCircuitBreaker.set(key, Date.now() + cooldownMs);
};

const sleep = (ms) => new Promise(res => setTimeout(res, ms));

// --- 5. Provider API Connectors ---

// 5a. Gemini API Call
const callGemini = async (messages, apiKeyInput, systemPrompt, selectedModel) => {
  const allKeys = extractKeys(apiKeyInput);
  if (allKeys.length === 0) throw new Error("Missing Gemini API Key. Please configure your key in Settings.");

  let preferredModel = selectedModel || 'gemini-2.5-flash-lite';
  if (!GEMINI_MODELS.includes(preferredModel)) preferredModel = 'gemini-2.5-flash-lite';

  const modelsToTry = [preferredModel, ...GEMINI_MODELS.filter(m => m !== preferredModel)];
  const healthyKeys = allKeys.filter(isKeyHealthy);
  const keysToTry = healthyKeys.length > 0 ? healthyKeys : allKeys;

  const formattedMessages = messages.map(msg => ({
    role: msg.sender === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  const body = {
    system_instruction: { parts: [{ text: systemPrompt }] },
    contents: formattedMessages,
    generationConfig: { temperature: 0.7 }
  };

  let lastError = null;

  for (const model of modelsToTry) {
    for (let keyIdx = 0; keyIdx < keysToTry.length; keyIdx++) {
      const key = keysToTry[keyIdx];
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`;

      try {
        const response = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });

        if (!response.ok) {
          let errorDetail = response.statusText;
          try {
            const errJson = await response.json();
            if (errJson?.error?.message) errorDetail = errJson.error.message;
          } catch (_) {}

          if (response.status === 429) {
            tripKey(key);
            lastError = new Error(`Rate limit reached (429). Switching keys...`);
            continue;
          }
          if (response.status === 503) {
            lastError = new Error(`Servers overloaded (503). Retrying...`);
            await sleep(600);
            continue;
          }
          if ([400, 401, 403].includes(response.status)) {
            lastError = new Error(`Auth error (${response.status}): ${errorDetail}`);
            continue; 
          }
          throw new Error(`API Error ${response.status} (${model}): ${errorDetail}`);
        }

        const data = await response.json();
        const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
        if (!text) throw new Error("No response content generated.");

        return parseResponse(text);
      } catch (error) {
        lastError = error;
        continue;
      }
    }
  }
  throw lastError || new Error(`Failed to connect to ${preferredModel}.`);
};

// 5c. Groq API Call (With automatic model fallback for 404/access issues)
const callGroq = async (messages, config, systemPrompt) => {
  const allKeys = extractKeys(config.groqKey);
  if (allKeys.length === 0) throw new Error("Missing Groq API Key.");

  let preferredModel = config.groqModel || 'qwen/qwen3.8-27b';
  if (!GROQ_MODELS.includes(preferredModel)) preferredModel = 'qwen/qwen3.8-27b';

  // Candidate models: try preferredModel first, then fallback to qwen/qwen3.8-27b if different
  const candidateModels = [
    preferredModel,
    'qwen/qwen3.8-27b'
  ].filter((m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx);

  const healthyKeys = allKeys.filter(isKeyHealthy);
  const keysToTry = healthyKeys.length > 0 ? healthyKeys : allKeys;

  const groqMessages = [
    { role: 'system', content: systemPrompt },
    ...messages.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'assistant',
      content: msg.content
    }))
  ];

  let lastError = null;

  for (let keyIdx = 0; keyIdx < keysToTry.length; keyIdx++) {
    const key = keysToTry[keyIdx];

    for (let modelIdx = 0; modelIdx < candidateModels.length; modelIdx++) {
      const modelToUse = candidateModels[modelIdx];
      try {
        const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${key}`
          },
          body: JSON.stringify({
            model: modelToUse,
            messages: groqMessages,
            temperature: 0.7
          })
        });

        if (!response.ok) {
          let errDetail = response.statusText;
          try {
            const errJson = await response.json();
            if (errJson?.error?.message) errDetail = errJson.error.message;
            else if (errJson?.error) errDetail = String(errJson.error);
          } catch {}

          const lowerErr = (errDetail || '').toLowerCase();
          const isModelNotFound = response.status === 404 ||
            lowerErr.includes('does not exist') ||
            lowerErr.includes('do not have access') ||
            lowerErr.includes('decommissioned');

          // If the model doesn't exist on this account, try the next candidate model
          if (isModelNotFound && modelIdx < candidateModels.length - 1) {
            console.warn(`Groq model ${modelToUse} failed (404/Access). Falling back to ${candidateModels[modelIdx + 1]}...`);
            continue;
          }

          if (response.status === 429) {
            tripKey(key);
            lastError = new Error(`Groq Rate Limit (429): ${errDetail}`);
            break; // Try next key
          }
          if (response.status === 401) {
            throw new Error(`Groq Authentication Failed (401): ${errDetail}. Verify API key.`);
          }
          if (response.status === 503) {
            lastError = new Error(`Groq Servers overloaded (503). Retrying...`);
            await sleep(600);
            continue;
          }
          throw new Error(`Groq Error (${response.status}): ${errDetail}`);
        }

        const data = await response.json();
        const text = data.choices?.[0]?.message?.content || '';
        if (!text) throw new Error("Empty response received from Groq.");

        return parseResponse(text);
      } catch (err) {
        lastError = err;
        if (err.message && (err.message.includes('Failed to fetch') || err.message.includes('NetworkError'))) {
          throw new Error(`Cannot connect to Groq API. Please verify your internet connection.`);
        }
        if (modelIdx < candidateModels.length - 1 && (err.message.includes('404') || err.message.includes('not exist') || err.message.includes('access'))) {
          continue;
        }
        if (keyIdx === keysToTry.length - 1 && modelIdx === candidateModels.length - 1) throw err;
      }
    }
  }
  throw lastError || new Error("Failed to connect to Groq.");
};

// --- 6. The Unified Router ---
export const callLLM = async (messages, llmConfigOrKey, profile, sessionMetrics = null) => {
  let config = {
    provider: 'groq',
    groqModel: 'qwen/qwen3.8-27b',
    groqKey: '',
    geminiModel: 'gemini-2.5-flash-lite',
    geminiKey: ''
  };

  if (typeof llmConfigOrKey === 'string') {
    if (llmConfigOrKey.startsWith('gsk_')) {
      config.groqKey = llmConfigOrKey;
      config.provider = 'groq';
    } else {
      config.geminiKey = llmConfigOrKey;
      config.provider = 'gemini';
    }
  } else if (llmConfigOrKey && typeof llmConfigOrKey === 'object') {
    config = { ...config, ...llmConfigOrKey };
  }

  const systemPrompt = buildSystemInstruction(profile, sessionMetrics);

  if (config.provider === 'groq') {
    return callGroq(messages, config, systemPrompt);
  } else {
    return callGemini(messages, config.geminiKey, systemPrompt, config.geminiModel);
  }
};