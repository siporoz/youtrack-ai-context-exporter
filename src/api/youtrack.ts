import { pageFetchJson } from "../utils/pageFetch";
import { getStoredToken, removeStoredToken, requestToken } from "../utils/token";

export type YouTrackUser = {
  name?: string | null;
  login?: string | null;
};

export type YouTrackFieldValue =
  | string
  | number
  | boolean
  | null
  | undefined
  | {
      name?: string | null;
      localizedName?: string | null;
      presentation?: string | null;
    }
  | Array<{
      name?: string | null;
      localizedName?: string | null;
      presentation?: string | null;
    }>;

export type YouTrackCustomField = {
  name?: string | null;
  value?: YouTrackFieldValue;
};

export type YouTrackTag = {
  name?: string | null;
};

export type YouTrackAttachment = {
  name?: string | null;
  url?: string | null;
};

export type YouTrackIssueLink = {
  direction?: string | null;
  linkType?: {
    name?: string | null;
  } | null;
  issues?: Array<{
    idReadable?: string | null;
    summary?: string | null;
  }> | null;
};

export type YouTrackIssue = {
  idReadable?: string | null;
  summary?: string | null;
  description?: string | null;
  created?: number | string | null;
  updated?: number | string | null;
  reporter?: YouTrackUser | null;
  assignee?: YouTrackUser | null;
  customFields?: YouTrackCustomField[] | null;
  tags?: YouTrackTag[] | null;
  links?: YouTrackIssueLink[] | null;
  attachments?: YouTrackAttachment[] | null;
};

export type YouTrackComment = {
  id?: string | null;
  text?: string | null;
  created?: number | string | null;
  updated?: number | string | null;
  author?: YouTrackUser | null;
  attachments?: YouTrackAttachment[] | null;
};

const ISSUE_FIELDS = [
  "idReadable",
  "summary",
  "description",
  "created",
  "updated",
  "reporter(name,login)",
  "assignee(name,login)",
  "customFields(name,value(name,localizedName,presentation))",
  "tags(name)",
  "links(direction,linkType(name),issues(idReadable,summary))",
  "attachments(name,url)"
].join(",");

const COMMENT_FIELDS = [
  "id",
  "text",
  "created",
  "updated",
  "author(name,login)",
  "attachments(name,url)"
].join(",");

export async function fetchIssue(baseUrl: string, issueKey: string): Promise<YouTrackIssue> {
  return fetchJson<YouTrackIssue>(
    baseUrl,
    `${baseUrl}/api/issues/${encodeURIComponent(issueKey)}?fields=${encodeURIComponent(ISSUE_FIELDS)}`,
    "Failed to fetch issue"
  );
}

export async function fetchComments(baseUrl: string, issueKey: string): Promise<YouTrackComment[]> {
  return fetchJson<YouTrackComment[]>(
    baseUrl,
    `${baseUrl}/api/issues/${encodeURIComponent(issueKey)}/comments?fields=${encodeURIComponent(COMMENT_FIELDS)}`,
    "Failed to fetch comments"
  );
}

async function fetchJson<T>(baseUrl: string, url: string, message: string): Promise<T> {
  const storedToken = await getStoredToken(baseUrl);

  if (storedToken) {
    try {
      return await fetchJsonWithToken<T>(url, message, storedToken);
    } catch (error) {
      if (!isUnauthorizedError(error)) {
        throw error;
      }

      await removeStoredToken(baseUrl);
    }
  }

  try {
    return await pageFetchJson<T>(url, message);
  } catch (error) {
    if (!isUnauthorizedError(error)) {
      throw error;
    }
  }

  const token = await requestToken(baseUrl);

  if (!token) {
    throw new Error(`${message}: 401 Unauthorized`);
  }

  return fetchJsonWithToken<T>(url, message, token);
}

async function fetchJsonWithToken<T>(url: string, message: string, token: string): Promise<T> {
  const response = await fetch(url, {
    credentials: "omit",
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`
    }
  });

  if (!response.ok) {
    throw new Error(`${message}: ${response.status} ${response.statusText}`.trim());
  }

  return (await response.json()) as T;
}

function isUnauthorizedError(error: unknown): boolean {
  return error instanceof Error && /\b401\b/.test(error.message);
}
