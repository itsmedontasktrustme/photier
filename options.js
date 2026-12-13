const defaults = PHOTIER_DEFAULTS;

chrome.storage.sync.get({ apiKey: "", ...defaults }, ({ apiKey, model, statusText, statusTimeout, responseTimeout, responseRightShift, responseUpShift, shakeSensitivity, prompt }) => {
  document.querySelector("#apiKey").value = apiKey;
  const modelSelect = document.querySelector("#model");
  if (![...modelSelect.options].some((option) => option.value === model)) {
    modelSelect.add(new Option(model, model, true, true));
  }
  modelSelect.value = model;
  document.querySelector("#statusText").value = statusText;
  document.querySelector("#statusTimeout").value = statusTimeout;
  document.querySelector("#responseTimeout").value = responseTimeout;
  document.querySelector("#responseRightShift").value = responseRightShift;
  document.querySelector("#responseUpShift").value = responseUpShift;
  document.querySelector("#shakeSensitivity").value = ["low", "medium", "high"].includes(shakeSensitivity) ? shakeSensitivity : defaults.shakeSensitivity;
  document.querySelector("#prompt").value = prompt;
});

document.querySelector("#modelCheck").addEventListener("click", async () => {
  const apiKey = document.querySelector("#apiKey").value.trim();
  const button = document.querySelector("#modelCheck");
  const status = document.querySelector("#modelsStatus");
  const modelList = document.querySelector("#model");

  status.classList.remove("error");
  if (!apiKey) {
    status.textContent = "Enter a Gemini API key first.";
    status.classList.add("error");
    document.querySelector("#apiKey").focus();
    return;
  }

  button.disabled = true;
  button.textContent = "Checking…";
  status.textContent = "Checking available models…";

  try {
    const models = [];
    let pageToken = "";

    do {
      const url = new URL("https://generativelanguage.googleapis.com/v1beta/models");
      url.searchParams.set("key", apiKey);
      if (pageToken) url.searchParams.set("pageToken", pageToken);

      const response = await fetch(url);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.error?.message || `Model request failed (${response.status})`);
      }

      models.push(...(data.models || []));
      pageToken = data.nextPageToken || "";
    } while (pageToken);

    const usableModels = models.filter((model) =>
      (model.supportedGenerationMethods || []).includes("generateContent")
    );
    const currentModel = modelList.value;
    modelList.replaceChildren(...usableModels.map((model) => {
      const option = document.createElement("option");
      option.value = model.name?.replace(/^models\//, "") || model.name;
      option.textContent = model.displayName && model.displayName !== option.value
        ? `${model.displayName} (${option.value})`
        : option.value;
      return option;
    }));
    if ([...modelList.options].some((option) => option.value === currentModel)) {
      modelList.value = currentModel;
    }

    status.textContent = usableModels.length
      ? `Found ${usableModels.length} model${usableModels.length === 1 ? "" : "s"}. Select one from the model field.`
      : "No models supporting generateContent were found.";
  } catch (error) {
    status.textContent = error.message || "Could not check available models.";
    status.classList.add("error");
  } finally {
    button.disabled = false;
    button.textContent = "Check available models";
  }
});

document.querySelector("#resetPrompt").addEventListener("click", () => {
  document.querySelector("#prompt").value = defaults.prompt;
  document.querySelector("#prompt").focus();
  document.querySelector("#status").textContent = "Prompt reset; click Save settings to persist it";
});

document.querySelector("#reset").addEventListener("click", async () => {
  await chrome.storage.sync.set(defaults);
  window.location.reload();
});

document.querySelector("#save").addEventListener("click", async () => {
  const apiKey = document.querySelector("#apiKey").value.trim();
  const model = document.querySelector("#model").value.trim() || defaults.model;
  const statusText = document.querySelector("#statusText").value.trim() || defaults.statusText;
  const statusTimeoutInput = Number(document.querySelector("#statusTimeout").value);
  const responseTimeoutInput = Number(document.querySelector("#responseTimeout").value);
  const statusTimeout = statusTimeoutInput === -1 ? -1 : Math.max(0, statusTimeoutInput || defaults.statusTimeout);
  const responseTimeout = responseTimeoutInput === -1 ? -1 : Math.max(0, responseTimeoutInput || defaults.responseTimeout);
  const responseRightShift = Math.max(0, Math.round(Number(document.querySelector("#responseRightShift").value) || 0));
  const responseUpShift = Math.max(0, Math.round(Number(document.querySelector("#responseUpShift").value) || 0));
  const shakeSensitivity = document.querySelector("#shakeSensitivity").value;
  const prompt = document.querySelector("#prompt").value.trim() || defaults.prompt;
  await chrome.storage.sync.set({ apiKey, model, statusText, statusTimeout, responseTimeout, responseRightShift, responseUpShift, shakeSensitivity, prompt });
  const status = document.querySelector("#status");
  status.textContent = "Saved";
  setTimeout(() => { status.textContent = ""; }, 1800);
});
