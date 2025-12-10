// AI Gradient Themes - Popup Script
// Handles UI interactions and messaging

document.addEventListener('DOMContentLoaded', () => {
  const gradientButtons = document.querySelectorAll('.gradient-option');
  const messageBoxToggle = document.getElementById('messageBoxToggle');
  const status = document.getElementById('status');
  const platformName = document.getElementById('platformName');
  const effectToggles = document.querySelectorAll('.effect-toggle');

  // Detect current platform
  function detectPlatform(callback) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (tabs && tabs[0] && tabs[0].url) {
        if (tabs[0].url.includes('gemini.google.com')) {
          platformName.textContent = 'Gemini';
          callback(true);
        } else if (tabs[0].url.includes('chatgpt.com') || tabs[0].url.includes('chat.openai.com')) {
          platformName.textContent = 'ChatGPT';
          callback(true);
        } else {
          platformName.textContent = 'Not on AI chat';
          callback(false);
        }
      } else {
        platformName.textContent = 'Unknown';
        callback(false);
      }
    });
  }

  // Load saved preferences
  chrome.storage.sync.get(['selectedGradient', 'messageBoxesEnabled'], (result) => {
    const currentGradient = result.selectedGradient || 'custom-gradient-bg';
    const messageBoxesEnabled = result.messageBoxesEnabled !== false;

    gradientButtons.forEach(button => {
      button.classList.remove('active');
      if (button.dataset.gradient === currentGradient) {
        button.classList.add('active');
      }
    });

    if (messageBoxToggle) {
      messageBoxToggle.checked = messageBoxesEnabled;
    }
  });

  // Load saved effect states
  chrome.storage.sync.get(['effect_sakura', 'effect_snowfall', 'effect_ashes', 'effect_particles'], (result) => {
    effectToggles.forEach(toggle => {
      const effectName = toggle.dataset.effect;
      const key = `effect_${effectName}`;
      if (result[key]) {
        toggle.classList.add('active');
      }
    });
  });

  // Detect platform on load
  detectPlatform(() => { });

  // Gradient button handlers
  gradientButtons.forEach(button => {
    button.addEventListener('click', () => {
      const selectedGradient = button.dataset.gradient;

      gradientButtons.forEach(btn => btn.classList.remove('active'));
      button.classList.add('active');

      chrome.storage.sync.set({ selectedGradient });

      detectPlatform((isSupported) => {
        if (isSupported) {
          chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
              chrome.tabs.sendMessage(tabs[0].id, {
                action: 'changeGradient',
                gradient: selectedGradient
              }, () => {
                if (chrome.runtime.lastError) {
                  showStatus('Saved! Refresh page to see changes', 'success');
                } else {
                  showStatus('Gradient applied! ✨', 'success');
                }
              });
            }
          });
        } else {
          showStatus('Open ChatGPT or Gemini to see changes', 'error');
        }
      });
    });
  });

  // Message box toggle handler
  if (messageBoxToggle) {
    messageBoxToggle.addEventListener('change', () => {
      const enabled = messageBoxToggle.checked;
      chrome.storage.sync.set({ messageBoxesEnabled: enabled });

      detectPlatform((isSupported) => {
        if (isSupported) {
          chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
            if (tabs[0]) {
              chrome.tabs.sendMessage(tabs[0].id, {
                action: 'toggleMessageBoxes',
                enabled: enabled
              }, () => {
                if (chrome.runtime.lastError) {
                  showStatus('Saved! Refresh page to see changes', 'success');
                } else {
                  const statusText = enabled ? 'Message boxes enabled!' : 'Message boxes hidden!';
                  showStatus(statusText, 'success');
                }
              });
            }
          });
        }
      });
    });
  }

  // Effect toggle handlers
  effectToggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      const effectName = toggle.dataset.effect;
      const isActive = toggle.classList.contains('active');
      const newState = !isActive;

      // Toggle UI
      if (newState) {
        toggle.classList.add('active');
      } else {
        toggle.classList.remove('active');
      }

      // Save to storage
      const key = `effect_${effectName}`;
      chrome.storage.sync.set({ [key]: newState });

      // Send to content script
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs && tabs[0] && tabs[0].id) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: 'toggleEffect',
            effect: effectName,
            enabled: newState
          }, () => {
            // Consume error silently
            if (chrome.runtime.lastError) {
              // Content script not loaded, effect will apply when page loads
            }
          });
        }
      });

      // Show success
      const effectNames = {
        sakura: 'Sakura 🌸',
        snowfall: 'Snowfall ❄️',
        ashes: 'Ashes 🔥',
        particles: 'Particles ✨'
      };
      const statusText = newState
        ? `${effectNames[effectName]} enabled!`
        : `${effectNames[effectName]} disabled`;
      showStatus(statusText, 'success');
    });
  });

  function showStatus(message, type) {
    status.textContent = message;
    status.className = `status ${type}`;
    status.style.display = 'block';

    setTimeout(() => {
      status.style.display = 'none';
    }, 3000);
  }
});