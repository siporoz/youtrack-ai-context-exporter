const ISSUE_KEY_PATTERN = /^[A-Z][A-Z0-9_]*-\d+$/i;

export function getIssueKeyFromUrl(url: string): string | null {
  try {
    const parsedUrl = new URL(url);
    const parts = parsedUrl.pathname.split("/").filter(Boolean);
    const issueRouteIndex = parts.findIndex((part) => part === "issue" || part === "issues");

    if (issueRouteIndex === -1) {
      return null;
    }

    const candidate = parts[issueRouteIndex + 1];

    if (!candidate) {
      return null;
    }

    const issueKey = decodeURIComponent(candidate).trim();

    return ISSUE_KEY_PATTERN.test(issueKey) ? issueKey : null;
  } catch {
    return null;
  }
}
