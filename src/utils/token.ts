const TOKEN_STORAGE_PREFIX = "youtrackToken:";

let pendingTokenRequest: Promise<string | null> | null = null;

export async function getStoredToken(baseUrl: string): Promise<string | null> {
  const storageKey = getTokenStorageKey(baseUrl);
  const result = await chrome.storage.local.get(storageKey);
  const token = result[storageKey];

  return typeof token === "string" && token.trim() ? token : null;
}

export async function saveToken(baseUrl: string, token: string): Promise<void> {
  await chrome.storage.local.set({
    [getTokenStorageKey(baseUrl)]: token
  });
}

export async function removeStoredToken(baseUrl: string): Promise<void> {
  await chrome.storage.local.remove(getTokenStorageKey(baseUrl));
}

export async function requestToken(baseUrl: string): Promise<string | null> {
  if (pendingTokenRequest) {
    return pendingTokenRequest;
  }

  pendingTokenRequest = requestTokenInternal(baseUrl).finally(() => {
    pendingTokenRequest = null;
  });

  return pendingTokenRequest;
}

function requestTokenInternal(baseUrl: string): Promise<string | null> {
  const token = window.prompt(
    `YouTrack REST API returned 401 for ${baseUrl}.\n\nPaste a YouTrack permanent token to use Authorization: Bearer.`
  );
  const normalizedToken = token?.trim();

  if (!normalizedToken) {
    return Promise.resolve(null);
  }

  return saveToken(baseUrl, normalizedToken).then(() => normalizedToken);
}

function getTokenStorageKey(baseUrl: string): string {
  return `${TOKEN_STORAGE_PREFIX}${baseUrl}`;
}
