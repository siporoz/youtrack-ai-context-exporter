const BUTTON_ID = "youtrack-ai-context-exporter-button";
const TOOLBAR_ID = "youtrack-ai-context-exporter-toolbar";

export type ButtonState = "idle" | "copying" | "copied" | "error";

const BUTTON_TEXT_BY_STATE: Record<ButtonState, string> = {
  idle: "Copy AI Context",
  copying: "Copying...",
  copied: "Copied",
  error: "Error"
};

export function getExistingButton(): HTMLButtonElement | null {
  return document.getElementById(BUTTON_ID) as HTMLButtonElement | null;
}

export function setButtonState(button: HTMLButtonElement, state: ButtonState): void {
  button.textContent = BUTTON_TEXT_BY_STATE[state];
  button.dataset.state = state;
  button.disabled = state === "copying";
}

export function removeInjectedButton(): void {
  document.getElementById(TOOLBAR_ID)?.remove();
}

export function createCopyButton(onClick: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.id = BUTTON_ID;
  button.type = "button";
  button.addEventListener("click", onClick);
  setButtonState(button, "idle");

  return button;
}

export function injectButton(button: HTMLButtonElement): void {
  if (getExistingButton()) {
    return;
  }

  ensureStyles();

  const toolbar = document.createElement("div");
  toolbar.id = TOOLBAR_ID;
  toolbar.append(button);

  const mountTarget =
    document.querySelector<HTMLElement>('[data-test="ring-query-assist"]') ||
    document.querySelector<HTMLElement>('[data-test="issue-toolbar"]') ||
    document.querySelector<HTMLElement>("main") ||
    document.body;

  mountTarget.prepend(toolbar);
}

function ensureStyles(): void {
  if (document.getElementById("youtrack-ai-context-exporter-styles")) {
    return;
  }

  const style = document.createElement("style");
  style.id = "youtrack-ai-context-exporter-styles";
  style.textContent = `
    #${TOOLBAR_ID} {
      position: relative;
      z-index: 1000;
      display: flex;
      align-items: center;
      gap: 8px;
      margin: 8px 0;
      padding: 0 8px;
      pointer-events: none;
    }

    #${BUTTON_ID} {
      pointer-events: auto;
      min-height: 32px;
      padding: 0 12px;
      border: 1px solid #6b7280;
      border-radius: 6px;
      color: #111827;
      background: #ffffff;
      font: 500 13px/1.2 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      cursor: pointer;
      box-shadow: 0 1px 2px rgb(0 0 0 / 12%);
    }

    #${BUTTON_ID}:hover {
      background: #f3f4f6;
    }

    #${BUTTON_ID}:disabled {
      cursor: wait;
      opacity: 0.72;
    }

    #${BUTTON_ID}[data-state="copied"] {
      border-color: #047857;
      color: #065f46;
      background: #ecfdf5;
    }

    #${BUTTON_ID}[data-state="error"] {
      border-color: #b91c1c;
      color: #991b1b;
      background: #fef2f2;
    }
  `;

  document.head.append(style);
}
