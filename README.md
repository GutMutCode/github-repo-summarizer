# GitHub Repo Summarizer

[English](#english) | [한국어](#한국어)

---

## English

Chrome extension that adds "Summarize" buttons to GitHub explore page repository cards. Click to get AI-powered summaries using Gemini, Claude, or ChatGPT.

### Features

- **One-click summarization** - Buttons on every repo card in github.com/explore
- **Multi-AI support** - Choose between Gemini, Claude, or ChatGPT
- **Bilingual** - Korean and English UI
- **GitHub-native design** - Seamlessly integrates with GitHub's Primer CSS
- **SPA-aware** - Handles Turbo navigation correctly

### Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" (toggle in top-right)
4. Click "Load unpacked"
5. Select the `github-repo-summarizer` folder

### Usage

1. Click the extension icon and select your preferred AI service (Gemini/Claude/ChatGPT)
2. Navigate to https://github.com/explore
3. Click the "Summarize" button on any repository card
4. A new tab opens with the AI service and auto-generated summary prompt

### Technical Details

- **Manifest V3** compliant
- **Content Script**: Injects buttons using MutationObserver + Turbo event handlers
- **Background Service Worker**: Fetches README via GitHub API and opens AI tabs
- **Storage**: Persists AI service selection via chrome.storage.sync

### Files

| File | Description |
|------|-------------|
| `manifest.json` | Extension configuration |
| `content.js` | Button injection and DOM manipulation |
| `background.js` | GitHub API integration and AI tab handling |
| `overlay.css` | Button styling (GitHub Primer CSS compatible) |
| `popup.html/js` | Service selection UI |
| `_locales/` | Internationalization (ko, en) |

---

## 한국어

GitHub 탐색 페이지의 저장소 카드에 "요약하기" 버튼을 추가하는 Chrome 확장 프로그램입니다. 클릭 한 번으로 Gemini, Claude, ChatGPT를 통해 AI 요약을 받아보세요.

### 기능

- **원클릭 요약** - github.com/explore의 모든 저장소 카드에 버튼 표시
- **멀티 AI 지원** - Gemini, Claude, ChatGPT 중 선택
- **다국어 지원** - 한국어 및 영어 UI
- **GitHub 네이티브 디자인** - GitHub Primer CSS와 자연스럽게 통합
- **SPA 대응** - Turbo 네비게이션 정상 처리

### 설치 방법

1. 이 저장소를 클론하거나 다운로드
2. Chrome에서 `chrome://extensions/` 열기
3. "개발자 모드" 활성화 (우측 상단 토글)
4. "압축해제된 확장 프로그램을 로드합니다" 클릭
5. `github-repo-summarizer` 폴더 선택

### 사용법

1. 확장 프로그램 아이콘을 클릭하고 원하는 AI 서비스 선택 (Gemini/Claude/ChatGPT)
2. https://github.com/explore 페이지로 이동
3. 저장소 카드의 "요약하기" 버튼 클릭
4. AI 서비스가 열리고 요약 프롬프트가 자동 입력됨

### 기술 상세

- **Manifest V3** 준수
- **Content Script**: MutationObserver + Turbo 이벤트 핸들러로 버튼 주입
- **Background Service Worker**: GitHub API로 README 가져오기 및 AI 탭 열기
- **Storage**: chrome.storage.sync로 AI 서비스 선택 저장

### 파일 구조

| 파일 | 설명 |
|------|------|
| `manifest.json` | 확장 프로그램 설정 |
| `content.js` | 버튼 주입 및 DOM 조작 |
| `background.js` | GitHub API 연동 및 AI 탭 처리 |
| `overlay.css` | 버튼 스타일링 (GitHub Primer CSS 호환) |
| `popup.html/js` | 서비스 선택 UI |
| `_locales/` | 다국어 지원 (ko, en) |

---

## License / 라이선스

MIT
