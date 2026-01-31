## Task 4 - background.js (Service Worker)

### Implemented Features
- chrome.runtime.onMessage listener for `summarizeRepo` action
- GitHub README fetch via API with `application/vnd.github.raw+json` header
- Error handling: 404 (README not found) → metadata-only prompt, 403 (rate limit) → throw with reset time
- AI_SELECTORS config for Gemini/Claude/ChatGPT
- openAIWithPrompt: creates tab, waits for load, injects script
- insertPromptToAI: handles contenteditable (innerText) and textarea (value) differently
- ChatGPT uses KeyboardEvent Enter instead of button click

### Patterns Used
- `return true` in message listener for async sendResponse
- chrome.tabs.onUpdated listener with cleanup
- 2000ms delay after page load for SPA content rendering
- Retry logic: 10 attempts × 500ms for input field, 10 × 300ms for submit button

### Message Format
```javascript
{ action: "summarizeRepo", owner: "string", repo: "string" }
```

### Storage Key
- `aiService`: stores selected AI service (default: "gemini")

