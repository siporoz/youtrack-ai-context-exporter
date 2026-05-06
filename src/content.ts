import { fetchComments, fetchIssue } from "./api/youtrack";
import { formatIssueToMarkdown } from "./formatters/markdown";
import { copyToClipboard } from "./utils/clipboard";
import { createCopyButton, getExistingButton, injectButton, removeInjectedButton, setButtonState } from "./utils/dom";
import { getIssueKeyFromUrl } from "./utils/issueKey";

let lastUrl = location.href;
let resetTimer: number | null = null;

function injectButtonIfNeeded(): void {
  const issueKey = getIssueKeyFromUrl(location.href);

  if (!issueKey) {
    removeInjectedButton();
    return;
  }

  if (getExistingButton()) {
    return;
  }

  const button = createCopyButton(() => {
    void copyCurrentIssueContext(button);
  });

  injectButton(button);
}

async function copyCurrentIssueContext(button: HTMLButtonElement): Promise<void> {
  clearResetTimer();
  setButtonState(button, "copying");

  try {
    const issueKey = getIssueKeyFromUrl(location.href);

    if (!issueKey) {
      throw new Error("Issue key not found");
    }

    const baseUrl = window.location.origin;
    const [issue, comments] = await Promise.all([fetchIssue(baseUrl, issueKey), fetchComments(baseUrl, issueKey)]);
    const markdown = formatIssueToMarkdown({
      issue,
      comments,
      url: location.href
    });

    await copyToClipboard(markdown);
    setButtonState(button, "copied");
    scheduleButtonReset(button);
  } catch (error) {
    console.error("[YouTrack AI Context Exporter]", error);
    setButtonState(button, "error");
    scheduleButtonReset(button);
  }
}

function scheduleButtonReset(button: HTMLButtonElement): void {
  resetTimer = window.setTimeout(() => {
    if (button.isConnected) {
      setButtonState(button, "idle");
    }

    resetTimer = null;
  }, 1800);
}

function clearResetTimer(): void {
  if (resetTimer !== null) {
    window.clearTimeout(resetTimer);
    resetTimer = null;
  }
}

injectButtonIfNeeded();

window.setInterval(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    injectButtonIfNeeded();
  }
}, 500);

const observer = new MutationObserver(() => {
  injectButtonIfNeeded();
});

if (document.body) {
  observer.observe(document.body, {
    childList: true,
    subtree: true
  });
}
