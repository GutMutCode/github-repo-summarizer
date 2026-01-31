function applyI18n() {
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.getAttribute('data-i18n');
    el.textContent = chrome.i18n.getMessage(key);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  applyI18n();

  const radioButtons = document.querySelectorAll('input[name="aiService"]');

  // Load current selection from chrome.storage.sync
  chrome.storage.sync.get(['aiService'], (result) => {
    const selectedService = result.aiService || 'gemini';
    const selectedRadio = document.querySelector(`input[name="aiService"][value="${selectedService}"]`);
    if (selectedRadio) {
      selectedRadio.checked = true;
    }
  });

  // Save selection on change
  radioButtons.forEach(radio => {
    radio.addEventListener('change', (e) => {
      if (e.target.checked) {
        chrome.storage.sync.set({ aiService: e.target.value });
      }
    });
  });
});
