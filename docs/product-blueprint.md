# Altis GPT Product Blueprint (v0)

## Purpose
Build a small, production-grade GPT web app for quick conversational assistance on desktop and mobile web.

## User personas
- **Indie Builder (Desktop-first):** needs rapid drafting/brainstorming and copyable outputs.
- **Student (Mobile-first):** asks short questions while commuting and needs fast, readable answers.
- **Support Lead (Hybrid):** uses prompts for response templates and workflow summaries.

## Core features
### Core
1. Prompt + response chat interface.
2. Input validation and recovery from API errors.
3. Accessible, responsive message list with loading/empty/error/success states.
4. Tokenized design system and reusable primitives.

### Secondary
1. Conversation history persistence.
2. Prompt templates.
3. Usage analytics and event taxonomy.

## Screen breakdown
- `/` — Chat workspace with message thread, composer, send action, reset action.

## Primary user flow
1. User enters prompt.
2. Prompt validates client-side.
3. UI appends user message optimistically.
4. API responds with assistant message.
5. Error fallback shown inline if request fails.

## Edge cases
- Empty prompt.
- API timeout/failure.
- Slow loading with pending state.
- Missing API key config.

## Data model (initial)
- `ChatMessage`: `{ id, role, content, createdAt }`
- API request: `{ prompt: string }`
- API response: `{ message: { id, role, content, created_at } }`

## Success metrics (initial targets)
- Time to interactive < 2s on 4G mid-tier mobile.
- Prompt-to-first-token perceived latency < 2.5s median.
- Task completion (first successful reply) > 95%.
