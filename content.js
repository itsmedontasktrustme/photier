(() => {
  if (window.__geminiPageEvaluatorActive) return;
  window.__geminiPageEvaluatorActive = true;

  const status = document.createElement("div");
  status.id = "gemini-selection-status";
  chrome.storage.sync.get({ statusText: ". . .", statusTimeout: 2 }, ({ statusText, statusTimeout }) => {
    status.textContent = statusText;
    document.documentElement.appendChild(status);
    const timeoutSeconds = Number(statusTimeout);
    if (timeoutSeconds !== -1) {
      setTimeout(() => status.remove(), Math.max(0, timeoutSeconds || 0) * 1000);
    }
  });

  const rect = {
    left: 0,
    top: 0,
    width: window.innerWidth,
    height: window.innerHeight
  };

  let shakeDirectionChanges = 0;
  let shakePreviousDirection = null;
  let shakeResetTimer = null;
  let shakeMovementThreshold = 6;

  chrome.storage.sync.get({ shakeSensitivity: "medium" }, ({ shakeSensitivity }) => {
    const thresholds = { low: 10, medium: 6, high: 3 };
    shakeMovementThreshold = thresholds[shakeSensitivity] || thresholds.medium;
  });

  function closeGeminiUi() {
    status.remove();
    document.querySelector("#gemini-result-panel")?.remove();
    window.__geminiPageEvaluatorActive = false;
  }

  function onShakeMouseMove(event) {
    clearTimeout(shakeResetTimer);
    shakeResetTimer = setTimeout(() => {
      shakeDirectionChanges = 0;
      shakePreviousDirection = null;
    }, 500);

    const dx = event.movementX;
    const dy = event.movementY;

    // Treat diagonal movement as a shake by tracking the dominant axis.
    let direction;
    if (Math.abs(dx) >= Math.abs(dy) && Math.abs(dx) >= shakeMovementThreshold) {
      direction = Math.sign(dx);
    } else if (Math.abs(dy) >= shakeMovementThreshold) {
      direction = Math.sign(dy);
    } else {
      return;
    }

    if (shakePreviousDirection !== null && direction !== shakePreviousDirection) {
      shakeDirectionChanges += 1;
      if (shakeDirectionChanges >= 2) {
        const responsePanel = document.querySelector("#gemini-result-panel");

        if (responsePanel) {
          closeGeminiUi();
          window.removeEventListener("mousemove", onShakeMouseMove);
        } else {
          status.remove();
          shakeDirectionChanges = 0;
          shakePreviousDirection = null;
        }

        clearTimeout(shakeResetTimer);
        return;
      }
    }

    shakePreviousDirection = direction;
  }

  window.removeEventListener("mousemove", onShakeMouseMove);
  window.addEventListener("mousemove", onShakeMouseMove);

  chrome.runtime.sendMessage({
    type: "SELECTED_AREA",
    payload: {
      rect,
      text: document.body?.innerText?.trim() || "",
      url: location.href
    }
  }, (response) => {
    status.remove();

    if (response?.ok) {
      showResult(response.result);
    } else {
      showResult(`Error: ${response?.error || "Unknown error"}`);
    }
  });

  function showResult(text) {
    document.querySelector("#gemini-result-panel")?.remove();

    const panel = document.createElement("aside");
    panel.id = "gemini-result-panel";
    panel.innerHTML = `<div class="gemini-result-content"></div>`;
    panel.querySelector(".gemini-result-content").textContent = text;
    chrome.storage.sync.get({ responseTimeout: 5, responseRightShift: 0, responseUpShift: 0 }, ({ responseTimeout, responseRightShift, responseUpShift }) => {
      const rightShift = Math.max(0, Number(responseRightShift) || 0);
      const upShift = Math.max(0, Number(responseUpShift) || 0);
      panel.style.left = `calc(16px + ${rightShift}px)`;
      panel.style.bottom = `calc(16px + ${upShift}px)`;
      document.documentElement.appendChild(panel);

      const timeoutSeconds = Number(responseTimeout);
      if (timeoutSeconds !== -1) {
        setTimeout(() => panel.remove(), Math.max(0, timeoutSeconds || 0) * 1000);
      }
    });
  }
})();
