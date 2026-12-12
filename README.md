# Gemini Page Evaluator

A Chrome Manifest V3 extension that captures the current page view and page text, sends them to Gemini for evaluation, and displays the response in a floating panel.

## Install

1. Open `chrome://extensions`.
2. Enable **Developer mode**.
3. Click **Load unpacked**.
4. Select this directory.
5. Open the extension's **Details** or right-click its toolbar icon and choose **Extension options**.
6. Enter your Gemini API key and save.

## Use

1. Open the web page you want evaluated.
2. Click the extension toolbar icon.
3. The extension immediately captures the visible browser viewport and the page's text, then sends them to Gemini.
4. Review the evaluation in the floating response panel.

A loading status appears while Gemini processes the request. Shake the mouse back and forth to close the response panel early, or dismiss the loading status.

## Configuration

The extension options page lets you configure:

- Gemini API key and model
- Evaluation prompt
- Loading status text
- Loading status and response auto-close times (`-1` disables a timeout)
- Response position offsets to the right and upward, in pixels
- Mouse-shake sensitivity: low, medium, or high

## Permissions and privacy

- The API key and settings are stored with `chrome.storage.sync`.
- The visible page screenshot and extracted page text are sent directly to Google's Gemini API after you click the extension icon.
- The extension requires host permission for `generativelanguage.googleapis.com`.
