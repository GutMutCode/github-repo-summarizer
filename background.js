const AI_SELECTORS = {
  gemini: {
    url: 'https://gemini.google.com/app',
    input: 'div[contenteditable="true"]',
    sendButton: 'button.send-button'
  },
  claude: {
    url: 'https://claude.ai',
    input: 'div[contenteditable="true"]',
    sendButton: 'button[aria-label="메시지 보내기"]'
  },
  chatgpt: {
    url: 'https://chatgpt.com',
    input: 'textarea.wcDTda_fallbackTextarea',
    sendButton: null,
    submitKey: 'Enter'
  }
};

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'summarize') {
    handleSummarizeRepo(request.owner, request.repo)
      .then(() => sendResponse({ success: true }))
      .catch((error) => sendResponse({ success: false, error: error.message }));
    return true;
  }
  return true;
});

async function handleSummarizeRepo(owner, repo) {
  const readme = await fetchReadme(owner, repo);
  const prompt = generatePrompt(owner, repo, readme);
  const { aiService = 'gemini' } = await chrome.storage.sync.get('aiService');
  await openAIWithPrompt(aiService, prompt);
}

async function fetchReadme(owner, repo) {
  try {
    const response = await fetch(`https://api.github.com/repos/${owner}/${repo}/readme`, {
      headers: {
        'Accept': 'application/vnd.github.raw+json'
      }
    });
    
    if (response.status === 404) {
      console.warn(`README not found for ${owner}/${repo}`);
      return null;
    }
    
    if (response.status === 403) {
      const rateLimitReset = response.headers.get('X-RateLimit-Reset');
      const resetDate = rateLimitReset ? new Date(parseInt(rateLimitReset) * 1000) : null;
      throw new Error(`GitHub API rate limit exceeded. ${resetDate ? `Resets at ${resetDate.toLocaleTimeString()}` : ''}`);
    }
    
    if (!response.ok) {
      throw new Error(`GitHub API error: ${response.status}`);
    }
    
    return await response.text();
  } catch (error) {
    if (error.message.includes('rate limit')) {
      throw error;
    }
    console.error('Error fetching README:', error);
    return null;
  }
}

function generatePrompt(owner, repo, readme) {
  const promptTitle = chrome.i18n.getMessage('promptTitle');
  const repoInfo = chrome.i18n.getMessage('repoInfo');
  const repoNameLabel = chrome.i18n.getMessage('repoNameLabel');
  const readmeContent = chrome.i18n.getMessage('readmeContent');
  const noReadme = chrome.i18n.getMessage('noReadmeNote');

  let prompt = `${promptTitle}

## ${repoInfo}
- ${repoNameLabel}: ${owner}/${repo}
- URL: https://github.com/${owner}/${repo}
`;

  if (readme) {
    prompt += `
## ${readmeContent}
${readme}`;
  } else {
    prompt += `
## Note
${noReadme}`;
  }

  return prompt;
}

async function openAIWithPrompt(service, prompt) {
  const config = AI_SELECTORS[service];
  if (!config) {
    throw new Error(`Unknown AI service: ${service}`);
  }

  const tab = await chrome.tabs.create({
    url: config.url,
    active: false
  });

  return new Promise((resolve, reject) => {
    const listener = (tabId, info) => {
      if (tabId === tab.id && info.status === 'complete') {
        chrome.tabs.onUpdated.removeListener(listener);
        
        setTimeout(() => {
          chrome.scripting.executeScript({
            target: { tabId: tab.id },
            func: insertPromptToAI,
            args: [prompt, config]
          }).then(resolve).catch(reject);
        }, 2000);
      }
    };
    
    chrome.tabs.onUpdated.addListener(listener);
  });
}

function insertPromptToAI(prompt, config) {
  const tryInsert = (attempts = 0) => {
    if (attempts > 10) {
      console.error('Cannot find AI input field');
      return;
    }

    const inputArea = document.querySelector(config.input) ||
                      document.querySelector('div[contenteditable="true"]') ||
                      document.querySelector('textarea');

    if (inputArea) {
      if (inputArea.tagName === 'TEXTAREA') {
        inputArea.value = prompt;
        inputArea.dispatchEvent(new Event('input', { bubbles: true }));
      } else {
        inputArea.innerText = prompt;
        inputArea.dispatchEvent(new InputEvent('input', { bubbles: true }));
      }
      inputArea.focus();

      setTimeout(() => submitPrompt(config, inputArea), 500);
    } else {
      setTimeout(() => tryInsert(attempts + 1), 500);
    }
  };

  const submitPrompt = (config, inputArea, attempts = 0) => {
    if (attempts > 10) {
      console.error('Cannot submit prompt');
      return;
    }

    if (config.submitKey === 'Enter') {
      inputArea.dispatchEvent(new KeyboardEvent('keydown', {
        key: 'Enter',
        code: 'Enter',
        keyCode: 13,
        which: 13,
        bubbles: true,
        cancelable: true
      }));
      return;
    }

    if (config.sendButton) {
      const sendBtn = document.querySelector(config.sendButton) ||
                      document.querySelector('button[aria-label*="Send"]') ||
                      document.querySelector('button[aria-label*="보내기"]');

      if (sendBtn && !sendBtn.disabled) {
        sendBtn.click();
      } else {
        setTimeout(() => submitPrompt(config, inputArea, attempts + 1), 300);
      }
    }
  };

  tryInsert();
}
