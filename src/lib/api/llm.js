import { buildSubjectPrompt } from '../prompts/subjectPrompts';
import { findTopicContext } from '../../data/curriculum';

// Supported Models
export const GROQ_MODELS = [
  'qwen/qwen3.8-27b',
  'meta-llama/llama-prompt-guard-2-22m',
  'meta-llama/llama-prompt-guard-2-86m',
  'openai/gpt-oss-120b',
  'openai/gpt-oss-20b',
  'mixtral-8x7b-32768'
];

export const GEMINI_MODELS = [
  'gemini-2.5-flash-lite',
  'gemini-3.1-flash-lite',
  'gemini-3.5-flash-lite',
  'gemini-2.0-flash-lite',
  'gemini-2.0-flash'
];

// Circuit Breaker for Rate-Limited Keys
const keyCircuitBreaker = new Map();

export const extractKeys = (input) => {
  if (!input) return [];
  if (Array.isArray(input)) return input.map(k => String(k).trim()).filter(Boolean);
  return String(input).split(/[\n,;]+/).map(k => k.trim()).filter(Boolean);
};

export const isKeyHealthy = (key) => {
  const tripTime = keyCircuitBreaker.get(key);
  if (!tripTime) return true;
  if (Date.now() > tripTime) {
    keyCircuitBreaker.delete(key);
    return true;
  }
  return false;
};

export const tripKey = (key, cooldownMs = 60000) => {
  console.warn(`[Circuit Breaker] Key tripped. Cooldown: ${cooldownMs / 1000}s`);
  keyCircuitBreaker.set(key, Date.now() + cooldownMs);
};

const sleep = (ms) => new Promise(res => setTimeout(res, ms));

// Output Parser for Structured JSON Blocks
export const parseResponse = (rawText) => {
  const jsonMatch = rawText.match(/```(?:json)?\s*([\s\S]*?)\s*```/);
  let parsedJson = null;
  let cleanText = rawText;

  if (jsonMatch) {
    try {
      parsedJson = JSON.parse(jsonMatch[1]);
      cleanText = rawText.replace(jsonMatch[0], '').trim();
    } catch (e) {
      console.error('Error parsing LLM JSON output:', e);
    }
  }

  return { text: cleanText, data: parsedJson };
};

// Groq API Connector
export const callGroq = async (messages, config, systemPrompt) => {
  const envKey = typeof import.meta !== 'undefined' && import.meta.env?.VITE_GROQ_API_KEY;
  const configuredKey = config?.groqKey || envKey || '';
  const allKeys = extractKeys(configuredKey);

  if (allKeys.length === 0) {
    throw new Error('Missing Groq API Key. Please add your key in Settings or set VITE_GROQ_API_KEY.');
  }

  let preferredModel = config?.groqModel || 'qwen/qwen3.8-27b';
  if (!GROQ_MODELS.includes(preferredModel)) preferredModel = 'qwen/qwen3.8-27b';

  const candidateModels = [preferredModel, 'qwen/qwen3.8-27b'].filter(
    (m, idx, arr) => Boolean(m) && arr.indexOf(m) === idx
  );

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
          const isModelNotFound =
            response.status === 404 ||
            lowerErr.includes('does not exist') ||
            lowerErr.includes('do not have access') ||
            lowerErr.includes('decommissioned');

          if (isModelNotFound && modelIdx < candidateModels.length - 1) {
            console.warn(`Groq model ${modelToUse} failed (404/Access). Trying fallback ${candidateModels[modelIdx + 1]}...`);
            continue;
          }

          if (response.status === 429) {
            tripKey(key);
            lastError = new Error(`Groq Rate Limit (429): ${errDetail}`);
            break; // Move to next key
          }

          if (response.status === 401) {
            throw new Error(`Groq Authentication Failed (401): ${errDetail}. Verify your API key.`);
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
        if (!text) throw new Error('Empty response received from Groq.');

        return parseResponse(text);
      } catch (err) {
        lastError = err;
        if (err.message && (err.message.includes('Failed to fetch') || err.message.includes('NetworkError'))) {
          throw new Error('Cannot connect to Groq API. Please verify your internet connection.');
        }
        if (modelIdx < candidateModels.length - 1 && (err.message.includes('404') || err.message.includes('access'))) {
          continue;
        }
        if (keyIdx === keysToTry.length - 1 && modelIdx === candidateModels.length - 1) throw err;
      }
    }
  }

  throw lastError || new Error('Failed to connect to Groq.');
};

// Gemini API Connector
export const callGemini = async (messages, apiKeyInput, systemPrompt, selectedModel) => {
  const envKey = typeof import.meta !== 'undefined' && import.meta.env?.VITE_GEMINI_API_KEY;
  const configuredKey = apiKeyInput || envKey || '';
  const allKeys = extractKeys(configuredKey);

  if (allKeys.length === 0) {
    throw new Error('Missing Gemini API Key. Please configure your key in Settings.');
  }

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
            lastError = new Error('Rate limit reached (429). Switching keys...');
            continue;
          }
          if (response.status === 503) {
            lastError = new Error('Servers overloaded (503). Retrying...');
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
        if (!text) throw new Error('No response content generated.');

        return parseResponse(text);
      } catch (error) {
        lastError = error;
        continue;
      }
    }
  }

  throw lastError || new Error(`Failed to connect to ${preferredModel}.`);
};

// Unified Multi-Subject LLM Router
export const callLLM = async (messages, llmConfigOrKey, profile = {}, sessionMetrics = null) => {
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

  // Determine topic and subject context
  const activeTopic = profile.active_topic || 'Compounding Interest';
  const activeSubjectName = profile.active_subject || 'Mathematics';
  const topicContext = findTopicContext(activeTopic, profile.active_subject_id);

  const subjectName = topicContext.subject?.name || activeSubjectName;
  const classLevel = topicContext.subject?.classLevel || profile.grade_level || 'Class 8';
  const referenceType = topicContext.subject?.referenceType || 'formula';

  const systemPrompt = buildSubjectPrompt({
    subject: subjectName,
    classLevel: classLevel,
    activeTopic: activeTopic,
    activeSubtopic: profile.active_subtopic || topicContext.topic?.subtopics?.[0]?.name || 'Fundamentals',
    activeMode: profile.active_mode || 'Learn',
    difficulty: profile.difficulty || 'Intermediate',
    studentName: profile.student_name || 'Alex',
    referenceType: referenceType,
    sessionMetrics: sessionMetrics
  });

  if (config.provider === 'groq') {
    return callGroq(messages, config, systemPrompt);
  } else {
    return callGemini(messages, config.geminiKey, systemPrompt, config.geminiModel);
  }
};
