globalThis.PHOTIER_DEFAULTS = {
  model: "gemini-4-hydrogen",
  statusText: ". . .",
  statusTimeout: 2,
  responseTimeout: 5,
  responseRightShift: 0,
  responseUpShift: 0,
  shakeSensitivity: "medium",
  prompt: "Evaluate the question and answer choices shown on this page. Return only the valid answers, with no explanations or extra text. If there are no options on the screen prepare simple short answer. If correct answer is already selected, just mention that's the case and don't provide long answer. If the question allow multiple anwers, mention the order of the correct answers only (1. and 3.), if all answers are correct, just return 'all answers are correct'."
};
