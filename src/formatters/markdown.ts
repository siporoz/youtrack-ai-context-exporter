import type {
  YouTrackAttachment,
  YouTrackComment,
  YouTrackCustomField,
  YouTrackFieldValue,
  YouTrackIssue,
  YouTrackIssueLink,
  YouTrackUser
} from "../api/youtrack";

type FormatIssueToMarkdownInput = {
  issue: YouTrackIssue;
  comments: YouTrackComment[];
  url: string;
};

export function formatIssueToMarkdown({ issue, comments, url }: FormatIssueToMarkdownInput): string {
  const issueKey = valueOrFallback(issue.idReadable, "Unknown issue");
  const title = valueOrFallback(issue.summary, "Untitled");
  const assignee = formatUser(issue.assignee);
  const reporter = formatUser(issue.reporter);
  const status = findCustomFieldValue(issue.customFields, ["State", "Status"]);
  const tags = formatTags(issue);
  const sortedComments = [...comments].sort((a, b) => toTimestamp(a.created) - toTimestamp(b.created));
  const attachments = collectAttachments(issue, sortedComments);

  const sections = [
    `# ${issueKey} - ${title}`,
    formatSection("Meta", [
      `- URL: ${url}`,
      `- Status: ${status}`,
      `- Assignee: ${assignee}`,
      `- Reporter: ${reporter}`,
      `- Created: ${formatDate(issue.created)}`,
      `- Updated: ${formatDate(issue.updated)}`,
      `- Tags: ${tags}`
    ]),
    formatSection("Description", [valueOrFallback(issue.description, "Not specified")]),
    formatCustomFields(issue.customFields),
    formatLinkedIssues(issue.links),
    formatComments(sortedComments),
    formatAttachments(attachments)
  ];

  return sections.filter(Boolean).join("\n\n").trimEnd();
}

function formatSection(title: string, lines: string[]): string {
  return [`## ${title}`, ...lines].join("\n");
}

function formatCustomFields(fields?: YouTrackCustomField[] | null): string {
  const lines = (fields ?? [])
    .map((field) => {
      const name = valueOrFallback(field.name, null);
      const value = formatFieldValue(field.value);

      return name && value !== "Not specified" ? `- ${name}: ${value}` : null;
    })
    .filter((line): line is string => Boolean(line));

  return formatSection("Custom Fields", lines.length ? lines : ["Not specified"]);
}

function formatLinkedIssues(links?: YouTrackIssueLink[] | null): string {
  const lines = (links ?? []).flatMap((link) => {
    const linkType = valueOrFallback(link.linkType?.name, "linked");
    const direction = valueOrFallback(link.direction, null);
    const relation = direction ? `${direction} ${linkType}` : linkType;

    return (link.issues ?? []).map((linkedIssue) => {
      const key = valueOrFallback(linkedIssue.idReadable, "Unknown issue");
      const summary = valueOrFallback(linkedIssue.summary, "Untitled");

      return `- ${relation} ${key} - ${summary}`;
    });
  });

  return formatSection("Linked Issues", lines.length ? lines : ["Not specified"]);
}

function formatComments(comments: YouTrackComment[]): string {
  const lines = comments.flatMap((comment) => [
    `### ${formatDateTime(comment.created)} - ${formatUser(comment.author)}`,
    "",
    valueOrFallback(comment.text, "Not specified")
  ]);

  return formatSection("Comments", lines.length ? lines : ["Not specified"]);
}

function formatAttachments(attachments: YouTrackAttachment[]): string {
  const lines = attachments.map((attachment) => {
    const name = valueOrFallback(attachment.name, "Unnamed file");
    const url = valueOrFallback(attachment.url, "URL unavailable");

    return `- ${name}: ${url}`;
  });

  return formatSection("Attachments", lines.length ? lines : ["Not specified"]);
}

function collectAttachments(issue: YouTrackIssue, comments: YouTrackComment[]): YouTrackAttachment[] {
  return [...(issue.attachments ?? []), ...comments.flatMap((comment) => comment.attachments ?? [])].filter(
    (attachment) => attachment.name || attachment.url
  );
}

function findCustomFieldValue(fields: YouTrackCustomField[] | null | undefined, names: string[]): string {
  const normalizedNames = names.map((name) => name.toLowerCase());
  const field = (fields ?? []).find((candidate) => {
    const name = candidate.name?.toLowerCase();

    return Boolean(name && normalizedNames.includes(name));
  });

  return formatFieldValue(field?.value);
}

function formatFieldValue(value: YouTrackFieldValue): string {
  if (Array.isArray(value)) {
    const formattedValues = value.map(formatObjectValue).filter(Boolean);

    return formattedValues.length ? formattedValues.join(", ") : "Not specified";
  }

  if (typeof value === "object" && value !== null) {
    return formatObjectValue(value) || "Not specified";
  }

  return valueOrFallback(value, "Not specified");
}

function formatObjectValue(value: Exclude<YouTrackFieldValue, string | number | boolean | null | undefined | unknown[]>): string {
  return value.presentation || value.localizedName || value.name || "";
}

function formatTags(issue: YouTrackIssue): string {
  const tags = (issue.tags ?? []).map((tag) => tag.name).filter(Boolean);

  return tags.length ? tags.join(", ") : "Not specified";
}

function formatUser(user?: YouTrackUser | null): string {
  if (!user) {
    return "Not specified";
  }

  return user.name || user.login || "Not specified";
}

function formatDate(value: number | string | null | undefined): string {
  const date = toDate(value);

  if (!date) {
    return "Not specified";
  }

  return date.toISOString().slice(0, 10);
}

function formatDateTime(value: number | string | null | undefined): string {
  const date = toDate(value);

  if (!date) {
    return "Not specified";
  }

  const datePart = date.toISOString().slice(0, 10);
  const timePart = date.toISOString().slice(11, 16);

  return `${datePart} ${timePart}`;
}

function toTimestamp(value: number | string | null | undefined): number {
  return toDate(value)?.getTime() ?? 0;
}

function toDate(value: number | string | null | undefined): Date | null {
  if (value === null || value === undefined || value === "") {
    return null;
  }

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

function valueOrFallback(value: string | number | boolean | null | undefined, fallback: string): string;
function valueOrFallback(value: string | number | boolean | null | undefined, fallback: null): string | null;
function valueOrFallback(
  value: string | number | boolean | null | undefined,
  fallback: string | null
): string | null {
  if (value === null || value === undefined || value === "") {
    return fallback;
  }

  return String(value);
}
