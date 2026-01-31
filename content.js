function isExplorePage() {
  return window.location.pathname === '/explore' || 
         window.location.pathname.startsWith('/explore/');
}

function createSummaryIcon() {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('height', '16');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('version', '1.1');
  svg.setAttribute('width', '16');
  svg.setAttribute('class', 'octicon');
  
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  path.setAttribute('d', 'M0 1.75A.75.75 0 0 1 .75 1h4.253c1.227 0 2.317.59 3 1.501A3.743 3.743 0 0 1 11.006 1h4.245a.75.75 0 0 1 .75.75v10.5a.75.75 0 0 1-.75.75h-4.507a2.25 2.25 0 0 0-1.591.659l-.622.621a.75.75 0 0 1-1.06 0l-.622-.621A2.25 2.25 0 0 0 5.258 13H.75a.75.75 0 0 1-.75-.75Zm7.251 10.324.004-5.073-.002-2.253A2.25 2.25 0 0 0 5.003 2.5H1.5v9h3.757a3.75 3.75 0 0 1 1.994.574ZM8.755 4.75l-.004 7.322a3.752 3.752 0 0 1 1.992-.572H14.5v-9h-3.495a2.25 2.25 0 0 0-2.25 2.25Z');
  path.setAttribute('fill', 'currentColor');
  
  svg.appendChild(path);
  return svg;
}

class RepoCardOverlay {
  constructor() {
    this.processedCards = new WeakSet();
    this.observer = null;
    this.init();
  }

  init() {
    this.addOverlaysToExisting();
    this.observeNewCards();
    this.setupTurboListeners();
  }

  createSummaryButton(owner, repo) {
    const btn = document.createElement('a');
    btn.className = 'gh-summarize-btn tooltipped tooltipped-sw btn-sm btn color-bg-default';
    btn.setAttribute('aria-label', chrome.i18n.getMessage('summarizeBtn') || 'Summarize');
    btn.setAttribute('role', 'button');
    btn.setAttribute('tabindex', '0');
    btn.href = '#';
    
    btn.appendChild(createSummaryIcon());
    
    const text = document.createElement('span');
    text.className = 'ml-1';
    text.textContent = chrome.i18n.getMessage('summarizeBtn') || 'Summarize';
    btn.appendChild(text);

    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      this.handleSummaryClick(owner, repo, btn);
    });

    btn.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        this.handleSummaryClick(owner, repo, btn);
      }
    });

    return btn;
  }

  handleSummaryClick(owner, repo, btn) {
    if (btn.classList.contains('loading')) return;
    
    btn.classList.add('loading');
    const originalText = btn.querySelector('span')?.textContent;
    const spanEl = btn.querySelector('span');
    if (spanEl) {
      spanEl.textContent = chrome.i18n.getMessage('loading') || 'Loading...';
    }

    chrome.runtime.sendMessage({
      action: 'summarize',
      owner: owner,
      repo: repo
    }, (response) => {
      setTimeout(() => {
        btn.classList.remove('loading');
        if (spanEl && originalText) {
          spanEl.textContent = originalText;
        }
      }, 1000);
    });
  }

  getRepoInfoFromCard(card) {
    // Strategy 1: Find link with owner/repo pattern in h3
    // GitHub explore cards have two links: /owner (first) and /owner/repo (second)
    const h3Links = card.querySelectorAll('h3 a[href^="/"]');
    for (const link of h3Links) {
      const href = link.getAttribute('href');
      if (!href) continue;
      const parts = href.split('/').filter(p => p);
      // Must have exactly 2 parts (owner/repo) and not be special paths
      if (parts.length === 2 && !['topics', 'collections', 'trending', 'explore'].includes(parts[0])) {
        return { owner: parts[0], repo: parts[1] };
      }
    }

    // Strategy 2: Find any repo link in the card (not just h3)
    const allLinks = card.querySelectorAll('a[href^="/"]');
    for (const link of allLinks) {
      const href = link.getAttribute('href');
      if (!href) continue;
      const parts = href.split('/').filter(p => p);
      if (parts.length === 2 && !['topics', 'collections', 'trending', 'explore', 'login', 'signup'].includes(parts[0])) {
        return { owner: parts[0], repo: parts[1] };
      }
    }

    // Strategy 3: Extract from star button's login redirect URL
    const starBtn = card.querySelector('a[href*="/login?return_to="]');
    if (starBtn) {
      const href = starBtn.getAttribute('href');
      const match = href.match(/return_to=%2F([^%]+)%2F([^%&]+)/);
      if (match) {
        return { owner: decodeURIComponent(match[1]), repo: decodeURIComponent(match[2]) };
      }
    }

    return null;
  }

  getButtonGroup(card) {
    return card.querySelector('.starring-container.d-flex') ||
           card.querySelector('.js-toggler-container.d-flex') ||
           card.querySelector('.BtnGroup.d-flex');
  }

  addOverlayToCard(card) {
    if (this.processedCards.has(card)) return;

    const repoInfo = this.getRepoInfoFromCard(card);
    if (!repoInfo) return;

    const btnGroup = this.getButtonGroup(card);
    if (!btnGroup) return;

    if (btnGroup.querySelector('.gh-summarize-btn')) return;

    const summaryBtn = this.createSummaryButton(repoInfo.owner, repoInfo.repo);
    btnGroup.insertBefore(summaryBtn, btnGroup.firstChild);

    this.processedCards.add(card);
  }

  addOverlaysToExisting() {
    const cards = document.querySelectorAll('article.border.rounded');
    cards.forEach(card => this.addOverlayToCard(card));
  }

  observeNewCards() {
    if (this.observer) {
      this.observer.disconnect();
    }

    this.observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.addedNodes.forEach((node) => {
          if (node.nodeType !== Node.ELEMENT_NODE) return;

          if (node.matches?.('article.border.rounded')) {
            this.addOverlayToCard(node);
          }

          node.querySelectorAll?.('article.border.rounded')
            .forEach(card => this.addOverlayToCard(card));
        });
      });
    });

    this.observer.observe(document.body, { childList: true, subtree: true });
  }

  setupTurboListeners() {
    document.addEventListener('turbo:load', () => {
      if (isExplorePage()) {
        this.addOverlaysToExisting();
      }
    });

    document.addEventListener('turbo:render', () => {
      if (isExplorePage()) {
        this.addOverlaysToExisting();
      }
    });

    // Cleanup before Turbo caches to prevent stale buttons in cached pages
    document.addEventListener('turbo:before-cache', () => {
      this.cleanup();
    });
  }

  cleanup() {
    const buttons = document.querySelectorAll('.gh-summarize-btn');
    buttons.forEach(btn => btn.remove());
    this.processedCards = new WeakSet();
  }

  destroy() {
    if (this.observer) {
      this.observer.disconnect();
      this.observer = null;
    }
    this.cleanup();
  }
}

let overlay = null;

function initializeIfNeeded() {
  if (isExplorePage() && !overlay) {
    overlay = new RepoCardOverlay();
  }
}

initializeIfNeeded();

let lastUrl = location.href;
const urlObserver = new MutationObserver(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    
    if (isExplorePage()) {
      if (!overlay) {
        overlay = new RepoCardOverlay();
      } else {
        overlay.addOverlaysToExisting();
      }
    } else if (overlay) {
      overlay.destroy();
      overlay = null;
    }
  }
});

urlObserver.observe(document.body, { childList: true, subtree: true });
