# GitHub Repo Summarizer

Chrome extension that adds "Summarize" buttons to GitHub explore page repository cards. Click to get AI-powered summaries using Gemini, Claude, or ChatGPT.

## Features

- 🔘 **One-click summarization** - Buttons on every repo card in github.com/explore
- 🤖 **Multi-AI support** - Choose between Gemini, Claude, or ChatGPT
- 🌐 **Bilingual** - Korean and English UI
- 🎨 **GitHub-native design** - Seamlessly integrates with GitHub's Primer CSS
- ⚡ **SPA-aware** - Handles Turbo navigation correctly

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the `github-repo-summarizer` folder

## Usage

1. Click the extension icon and select your preferred AI service (Gemini/Claude/ChatGPT)
2. Navigate to https://github.com/explore
3. Click the "요약" (Summarize) button on any repository card
4. A new tab opens with the AI service and auto-generated summary prompt

## Technical Details

- **Manifest V3** compliant
- **Content Script**: Injects buttons using MutationObserver + Turbo event handlers
- **Background Service Worker**: Fetches README via GitHub API and opens AI tabs
- **Storage**: Persists AI service selection via chrome.storage.sync

## Files

- `manifest.json` - Extension configuration
- `content.js` - Button injection and DOM manipulation
- `background.js` - GitHub API integration and AI tab handling
- `overlay.css` - Button styling (GitHub Primer CSS compatible)
- `popup.html/js` - Service selection UI
- `_locales/` - Internationalization (ko, en)

## Development

Built with:
- Vanilla JavaScript (no frameworks)
- Chrome Extension Manifest V3
- GitHub REST API
- Turbo (Hotwire) event handling

## License

MIT
