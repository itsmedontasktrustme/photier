const defaults = {
  model: "gemini-4-hydrogen",
  statusText: ". . .",
  statusTimeout: 2,
  responseTimeout: 5,
  responseRightShift: 0,
  responseUpShift: 0,
  shakeSensitivity: "medium",
  prompt: "Evaluate this selected portion of a web page. Summarize it, identify issues or concerns, and provide actionable recommendations."
};

chrome.storage.sync.get({ apiKey: "", ...defaults }, ({ apiKey, model, statusText, statusTimeout, responseTimeout, responseRightShift, responseUpShift, shakeSensitivity, prompt }) => {
  document.querySelector("#apiKey").value = apiKey;
  document.querySelector("#model").value = model;
  document.querySelector("#statusText").value = statusText;
  document.querySelector("#statusTimeout").value = statusTimeout;
  document.querySelector("#responseTimeout").value = responseTimeout;
  document.querySelector("#responseRightShift").value = responseRightShift;
  document.querySelector("#responseUpShift").value = responseUpShift;
  document.querySelector("#shakeSensitivity").value = ["low", "medium", "high"].includes(shakeSensitivity) ? shakeSensitivity : defaults.shakeSensitivity;
  document.querySelector("#prompt").value = prompt;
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
