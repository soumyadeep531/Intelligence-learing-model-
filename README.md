# Learnly — AI Multi-Subject Learning Platform

> A minimal, fast, and structured AI learning platform inspired by the Linear and Notion workspaces. Master any subject through three dedicated modes: **Learn** (Socratic chat), **Practice** (guided problems with progressive hints & instant feedback), and **Quiz** (one-question-per-screen assessment).

---

## 🌟 Key Features

- **11 Data-Driven Subjects**: Mathematics, Physics, Chemistry, Biology, Computer Science, English Language & Literature, History, Geography, Economics, Accountancy, and General Knowledge.
- **Three Learning Modes**:
  1. **Learn Mode (Socratic Chat)**: Conversational inquiry where the AI guides students step-by-step with analogies and checks for understanding before presenting answers. Bubble-free tutor messages with clean typography.
  2. **Practice Mode**: Problem-solving workspace supporting Multiple Choice (MCQ), Short Answer, and True/False questions with progressive Socratic hints and step-by-step breakdowns.
  3. **Quiz Mode**: Focused 1-question-per-screen layout with step progress indicator (e.g. `Question 3 of 10`), large accessible answer buttons, instant green/red validation, score counter, and full review breakdown.
- **Subject-Adaptive Knowledge Drawer**:
  - **Maths / Physics / Chemistry / Economics / Accountancy**: Formulas & variable breakdowns rendered with KaTeX, 1-click copy button.
  - **Computer Science**: Syntax-highlighted code snippets with Big-O complexity notes.
  - **History**: Interactive chronological milestones and timelines.
  - **Biology / Geography / English / General Knowledge**: Key terms and definitions.
  - **Takeaways Tab**: High-yield numbered bullet summaries.
  - **Notes Tab**: Interactive scratchpad that auto-saves student notes to `localStorage` per topic.
- **Linear/Notion "Minimal Workspace" Design**:
  - Precision Light theme (`#FFFFFF` background, `#F7F8FA` surface, `#E5E7EB` borders, `#111827` text, `#4F46E5` accent).
  - Sleek Dark theme (`#0F1115` background, `#181B21` surface, `#262A33` borders, `#F3F4F6` text, `#6366F1` accent).
  - Inter typography (14/16/20/28px scale), 8px grid layout, 10–12px radius, minimal drop shadows.
  - Full keyboard accessibility and `prefers-reduced-motion` support.
  - Fully responsive down to 375px; drawer turns into a full-height sheet on mobile.
- **Topic Mastery Tracking**: Real-time mastery % tracking persisted locally and visualized via circular progress rings and sidebar badges.
- **Dual LLM Provider Support**:
  - **Groq Cloud** (Ultra-fast LPU inference with `qwen/qwen3.8-27b`, `openai/gpt-oss-120b`, etc.).
  - **Google Gemini** (`gemini-2.5-flash-lite`, `gemini-3.1-flash-lite`, etc.).
  - Multi-key rotation, circuit breaker for rate limits, and automatic model failover.

---

## 📂 Project Structure

```
AI-tut/
├── public/
├── src/
│   ├── assets/                       # Brand icons and images
│   ├── data/
│   │   ├── curriculum.json           # Complete data-driven curriculum (11 subjects, chapters, topics, formulas, questions)
│   │   └── curriculum.js             # Curriculum lookup helpers & progress calculation
│   ├── lib/
│   │   ├── api/
│   │   │   └── llm.js                # Groq & Gemini router with circuit breaker and response parsing
│   │   └── prompts/
│   │       └── subjectPrompts.js     # Subject-adaptive Socratic system prompts
│   ├── components/
│   │   ├── common/
│   │   │   ├── Breadcrumb.jsx        # Subject > Chapter > Topic navigation
│   │   │   ├── SegmentedControl.jsx  # Learn | Practice | Quiz mode selector
│   │   │   ├── DifficultySelector.jsx# Beginner | Intermediate | Advanced
│   │   │   ├── FormattedMessage.jsx  # KaTeX math rendering, code fences, markdown
│   │   │   ├── ProgressRing.jsx      # Minimal circular progress ring
│   │   │   └── CodeBlock.jsx         # Syntax-highlighted code block with copy button
│   │   ├── layout/
│   │   │   ├── AppHeader.jsx         # Header bar with breadcrumbs, mode toggle & overflow menu
│   │   │   ├── Sidebar.jsx           # Slim sidebar with subject switcher, topic tree & mastery
│   │   │   └── RightDrawer.jsx       # 3-Tab drawer: Reference, Takeaways, Scratchpad Notes
│   │   └── modals/
│   │       ├── SubjectPickerModal.jsx# Clean grid of subject cards
│   │       ├── SettingsModal.jsx     # LLM provider & API key configuration
│   │       ├── PerformanceModal.jsx  # Analytics & strengths/weaknesses breakdown
│   │       └── AboutModal.jsx        # Platform information
│   ├── features/
│   │   ├── learn/                    # LearnView, TopicOverviewCard, StarterGrid
│   │   ├── practice/                 # PracticeView, PracticeFeedback
│   │   └── quiz/                     # QuizView, QuizCard, QuizResults
│   ├── App.jsx                       # Root orchestrator
│   ├── main.jsx
│   └── index.css                     # Minimal workspace design system tokens & Tailwind v4
├── .env.example
├── package.json
└── vite.config.js
```

---

## 🚀 Getting Started

### 1. Prerequisites
- Node.js (v18 or higher recommended)
- npm or pnpm

### 2. Installation
```bash
git clone <repo-url>
cd AI-tut
npm install
```

### 3. Configure API Keys
Copy `.env.example` to `.env` and provide your Groq or Gemini API key:
```bash
cp .env.example .env
```
Add your key:
```env
# Groq (Recommended - Free keys at https://console.groq.com/keys)
VITE_GROQ_API_KEY=gsk_your_key_here

# Or Google Gemini (Keys at https://aistudio.google.com/apikey)
VITE_GEMINI_API_KEY=AIzaSy_your_key_here
```
*(Alternatively, you can open the app and paste your API key directly into the in-app **Settings** modal, which saves it securely in `localStorage`.)*

### 4. Run Development Server
```bash
npm run dev
```
Open your browser at `http://localhost:5173`.

### 5. Build for Production
```bash
npm run build
```

---

## 📚 How to Add a New Subject (Zero-Code Extension)

All curriculum data is strictly separated from component logic. To add a new subject (e.g. *Psychology*, *Environmental Science*, or *Business Studies*), open `src/data/curriculum.json` and append a new entry to the `"subjects"` array:

```json
{
  "id": "environmental-science",
  "name": "Environmental Science",
  "shortName": "Env Science",
  "classLevel": "High School – Undergraduate",
  "icon": "Globe2",
  "accentColor": "#10B981",
  "description": "Examine ecosystems, biogeochemical cycles, renewable energy, and climate change.",
  "referenceType": "terms",
  "chapters": [
    {
      "id": "ecology",
      "name": "Ecology & Biomes",
      "description": "Trophic levels, biodiversity, and energy flow in ecosystems.",
      "topics": [
        {
          "id": "trophic-levels",
          "name": "Trophic Levels & Food Webs",
          "summary": "Primary producers, consumers, decomposers, and the 10% energy transfer rule.",
          "subtopics": [
            {
              "id": "ten-percent-rule",
              "name": "10% Ecological Efficiency",
              "terms": [
                {
                  "term": "Ten Percent Rule",
                  "definition": "Only ~10% of energy stored as biomass in one trophic level passes to the next level."
                }
              ],
              "takeaways": [
                "Energy is lost as metabolic heat at each successive trophic transfer.",
                "Biomass pyramids typically narrow toward apex predators."
              ]
            }
          ],
          "starterPrompts": [
            "Explain Lindeman's 10% ecological efficiency rule with an example food chain.",
            "Step-by-step example: if producers have 10,000 J of energy, how much reaches secondary consumers?",
            "Explain key terms: differentiate between primary consumers, apex predators, and decomposers.",
            "Give me a practice problem on energy pyramid calculations."
          ],
          "practiceProblems": [
            {
              "id": "env-p1",
              "type": "mcq",
              "question": "If grass synthesizes 20,000 kcal of energy, approximately how much energy is transferred to a primary consumer (herbivore)?",
              "options": ["2,000 kcal", "200 kcal", "10,000 kcal", "20 kcal"],
              "correctAnswer": "2,000 kcal",
              "explanation": "According to the 10% rule: 20,000 kcal * 0.10 = 2,000 kcal.",
              "hints": ["Multiply the producer energy by 10% (or divide by 10)."]
            }
          ],
          "quizQuestions": [
            {
              "id": "env-q1",
              "question": "Which organism occupies the first trophic level in a terrestrial ecosystem?",
              "options": ["Primary Producer (Plants)", "Primary Consumer (Herbivores)", "Secondary Consumer", "Apex Predator"],
              "correctAnswer": "Primary Producer (Plants)",
              "explanation": "Primary producers (autotrophs) capture solar energy through photosynthesis to form the base."
            }
          ]
        }
      ]
    }
  ]
}
```

### Reference Types Supported:
| `referenceType` | Best For | Rendered in Right Drawer |
|---|---|---|
| `"formula"` | Maths, Physics, Chemistry, Economics, Accountancy | KaTeX equations ($...$) + Variables & descriptions + Copy button |
| `"code"` | Computer Science, Software Engineering | Syntax-highlighted code block + copy button + complexity explanation |
| `"timeline"` | History, Geopolitics | Chronological milestones with timeline markers |
| `"terms"` | Biology, Geography, English Literature, GK | Formatted definitions with bullet highlights |

Once added to `curriculum.json`, the new subject automatically appears in the **Subject Picker**, the **Sidebar**, the **Breadcrumb**, the **Adaptive Right Drawer**, and the **Mastery Analytics** without touching a single line of React code!

---

## 🎨 Design Philosophy

Learnly is crafted to offer distraction-free learning:
- **No Chat Bubble Clutter**: Tutor responses appear as flowing, book-style paragraphs with subtle icons rather than bulky message bubbles.
- **One Accent Rule**: A single curated indigo accent (`#4F46E5` light / `#6366F1` dark) guides the user's attention without sensory overload.
- **Micro-Interactions**: Smooth 150–200ms transitions on hover, focus states, and tab selections.
- **English-Only Focus**: Built specifically for English language instruction, keeping conversations clear and idiomatic without machine-translation artifacts.
